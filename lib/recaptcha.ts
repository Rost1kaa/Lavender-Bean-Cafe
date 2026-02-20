import {env} from "@/lib/env";

const RECAPTCHA_VERIFY_URL = "https://www.google.com/recaptcha/api/siteverify";

type RecaptchaVerifyResponse = {
  success?: boolean;
};

export async function verifyRecaptchaToken({
  token,
  remoteIp,
}: {
  token: string;
  remoteIp?: string | null;
}): Promise<boolean> {
  if (!token) {
    return false;
  }

  const payload = new URLSearchParams({
    secret: env.RECAPTCHA_SECRET_KEY,
    response: token,
  });

  if (remoteIp) {
    payload.set("remoteip", remoteIp);
  }

  const response = await fetch(RECAPTCHA_VERIFY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: payload.toString(),
    cache: "no-store",
  });

  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as RecaptchaVerifyResponse;
  return data.success === true;
}

