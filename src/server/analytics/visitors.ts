import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import db from "@/server/db";
import { visitorKeySecrets } from "@/server/db/schema";

export function utcDay(date: Date) {
  return date.toISOString().slice(0, 10);
}

async function secretFor(day: string) {
  await db
    .insert(visitorKeySecrets)
    .values({ day, secret: randomBytes(32).toString("base64") })
    .onConflictDoNothing();
  const [row] = await db.select().from(visitorKeySecrets).where(eq(visitorKeySecrets.day, day));
  return row.secret;
}

export function clientIp(headers: Headers) {
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || headers.get("x-real-ip") || "";
}

// HMAC of IP, user agent and Workspace under the day's secret; the IP itself is discarded (ADR 0002).
export async function visitorKey(input: { headers: Headers; workspaceId: string; day: string }) {
  const secret = await secretFor(input.day);
  const material = [clientIp(input.headers), input.headers.get("user-agent") ?? "", input.workspaceId].join("|");
  return createHmac("sha256", Buffer.from(secret, "base64")).update(material).digest("hex").slice(0, 32);
}
