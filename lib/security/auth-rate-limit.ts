import {Ratelimit} from "@upstash/ratelimit";
import {Redis} from "@upstash/redis";
import {env} from "@/lib/env";
import {sha256} from "@/lib/security/hash";
import {normalizeEmail} from "@/lib/security/request";

export type AuthLimitScope = "login" | "register" | "resetPassword";

type RateLimitPolicy = {
  limit: number;
  windowMs: number;
  windowLabel: `${number} ${"m" | "s" | "h" | "d"}`;
  prefix: string;
};

type BackoffState = {
  failures: number;
  lockUntilMs: number;
  expiresAtMs: number;
};

type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
};

type BackoffResult = {
  blocked: boolean;
  retryAfterSeconds: number;
};

const RATE_LIMIT_POLICIES: Record<AuthLimitScope, RateLimitPolicy> = {
  login: {
    limit: 5,
    windowMs: 10 * 60 * 1000,
    windowLabel: "10 m",
    prefix: "rl:auth:login",
  },
  register: {
    limit: 3,
    windowMs: 30 * 60 * 1000,
    windowLabel: "30 m",
    prefix: "rl:auth:register",
  },
  resetPassword: {
    limit: 3,
    windowMs: 30 * 60 * 1000,
    windowLabel: "30 m",
    prefix: "rl:auth:reset-password",
  },
};

const FAILURE_COUNT_TTL_SECONDS = 24 * 60 * 60;
const BACKOFF_MAX_DELAY_SECONDS = 300;

let cachedRedis: Redis | null | undefined;
let cachedLimiters: Record<AuthLimitScope, Ratelimit> | null | undefined;

declare global {
  var __authRateLimitWindowStore: Map<string, number[]> | undefined;
  var __authRateLimitBackoffStore: Map<string, BackoffState> | undefined;
}

function getMemoryWindowStore() {
  if (!globalThis.__authRateLimitWindowStore) {
    globalThis.__authRateLimitWindowStore = new Map<string, number[]>();
  }

  return globalThis.__authRateLimitWindowStore;
}

function getMemoryBackoffStore() {
  if (!globalThis.__authRateLimitBackoffStore) {
    globalThis.__authRateLimitBackoffStore = new Map<string, BackoffState>();
  }

  return globalThis.__authRateLimitBackoffStore;
}

function getRedisClient() {
  if (cachedRedis !== undefined) {
    return cachedRedis;
  }

  if (!env.UPSTASH_REDIS_REST_URL || !env.UPSTASH_REDIS_REST_TOKEN) {
    cachedRedis = null;
    return cachedRedis;
  }

  cachedRedis = new Redis({
    url: env.UPSTASH_REDIS_REST_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN,
  });

  return cachedRedis;
}

function getLimiters() {
  if (cachedLimiters !== undefined) {
    return cachedLimiters;
  }

  const redis = getRedisClient();
  if (!redis) {
    cachedLimiters = null;
    return cachedLimiters;
  }

  cachedLimiters = {
    login: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        RATE_LIMIT_POLICIES.login.limit,
        RATE_LIMIT_POLICIES.login.windowLabel,
      ),
      prefix: RATE_LIMIT_POLICIES.login.prefix,
    }),
    register: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        RATE_LIMIT_POLICIES.register.limit,
        RATE_LIMIT_POLICIES.register.windowLabel,
      ),
      prefix: RATE_LIMIT_POLICIES.register.prefix,
    }),
    resetPassword: new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(
        RATE_LIMIT_POLICIES.resetPassword.limit,
        RATE_LIMIT_POLICIES.resetPassword.windowLabel,
      ),
      prefix: RATE_LIMIT_POLICIES.resetPassword.prefix,
    }),
  };

  return cachedLimiters;
}

function toCompositeKey(scope: AuthLimitScope, identifier: string) {
  return `${scope}:${identifier}`;
}

function computeBackoffDelaySeconds(failures: number) {
  return Math.min(BACKOFF_MAX_DELAY_SECONDS, 2 ** Math.min(failures, 8));
}

function memoryRateLimit(scope: AuthLimitScope, identifier: string): RateLimitResult {
  const policy = RATE_LIMIT_POLICIES[scope];
  const now = Date.now();
  const cutoff = now - policy.windowMs;
  const key = toCompositeKey(scope, identifier);
  const store = getMemoryWindowStore();
  const existing = store.get(key) ?? [];
  const validTimestamps = existing.filter((entry) => entry > cutoff);

  if (validTimestamps.length >= policy.limit) {
    const oldest = validTimestamps[0];
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + policy.windowMs - now) / 1000));

    store.set(key, validTimestamps);
    return {
      allowed: false,
      limit: policy.limit,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  validTimestamps.push(now);
  store.set(key, validTimestamps);

  return {
    allowed: true,
    limit: policy.limit,
    remaining: policy.limit - validTimestamps.length,
    retryAfterSeconds: 0,
  };
}

