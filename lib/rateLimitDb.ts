import {Prisma} from "@prisma/client";
import {prisma} from "@/lib/prisma";
import {normalizeEmail} from "@/lib/security/request";

export type AuthRateLimitScope = "login" | "register" | "reset-password";

type RateLimitPolicy = {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs: number;
};

type ConsumeRateLimitInput = {
  keys: string[];
  policy?: RateLimitPolicy;
};

export type RateLimitDecision = {
  allowed: boolean;
  retryAfterSeconds: number;
};

const DEFAULT_RATE_LIMIT_POLICY: RateLimitPolicy = {
  maxAttempts: 5,
  windowMs: 10 * 60 * 1000,
  blockDurationMs: 15 * 60 * 1000,
};

function secondsUntil(date: Date, now: Date) {
  return Math.max(1, Math.ceil((date.getTime() - now.getTime()) / 1000));
}

function uniqueKeys(keys: string[]) {
  return [...new Set(keys.filter((key) => key.trim().length > 0))];
}

function normalizeIp(rawIp: string) {
  const value = rawIp.trim();
  return value.length > 0 ? value : "unknown";
}

function getForwardedIp(headerValue: string | null) {
  if (!headerValue) {
    return null;
  }

  const first = headerValue.split(",")[0]?.trim();
  return first && first.length > 0 ? first : null;
}

export function getRequestIp(request: Request) {
  const forwarded = getForwardedIp(request.headers.get("x-forwarded-for"));
  if (forwarded) {
    return normalizeIp(forwarded);
  }

  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return normalizeIp(realIp);
  }

  return "unknown";
}

export function buildAuthRateLimitKeys({
  scope,
  ip,
  email,
}: {
  scope: AuthRateLimitScope;
  ip: string;
  email: string;
}) {
  const normalizedIp = normalizeIp(ip);
  const normalized = normalizeEmail(email);

  return [
    `${scope}:ip:${normalizedIp}`,
    `${scope}:email:${normalized || "unknown"}`,
  ];
}

async function consumeKeyAttempt(
  tx: Omit<Prisma.TransactionClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends">,
  key: string,
  now: Date,
  policy: RateLimitPolicy,
) {
  await tx.$executeRaw`
    INSERT INTO public.auth_rate_limits ("key", count, first_attempt_at, blocked_until, updated_at)
    VALUES (${key}, 0, ${now}, NULL, ${now})
    ON CONFLICT ("key") DO NOTHING
  `;

  const existingRows = await tx.$queryRaw<
    Array<{
      count: number;
      first_attempt_at: Date;
      blocked_until: Date | null;
    }>
  >`
    SELECT count, first_attempt_at, blocked_until
    FROM public.auth_rate_limits
    WHERE "key" = ${key}
    FOR UPDATE
  `;

  const existing = existingRows[0];

  if (!existing) {
    return {
      blocked: true,
      retryAfterSeconds: 60,
    };
  }

  if (existing.blocked_until && existing.blocked_until > now) {
    return {
      blocked: true,
      retryAfterSeconds: secondsUntil(existing.blocked_until, now),
    };
  }

  const windowExpired =
    now.getTime() - existing.first_attempt_at.getTime() > policy.windowMs;

  if (windowExpired) {
    await tx.$executeRaw`
      UPDATE public.auth_rate_limits
      SET count = 1,
          first_attempt_at = ${now},
          blocked_until = NULL,
          updated_at = ${now}
      WHERE "key" = ${key}
    `;

    return {blocked: false, retryAfterSeconds: 0};
  }

  const nextCount = existing.count + 1;
  if (nextCount > policy.maxAttempts) {
    const blockedUntil = new Date(now.getTime() + policy.blockDurationMs);

    await tx.$executeRaw`
      UPDATE public.auth_rate_limits
      SET count = ${nextCount},
          blocked_until = ${blockedUntil},
          updated_at = ${now}
      WHERE "key" = ${key}
    `;

    return {
      blocked: true,
      retryAfterSeconds: secondsUntil(blockedUntil, now),
    };
  }

  await tx.$executeRaw`
    UPDATE public.auth_rate_limits
    SET count = ${nextCount},
        blocked_until = NULL,
        updated_at = ${now}
    WHERE "key" = ${key}
  `;

  return {blocked: false, retryAfterSeconds: 0};
}

export async function consumeRateLimitAttempt({
  keys,
  policy = DEFAULT_RATE_LIMIT_POLICY,
}: ConsumeRateLimitInput): Promise<RateLimitDecision> {
  const normalizedKeys = uniqueKeys(keys);
  if (normalizedKeys.length === 0) {
    return {allowed: true, retryAfterSeconds: 0};
  }

  return prisma.$transaction(async (tx) => {
    const now = new Date();
    let retryAfterSeconds = 0;

    for (const key of normalizedKeys) {
      const decision = await consumeKeyAttempt(tx, key, now, policy);
      if (decision.blocked) {
        retryAfterSeconds = Math.max(retryAfterSeconds, decision.retryAfterSeconds);
      }
    }

    if (retryAfterSeconds > 0) {
      return {
        allowed: false,
        retryAfterSeconds,
      };
    }

    return {
      allowed: true,
      retryAfterSeconds: 0,
    };
  });
}
