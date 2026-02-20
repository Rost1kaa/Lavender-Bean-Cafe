import {z} from "zod";
import {apiError, apiSuccess} from "@/lib/api/response";
import {getAuthCopy, resolveAuthLocale} from "@/lib/auth/copy";
import {env} from "@/lib/env";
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

const resetPasswordSchema = z.object({
  email: z.string().email(),
  captchaToken: z.string().min(1),
  locale: z.enum(["ka", "en"]).optional(),
});

function getResetPath(locale: "ka" | "en") {
  return locale === "ka"
    ? "/auth/reset-password?mode=update"
    : "/en/auth/reset-password?mode=update";
}

export async function POST(request: Request) {
  let body: unknown;
  const defaultCopy = getAuthCopy("ka");

  try {
    body = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", defaultCopy.invalidJsonBody);
  }

  const parsed = resetPasswordSchema.safeParse(body);
  const locale = resolveAuthLocale(parsed.success ? parsed.data.locale : undefined);
  const t = getAuthCopy(locale);

  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", t.invalidRequestBody, parsed.error.flatten());
  }

  const ip = getClientIp(request);
  const normalizedEmail = normalizeEmail(parsed.data.email);
  const identifier = createAuthIdentifier({
    scope: "resetPassword",
    ip,
    email: normalizedEmail,
  });

  const rateLimit = await checkAuthRateLimit({
    scope: "resetPassword",
    identifier,
  });

  if (!rateLimit.allowed) {
    await writeAuthAuditLog({
      eventType: "reset_password_rate_limited",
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
    scope: "resetPassword",
    identifier,
  });

  if (backoff.blocked) {
    await writeAuthAuditLog({
      eventType: "reset_password_backoff_blocked",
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
      scope: "resetPassword",
      identifier,
    });
    await writeAuthAuditLog({
      eventType: "captcha_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(400, "CAPTCHA_FAILED", t.captchaRequired);
  }

  const callbackUrl = new URL("/auth/callback", env.NEXT_PUBLIC_SITE_URL);
  callbackUrl.searchParams.set("next", getResetPath(locale));
  callbackUrl.searchParams.set("locale", locale);

  try {
    const supabase = await createSupabaseServerClient();
    const {error} = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: callbackUrl.toString(),
    });

    if (error) {
      await registerAuthFailure({
        scope: "resetPassword",
        identifier,
      });
      await writeAuthAuditLog({
        eventType: "reset_password_failed",
        ip,
        email: normalizedEmail,
      });

      return apiError(500, "INTERNAL_ERROR", t.resetPasswordRequestError);
    }

    await clearAuthFailures({
      scope: "resetPassword",
      identifier,
    });
    await writeAuthAuditLog({
      eventType: "reset_password_requested",
      ip,
      email: normalizedEmail,
    });

    return apiSuccess({
      message: t.resetPasswordRequestSuccess,
    });
  } catch {
    await registerAuthFailure({
      scope: "resetPassword",
      identifier,
    });
    await writeAuthAuditLog({
      eventType: "reset_password_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(500, "INTERNAL_ERROR", t.resetPasswordRequestError);
  }
}
