# Handoff

Running log of the Linksy → Ruka rebuild. Updated with every commit.

## Stage plan

0. Rename + baseline (in progress)
1. Upgrades (Next 16 verify, shadcn Base UI, deps, auth check)
2. Competitor research + feature selection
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
- [ ] Scripts + baseline checks
- [ ] AGENTS.md via Next codemod
