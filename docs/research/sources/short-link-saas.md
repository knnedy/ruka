# Short-link SaaS competitor research: Dub, Bitly, Short.io, Rebrandly

**Date checked:** 2026-12-21 (every URL below was fetched on this date unless noted otherwise).
**Method:** I used primary sources only: pricing pages, docs, help centers, changelogs, privacy policies, and the Dub GitHub repo. Where a vendor's HTML help center blocked automated fetches, I used that vendor's own public help-center API or `llms.txt` / Markdown mirrors. Those are still first-party.
**Conventions:** "(unverified)" marks a claim I could not confirm on a primary page. "Not found" means I searched the vendor's own docs index and found nothing. That is weaker than the vendor saying a feature is unsupported.

Fetch caveats:
- **Bitly help center:** `support.bitly.com/hc/...` returned HTTP 403 to WebFetch. I read the same articles as JSON through Zendesk's public Help Center API (`support.bitly.com/api/v2/help_center/...`). Article links below point to the normal `support.bitly.com/hc/...` URLs.
- **Bitly prices:** The pricing page shows annual prices only, except for "Save up to 34%". Month-to-month prices appear only on third-party sites, so they are marked unverified.
- **Short.io prices:** The plan cards render `$...` until JavaScript runs. The prices below come from the comparison table and the page's embedded `price` values.
- **Rebrandly pricing page:** It is about 219k characters and its toggles are unlabelled. I read it in three chunks. The monthly/annual pairs below are the ones the page itself labels clearly.

---

## Dub (dub.co)

