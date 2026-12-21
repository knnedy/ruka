# Ruka competitor research: features, gaps and v1 shortlist

**Checked:** 2026-12-21. **Status:** input for `/grill-with-docs`; nothing here is decided yet.
**Evidence:** every factual claim below comes from the four source files in
[`sources/`](sources/), which cite a URL for each claim. This file is the synthesis; follow
the links there to verify. Sections marked **Synthesis** are my judgement, not sourced fact.

| Source file | Covers |
|---|---|
| [short-link-saas.md](sources/short-link-saas.md) | Dub, Bitly, Short.io, Rebrandly from pricing pages, docs, privacy policies, Dub source code |
| [link-in-bio.md](sources/link-in-bio.md) | Linktree, Bio.link, Beacons, Stan, Carrd; where short links and bio pages overlap |
| [oss-privacy-safety.md](sources/oss-privacy-safety.md) | Kutt, Shlink, YOURLS, Sink, Chhoto, Dub self-host; issue-tracker demand; cookieless analytics; bot filtering; Vercel geo; URL safety |
| [user-voice-trends.md](sources/user-voice-trends.md) | ~200 Trustpilot reviews, 6 HN threads, Product Hunt, news; switching, trends, pricing expectations |

**Known evidence gaps:** Reddit, G2 and Capterra blocked automated access (items from them are
marked "search summary" in the sources). Bio.link's site returned 403 throughout. Linktree and
Bitly monthly prices come from third-party pages. A manual Reddit pass is worth doing later.

---

## 1. The opportunity in one paragraph

**Synthesis.** The market's loudest pain is not missing features: it is **broken trust**. QR codes
and links stop working when a plan lapses (QR Code Generator Pro: 1.3★ from 9,363 Trustpilot
reviews), free links get ad interstitials (Bitly), old links get hijacked when slugs are reused
(Bitly, Nov 2026, 381 points on HN), shared shortener domains get mail blocked by Gmail, and three
link services are shutting down right now (goo.gl, Firebase Dynamic Links on 2027-01-11, Hopp by
Wix). Meanwhile the incumbents gate basics (referrer and device breakdowns, password, expiry,
webhooks, branding removal) behind $30–$199/month tiers, and **every one of them except Rebrandly
stores raw visitor IPs**. No product combines short links and a proper bio page on one custom
domain with unified, cookieless, no-raw-IP analytics. Ruka's position: **the link platform you can
trust: links that never die, never get repointed, never show ads, and analytics that respect the
people clicking.**

---

## 2. Landscape at a glance

`✓` included · `$` paid tier only · `$$` top/enterprise tier · `–` not offered · `?` unverified

| Capability | Dub | Bitly | Short.io | Rebrandly | Linktree | Beacons |
|---|---|---|---|---|---|---|
| Free tier links | 25/mo | 5/mo + ads | 1,000 lifetime | 10 | n/a (bio) | n/a (bio) |
| Custom domain on free | ✓ (3) | – | ✓ (5) | ✓ (1) | – never | – ($10) |
| Ad interstitial on free | – | **✓** | – | – | – | – |
| Unlimited destination edits | ✓ | – metered (110/mo on $199) | ✓ | – metered | n/a | n/a |
| Password / expiry | $ ($30) | – / ? | $ | $ metered | $ lock | ✓ (2026) |
| Geo / device targeting | $ | $ | $ | $ | – | – |
| Deep links (open in app) | $ | $$ ($199) | $ ($48) | $$ ($149) | ✓ Smart Links | – |
| A/B rotation | $$ ($90) | – | ✓ all plans | API only | – | – |
| Custom OG preview | $ | – | $ | $ (+AI) | n/a | n/a |
| Choose redirect code | – (302) | – (301) | **✓ only one** | – (301) | n/a | n/a |
| Broken-link monitoring | – | – | – | $$ only one | – | – |
| Public "+" inspector | ✓ | – | – | workspace-wide | – | – |
| QR: styled, no watermark | Dub logo on free | limited | ✓ | watermark on free | ✓ profile QR | ? |
| Bio / link-in-bio page | **–** | Pages (2–20 cap) | Posts/Bundles | Link Gallery | ✓ core | ✓ core |
| Referrer/geo/device breakdown on free | partial (30d) | – | ✓ | 100 clicks/mo visible | – Pro only | thin |
| Analytics history on free | 30 days | none | lifetime caps | 30 days | 28 days | ? |
| CSV export | ✓ | – on free | ✓ | ✓ | $$ Premium | ✓ (2026) |
| Webhooks | $$ ($90) | ? | $ | $ (1) | – | – |
| REST API / MCP | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | ✓ / ✓ | – / $$ | – / – |
| Teams + roles | ✓ (viewer $90) | $$ multi-user | $ ($48) | ✓ (+approvals) | $$ admins | ? |
| Audit log | $$ | partial | ✓ all plans | ? | – | – |
| Conversion / revenue tracking | $$ (+Stripe) | Shopify | ? | SDK | – | – |
| Affiliate payouts | ✓ only one | – | – | – | – | – |
| EU data residency | – | – | **✓ only one** | ? | – | – |
| AI-agent traffic reported | – | **✓ only one** | – | – | – | – |
| Open source | ✓ AGPL | – | – | – | – | – |

