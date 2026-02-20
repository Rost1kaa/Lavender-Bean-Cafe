import {z} from "zod";
import {apiError, apiSuccess} from "@/lib/api/response";
import {ensureProfileForUser} from "@/lib/auth";
import {getAuthCopy, resolveAuthLocale} from "@/lib/auth/copy";
import {writeAuthAuditLog} from "@/lib/security/auth-audit";
import {
  checkAuthBackoff,
  checkAuthRateLimit,
  clearAuthFailures,
  createAuthIdentifier,
  registerAuthFailure,
} from "@/lib/security/auth-rate-limit";
import {verifyRecaptchaToken} from "@/lib/security/recaptcha";
import {getClientIp, normalizeEmail} from "@/lib/security/request";
import {createSupabaseServerClient} from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  captchaToken: z.string().min(1),
  locale: z.enum(["ka", "en"]).optional(),
});

export async function POST(request: Request) {
  let body: unknown;
  const defaultCopy = getAuthCopy("ka");

  try {
    body = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", defaultCopy.invalidJsonBody);
  }

  const parsed = loginSchema.safeParse(body);
  const locale = resolveAuthLocale(parsed.success ? parsed.data.locale : undefined);
  const t = getAuthCopy(locale);

  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", t.invalidRequestBody, parsed.error.flatten());
  }

  const ip = getClientIp(request);
  const normalizedEmail = normalizeEmail(parsed.data.email);
  const identifier = createAuthIdentifier({
    scope: "login",
    ip,
    email: normalizedEmail,
  });

  const rateLimit = await checkAuthRateLimit({
    scope: "login",
    identifier,
  });

  if (!rateLimit.allowed) {
    await writeAuthAuditLog({
      eventType: "login_rate_limited",
      ip,
      email: normalizedEmail,
    });

    return apiError(
      429,
      "RATE_LIMITED",
      t.tooManyAttempts,
      undefined,
      {"Retry-After": String(rateLimit.retryAfterSeconds)},
    );
  }

  const backoff = await checkAuthBackoff({
    scope: "login",
    identifier,
  });

  if (backoff.blocked) {
    await writeAuthAuditLog({
      eventType: "login_backoff_blocked",
      ip,
      email: normalizedEmail,
    });

    return apiError(
      429,
      "RATE_LIMITED",
      t.tooManyAttempts,
      undefined,
      {"Retry-After": String(backoff.retryAfterSeconds)},
    );
  }

  const isCaptchaValid = await verifyRecaptchaToken({
    token: parsed.data.captchaToken,
    remoteIp: ip,
  });

  if (!isCaptchaValid) {
    await registerAuthFailure({
      scope: "login",
      identifier,
    });
    await writeAuthAuditLog({
      eventType: "captcha_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(400, "CAPTCHA_FAILED", t.captchaRequired);
  }

  try {
    const supabase = await createSupabaseServerClient();
    const {data, error} = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      await registerAuthFailure({
        scope: "login",
        identifier,
      });
      await writeAuthAuditLog({
        eventType: "login_failed",
        ip,
        email: normalizedEmail,
      });

      return apiError(401, "UNAUTHORIZED", t.loginInvalidCredentials);
    }

    await clearAuthFailures({
      scope: "login",
      identifier,
    });
    await ensureProfileForUser(data.user);
    await writeAuthAuditLog({
      eventType: "login_success",
      ip,
      email: normalizedEmail,
    });

    return apiSuccess({userId: data.user.id});
  } catch {
    await registerAuthFailure({
      scope: "login",
      identifier,
    });
    await writeAuthAuditLog({
      eventType: "login_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(500, "INTERNAL_ERROR", t.loginUnexpectedError);
  }
}
