<p align="center">
  <img src="src/app/icon.svg" width="56" height="56" alt="">
</p>

<h1 align="center">Ruka</h1>

<p align="center">
  Short links, QR codes and a link in bio, with stats that count clicks, not people.
  <br>
  <sub><i>Ruka</i> is Swahili for “jump”.</sub>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshots/home-dark.png">
  <img src="docs/screenshots/home-light.png" alt="Ruka's home page: a long link becomes ruka.to/winter and an arc jumps to the café menu it opens, with a live click count beside it.">
</picture>

## What it does

**Short links.** Paste a link anywhere in the app and it's shortened and copied. Choose the
ending or let Ruka make one. Links can expire, sit behind a password, use a 301 or 302 redirect,
carry UTM tags, and show their own title, description and image when shared. Search, filter,
tag, and pause, tag or delete many links at once.

**Link in bio.** Build pages at `/@you` from link buttons, headings, text, social icons, images
and YouTube, Spotify or SoundCloud embeds. Start from 24 themes, then change any colour, font,
button shape or background (gradients, images, grain, a slow animated gradient). Blocks can be
scheduled, hidden or marked sensitive. The editor shows a live preview, and changes stay in a
draft until you publish.

**QR codes.** Dynamic codes point at a short link, so you can change where they go after
printing, and scans show up in stats. Static codes encode the address directly and keep working
without Ruka. Pick the dot style, colours, logo and a caption. Download a PNG sharp enough for
an A4 poster, or an SVG. Ruka reads every design back the way a phone would and tells you if
it won't scan.

**Stats.** Clicks over time, by source, location, device, browser and UTM campaign, with
unique visitors next to total clicks. AI assistants (ChatGPT, Perplexity, Claude and others)
appear as their own source. Filter by any of these, compare with the previous period and export
to CSV. Link in bio pages count views, and each block shows its own clicks.

**Custom domains.** Connect `go.yourbrand.com` by DNS. Ruka checks the records and tells you
which one is still missing. You choose what the bare domain opens: your link in bio, a link or
nothing.

**Your data.** Import links from a Bitly export or any CSV, with a report of what was created,
skipped or failed. Export every link and every click whenever you like.

## Privacy

- **No IP addresses.** A click stores a rough location, the device and the referring site.
  Unique visitors are counted with an HMAC of IP, user agent and workspace under a secret that
  changes every day and is deleted the day after. Past visitor keys can't be worked out again,
  and a visitor can't be followed from one workspace to another.
- **No cookies on redirects**, and nothing that waits on analytics. The redirect answers first;
  the click is written afterwards (`after()` in Next.js).
- **Bots are left out:** crawlers, link previews (WhatsApp, Slack, Discord), prefetches,
  `HEAD` checks from scanners, uptime monitors and AI agents.
- **Your own visits don't count** while you're signed in.
- **Kept for a set time:** click events for 13 months and daily totals for 25 months, removed by
  a daily job.

## Safety

- Destinations are checked when saved. Non-web schemes (`javascript:`, `data:`, `file:`), raw IP
  hosts, look-alike punycode domains, other URL shorteners and Ruka itself are refused.
- Reserved words can't be used as endings or page handles.
- A deleted link's ending is retired and never given to anyone else, so an old printed link
  can't be taken over.
- Add `+` to any short link to see where it goes before you visit, and report it from there.
  Flagged links show a warning page; confirmed harmful ones are blocked.
- Creating links is limited per day, and redirects are rate-limited per visitor.

## Built with

| | |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| UI | Tailwind CSS v4, shadcn/ui on Base UI, Lucide icons |
| Data | PostgreSQL 18, Drizzle ORM (node-postgres), UUIDv7 keys |
| Auth | Better Auth (email and password, sessions per device) |
| Validation | Zod 4, shared by forms, server actions and route handlers |
| Images | sharp for uploads and the QR PNG export |
| Testing | Vitest against a real Postgres, Playwright with axe accessibility checks |
| Hosting | Vercel (cron for maintenance, Vercel API for custom domains) |

## How it's put together

