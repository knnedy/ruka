"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { action } from "@/server/action";
import { REPORT_REASONS, reportLink } from "@/server/services/inspector";

const schema = z.object({
  slug: z.string().max(60),
  reason: z.enum(REPORT_REASONS),
  details: z.string().max(1000).optional(),
});

export const report = action(schema, async (input) => {
  const requestHeaders = await headers();
  await reportLink({ ...input, host: requestHeaders.get("host"), headers: requestHeaders });
  return { reported: true };
});