Full detail, with a source per cell: [short-link-saas.md §Cross-product](sources/short-link-saas.md#cross-product-observations),
[link-in-bio.md §Cross-product](sources/link-in-bio.md#cross-product-observations).

### Pricing benchmarks (monthly, USD)

| Product | Free | Entry | Mid | Top |
|---|---|---|---|---|
| Dub | 25 links/mo, 1K events | Pro $30 | Business $90 | Advanced $300+ |
| Bitly | 5 links/mo + ads | Core $10 (annual only) | Growth $29 | Premium $199 |
| Short.io | 1,000 links, 5 domains | Hobby $5 | Pro $18 / Team $48 | $148 |
| Rebrandly | 10 links, 1 domain | Essentials ~$11 | Professional $32 | Growth $149 |
| Linktree | free (no selling) | Starter $9 | Pro $17 | Premium $35 |
| Beacons | free, 9% sales fee | Creator $10 | Creator Plus $30 | $100 |

Users describe **$8–10/month with a custom domain** as fair; $30/month to remove branding and
~€100/year for one dynamic QR code are resented; annual-only billing draws complaints
([user-voice-trends.md §Pricing](sources/user-voice-trends.md#pricing-expectations)).

### Privacy posture

| | Raw IP stored | Unique visitors | Cookies on redirect | Bots |
|---|---|---|---|---|
| Dub | **Yes, non-EU visitors** (verified in source) | unsalted SHA-256(IP+UA), 1/hour | none | dropped, invisible |
| Bitly | collected; **full IP shared with Google Ad Manager** | undocumented | cookies + ad IDs listed | filtered; AI agents separate |
| Short.io | **Yes, shown to customers by default**; EU truncated; hiding is $18 | none (points to GA) | none | split human/bot |
| Rebrandly | hashed immediately, never shown | IP hash | not addressed | reported, still in totals |
| Linktree | IP, device IDs, city (privacy notice) | ? | ad pixels | not documented |
| Beacons | IP, advertising IDs, GA | ? | GA, ignores DNT | counts creator's own clicks |
| Shlink (OSS) | last IPv4 octet zeroed | – | – | `potentialBot` flag |
| Kutt (OSS) | none; hourly aggregates only | – | – | isbot |

Sources: [short-link-saas.md §(d)](sources/short-link-saas.md#d-privacy-posture-comparison),
[link-in-bio.md §Privacy](sources/link-in-bio.md#privacy-posture), [oss-privacy-safety.md](sources/oss-privacy-safety.md#open-source-shorteners).

---

## 3. What competitors do well (worth matching or borrowing)

| From | Feature | Why it matters for Ruka |
|---|---|---|
| Dub | `+` suffix inspector showing destination, OG preview and a report button | Cheap trust feature; answers "where does this link take me?" |
| Dub | Malicious-link check: domain allow/block list, then classifier; blocks nested shorteners, punycode, raw-IP hosts | Free tiers attract phishers (Cofense names t.ly, TinyURL, Rebrand.ly, qrco.de) |
| Dub | Clicks recorded with `waitUntil`, never blocking the redirect | Same as our CLAUDE.md rule; use `after()` |
| Dub | Migrators (Bitly, Rebrandly, Short.io) | Import is table stakes for switching |
| Short.io | A/B rotation on every plan; choose 301/302/307/308; audit log on all plans; click-limit expiry | Proof that "pro" features can be given away |
| Short.io | Human vs bot split, fake-crawler verification | Users explicitly want honest click counts |
| Rebrandly | IPs hashed immediately; link approval (Reviewer role); time/language routing | Closest privacy posture; approval flow for teams later |
| Bitly | Links, QR codes and Pages on one platform with shared analytics; AI-agent traffic card | Validates the unified model; AI referrers are a cheap metric |
| Bitly | Warn vs Block interstitials for flagged links, with appeal form | Right shape for abuse handling (only for flagged links, never ads) |
| Linktree | Scheduling, sensitive-content gate, redirect mode, Smart Links, MCP server | Bio-page table stakes plus open-in-app |
| Beacons | Archive keeps click history; move links without losing stats; countdown block; per-card tracked share links | Lifecycle and attribution ideas for bio pages |
| Plausible | `hash(daily_salt + domain + ip + ua)`, salt deleted daily; layered bot filtering | The proven cookieless method; copy it, salted per workspace |
| Shlink | Store bot hits flagged (`potentialBot`), excluded by default, toggleable | Lets users audit filtering instead of trusting a black box |
| Kutt | Hourly aggregates only, no per-visit rows | The extreme privacy end of the design space |

---

## 4. Where everyone fails: the gaps

Ranked by strength of evidence × fit with Ruka. Each gap links to where the evidence lives.

1. **Links and QR codes held hostage.** The single biggest complaint (~25+ mentions; QRCG 1.3★/9,363; Bitly, Beacons, Linktree "hostage"). Nobody guarantees redirects survive a downgrade, and nobody labels static vs dynamic QR honestly. [user-voice §Most-wanted #1](sources/user-voice-trends.md#most-wanted-missing-features)
2. **Slug reuse enables hijacks.** Bitly's Nov 2026 incident came from re-registering freed back-halves. No vendor advertises "a deleted slug is never reissued". [user-voice §Trust](sources/user-voice-trends.md#trust-abuse-and-deliverability)
3. **Raw IP storage is the norm.** Dub (non-EU), Short.io (shown to customers), Bitly (shared with Google ads), YOURLS, Sink all keep raw IPs; Linktree markets "cookieless" while its policy collects IPs. Nobody combines no raw IP for anyone + documented rotating-salt uniques + inspectable bot filtering + no cookies + published retention. [short-link §(d)](sources/short-link-saas.md#d-privacy-posture-comparison)
4. **Inflated, untrustworthy click counts.** Email security scanners (Microsoft Safe Links pre-scans before delivery), SMS prefetchers and preview bots inflate stats; Beacons counts creators' own test clicks; Dub drops bots invisibly. [oss §Bot filtering](sources/oss-privacy-safety.md#bot-and-preview-crawler-filtering)
5. **Basics gated behind expensive tiers.** Referrer/device breakdowns (Linktree Pro, Bitly $199), password/expiry/targeting (Dub $30), webhooks (Dub $90), deep links (Bitly $199), branding removal ($30–35), analytics export (Linktree Premium), destination edits (Bitly, Rebrandly metered). [short-link §(c)](sources/short-link-saas.md#c-gated-behind-pricey-tiers-what-a-challenger-could-give-away), [link-in-bio §Pricey gates](sources/link-in-bio.md#pricey-gates-a-challenger-could-give-away)
6. **Short links and bio pages live apart.** Dub has no bio; Linktree's shortener has no custom domain; Bitly Pages is capped at 2–20 and basic; Rebrandly/Short.io pages are add-ons. [link-in-bio §Overlap](sources/link-in-bio.md#how-short-links-and-bio-pages-overlap)
7. **Billing and support hostility.** ~40 mentions: annual-only plans, no renewal reminder, no receipts, AI-only support, suspensions without warning. Nearly half of negative reviews. [user-voice §Most-wanted #3, #6](sources/user-voice-trends.md#most-wanted-missing-features)
8. **Shared domains hurt deliverability.** Gmail blocks mail with bit.ly links; Meta blocks shortener domains. The fix is a free branded domain whose reputation the user owns. [user-voice §Trust](sources/user-voice-trends.md#trust-abuse-and-deliverability)
9. **Dead destinations go unnoticed.** Only Rebrandly monitors broken links, and only on Enterprise; Shlink users ask for it. [oss §Unmet demand #9](sources/oss-privacy-safety.md#ranked-themes)
10. **QR codes are second-class in OSS.** Shlink removed server-side QR in v5; SVG/branded QR requests recur across Kutt, Dub, LinkStack. [oss §Unmet demand #7](sources/oss-privacy-safety.md#ranked-themes)
11. **Weak transparency for recipients.** "You hide URLs that I can click on and have no idea where I end up" (HN). Only Dub has a `+` inspector. [user-voice §Most-wanted #10](sources/user-voice-trends.md#most-wanted-missing-features)
12. **Open-in-app is expensive.** Deep links cost $48–199/month elsewhere, yet it is mostly hosting AASA/assetlinks plus UA routing; Firebase Dynamic Links shuts down 2027-01-11. [short-link §(c)](sources/short-link-saas.md#c-gated-behind-pricey-tiers-what-a-challenger-could-give-away)

### Trends to design for (not chase)

- **Platforms push links into posts, DMs, email and QR**, eroding the single bio link (Instagram in-post Amazon links get ~2× bio-link clicks; Facebook testing 2 link posts/month). Measuring every surface in one place matters more than the bio page alone.
- **AI is vendor-led:** every incumbent shipped chat or an MCP server; **no user review asked for AI.** The cheap, useful parts are an API/MCP for agents and an "AI assistant" referrer category.
- **Attribution and payouts:** Dub moved into conversions and affiliate payouts ($10M paid in 6 months), but payout problems now fill its 1-star reviews. Conversion tracking is valuable; moving money is risky.
- **Regulation:** EU drafts lean toward exempting **aggregated, anonymised audience measurement** from consent; CNIL's exemption already requires anonymous stats, no cross-site identifier, ≤25 months retention. Cookieless, aggregate-only design is the one most likely to stay banner-free. (Analysis, not legal advice.)
- **Abuse keeps rising** (APWG: 971K phishing attacks in Q1 2026, +13.8%): any free tier must budget for abuse prevention from day one.

---

## 5. Positioning and the link-in-bio decision

**Synthesis.**

**Position:** *Ruka is the trustworthy link platform: short links, QR codes and a bio page on your
own domain, with analytics that never store who clicked.* Lead with permanence and honesty
(the mass-market pain); use privacy as the reason to believe and as the wedge with developers and
EU buyers (who notice it; mainstream creators mostly don't).

**Link-in-bio: keep it, but reframe it.** Recommendation: keep profile pages, rebuilt as one
*surface* of the same link system rather than a separate Linktree clone:
- Every bio-page link is a Ruka short link, so its clicks land in the same analytics as links
  shared in posts, email and QR codes (gap 6; the platform trend above).
- Bio pages are table stakes to compete with Bitly Pages, Rebrandly and Short.io, and the current
  codebase already has the profile foundation.
- **Do not** build commerce, email capture or AI page builders in v1: that is Stan/Beacons'
  game, high cost, and the evidence says payouts generate the worst reviews.

**Alternative to weigh in grilling:** drop bio pages entirely and be a pure short-link + QR tool
(simpler, matches Dub). Cost: loses the unified-surface differentiator and the existing work.

---

## 6. Ranked feature shortlist

Scores are **Synthesis**: Value (user pain, evidence strength) · Cost (build effort on our stack:
Next.js 16, Vercel, Postgres) · Fit (with "trust + privacy"). H/M/L.

### v1: the trust core (ship together)

| # | Feature | Value | Cost | Fit | Answers gap |
|---|---|---|---|---|---|
| 1 | **Permanence guarantee:** redirects keep working after downgrade or cancellation; only editing/analytics are paywalled. Published link-permanence policy | H | L | H | 1 |
| 2 | **Slug tombstones:** deleted slugs reserved forever, never reissued; reserved-word list; case-insensitive | H | L | H | 2 |
| 3 | **No interstitials, ever** on any tier; direct redirect via `after()`-recorded clicks | H | L | H | 7 |
| 4 | **Privacy-first analytics:** no raw IP ever; daily-rotated HMAC visitor key salted per workspace; coarse geo from Vercel headers (country/region/city, no lat/long/postal); no cookies on redirect; published retention (≤25 months) | H | M | H | 3 |
| 5 | **Honest click counts:** layered bot filtering (HEAD, isbot + preview tokens, ASN lists); bots stored flagged and excluded by default, toggleable; "AI assistant" referrer category | H | M | H | 4 |
| 6 | **Free analytics breakdowns:** referrer, country, region, device, browser, OS, UTM, time series; free CSV export | H | M | H | 5 |
| 7 | **Abuse safety:** URL validation (scheme allow-list, block nested shorteners, raw-IP, punycode homographs, self-links); Google Web Risk at create/edit (free to 100K/mo); rate limits; report form; Warn/Block interstitial only for flagged links | H | M | H | 8, 11 |
| 8 | **`+` inspector page:** public destination preview with OG card and report button | M | L | H | 11 |
| 9 | **Link essentials, unmetered:** custom slug, unlimited destination edits, expiry with an expired page, password gate (described honestly as a gate), tags, UTM builder, custom OG preview, 301/302 choice | H | M | M | 5 |
| 10 | **QR codes done right:** honest static (untracked, works forever) vs dynamic labels; colours + logo; SVG and PNG; never watermarked | H | L | H | 1, 10 |
| 11 | **One custom domain free** (Vercel Domains API + verification), root and 404 redirect settings | H | M | H | 8 |
| 12 | **Bio page as a link surface:** rebuilt on the design system; bio links are short links with shared analytics; scheduling, sensitive-content gate, profile QR; no branding tax | M | M | M | 6 |
| 13 | **Import and export:** Bitly CSV and generic CSV import; full export of links and analytics | M | L | H | 1, churn |
| 14 | **Billing hygiene by design:** monthly option on every tier, renewal reminders, self-serve cancel, receipts, warning before any limit | H | L | M | 7 |

### v1.1: depth and developers

| # | Feature | Value | Cost | Fit |
|---|---|---|---|---|
| 15 | REST API with API keys, then **MCP server** for AI agents | M | M | M |
| 16 | Webhooks (link clicked, link created) on the cheap tier | M | M | M |
| 17 | Workspaces and teams: roles (owner/editor/viewer), invite flow; audit log on all plans | M | M | M |
| 18 | **Link health monitoring:** periodic destination checks, alert on 4xx/5xx/expired TLS | M | M | H |
| 19 | Geo and device targeting; A/B rotation (up to 5 destinations) | M | M | L |
| 20 | Scheduled destination changes; click-limit expiry | M | L | L |
| 21 | Weekly plain-language summary email | M | L | M |
| 22 | Public stats page (opt-in per link) | L | L | M |

### Later: only with evidence of demand

| Feature | Why later |
|---|---|
| Deep links / open-in-app (AASA, assetlinks, in-app-browser escape) | Real demand (Firebase shutdown) but bigger build; Jan 2027 window is too close to hit |
| Conversion and revenue tracking (events, Stripe) | High value for marketers; needs a client SDK and consent story |
| More importers (Rebrandly, Short.io, Linktree) | After the first two prove the pipeline |
| EU data residency | Only Short.io offers it; depends on hosting choice |
| SSO / SAML | Enterprise; no early demand |
| Bio-page commerce, email capture | Crowded (Stan, Beacons), payouts generate the worst reviews |
| Affiliate payouts | Avoid: money movement is Dub's top complaint source |
| AI page builder / chat assistant | No user asked; incumbents ship it anyway |

---

## 7. Decisions needed in grilling

These block Stage 3 (schema) or shape v1 scope. Bring them to `/grill-with-docs`.

1. **Bio pages:** keep and reframe as a link surface (recommended), or drop?
2. **Tenancy model from day one:** personal accounts only, or workspaces (teams later) built into the schema now? Retrofitting tenancy is expensive.
3. **Slug namespace:** slugs unique per domain (needed for custom domains) or global? Case-insensitive?
4. **Analytics storage shape:** per-click events plus daily rollups (flexible), or aggregates only like Kutt (most private)? Retention period?
5. **Click loss tolerance:** `after()` does not retry failed writes. Accept rare loss, or add a queue?
6. **Safety check failure mode:** if Web Risk is down at link creation, fail open (allow) or closed (block)?
7. **Free tier shape:** link/click limits, custom domains included (1?), analytics history length.
8. **Pricing:** one paid tier around $8–10/month monthly, or more?
9. **Static QR:** truly static (encodes destination, untracked) offered free and unlimited?
10. **Product domain:** `ruka.link` is a placeholder in UI copy. Real short domain?
11. **Database driver:** postgres-js (current), Neon serverless, or node-postgres on Vercel? (Deferred from Stage 1.)