Code runs in one direction: **schema → data access → services → route handlers and server
actions → UI**.

- `src/server/data`: Drizzle queries only. No permission checks.
- `src/server/services`: the rules. Every call takes an actor, checks its role against the
  database, and throws a typed `AppError` (`invalid`, `conflict`, `forbidden`, `not_found`,
  `limit_exceeded`).
- `src/app/**/actions.ts`: server actions wrapped by `action(zodSchema, fn)`, which validates
  input and turns errors into results the UI can show.
- `src/app/(public)/[slug]`: redirects live in a route handler, not a page, so they stay small
  and fast.
- `src/proxy.ts`: sends custom domains and `/@handle` to the right routes.

Decisions are recorded as ADRs in [`docs/adr`](docs/adr). These ones explain the most:

- [0002](docs/adr/0002-click-events-without-ip.md) Click events without IP addresses
- [0004](docs/adr/0004-slugs-are-per-domain-and-never-reissued.md) Endings are per domain and never reissued
- [0008](docs/adr/0008-redirects-in-a-route-handler.md) Redirects in a route handler
- [0009](docs/adr/0009-data-access-services-and-action-results.md) Data access, services and action results
- [0012](docs/adr/0012-custom-domains-are-claimed-by-dns-and-never-freed.md) Custom domains are claimed by DNS

The design system, "the arc", is documented in [`docs/design-system.md`](docs/design-system.md).
Domain terms are defined in [`GLOSSARY.md`](GLOSSARY.md).

## Running it locally

You need Node.js 24 or newer, pnpm and PostgreSQL.

```bash
git clone git@github.com:knnedy/ruka.git
cd ruka
pnpm install
```

Create `.env.local`:

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ruka
BETTER_AUTH_SECRET=   # at least 32 random characters: openssl rand -base64 32
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_SHORT_DOMAIN=localhost:3000
```

Then set up the database and start the app:

```bash
pnpm db:migrate
pnpm db:seed    # optional: dev@ruka.test / ruka-dev-password, with links and a page
pnpm dev
```

### Optional settings

| Variable | What it does |
| --- | --- |
| `DATABASE_URL_DIRECT` | A direct connection for migrations when `DATABASE_URL` goes through a pooler |
| `DEV_FAKE_GEO` | A location for local clicks, as `COUNTRY/REGION/CITY` (for example `KE/30/Nairobi`) |
| `LOCAL_STORAGE_DIR` | Where uploaded images are kept (default `.storage`) |
| `CRON_SECRET` | Protects the daily maintenance route; Vercel sends it to cron jobs |
| `VERCEL_API_TOKEN`, `VERCEL_PROJECT_ID`, `VERCEL_TEAM_ID` | Attach custom domains to a Vercel project. Without them, every domain is accepted locally |

## Scripts

| Command | |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build`, `pnpm start` | Production build and server |
| `pnpm lint`, `pnpm typecheck` | ESLint and TypeScript |
| `pnpm test` | Unit and service tests (Vitest) |
| `pnpm test:e2e` | Browser tests (Playwright); builds the app and serves it on port 3100 |
| `pnpm db:generate`, `pnpm db:migrate` | Create and apply migrations |
| `pnpm db:seed`, `pnpm db:reset` | Fill or empty a local database |
| `pnpm db:maintenance` | Run the daily cleanup by hand |
| `pnpm db:studio` | Browse the database with Drizzle Studio |

## Tests

`pnpm test` runs against a real Postgres database called `ruka_test`, and `pnpm test:e2e` uses
`ruka_e2e_test`. Both are created next to your `DATABASE_URL` database and reset by the test
setup. Tests refuse to run against any database whose name doesn't end in `_test`.

The browser tests walk through each feature as a user would: signing up, shortening, editing a
page and publishing it, designing a QR code, reading stats, bulk changes, import and export,
custom domains and settings. The main screens and public pages are checked with axe for WCAG
2.1 AA in light and dark. CI on GitHub Actions runs lint, typecheck, both test suites and a
production build on every pull request and every push to `main`.