async function upstashRateLimit(scope: AuthLimitScope, identifier: string): Promise<RateLimitResult> {
  const limiters = getLimiters();
  if (!limiters) {
    return memoryRateLimit(scope, identifier);
  }

  const limiter = limiters[scope];
  const result = await limiter.limit(identifier);
  const retryAfterSeconds = result.success
    ? 0
    : Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));

  return {
    allowed: result.success,
    limit: result.limit,
    remaining: result.remaining,
    retryAfterSeconds,
  };
}

function memoryCheckBackoff(scope: AuthLimitScope, identifier: string): BackoffResult {
  const key = toCompositeKey(scope, identifier);
  const store = getMemoryBackoffStore();
  const now = Date.now();
  const state = store.get(key);

  if (!state) {
    return {blocked: false, retryAfterSeconds: 0};
  }

  if (state.expiresAtMs <= now) {
    store.delete(key);
    return {blocked: false, retryAfterSeconds: 0};
  }

  if (state.lockUntilMs > now) {
    return {
      blocked: true,
      retryAfterSeconds: Math.max(1, Math.ceil((state.lockUntilMs - now) / 1000)),
    };
  }

  return {blocked: false, retryAfterSeconds: 0};
}

async function upstashCheckBackoff(scope: AuthLimitScope, identifier: string): Promise<BackoffResult> {
  const redis = getRedisClient();
  if (!redis) {
    return memoryCheckBackoff(scope, identifier);
  }

  const lockKey = `auth:backoff:${scope}:${identifier}:lock`;
  const ttl = await redis.ttl(lockKey);

  if (ttl > 0) {
    return {blocked: true, retryAfterSeconds: ttl};
  }

  return {blocked: false, retryAfterSeconds: 0};
}

function memoryRegisterBackoffFailure(scope: AuthLimitScope, identifier: string) {
  const key = toCompositeKey(scope, identifier);
  const store = getMemoryBackoffStore();
  const now = Date.now();
  const state = store.get(key);
  const isActive = state && state.expiresAtMs > now;
  const failures = isActive ? state.failures + 1 : 1;
  const delaySeconds = computeBackoffDelaySeconds(failures);

  store.set(key, {
    failures,
    lockUntilMs: now + delaySeconds * 1000,
    expiresAtMs: now + FAILURE_COUNT_TTL_SECONDS * 1000,
  });
}

async function upstashRegisterBackoffFailure(scope: AuthLimitScope, identifier: string) {
  const redis = getRedisClient();
  if (!redis) {
    memoryRegisterBackoffFailure(scope, identifier);
    return;
  }

  const countKey = `auth:backoff:${scope}:${identifier}:count`;
  const lockKey = `auth:backoff:${scope}:${identifier}:lock`;
  const failures = await redis.incr(countKey);

  if (failures === 1) {
    await redis.expire(countKey, FAILURE_COUNT_TTL_SECONDS);
  }

  const delaySeconds = computeBackoffDelaySeconds(failures);
  await redis.set(lockKey, "1", {ex: delaySeconds});
}

function memoryClearBackoff(scope: AuthLimitScope, identifier: string) {
  const key = toCompositeKey(scope, identifier);
  const store = getMemoryBackoffStore();
  store.delete(key);
}

async function upstashClearBackoff(scope: AuthLimitScope, identifier: string) {
  const redis = getRedisClient();
  if (!redis) {
    memoryClearBackoff(scope, identifier);
    return;
  }

  await redis.del(
    `auth:backoff:${scope}:${identifier}:count`,
    `auth:backoff:${scope}:${identifier}:lock`,
  );
}

export function createAuthIdentifier({
  scope,
  ip,
  email,
}: {
  scope: AuthLimitScope;
  ip: string;
  email?: string;
}) {
  if (scope === "register") {
    return ip || "unknown";
  }

  const normalizedEmail = email ? normalizeEmail(email) : "unknown";
  const emailHash = sha256(normalizedEmail);

  return `${ip || "unknown"}:${emailHash}`;
}

export async function checkAuthRateLimit({
  scope,
  identifier,
}: {
  scope: AuthLimitScope;
  identifier: string;
}): Promise<RateLimitResult> {
  try {
    return await upstashRateLimit(scope, identifier);
  } catch {
    return memoryRateLimit(scope, identifier);
  }
}

export async function checkAuthBackoff({
  scope,
  identifier,
}: {
  scope: AuthLimitScope;
  identifier: string;
}): Promise<BackoffResult> {
  try {
    return await upstashCheckBackoff(scope, identifier);
  } catch {
    return memoryCheckBackoff(scope, identifier);
  }
}

export async function registerAuthFailure({
  scope,
  identifier,
}: {
  scope: AuthLimitScope;
  identifier: string;
}) {
  try {
    await upstashRegisterBackoffFailure(scope, identifier);
  } catch {
    memoryRegisterBackoffFailure(scope, identifier);
  }
}

export async function clearAuthFailures({
  scope,
  identifier,
}: {
  scope: AuthLimitScope;
  identifier: string;
}) {
  try {
    await upstashClearBackoff(scope, identifier);
  } catch {
    memoryClearBackoff(scope, identifier);
  }
}
