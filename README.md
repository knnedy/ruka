# Ruka

Ruka (Swahili: "jump") is a link management platform: short links, custom slugs,
QR codes and privacy-first analytics. Formerly Linksy.

> Under active rebuild. See [HANDOFF.md](HANDOFF.md) for current status.
> A full README lands at the end of the rebuild.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui,
PostgreSQL + Drizzle ORM, Better Auth. Package manager: pnpm.

## Getting started

```bash
git clone git@github.com:knnedy/ruka.git
cd ruka
pnpm install
```

Create `.env.local`:

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/ruka
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=change-me
```

Then:

```bash
pnpm db:migrate   # currently drizzle-kit push
pnpm dev
```

## Scripts

`pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm db:generate`,
`pnpm db:migrate`, `pnpm db:studio`.
