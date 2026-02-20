import {Prisma} from "@prisma/client";

type RetryOptions = {
  retries?: number;
  initialDelayMs?: number;
};

function isPoolTimeoutError(error: unknown) {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2024"
  );
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function withPrismaReadRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {},
): Promise<T> {
  const retries = options.retries ?? 2;
  const initialDelayMs = options.initialDelayMs ?? 120;

  let attempt = 0;
  while (true) {
    try {
      return await operation();
    } catch (error) {
      if (!isPoolTimeoutError(error) || attempt >= retries) {
        throw error;
      }

      const delay = initialDelayMs * 2 ** attempt;
      attempt += 1;
      await sleep(delay);
    }
  }
}

