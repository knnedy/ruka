# Handoff

Running log of the Linksy → Ruka rebuild. Updated with every commit.

## Stage plan

0. Rename + baseline (done)
1. Upgrades (done)
2. Competitor research + feature selection (done)
3. Data model redesign
4. Architecture + file tree
5. Core redirect path + correctness, security, tests, CI
6. Design system
7. Features
8. Screen redesign, docs, deploy

## Findings (from initial read, 2026-12-21)

- Already on Next 16.0.1, React 19.2.0, Tailwind v4, `src/proxy.ts`.
- App is link-in-bio (`/@username` profiles) plus link records; no `/:slug` redirect
  route exists and nothing writes `click_event`.
- Link passwords stored as plaintext; `click_event.ip` and `profile_view.ip` store raw IPs.
- `@better-fetch/fetch` imported in proxy.ts but not declared in package.json.
- `drizzle db:migrate` actually runs `drizzle-kit push`.

## Stage 0 log

- [x] Agent skills config (docs/agents) + this file
- [x] Switch to pnpm (pnpm 12.18.0; builds allowed: esbuild, sharp, unrs-resolver)
- [x] Rename Linksy → Ruka (UI copy, metadata, package name, interim README). Placeholder domain `ruka.link` — confirm real domain
- [x] Declare `@better-fetch/fetch` (pnpm does not hoist it; build broke without it).
  That commit also carries the `lint` → `eslint .` and new `typecheck` scripts.
- [x] ESLint flat config for eslint-config-next 16 (FlatCompat crashed); ignore `.claude/`
- [x] AGENTS.md via `@next/codemod agents-md` (docs index for 16.0.1; regenerate after the Next upgrade). `.next-docs/` gitignored.

Stage 0 complete.

## Baseline (2026-12-21)

Versions: Node 26.13.0, pnpm 12.18.0, Next 16.0.1, React 19.2.0, TypeScript 5.9.3,
Tailwind 4.1.16, ESLint 9.38.0, Drizzle ORM 0.44.7, drizzle-kit 0.31.6, Better Auth 1.3.34.

- `pnpm test`: no test runner yet.
- `pnpm lint`: 2 errors, 4 warnings (pre-existing).
  - error `react-hooks/set-state-in-effect` src/app/components/home/header.tsx:35
  - error `react-hooks/purity` (Math.random in render) src/components/ui/sidebar.tsx:611
  - 4 × `react-hooks/incompatible-library` (react-hook-form `watch`, TanStack Table)
- `pnpm typecheck` / `pnpm build`: fail on 4 pre-existing type errors.
  - profile-tab.tsx:13 imports missing `ProfileData` from `@/lib/types`; :99 implicit any
  - links/[linkId]/page.tsx:20 missing `clickData`, `referrerData` props
  - proxy.ts `@better-fetch/fetch` (fixed in stage 0)
- No `.env`; DB-dependent pages untested at runtime.

## Stage 1 log

- [x] 1.0 Fix pre-existing errors: `ProfileData` → `ProfileInfo`; optional analytics props on
  link detail; header scroll via `useSyncExternalStore`; sidebar skeleton width via lazy `useState`.
  Now: typecheck clean, lint 0 errors / 4 warnings (incompatible-library), build green.
  - Bad practice to fix in Stage 4: server actions' try/catch swallows Next's
    DYNAMIC_SERVER_USAGE (`/dashboard/links` logs it during build).
- [x] 1.1 Next 16.0.1 → 16.5.3, React 19.2.0 → 19.3.1, eslint-config-next 16.5.3 via
  `@next/codemod upgrade latest --skip-adoption` (feature adoption deferred to Stage 4).
  Codemod pinned React exactly and added pnpm overrides for @types/react(-dom).
  New hooks lint errors fixed: `useIsMobile` via `useSyncExternalStore`; color picker
  ref write moved into an effect. AGENTS.md regenerated for 16.5.
- [x] 1.2 Tailwind 4.1.16 → 4.3.5 (+ @tailwindcss/postcss), tailwind-merge 3.7.3,
  tw-animate-css 1.5.0. No code changes needed.
- [x] 1.3 shadcn re-init on Base UI (`base-nova`, `@base-ui/react` 1.10). 30 components
  re-added; all 19 Radix packages removed.
  - `asChild` → `render` (+ `nativeButton={false}` for links) via a jscodeshift codemod on
    51 sites, 4 by hand. Checkbox `indeterminate` prop; Select `onValueChange` null guards.
  - Ported by hand: `form.tsx` FormControl (cloneElement + Base UI `mergeProps`),
    color-picker sliders (Base UI Slider), Radix icons → lucide.
  - shadcn init also pulled: `cn` (official shadcn class merger, used by new components),
    `shadcn` (for `shadcn/tailwind.css`), recharts 2 → 3.8, react-day-picker 9 → 10.
  - Reverted init side effects: it replaced `src/lib/utils.ts` (deleting app helpers) and
    added a duplicate Geist font loader.
  - Not yet verified in a browser: needs `.env.local` + local DB to smoke-test screens.
- [x] 1.4 Better Auth 1.3.34 → 1.7.31, @better-fetch/fetch 1.1.18 → 1.3.3. Schema diff
  (CLI is now the `auth` package): no column changes, so no migration. 1.7 recommends
  indexes on session.user_id, account.user_id, verification.identifier; folded into Stage 3.
  - Stage 4 note: proxy calls `/api/auth/get-session` over HTTP; in Next 16 proxy runs on
    Node, so it can call `auth.api.getSession` directly (or a cookie check) instead.
- [x] 1.5 Minor/patch bumps: color, date-fns, geist, react-hook-form, react-icons, react-qr-code,
  recharts 3.11, sonner, drizzle-kit 0.31.11. react-icons 5.7 dropped 6 Simple Icons brands
  (Canva, Adobe, Heroku, SendGrid, Twilio, Salesforce); those domains now fall back to the globe.
  Skipped: lodash, @eslint/eslintrc (being removed in 1.8); pnpm itself (tooling, not a dep).
- [x] 1.6a zod 3 → 4.6, @hookform/resolvers 5 → 7 (v6/v7 breaks only touch Effect/TypeBox
  resolvers). Schemas moved to v4 idioms: `z.url()`, `z.email()`, `{ error }`.
  - Security note for Stage 5: `z.url()` still accepts `javascript:` / `data:` URLs.
  - `src/lib/link-schema.ts` duplicates `links-table/table-schema.ts`; dedupe in Stage 4.
- [x] 1.6b drizzle-orm 0.44 → 0.45.4 (fixes only). postgres 3.4.7 → 3.4.11 (has v4's security
  fixes). postgres v4 deferred: full protocol rewrite, open drizzle adapter bug #6686, and the
  driver choice (postgres-js vs Neon serverless vs node-postgres) is a Stage 3 ADR.
- [x] 1.6c lucide-react 0.503 → 1.x. v1 removed brand icons (footer socials moved to
  react-icons/fa6) and sets `aria-hidden` on icons by default.
- [x] 1.6d nanoid 5 → 6 (faster; drops Node 18/20 — Vercel must run Node 22+).
- [x] Removed unused `dashboard/components/data-table.tsx` (shadcn demo, never imported).
- [x] 1.6e @tanstack/react-table 8 → 9.3. Links table: `useTable` + `table-features.ts`
  (filtering, faceting, visibility, pagination, selection; sorting dropped as no UI used it),
  `TFeatures` generics, `VisibilityState` → `ColumnVisibilityState`, state via
  `table.store.state` in child components. Select-all `indeterminate` now gated on
  `!getIsAllPageRowsSelected()` (v9 changed `getIsSomePageRowsSelected` semantics).
- [x] 1.6f @types/node 20 → 24 and `engines.node >=24` (target Vercel's Node 24 runtime; confirm
  in Vercel project settings). Deferred: ESLint 10 (eslint-plugin-react, jsx-a11y, import
  declare eslint ≤9), TypeScript 7 (user decision; eslint-config-next also caps TS <6.1).
