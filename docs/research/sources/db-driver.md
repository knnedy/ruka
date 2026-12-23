# DB driver for Ruka: Drizzle 0.45 + Postgres (local) / Neon (Vercel Fluid)

Researched 2026-12-21. Primary sources only. "(unverified)" marks anything I could not confirm.

## 1. Drizzle Postgres drivers today
- **Drizzle 0.45.4 is the latest stable release (2026-10-08). 1.0.0-rc.6 (2026-11-20) is a pre-release** ([releases](https://github.com/drizzle-team/drizzle-orm/releases)).
- The live docs already describe v1. They list a new native driver, `drizzle-orm/postgres` ("Use it for new projects"), next to `drizzle-orm/node-postgres` (`pg`) and `drizzle-orm/postgres-js` (`postgres`) ([get-started-postgresql](https://orm.drizzle.team/docs/get-started-postgresql)). The v1 native driver detects poolers on its own (`-pooler.` hosts, any Vercel connection) and turns off named prepared statements there. **That driver is not in 0.45.**
- Neon drivers in the v1 docs are `drizzle-orm/postgres/neon-http` and `drizzle-orm/postgres/neon-ws`. The legacy `neon-http` and `neon-serverless` drivers (used by 0.45) need `@neondatabase/serverless` ([connect-neon](https://orm.drizzle.team/docs/connect-neon)). The 0.45-era import paths `drizzle-orm/neon-http` and `drizzle-orm/neon-serverless` are confirmed in [Neon's guide](https://neon.com/guides/local-development-with-neon) and in the 0.45.4 source.
- Drizzle's Neon recommendation: neon-http is "the fastest option" for single queries and non-interactive transactions in serverless/edge. Use neon-ws when you need interactive transactions. Use TCP for long-running servers ([connect-neon](https://orm.drizzle.team/docs/connect-neon)). That page has no Fluid-specific guidance.
- **Vercel Postgres no longer exists.** Existing databases were moved to Neon in December 2024. New projects use Marketplace integrations ([vercel.com/docs/postgres](https://vercel.com/docs/postgres)). Avoid `drizzle-orm/vercel-postgres`.

## 2. Vercel Fluid compute and `attachDatabasePool`
- Create the pool outside the handler. With Fluid, concurrent requests on one instance reuse its connections, and each new instance creates its own pool ([@vercel/functions ref](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package), updated 2026-12-16).
- Call `attachDatabasePool(pool)` right after you create the pool. Idle timers stop while an instance is suspended, so this lets the pool close idle connections before suspension.
- Supported pools: **PostgreSQL (`pg`)**, MySQL2, MariaDB, MongoDB, ioredis, cassandra-driver. **postgres-js and the Neon `Pool` are not listed.**
- Release checked-out clients in `finally`. Size pools so the total across instances stays under the DB limit. Try a short idle timeout (around 5 s) if connections linger (same page).
- In Next.js ≥15.1, use `after()` from `next/server` for post-response work. It shares the route's `maxDuration` and is not retried on failure (same page).

## 3. Neon's guidance for Vercel
- **Fluid compute: use standard TCP plus a pool.** Neon's own example is node-postgres + Drizzle + `attachDatabasePool`. **Classic (non-Fluid) serverless: use `@neondatabase/serverless` over HTTP/WebSocket** ([vercel-connection-methods](https://neon.com/docs/guides/vercel-connection-methods)).
- Latency (same page): connection setup costs about 8 round trips for TCP, 3 for HTTP, 4 for WebSocket. On warm Vercel functions, pooled TCP, HTTP and WS queries were "within about 70 ms of each other". Apps with many cold starts may still benefit from HTTP, so benchmark.
- PgBouncer (pooled `-pooler` string) runs in transaction mode. Protocol-level prepared statements work (PgBouncer ≥1.22, max 1000 per connection). SQL `PREPARE`, session `SET` and temp tables do not. Use the **direct** string for migrations ([connection-pooling](https://neon.com/docs/connect/connection-pooling)).
- **neon-http has no interactive transactions.** The driver README says "sessions and transactions are not supported" over fetch; only the non-interactive `transaction([...])` is available ([README](https://github.com/neondatabase/serverless/blob/main/README.md)). In Drizzle 0.45.4, `db.transaction()` on neon-http throws `'No transactions support in neon-http driver'`; use `db.batch()` instead ([source](https://github.com/drizzle-team/drizzle-orm/blob/0.45.4/drizzle-orm/src/neon-http/session.ts)).
- The Neon WebSocket `Pool`/`Client` "must be connected, used and closed within a single request handler" in serverless environments ([README](https://github.com/neondatabase/serverless/blob/main/README.md)). That rules out a module-level pool. Whether this still applies on Fluid is (unverified).

## 4. Neon serverless driver against plain local Postgres
- Possible, but it needs a proxy. Neon's guide runs Docker Compose with `postgres:17` plus `ghcr.io/timowilhelm/local-neon-http-proxy:main` on :4444. The connection string uses host `db.localtest.me` ([guide](https://neon.com/guides/local-development-with-neon)).
- Required `neonConfig` overrides in development:
  - `fetchEndpoint` → `http://db.localtest.me:4444/sql`
  - `useSecureWebSocket = false`
  - `wsProxy = host => host + ':4444/v2'`
  - `webSocketConstructor = ws` only on Node ≤21
- `*.localtest.me` needs internet DNS. Offline, add a hosts entry (same guide).
- Driver options `wsProxy` and `fetchEndpoint` are documented for non-Neon databases ([CONFIG.md](https://github.com/neondatabase/serverless/blob/main/CONFIG.md)).
- Net effect: a plain local Postgres alone is **not** enough. You need the extra proxy container and environment-dependent config.

## 5. postgres-js
- v4.0.0 was released 2026-10-29. The latest is v4.3.0 (2026-12-08), and v3.4.11 is still maintained ([releases](https://github.com/porsager/postgres/releases)).
- v4 changes how parameters are typed: the server decides (`infer: false` by default), and a `Date` against `timestamp` is taken as UTC. A reserved connection is no longer typed with `begin`/`end`. A statement name already on the server (pooler case) is prepared again instead of failing `42P05` ([v4.0.0 notes](https://github.com/porsager/postgres/releases/tag/v4.0.0)). Whether Drizzle 0.45's timestamp mapping is affected is (unverified).
- **[drizzle-orm#6686](https://github.com/drizzle-team/drizzle-orm/issues/6686) is OPEN** (opened 2026-11-16, reported on drizzle-orm 0.45.4 + postgres 4.1.0). The `postgres-js` adapter rejects a `ReservedSql` with TS2345. The report is a compile-only repro limited to `sql.reserve()`; a community fix branch exists but is not merged. Plain `drizzle(postgres())` type-checks per the report.
- Drizzle docs: postgres.js uses prepared statements by default, which "could be an issue" in some environments, and you may need to opt out with `prepare: false` ([get-started-postgresql](https://orm.drizzle.team/docs/get-started-postgresql)). Neon's PgBouncer supports protocol-level prepared statements, so this is less of a problem on Neon. Neither source discourages postgres-js outright.
- postgres-js is **not** in Vercel's `attachDatabasePool` supported list (section 2).

## 6. Next.js 16 / Turbopack / `after()` caveats
- `pg` is on Next.js's built-in `serverExternalPackages` list (not bundled, native `require`). `postgres` and `@neondatabase/serverless` are not on it ([docs](https://nextjs.org/docs/app/api-reference/config/next-config-js/serverExternalPackages), updated 2026-11-21). I found no specific Turbopack breakage reports (unverified).
- `after()`: the click insert runs after the response on the same instance. A module-level `pg` pool plus `attachDatabasePool` serves it fine. The Neon WS `Pool` has to be created and closed per request, which makes `after()` writes awkward. neon-http is stateless, so it is fine.
- Dev hot reload creates a new module-level pool on each reload unless it is cached on `globalThis` (common practice; no primary doc found, so unverified).

## Recommendation
**Use `drizzle-orm/node-postgres` (`pg.Pool`) with `attachDatabasePool`.**
- **Same everywhere:** it talks plain TCP to local Postgres with no proxy and to Neon's `-pooler` string on Vercel, and only `DATABASE_URL` changes.
- **Officially backed:** it is the pattern both Vercel and Neon document for Fluid compute, and the only Postgres pool `attachDatabasePool` lists.
- **Transactions:** it supports interactive `db.transaction()`.
- **Fast redirect lookups:** on a warm instance the redirect SELECT reuses a pooled connection, so there is no per-request handshake. Neon measured it within about 70 ms of HTTP.
- **Bundling:** Next.js already treats `pg` as an external package.
- **Pool settings:** a module-level pool, a small `max`, and a short idle timeout (around 5 s).
- **Migrations:** use the direct (non-pooler) URL.

Rejected options:
- **neon-http:** no interactive transactions, and it needs a proxy locally.
- **neon-ws `Pool`:** per-request lifecycle, needs a proxy locally, and is not attachable.
- **postgres-js v4:** open #6686, v4 parameter-typing changes, and not supported by `attachDatabasePool`.

Revisit when Drizzle v1's native `drizzle-orm/postgres` driver goes stable, since it detects poolers automatically.
