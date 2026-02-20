import {NextResponse} from "next/server";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "CAPTCHA_FAILED"
  | "RATE_LIMITED"
  | "UNAUTHORIZED"
  | "AUTH_FAILED"
  | "INTERNAL_ERROR";

export type ApiErrorBody = {
  ok: false;
  error: {
    code: ApiErrorCode;
    message: string;
    details?: unknown;
  };
};

export type ApiSuccessBody<TData extends Record<string, unknown> = Record<string, never>> = {
  ok: true;
  data: TData;
};

export function apiError(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: unknown,
  headers?: HeadersInit,
) {
  const body: ApiErrorBody = {
    ok: false,
    error: {
      code,
      message,
      ...(details === undefined ? {} : {details}),
    },
  };

  return NextResponse.json(body, {status, headers});
}

export function apiSuccess<TData extends Record<string, unknown>>(data: TData, status = 200) {
  const body: ApiSuccessBody<TData> = {
    ok: true,
    data,
  };

  return NextResponse.json(body, {status});
}
