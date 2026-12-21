import { hashPassword } from "better-auth/crypto";
import { Client } from "pg";
import { BASE_URL, E2E_DB, PORT } from "./env";

// A page on the test server itself, so following a Link never leaves the machine.
export const destinationFor = (slug: string) => `${BASE_URL}/sign-in?reached=${slug}`;

async function withClient<T>(run: (client: Client) => Promise<T>) {
  const client = new Client({ connectionString: E2E_DB.url });
  await client.connect();
  try {
    return await run(client);
  } finally {
    await client.end();
  }
}

export function workspaceIdFor(email: string) {
  return withClient(async (c) => {
    const { rows } = await c.query(
      "select m.workspace_id from members m join users u on u.id = m.user_id where u.email = $1",
      [email],
    );
    return rows[0]?.workspace_id as string;
  });
}

// Inserted directly (bypassing Destination rules, which reject localhost); Link UI is Stage 7.
export function seedLink(link: {
  slug: string;
  workspaceId?: string;
  password?: string;
  expired?: boolean;
  flag?: "warned" | "blocked";
}) {
  return withClient(async (c) => {
    const workspaceId =
      link.workspaceId ?? (await c.query("insert into workspaces (name) values ('E2E') returning id")).rows[0].id;
    await c.query("insert into domains (hostname) values ($1) on conflict do nothing", [`localhost:${PORT}`]);
    const domainId = (await c.query("select id from domains where hostname = $1", [`localhost:${PORT}`])).rows[0].id;
    await c.query(
      `insert into links (workspace_id, domain_id, slug, destination, title, password_hash, expires_at, flag, flag_reason)
       values ($1, $2, $3, $4, $5, $6, $7, coalesce($8::link_flag, 'none'), $9)`,
      [
        workspaceId,
        domainId,
        link.slug,
        destinationFor(link.slug),
        `E2E ${link.slug}`,
        link.password ? await hashPassword(link.password) : null,
        link.expired ? new Date(Date.now() - 60_000) : null,
        link.flag ?? null,
        link.flag ? "Reported as phishing." : null,
      ],
    );
  });
}

export function clicksFor(slug: string) {
  return withClient(async (c) => {
    const { rows } = await c.query(
      "select e.is_owner, e.is_bot from analytics_events e join links l on l.id = e.link_id where l.slug = $1 order by e.occurred_at",
      [slug],
    );
    return rows as { is_owner: boolean; is_bot: boolean }[];
  });
}

export function reportsFor(slug: string) {
  return withClient(async (c) => {
    const { rows } = await c.query(
      "select r.reason from link_reports r join links l on l.id = r.link_id where l.slug = $1",
      [slug],
    );
    return rows as { reason: string }[];
  });
}

// A published Page with the given document, inserted directly (the editor arrives with 7.4b).
export function seedPage(page: { handle: string; workspaceId?: string; document: unknown }) {
  return withClient(async (c) => {
    const ws = page.workspaceId ?? (await c.query("insert into workspaces (name) values ('E2E pages') returning id")).rows[0].id;
    const { rows } = await c.query(
      "insert into pages (workspace_id, handle, name, draft, published, published_at) values ($1, $2, $2, $3, $3, now()) returning id",
      [ws, page.handle, JSON.stringify(page.document)],
    );
    return { id: rows[0].id as string, workspaceId: ws as string };
  });
}

export function linkIdFor(slug: string) {
  return withClient(async (c) => (await c.query("select id from links where slug = $1", [slug])).rows[0]?.id as string);
}

export function pageEventsFor(handle: string) {
  return withClient(async (c) => {
    const { rows } = await c.query(
      `select e.kind, e.surface from analytics_events e join pages p on p.id = coalesce(e.page_id, e.via_page_id) where p.handle = $1 order by e.occurred_at`,
      [handle],
    );
    return rows as { kind: string; surface: string }[];
  });
}

export function workspaceIdForLink(slug: string) {
  return withClient(async (c) => (await c.query("select workspace_id from links where slug = $1", [slug])).rows[0]?.workspace_id as string);
}
