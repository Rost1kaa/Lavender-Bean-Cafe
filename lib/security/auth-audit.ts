import {prisma} from "@/lib/prisma";
import {sha256} from "@/lib/security/hash";
import {normalizeEmail} from "@/lib/security/request";

export type AuthAuditEventType =
  | "login_success"
  | "login_failed"
  | "login_rate_limited"
  | "login_backoff_blocked"
  | "register_success"
  | "register_failed"
  | "register_rate_limited"
  | "register_backoff_blocked"
  | "reset_password_requested"
  | "reset_password_failed"
  | "reset_password_rate_limited"
  | "reset_password_backoff_blocked"
  | "captcha_failed";

export async function writeAuthAuditLog({
  eventType,
  ip,
  email,
}: {
  eventType: AuthAuditEventType;
  ip?: string;
  email?: string;
}) {
  const emailHash = email ? sha256(normalizeEmail(email)) : null;

  try {
    await prisma.$executeRaw`
      insert into public.auth_audit_logs (event_type, ip, email_hash)
      values (${eventType}, ${ip ?? null}, ${emailHash})
    `;
  } catch {
    // Logging must never block auth flows.
  }
}
