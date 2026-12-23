export type AppErrorCode = "invalid" | "not_found" | "forbidden" | "conflict" | "limit_exceeded";

export type FieldErrors = Record<string, string[] | undefined>;

// Expected failures that services throw and actions turn into results (ADR 0009).
export class AppError extends Error {
  constructor(
    readonly code: AppErrorCode,
    message: string,
    readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = "AppError";
  }
}