- [x] 1.7 Auth check: Better Auth is the only auth library (code, package.json, lockfile).
- [x] 1.8 Cleanup: lodash → `src/lib/debounce.ts`; removed lodash, @types/lodash,
  @eslint/eslintrc, @dnd-kit/modifiers. Kept react-icons (brand logos lucide lacks) and
  @dnd-kit core/sortable (profile link reorder) pending the Stage 2 product decision.

Stage 1 complete. Needs a manual smoke test with `.env.local` + local DB (Base UI swap).

## Stage 2 log

- [x] 2.1 Research: 4 parallel source files in `docs/research/sources/` (short-link SaaS,
  link-in-bio, OSS + privacy + safety, user voice + trends). Gaps: Reddit/G2/Capterra blocked,
  Bio.link 403.
- [x] 2.2–2.3 Synthesis in `docs/research/competitors.md`: landscape matrix, pricing, privacy
  posture, borrowable features, 12 ranked gaps, positioning, v1/v1.1/later shortlist,
  11 open decisions.
- [ ] 2.4 User runs `/grill-with-docs` (→ GLOSSARY.md, docs/adr), then `/to-spec`.
- [x] 2.4a `/grill-with-docs` (4 rounds): `GLOSSARY.md` + ADRs 0001–0007 in `docs/adr/`.
  Decisions not worth an ADR (go into the spec): no payments in v1; email+password only for
  now; core-first then services (Resend+reset → Google → Web Risk → custom domains → Vercel
  Blob); free unlimited static QR; Web Risk fails open with recheck; abuse-only limits in
  Postgres; local storage module; dev geo "unknown"; verification enforced at launch; clean
  DB reset (no data to keep); short domain configurable; usernames dropped (Handles on Pages);
  Page editor: split view, drafts + publish, 8–12 themes, rich backgrounds, layouts, Featured
  Block, logo palette, light/dark, perf budget; click loss tolerated with one retry.
- [x] 2.4b `/to-spec`: spec published as GitHub issue #1 (label ready-for-agent). Seams: service layer (Vitest + real Postgres) and thin Playwright.

Stage 2 complete.

## Stage 3 log (data model)

- [x] 3.0 Removed Linksy feature code (dashboard, customize, link screens, `[username]` profile,
  server actions, dead lib helpers); placeholder `/dashboard`. Auth is email-only: username
  plugin and fields removed; auth client no longer reads server-only `BETTER_AUTH_URL`.
  Kept shadcn UI primitives and deps (dnd-kit, tanstack table, react-qr-code) for the rebuild.
