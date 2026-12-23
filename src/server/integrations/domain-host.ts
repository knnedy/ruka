import "server-only";
import { resolveTxt } from "node:dns/promises";
import { env } from "@/lib/env";

// Where custom Domains are attached so they get traffic and https. Vercel when configured;
// otherwise a local stand-in that accepts everything (development and tests).
export type DomainHost = {
  target: { cname: string; ip: string };
  add(hostname: string): Promise<{ ok: true } | { ok: false; message: string }>;
  remove(hostname: string): Promise<void>;
  /** True once the routing record points at us and https can be issued. */
  configured(hostname: string): Promise<boolean>;
};

const VERCEL_TARGET = { cname: "cname.vercel-dns.com", ip: "76.76.21.21" };

function vercel(token: string, project: string, team?: string): DomainHost {
  const q = team ? `?teamId=${encodeURIComponent(team)}` : "";
  const call = (path: string, init?: RequestInit) =>
    fetch(`https://api.vercel.com${path}${q}`, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, signal: AbortSignal.timeout(8000) });
  return {
    target: VERCEL_TARGET,
    async add(hostname) {
      const res = await call(`/v10/projects/${project}/domains`, { method: "POST", body: JSON.stringify({ name: hostname }) }).catch(() => null);
      if (!res) return { ok: false, message: "Couldn't reach the hosting provider. Try again in a minute." };
      if (res.ok) return { ok: true };
      const body = (await res.json().catch(() => ({}))) as { error?: { code?: string } };
      if (body.error?.code === "domain_already_in_use" || res.status === 409) return { ok: false, message: "That domain is connected to another site. Remove it there first." };
      return { ok: false, message: "The hosting provider wouldn't accept that domain." };
    },
    async remove(hostname) {
      await call(`/v9/projects/${project}/domains/${encodeURIComponent(hostname)}`, { method: "DELETE" }).catch(() => null);
    },
    async configured(hostname) {
      const res = await call(`/v6/domains/${encodeURIComponent(hostname)}/config`).catch(() => null);
      if (!res?.ok) return false;
      const body = (await res.json().catch(() => ({}))) as { misconfigured?: boolean };
      return body.misconfigured === false;
    },
  };
}

const local: DomainHost = {
  target: VERCEL_TARGET,
  add: async () => ({ ok: true }),
  remove: async () => {},
  configured: async () => true,
};

export const domainHost: DomainHost = env.VERCEL_API_TOKEN && env.VERCEL_PROJECT_ID ? vercel(env.VERCEL_API_TOKEN, env.VERCEL_PROJECT_ID, env.VERCEL_TEAM_ID) : local;

/** The TXT values at a name; empty when there are none or DNS fails. */
export async function txtRecords(name: string): Promise<string[]> {
  const rows = await resolveTxt(name).catch(() => [] as string[][]);
  return rows.map((parts) => parts.join(""));
}
