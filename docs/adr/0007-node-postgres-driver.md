# node-postgres (`pg`) as the database driver

Drizzle talks to Postgres through `drizzle-orm/node-postgres` with one module-level `pg.Pool`
registered with Vercel's `attachDatabasePool`. It runs unchanged on local Postgres and Neon's
pooled URL, supports transactions, and is the pool Vercel and Neon document for Fluid compute;
migrations use Neon's direct URL. Evidence: `docs/research/sources/db-driver.md`.

## Considered Options

- **postgres-js (Linksy's driver):** faster in benchmarks, but not supported by
  `attachDatabasePool`, may need `prepare: false` behind Neon's pooler, and v4 is blocked by an
  open Drizzle adapter bug (#6686). The speed gap is invisible for single-row redirect lookups.
- **Neon serverless (`neon-http`):** no `db.transaction()`, and local development needs an extra
  proxy container in front of Postgres.