- [x] 3.1 Driver `postgres` → `pg` + `@vercel/functions` `attachDatabasePool` (max 5, idle 5s),
  Drizzle `casing: snake_case`. `src/lib/env.ts` validates server env with zod and fails fast;
  `SKIP_ENV_VALIDATION=1` bypasses it for builds without secrets. `drizzle.config.ts` loads env
  via `@next/env` (pinned to Next's version) and prefers `DATABASE_URL_DIRECT`. `.env.example` added.
  User's `.env` has only `DATABASE_URL`: needs BETTER_AUTH_SECRET, BETTER_AUTH_URL, NEXT_PUBLIC_SHORT_DOMAIN.
- [x] 3.2 `db:migrate` now runs versioned migrations (`drizzle-kit migrate`, was `push`). Added
  `db:reset` (tsx script; refuses any non-localhost host or NODE_ENV=production). Removed the
  Linksy `0000` migration and `db:introspect`. Note: run pnpm with `< /dev/null`; pnpm 12 can
  hang on an "agent skills awaiting approval" prompt (@tanstack/react-table).
- [x] 3.3 Schema split into `src/server/database/schema/` by domain. Auth tables plural with UUIDv7
  defaults, timestamptz, indexes on sessions/accounts `user_id` and `verifications.identifier`.
  Raw IPs: a `session.create.before` hook nulls `ip_address` and a CHECK constraint enforces it.
  Note: `drizzle-kit export` ignores `casing`; preview with `generate` into a temp dir instead.
- [x] 3.4 `workspaces` and `members` (role enum owner/editor/viewer, unique per workspace+user).
- [x] 3.5 `domains` (lowercase hostname; null workspace = shared), `links` (lowercase Slug unique
  per Domain, CHECKs for case and 301/302, default 302 because browsers cache 301 and skip
  analytics and edits; workspace FK RESTRICT so deletion goes through the Slug-retiring service;
  partial index for fail-open safety rechecks), `retired_slugs`, `tags` (case-insensitive unique
  name), `link_tags`. QR style zod schema in `src/lib/qr/style.ts`.
- [x] 3.6 `link_reports` (reason/status enums), `usage_counters` (workspace+metric+day),
  `rate_limit_buckets` (hashed key + fixed window, indexed for purge). No Redis.
- [x] 3.7 (moved before analytics, which references Pages) `uploads` (purpose enum, storage key)
  and `pages` (lowercase unique Handle, `draft` + `published` jsonb, `published_at`). Change from
  plan: layout, Theme, SEO and footer live inside the document so nothing goes live before
  Publish. zod `pageDocumentSchema` in `src/lib/pages/document.ts`: six Block types, link
  Blocks hold a `linkId` only, https-only embeds, schedule order, unique Block IDs, Theme with
  overrides and six background kinds. Block → Link refs are JSON (no FK): render skips missing.
  `links.preview_image_id` → uploads.
- [x] 3.8 `analytics_events` (renamed from `click_events`: holds Clicks and Page views). CHECK:
  a Click has `link_id` only, a Page view `page_id` only; `via_page_id` (SET NULL) keeps Page
  Clicks in Link history if the Page is deleted. BRIN on `occurred_at` for retention purges.
  Rollups `daily_link_stats` / `daily_page_stats` (Link|Page, day, dimension, value) with
  clicks/views, visitors, bot counts; `daily_visitors` dedupes uniques per day (visitors are
  counted in every dimension on their first event that day, an accepted approximation);
  `visitor_key_secrets` one base64 secret per day (drizzle 0.45 has no bytea).
- [x] 3.9 `drizzle/migrations/0000_init.sql`: 21 tables, 11 enums. `db:seed` (local-only) signs
  up `dev@ruka.test` through Better Auth, then adds a Workspace, shared Domain from
  `NEXT_PUBLIC_SHORT_DOMAIN`, 3 Links (one paused), a Retired slug `old`, a tag and a published
  Page `dev`. Sign-up does not create a Workspace yet (Stage 5 service).
- [x] 3.10 User added env vars, ran reset + migrate + seed, and signed in successfully.
- [x] Removed `.env.example` (user's choice). Required vars are the zod schema in `src/lib/env.ts`.

Stage 3 complete.
- [x] Removed React Scan (`<script>` from unpkg in the root layout, ran in production for every
  visitor). If wanted for profiling later, load it only in development.

## Committed scope: screen redesigns (user request, 2026-12-21)

- **Dashboard:** rebuilt from scratch on the new design system (Stage 6), not restyled Linksy
  screens: Links list and editor, Link analytics, Pages and the split-view Page editor, QR,
  import/export, settings, Workspace switcher. Placeholder `/dashboard` until then.
- **Auth screens:** sign-in and sign-up redesigned in Stage 6 alongside the tokens, then extended
  with verification, forgot/reset password and Google sign-in in the services phase.
- **Logo and favicon:** new Ruka logo and favicon later (current `favicon.ico` is Linksy's);
  do it with the design system in Stage 6 or at the Stage 8 polish.
- Both use impeccable for direction/critique/polish and emil-design-eng for motion; light and
  dark; prefers-reduced-motion respected.

## Stage 4 log (architecture)

- [x] 4.1 ADRs 0008 (redirect route handler; nested interstitials `/abc/unlock` etc.; rewrites
  for `+` and `/@handle`), 0009 (data → services → action wrapper, `AppError`, `unstable_rethrow`),
  0010 (active Workspace cookie; idempotent personal Workspace, since Better Auth after-hooks run
  post-commit). Spec #1 said "same transaction"; superseded by ADR 0010.
- [x] 4.2 Route groups: `(marketing)` landing, `(auth)`, `(app)/dashboard`. Theme provider and
  toggle moved to `src/components`. Removed Linksy `lib/types.ts` and dead `lib/utils.ts`
  helpers (only `cn` remains). Added `suppressHydrationWarning` on `<html>` (next-themes).
  Kept the `i.pravatar.cc` image domain: landing testimonials still use it until the redesign.
- [x] 4.3 `src/server/database` → `src/server/db`; `src/lib/auth.ts` → `src/server/auth/auth.ts`.
  `server-only` on db, auth, session and action modules; scripts run with
  `tsx --conditions=react-server` (tests will need the same condition or an alias).
  `server/auth/session.ts` (`getSession` cached per request, `requireSession`),
  `server/errors.ts` (`AppError`), `server/action.ts` (zod parse → handler → result, with
  `unstable_rethrow`). `(app)/layout.tsx` requires a session for the whole group.
- [x] 4.4 `server/data/workspaces.ts` (memberships, create with owner, per-user advisory lock),
  `server/services/workspaces.ts` (`ensurePersonalWorkspace`, idempotent and concurrency-safe,
  named "<first name>'s workspace"), `requireMember()` returns user, `Actor`, Workspace and
  memberships (cookie `ruka_workspace` trusted only if a member). Better Auth `user.create.after`
  bootstraps the Workspace; seed now uses it. Needs user check: new sign-up shows its Workspace.
- [x] 4.5 Proxy is a cookie-presence check (`getSessionCookie`) on `/dashboard/*` only; no HTTP
  session fetch, no `/@username` rewrite. `next.config` beforeFiles rewrites: `/@:handle` → `/p/:handle`,
  `/:slug+` → `/inspect/:slug` (patterns verified with Next's path-to-regexp). Placeholder
  `(public)/p/[handle]` and `(public)/inspect/[slug]` return 404. Removed `@better-fetch/fetch`
  (Better Auth ships its own). Reserved Slugs/Handles must include `p`, `inspect`, `dashboard`,
  `sign-in`, `sign-up`, `api` and every other top-level route.

Stage 4 complete (pending user review).

## Stage 5 log (core redirect path, tests, CI)

- [x] 5.1 Vitest 5.1 (`vitest.config.mts`, native `resolve.tsconfigPaths`, `server-only` aliased to
  an empty module). Global setup drops/creates the test DB (`TEST_DATABASE_URL`, else
  `DATABASE_URL` renamed `ruka_test`; refuses names not ending `_test`) and runs migrations;
  each test truncates all tables. Files run serially. `createMember()` signs up via Better Auth.
  First tests: personal Workspace on sign-up; concurrent bootstrap creates exactly one. The race
  test first passed even without the advisory lock (pool connections opened serially); it now
  warms 5 connections and was verified to fail 3/3 without the lock and pass 3/3 with it.
- [x] 5.2 `createLink` (service) with Slug policy in `src/lib/links/slug.ts` (lowercase, 3–50 of
  a-z 0-9 - _, no leading/trailing - or _, reserved words incl. every top-level route, checked
  first). Generated Slugs: nanoid 7 chars a-z0-9, up to 5 attempts. Per Domain+Slug advisory lock
  so a concurrent delete can't let a Retired slug be reissued; unique index backs "taken".
  `requireRole()` re-reads membership from the DB (editor+ to create). `getSharedDomain()` has no
  memo (a stale in-memory row broke after truncation; one indexed query instead). Tests: 20 new.
- [x] 5.3 URL safety in `server/services/safety.ts` (server-only: uses `node:url` domainToUnicode).
  Structural rules always block: http/https only, ≤2048 chars, no credentials, public host (no
  IPs incl. decimal form, no localhost/.local/.internal/.test etc.), not Ruka's own hosts,
  look-alike domains (mixed Latin/Cyrillic/Greek in a label, or all Latin-lookalike letters),
  known shorteners. Stored normalised (lowercase host, punycode). Threat checker is pluggable
  (`setThreatChecker`), local blocklist for now; block → rejected, warn → flag "warned",
  unknown/throws → created with `safety_checked_at` null (fail open, recheck later). Tests: 33.
- [x] 5.4 Link lifecycle: `getLink`, `updateLink` (re-vets Destination, future-only expiry, password
  4–128 hashed with Better Auth's scrypt `hashPassword`, 301/302, previews), `setLinkStatus`,
  `deleteLink` (Slug retired in the same transaction under the Slug lock). Other Workspaces'
  Links are `not_found`. `services/limits.ts` holds every limit; daily Link allowance (100, 500
  after 30 days) is consumed in the insert's transaction (failed attempts cost nothing, UTC day).
  Tags and Slug renames are not in Stage 5. Tests: 12 new (67 total).
- [x] 5.5 `resolveRedirect` (service; one indexed hostname+Slug join; precedence blocked → paused
  → expired → warning → password → redirect; gated outcomes carry the Slug only) and the root
  `(public)/[slug]/route.ts` (GET+HEAD, exact 301/302, `Cache-Control: private, no-store`,
  relative `Location` to `/{slug}/unlock|warning|blocked|unavailable|expired`; 404 via `notFound()`).
  Paused Links get their own `unavailable` interstitial. Verified over HTTP with `next start` on
  ruka_test. Latency (local, full HTTP through Next+Postgres, 300 req): p50 3.6 ms, p95 6.7 ms,
  p99 10.3 ms, so no hot-Link cache (it would also delay pauses/blocks); recheck on Neon after
  deploy. Tests: 13 new (80 total).
- [x] 5.6 Click recording (`services/analytics.ts` + `server/analytics/{geo,bots,referrers,visitors}.ts`),
  run from the route with `after()` and one retry. Stores Vercel country/region/city (decoded;
  `DEV_FAKE_GEO=KE/30/Nairobi` outside production), device/browser/OS via Next's `userAgent()`,
  referrer host + category (search/social/email/ai/other/direct; `utm_source=chatgpt.com` → ai),
  UTM from the short URL, `?qr=1` → surface "qr". Visitor key = HMAC-SHA256(IP|UA|Workspace) under
  a per-day secret; IP discarded. Bots stored flagged with a reason: HEAD, prefetch, empty UA,
  extra preview/AI/monitor tokens, isbot. Owner visits detected from the session cookie inside
  `after()` only (`disableRefresh`). Not yet: datacenter IP ranges (needs a maintained list).
  HTTP-verified on ruka_test; p50 3.7 ms with recording. Tests: 24 new (104 total).
- [x] 5.7 Rollups (`server/analytics/rollups.ts`): event, `daily_visitors` dedupe and every
  `daily_link_stats` dimension row are written in one transaction (retries can't double count).
  Owner visits skip rollups; bots only add `bot_clicks`. Region/city values are prefixed with the
  country (`KE/Nairobi`). `getLinkStats(actor, linkId, {from, to, includeBots})` returns totals,
  daily timeseries and top-10 breakdowns per dimension from rollups; range visitors = sum of daily
  uniques. Tests: 6 new (110 total).
- [x] 5.8a Rate limits (`services/rate-limits.ts`): Postgres fixed windows keyed by
  HMAC(day secret, scope|IP) for low-volume endpoints; redirects use a per-instance in-memory
  limiter (300/min per visitor, HMAC with a per-process key) → 429, deliberately not a DB write
  per Click. Password gate: `unlockLink` (10 attempts / 15 min per Link+visitor, Better Auth
  `verifyPassword`) returns a 1 h token HMAC-signed with the auth secret and bound to the current
  password hash; cookie `ruka_unlock` scoped to `/{slug}`. `/[slug]/unlock` page + server action;
  interstitial pages re-check state via `requireOutcome` and bounce back if it changed.
  `CONTINUE_COOKIE` lives in the redirects service (route files can't export extras). Tests: 8 new.
- [x] 5.8b Interstitial pages `/[slug]/expired|unavailable|blocked|warning` (noindex, placeholder
  styling). Warning shows Destination + reason via `getWarning` (warned Links only) and a Continue
  action setting `ruka_continue` (path `/{slug}`, 10 min). Blocked never shows the Destination.
  Pages render 200 (Next pages can't set 410/451). HTTP-verified on ruka_test. Tests: 3 new.
- [x] 5.8c `+` inspector (`services/inspector.ts`, page at `(public)/inspect/[slug]`, 60/min per
  visitor): short URL, Destination and title (hidden for password and blocked), status, created
  date, report form. `reportLink` (5/hour per visitor): one open report per visitor per Link via a
  per-day pseudonymous `reporter_key`; no IP stored. HTTP-verified. Tests: 7 new (128 total).
- [x] 5.9 `runMaintenance(now)` (`services/maintenance.ts`): batched delete of events > 13 months,
  rollups > 25 months, past-day visitor-key secrets and `daily_visitors`, rate-limit windows
  > 1 day; rechecks up to 200 fail-open Links (block → blocked, warn → warned, unknown → left).
  `GET /api/cron/maintenance` needs `Authorization: Bearer $CRON_SECRET` (timing-safe; 401 if
  unset); `vercel.json` cron daily 03:00 UTC; local `pnpm db:maintenance`. Renamed
  `useThreatChecker` → `setThreatChecker` (hooks lint). New optional env: `CRON_SECRET` (set it on
  Vercel). Tests: 5 new (133 total).
- [x] 5.10 Playwright 1.66 (`playwright.config.ts`, `e2e/`): builds and starts the app on :3100
  against its own `ruka_e2e_test` (recreated by global setup; Vitest wipes `ruka_test`). Journeys:
  sign up → Workspace → Link redirects, owner + stranger Clicks recorded after the response;
  expired page; password gate (wrong, right, remembered); warning Continue; `+` inspector with
  report; unknown Slug 404. 6/6 passing twice. Chromium doesn't apply `route()` interception to
  redirected navigations, so test Destinations point at the test server (`/sign-in?reached=…`),
  inserted directly. CI: `.github/workflows/ci.yaml` (Postgres 18 service, Node 24, pnpm from
  `packageManager`): lint, typecheck, Vitest, build, Playwright; traces uploaded on failure. Runs on
  pushes to main and on PRs. Action majors (checkout v5, setup-node v5, pnpm/action-setup v4,
  upload-artifact v4): medium confidence they're the newest; first CI run will confirm.
- Found for the auth redesign: sign-up/sign-in `FormLabel`s aren't associated with their inputs
  (`FormControl` wraps a div), so screen readers get unlabeled fields.

Stage 5 complete (pending user review).

## Stage 6 log (design system: "the arc")

Direction chosen after five design rounds (Postmark, violet/lime, five concepts, then the arc);
prototypes of all 14 screens in light, dark and phone: https://claude.ai/artifact/MPrQUCpyDC4LP3xCi7153m
(sources in `../ruka-design/site`). Ruka is a portfolio project for now: no plans, limits or pricing
copy. Approved plan: 6.1 docs, 6.2 tokens + fonts, 6.3 primitives, 6.4 Ruka components, 6.5 app
shell, 6.6 auth, 6.7 visitor pages + 404. Decisions: routes `/links` `/bio` `/qr` `/stats` `/domains`
`/settings` (`/dashboard` redirects); add qrcode-generator (replaces react-qr-code) and
@axe-core/playwright; remove geist and react-icons; landing page deferred to Stage 8.

- [x] 6.1 `docs/design-system.md` (tokens, type, arc rules, components, writing, motion, banned
  "AI look"), ADR 0011, CLAUDE.md UI section now points at the design doc (impeccable dropped),
  outcome note on `docs/research/ui-direction.md`. Contrast measured: the prototype orange
  `#F2542D` fails as text and under white text (3.45, dark 2.84), so tokens add `brand-fill`
  `#D43C14` (white 4.71) and `brand-ink`; `muted` darkened to `#6B6B72` (4.89 on bg).
- [x] 6.2 Tokens in `globals.css`: Ruka tokens (`bg`, `surface`, `sunken`, `hover`, `ink`, `ink-2`,
  `line`, `line-2`, `brand`, `brand-fill`, `brand-ink`, `brand-soft`, `ok`, `warn`, `danger`) as
  Tailwind colours, with shadcn's names mapped onto them so existing components keep working
  (`primary` = ink, `muted-foreground` = muted, `ring` = ink, charts = brand/ink/line-2/ok/warn).
  Light + `.dark`; radius scale 8–28px. Schibsted Grotesk via `next/font/google`
  (`--font-schibsted`); `geist` removed. Checked in the built app: sign-in renders with the new
  font and palette in light and dark. Found for 6.6: sign-in shows "Continue with Google" though
  auth is email + password only for now.
- [x] 6.3 Primitives restyled on the tokens: Button (default = ink, new `brand` = `brand-fill` with
  white text, outline, secondary, ghost, soft destructive, underlined link; 36px default, 32 sm,
  44 lg; 2px ink focus ring with offset), Input (40px, surface, ink border + sunken halo on focus),
  Badge (pill; new `live` with brand dot, `ok`, `warn`), Dialog (20px radius, line ring, float
  shadow), Tabs (sunken track, surface active: also the segmented filter), Card (line ring, 20px
  padding, bold 15.5px title), Switch (surface thumb). Checked in the built app on a throwaway
  preview route (removed), light and dark. Label bug: `FormControl` puts the id on its direct
  child, and the auth forms wrap an input group, so the fix lands in 6.6.
- [x] 6.4 Ruka components (`src/components/ruka/`): `Logo`/`LogoMark`, `Arc` (decorative, or
  labelled "goes to"), `SiteTile`, `LinkRow` (client; actions on hover and focus-within; status pill
  only when set; collapses on phones), `QrCode`. Logic in `src/lib`: `color/contrast.ts` (WCAG
  luminance, contrast, blend), `links/site-color.ts` (hostname → one of 10 tile colours, all ≥4.5
  with white; `www.` ignored), `qr/render.ts` (qrcode-generator 2.0.4, error correction H, rounded
  modules, rounded finders, centre cleared for the Ruka tile at <10% of dark modules; nothing cleared
  from version 7 up, where the centre holds an alignment pattern), `pages/themes.ts` (registries:
  12 themes, 6 fonts; `checkPageContrast` covers text, muted text, buttons by style incl. glass
  blended over each gradient end, and avatar). Prototype colours for Ember, Dune and Lagoon failed
  AA and were adjusted. Page document: `baseThemeId`/`fontId` now validated against the registries;
  `buttonStyle` gains `glass` (JSON document, no migration). Removed unused `react-qr-code`.
  Verified in the built app (light/dark) on a throwaway route; both styled QR codes decode with
  jsQR at 192px and 96px. Tests: 24 new (157 total).
- [x] 6.5 App shell (`src/components/app/`): `AppShell` (232px sidebar with logo, nav, account
  menu; under `md` a fixed bottom `TabBar` with Links, Bio page, New, Stats, Settings), `PageHeader`
  (title, recap line, actions), `AccountMenu` (Appearance: light/dark/device; Sign out). Routes
  `/links` `/bio` `/qr` `/stats` `/domains` `/settings` (shells; screens land with their features in
  Stage 7); `/dashboard` redirects to `/links`; proxy matcher covers all of them; auth callbacks and
  marketing links point at `/links`. Reserved Slugs gain `links`, `bio`, `qr`, `stats`, `domains`; a
  new test reserves every top-level route that serves a page or route handler. Checked in the e2e
  server (signed up a test user): light, dark, account menu, phone tab bar. Playwright 6/6 (sign-up
  now lands on `/links`; workspace name asserted in the account button). Tests: 11 new (168 total).
  Note for 6.6: toasts still use sonner's rich green style.
- [x] 6.6 Sign in and sign up rebuilt as separate pages (`/sign-in`, `/sign-up`) on `AuthShell`: form
  left, a static "what Ruka does" showcase right (hidden under `lg`; sample content, aria-hidden).
  Fixed: labels now reach the inputs (`FormControl` wraps the `Input`/`PasswordInput` directly), real
  `<form>` submit (Enter works), errors shown inline by Better Auth error code (`INVALID_EMAIL_OR_PASSWORD`,
  `USER_ALREADY_EXISTS*`, `PASSWORD_TOO_SHORT`; status alone is ambiguous: 422 is also "failed to
  create user"). Removed the fake Google button (it waited 1.5 s and logged) and the dead "Forgot
  password?" (both return with the reset/Google work). Password policy: server `minPasswordLength` 12,
  max 128 (`src/lib/auth/password.ts`), composition rules dropped per NIST SP 800-63B; existing
  shorter passwords still sign in. Strength meter is length-based. Toasts use the ink style.
  `react-icons` removed (footer's dead `#` social links dropped; marketing redesign is Stage 8).
  `@axe-core/playwright` 4.14.1: sign-in and sign-up pass WCAG 2.2 AA in light and dark (axe caught
  a 4.3:1 grey in the showcase, fixed). e2e 13/13; tests 171.
- [x] 6.7 Visitor pages on the arc: `Interstitial` (icon tile, title, one sentence, one next step,
  footer "Short link by Ruka · Report this link" → `/slug+`) and `DestinationBox`. Password ("Open
  link"), warning ("Go back" via router, "Continue anyway"), link check ("Where this link goes":
  short link + arc, destination, status, created date, Continue, report form), expired ("This link has
  ended"), paused, blocked, rate-limited. Copy now says "link" in lowercase. New `app/not-found.tsx`
  (dotted arc landing on nothing). Route handlers can't render it, so unknown Slugs now 302 (no-store)
  to `/slug/missing`, a page that calls `notFound()` and returns the 404 with the designed page.
  Form errors use `aria-live` (not `role="alert"`, which collides with Next's route announcer). axe:
  password, expired, warning, blocked, link check and 404 pass WCAG 2.2 AA in light and dark (paused
  shares the frame; the e2e seeder has no paused state). e2e 25/25; tests 171.

Stage 6 complete (pending user review). Not done here, by plan: feature screens (Links, Stats, Bio
editor, QR, Domains, Settings) in Stage 7; marketing/landing page in Stage 8.

## Stage 7 log (features)

Approved order (2026-12-22): 7.1 Links list, 7.2 New/Edit link with share preview (server-side
destination fetch, SSRF-guarded), 7.3 uploads, 7.4a–d bio pages, 7.5 Link details, 7.6 tags and
bulk actions, 7.7 Stats, 7.8 QR codes, 7.9 import/export, 7.10 settings and Domains. `/bio` opens
the editor with one Page and lists Pages when there are more (default from the plan).

- [x] 7.1 Links list. `services/link-list.ts`: `listLinks` (search slug/destination/title with
  `%`/`_` escaped; status all/active/paused/expired with counts; tag filter; sort newest or most
  clicked; 50 per page; all-time and 7-day clicks from the daily `total` rollups), `getLinksSummary`
  (last 7 UTC days vs the 7 before; busiest Link only when it brought most clicks, and its source
  only when one source (QR scans, a referrer host or category) brought most of that Link's),
  `listTags`. `lib/links/summary.ts` turns it into the sentence. `/links`: summary, paste-to-shorten
  (`shortenLink` action → create, copy, toast), status filters, tag filter, debounced search in the
  URL, sort, paging, no-match state, first-run "Make your first link". `/links/[id]` is a placeholder
  until 7.5 (UUID-checked; unknown → 404). The header/tab-bar "New link" goes to `/links?new=1`,
  which the dialog in 7.2 handles. Tests: 8 new (179); e2e: Links journey (26/26).
- [x] 7.2 New and Edit link. Server: `createLink`/`updateLink` take `LinkOptions` (expiry, password,
  301/302, preview title/description, tags) validated once in `optionValues`; tags via
  `data/tags.ts` (`setLinkTags`: trimmed, case-insensitively unique, ≤10 × 32 chars, created on the
  fly); `checkSlug` (shape, reserved, Retired, taken; a Link keeps its own name); tag-only updates
  skip the row update (Drizzle rejects empty sets). Share preview: `server/preview/fetch.ts` fetches
  the destination with an SSRF guard: every resolved address checked at connect time
  (`server/net/ip.ts` blocks private, loopback, link-local, CGNAT, reserved, multicast, documentation,
  IPv4-mapped/NAT64/6to4/Teredo), IP literals checked per hop (Node skips `lookup` for them), ports
  80/443 only, no credentials, ≤3 redirects, 4 s, ≤512 KB, HTML only; `parse.ts` reads OG/Twitter/
  title tags; `services/link-preview.ts` adds a 30/min per-Workspace limit and a 10-minute cache.
  Spec #24 now real: preview fetchers (Slack, WhatsApp, Facebook, X, LinkedIn, Telegram, Discord…;
  in-app browsers excluded) get a tiny escaped OG page + meta refresh for Links with a custom preview;
  everyone else still gets the redirect, and the Click is still recorded. UI: `LinkDialog` via
  `/links?new=1` and `?edit=<id>` (row pencil): live destination + Slug checks, random name, tags,
  password, expiry, UTM builder, permanent redirect, custom preview, share-preview card and QR, ⌘↵;
  Slugs can't be renamed after creation (shared links keep working). Tests: 45 new (224); e2e 27.
- [x] 7.3 Uploads. `server/storage` (put/get/delete/url; local disk under `LOCAL_STORAGE_DIR`,
  default gitignored `.storage/`; keys `<workspace>/<uuid>.webp` only). `services/uploads.ts`:
  PNG/JPEG/WebP only (no SVG: scripts), ≤5 MB, decoded with sharp (fakes rejected, ≤40 MP),
  rotated, resized per purpose (avatar 400² crop, cover 1600×600, social 1200×630, others fit),
  re-encoded to WebP 82 (drops EXIF/GPS), row in `uploads`. `GET /api/files/[...key]` (immutable,
  nosniff, `default-src 'none'`); `POST /api/uploads` (session required, Content-Length checked
  before reading, so Server Actions keep their 1 MB limit); `lib/upload-client.ts`. `sharp` 0.35.6
  made a direct dependency (already installed via Next). Production note: Vercel has no persistent
  disk, so uploads need the Vercel Blob swap (services phase) before deploy. Tests: 5 new (229).
- [x] 7.4a Bio pages: service and public page. `services/pages.ts`: create (Handle = Slug rules +
  reserved words, unique, 3 per Workspace under an advisory lock), list, get (draft, published,
  `hasChanges`), `saveDraft` (zod document; Link and image Blocks must belong to the Workspace;
  returns contrast warnings, never blocks), publish (draft → published snapshot), discard (back to
  published), rename, delete, `getPublishedPage`/`resolveRefs` (Link targets `/slug?via=<page>`,
  inactive Links hidden; upload URLs). `readDocument` maps unknown theme/font IDs to defaults (the
  Stage 3 seed used "default"; seed now uses "paper"). Analytics: `recordPageView` (+ rollups into
  `daily_page_stats`), Clicks with `?via=<page>` get surface "page" + `via_page_id` (same Workspace
  only) and add to the Page's daily clicks. `/@handle` renders `BioPage` (shared with the editor
  preview): 12 themes + overrides (background kinds incl. pattern/mesh/image/animated, button
  style/shape, font, avatar shape), list/grid/hero layouts, Link/Heading/Text/Social/Embed/Image
  Blocks, featured, sensitive (tap to show), schedules, hidden, footer; embeds are click-to-play via
  youtube-nocookie/Spotify/SoundCloud embed URLs; fonts self-hosted with next/font (no Google
  requests from visitors); metadata from SEO settings; page view recorded in `after()`.
  Deviation from spec #92: themes are complete looks (Night is dark, Paper is light) rather than
  light/dark pairs; `palette.dark` overrides are stored but not applied yet. Tests: 10 new (239);
  e2e: public Page journey with axe (29/29).
- [x] 7.4b–c Page editor (content, design and settings in one commit; the editor needed all three).
  `/bio`: claim a Page (address form), open the only Page, or list up to 3 with "New page".
  `/bio/[id]` in a new `(editor)` route group (full screen, members only). `PageEditor`: autosave
  ~1 s after the last change, only when the document validates (otherwise says what to fix), undo/
  redo (buttons, ⌘Z/⇧⌘Z; history via a ref so updaters stay pure), Publish, Discard (confirm),
  phone/desktop preview rendering `BioPage`. Content: photo, name, bio; Blocks with dnd-kit
  (pointer + keyboard) plus Move up/down; Link Blocks pick a Link or shorten one inline; Heading,
  Text, Social, Embed (validated, click-to-play note), Image (alt text, optional Link); featured,
  sensitive, hidden, schedule. Async callbacks patch the latest Block (fixed a race that reset the
  button text after an inline shorten). Design: 12 themes, background kinds, button style/shape,
  font, colours, avatar shape, layout (+ cover photo), "Colours from my photo" (in-browser dominant
  colour → AA-adjusted palette), live contrast notice. Settings: address and name, SEO, indexable,
  footer, delete. Found: Better Auth limits sign-in/sign-up to 3 per 10 s per IP (default special
  rule), which the growing e2e suite tripped; `AUTH_RATE_LIMIT=off` (env, e2e server only, ignored
  when `VERCEL_ENV=production`). Deploy note: Better Auth's limiter is in-memory by default; use its
  database storage on Vercel. e2e: editor journey (30/30).

### UI round: Links page v2 (user feedback 2026-12-22)

User rejected the Links page UI (logo too close to the row icons, sidebar and icons, table, raw tag
dropdown, the scrolling New link pop-up and default scrollbars). Approved redesign:
https://claude.ai/artifact/Q5mxzvPXkaCzcX3zocikwN (sources `../ruka-design/v2`). Testing rule from
the user: no Playwright or full suites on the laptop; locally lint + typecheck + the unit tests for
changed code, CI runs everything; no new UI tests until the app is complete.

- [x] Site icons and tag counts. `guardedFetch` (one SSRF-guarded GET used by previews and icons);
  `preview/favicon.ts`: declared icons first (touch icon, larger PNGs; SVG skipped), then
  `/favicon.ico` (PNG extracted from ICO), normalised to 64px PNG with sharp, cached per host in
  storage (`favicons/<sha256>.png|.none`, misses retried weekly, in-flight dedupe);
  `GET /api/favicon?host=` members only (not an open proxy), private cache. `listTags` returns link
  counts; `lib/links/tag-color.ts` gives uncoloured tags a steady colour. Local: lint, typecheck,
  favicon/preview/link-list tests.
- [x] Links page v2 in the app. New `LogoMark` (the jump alone, no tile) and `ruka/icons.tsx` (own
  icon set; active nav fills via `--fo`). Shell: sidebar on the page background (logo, workspace,
  search ⌘K → `/links?q=`, Links/Bio/QR/Stats, Tags with counts → `/links?tag=`, Domains/Settings,
  account menu) and the page in one inset panel (`PageBody` for padding); phones get a top bar and
  the tab bar. Links: header with weekly pill + one sentence, underline status tabs, search, tag
  popover (search + checkboxes), sort; one-line `LinksTable` (real favicons with a loading
  placeholder and globe fallback, short link, arc + destination, tags, clicks +week, created; copy/
  QR/edit on hover; slug-only on phones); paste anywhere to shorten; `LinkSheet` side panel (no inner
  scroll at laptop height: option rows open in place, compact share card, fixed footer). Favicons are
  warmed in `after()` on create/save. Thin scrollbars app-wide; lighter sheet backdrop. Removed
  `LinkRow`, `LinkDialog`, `LinkFilters`, `LinksList`. e2e selectors updated, not run locally.
  Local checks: lint, typecheck, link-list/favicon/link-form tests; screenshots of the built app
  (light, dark, tags popover, sheet, phone) checked before the last small fixes.
- [x] Bio page editor v3 (round 3 mockup, approved). Three panels: page outline (Profile, Design,
  Settings, sortable Blocks with 7-day clicks, Add block menu with `/`, layout List/Grid/Cover),
  canvas (phone/desktop, click a Block or the header on the preview to select it; dark toolbar to
  move, duplicate, hide, delete; address pill with copy), inspector (Block stats card with change
  and share, content fields, grid size Auto/Small/Wide/Large, visibility toggles; Profile; Design
  with 3-column theme grid using the photo and collapsible option rows; Settings). Phones: Page /
  Edit / Preview tabs. Public page: grid layout is a bento of tile sizes (`lib/pages/layout.ts`),
  link buttons and tiles lead with a photo, the site's cached icon, or a platform mark
  (`social-glyph.tsx`); social row uses glyphs; footer has the mark. Blocks gain `size` (JSON
  document field with a default, so no migration). Stats: `data/page-stats.ts` counts human Clicks
  with `via_page_id` per Link and UTC day; `getPageBlockStats` shapes 7 days + previous 7
  (`lib/pages/block-stats.ts`, unit-tested). Public icons are served only if already cached
  (`cachedFaviconUrl`; `/api/files` now serves cached `favicons/*.png`). Favicon `onLoad` race after
  hydration fixed. Removed `BlockCard`, `ContentPanel`; fields live in `block-fields.tsx`.
  e2e editor spec updated, not run locally. Local: lint, typecheck, block-stats tests; built app
  screenshots (editor light/dark/design/list/add menu/phone, public grid) checked.
- [x] Bio editor fixes: the preview phone is a real 390×844 screen scaled to fit the canvas (zoom
  shown in the toolbar), instead of a fixed 330px frame that needed scrolling; dnd-kit gets a stable
  `id` so its a11y IDs match between server and client (hydration warning). Checked on the built app
  at 1366×768 and 1440×900.
- [x] Editor zoom and phone testing. Preview is a phone browser's visible area (390×760); Fit picks
  the largest scale that fits (40–125%), and a toolbar control (−, menu with Fit/50–150%, +) overrides
  it, saved per browser in localStorage (`useSyncExternalStore`, server renders Fit); the canvas
  scrolls when zoomed past fit. Dev on a phone: `allowedDevOrigins` and Better Auth
  `trustedOrigins` (development only) include this machine's LAN IPv4 addresses from
  `lib/dev-origins.ts`, plus any in `DEV_ORIGINS` (comma-separated hostnames).
- [x] Bio navigation fix: `/bio` no longer redirects to the editor when there's one Page (the
  editor's links to `/bio` bounced straight back, trapping people in the editor). The editor logo
  now goes to the workspace (`/links`) and "Bio pages" to the overview, on phones too. The overview
  page itself still has its old plain design.
- [x] Pages overview redesign; "Bio page" renamed "Pages" in the sidebar, tab bar, editor breadcrumb
  and first-link card (URL stays `/bio`). `/bio`: a card per Page with a live mini preview of the
  draft (inert `BioPage` scaled down), Live / Draft / unpublished-changes status, address with copy,
  views and Clicks over 7 days with change and a views sparkline (`daily_page_stats` rollups via
  `pageTotalsByDay`, shaped by `shapePageWeeks`, unit-tested), the most-clicked Link this week, Edit
  and View, and when it was edited; "New page" opens a dialog (header button and dashed card). No
  Page yet: a hero with the address form and a sample page using the person's name. Quota copy
  ("1 of 3 pages") removed. Checked on the built app: light, dark, phone, dialog, empty state.
- [x] Console fixes. Pages overview: the mini preview contains the page's own `<a>` buttons, so the
  edit link now sits over the preview instead of wrapping it (nested `<a>` broke hydration).
  next-themes 0.4.6 (latest) renders its anti-flash `<script>` from a client component, which React
  19 warns about on every page; the browser render now gives it an inert type (the element already
  suppresses hydration warnings), while the server HTML keeps the real script. Checked on the built
  app: no console errors on `/bio`, no nested links, dark theme applied on first paint.
- [x] 7.5 Link details (`/links/[id]`), from the approved mockup (`ruka-design/v2/link.html`).
  Reads raw `analytics_events` (kept 13 months; the longest view needs 180 days) so every number
  can be filtered: `data/link-stats.ts` (`clickScope` = human Clicks only, plus filters on source,
  country, city, browser, OS, device or campaign; totals, series, breakdowns, weekly hour grid,
  latest Clicks); `services/link-details.ts` `getLinkDetails`; pure shaping in
  `lib/links/link-stats.ts` (range/filter URL params, windows, previous-period alignment, source
  names, time-zone shift of the hour grid, the summary sentence). Source = QR / your Page / referrer
  host without www.,m.,l.,lm. / Direct. People = one per visitor key per UTC day (keys rotate daily,
  explained on hover). Screen: header with status, "N in the last hour", Edit (opens the link sheet
  via `?edit=1`), Share, Copy (C key); range 24h/7d/30d/90d; filter chips; chart (Clicks / People
  / QR scans, previous period dashed, best bar in brand, today striped, hover tooltip); Sources,
  Places, Devices with tabs, rows filter on click; hour grid in the viewer's time zone; latest
  Clicks (refreshes every minute); QR card with PNG/SVG/copy (encodes `?qr=1`, `lib/qr/target.ts`);
  settings rows; Pause/Resume and Delete (confirm) via new `setLinkStatusAction`/`deleteLinkAction`.
  Fix: `buttonVariants` now merges with tailwind-merge, so outline links (Pages overview View, 404,
  expired page) get their border. New tokens `chart-bar`, `chart-prev` (design doc updated).
  Unit + service tests pass (`link-stats`, `link-details`); e2e spec added to `links.spec.ts`, not run.
  Old `getLinkStats` (rollups) stays for 7.7 workspace Stats.
- [x] "Pages" renamed "Link in bio" in the sidebar, tab bar, overview, editor breadcrumb and the
  first-link card (user's choice; URL `/bio` now matches). GLOSSARY: **Page** stays the code term,
  the interface says "Link in bio". Small screens: overview cards size by container query (preview
  only when the card is 34rem+; labels "Views"/"Clicks" with "Last 7 days" said once; most-clicked
  wraps to two lines); editor on tablets (md) shows outline and inspector side by side with an
  Edit/Preview switch, phones keep Page/Edit/Preview; phone top bar shows only the page name and
  "Publish". Checked on the built app at 320, 375, 600, 768 and 1024 px, no horizontal overflow.
- [x] Link in bio empty state fits small screens: the hero lays out by container width (sample
  phone beside the form only at 46rem+, under it otherwise, smaller); the address form stacks the
  button under the field below 24rem, with a 16px input so iOS doesn't zoom. Checked at 320 to 1280.
- [x] Adding a Link block asks which link: the Add block menu's Link opens a picker (search by
  title, slug or address; links already on the Page marked and listed last; paste an address to
  "Shorten and add"; Enter picks). The label starts as the link's title, else the site's name
  (`lib/pages/link-label.ts`, `siteName` in `lib/links/link-stats.ts`), never the slug. Editor
  links now carry `title` (link title or share-preview title). Unit tests added; editor e2e updated.
- [x] Phone testing over plain http (LAN dev URL) is an insecure context: no `crypto.randomUUID`,
  no `navigator.clipboard`. Adding a Block crashed there. `lib/uuid.ts` falls back to
  `getRandomValues` (unit-tested); `lib/copy-text.ts` falls back to a hidden-textarea copy and is
  used by every Copy button. Checked on the built app with both APIs removed: Link added, address
  copied, no page errors.
- [x] 7.6 Tags and bulk actions (2026-12-23). `services/bulk-links.ts`: `bulkUpdateLinks` (pause or
  resume, add tags by name, remove tags by id; ≤100 ids, others' Links skipped and not counted, the
  10-tag cap kept) and `bulkDeleteLinks` (every Slug retired in one transaction, locks in a fixed
  order). Data: `findWorkspaceLinks`, `setLinksStatus`, `addTagsToLinks`, `removeTagsFromLinks`.
  Actions `bulkUpdateLinksAction`/`bulkDeleteLinksAction`. UI: the site icon becomes a checkbox on
  hover/focus (tap on phones); header checkbox selects the page; while selecting, tapping a row
  toggles it and Esc clears. `BulkBar` floats above the list (above the tab bar on phones): Tags
  menu with all/some/none per tag and "Add …", Pause/Resume, Delete with a confirmation naming what
  is lost. Fixed on the way: toast descriptions were #3f3f3f on ink (1.69:1); now 75% of the toast
  text. Tests: 9 new (316); e2e: bulk journey with an axe check while the bar is open (38).
- [x] 7.7 workspace Stats (`/stats`): recap sentence; Clicks, People, QR scans and Link in bio views
  with change; one chart whose Clicks bars stack shared directly / link in bio / QR (`chart-mid`
  token added); Top links with change, trend and surface mix, each opening Link details; Sources,
  Places, Devices and busy times, all filterable like Link details; the busiest link in bio's views,
  clicks, click rate and most-clicked buttons (this covers 7.4d page stats); latest clicks naming
  the link. Data: `clickScope` takes a Link or a Workspace; `topLinks`, `clickSeriesByLink`,
  `viewSeries`, `pageActivity`. Service `workspace-stats.ts`; shared UI in `details/stats-parts.tsx`.
  Layout follows container width (cards were cramped at 768 with the sidebar showing); Link details
  uses the same layout, and its header no longer squeezes the name at tablet widths. Checked at
  320–1440, light and dark, empty and seeded. Source "page" now reads "Link in bio". Fixed a stale
  pages test (rendered links gained host and icon earlier). e2e `stats.spec.ts` added, not run.
- [x] 7.8 QR codes (`/qr`): a gallery of the Workspace's QR codes (Links with a saved style or a
  QR scan) showing each printed code, scans in 7/30/90 days with change and trend, and the last
  scan; search; PNG/SVG on hover. The designer (`?code=<id>`, a side sheet, a bottom sheet on
  phones) changes colours (presets or hex), the middle (Ruka, site icon, your logo via the
  `qr_logo` upload, nothing), the dots (rounded, dots, square) and words under the code, and saves
  as you go. Its scan check reads the code back with jsQR (new dependency) at 240 px and checks
  contrast (`colourCheck`), so a bad combination says so. Downloads: 2048 px PNG, SVG with icons
  embedded, copy as image. "New QR code" picks a link (the Link in bio picker, generalised).
  Static QR code dialog: any http(s) address, made in the browser, never stored. Link details
  shows the saved design and links to the designer. One SVG builder (`lib/qr/svg.ts`) draws the
  screen, the files and every preview. Found and fixed: the gaps between dots stopped crisp large
  codes from reading (the 2048 px PNG failed with jsQR); dots are now 0.92 of a module (round)
  and touching (dots), the quiet zone is the standard 4 modules, and a test decodes every dot
  style at 2048 and 240 px. Icons that fail to load fall back to the Ruka mark. Stats tooltip:
  pinned to the card edge near either side (it was cut off); measured inside the card at 1440
  and 375. Checked at 320–1440, light and dark. No migration (`qr_style` already exists). e2e
  `qr.spec.ts` added, not run.
- [x] 7.9 Import and export (2026-12-23). `lib/csv` (RFC 4180 reader; writer quotes and prefixes
  `= + - @` cells so spreadsheets don't run them), `lib/import/rows.ts` (`readImport`: header names
  matched case-insensitively; Bitly's two seen header sets, Bitlink/Custom Bitlink/Long URL and
  Link/Custom Link/Destination URL; Bitly's own help pages refuse automated fetches, so both are
  accepted; a custom back-half becomes the Slug, the old address goes in the description).
  `services/link-import.ts` runs every row through `createLink(…, "import")`: its own allowance
  of 5,000 a day (`links_imported`, user decision), the manual 100/500 a day untouched; report of
  created, skipped (Slug taken, Destination or Slug rejected) and failed rows by line; ≤5,000 rows,
  ≤2 MB. `services/data-export.ts`: Links CSV (first four columns are the import columns, so it
  round-trips) and Clicks CSV (13-month retention, no bots or owner visits, workspace or one Link),
  streamed in pages of 1,000 by `server/http/csv-response.ts` (BOM for Excel). Routes: `POST
  /api/import` (route handler, like uploads, so the action body limit stays 1 MB; maxDuration
  300), `GET /api/export/links`, `GET /api/export/clicks[?link=]`. UI: Settings "Import and export"
  (preview, import, report; downloads), Export CSV in the Stats and Link details toolbars, an
  import line on the first-run screen (which also said 12 themes; now 24). Tests: 336 unit; e2e:
  import journey with an axe check (39).
  Fixed after: the content `<main>` wasn't positioned, so the sr-only file input placed itself
  against the window and Settings scrolled the whole page (sidebar too); `main` is now `relative`,
  and `e2e/shell.spec.ts` checks no app page scrolls the window on desktop (40). The Settings icon
  was a sun (circle and rays); now a cog.

## Logo files (2026-12-23)

- [x] `scripts/make-icons.mts` renders every icon from the logo mark: `app/favicon.ico` (16/32/48,
  PNG entries), `app/icon.svg` (bare mark, `#FF6A45` on dark tabs), `app/apple-icon.png` (180, white
  mark on the brand tile), `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (mark
  inside the 80% safe circle); `app/manifest.ts` (start `/links`). Removed Linksy's favicon and the
  create-next-app SVGs (`file`, `globe`, `next`, `vercel`, `window`); `analytics.png` goes with the
  old landing page. e2e: the head links and manifest icons are served (41).
- [x] 7.10 Settings and Domains (2026-12-23), from the two mockups. **Migration regenerated**
  (single file): `domains` gains `verification_token`, `last_checked_at`, `removed_at`,
  `is_default` (one per Workspace, partial unique index), `root_mode` (page/link/none),
  `root_page_id`, `root_link_id`. Reset the local DB and migrate.
  Settings (`/settings`): profile (name and photo save as you go), password change with a
  strength meter and "sign out my other devices", devices list by browser and system (no IPs) with
  sign out and sign out everywhere else, appearance (light/dark/device), Workspace name, default
  Domain, privacy facts, delete account. Delete asks for the password (the mockup asked for the
  email): Better Auth's `deleteUser` checks it, and `beforeDelete` runs `deleteAccountData`
  (retires shared-Domain Slugs, deletes each Workspace the user solely owns, then its uploads).
  The account menu shows the photo and links to Settings.
  Domains (`/domains`): add (cleans pasted addresses, blocks Ruka's own hosts), records to add
  with copy buttons (CNAME or A, plus TXT `_ruka`), checks every minute while open and on "Check
  now", saying which record is still missing; connected cards choose what the bare domain opens
  (link in bio, a link, nothing); default for new links; remove (owner only, retires its Slugs).
  Redirects only answer on connected Domains. `proxy.ts` sends `/` on a custom host to
  `/domain-root`. Link in bio buttons use full addresses when a Link lives on another Domain.
  Short links everywhere (Links, Link details, QR codes, Stats) now show their own Domain.
  `lib/domains/hostname.ts` handles two-level suffixes such as co.ke. Hosting goes through
  `integrations/domain-host.ts`: Vercel's project domains API when `VERCEL_API_TOKEN` and
  `VERCEL_PROJECT_ID` (and optionally `VERCEL_TEAM_ID`) are set, otherwise a stand-in that accepts
  everything. ADR 0012 records the claim, removal and deletion rules. Tests: `domain-hostname`,
  `domains` (claims, checks, default, root, absolute bio hrefs, removal, account deletion). Checked
  at 320–1440, light and dark, with a second signed-in device and real Host headers. e2e
  `settings.spec.ts` and `domains.spec.ts` added, not run.
- [x] Jump menu (2026-12-23, user asked: the sidebar search did almost nothing). ⌘K / Ctrl K,
  `/`, the sidebar box or the phone header's search button open it. It searches this Workspace's
  Links (slug, destination, title; exact and prefix matches first) and link in bio Pages on the
  server as you type (`services/jump.ts`, `jumpSearchAction`), shows recent Links when empty,
  and offers Create (new link, new QR code via `/qr?new=1`, add a domain) and Go to. Enter opens;
  ⌘/Ctrl+Enter copies a Link's short address. Stale answers are dropped and Enter waits for the
  current results. Tests `jump.test.ts`; e2e `jump.spec.ts` added, not run.
- [x] Link in bio themes redone (2026-12-23, user asked for more and better themes). 24 presets
  (was 12; every old id kept, so saved pages still work), filtered Light, Dark and Colourful in
  the editor. Presets gained a finish the document doesn't store: a title font and treatment
  (weight, case, italic, size), button label alignment, case and border weight, no icon tile,
  fine grain, a soft glow behind the profile and an avatar ring. A hand-picked font also sets the
  name. Seven new fonts (Instrument Serif, Fraunces, Syne, Anton, Pixelify Sans, Fredoka, Bodoni
  Moda); page fonts are no longer preloaded, so a page downloads only the fonts it uses. Theme
  cards in the editor show each theme's title type, texture and real buttons. All 24 pass WCAG AA
  (test). Checked every theme rendered side by side and the picker in light and dark UI.

## Home page (2026-12-23)

- [x] Replaced Linksy's landing page (`app/(marketing)/page.tsx`, `components/home/`). Header with
  section links; hero "Make it short. See where it lands." with a demo of a long link becoming
  `ruka.to/winter`, the arc drawing to its destination and a few stats; sections for Links (sample
  rows), Link in bio (three sample pages rendered by the real `BioPage` at phone width, Dune,
  Night and Pop), QR codes (real `qrSvg` output), Stats (privacy facts) and import/export; closing
  call to action; footer. Signed-in visitors get "Open Ruka" instead of sign-up buttons. No
  pricing or testimonials (portfolio, and the old reviews were made up). Removed the old
  `(marketing)/components`, `public/analytics.png` and the unused `theme-toggle.tsx`.
  e2e `home.spec.ts`: axe in light and dark, fits 360 px, sign-up from the hero, signed-in state.
  Checked at 1440 and 390, light and dark; the arc animation checked to start and finish.
- [x] Hero demo redone (user: "mid"). `components/home/hero-demo.tsx`: the paste field's Shorten
  press, the short link pill, an arc measured from the real pill and menu page (ResizeObserver, so
  it fits any layout), a café menu page as the destination, and a stats card. Clicks travel along
  the arc (`offset-path`) every 1–3 s while it's on screen; each one bumps the count and flashes
  its source. Still under reduced motion. The hero stacks below 1280 px. Checked for sideways
  overflow at 320, 360, 390, 430, 600, 768, 900, 1024, 1180, 1280, 1440 and 1920; small-phone fixes
  (no link state badge, two QR codes, balanced closing heading).
- [x] Cleanup (user asked): deleted 21 unused shadcn primitives (alert, avatar, badge, calendar,
  card, chart, color-picker, command, input-group, progress, scroll-area, select, separator,
  sidebar, skeleton, slider, table, tabs, toggle, toggle-group, tooltip), `hooks/use-mobile.ts`,
  the `chart-1…5` tokens, and the packages only they used: recharts, react-day-picker, date-fns,
  color. `label` stays (`form.tsx` uses it). The jump menu uses `cmdk` directly.

