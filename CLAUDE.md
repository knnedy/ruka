# Ruka

Ruka (Swahili: "jump") is a link management platform: short links, custom slugs,
QR codes, privacy-first analytics. Formerly Linksy.
Next.js 16 (App Router) + React + TypeScript + Tailwind v4 + shadcn/ui (Base UI),
PostgreSQL + Drizzle ORM, Better Auth. Deployed on Vercel. Package manager: pnpm.

## Commands (adjust)

- `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm test`
- `pnpm db:generate`, `pnpm db:migrate`

## Rules

- Strict bottom-up order: schema -> data access -> services -> route handlers/actions -> UI.
- Ask before big structural changes. Follow current Next.js 16 conventions (version-matched docs via AGENTS.md).
- The redirect path must never wait on analytics writes; record clicks after responding.
- Never store raw IP addresses. Filter bots from analytics.
- Validate every destination URL and slug; reserved slugs are blocked.
- Better Auth only for auth.
- Comments max 2 lines. Conventional commits, one per feature.

## UI

- New design system built from scratch: tokens in globals.css (@theme), documented in docs/design-system.md.
- impeccable: design direction, critique, audit, polish. emil-design-eng: motion and interaction.
- PRODUCT.md and DESIGN.md (from impeccable init) win if the skills disagree.
- Tailwind v4 canonical classes. Respect prefers-reduced-motion. Light and dark.

## Git

- Remote is SSH: git@github.com:knnedy/ruka.git
- Commit messages must not include Co-Authored-By, "Generated with Claude Code", Claude-Session, or any AI attribution trailer.

## Agent skills

### Issue tracker

Issues live in GitHub Issues on knnedy/ruka (via `gh`). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: one `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
