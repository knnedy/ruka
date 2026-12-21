import "server-only";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { AppError, type AppErrorCode, type FieldErrors } from "./errors";

export type ActionResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: AppErrorCode; message: string; fields?: FieldErrors } };

// Parses input, runs the handler, and returns AppErrors as results. Anything else is rethrown,
// including Next's redirect/notFound signals, so they are never swallowed.
export function action<Schema extends z.ZodType, T>(
  schema: Schema,
  handler: (input: z.output<Schema>) => Promise<T>,
) {
  return async (input: z.input<Schema>): Promise<ActionResult<T>> => {
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      const { fieldErrors } = z.flattenError(parsed.error);
      return {
        ok: false,
        error: { code: "invalid", message: "Check the highlighted fields.", fields: fieldErrors },
      };
    }
    try {
      return { ok: true, data: await handler(parsed.data) };
    } catch (error) {
      unstable_rethrow(error);
      if (error instanceof AppError) {
        return { ok: false, error: { code: error.code, message: error.message, fields: error.fields } };
      }
      throw error;
    }
  };
}