Dub is open source. The repo is [github.com/dubinc/dub](https://github.com/dubinc/dub) (25.3k stars, last push 2026-12-17 per GitHub API). It is AGPLv3 except for `(ee)` directories, which use a commercial license ([LICENSE.md](https://github.com/dubinc/dub/blob/main/LICENSE.md)). Dub now sells two products under one per-workspace plan: **Dub Links** and **Dub Partners** (affiliate/referral) ([pricing](https://dub.co/pricing)).

### 1. Plans and pricing

Annual billing is 10% cheaper per month, and the yearly plan gives 12x the monthly usage up front. All paid plans include a 14-day trial ([pricing](https://dub.co/pricing); [changelog: improved yearly pricing, 2026-07-10](https://dub.co/changelog/improved-yearly-pricing)).

| Plan | Monthly | Annual (per mo) | New links/mo | Tracked events/mo |
|---|---|---|---|---|
| Free | $0 | $0 | 25 | 1,000 |
| Pro | $30 | $27 | 1,000 | 50,000 |
| Pro (higher tier) | $60 | $54 | 5,000 | 150,000 |
| Business | $90 | $81 | 10,000 | 250,000 |
| Business (higher tier) | $180 | $162 | 25,000 | 600,000 |
| Advanced | $300 | $270 | 50,000 | 1,000,000 |
| Advanced (higher tiers) | $600 / $900 | $540 / $810 | 150K / 300K | 2M / 3.5M |
| Enterprise | Custom | Custom | Unlimited | Unlimited |

Source: [dub.co/pricing](https://dub.co/pricing) (Markdown mirror: [pricing.md](https://dub.co/pricing.md)).

Per-plan limits ([pricing](https://dub.co/pricing)):

| Limit | Free | Pro | Business | Advanced | Enterprise |
|---|---|---|---|---|---|
| Users | 1 | 3 | 10 | 20 | Unlimited |
| Custom domains | 3 | 10 | 100 | 250 | Unlimited |
| Tags | yes (count not shown) | 25 | Unlimited | Unlimited | Unlimited |
| Folders | – | 3 | 20 | 50 | Unlimited |
| Analytics retention | 30 days | 1 year | 3 years | 5 years | Unlimited |
| API rate limit | 60/min ([rate limits](https://dub.co/docs/api-reference/rate-limits)) | 600/min | 1,200/min | 3,000/min | Custom |
| Analytics API (`/analytics`, `/events`) | N/A (no access) | 2 req/s | 4 req/s | 8 req/s | Custom ([rate limits](https://dub.co/docs/api-reference/rate-limits)) |
| Webhooks | – | No | Yes | Yes | Yes |
| SAML/SSO, audit logs | No | No | No | No | Yes |

- **Free tier exactly:** 25 new links/mo, 1K tracked events/mo, 1 user, 3 custom domains, link tags, UTM templates, QR codes, API access, AI assistant, 30-day retention, basic support ([pricing.md](https://dub.co/pricing.md)). Commercial use is allowed, subject to fair use ([pricing](https://dub.co/pricing)).
- **Overage behaviour, links:** At the monthly link limit you cannot create links until the next period. Deleting links does not refund quota ([pricing FAQ](https://dub.co/pricing)).
- **Overage behaviour, events:** At the events limit, links keep working and tracking continues, but analytics are hidden until you upgrade. Dub does not bill overages, but heavy abusers' counters are not reset ([analytics limits](https://dub.co/help/article/dub-analytics-limits)).
- **Root-domain clicks** count toward events only if a destination is configured ([analytics limits](https://dub.co/help/article/dub-analytics-limits)).
- **Internal inconsistency:** The Dub Links help article still says the Business plan has **40** domains ([dub-links overview](https://dub.co/help/article/dub-links)). The pricing page says **100**.
- **Partners pricing:** Business $90 (up to $2.5K payouts/mo, 5% payout fee), Advanced $300 (up to $15K, 5%), Enterprise custom (3% fee) ([pricing](https://dub.co/pricing)).
- **Discounts:** Startups get 50% off Advanced for year 1. Open-source projects and non-profits get 25% off ([pricing FAQ](https://dub.co/pricing)).

### 2. Short links

- **Custom slugs:** Yes. Slugs are case-insensitive by default ([changelog 2024-01-28](https://dub.co/changelog/case-insensitive-links)) and can contain `/` ([changelog 2023-05-14](https://dub.co/changelog/improved-link-management)).
- **Custom domains and SSL:**
  - Free 3 / Pro 10 / Business 100 / Advanced 250 / Enterprise unlimited. SSL certificates are included on all plans ([pricing](https://dub.co/pricing)).
  - Paid plans get a free `.link` domain for 1 year ([pricing](https://dub.co/pricing)).
  - One-click DNS setup via Domain Connect for Vercel and Cloudflare ([changelog 2026-08-19](https://dub.co/changelog/domain-connect)).
  - You can register domains via the API on Enterprise only ([docs index](https://dub.co/docs/llms.txt), "Register a domain … Only available for Enterprise Plans").
  - Subpath setups are supported ([docs index](https://dub.co/docs/llms.txt)).
  - Dub does not recommend putting a proxy such as Cloudflare in front of the domain ([docs index](https://dub.co/docs/llms.txt)).
- **Root-domain redirect:** Pro plan and up ([help](https://dub.co/help/article/how-to-redirect-root-domain)).
  - Root links get the full advanced link features ([changelog 2024-06-24](https://dub.co/changelog/root-domain-links)).
  - Custom not-found URL per domain ([changelog 2024-10-15](https://dub.co/changelog/not-found-support)).
- **Advanced link features are Pro+:**
  - The pricing page lists custom link previews, device targeting, geo targeting, link cloaking, expiration, password protection and deep links under Pro, not Free ([pricing.md](https://dub.co/pricing.md)).
  - Individual help pages repeat "only available on Pro plans and above" for [cloaking](https://dub.co/help/article/link-cloaking), [custom previews](https://dub.co/help/article/custom-link-previews) and [device targeting](https://dub.co/help/article/device-targeting).
- **Expiry:** Yes, with a custom expiration URL per link or domain ([changelog 2024-04-09](https://dub.co/changelog/expiration-url)).
- **Password protection:** Yes, Pro+ ([pricing.md](https://dub.co/pricing.md)). The repo has a `/password/[linkId]` route ([repo tree](https://github.com/dubinc/dub/tree/main/apps/web/app/password)).
- **Link cloaking:**
  - Works by iframing the destination on the short domain, Pro+ ([help](https://dub.co/help/article/link-cloaking)).
  - The docs list caveats. Cloaking overrides geo and device targeting, breaks app links and conversion cookies, tracks the first click only, and always adds `noindex` ([help](https://dub.co/help/article/link-cloaking)).
- **Deep links (iOS/Android):** Launched 2025-03-27 ([changelog](https://dub.co/changelog/deep-links)). Covers deferred deep linking, deep-link attribution, and a migration path from Firebase Dynamic Links ([docs index](https://dub.co/docs/llms.txt)).
- **Geo and device targeting:** Pro+.
  - Device targeting means iOS and Android URLs only, with the main URL as the fallback.
  - Evaluation order is device first, then geo, then A/B ([device targeting help](https://dub.co/help/article/device-targeting)).
- **A/B testing / rotation:** Business+ only ([A/B help](https://dub.co/help/article/ab-testing)).
  - Up to 4 additional URLs, with a minimum of 10% traffic per variant.
  - Optional completion date.
  - The winner is picked automatically by conversions, then conversion rate ([A/B help](https://dub.co/help/article/ab-testing)).
- **UTM builder and templates:**
  - UTM templates are listed on Free ([pricing.md](https://dub.co/pricing.md)), launched 2024-10-17 ([changelog](https://dub.co/changelog/utm-templates)).
  - UTM analytics since 2025-01-29 ([changelog](https://dub.co/changelog/utm-analytics)).
- **Custom link previews (OG cards):**
  - Pro+. Supports custom title, description, image and `og:video` via API. Direct video upload is not supported ([help](https://dub.co/help/article/custom-link-previews)).
  - Dub markets this as "a feature that no other link management platform has" ([dub-links](https://dub.co/help/article/dub-links)). Short.io and Rebrandly also offer OG customization (see below), so that claim is outdated.
  - Unsplash image search is built in ([changelog 2023-08-14](https://dub.co/changelog/custom-social-cards)).
- **Tags and folders:**
  - Tags on all plans: Free count not shown, Pro 25, Business+ unlimited.
  - Folders from Pro: 3/20/50/unlimited ([pricing](https://dub.co/pricing)).
  - Folder-level RBAC ([help](https://dub.co/help/article/folders-rbac)).
- **Bulk create:**
  - CSV import ([changelog 2024-08-07](https://dub.co/changelog/csv-import)).
  - Bulk update/archive/delete in the UI ([changelog 2025-02-20](https://dub.co/changelog/bulk-actions)).
  - Bulk create/update/delete via the API, up to 100 links per call ([docs index](https://dub.co/docs/llms.txt)).
  - Migration assistants for Bitly and Rebrandly ([help](https://dub.co/help/article/migrating-from-bitly), [changelog 2023-12-18](https://dub.co/changelog/rebrandly-migration-assistant)).
- **Editing after creation:** Unlimited destination edits, even on Free ([dub-links](https://dub.co/help/article/dub-links)). Edited links keep their analytics ([changelog 2024-02-12](https://dub.co/changelog/edited-links-stats)).
- **Redirect type control:** **None per link.**
  - Short links are hard-coded to `302`; root-domain links use `301` ([changelog 2024-03-09](https://dub.co/changelog/redirect-status-codes)).
  - Confirmed in source: `status: key === "_root" ? 301 : 302` ([link.ts middleware](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/link.ts)).
  - No 307/308 option was found.
- **QR codes:**
  - Available on Free. Free QR codes show the Dub logo and it cannot be removed. Pro+ can hide it or use a custom logo per workspace or per domain.
  - Downloads in SVG, PNG and JPG. There is a QR API ([custom QR help](https://dub.co/help/article/custom-qr-codes)).
  - QR scans are tracked as a separate trigger ([docs index](https://dub.co/docs/llms.txt), "filter by trigger type").
  - QR codes are dynamic by nature, because they encode the short link.
- **Link health / broken-link monitoring:** Not found in [docs index](https://dub.co/docs/llms.txt).
- **"+" stats pages:**
  - "Link Inspector": append `+` to a short link to inspect it ([changelog 2023-08-27](https://dub.co/changelog/link-inspector)).
  - Public stats pages ([changelog 2023-03-12](https://dub.co/changelog/public-stats-pages)) and shareable dashboards for links and folders, with password and noindex options ([changelog 2024-11-27](https://dub.co/changelog/dashboard-sharing); [docs index](https://dub.co/docs/llms.txt)).
- **Other:**
  - Pass query params through to the destination ([changelog 2023-06-07](https://dub.co/changelog/pass-url-parameters)).
  - `noindex` headers ([changelog 2024-05-20](https://dub.co/changelog/noindex-support)).
  - `mailto:` links ([changelog 2024-05-17](https://dub.co/changelog/mailto-links)).
  - Link comments ([changelog 2023-08-20](https://dub.co/changelog/link-comments)).
  - Individual link pages ([changelog 2025-04-09](https://dub.co/changelog/link-pages)).
- **Link-in-bio:** Not found in [docs index](https://dub.co/docs/llms.txt) or [repo tree](https://github.com/dubinc/dub). Dub appears to have no bio-page product.

### 3. Analytics

- **Metrics and filters:** domain, tag, folder, trigger (link / QR / deep link), device, country, city, region, continent, browser, OS, referrer (domain and full URL), and UTM params ([analytics help](https://dub.co/help/article/dub-analytics); [changelog: referer URLs](https://dub.co/changelog/referer-urls)).
- **Advanced filtering:** "is one of" and "is not" filters ([changelog 2026-02-17](https://dub.co/changelog/advanced-analytics-filters)). Natural-language "Ask AI" ([analytics help](https://dub.co/help/article/dub-analytics)).
- **Stored fields per click** (from source): timestamp, identity hash, country, region, city, lat/long, continent, device, vendor, model, browser and version, engine, OS and version, CPU architecture, raw UA, bot flag, QR flag, referer and full referer URL, trigger ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)).
- **Real-time:** A real-time events stream exists, but only on Business+ ([pricing](https://dub.co/pricing); [analytics limits](https://dub.co/help/article/dub-analytics-limits)). The marketing copy says "Real-time analytics" even on Free ([pricing.md](https://dub.co/pricing.md)).
- **Retention:** Free 30 days, Pro 1 year, Business 3 years, Advanced 5 years, Enterprise unlimited ([pricing](https://dub.co/pricing)).
- **Export:** CSV export of analytics and of the event stream ([analytics help](https://dub.co/help/article/dub-analytics)). Links export to CSV ([changelog 2024-07-12](https://dub.co/changelog/export-links)).
- **Bot filtering:**
  - Bots are not counted ([changelog 2023-10-29](https://dub.co/changelog/bot-clicks-not-counted)).
  - Detection uses `HEAD` requests, a `?bot=` param, UA patterns, referrer lists, and exact IP and CIDR bot lists ([detect-bot.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/utils/detect-bot.ts)).
  - A `dub-no-track` header or query param skips tracking ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)).
- **Uniques / dedupe:**
  - Dub computes `SHA-256(ip + "-" + userAgent)` as an "identity hash" ([get-identity-hash.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/utils/get-identity-hash.ts)).
  - It records at most one click per domain+key+identity per hour, cached in Redis ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts); [changelog 2023-10-26](https://dub.co/changelog/deduplicate-clicks-tracking)).
  - No cookie is involved on the redirect.
  - There is no separate "unique visitors" metric in the UI (not found).
- **IP storage:**
  - **Raw IPs are stored for non-EU visitors.** The code writes `ip` unless the geo country is in the EU list: "only record IP if it's a valid IP and not from a EU country" ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)).
  - The privacy policy says the same for conversion tracking: IP is collected "except for users in the EU" ([privacy](https://dub.co/legal/privacy)).
  - The EU list covers EU countries. Whether UK, EEA (non-EU) or Switzerland are covered is (unverified).
  - The redirect path uses `waitUntil` to send analytics after responding ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)).
- **GDPR / cookie banner:**
  - For its tracking script, Dub is the processor and the customer is the controller. Customers are told to obtain consent "e.g., through a cookie banner" ([privacy](https://dub.co/legal/privacy)).
  - Dub uses first-party cookies only and no third-party cookies ([privacy](https://dub.co/legal/privacy)).
  - Dub has SOC 2 Type II ([pricing FAQ](https://dub.co/pricing)).
- **Data residency:**
  - US. "We transfer the data … to United States and process it there" ([privacy](https://dub.co/legal/privacy)).
  - Subprocessors: Vercel (US), PlanetScale (US), Tinybird (US), Upstash (US/EU/SG), Cloudflare (US), Anthropic (AI, US) and others ([subprocessors, updated 2026-04-06](https://dub.co/legal/subprocessors)).
  - No EU data-residency option was found.

### 4. Conversion / attribution

- **Lead and sale tracking:** Business+ ([pricing](https://dub.co/pricing)).
  - Server-side and client-side tracking ([docs index](https://dub.co/docs/llms.txt)).
  - Click → lead → sale → commission model ([attribution concept](https://dub.co/docs/concepts/attribution)).
  - Deferred leads, direct sales, refunds ([docs index](https://dub.co/docs/llms.txt)).
- **Integrations:**
  - Stripe (including Payment Links and free trials as leads) ([changelog 2025-02-18](https://dub.co/changelog/conversions-payment-links), [2026-01-30](https://dub.co/changelog/stripe-integration-free-trials)).
  - Shopify, HubSpot, Segment, AppsFlyer, Google Tag Manager ([docs index](https://dub.co/docs/llms.txt)).
  - Auth providers for lead events: Clerk, **Better Auth**, Auth0, Supabase, NextAuth, Appwrite ([docs index](https://dub.co/docs/llms.txt); [changelog: Better Auth 2025-05-06](https://dub.co/changelog/better-auth-integration)).
  - Cal.com ([changelog 2025-05-23](https://dub.co/changelog/cal-integration)).
- **Customer Insights** (LTV, demographics): Business+ ([pricing](https://dub.co/pricing); [changelog 2025-05-08](https://dub.co/changelog/customer-insights)).
- **Dub Partners** is a full affiliate platform ([pricing](https://dub.co/pricing)):
  - partner groups, rewards (click, lead or sale; retainer; staggered; metadata-conditioned), bounties, discount codes
  - automated global payouts with tax compliance, a messaging center, email campaigns, risk monitoring
  - an embedded referral dashboard (Advanced+), a program marketplace (Enterprise), and AI application screening
  - Changelog entries: [2025-09-03](https://dub.co/changelog/partner-groups), [2025-10-23](https://dub.co/changelog/discount-codes), [2026-09-11](https://dub.co/changelog/retainer-rewards), [2026-10-15](https://dub.co/changelog/application-screening).
  - Partner identity verification goes through Veriff ([subprocessors](https://dub.co/legal/subprocessors)).

### 5. Developer

- **REST API:** `https://api.dub.co` with bearer API keys ([API intro](https://dub.co/docs/api-reference/introduction)).
  - Keys are scoped to a workspace, have selectable permissions, and support "Machine" users ([authentication](https://dub.co/docs/api-reference/authentication)).
  - Resources: links (including bulk), analytics, events, domains (including availability check and registration), folders, tags, customers, track lead/sale/open, partners, commissions, discount codes, QR ([docs index](https://dub.co/docs/llms.txt)).
  - OpenAPI specs: [openapi.json](https://dub.co/openapi.json), [partner-openapi.json](https://dub.co/partner-openapi.json).
- **SDKs:**
  - Server: TypeScript, Python, Go, Ruby, PHP.
  - Client: `@dub/analytics` (web), iOS, React Native.
  - Also an embedded referrals widget, a CLI, and an MCP server ([SDK overview](https://dub.co/docs/sdks/overview); [MCP](https://dub.co/docs/mcp-server)).
- **Webhooks:** Business+ ([pricing](https://dub.co/pricing)).
  - Link events: `link.created`, `link.updated`, `link.deleted`, `link.clicked`.
  - Partner events: `partner.enrolled`, `program_application.created`, `partner.merged`, `lead.created`, `sale.created`, `commission.created`, `bounty.created/updated`, `discount_code.created/deleted`, `message.received` ([event types](https://dub.co/docs/webhooks/event-types)).
  - Postbacks are offered for partners ([docs index](https://dub.co/docs/llms.txt)).
- **OAuth apps:** OAuth 2.0 with `/oauth/authorize`, `/oauth/token`, `/oauth/userinfo`. Apps are created per workspace ([integration quickstart](https://dub.co/docs/integrations/quickstart)).
- **Rate limits:** Free 60/min, Pro 600, Business 1,200, Advanced 3,000. Analytics endpoints have separate per-second limits, and Free gets no analytics API ([rate limits](https://dub.co/docs/api-reference/rate-limits)).
- **Integrations:** Zapier, Make, Stripe, Shopify, Segment, WordPress, Raycast, Slack ([integrations](https://dub.co/docs/integrations)). Intercom for the messaging center ([changelog 2026-06-22](https://dub.co/changelog/intercom-integration)).
- **Browser extension:** Not found in [docs index](https://dub.co/docs/llms.txt).

### 6. Teams

- **Workspaces:** Billing is per workspace ([changelog 2024-03-19](https://dub.co/changelog/introducing-workspaces)). Staging workspaces exist for partner programs ([changelog 2026-11-11](https://dub.co/changelog/staging-workspaces)).
- **Roles:** Owner, Member, **Viewer (Business+)** and **Billing (Advanced+)** ([workspace roles](https://dub.co/help/article/workspace-roles); [changelog 2026-01-16](https://dub.co/changelog/viewer-billing-roles)). RBAC is listed from Business ([pricing](https://dub.co/pricing)).
- **SSO and audit logs:** SAML SSO with Okta, Google Workspace and Azure AD, plus **SCIM** with Okta and Azure AD. All Enterprise only ([docs index](https://dub.co/docs/llms.txt); [dub-links](https://dub.co/help/article/dub-links)). Audit logs are Enterprise only ([pricing](https://dub.co/pricing)).
- **Account security:** MFA, session management and new-login alerts ([changelog 2026-11-26](https://dub.co/changelog/mfa-security)).

### 7. Notable launches 2025–2026 (from [changelog](https://dub.co/changelog))

- **Links and analytics:**
  - Deep links (2025-03-27)
  - individual link pages (2025-04-09)
  - Customer Insights (2025-05-08)
  - GTM integration (2025-07-24)
  - aggregated analytics for folders, tags and domains (2025-10-30)
  - advanced analytics filters (2026-02-17)
  - Domain Connect one-click DNS (2026-08-19)
- **Partners:**
  - Partner Groups (2025-09-03)
  - Messaging Center (2025-09-24)
  - partner discount codes (2025-10-23)
  - Viewer and Billing roles (2026-01-16)
  - retainer rewards (2026-09-11)
  - AI application screening (2026-10-15)
  - staging workspaces (2026-11-11)
- **Product-wide:**
  - MFA (2026-11-26)
  - ⌘K (2026-12-07)
  - Dark mode (2026-12-18)
- **Direction:** Most 2025–26 launches are for Partners and affiliates, not core links.

### 8. Weaknesses visible in primary sources

- **Free tier is tight:** 25 links/mo, 1K events, 30-day retention, 1 user, no analytics API ([pricing](https://dub.co/pricing); [rate limits](https://dub.co/docs/api-reference/rate-limits)). Free QR codes carry a Dub logo that cannot be removed ([custom QR](https://dub.co/help/article/custom-qr-codes)).
- **Basic link controls are paid:** password, expiry, geo and device targeting, OG previews, cloaking and deep links all require Pro, $30/mo ([pricing.md](https://dub.co/pricing.md)).
- **Higher tiers gate the rest:** A/B tests, webhooks, the real-time event stream, conversion tracking and the Viewer role need Business at $90/mo. SSO, SCIM and audit logs are Enterprise only ([pricing](https://dub.co/pricing); [roles](https://dub.co/help/article/workspace-roles)).
- **Limits and quotas:**
  - Device targeting covers iOS and Android only: no desktop/tablet split, no language rules ([device targeting](https://dub.co/help/article/device-targeting)).
  - A/B tests max out at 5 URLs ([A/B](https://dub.co/help/article/ab-testing)).
  - Deleted links still count toward the monthly quota ([pricing FAQ](https://dub.co/pricing)).
  - Over the event limit, analytics are hidden until you upgrade ([analytics limits](https://dub.co/help/article/dub-analytics-limits)).
- **No redirect-type choice:** always 302, or 301 for root links ([link.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/link.ts)).
- **Privacy:** raw IPs are stored for non-EU visitors ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)), and data is US-only ([subprocessors](https://dub.co/legal/subprocessors)).
- **Missing features:** no link-in-bio, no broken-link monitoring, no browser extension (all not found).
- **Inconsistent docs:** domain counts differ between help and pricing ([dub-links](https://dub.co/help/article/dub-links) vs [pricing](https://dub.co/pricing)).

**UX / onboarding notes:**
- Signup is required. There is email/password ([changelog 2024-09-27](https://dub.co/changelog/signup-with-email-password)), Google and GitHub login, and an onboarding flow revamped in 2024 ([changelog 2024-09-04](https://dub.co/changelog/new-onboarding)).
- Custom domains are free with no card ([docs index](https://dub.co/docs/llms.txt)).
- Keyboard-first UI: shortcuts and ⌘K ([analytics help](https://dub.co/help/article/dub-analytics); [changelog](https://dub.co/changelog/cmdk)).
- Whether anyone can shorten without an account on dub.co is (unverified); not checked.

---

## Bitly (bitly.com)

### 1. Plans and pricing

The pricing page shows annual-billed per-month prices and "Save up to 34% with our annual plans" ([pricing](https://bitly.com/pages/pricing)).

| Plan | Annual (per mo) | Month-to-month |
|---|---|---|
| Free | $0 ("With Ads") | – |
| Core | $10 (billed $120/yr), annual only | not offered |
| Growth | $29 ($348/yr) | $35 (unverified, third-party sources only) |
| Premium | $199 ($2,388/yr) | $300 (unverified, third-party sources only) |
| Enterprise | Custom | Custom |

Per-plan limits ([pricing](https://bitly.com/pages/pricing)):

| Limit | Free | Core | Growth | Premium | Enterprise |
|---|---|---|---|---|---|
| Short links/mo | 5 | 100 | 500 | 3,000 | Custom |
| QR codes/mo | 2 | 5 | 10 | 200 | Custom |
| Redirects (destination edits)/mo | – | 5 | 20 | 110 | Custom |
| Custom back-halves/mo | 3 | 100 | 500 | 3,000 | Custom |
| Link-in-bio pages | 2 | 5 | 10 | 20 | Custom |
| Data retention | – (none listed) | 30 days | 120 days | 1 year | 2 years |
| Clicks and scans | Unlimited | Unlimited | Unlimited | Unlimited | Unlimited |
| API requests/mo | 1,000 | 5,000 | 25,000 | 50,000 | Custom |
| Bulk link creation | – | – | 100/upload | 3,000/upload | Custom |
| UTM builder | – | ✓ | ✓ | ✓ | ✓ |
| Mobile deep linking | – | – | – | ✓ | ✓ |
| Campaign-level tracking | – | – | – | ✓ | ✓ |
| Multiple users, group permissions, SSO | – | – | – | – | ✓ |

- **Seats:** The pricing page lists no seat counts. Only Enterprise is described with "Multiple users & group permission management" ([pricing](https://bitly.com/pages/pricing)).
- **Custom domains:** Core includes a "complimentary custom domain" ([pricing](https://bitly.com/pages/pricing)). Domain counts per tier were not clear in the fetched page (unverified).
- **Add-ons:** Growth can buy up to 500 extra links (1,000 total) and 15 extra redirects (25 total). Premium can buy up to 1,000 extra links (4,000 total) and 60 extra redirects (120 total). Add-ons don't roll over ([support: additional links/redirects](https://support.bitly.com/hc/en-us/articles/14392537571981-How-many-additional-links-or-redirects-can-I-purchase)).
- **Retention cap:** Enterprise maxes out at two years of data. "All-time" totals only cover the plan's retention window ([support: click counts](https://support.bitly.com/hc/en-us/articles/360059892572-Why-doesn-t-the-number-of-clicks-in-Bitly-match-the-clicks-in-my-other-accounts)).

### 2. Short links

- **Custom slugs ("back-halves"):** Metered per month (see table). Links are **case-sensitive** ([support](https://support.bitly.com/hc/en-us/articles/360021057871-Are-Bitly-Links-case-sensitive)).
- **Custom domains:** Available "with some paid plans".
  - The domain must differ from your website domain and be at most 32 characters ([support: custom domain](https://support.bitly.com/hc/en-us/articles/230558107-What-is-a-custom-domain)).
  - SSL is auto-generated. The API exposes `https_enabled`, `hsts_enabled` and `upgrade_insecure_requests` (per API ref; see the custom domains section of [API reference](https://dev.bitly.com/api-reference/)).
  - Complimentary domain registration is plan-capped ([API reference](https://dev.bitly.com/api-reference/)).
- **Root-domain redirect:** "Default page" and "Error/404 page" settings, on some paid plans ([support](https://support.bitly.com/hc/en-us/articles/360025324152-What-happens-if-someone-goes-directly-to-my-custom-domain-or-clicks-an-invalid-link)).
- **Downgrade penalty:** After downgrading to a plan without a custom domain, you **cannot edit or redirect links** on that domain. Auto-branded links can never be edited ([support](https://support.bitly.com/hc/en-us/articles/18143223221773-Why-can-t-I-edit-or-redirect-my-link)).
- **Expiry:** Yes, on some paid plans. Expired links go to a Bitly 410 page or your custom error page ([support](https://support.bitly.com/hc/en-us/articles/43445764258957-How-do-I-set-an-expiration-date-for-my-links-and-QR-Codes)). Bulk expiration was added May 2026 ([what's new](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).
- **Password protection:** Not found in Bitly's help center. A help-center search for "password protect" returned only account-password articles ([help center search API](https://support.bitly.com/api/v2/help_center/articles/search.json?query=password%20protect)).
- **Link cloaking:** Not found.
- **Deep links:** Universal Links and Android App Links, with domain-level config and per-link override ([support](https://support.bitly.com/hc/en-us/articles/231262448-What-are-mobile-deep-links)). Premium+ ([pricing](https://bitly.com/pages/pricing)).
- **Geo, device and platform targeting ("Dynamic routing"):** Launched July 2026 ([what's new](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).
  - Up to 10 rules per link or QR code. Conditions: country, region, device (mobile/tablet/desktop), platform (iOS/Android), with is/is-not.
  - Some paid plans only ([support: dynamic routing](https://support.bitly.com/hc/en-us/articles/47517047714573-What-is-dynamic-routing-for-Bitly-Links)).
  - Rules can't be edited from the standard edit page, only from link details ([same](https://support.bitly.com/hc/en-us/articles/47517047714573-What-is-dynamic-routing-for-Bitly-Links)).
- **A/B testing / rotation:** No native rotation. Bitly suggests creating multiple links to the same destination to "Run A/B tests" ([support](https://support.bitly.com/hc/en-us/articles/23172931775117-Can-I-create-multiple-links-to-the-same-destination)).
- **UTM builder:** Core+ ([pricing](https://bitly.com/pages/pricing)). Saved UTM presets ([support search](https://support.bitly.com/api/v2/help_center/articles/search.json?query=UTM); article "How do I save UTM parameters?").
- **Link previews / OG customization:** Not found.
- **Tags:** Yes, on links and QR codes and shared across the account ([what's new, Aug 2026](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)). Campaigns and channels are Premium+, returning 402 `UPGRADE_REQUIRED` on lower plans ([API reference](https://dev.bitly.com/api-reference/); [pricing](https://bitly.com/pages/pricing)).
- **Bulk create:** Growth 100/upload, Premium 3,000/upload ([pricing](https://bitly.com/pages/pricing)). API bulk upload has a 25 MB file limit and plan-dependent row limits ([API reference](https://dev.bitly.com/api-reference/)).
- **Editing after creation ("redirects"):** **Metered**. Free 0, Core 5/mo, Growth 20/mo, Premium 110/mo ([pricing](https://bitly.com/pages/pricing)). "Links cannot be redirected using a Free account" ([support: anonymous link FAQ](https://support.bitly.com/hc/en-us/articles/32500359495565-Free-Short-Link-Generator-Anonymous-Link-FAQ)).
- **Redirect type:** Always `301`. "We issue a 301 redirect … our redirects are permanent" ([support](https://support.bitly.com/hc/en-us/articles/230897368-How-does-a-shortened-link-work)). No control found.
- **QR codes ("Bitly Codes"):**
  - Colour options, logos and download formats vary by plan. Scan metrics are paid ([support](https://support.bitly.com/hc/en-us/articles/360020741972-What-is-a-Bitly-Code)).
  - Default logo per account ([support search](https://support.bitly.com/api/v2/help_center/articles/search.json?query=QR%20Code%20customize%20logo); article "How do I set a default logo for my Bitly Codes?").
  - QR codes are dynamic only if you have redirects available ([support](https://support.bitly.com/hc/en-us/articles/360020741972-What-is-a-Bitly-Code)).
  - Bitly also runs "QRCG by Bitly" as a separate QR product ([Bitly blog](https://bitly.com/blog/qr-code-generator-is-now-qrcg-by-bitly/)) (not read in detail).
- **Link health:** Not found.
- **"+" stats pages:** Not found.
- **Link-in-bio ("Bitly Pages"):** Templates, images, videos and links ([support](https://support.bitly.com/hc/en-us/articles/4403169123725-What-are-Bitly-Pages)). Free 2 / Core 5 / Growth 10 / Premium 20 ([pricing](https://bitly.com/pages/pricing)). Pages API and MCP support since September 2026, with grid/carousel layouts on some paid plans ([what's new](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).

### 3. Analytics

- **Metrics:** clicks, engagements (clicks + scans + Page clicks), countries, cities (402 on lower plans), devices, referrers, referring domains, and agentic (AI) traffic ([API reference](https://dev.bitly.com/api-reference/); [support](https://support.bitly.com/hc/en-us/articles/360059892572-Why-doesn-t-the-number-of-clicks-in-Bitly-match-the-clicks-in-my-other-accounts)). Referrer list examples are in [support](https://support.bitly.com/hc/en-us/articles/230632027-What-referrers-can-I-see-in-my-link-and-scan-metrics).
- **Engagement data on Free:** Shown as "available with some paid plans" ([support](https://support.bitly.com/hc/en-us/articles/230632027-What-referrers-can-I-see-in-my-link-and-scan-metrics)). Free shows retention "–" ([pricing](https://bitly.com/pages/pricing)).
- **Uniques:** Not documented. Bitly counts "each time the Short Link is expanded" ([support](https://support.bitly.com/hc/en-us/articles/360059892572-Why-doesn-t-the-number-of-clicks-in-Bitly-match-the-clicks-in-my-other-accounts)).
- **Bot filtering:** "to the best of our ability".
  - Aimed at known bots and large-scale abuse, not click fraud.
  - IPs with excessive click rates are treated as bots temporarily, with no retroactive correction ([support: bots](https://support.bitly.com/hc/en-us/articles/360028512711-How-does-Bitly-handle-traffic-from-bots)).
  - Crawlers are removed entirely. **AI-agent visits are shown separately** in an "AI traffic" card on paid plans ([support: agentic traffic](https://support.bitly.com/hc/en-us/articles/47718961753613-What-is-agentic-traffic-and-how-do-I-see-it-on-my-Bitly-links)).
- **Real-time:** Not stated.
- **Retention:** Free none listed, Core 30 days, Growth 120 days, Premium 1 year, Enterprise 2 years ([pricing](https://bitly.com/pages/pricing)).
- **Export:** CSV from the Links page and dashboards ([support search](https://support.bitly.com/api/v2/help_center/articles/search.json?query=export%20data)). One-page PDF per link on some paid plans ([what's new, Jul 2026](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).
- **IP storage:**
  - The policy says Bitly collects IP address and IP-derived location, referrer, device settings, **cookies and mobile advertising identifiers** on link/QR/Page interactions ([privacy, updated Nov 2026](https://bitly.com/pages/privacy)).
  - It may link devices sharing an IP within a time window ([privacy](https://bitly.com/pages/privacy)).
  - It does not say whether IPs are truncated or hashed (not stated).
- **Ads and sharing:**
  - Destination Preview pages "may include advertising from Google Ad Manager".
  - Bitly shares visitors' **full IP addresses** with Google Ad Manager for those ads and for cross-context behavioural advertising. It calls this "sharing", not selling, and honours GPC ([privacy](https://bitly.com/pages/privacy)).
  - Free accounts now get an **interstitial page with a destination preview and an ad** ([support: ads](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)).
- **GDPR:** Bitly Inc. and Bitly Europe GmbH are joint controllers. EU transfers rely on SCCs ([privacy](https://bitly.com/pages/privacy)).
- **Data residency:** GCP and AWS, "Our data centers are in the United States" ([support](https://support.bitly.com/hc/en-us/articles/4403756591757-Where-does-Bitly-store-its-data)). No EU residency option found.

### 4. Conversion / attribution

- **Shopify app:** Ties link and QR clicks to orders, revenue and conversion rate ([support](https://support.bitly.com/hc/en-us/articles/42092803402381-Can-I-Integrate-Bitly-with-Shopify)).
- **No general lead/sale API, Stripe integration or affiliate program** was found in the dev docs ([API reference](https://dev.bitly.com/api-reference/)).

### 5. Developer

- **API v4:** Resource groups: Bitlinks, Bitly Sites (Pages), BSDs, Bulk Upload, Campaigns, Custom Bitlinks, Custom Domains, Groups, Organizations, QR Codes, User, Webhooks ([API reference](https://dev.bitly.com/api-reference/)).
- **Auth:** generic access token, OAuth 2.0 web flow, and resource-owner password grant ([authentication](https://dev.bitly.com/docs/getting-started/authentication/)).
- **Rate limits:**
  - Per-plan monthly API request caps: 1K / 5K / 25K / 50K ([pricing](https://bitly.com/pages/pricing)).
  - Per-endpoint hourly and per-minute limits, where per-minute = 1/10 of hourly (example: 1,000/hr on `/v4/shorten`).
  - Max 5 concurrent connections per IP ([rate limits](https://dev.bitly.com/docs/getting-started/rate-limits/)).
- **SDKs:** OpenAPI 3.0, Android, iOS, npm. Also an MCP server ([rate-limits page nav](https://dev.bitly.com/docs/getting-started/rate-limits/)).
- **Webhooks:**
  - One event type, `engagement` (link click, Page button click or QR scan).
  - Auth via API key, basic auth or OAuth client credentials. 5 attempts per event. Deactivated after 24h in alert status ([webhook tutorial](https://dev.bitly.com/docs/tutorials/create-a-webhook/)).
  - Plan availability isn't stated there.
- **Integrations:** Zapier ([support](https://support.bitly.com/hc/en-us/articles/360024620331-Can-I-connect-Bitly-to-Zapier)), Slack slash commands with inline analytics ([support](https://support.bitly.com/hc/en-us/articles/41331503654797-Can-I-integrate-Bitly-with-Slack)), Notion (Apr 2026), Copilot (Mar 2026), ChatGPT skills (Nov 2026) ([what's new](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).
- **Other surfaces:** browser extension (support articles "How do I shorten links with the Bitly browser extension?", via [help-center search](https://support.bitly.com/api/v2/help_center/articles/search.json?query=browser%20extension)). Canva, Salesforce, Marketo and others ([same search for "integrations"](https://support.bitly.com/api/v2/help_center/articles/search.json?query=integrations)).

### 6. Teams

- **Roles:** User, Group admin, Account admin, on some paid plans ([support](https://support.bitly.com/hc/en-us/articles/115001240288-What-are-the-different-user-roles-in-Bitly)). Multiple users are Enterprise on the pricing page ([pricing](https://bitly.com/pages/pricing)).
- **SSO:**
  - Enterprise. IdPs: PingFederate, OneLogin, Google, Okta, Microsoft Entra ID ([support](https://support.bitly.com/hc/en-us/articles/360004886952-Which-single-sign-on-SSO-providers-does-Bitly-support)).
  - "Require SSO" was added in October 2026 ([what's new](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).
- **SCIM:** Not found.
- **Audit log:** An "activity log" for account admins covers SSO logins, plan changes, domains, groups and users. **No link-level changes are listed** ([support](https://support.bitly.com/hc/en-us/articles/7937946138509-Which-user-activities-can-I-see-in-the-activity-log)).

### 7. Notable launches 2025–2026 (from [What's new at Bitly](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly))

| Date | Launch | Availability |
|---|---|---|
| Mar 2026 | Copilot integration | |
| Apr 2026 | Weekly Insights, Notion integration, language picker | Weekly Insights: paid |
| May 2026 | Bulk redirect and bulk expiration | |
| Jun 2026 | Bitly Assist chat exports | |
| Jul 2026 | Dynamic routing | some paid plans |
| Jul 2026 | Period-over-period comparisons | all paid plans |
| Jul 2026 | PDF export | some paid plans |
| Aug 2026 | Tags for QR codes | |
| Sep 2026 | AI traffic card | all paid plans |
| Sep 2026 | Pages via API/MCP | |
| Oct 2026 | Compare two links/QRs | paid |
| Oct 2026 | Require SSO | Enterprise |
| Nov 2026 | Bitly skills in ChatGPT | |

Bitly Assist was announced as AI chat on paid plans ([press](https://bitly.com/pages/press/bitly-introduces-ai-powered-features/)) (not fetched in full).

### 8. Weaknesses visible in primary sources

- **Free tier is the worst of the four:**
  - 5 links/mo, 2 QR/mo, no editing ([pricing](https://bitly.com/pages/pricing); [support](https://support.bitly.com/hc/en-us/articles/32500359495565-Free-Short-Link-Generator-Anonymous-Link-FAQ)).
  - **Ads on an interstitial before every click** ([support](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)).
  - Visitor IPs are shared with Google Ad Manager ([privacy](https://bitly.com/pages/privacy)).
- **Metered editing:** Destination changes ("redirects") are rationed even on Premium at $199/mo, which gets 110/mo ([pricing](https://bitly.com/pages/pricing)).
- **Shortest retention:** Growth gets 120 days, and Enterprise caps at 2 years ([pricing](https://bitly.com/pages/pricing)).
- **Key features cost a lot:** deep linking and campaigns need Premium ($199/mo annual). Multiple users and SSO are Enterprise only ([pricing](https://bitly.com/pages/pricing)).
- **No redirect-type choice:** 301 only ([support](https://support.bitly.com/hc/en-us/articles/230897368-How-does-a-shortened-link-work)).
- **Missing link features:** no native A/B rotation ([support](https://support.bitly.com/hc/en-us/articles/23172931775117-Can-I-create-multiple-links-to-the-same-destination)). No password protection, cloaking or OG customization found.
- **Downgrading locks edits** on custom-domain links ([support](https://support.bitly.com/hc/en-us/articles/18143223221773-Why-can-t-I-edit-or-redirect-my-link)).
- **Analytics gaps:** bot filtering is not retroactive and does not cover fraud ([support](https://support.bitly.com/hc/en-us/articles/360028512711-How-does-Bitly-handle-traffic-from-bots)). Uniques are not documented.
- **Weak dev and admin surface:** the activity log lacks link changes ([support](https://support.bitly.com/hc/en-us/articles/7937946138509-Which-user-activities-can-I-see-in-the-activity-log)). Webhooks have a single event type ([webhooks](https://dev.bitly.com/docs/tutorials/create-a-webhook/)).
- **US-only storage** ([support](https://support.bitly.com/hc/en-us/articles/4403756591757-Where-does-Bitly-store-its-data)).

**UX / onboarding notes:**
- The free anonymous shortener is **"now discontinued"** ([support](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)). Old anonymous links carry ads and cannot be claimed ([support](https://support.bitly.com/hc/en-us/articles/32500359495565-Free-Short-Link-Generator-Anonymous-Link-FAQ)).
- So time-to-first-link now requires signup. The UI is localized into 9 languages ([what's new, Apr 2026](https://support.bitly.com/hc/en-us/articles/34262355353997-What-s-new-at-Bitly)).

---

## Short.io (short.io)

### 1. Plans and pricing

Monthly prices from the comparison table: Free $0, **Hobby $5**, **Pro $18**, **Team $48**, **Enterprise $148** /mo. Annual billing shows "SAVE 17%", but annual figures aren't rendered without JavaScript, so exact annual prices are unverified. Every paid plan has a 7-day trial, and no card is required to sign up ([pricing](https://short.io/pricing/)).

| Limit | Free | Hobby | Pro | Team | Enterprise |
|---|---|---|---|---|---|
| Users | 1 | 1 | 1 | Unlimited | Unlimited |
| Custom domains | 5 | 7 | 10 | 50 | Unlimited |
| Branded links (**lifetime total, not monthly**) | 1,000 | 2,500 | Unlimited | Unlimited | Unlimited |
| Link automation (API/bulk) | 1,000 | 2,500 | 10,000/yr | 100,000/yr | Unlimited |
| Tracked clicks (visible in stats) | 50,000/mo | 100,000/mo | Unlimited | Unlimited | Unlimited |
| Conversions | 50/mo | 200/mo | Unlimited | Unlimited | Unlimited |
| Folders | 3 | 5 | 10 | 100 | Unlimited |
| Storage (posts, bundles) | 10 MB | 100 MB | 1 GB | 10 GB | 200 GB |
| AI budget | $1/mo | $3/mo | $14/mo | $35/mo | $100/mo |
| API rate limit | 50 req/s | 50 req/s | 50 req/s | 50 req/s | 50 req/s |
| Redirects | Unlimited | Unlimited | Unlimited | Unlimited | Unlimited |

Source: [pricing](https://short.io/pricing/). "Limits are issued once and can be used over the account lifetime" ([pricing](https://short.io/pricing/)).

Tier-gated features ([pricing](https://short.io/pricing/)):

| Tier | Features it adds |
|---|---|
| Hobby | country targeting, referrer hiding |
| Pro | password protection, link expiration, link cloaking, click-limit expiration |
| Team | city/region targeting, mobile deep links, end-to-end encrypted links, 99.9% SLA |
| Enterprise | multiple teams, SSO, raw click export to S3, dedicated IP |

- **Every plan:** destination editing, API, slug editing, Let's Encrypt SSL, mobile (OS) targeting, tags, QR, main-page redirect, 404 redirect, 301 redirect code, Zapier/Segment/Slack, browser extensions, UTM builder, link import, link export, **A/B testing**, link bundles, posts ([pricing](https://short.io/pricing/)).
- **Free analytics cap:** You can view stats for the first 50,000 clicks only. Data keeps being collected but is hidden ([pricing FAQ](https://short.io/pricing/); [metrics doc](https://docs.short.io/articles/statistics/short.io-metrics/what-do-statistics-metrics-mean)).
- **Commercial use** is allowed on Free ([pricing FAQ](https://short.io/pricing/)).

### 2. Short links

- **Custom slugs:** Yes, on all plans. AI slug suggestions are available ([pricing](https://short.io/pricing/); [llms.txt](https://short.io/llms.txt)).
- **Custom domains:**
  - Free 5 / Hobby 7 / Pro 10 / Team 50 / Enterprise unlimited. SSL via Let's Encrypt on all plans ([pricing](https://short.io/pricing/)).
  - Free default domain `s.gy` replaced `short.gy` ([changelog May 2026](https://docs.short.io/changelog/2026/06/02/may-updates)).
  - DNSSEC validation and deprecated-record warnings ([changelog Mar 2026](https://docs.short.io/changelog/2026/04/04/march-updates)).
  - SSL renewal failure alerts ([changelog Sep 2026](https://docs.short.io/changelog/2026/10/26/september-updates)).
  - Domain transfer between orgs ([changelog Oct 2026](https://docs.short.io/changelog/2026/10/26/october-updates)).
- **Root redirect and 404 redirect:** All plans ([pricing](https://short.io/pricing/)).
- **Expiry:** Pro+, including click-limit expiry ([pricing](https://short.io/pricing/)). Link TTL auto-deletion ([changelog Feb 2026](https://docs.short.io/changelog/2026/02/28/february-updates)). "Delete old links by age" ([changelog Jan 2026](https://docs.short.io/changelog/2026/01/31/january-updates)).
- **Password protection:** Pro+, with custom CSS for the password page ([pricing](https://short.io/pricing/)).
- **Cloaking:** Pro+ ([pricing](https://short.io/pricing/)). Referrer hiding is Hobby+ ([pricing](https://short.io/pricing/)).
- **Deep links:** Team+ ([pricing](https://short.io/pricing/)). iOS and Android setup guides exist ([docs](https://docs.short.io/articles/integrations-and-extensions/mobile-deep-links/how-to-configure-deep-links-in-android-app-and-short.io)).
- **Geo targeting:** country on Hobby+, region/city on Team+, both IP-based ([pricing](https://short.io/pricing/)).
- **Device targeting:** mobile OS targeting on all plans ([pricing](https://short.io/pricing/)).
- **A/B testing:**
  - **All plans**, up to **10 variations** ([A/B doc](https://docs.short.io/articles/features/features/how-to-run-an-ab-test)).
  - Multi-way split launched March 2026 ([changelog](https://docs.short.io/changelog/2026/04/04/march-updates)).
  - No auto-winner selection is described ([A/B doc](https://docs.short.io/articles/features/features/how-to-run-an-ab-test)).
- **UTM:** UTM builder on all plans ([pricing](https://short.io/pricing/)). Bulk and folder-level UTM ([docs index](https://docs.short.io/llms.txt)).
- **OG / social preview:**
  - Pro+, covering Facebook and X fields ([social preview doc](https://docs.short.io/articles/features/features/how-to-set-up-social-media-preview)).
  - OG "product" type with price and availability ([changelog Dec 2025](https://docs.short.io/changelog/2025/12/31/december-updates)).
  - A public OG checker tool ([changelog Mar 2026](https://docs.short.io/changelog/2026/04/04/march-updates)).
- **Tags and folders:** tags on all plans. Folders: 3/5/10/100/unlimited ([pricing](https://short.io/pricing/)). AI tag suggestions ([changelog Jan 2026](https://docs.short.io/changelog/2026/01/31/january-updates)).
- **Bulk:**
  - Spreadsheet-style Bulk Create & Edit v2 with CSV import, generally available July 2026 ([changelog](https://docs.short.io/changelog/2026/08/07/july-updates)).
  - Domain-wide find-and-replace ([changelog Feb 2026](https://docs.short.io/changelog/2026/02/28/february-updates)).
  - Import from other shorteners or CSV ([docs](https://docs.short.io/articles/managing-links/how-to-import-short-links-from-another-shortener-or-from-a-csv-file)).
  - GitHub Action for links-as-code via YAML ([changelog Jan 2026](https://docs.short.io/changelog/2026/01/31/january-updates)).
- **Editing:** Destination and slug editing on all plans ([pricing](https://short.io/pricing/)).
- **Redirect type control:**
  - **Yes**: a default rule of **301, 302 (default), 307 or 308** ([docs](https://docs.short.io/articles/managing-your-account-and-domains/manage-your-account/how-to-set-a-default-rule-for-redirection)).
  - Per-link 301/302 per [llms.txt](https://short.io/llms.txt). Whether this is per link or only per account is (unverified) beyond the account default.
- **QR codes:**
  - Classic QR on all plans: themes, colours, finder and dot styles, error correction, logo, labels. Formats PNG, SVG and PDF.
  - **AI-art QR on Pro+.**
  - Hosted/published QR codes at revocable URLs ([QR doc](https://docs.short.io/articles/features/features/how-to-create-qr-codes-for-short-links); [changelog Aug 2026](https://docs.short.io/changelog/2026/09/08/august-updates)).
  - QR scan tracking toggle per domain ([changelog Sep 2026](https://docs.short.io/changelog/2026/10/26/september-updates)).
  - "QR code debugger" tool ([pricing nav](https://short.io/pricing/)).
- **Link health:** Not found as monitoring. There is a troubleshooting article ("Broken link 'The site can't be reached'", [docs index](https://docs.short.io/llms.txt)).
- **"+" stats:** Not found. Shared statistics links with JWT auth ([changelog Dec 2025](https://docs.short.io/changelog/2025/12/31/december-updates)).
- **Link-in-bio:**
  - **Link Bundles**, launched February 2026 ([bundles doc](https://docs.short.io/articles/managing-links/how-to-create-links-bundles); [changelog](https://docs.short.io/changelog/2026/02/28/february-updates)).
  - **Posts**: Markdown/WYSIWYG content pages on your domain, all plans ([posts doc](https://docs.short.io/articles/managing-links/how-to-manage-posts); [changelog Oct 2026](https://docs.short.io/changelog/2026/10/26/october-updates)).
- **Other:**
  - Anti-scraping robots policy, per-domain link signature keys ([changelog Jul 2026](https://docs.short.io/changelog/2026/08/07/july-updates)).
  - Abuse portal ([same](https://docs.short.io/changelog/2026/08/07/july-updates)).
  - Retargeting via Meta Pixel and AdRoll; Meta Pixel needs Pro ([docs](https://docs.short.io/articles/integrations-and-extensions/retargeting/how-to-integrate-short.io-with-meta-pixel-formerly-facebook-pixel-retargetingremarketing)).

### 3. Analytics

- **Metrics:** clicks over time, human vs total clicks, OS, browsers, countries, cities, referrers, social referrers, top links, UTM medium/source/campaign, timezone per link or domain ([metrics doc](https://docs.short.io/articles/statistics/short.io-metrics/what-do-statistics-metrics-mean)). Languages per pricing copy ([pricing](https://short.io/pricing/)).
- **Click stream:**
  - Shows per-click rows including **IP address**, country, city and tech ([clickstream doc](https://docs.short.io/articles/statistics/statistics/click-stream-analysis-on-short.io)).
  - Conversion stream ([changelog Dec 2025](https://docs.short.io/changelog/2025/12/31/december-updates)).
- **Uniques:**
  - "Short.io doesn't separate between unique clicks and multiple clicks" ([doc](https://docs.short.io/articles/statistics/short.io-metrics/does-short.io-count-uniquehuman-clicks)).
  - "Short.io does not set cookies", and the docs point you to Google Analytics for uniques ([doc](https://docs.short.io/articles/statistics/statistics/can-short.io-display-unique-clicks)).
- **Bot filtering:** human and bot counts are separated ([doc](https://docs.short.io/articles/statistics/short.io-metrics/does-short.io-count-uniquehuman-clicks)). "Fake bot detection" checks claimed Google and OpenAI crawler IPs against published ranges ([changelog Mar 2026](https://docs.short.io/changelog/2026/04/04/march-updates)).
- **Retention:** aggregated stats are kept 26 months. Raw click-stream data is kept 1 year ([storage policy](https://docs.short.io/articles/statistics/click-statistics-storage-policy-at-short.io)). Retention is the same on every plan; no per-plan difference is stated.
- **Export:**
  - Links export as CSV, or to S3 since October 2026 ([export doc](https://docs.short.io/articles/managing-links/how-to-export-short-links-from-short.io); [changelog](https://docs.short.io/changelog/2026/10/26/october-updates)).
  - Raw click export to S3 on Enterprise, with US and EU buckets ([pricing](https://short.io/pricing/); [changelog Nov 2025](https://docs.short.io/changelog/2025/11/30/november-updates)).
  - The pricing FAQ still says full export is "by submitting a request to support" ([pricing](https://short.io/pricing/)). That is inconsistent with the newer self-serve export.
- **IP storage:** **Raw IPs are stored by default** ([clickstream doc](https://docs.short.io/articles/statistics/statistics/click-stream-analysis-on-short.io)):
  - EU, UK, EEA and Swiss visitors keep only the first two octets, shown as `203.0.xxx.xxx`.
  - "Hide visitor IP" is **Pro+ only** ([hide-IP doc](https://docs.short.io/articles/managing-your-account-and-domains/manage-your-domain/how-to-hide-visitors-ip-addresses-from-the-click-stream-list)).
  - [llms.txt](https://short.io/llms.txt) lists "IP Address Logging: Track visitor IP addresses" as a feature.
  - **Webhooks send the visitor IP** in the payload ([webhook doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)).
- **GDPR:** "GDPR privacy … as a data processor" on all plans ([pricing](https://short.io/pricing/)). The privacy policy does not address link visitors explicitly ([privacy, updated Sep 2026](https://short.io/privacy/)).
- **Data residency:** EU customers' data is stored in Germany, non-EU in Virginia ([storage policy](https://docs.short.io/articles/statistics/click-statistics-storage-policy-at-short.io)). The privacy policy says the US cluster is migrating to bare metal near Dallas and the EU cluster is on AWS Frankfurt ([privacy](https://short.io/privacy/)).

### 4. Conversion / attribution

- **Conversion tracking:**
  - Appends a `clid` param. Your page calls back to Short.io with that `clid`.
  - Conversion stream per domain ([conversion doc](https://docs.short.io/articles/features/features/how-to-enable-conversion-tracking)).
  - Limits: Free 50/mo, Hobby 200/mo, Pro+ unlimited ([pricing](https://short.io/pricing/)).
  - Per-link conversion totals ([changelog Oct 2026](https://docs.short.io/changelog/2026/10/26/october-updates)).
- **No Stripe-native integration or affiliate program found.**
  - There is a Shopify integration article ([docs index](https://docs.short.io/llms.txt)).
  - Analytics destinations: GA, Amplitude, Heap, Mixpanel, Segment, PostHog ([docs index](https://docs.short.io/llms.txt); [changelog Sep 2026](https://docs.short.io/changelog/2026/10/26/september-updates)).

### 5. Developer

- **API docs:** REST API at [docs.short.io](https://docs.short.io/llms.txt).
- **Limits:**
  - 50 RPS for single-link ops.
  - Bulk create: 5 requests per 10 s, with up to 1,000 links per request.
  - **60 RPM for statistics** ([API limits](https://docs.short.io/articles/api-reference/Technical%20questions/what-are-the-api-limits-on-short.io-orperformance)).
- **SDKs:** Node.js (v3), Python, Browser, iOS, Android ([changelog Jan 2026](https://docs.short.io/changelog/2026/01/31/january-updates)).
- **API keys:** Expiry dates, last-used tracking, service accounts ([changelog Feb 2026](https://docs.short.io/changelog/2026/02/28/february-updates)).
- **MCP server:** [docs](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-integrate-and-use-short.io-with-your-mcp-enabled-service).
- **OAuth:** "API keys, OAuth, SSO" per [llms.txt](https://short.io/llms.txt). No OAuth-app developer guide was found (unverified).
- **Webhooks:**
  - **Pro plan**. One per domain, with click events only.
  - Payload: IP, date, referrer, origin, UA, path, UTMs ([webhook doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)).
- **Integrations and surfaces:**
  - Zapier, Make, Slack direct with `/post` and `/qr` commands ([changelog Aug 2026](https://docs.short.io/changelog/2026/09/08/august-updates)), Google Sheets, Telegram bot, HubSpot, WordPress, Buffer and more ([docs index](https://docs.short.io/llms.txt)).
  - New browser extension (Apr 2026) with screenshot capture and hotkey ([changelog](https://docs.short.io/changelog/2026/05/05/april-updates)).
  - iOS and Android apps with passkeys ([changelog Jul 2026](https://docs.short.io/changelog/2026/08/07/july-updates)).

### 6. Teams

- **Users:** Team plan and above have unlimited users ([pricing](https://short.io/pricing/)).
- **Roles:** Owner, Admin, User (with optional **link-level permissions**), Read-only ([team permissions](https://docs.short.io/articles/features/teams/team-members-permissions-and-features)).
- **Organizations:** first-class since Mar–Apr 2026 ([changelog Mar](https://docs.short.io/changelog/2026/04/04/march-updates), [Apr](https://docs.short.io/changelog/2026/05/05/april-updates)).
- **SSO:**
  - SAML SSO on **Enterprise** ([SSO doc](https://docs.short.io/articles/short.io-basics-and-security/sso/general-single-sign-on-sso-set-up-instructions)).
  - Organization-wide, with multiple IdP configs mapped to teams ([changelog Jul 2026](https://docs.short.io/changelog/2026/08/07/july-updates)).
  - Default role via SSO ([doc](https://docs.short.io/articles/short.io-basics-and-security/sso/how-to-set-default-role-for-team-members-via-sso)).
- **SCIM:** not found.
- **Audit log:**
  - Shows action, target, domain, user, team, link and the API key used ([audit doc](https://docs.short.io/articles/features/features/how-to-view-audit-log-for-domain-and-user); [changelog Feb 2026](https://docs.short.io/changelog/2026/02/28/february-updates)).
  - **Available on all plans since December 2025** ([changelog](https://docs.short.io/changelog/2025/12/31/december-updates)).
  - API filters ([changelog Sep 2026](https://docs.short.io/changelog/2026/10/26/september-updates)).
- **Login security:** passkeys and an org login policy ([changelog Jul 2026](https://docs.short.io/changelog/2026/08/07/july-updates)).

### 7. Notable launches 2025–2026 ([changelog](https://docs.short.io/changelog))

| Date | Launches |
|---|---|
| Nov 2025 | S3 click export (Enterprise), AI assistant on Free |
| Dec 2025 | audit log for all plans, conversion stream, OG product type |
| Jan 2026 | Python SDK, GitHub Action, bundles API, AI tags |
| Feb 2026 | Link Bundles (bio pages), service accounts, link TTL, find-and-replace |
| Mar 2026 | Organizations, multi-way A/B, QR styling, fake-bot detection |
| Apr 2026 | new browser extension, Organizations billing |
| May 2026 | `s.gy` free domain, dedicated IP (Enterprise), new edge locations in Brazil and Thailand |
| Jun 2026 | passkeys, ⌘ palette, bulk editor rebuild, built-in cookie consent banner |
| Jul 2026 | Posts, AI QR, Bulk v2 GA, org SAML, link signature keys |
| Aug 2026 | hosted QR codes, Slack `/post` and `/qr` |
| Sep 2026 | PostHog destination, iOS in-app subscriptions |
| Oct 2026 | WYSIWYG posts, self-serve link export, domain transfers, ACH |

### 8. Weaknesses visible in primary sources

- **Privacy is the weakest of the four:**
  - Raw visitor IPs are stored and shown by default outside the EU/UK/EEA/CH. Hiding them costs Pro ([clickstream](https://docs.short.io/articles/statistics/statistics/click-stream-analysis-on-short.io); [hide-IP](https://docs.short.io/articles/managing-your-account-and-domains/manage-your-domain/how-to-hide-visitors-ip-addresses-from-the-click-stream-list)).
  - IPs are pushed out in webhooks ([webhook doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)).
- **Lifetime link caps:** Free gets 1,000 and Hobby 2,500 branded links total, not per month. Deleting links is the suggested workaround ([pricing](https://short.io/pricing/)).
- **Team features need Team:** Pro is still 1 user, so collaboration needs Team at $48 ([pricing](https://short.io/pricing/)).
- **Higher tiers gate common features:** deep links and city targeting need Team ([pricing](https://short.io/pricing/)). OG previews, webhooks and IP hiding need Pro ([docs](https://docs.short.io/articles/features/features/how-to-set-up-social-media-preview)).
- **No unique-visitor metric** ([doc](https://docs.short.io/articles/statistics/statistics/can-short.io-display-unique-clicks)).
- **Stats API is slow:** 60 RPM ([API limits](https://docs.short.io/articles/api-reference/Technical%20questions/what-are-the-api-limits-on-short.io-orperformance)).
- **Webhooks are minimal:** click events only, configured per domain ([webhook doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)).
- **Opaque pricing page:** prices render as `$...` without JavaScript, and annual prices weren't visible ([pricing](https://short.io/pricing/)).
- **Gaps:** SSO is Enterprise only; no SCIM.

**UX / onboarding notes:**
- Free signup needs no credit card. You get a free `s.gy` subdomain immediately, or can buy a domain in-app ([llms.txt](https://short.io/llms.txt)).
- New users are guided through domain and first-link creation ([changelog Dec 2025](https://docs.short.io/changelog/2025/12/31/december-updates)).
- Redesigned empty state with an inline shortener ([changelog May 2026](https://docs.short.io/changelog/2026/06/02/may-updates)).
- Unverified free orgs (no verified billing phone, no company email) don't see visitor IPs or cities ([clickstream](https://docs.short.io/articles/statistics/statistics/click-stream-analysis-on-short.io)).

---

## Rebrandly (rebrandly.com)

### 1. Plans and pricing

Clearly labelled pairs from [pricing](https://www.rebrandly.com/pricing):

| Plan | Monthly | Annual (per mo) |
|---|---|---|
| Free | $0 | $0 |
| Essentials | $11 | $8 |
| Professional | $32 | $22 |
| Growth | $149 | $104 |
| Enterprise | Custom | Custom |

Other unlabelled price pairs also appear on the page: $16/$9, $39/$27, $179/$125. They may be a second currency or a seat variant (unverified). The page says annual can "Save up to 31%".

| Limit | Free | Essentials | Professional | Growth | Enterprise |
|---|---|---|---|---|---|
| Links/mo | 10 | 250 | 1,500 | 3,500 | Custom |
| QR codes/mo | 10 (watermarked) | 250 | 1,500 | 3,500 | Custom |
| Clicks/scans | Unlimited | Unlimited | Unlimited | Unlimited | Unlimited |
| Engagement data (clicks/mo shown in analytics) | **100** | 10,000 | 25,000 | 150,000 | Custom |
| Analytics history | 30 days | 3 months | 6 months | 1 year | 2 years |
| Custom domains | 1 (yourbrand.bio) + rebrand.ly | 2 | 3 | 10 | Custom |
| Workspaces | 1 | 1 | 2+ | 5+ | Custom |
| Teammates | – | 2 (per one section) | 2+ | 5+ | Custom |
| Destination edits/mo (links and QR, each) | – | 10 | 50 | 150 | Custom |
| Link tags | 5 | 20 | 50 | 1,000 | 10,000 |
| Link galleries (bio pages) | 1 (watermarked) | 3 | 4 | 11 | Custom |
| Password-protected links/mo | – | – | 50 | 150 | Custom |
| Expiration, bulk edit/import, retargeting, conversion tracking, traffic routing | – | – | ✓ | ✓ | ✓ |
| Conversion data retention | – | – | 6 mo | 1 yr | 2 yr |
| Mobile deep linking | – | – | – | ✓ | ✓ |
| Webhooks | – | – | 1 | 5 | Custom |
| Scheduled exports | – | – | 3 | 10 | Custom |
| Advanced role permissions | – | – | – | ✓ | ✓ |
| SSO (SAML) and SCIM | – | – | – | – | ✓ |
| Clickstream, broken-link management | – | – | – | – | ✓ |
| API rate limit (pricing page) | 100/min | 300/min | 600/min | 1k/min | up to 100k/sec |

Source for every row: [pricing](https://www.rebrandly.com/pricing).

- **Other features from the comparison table:** social link previews, 404 redirection and main landing page are Professional+. QR custom logos are Essentials+ ([pricing](https://www.rebrandly.com/pricing)).
- **API rate-limit conflict:** The developer docs say "10 requests per second / 20,000 API calls per hour … across plans unless … Enterprise" ([API limits](https://developers.rebrandly.com/docs/api-limits)). That disagrees with the per-plan per-minute figures on the pricing page.
- **SCIM is a paid add-on** on top of SSO, not self-serve ([support](https://support.rebrandly.com/en/articles/787168-does-rebrandly-offer-scim-directory-sync)).

### 2. Short links

- **Custom slugs ("slashtags"):** Yes. Emoji slugs are supported ([support article list](https://support.rebrandly.com/en/articles/469627-can-i-use-emojis-in-my-branded-links)). The rebrand.ly domain can be used in only one workspace ([support](https://support.rebrandly.com/en/articles/758665-why-can-t-i-use-rebrand-ly-in-more-than-one-workspace)).
- **Custom domains:** See the table. Rebrandly sells domains in-app ([support](https://support.rebrandly.com/en/articles/469569-how-do-i-purchase-a-domain-through-rebrandly)). Subdomains and alias setups are supported (support articles 469575 and 469576 listed in the [links & domains collection](https://support.rebrandly.com/en/collections/1123244-links-domains)).
- **Root redirect and 404:** Main landing page and 404 redirection are Professional+ ([pricing](https://www.rebrandly.com/pricing); [support](https://support.rebrandly.com/en/articles/469572-how-do-i-set-up-a-landing-page-for-my-custom-domain)).
- **Expiry:** Professional+ ([pricing](https://www.rebrandly.com/pricing)). TTL is set via the API ([high-volume limitations](https://developers.rebrandly.com/docs/high-volume-api-link-limitations)).
- **Password protection:** metered, Professional 50/mo and Growth 150/mo ([pricing](https://www.rebrandly.com/pricing)). The password is stored encrypted. Analytics report click rate vs open rate ([support](https://support.rebrandly.com/en/articles/469620-how-do-i-make-a-link-password-protected)).
- **Cloaking:** Not found.
- **Deep links:** Growth+ ([pricing](https://www.rebrandly.com/pricing)).
  - iOS and Android, with fallback to the store, a landing page or a mobile web page.
  - One rule per platform per link.
  - Not supported on high-volume API links ([deep links](https://developers.rebrandly.com/docs/deep-links)).
- **Traffic routing:** Professional+ ([pricing](https://www.rebrandly.com/pricing)).
  - Up to **5 rules per link**, with AND/OR logic.
  - Conditions: **date/time**, browser language, country, device ([support](https://support.rebrandly.com/en/articles/469622-how-do-i-set-up-dynamic-link-routing-to-redirect-clicks)).
  - The API also has **rotator rules** (weighted or round-robin) ([API index](https://developers.rebrandly.com/llms.txt)).
- **UTM:** UTM presets ([support](https://support.rebrandly.com/en/articles/469607-how-do-i-create-presets-to-save-my-frequently-used-utm-values)) and workspace-level URL/UTM params ([support](https://support.rebrandly.com/en/articles/469697-how-do-i-manage-url-and-utm-parameters-for-a-workspace)).
- **OG previews:** Professional+ ([pricing](https://www.rebrandly.com/pricing)). OpenGraph get/set/delete API ([API index](https://developers.rebrandly.com/llms.txt)). AI-generated previews on some paid plans ([product updates, 2025-05-07](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Tags:** 5/20/50/1,000/10,000 ([pricing](https://www.rebrandly.com/pricing)).
- **Workspaces:** see Teams.
- **Bulk:** bulk edit and CSV import are Professional+ ([pricing](https://www.rebrandly.com/pricing)). Delimiter and UTM column auto-detection ([product updates 2025-12-16](https://support.rebrandly.com/en/articles/469559-product-updates)). The API bulk endpoint needs an "Extended" (Enterprise) workspace ([API index](https://developers.rebrandly.com/llms.txt)).
- **Editing:** destination edits are **metered** at 10/50/150 per month, with none on Free ([pricing](https://www.rebrandly.com/pricing)).
- **Redirect type:** The resolver returns `301` per the high-volume limitations doc ([doc](https://developers.rebrandly.com/docs/high-volume-api-link-limitations)). No control found.
- **QR codes:** logo (only at error-correction level H), colours, size, and error correction L/M/Q/H ([support](https://support.rebrandly.com/en/articles/879593-what-customization-options-are-included-for-qr-codes)). Free QR codes are watermarked ([pricing](https://www.rebrandly.com/pricing)). QR scans are a separate metric since June 2026 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Broken-link monitoring:** **Yes**. A "Manage broken links" list per domain with 30-day clicks and CSV export ([support](https://support.rebrandly.com/en/articles/469614-how-can-i-monitor-prevent-and-fix-broken-links)). The pricing page lists "Broken link management" as Enterprise ([pricing](https://www.rebrandly.com/pricing)).
- **"+" stats:** Yes. Append `+` or `.stats` when public stats are enabled for a whole workspace. It cannot be enabled per link ([support](https://support.rebrandly.com/en/articles/469647-how-do-i-make-link-stats-public)).
- **Link-in-bio:** **Link Gallery**, launched 2024-10-30 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates); [support](https://support.rebrandly.com/en/articles/469738-what-is-a-link-gallery)).
- **Retargeting:** custom JS snippets executed during redirect ([retargeting scripts](https://developers.rebrandly.com/docs/retargeting-cripts)).
- **Safety:** Link Checker for phishing and malware ([product updates 2025-12-19](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Reviewer approvals:** a Reviewer role approves links before they go live ([product updates 2024-11-21](https://support.rebrandly.com/en/articles/469559-product-updates)).

### 3. Analytics

- **Metrics:** clicks, sessions ("number of distinct devices"), last click; segmentation by time, country, device/platform, browser language, referral type and social platform ([link analytics](https://developers.rebrandly.com/docs/link-analytics)).
- **Reports page:** Unified 2026-12-03, with seven charts and human vs bot shown side by side ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Enterprise "Advanced Reports":** bot vs human, new vs returning sessions, datacenter/ISP breakdowns, up to 24 months ([product updates 2025-11-12](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Real-time:** "near real-time", within seconds ([support](https://support.rebrandly.com/en/articles/469639-are-my-clicks-shown-in-real-time)).
- **Uniques:**
  - The dashboard shows non-unique clicks. Unique data is available via export or the API `sessions` field ([support](https://support.rebrandly.com/en/articles/469643-are-the-clicks-reported-in-the-dashboard-unique)).
  - The privacy policy says the IP hash "creates a unique identifier" ([privacy](https://www.rebrandly.com/privacy-policy)).
- **Bot filtering:** Bots are **reported separately, not removed** ("Total / Human / Human QR / Bot") ([support](https://support.rebrandly.com/en/articles/469645-how-does-rebrandly-track-clicks)).
- **Retention:** 30 days / 3 months / 6 months / 1 year / 2 years ([pricing](https://www.rebrandly.com/pricing)).
- **Export:** "Exports" with on-demand and scheduled modes ([product updates 2026-08-14](https://support.rebrandly.com/en/articles/469559-product-updates)). Scheduled exports: Professional 3, Growth 10 ([pricing](https://www.rebrandly.com/pricing)).
- **Clickstream** to webhook or S3 is Enterprise ([pricing](https://www.rebrandly.com/pricing); [clickstream](https://developers.rebrandly.com/docs/clickstream-webhooks)). The payload contains **no IP field** ([clickstream](https://developers.rebrandly.com/docs/clickstream-webhooks)).
- **IP storage:**
  - "The IP address is immediately programmatically hashed", and the full IP is "not used or visible to Rebrandly or its Users".
  - Country is derived from the IP ([privacy, v7.1 July 2026](https://www.rebrandly.com/privacy-policy)).
  - The hashing method, salting, and whether the raw IP is ever persisted are not stated.
- **GDPR:**
  - Processor for click data, with the link creator as controller. Rebrandly is incorporated in Ireland, Dublin ([privacy](https://www.rebrandly.com/privacy-policy)).
  - The help-center GDPR answer is thin: "Customers … are responsible for ensuring that they are compliant" ([support](https://support.rebrandly.com/en/articles/469750-is-rebrandly-gdpr-compliant)).
  - Click-data storage location is not stated ([privacy](https://www.rebrandly.com/privacy-policy)).
- **Compliance claims:** SOC 2, GDPR, HIPAA ([llms.txt](https://www.rebrandly.com/llms.txt)). SOC 2 Type 2 is listed on all plans ([pricing](https://www.rebrandly.com/pricing)).

### 4. Conversion / attribution

- **Conversion tracking:** Launched 2026-04-16, Professional+ ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates); [pricing](https://www.rebrandly.com/pricing)).
- **How it works:**
  - The redirect appends `rbly_click_id`, and the SDK stores it in **localStorage**.
  - Last-click attribution with a default 30-day window.
  - No third-party cookies ([conversion overview](https://developers.rebrandly.com/docs/conversion-tracking-overview)).
- **Documented failure modes:** Safari ITP, strict tracking protection, ad blockers stripping the param, and cross-domain flows all **fail silently** ([same](https://developers.rebrandly.com/docs/conversion-tracking-overview)).
- **GTM install path** ([API index](https://developers.rebrandly.com/llms.txt)).
- **No Stripe/Shopify-native integration or affiliate program found.**

### 5. Developer

- **REST API:** links, tags, scripts, routing/rotator rules, OpenGraph, workspaces, teammates, invites, conversion settings, `analytics/query` (beta; the old `/clicks` and `/segments` are deprecated) ([API index](https://developers.rebrandly.com/llms.txt); [link analytics](https://developers.rebrandly.com/docs/link-analytics)).
- **Auth:** OAuth flow ([API index](https://developers.rebrandly.com/llms.txt); [support: client IDs](https://support.rebrandly.com/en/articles/469662-how-do-i-generate-client-ids-to-integrate-my-app-with-rebrandly)).
- **SDKs:** Python and Node/TypeScript ([SDKs](https://developers.rebrandly.com/docs/sdks)).
- **MCP:** MCP server (2025-12-12) and an official Claude connector (2026-08-07) ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Rate limits:** 10 rps / 20k per hour by default. Classic workspaces: 1 link per request. Extended (Enterprise): 25 links per request ([API limits](https://developers.rebrandly.com/docs/api-limits)).
- **High-volume API caveats:** it **silently drops** tags, password, OG and notes. Routing and deep links are unsupported ([high-volume limitations](https://developers.rebrandly.com/docs/high-volume-api-link-limitations)).
- **Webhooks:**
  - Click and QR-scan events ([support](https://support.rebrandly.com/en/articles/469684-how-do-i-set-up-a-webhook)).
  - Professional 1, Growth 5 ([pricing](https://www.rebrandly.com/pricing)).
  - Delivery logs with 90-day history ([product updates 2026-02-12](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **Integrations:** Zapier, HubSpot, ActiveCampaign, Salesforce, Zoho Flow, Google Sheets add-on, Chrome and Firefox extensions, bookmarklet, iOS and Android apps ([integrations collection](https://support.rebrandly.com/en/collections/1123253-integrations-apps)). The Hootsuite integration was removed 2026-11-06 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).

### 6. Teams

- **Workspaces:** 1 / 1 / 2+ / 5+ / custom ([pricing](https://www.rebrandly.com/pricing)).
- **Roles:** Owner, Administrator, User, Guest and Reviewer, with a detailed permission matrix ([support](https://support.rebrandly.com/en/articles/469702-what-are-the-teammate-roles-and-permissions-levels)). "Advanced role permissions" are Growth+ ([pricing](https://www.rebrandly.com/pricing)).
- **SSO:** Enterprise. Guided setup since August 2026 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).
- **SCIM:** paid add-on with Entra ID or Okta. New users always land as Reviewer on all workspaces, with no group-to-role mapping ([support](https://support.rebrandly.com/en/articles/787168-does-rebrandly-offer-scim-directory-sync)).
- **Audit logs:** not listed on pricing ([pricing](https://www.rebrandly.com/pricing)). Not found.

### 7. Notable launches 2025–2026 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates))

| Date | Launch |
|---|---|
| 2025-02-13 | Python SDK |
| 2025-05-07 | AI-generated link previews |
| 2025-10-30 | Webhooks |
| 2025-11-12 | Advanced Reports |
| 2025-12-12 | MCP server |
| 2025-12-19 | Link Checker |
| 2026-02-12 | Webhook testing and logs |
| 2026-04-16 | Conversion Tracking |
| 2026-06-23 | QR scan metric |
| 2026-08-07 | Claude connector |
| 2026-08-14 | Exports |
| 2026-08 | SSO revamp and SCIM add-on |
| 2026-09-10 | Live MCP analytics |
| 2026-11-02 | Ask AI |
| 2026-12-03 | Unified Reports page |

### 8. Weaknesses visible in primary sources

- **Free analytics are tiny:** 100 clicks/mo of engagement data and 10 links/mo. QR codes and the bio page are watermarked ([pricing](https://www.rebrandly.com/pricing)).
- **Metered features:** destination edits (none on Free, 10/mo on Essentials) and password-protected links ([pricing](https://www.rebrandly.com/pricing)).
- **Plan structure:** domains are capped low (3 on Professional at $32). Deep links need Growth at $149 ([pricing](https://www.rebrandly.com/pricing)).
- **Data export:** clickstream export is Enterprise only ([pricing](https://www.rebrandly.com/pricing)).
- **Admin and identity:** SCIM is an extra-cost add-on with no role mapping ([support](https://support.rebrandly.com/en/articles/787168-does-rebrandly-offer-scim-directory-sync)). No audit log found.
- **API problems:** rate limits conflict between the docs and the pricing page ([API limits](https://developers.rebrandly.com/docs/api-limits) vs [pricing](https://www.rebrandly.com/pricing)). The high-volume API silently drops fields ([doc](https://developers.rebrandly.com/docs/high-volume-api-link-limitations)).
- **Conversion tracking fails silently** under ITP or ad blockers, and cross-domain journeys are not supported ([conversion overview](https://developers.rebrandly.com/docs/conversion-tracking-overview)).
- **Bot clicks are reported, not removed**, so headline totals include bots ([support](https://support.rebrandly.com/en/articles/469645-how-does-rebrandly-track-clicks)).
- **No redirect-type choice** (301) and no cloaking found.
- **Public stats are all-or-nothing** per workspace ([support](https://support.rebrandly.com/en/articles/469647-how-do-i-make-link-stats-public)).

**UX / onboarding notes:**
- The Free plan includes a `rebrand.ly` domain and a free `yourbrand.bio` domain ([pricing](https://www.rebrandly.com/pricing)).
- A live character counter warns past 23 characters ([product updates 2025-04-24](https://support.rebrandly.com/en/articles/469559-product-updates)).
- Navigation moved to a left sidebar in October 2026 ([product updates](https://support.rebrandly.com/en/articles/469559-product-updates)).
- Shortening without an account was not checked (unverified).

---

## Cross-product observations

### (a) Table stakes (all four have it)

- **Branded custom domains with automatic SSL:**
  - Dub: [pricing](https://dub.co/pricing)
  - Bitly: [support](https://support.bitly.com/hc/en-us/articles/230558107-What-is-a-custom-domain)
  - Short.io: [pricing](https://short.io/pricing/)
  - Rebrandly: [pricing](https://www.rebrandly.com/pricing)
- **Custom slugs and editable destinations**, though Bitly and Rebrandly meter edits ([Bitly](https://bitly.com/pages/pricing), [Rebrandly](https://www.rebrandly.com/pricing)).
- **Root/404 redirect for custom domains:**
  - Dub: [help](https://dub.co/help/article/how-to-redirect-root-domain)
  - Bitly: [support](https://support.bitly.com/hc/en-us/articles/360025324152-What-happens-if-someone-goes-directly-to-my-custom-domain-or-clicks-an-invalid-link)
  - Short.io: [pricing](https://short.io/pricing/)
  - Rebrandly: [pricing](https://www.rebrandly.com/pricing)
- **Dynamic QR codes with logo and colour styling**, usually watermarked or limited on Free:
  - Dub: [custom QR](https://dub.co/help/article/custom-qr-codes)
  - Bitly: [support](https://support.bitly.com/hc/en-us/articles/360020741972-What-is-a-Bitly-Code)
  - Short.io: [QR doc](https://docs.short.io/articles/features/features/how-to-create-qr-codes-for-short-links)
  - Rebrandly: [support](https://support.rebrandly.com/en/articles/879593-what-customization-options-are-included-for-qr-codes)
- **Expiry, geo and device targeting, and iOS/Android deep links**, all on paid tiers:
  - Dub: [pricing.md](https://dub.co/pricing.md)
  - Bitly: [dynamic routing](https://support.bitly.com/hc/en-us/articles/47517047714573-What-is-dynamic-routing-for-Bitly-Links), [deep links](https://support.bitly.com/hc/en-us/articles/231262448-What-are-mobile-deep-links)
  - Short.io: [pricing](https://short.io/pricing/)
  - Rebrandly: [routing](https://support.rebrandly.com/en/articles/469622-how-do-i-set-up-dynamic-link-routing-to-redirect-clicks), [deep links](https://developers.rebrandly.com/docs/deep-links)
- **UTM builder or presets, tags, bulk/CSV import.**
- **Analytics breakdowns:** country, city, device, browser/OS, referrer, plus CSV export.
- **REST API, webhooks for clicks, Zapier, and MCP server or AI-assistant access:**
  - Dub: [MCP](https://dub.co/docs/mcp-server)
  - Bitly: [nav](https://dev.bitly.com/docs/getting-started/rate-limits/)
  - Short.io: [MCP](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-integrate-and-use-short.io-with-your-mcp-enabled-service)
  - Rebrandly: [updates](https://support.rebrandly.com/en/articles/469559-product-updates)
  - Every vendor shipped an AI chat or MCP in 2025–26, so this is now table stakes.
- **SAML SSO on the top tier.**
- **Some form of bot handling:**
  - Dub drops bots ([detect-bot.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/utils/detect-bot.ts)).
  - Bitly filters bots and shows AI-agent visits separately ([support](https://support.bitly.com/hc/en-us/articles/47718961753613-What-is-agentic-traffic-and-how-do-I-see-it-on-my-Bitly-links)).
  - Short.io splits human and bot clicks and verifies fake crawlers ([changelog](https://docs.short.io/changelog/2026/04/04/march-updates)).
  - Rebrandly reports bots separately ([support](https://support.rebrandly.com/en/articles/469645-how-does-rebrandly-track-clicks)).

### (b) Only one or two vendors have it

| Feature | Who has it |
|---|---|
| Link-in-bio pages | Bitly Pages ([support](https://support.bitly.com/hc/en-us/articles/4403169123725-What-are-Bitly-Pages)), Short.io Bundles and Posts ([doc](https://docs.short.io/articles/managing-links/how-to-create-links-bundles)), Rebrandly Link Gallery ([support](https://support.rebrandly.com/en/articles/469738-what-is-a-link-gallery)). **Dub has none** (not found). This matters for Ruka, which plans bio pages. |
| Native A/B rotation | Dub (Business+, max 5 URLs, auto-winner by conversions) ([help](https://dub.co/help/article/ab-testing)); Short.io (all plans, 10 variations) ([doc](https://docs.short.io/articles/features/features/how-to-run-an-ab-test)); Rebrandly (API rotator rules) ([API index](https://developers.rebrandly.com/llms.txt)). Bitly: none ([support](https://support.bitly.com/hc/en-us/articles/23172931775117-Can-I-create-multiple-links-to-the-same-destination)). |
| Choice of redirect status code (301/302/307/308) | Short.io only ([doc](https://docs.short.io/articles/managing-your-account-and-domains/manage-your-account/how-to-set-a-default-rule-for-redirection)). Dub is fixed at 302 ([link.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/link.ts)); Bitly ([support](https://support.bitly.com/hc/en-us/articles/230897368-How-does-a-shortened-link-work)) and Rebrandly ([doc](https://developers.rebrandly.com/docs/high-volume-api-link-limitations)) use 301. |
| Link cloaking | Dub ([help](https://dub.co/help/article/link-cloaking)), Short.io ([pricing](https://short.io/pricing/)) |
| Password protection | Dub, Short.io, Rebrandly (metered). Bitly: not found. |
| Custom OG/social cards | Dub ([help](https://dub.co/help/article/custom-link-previews)), Short.io ([doc](https://docs.short.io/articles/features/features/how-to-set-up-social-media-preview)), Rebrandly (also AI-generated; [updates](https://support.rebrandly.com/en/articles/469559-product-updates)). Bitly: not found. |
| Broken-destination monitoring | Rebrandly only ([support](https://support.rebrandly.com/en/articles/469614-how-can-i-monitor-prevent-and-fix-broken-links)), and Enterprise per [pricing](https://www.rebrandly.com/pricing) |
| Public "+" stats | Dub ([changelog](https://dub.co/changelog/link-inspector)), Rebrandly (workspace-wide only; [support](https://support.rebrandly.com/en/articles/469647-how-do-i-make-link-stats-public)) |
| Time/date-based routing and browser-language routing | Rebrandly ([support](https://support.rebrandly.com/en/articles/469622-how-do-i-set-up-dynamic-link-routing-to-redirect-clicks)) |
| Click-limit expiry, link TTL auto-delete, links-as-code GitHub Action | Short.io ([pricing](https://short.io/pricing/); [changelog Jan 2026](https://docs.short.io/changelog/2026/01/31/january-updates)) |
| Full affiliate/partner program with payouts | Dub only ([pricing](https://dub.co/pricing)) |
| Stripe-native revenue attribution | Dub only ([docs index](https://dub.co/docs/llms.txt)) |
| Shopify | Dub, Bitly |
| AI-agent traffic reported separately from humans | Bitly only ([support](https://support.bitly.com/hc/en-us/articles/47718961753613-What-is-agentic-traffic-and-how-do-I-see-it-on-my-Bitly-links)) |
| EU data residency | Short.io only (EU data in Germany; [storage policy](https://docs.short.io/articles/statistics/click-statistics-storage-policy-at-short.io)) |
| Audit log on all plans | Short.io only ([changelog Dec 2025](https://docs.short.io/changelog/2025/12/31/december-updates)). Dub's is Enterprise ([pricing](https://dub.co/pricing)); Bitly's activity log has no link events ([support](https://support.bitly.com/hc/en-us/articles/7937946138509-Which-user-activities-can-I-see-in-the-activity-log)). |
| SCIM | Dub (Enterprise; [docs index](https://dub.co/docs/llms.txt)), Rebrandly (paid add-on; [support](https://support.rebrandly.com/en/articles/787168-does-rebrandly-offer-scim-directory-sync)) |
| Open-source / self-hostable | Dub only (AGPLv3 plus commercial `ee`; [LICENSE](https://github.com/dubinc/dub/blob/main/LICENSE.md)) |
| Per-link folder RBAC or link-level permissions | Dub ([folders RBAC](https://dub.co/help/article/folders-rbac)), Short.io ([team permissions](https://docs.short.io/articles/features/teams/team-members-permissions-and-features)) |
| Link approval workflow (Reviewer role) | Rebrandly ([updates 2024-11-21](https://support.rebrandly.com/en/articles/469559-product-updates)) |

### (c) Gated behind pricey tiers: what a challenger could give away

| Feature | Where competitors gate it |
|---|---|
| Unlimited destination edits | Bitly: 110/mo even on $199 Premium ([pricing](https://bitly.com/pages/pricing)). Rebrandly: 10–150/mo ([pricing](https://www.rebrandly.com/pricing)). Dub and Short.io don't meter. |
| Password, expiry, geo/device targeting, OG previews | Dub Pro $30 ([pricing.md](https://dub.co/pricing.md)); Short.io Hobby/Pro ([pricing](https://short.io/pricing/)); Rebrandly Professional ([pricing](https://www.rebrandly.com/pricing)) |
| Deep links | Dub Pro; Bitly Premium $199 ([pricing](https://bitly.com/pages/pricing)); Short.io Team $48 ([pricing](https://short.io/pricing/)); Rebrandly Growth $149 ([pricing](https://www.rebrandly.com/pricing)). Mostly just AASA/assetlinks hosting plus UA routing, so it is cheap to give away. |
| Analytics retention | Free tiers keep 0–30 days at Dub, Bitly and Rebrandly. Bitly Growth gets 120 days ([pricing](https://bitly.com/pages/pricing)). Viewing is also capped on Free: Rebrandly 100 clicks/mo, Dub 1K events, Short.io 50K clicks lifetime. |
| Webhooks | Dub Business $90 ([pricing](https://dub.co/pricing)); Short.io Pro ([doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)); Rebrandly Professional, 1 webhook ([pricing](https://www.rebrandly.com/pricing)) |
| Real-time event stream | Dub Business ([pricing](https://dub.co/pricing)) |
| Analytics API | Dub: none on Free ([rate limits](https://dub.co/docs/api-reference/rate-limits)) |
| A/B testing | Dub Business ([A/B](https://dub.co/help/article/ab-testing)). Short.io already gives it away ([doc](https://docs.short.io/articles/features/features/how-to-run-an-ab-test)). |
| Viewer/read-only role and multiple users | Dub Viewer is Business+ ([roles](https://dub.co/help/article/workspace-roles)). Bitly multi-user is Enterprise ([pricing](https://bitly.com/pages/pricing)). Short.io multi-user is Team ([pricing](https://short.io/pricing/)). |
| Audit log | Dub Enterprise ([pricing](https://dub.co/pricing)) |
| SSO | Enterprise everywhere |
| Raw click export | Short.io Enterprise S3 ([pricing](https://short.io/pricing/)); Rebrandly Enterprise clickstream ([pricing](https://www.rebrandly.com/pricing)) |
| Broken-link monitoring | Rebrandly Enterprise ([pricing](https://www.rebrandly.com/pricing)) |
| Unwatermarked QR and bio pages | Dub Free shows the Dub logo ([custom QR](https://dub.co/help/article/custom-qr-codes)); Rebrandly Free watermarks both ([pricing](https://www.rebrandly.com/pricing)) |
| Ad-free redirects | Bitly Free injects an ad interstitial ([support](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)) |
| Hiding visitor IPs | Short.io Pro ([hide-IP](https://docs.short.io/articles/managing-your-account-and-domains/manage-your-domain/how-to-hide-visitors-ip-addresses-from-the-click-stream-list)). Ruka can make this the default by design: no raw IPs ever. |

### (d) Privacy posture comparison

| | Raw IP stored? | Uniques method | Cookies on redirect | Bots | Residency | Notes |
|---|---|---|---|---|---|---|
| **Dub** | **Yes for non-EU visitors**; blank for EU-country visitors ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)) | SHA-256(IP+UA) hash, deduped to 1 click per hour ([get-identity-hash.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/utils/get-identity-hash.ts)) | None on redirect. The conversion script is the customer's consent responsibility ([privacy](https://dub.co/legal/privacy)) | Dropped, not shown ([detect-bot.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/middleware/utils/detect-bot.ts)) | US only ([subprocessors](https://dub.co/legal/subprocessors)) | Open source, so behaviour can be verified. Unsalted IP+UA hashes over the small IPv4 space are reversible in principle (my inference, not stated by Dub). |
| **Bitly** | Collected; truncation or hashing not stated. **Full IP shared with Google Ad Manager** for ads ([privacy](https://bitly.com/pages/privacy)) | Not documented | Policy lists cookies and mobile ad IDs among data collected on interactions ([privacy](https://bitly.com/pages/privacy)). Free plan shows an ad interstitial ([support](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)) | Filtered (best-effort); AI agents shown separately ([support](https://support.bitly.com/hc/en-us/articles/360028512711-How-does-Bitly-handle-traffic-from-bots)) | US data centers ([support](https://support.bitly.com/hc/en-us/articles/4403756591757-Where-does-Bitly-store-its-data)) | Joint controllers with Bitly Europe GmbH. Honours GPC ([privacy](https://bitly.com/pages/privacy)). Worst posture of the four. |
| **Short.io** | **Yes, raw and shown to customers by default**; EU/UK/EEA/CH truncated to 2 octets; "Hide visitor IP" is Pro+ ([clickstream](https://docs.short.io/articles/statistics/statistics/click-stream-analysis-on-short.io)) | None; "does not set cookies"; points to GA for uniques ([doc](https://docs.short.io/articles/statistics/statistics/can-short.io-display-unique-clicks)) | None ([same](https://docs.short.io/articles/statistics/statistics/can-short.io-display-unique-clicks)) | Split human/bot ([doc](https://docs.short.io/articles/statistics/short.io-metrics/does-short.io-count-uniquehuman-clicks)) | EU data in Germany, else US ([storage policy](https://docs.short.io/articles/statistics/click-statistics-storage-policy-at-short.io)) | IPs included in webhooks ([doc](https://docs.short.io/articles/integrations-and-extensions/direct-integrations/how-to-add-webhook-integration)). 26-month aggregate and 1-year raw retention. |
| **Rebrandly** | "Immediately programmatically hashed", never visible ([privacy](https://www.rebrandly.com/privacy-policy)); method not stated | IP hash as identifier, exposed as `sessions` via export or API ([support](https://support.rebrandly.com/en/articles/469643-are-the-clicks-reported-in-the-dashboard-unique)) | Not addressed. Conversion SDK uses localStorage and no third-party cookies ([conversion overview](https://developers.rebrandly.com/docs/conversion-tracking-overview)) | Reported separately, still in totals ([support](https://support.rebrandly.com/en/articles/469645-how-does-rebrandly-track-clicks)) | Irish company; storage location not stated ([privacy](https://www.rebrandly.com/privacy-policy)) | Closest to "no raw IP". Clickstream payload has no IP ([clickstream](https://developers.rebrandly.com/docs/clickstream-webhooks)). |

**What this means for Ruka's posture.** These are my inferences from the table above, not vendor claims:
- **Gap 1: no-raw-IP for every visitor.** Nobody combines (1) never storing raw IPs for anyone, (2) a documented, rotating-salt unique-visitor method, (3) bots excluded from totals but still inspectable, and (4) no cookies on the redirect. Ruka's rules already require (1) and bot filtering. Documenting (2) and (4) publicly would be a differentiator.
- **Gap 2: AI-agent visits.** Only Bitly shows them as their own metric.
- **Gap 3: EU residency.** Only Short.io offers it.
- **Gap 4: redirect performance.** None of the four publish redirect-latency or "analytics never blocks redirect" guarantees on these pages. Dub does this in code via `waitUntil` ([record-click.ts](https://github.com/dubinc/dub/blob/main/apps/web/lib/tinybird/record-click.ts)), but doesn't market it.
