import {z} from "zod";
import {apiError, apiSuccess} from "@/lib/api/response";
import {ensureProfileForUser} from "@/lib/auth";
import {getAuthCopy, resolveAuthLocale} from "@/lib/auth/copy";
import {evaluatePasswordRules, isPasswordValid} from "@/lib/auth/password-strength";
import {env} from "@/lib/env";
import {buildAuthRateLimitKeys, consumeRateLimitAttempt, getRequestIp} from "@/lib/rateLimitDb";
import {writeAuthAuditLog} from "@/lib/security/auth-audit";
import {verifyRecaptchaToken} from "@/lib/recaptcha";
import {normalizeEmail} from "@/lib/security/request";
import {createSupabaseServerClient} from "@/lib/supabase/server";

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  captchaToken: z.string().min(1),
  locale: z.enum(["ka", "en"]).optional(),
});

function getPostRegisterPath(locale: "ka" | "en") {
  return locale === "ka" ? "/account/profile" : "/en/account/profile";
}

export async function POST(request: Request) {
  let body: unknown;
  const defaultCopy = getAuthCopy("ka");

  try {
    body = await request.json();
  } catch {
    return apiError(400, "BAD_REQUEST", defaultCopy.invalidJsonBody);
  }

  const parsed = registerSchema.safeParse(body);
  const locale = resolveAuthLocale(parsed.success ? parsed.data.locale : undefined);
  const t = getAuthCopy(locale);

  if (!parsed.success) {
    return apiError(400, "VALIDATION_ERROR", t.invalidRequestBody, parsed.error.flatten());
  }

  const ip = getRequestIp(request);
  const normalizedEmail = normalizeEmail(parsed.data.email);
  const keys = buildAuthRateLimitKeys({
    scope: "register",
    ip,
    email: normalizedEmail,
  });

  const rateLimit = await consumeRateLimitAttempt({keys});

  if (!rateLimit.allowed) {
    await writeAuthAuditLog({
      eventType: "register_rate_limited",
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

  const passwordRules = evaluatePasswordRules(parsed.data.password);
  if (!isPasswordValid(passwordRules)) {
    await writeAuthAuditLog({
      eventType: "register_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(400, "VALIDATION_ERROR", t.passwordRequirementsNotMet, {
      passwordRules,
    });
  }

  const isCaptchaValid = await verifyRecaptchaToken({
    token: parsed.data.captchaToken,
    remoteIp: ip,
  });

  if (!isCaptchaValid) {
    await writeAuthAuditLog({
      eventType: "captcha_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(400, "CAPTCHA_FAILED", t.captchaRequired);
  }

  const callbackUrl = new URL("/auth/callback", env.NEXT_PUBLIC_SITE_URL);
  callbackUrl.searchParams.set("next", getPostRegisterPath(locale));
  callbackUrl.searchParams.set("locale", locale);

  try {
    const supabase = await createSupabaseServerClient();
    const {data, error} = await supabase.auth.signUp({
      email: normalizedEmail,
      password: parsed.data.password,
      options: {
        data: {
          full_name: parsed.data.fullName,
        },
        emailRedirectTo: callbackUrl.toString(),
      },
    });

    if (error) {
      await writeAuthAuditLog({
        eventType: "register_failed",
        ip,
        email: normalizedEmail,
      });

      return apiError(400, "AUTH_FAILED", t.registerUnexpectedError);
    }

    await writeAuthAuditLog({
      eventType: "register_success",
      ip,
      email: normalizedEmail,
    });

    if (data.user && data.session) {
      await ensureProfileForUser(data.user);

      return apiSuccess({
        needsEmailConfirmation: false,
      });
    }

    return apiSuccess({
      needsEmailConfirmation: true,
      message: t.registerEmailConfirmationSent,
    });
  } catch {
    await writeAuthAuditLog({
      eventType: "register_failed",
      ip,
      email: normalizedEmail,
    });

    return apiError(500, "INTERNAL_ERROR", t.registerUnexpectedError);
  }
}
