# OSS shorteners, privacy-first analytics, bot filtering, edge geo, URL safety

Research date: 2026-12-21. Repo metadata (stars, releases) pulled via `gh` on that date. Where a repo has been renamed, the canonical name GitHub returned is used (`shlinkio/shlink` → `getshlink/shlink`, `ccbikai/Sink` → `miantiao-me/Sink`, `dubinc/dub` → `dubinc/dub.link`). Old URLs redirect.

---

## Open-source shorteners

### Snapshot

| Project | Stars | Stack | Latest release | Licence | Deploy model |
|---|---|---|---|---|---|
| [YOURLS](https://github.com/YOURLS/YOURLS) | 12,327 | PHP + MySQL | 1.10.6 (2026-08-30) | MIT | Classic LAMP |
| [Kutt](https://github.com/thedevs-network/kutt) | 11,250 | Node/Express + htmx, Knex (SQLite/Postgres/MySQL), optional Redis | v3.2.7 (2026-12-21) | MIT | Docker / Node |
| [Dub](https://github.com/dubinc/dub.link) | 25,336 | Next.js, Prisma, PlanetScale MySQL, Upstash, Tinybird | no GitHub releases | AGPLv3 + proprietary `(ee)` dirs | Vercel-only self-host |
| [Sink](https://github.com/miantiao-me/Sink) | 7,349 | Nitro v3 on Cloudflare Workers, TanStack Start, D1 + KV, Drizzle, Analytics Engine | v0.4.0 (2026-12-21) | AGPL-3.0 | Cloudflare serverless (sibling "Slite" for Node/Docker) |
| [Shlink](https://github.com/getshlink/shlink) | 5,490 | PHP 8.5/8.6, Mezzio, Doctrine, RoadRunner/FrankenPHP | v5.2.1 (2026-12-19) | MIT | Docker / dist zip; headless API + separate web client |
| [Chhoto URL](https://github.com/SinTan1729/chhoto-url) | 1,042 | Rust, SQLite | 7.11.16 (2026-12-18) | MIT | <6 MB Docker image |
| [LinkStack](https://github.com/LinkStackOrg/LinkStack) (link-in-bio) | 3,994 | PHP/Laravel | v4.8.8 (2026-10-22) | — | Self-host |
| [Slash](https://github.com/yourselfhosted/slash) (go-links) | 3,194 | Go/TS | v0.5.3 (2024-02-06), stale | — | Self-host |

Sources: `gh repo view` / `gh release list` on each repo, 2026-12-21. Licences from READMEs ([Sink](https://github.com/miantiao-me/Sink), [Chhoto](https://github.com/SinTan1729/chhoto-url), [YOURLS](https://yourls.org/), [Dub LICENSE.md](https://github.com/dubinc/dub.link/blob/main/LICENSE.md)).

---

### Kutt

- **Positioning/stack:** v3 (Jan 2025) was a rewrite that "Removed React and Next.js", "Removed TypeScript", "Removed build steps", "Removed anything Google", made Postgres and Redis optional, and defaulted to SQLite ([v3.0.0 release notes](https://github.com/thedevs-network/kutt/releases/tag/v3.0.0)).
- **Features:** custom domains; custom slugs, password, description and expiry per link; private stats; admin page; themes via a `/custom` folder; RESTful API; OIDC login; can turn off registration and anonymous links ([README](https://github.com/thedevs-network/kutt)). Expired links are hard-deleted by a 30-second `setInterval` ([server/cron.js](https://github.com/thedevs-network/kutt/blob/main/server/cron.js)).
- **Custom domain HTTPS:** "It's on you to generate SSL certificates for those domains manually" (`CUSTOM_DOMAIN_USE_HTTPS`, [README](https://github.com/thedevs-network/kutt)).
- **QR:** generated in the browser with a bundled `qrcode.min.js` ([static/libs](https://github.com/thedevs-network/kutt/tree/main/static/libs)). SVG download is an open request ([#869](https://github.com/thedevs-network/kutt/issues/869)).
- **Analytics depth (shallow by design):** each visit increments hourly **aggregate buckets** per link: total, browser counters (`br_chrome`, `br_edge`, `br_firefox`, `br_ie`, `br_opera`, `br_safari`, `br_other`), OS counters, and JSON maps of country and referrer host ([visit.model.js](https://github.com/thedevs-network/kutt/blob/main/server/models/visit.model.js), [visit.queries.js](https://github.com/thedevs-network/kutt/blob/main/server/queries/visit.queries.js)). There are **no per-visit rows**.
- **Geo:** uses the `cf-ipcountry` header if present, otherwise local `geoip-lite` on `req.ip`. Only the 2-letter country is kept ([queues/visit.js](https://github.com/thedevs-network/kutt/blob/main/server/queues/visit.js)).
- **IP handling:** the IP goes onto the Bull queue job, is used for the geo lookup, and is **not written** to the visits table ([queues/visit.js](https://github.com/thedevs-network/kutt/blob/main/server/queues/visit.js)). An `ips` table holding a unique `ip` column exists ([ip.model.js](https://github.com/thedevs-network/kutt/blob/main/server/models/ip.model.js)). It appears to back anonymous-link cooldowns (unverified).
- **Bot detection:** `isbot(req.headers["user-agent"])`. Bot visits are not queued ([links.handler.js L531-537](https://github.com/thedevs-network/kutt/blob/main/server/handlers/links.handler.js)). `isbot` 5.1.19 is pinned ([package.json](https://github.com/thedevs-network/kutt/blob/main/package.json)).
- **Abuse:** admins can ban links, users, domains and hosts. Creating a link to a banned host fails with "URL is containing malware/scam." ([validators.handler.js](https://github.com/thedevs-network/kutt/blob/main/server/handlers/validators.handler.js)). There is **no automated feed** (Safe Browsing was removed with "anything Google"). Users can report links by email via `REPORT_EMAIL` ([README](https://github.com/thedevs-network/kutt)).
- **Not present:** webhooks/real-time, tags, max visits, device/geo routing, UTM builder, link-in-bio.
- **Cautionary tale:** Kutt lost `kutt.it` when the Italian registry deactivated it "due to the lack of identification documents". It is now owned by someone else and "could be a phishing site" ([README warning](https://github.com/thedevs-network/kutt), [#987](https://github.com/thedevs-network/kutt/issues/987)).

### Shlink

- **Model:** a headless PHP API plus CLI. The UI is a separate [web client](https://github.com/getshlink/shlink-web-client), hosted at app.getshlink.org or self-hosted ([README](https://github.com/getshlink/shlink)). It supports MySQL, MariaDB, PostgreSQL, MSSQL and SQLite ([README](https://github.com/getshlink/shlink)). Release cadence is very active: 5.2.0 on 2026-12-12 and 5.2.1 on 2026-12-19 ([releases](https://github.com/getshlink/shlink/releases)).
- **Link features:** multiple domains, tags, `maxVisits` and `validUntil` expiry (with a `short-url:delete-expired` command), titles auto-resolved from `<title>`, query-param forwarding, extra-path forwarding, multi-segment slugs, loose (case-insensitive) mode, and a `/track` 1×1 pixel for email opens ([Some features](https://getshlink.org/documentation/some-features/)). It also has robots.txt control per short URL (`crawlable`), `ROBOTS_ALLOW_ALL_SHORT_URLS` and `ROBOTS_USER_AGENTS` ([env vars](https://getshlink.org/documentation/environment-variables/)). The redirect status code is configurable: 301/302/307/308, default 302 ([env vars](https://getshlink.org/documentation/environment-variables/)).
- **Dynamic rule-based redirects (since 4.0):**
  - Conditions: language, query param (any-value and valueless since 4.5), device (Android/iOS; Mobile/Windows/Linux/macOS/ChromeOS since 4.5; Desktop), IP address (4.2), geolocation country code and city name (4.3) ([dynamic redirects](https://getshlink.org/documentation/advanced/dynamic-rule-based-redirects-system/)).
  - `before-date` and `after-date` conditions were added in 5.0 ([v5.0.0 notes](https://github.com/getshlink/shlink/releases/tag/v5.0.0)).
  - All conditions within a rule are ANDed. Rules are evaluated in priority order ([dynamic redirects](https://getshlink.org/documentation/advanced/dynamic-rule-based-redirects-system/)).
- **Orphan visits:** tracks `base_url`, `invalid_short_url` and `regular_404` hits ([Tracking visits](https://getshlink.org/documentation/tracking-visits/)).
- **QR codes removed in v5.0:** "Remove support to generate QR codes. This functionality is now handled by Shlink Web Client and Shlink Dashboard" ([v5.0.0 notes](https://github.com/getshlink/shlink/releases/tag/v5.0.0), [#2514](https://github.com/getshlink/shlink/issues/2514)). The maintainer's rationale: someone could create "a canonical URL from your own brand's domain, which resolves a QR code using your competition's brand colors" ([#2408](https://github.com/getshlink/shlink/issues/2408)).
- **Password-protected links rejected on principle:** "That would create a false feeling of protection which is not really there… Anyone who has been redirected once, will know the long URL." Duplicates keep arriving ([#1395](https://github.com/getshlink/shlink/issues/1395), [#1767](https://github.com/getshlink/shlink/issues/1767), [#2384](https://github.com/getshlink/shlink/issues/2384)).
- **Real-time / events:** Mercure, RabbitMQ, Redis pub/sub, with topics selectable through `REAL_TIME_UPDATES_TOPICS` ([env vars](https://getshlink.org/documentation/environment-variables/)). Visits can also be forwarded to Matomo (`MATOMO_ENABLED`). **Webhooks were deprecated** because "every new event is a potential breaking change for consumers" ([#1340](https://github.com/getshlink/shlink/issues/1340)).
- **Geo:** `GEOLOCATION_STRATEGIES` (5.2.0) accepts an ordered list of `geolite2` and `cloudflare`. Shlink tries each "until one is capable of geolocating the visitor" ([Geolocating visitors](https://getshlink.org/documentation/geolocating-visitors/), [GeolocationStrategy.php](https://github.com/shlinkio/shlink-ip-geolocation/blob/main/src/Resolver/GeolocationStrategy.php)).
  - GeoLite2 needs a free MaxMind licence key (`GEOLITE_LICENSE_KEY`), and Shlink downloads the DB regularly ([Geolocating visitors](https://getshlink.org/documentation/geolocating-visitors/)).
  - The Cloudflare resolver reads `cf-ipcountry`, `cf-region`, `cf-ipcity`, `cf-iplatitude`, `cf-iplongitude` and `cf-timezone`. It treats `XX` (unknown) and `T1` (Tor) as empty ([CloudflareLocationResolver.php](https://github.com/shlinkio/shlink-ip-geolocation/blob/main/src/Resolver/CloudflareLocationResolver.php)).
  - An IP2Location LITE strategy is requested ([#2731](https://github.com/getshlink/shlink/issues/2731)).
- **Bot detection:** `jaybizzle/crawler-detect` on the UA ([composer.json](https://github.com/getshlink/shlink/blob/develop/composer.json), [functions.php `isCrawler`](https://github.com/getshlink/shlink/blob/develop/module/Core/functions/functions.php)). Bot visits are **stored with a `potentialBot` flag**, not dropped, and the API can exclude them. The docs say: "there's never a 100% accuracy here, hence the **potential**" ([Some features](https://getshlink.org/documentation/some-features/)).
- **IP / GDPR options (precise):**
  - `ANONYMIZE_REMOTE_ADDR`: default `true`. "Tells if IP addresses from visitors should be obfuscated before storing them in the database." The docs say setting it to `false` breaks GDPR compliance ([env vars](https://getshlink.org/documentation/environment-variables/)).
  - **What anonymize actually does:** `IpAddress::getAnonymizedCopy()` keeps the first three IPv4 octets and **sets the last octet to `0`** (`1.2.3.4` → `1.2.3.0`) ([shlink-common IpAddress.php](https://github.com/shlinkio/shlink-common/blob/main/src/Util/IpAddress.php)). **IPv6 addresses fail the IPv4 parse, and `null` is stored** ([Visit.php `processAddress`](https://github.com/getshlink/shlink/blob/develop/module/Core/src/Visit/Entity/Visit.php)). The localhost address is not anonymized (same file).
  - Geolocation runs in middleware on the live request, before the visit entity anonymizes the address ([GeolocationMiddleware.php](https://github.com/getshlink/shlink/blob/develop/module/Core/src/Geolocation/Middleware/GeolocationMiddleware.php)). This is inferred from code order.
  - `DISABLE_TRACKING`: all visits off. `DISABLE_IP_TRACKING`: no IP and therefore no location. `DISABLE_REFERRER_TRACKING` and `DISABLE_UA_TRACKING` turn off those fields. `DISABLE_TRACK_PARAM` names a query param that skips tracking. `DISABLE_TRACKING_FROM` takes a comma-separated list of IP patterns. `TRACK_ORPHAN_VISITS` toggles orphan tracking. `TRUSTED_PROXIES` sets the proxy count or list ([env vars](https://getshlink.org/documentation/environment-variables/)). Since 5.0, Shlink "no longer tries to detect trusted proxies automatically… as this is a potential security issue" ([v5.0.0 notes](https://github.com/getshlink/shlink/releases/tag/v5.0.0)).
  - The docs claim: "Shlink will make sure you fulfil most data protection regulations, by storing only an anonymized version of the visitor's IP address" ([Tracking visits](https://getshlink.org/documentation/tracking-visits/)). The docs have no dedicated GDPR page.
- **Ruka takeaway:** the /24 truncation is weak. A /24 plus full UA and timestamp is plausibly still personal data. Ruka can do better by storing no IP at all (see Edge geolocation below).

### YOURLS

- **Positioning:** "The de facto standard self-hosted URL shortener". It advertises "historical click reports, referrers tracking and visitors geo-location", bookmarklets, a developer API and a plugin architecture ([yourls.org](https://yourls.org/)). The site makes no GDPR, bot or QR claims ([yourls.org](https://yourls.org/)).
- **IP handling: stores raw IPs.** `yourls_log_redirect()` inserts `click_time, shorturl, referrer, user_agent, ip_address, country_code` for every click ([includes/functions.php L577-604](https://github.com/YOURLS/YOURLS/blob/master/includes/functions.php)).
- **Geo:** uses `HTTP_CF_IPCOUNTRY` if present, otherwise a bundled `GeoLite2-Country.mmdb` in `includes/geo/` ([functions-geo.php](https://github.com/YOURLS/YOURLS/blob/master/includes/functions-geo.php), [includes/geo](https://github.com/YOURLS/YOURLS/tree/master/includes/geo)).
- **Bots:** core has no filtering; it relies on plugins. In 2026 users found stats had silently stopped, and the cause was the abandoned "Don't Log Crawlers" plugin ([discussion #4209](https://github.com/orgs/YOURLS/discussions/4209)).
- **Charts:** core still uses off-site Google charts and favicons. A replacement issue has been open since 2014 ([#1625](https://github.com/YOURLS/YOURLS/issues/1625)).
- **Single-user:** user management is a "future feature" open since 2013 ([#1255](https://github.com/YOURLS/YOURLS/issues/1255)).

### Dub (self-hosting angle only)

- **Licence:** AGPLv3, except files under `apps/web/app/(ee)` and the dashboard `(ee)` paths, which are under a separate EE licence ([LICENSE.md](https://github.com/dubinc/dub.link/blob/main/LICENSE.md)). Self-hosters must "provide source access (including modifications)" ([self-host guide](https://dub.co/docs/self-hosting/guide)).
- **Required services:**
  - GitHub OAuth app, Tinybird (click events), Upstash Redis ("cache link metadata and serve link redirects"), Upstash QStash, PlanetScale/MySQL, Vercel (hosting + Edge Middleware), and R2/S3 ([self-host guide](https://dub.co/docs/self-hosting/guide)).
  - Resend and Unsplash are optional.
  - "Docker is currently not supported" (same source).
- **Unmet demand:** "Is that any way to self host using docker?" has 77 👍 (103 total reactions) and is still open after 3+ years ([#25](https://github.com/dubinc/dub.link/issues/25)). "Creating Dockerfile" has 22 👍 / 27 total ([#378](https://github.com/dubinc/dub.link/issues/378)). A parity question about K8s self-hosting has had no maintainer reply ([#2870](https://github.com/dubinc/dub.link/issues/2870)). "Eliminate dependency on external services" has 7 👍 and is closed ([#598](https://github.com/dubinc/dub.link/issues/598)).
- **Bot detection (code), which is worth copying:**
  - `detectBot()` flags any `?bot=` param and **any `HEAD` request** ("real users will always use GET requests").
  - It then applies Next's `userAgent().isBot`, a long UA regex list, referrer bots (e.g. `urlsand.com`), exact bot IPs, and CIDR ranges for Meta (AS32934), TikTok/Bytedance (AS138699) and Palo Alto Expanse.
  - It has a false-positive fix for Instagram's Pixel webview UA `Google/google` ([detect-bot.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/detect-bot.ts), [bots-list.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/bots-list.ts)).
  - The UA list includes facebookexternalhit, meta-external*, `thirdLandingPageFeInfra` (TikTok preloader), WhatsApp, Slackbot, SkypeUriPreview, BingPreview, iframely (Notion/Linear), Embedly, HeadlessChrome, uptime monitors and AI agents ([bots-list.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/bots-list.ts)).
- **Click dedupe and IP:**
  - `identity_hash = SHA-256(ip + "-" + ua)`, with **no salt** ([get-identity-hash.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/get-identity-hash.ts)). Clicks are deduped to 1 per domain+key+identity per hour ([record-click.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/tinybird/record-click.ts)).
  - **The raw IP is stored unless the visitor's country is in the EU** ([record-click.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/tinybird/record-click.ts)). An unsalted IPv4+UA hash can be brute-forced, so it is pseudonymous, not anonymous. That is my analysis, not a Dub statement.
  - Geo comes from Vercel `geolocation()` plus the `x-vercel-ip-continent` and `x-vercel-ip-country-region` headers. Dub's code comment warns that "geolocation().region is Vercel's edge region – NOT the actual region" ([record-click.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/tinybird/record-click.ts)).
  - A `dub-no-track` header or param skips tracking. QR scans are detected by `?qr=1` ([detect-qr.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/detect-qr.ts)).
- **Malicious-link check:** see [Destination URL safety](#destination-url-safety).

### Sink

- **Features:** custom slugs (optionally case-sensitive), AI slug/OG generation via Workers AI, expiry, passwords (PBKDF2), unsafe-link warning interstitials, device and country routing, custom OG/social previews, iframe cloaking, reverse-proxy mode, QR, JSON import/export, CSV analytics export, 11 locales ([README](https://github.com/miantiao-me/Sink), [links docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/features/links.mdx)).
  - Device rules (iOS/Android) take priority over country rules ([links docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/features/links.mdx)).
  - Sink targets "individuals and small teams". It upsells multi-user to the hosted S.EE ([README](https://github.com/miantiao-me/Sink)).
  - Auth is a single `SINK_SITE_TOKEN` or Cloudflare Access ([configuration](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/configuration/index.mdx)).
- **Analytics:**
  - Stored in Cloudflare Workers Analytics Engine. Filters cover link, domain, time, country, browser, OS, device, referrer and UTM. Views include a 7×24 heatmap and a globe ([analytics docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/features/analytics.mdx)).
  - "High-traffic numbers may be approximate because Cloudflare Analytics Engine samples traffic" (same).
  - The "realtime" view polls every ~10 s and replays events; there is no WebSocket (same).
- **IP handling:** `collectAccessLog()` takes `cf-connecting-ip` / `x-real-ip` / XFF and writes `ip` together with the full `ua` into the access log ([access-log.ts](https://github.com/miantiao-me/Sink/blob/master/server/utils/access-log.ts)). Click **webhooks** "never" include IPs, coordinates, full UA, query strings, passwords or destination URLs ([webhooks docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/configuration/webhooks.mdx)).
- **Webhooks:** Standard-Webhooks-style headers (`webhook-id`, `webhook-timestamp`, `webhook-signature: v1,<base64>` HMAC-SHA256). Delivery is best-effort async with "Failed deliveries are not retried" ([webhooks docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/configuration/webhooks.mdx)).
- **Bots:** flagged by Cloudflare `botManagement.verifiedBot` or by ua-parser-js type `crawler`/`fetcher`. Bot hits are dropped only if `SINK_DISABLE_BOT_ACCESS_LOG=true` (default `false`) ([access-log.ts](https://github.com/miantiao-me/Sink/blob/master/server/utils/access-log.ts), [configuration](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/configuration/index.mdx)). An open issue shows the gap: Android SMS apps prefetch every link, and these preview fetchers "are not Cloudflare verified bots, and ua-parser-js does not classify them" ([#393](https://github.com/miantiao-me/Sink/issues/393)).
- **Safe browsing via DNS:** see [Destination URL safety](#destination-url-safety).

### Chhoto URL

- Minimalist Rust app: "<6 MB" scratch image, "<15 MB of RAM". The author calls it "complete, not dead" ([README](https://github.com/SinTan1729/chhoto-url)).
- **Features:** random or custom slugs, auto-expiry, editable and disable-able links, notes and filtering, QR, OIDC, API key (hashed password/key supported) ([README](https://github.com/SinTan1729/chhoto-url)).
- **Privacy:** "Counts number of hits for each short link in a privacy respecting way i.e. only the hit is recorded, and nothing else" ([README](https://github.com/SinTan1729/chhoto-url)).
- Open FRs: REST API v2 ([#169](https://github.com/SinTan1729/chhoto-url/issues/169)) and granular API keys ([#168](https://github.com/SinTan1729/chhoto-url/issues/168)).

### Others noted

- **LinkStack** (self-hosted link-in-bio). Top open requests: Keycloak SSO 12 👍 ([#918](https://github.com/LinkStackOrg/LinkStack/issues/918)), QR code button 5 👍 ([#922](https://github.com/LinkStackOrg/LinkStack/issues/922)), link visibility ([#930](https://github.com/LinkStackOrg/LinkStack/issues/930)), LDAP ([#943](https://github.com/LinkStackOrg/LinkStack/issues/943)).
- **LittleLink** (3,169★, static HTML Linktree alternative, [repo](https://github.com/sethcottle/littlelink)) and **littlelink-server** (1,162★, [repo](https://github.com/timothystewart6/littlelink-server)).
- **Slash** (go-links). Top request: "Option to not have the /s/ in the url", 16 👍 ([#5](https://github.com/yourselfhosted/slash/issues/5)). No release since 2024-02.
- **reduced.to:** no push since 2025-04 (`gh repo view`).

---

## Unmet demand from issue trackers

Method: GitHub search `is:issue sort:reactions-+1` per repo, open and all states, plus Discussions by upvotes, on 2026-12-21. Counts are 👍 / total reactions. Absolute counts are small across OSS shorteners, so the stronger signal is **recurrence across projects**.

### Ranked themes

1. **Easy self-hosting without vendor lock-in (Docker, no SaaS deps).** Dub [#25](https://github.com/dubinc/dub.link/issues/25) 77/103 (open since 2022); [#378](https://github.com/dubinc/dub.link/issues/378) 22/27; [#12](https://github.com/dubinc/dub.link/issues/12) 15 (closed); [#598](https://github.com/dubinc/dub.link/issues/598) 7; [#2870](https://github.com/dubinc/dub.link/issues/2870) 6 (no reply). Kutt: "Support for sqlite w/o redis" 6 ([#504](https://github.com/thedevs-network/kutt/issues/504)).
2. **Timely security patching of images.** Shlink "Critical PHP vulnerability… rebuild docker images" 42/46 ([#2678](https://github.com/getshlink/shlink/issues/2678)); Kutt CVE rebuild **12, open** ([#1059](https://github.com/thedevs-network/kutt/issues/1059)); Shlink [#2705](https://github.com/getshlink/shlink/issues/2705) 5. These are the single most-reacted items in two trackers.
3. **SSO / OIDC / LDAP.** Kutt "SSO for Kutt" 11/12 ([#809](https://github.com/thedevs-network/kutt/issues/809)), OIDC contribution 6 ([#367](https://github.com/thedevs-network/kutt/issues/367)), LDAP 4 open ([#125](https://github.com/thedevs-network/kutt/issues/125)), OIDC group→admin 3 open ([#965](https://github.com/thedevs-network/kutt/issues/965)), 2FA 5 open since 2018 ([#100](https://github.com/thedevs-network/kutt/issues/100)); Shlink SSO 6 ([#1983](https://github.com/getshlink/shlink/issues/1983)); LinkStack Keycloak 12 ([#918](https://github.com/LinkStackOrg/LinkStack/issues/918)); Chhoto OIDC ([#145](https://github.com/SinTan1729/chhoto-url/issues/145), 13 comments).
4. **Multi-user / teams / shared domains.** Kutt: a custom domain added by one admin is unusable by others, 5 open, 15 comments ([#861](https://github.com/thedevs-network/kutt/issues/861)); Sink "Users/Multiple tokens" 6 ([#104](https://github.com/miantiao-me/Sink/issues/104)); YOURLS user management 4 open since 2013 ([#1255](https://github.com/YOURLS/YOURLS/issues/1255)); Kutt default domain 4 ([#446](https://github.com/thedevs-network/kutt/issues/446)); Sink multiple domains 4 ([#25](https://github.com/miantiao-me/Sink/issues/25)).
5. **Password-protected links.** Sink 7/8 (the most-reacted Sink issue, [#37](https://github.com/miantiao-me/Sink/issues/37)); Shlink keeps receiving duplicates the maintainer rejects ([#1395](https://github.com/getshlink/shlink/issues/1395), [#1767](https://github.com/getshlink/shlink/issues/1767), [#2384](https://github.com/getshlink/shlink/issues/2384)). Ruka should describe this honestly as a gate, not as security (Shlink's point).
6. **Accurate analytics: exclude preview scanners and bots, with dimension filters.** Sink [#393](https://github.com/miantiao-me/Sink/issues/393) (open, Dec 2026: SMS-app prefetchers inflate campaigns); YOURLS stats breakage from a bot plugin ([#4209](https://github.com/orgs/YOURLS/discussions/4209)); Kutt "Disable Google Analytics" 6 ([#461](https://github.com/thedevs-network/kutt/issues/461)) and "non Google alternatives" 6 ([#235](https://github.com/thedevs-network/kutt/issues/235)); YOURLS off-site Google charts, open since 2014 ([#1625](https://github.com/YOURLS/YOURLS/issues/1625)).
7. **QR codes as first-class, branded and SVG.** Kutt SVG download 6 open ([#869](https://github.com/thedevs-network/kutt/issues/869)); Dub QR SVG via API ([#640](https://github.com/dubinc/dub.link/issues/640)); LinkStack QR button 5 ([#922](https://github.com/LinkStackOrg/LinkStack/issues/922)); Shlink default QR config 3 ([#1149](https://github.com/getshlink/shlink/issues/1149)). Shlink then **removed** server-side QR in v5 ([#2514](https://github.com/getshlink/shlink/issues/2514)), which leaves a gap.
8. **Edit destination / link lifecycle.** Kutt edit original URL 7 ([#79](https://github.com/thedevs-network/kutt/issues/79)); Shlink custom redirect for expired URLs ([#2473](https://github.com/getshlink/shlink/issues/2473)); Kutt custom root and 404 redirects 7 ([#46](https://github.com/thedevs-network/kutt/issues/46)); Dub root-domain redirect 4 ([#41](https://github.com/dubinc/dub.link/issues/41)); Chhoto auto-expiry 2 ([#34](https://github.com/SinTan1729/chhoto-url/issues/34)); YOURLS prune unused 3 ([#2123](https://github.com/YOURLS/YOURLS/issues/2123)).
9. **Link health checks for dead destinations.** Shlink 5 ([#334](https://github.com/getshlink/shlink/issues/334)).
10. **Smart routing.** Sink platform-based targeting 2 ([#184](https://github.com/miantiao-me/Sink/issues/184)); Dub randomized/rotating destination, 5 total ([#997](https://github.com/dubinc/dub.link/issues/997)); Dub deeplinks 7/22 ([#27](https://github.com/dubinc/dub.link/issues/27)); Shlink IPv6 in IP conditions ([#2535](https://github.com/getshlink/shlink/issues/2535)); Shlink templated long URLs ([#2638](https://github.com/getshlink/shlink/issues/2638)).
11. **Organisation: tags, folders and nested slugs.** Dub multiple tags 7/10 ([#295](https://github.com/dubinc/dub.link/issues/295)); Sink folders/nested slugs 2 ([#194](https://github.com/miantiao-me/Sink/issues/194)); Kutt slash in slug 4 open ([#434](https://github.com/thedevs-network/kutt/issues/434)); Slash "no /s/ prefix" 16 ([#5](https://github.com/yourselfhosted/slash/issues/5)); Dub link aliases with per-alias stats ([#495](https://github.com/dubinc/dub.link/issues/495)).
12. **Import / migration from other platforms.** Shlink import via REST 2 open ([#2405](https://github.com/getshlink/shlink/issues/2405)) and import from other platforms 3/4 ([#835](https://github.com/getshlink/shlink/issues/835)); Sink duplicate-link detection 4 ([#15](https://github.com/miantiao-me/Sink/issues/15)).
13. **Editable OG previews.** Shlink 3 ([#848](https://github.com/getshlink/shlink/issues/848)). Sink and Dub ship this.
14. **Public stats pages.** Kutt 2 open since 2018 ([#73](https://github.com/thedevs-network/kutt/issues/73)).
15. **Export to an external analytics stack.** Shlink → Matomo 3 ([#1798](https://github.com/getshlink/shlink/issues/1798), now shipped); YOURLS Matomo plugin ([discussion #4203](https://github.com/orgs/YOURLS/discussions/4203)); Looker Studio ([#3825](https://github.com/orgs/YOURLS/discussions/3825)).
16. **i18n.** Kutt 4 ([#348](https://github.com/thedevs-network/kutt/issues/348)); YOURLS central translations poll ([#3872](https://github.com/orgs/YOURLS/discussions/3872)).
17. **Accessibility, responsive UI and CSP.** YOURLS CSP 5 open ([#2134](https://github.com/YOURLS/YOURLS/issues/2134)); responsive redesign ([#4045](https://github.com/YOURLS/YOURLS/issues/4045)); a11y ([#3654](https://github.com/YOURLS/YOURLS/issues/3654)).

### Recurring complaints

- Shared hosts' domains (e.g. `sites.google.com`) get flagged as malicious, blocking legitimate users ([Dub #3295](https://github.com/dubinc/dub.link/issues/3295), [Kutt discussion #536](https://github.com/thedevs-network/kutt/discussions/536)). Domain-level blocklists need path-level exceptions.
- Maintenance anxiety: "is this still maintained" 6 ([Kutt #742](https://github.com/thedevs-network/kutt/issues/742)).

---

## Privacy-first analytics techniques

| Tool | Unique-visitor method | Stores IP? | Retention | Cookie-banner claim |
|---|---|---|---|---|
| Plausible | `hash(daily_salt + website_domain + ip_address + user_agent)`; "salt is rotated and deleted every 24 hours" | "We do not store raw User-Agent strings or IP addresses" | "no retention limit… as long as your subscription is active"; backups purged ≤30 days after deletion | "you do not need cookie banners for analytics or to collect consent for tracking" |
| Fathom | SHA-256 signature of IP + UA info + site ID + daily salt (rotates midnight UTC); hostname added for multi-domain setups | Pageview records have no raw IP/UA fields; **bot records do include IP** | Not stated; "records are not automatically erased when the salt changes" | Works "without cookie banners" |
| Simple Analytics | No identifier. A pageview is "unique" if there is no referrer or the referrer is another hostname | Page doesn't say how IPs are processed | — | "With Simple Analytics you don't need consent" |
| Umami | Hash of website ID + IP + UA + rotating salt; salt rotates **monthly** by default (`SALT_ROTATION`); visits use the session ID plus an hourly salt | "processed during this calculation but is not stored" | — | No-banner claim not made: "depends on the other services you use" |
| Pirsch | Hash of IP + UA + salt; salt rotated daily and per site | "never stored or logged" | Fingerprint reset after 24 h; UA kept separately ≤30 days | Claims "fully GDPR, CCPA, and PECR compliant"; no explicit banner claim |

Sources: [Plausible data policy](https://plausible.io/data-policy); [Fathom /data](https://usefathom.com/data); [Simple Analytics unique visits](https://docs.simpleanalytics.com/explained/unique-visits); [Umami metric definitions](https://docs.umami.is/docs/metric-definitions), [Umami FAQ](https://docs.umami.is/docs/faq); [Pirsch privacy](https://docs.pirsch.io/privacy).

**None of these vendors names a legal basis** on the pages fetched. Plausible points to a third-party GDPR assessment ([data policy](https://plausible.io/data-policy)). Fathom has an "EU isolation" route that anonymizes EU pageviews "before it's sent to the US" ([Fathom /data](https://usefathom.com/data)).

### Bot filtering in analytics vendors

- **Plausible** uses five layers ([bot-traffic filtering](https://plausible.io/docs/bot-traffic-filtering)):
  1. Automation-controlled browsers are skipped (Selenium/Playwright).
  2. UA blocklists.
  3. Referrer spam lists.
  4. "approximately 40,800 known data center IP ranges".
  5. Its "own algorithm to detect and exclude unnatural traffic patterns".

  It admits that VPN and iCloud Private Relay users get filtered out ([same](https://plausible.io/docs/bot-traffic-filtering)). The ingestion pipeline has named drop steps: `drop_verification_agent`, `drop_datacenter_ip`, `drop_threat_ip`, and shield rules by IP, country, page and hostname ([event.ex](https://github.com/plausible/analytics/blob/master/lib/plausible/ingestion/event.ex)). The UA list comes from `ua_inspector` `bot.bots.yml` (repo path `priv/ua_inspector/bot.bots.yml`).
- **Umami:** `if (!process.env.DISABLE_BOT_CHECK && isbot(userAgent)) return json({ beep: 'boop' })`, plus an IP blocklist ([send/route.ts](https://github.com/umami-software/umami/blob/master/src/app/api/send/route.ts)).
- **Fathom:** "Traffic classification also separates detected bots from ordinary analytics traffic". Bots are stored separately, with firewall and IP rate limits ([Fathom /data](https://usefathom.com/data)).

### Regulatory framing

- **CNIL audience-measurement consent exemption** ([CNIL, updated 4 July 2025](https://www.cnil.fr/fr/cookies-solutions-pour-les-outils-de-mesure-daudience)). Required conditions:
  - The purpose must be "strictly limited to measuring the audience of the site or application".
  - It may only "produce anonymous statistical data".
  - Data must not be cross-referenced with other processing, and non-anonymous data must not go to third parties.
  - It must not allow "overall tracking of the person's browsing". "Any solution using the same identifier across several sites" is out.

  Recommended conditions:
  - Inform users, e.g. in the privacy policy.
  - Tracker lifetime around 13 months, not auto-extended; data kept at most 25 months; periodic review.
  - Third-party providers must process data independently per publisher.

  Providers that "reuse the data for their own account" are excluded. The page does not address IP truncation or fingerprinting explicitly (same).
- **EDPB Guidelines 2/2023 on the technical scope of Art. 5(3) ePrivacy, v2.0 adopted 7 Oct 2024** ([PDF](https://edpb.europa.eu/system/files/2024-10/edpb_guidelines_202302_technical_scope_art_53_eprivacydirective_v2_en_0.pdf)):
  - **Tracking links:** ¶49: "Tracking links can function in the same way [as pixels], but the identifier is appended to the website address… commonly used… to identify the origin of their inbound source of traffic." ¶50: distribution "through any kind of text messaging systems… does constitute storage… As such, Article 5(3) ePD is applicable." ¶51: collecting the identifiers "constitutes a 'gaining of access'".
  - **IP-only tracking:** ¶55: Art. 5(3) applies where the IP "originates from the terminal equipment". This covers static IPv4 from a user's router "as well as IPV6 addresses". "Unless the entity can ensure that the IP address does not originate from the terminal equipment… it has to take all the steps pursuant to the Article 5(3) ePD."
  - ¶56: applicability "does not systematically mean that consent needs to be collected". Exemptions must be assessed case by case.
- **Implication for Ruka (analysis, not legal advice):** per the EDPB, a short link used for attribution is arguably itself a "tracking link" within Art. 5(3). The defensible posture is:
  1. Use the link only for the link owner's aggregate audience measurement, so it fits the CNIL exemption.
  2. Produce only anonymous aggregates and never share per-visitor data.
  3. Use no cross-link or cross-customer identifier: salt per link or per workspace and rotate daily.
  4. Never persist the IP.
  5. Disclose this in the privacy policy and offer an opt-out (e.g. a Shlink-style `DISABLE_TRACK_PARAM` or Dub-style `dub-no-track`).

---

## Bot and preview-crawler filtering

### Primary-source UA facts

| Fetcher | UA token (vendor-documented) | robots.txt | Source |
|---|---|---|---|
| Slack unfurl | `Slackbot-LinkExpanding 1.0 (+https://api.slack.com/robots)`; image proxy `Slack-ImgProxy 0.19 (+https://api.slack.com/robots)` | "We do not currently honor robots.txt files" | [api.slack.com/robots](https://api.slack.com/robots) |
| Meta (FB, Instagram, Messenger previews) | `facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)`; also `meta-externalagent/1.1` (AI training) and `meta-externalfetcher/1.1` (user-initiated agentic fetch) | facebookexternalhit "may bypass robots.txt" for security checks | [Meta web crawlers](https://developers.facebook.com/docs/sharing/webmasters/web-crawlers) |
| Discord | `Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)` | — | [Discord link-preview docs](https://docs.discord.com/developers/link-previews/overview), [Discord support](https://support.discord.com/hc/es/articles/42500550752919-About-Discord-Link-Previews-and-the-Discordbot) |
| X/Twitter cards | `Twitterbot` token; implements Google's robots.txt spec | Honoured | [X troubleshooting guide](https://developer.x.com/web/wordpress) (summarised via search; direct fetch returned HTTP 402) (unverified) |
| WhatsApp, iMessage, Signal, Viber | Previews are generated **on the sender's device**, so the receiver gets no fetch | — | 2020 Mysk / Haj Bakry research via [SecurityWeek](https://www.securityweek.com/link-previews-chat-apps-pose-privacy-security-issues-researchers) (secondary, possibly dated) (unverified). Apple TN3156 could not be fetched |
| Microsoft Defender Safe Links | Pre-scans URLs before delivery and at time of click | n/a | [Safe Links overview](https://learn.microsoft.com/en-us/defender-office-365/safe-links-about) |
| Proofpoint URL Defense | Rewrites links and sandboxes the destination at click time; can hold messages for sandbox analysis | n/a | [Proofpoint blog](https://www.proofpoint.com/us/blog/email-and-cloud-threats/malicious-links-stop-url-based-attacks-before-they-start) (via search summary); marketing-side impact from [Suped](https://www.suped.com/knowledge/email-deliverability/technical/understanding-and-reducing-high-proofpoint-click-events-for-email-marketers) (secondary) |
| TikTok preloader | `thirdLandingPageFeInfra` | — | Dub's list, which cites [TikTok ads help](https://ads.tiktok.com/help/article/preloading-web-content) ([bots-list.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/bots-list.ts)) |

The WhatsApp UA string `WhatsApp/2.x` appears in Dub's list as `"WhatsApp"` ([bots-list.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/bots-list.ts)). WhatsApp's own docs say that for Business Platform link-preview checks "WhatsApp will crawl this URL" ([WhatsApp Business link previews](https://developers.facebook.com/documentation/business-messaging/whatsapp/link-previews/)).

**Security scanners are the hard case.** Safe Links docs say: "URLs are scanned prior to message delivery, regardless of whether the URLs are rewritten or not". With rewriting on, "URLs that don't have a valid reputation are detonated asynchronously in the background". The real-time scan option can hold mail until "the URLs are confirmed to be safe" ([Safe Links overview](https://learn.microsoft.com/en-us/defender-office-365/safe-links-about)). These fetches will hit Ruka's redirect before any human does. Microsoft does not document the detonation UA, and it likely looks like a real browser (unverified). Combine UA rules with HEAD-method, timing and datacenter/ASN heuristics.

### `isbot` (npm)

- v5.2.6, last modified 2026-12-16 (`npm view isbot`). 1,174★ ([repo](https://github.com/omrilotan/isbot)).
- Scope per its README: it "aims to identify 'Good bots'. Those who voluntarily identify themselves". It "does not try to recognise malicious bots or programs disguising themselves as real users" ([README](https://github.com/omrilotan/isbot)).
- APIs: `isBot`, `isBotNaive`, `findBotMatch(es)`, `createIsBot`, `createIsBotFromList`, `list` (for adding or removing patterns) ([README](https://github.com/omrilotan/isbot)).
- **Local test** (isbot 5.2.6, run 2026-12-21; UA strings above are vendor-documented except where noted):

  | UA tested | Result | Matched token |
  |---|---|---|
  | Slackbot-LinkExpanding | bot | `bot` |
  | Slack-ImgProxy | bot | `Proxy` |
  | Twitterbot/1.0 | bot | — |
  | facebookexternalhit/1.1 | bot | — |
  | WhatsApp/2.23 | bot | — |
  | Discordbot/2.0 | bot | — |
  | TelegramBot | bot | — |
  | LinkedInBot | bot | — |
  | SkypeUriPreview (Teams/Skype) | bot | `Preview` |
  | GoogleOther | bot | — |
  | Bluesky Cardyb | bot | — |
  | Mastodon http.rb | bot | — |
  | Chrome 130 desktop | not a bot | — |

  The UA strings for Telegram, LinkedIn, Teams, Bluesky and Mastodon came from memory, not vendor docs (unverified strings).
- Kutt and Umami use isbot ([Kutt](https://github.com/thedevs-network/kutt/blob/main/server/handlers/links.handler.js), [Umami](https://github.com/umami-software/umami/blob/master/src/app/api/send/route.ts)). Shlink uses `jaybizzle/crawler-detect`. Sink uses ua-parser-js `crawler`/`fetcher` types plus Cloudflare verified bots. Dub uses Next `userAgent().isBot` plus a custom list.

### Layered approach suggested by the evidence

1. Count `HEAD` requests and `?bot=`-style probes as non-human ([Dub](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/detect-bot.ts)).
2. Apply `isbot`, extended with preview tokens Dub found useful: `thirdLandingPageFeInfra`, `meta-external*`, `iframely`, `Embedly`, `BingPreview`, `SkypeUriPreview`, `HeadlessChrome`, uptime monitors, and AI agents.
3. Match ASN/CIDR lists: Meta AS32934, Bytedance AS138699, and datacenter ranges ([Dub bots-list.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/middleware/utils/bots-list.ts), [Plausible](https://plausible.io/docs/bot-traffic-filtering)).
4. **Store bot hits flagged, not dropped,** so users can toggle them, as Shlink does with `potentialBot` ([Shlink](https://getshlink.org/documentation/some-features/)). Exclude them by default. This addresses [Sink #393](https://github.com/miantiao-me/Sink/issues/393).
5. Dedupe repeat hits with a short-window salted hash, e.g. Dub uses 1 per hour ([record-click.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/tinybird/record-click.ts)), but **salt it**, unlike Dub.
6. Serve OG-only HTML to known preview bots. Sink's `disableOg` returns a minimal `noindex` page to social bots ([links docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/features/links.mdx)).

---

## Edge geolocation without storing IPs

- **Vercel request headers** ([docs, updated 2026-11-20](https://vercel.com/docs/headers/request-headers)):
  - `x-vercel-ip-continent`: 2-letter code (AF, AN, AS, EU, NA, OC, SA).
  - `x-vercel-ip-country`: ISO 3166-1 alpha-2.
  - `x-vercel-ip-country-region`: up to 3 characters, the ISO 3166-2 first-level region. Where a country has two levels, it is the least specific, e.g. UK → "England", not "Devon".
  - `x-vercel-ip-city`: non-ASCII is RFC 3986 percent-encoded, so **decode it**.
  - `x-vercel-ip-latitude`, `x-vercel-ip-longitude`, `x-vercel-ip-timezone` (IANA name), `x-vercel-ip-postal-code`.
  - `x-vercel-waf-source` (`tor`, `vpn`, `proxy`, `res-proxy`, `abuse`) is set **only on Priority projects**. Vercel strips client-sent copies.
  - Vercel overwrites `x-forwarded-for` and does "not forward external IPs… to prevent IP spoofing". `x-real-ip` and `x-vercel-forwarded-for` are identical to it. A custom XFF via trusted proxy is Enterprise-only.
- **Helpers:** `geolocation(request)` from `@vercel/functions` returns `{city, country, flag, countryRegion, region, latitude, longitude, postalCode}`. `region` there is the **Vercel edge region** (e.g. `iad1`), not the visitor's ([@vercel/functions reference](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package)). Dub hit this pitfall ([record-click.ts comment](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/tinybird/record-click.ts)).
- **Next.js 15+** removed `NextRequest.geo` and `.ip`: "these values are provided by your hosting provider". A codemod is available: `npx @next/codemod@latest next-request-geo-ip .` ([Next 15 upgrade guide](https://nextjs.org/docs/app/guides/upgrading/version-15)).
- **Non-blocking analytics on the redirect path:** in Next.js 15.1+ use `after()` from `next/server`. It "runs after the response… without blocking the response", shares the route's `maxDuration`, and "Next.js doesn't retry the callback if it fails" ([Vercel functions reference](https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package)). `waitUntil()` is the non-Next equivalent. Promises are cancelled if the function times out (same). This fits CLAUDE.md's rule that the redirect path must never wait on analytics, but writes can be lost, so accept that or put a queue in front.
- **Recommended Ruka pipeline (design suggestion):**
  1. Read the country, region and (decoded) city headers.
  2. Compute a visitor key such as `HMAC(daily_secret, ip + ua + linkId)`, Plausible-style. Rotate and delete the secret daily.
  3. Drop the IP before persisting anything. Store only coarse geo + UA family + referrer host + `isBot` flag + `visitorKey`.
  4. Do not store lat/long or postal code. Shlink and Dub do; CNIL's anonymity requirement argues against it.

  Kutt shows the extreme: hourly aggregate buckets only, with no per-visit rows ([visit.queries.js](https://github.com/thedevs-network/kutt/blob/main/server/queries/visit.queries.js)).

---

## Destination URL safety

### Google Safe Browsing vs Web Risk

- **Safe Browsing API: non-commercial only, and v4 is deprecated.** "The Safe Browsing API is for non-commercial use only." "The Safe Browsing APIs (v4) are deprecated." For commercial use it points to Web Risk ([Safe Browsing v4](https://developers.google.com/safe-browsing/v4)). The reference documents v5 endpoints (`v5/hashes:search`, `urls.search` under `v5alpha1`) with the same non-commercial restriction ([reference](https://developers.google.com/safe-browsing/reference)).
- **Web Risk API (commercial)** ([pricing](https://cloud.google.com/web-risk/pricing)):
  - Lookup `uris.search`: first **100,000 calls/month free**, then **$0.50 per 1,000**. Example from the page: 500k calls = $200.
  - Update API `threatLists.computeDiff`: free, unlimited, for a local hashed DB.
  - `hashes.search`: $50 per 1,000.
  - Once you call `computeDiff`, `uris.search` is billed at the `hashes.search` rate.
- **Web Risk terms:**
  - Threat types: social engineering/phishing, malware, unwanted software. "The information returned by the Web Risk must not be redistributed" ([overview](https://docs.cloud.google.com/web-risk/docs/overview)).
  - Submission/Evaluate API eligibility was not on the pages fetched (unverified).
- **For Ruka:** check `uris.search` at create and edit time. At ~100k new links/month that is free. Recheck periodically or at click time from a cache. Don't expose raw verdict data to users, because of the redistribution clause.

### Alternatives

- **DNS-based (Sink's approach):** call a DoH resolver and treat `0.0.0.0` as blocked. The check "fails open" if DNS fails ([Sink safe-browsing.ts](https://github.com/miantiao-me/Sink/blob/master/server/utils/safe-browsing.ts), [links docs](https://github.com/miantiao-me/Sink/blob/master/docs/content/docs/features/links.mdx)). Cloudflare 1.1.1.1 for Families has a malware-blocking DoH at `https://security.cloudflare-dns.com/dns-query` that returns `0.0.0.0` for blocked domains ([Cloudflare docs](https://developers.cloudflare.com/1.1.1.1/setup/#1111-for-families)). It is free with no separate usage terms listed (same), but domain-level only.
- **URLhaus (abuse.ch):** malware URL feeds. Dumps refresh every 5 min, an auth key is required, and the Community API is "free of charge under the fair use principles". Commercial users "may need a paid subscription" ([URLhaus API](https://urlhaus.abuse.ch/api/)).
- **Manual and community:** Kutt-style admin bans on host, domain and user, plus email reports ([Kutt validators](https://github.com/thedevs-network/kutt/blob/main/server/handlers/validators.handler.js)).

### How Dub and Bitly describe abuse prevention

- **Dub (code):** `maliciousLinkCheck()` runs in three steps ([malicious-link-check.ts](https://github.com/dubinc/dub.link/blob/main/apps/web/lib/api/links/malicious-link-check.ts)):
  1. Checks an Edge Config blacklist/whitelist of domains.
  2. Runs an LLM classifier (`typesafe-ai/jev` via the AI SDK `experimental_evaluate`, with zero data retention) on the URL. The rubric covers phishing and brand impersonation (including on Vercel/Netlify/Google Sites/etc. hosting), **nested shorteners and redirectors**, adult content, malware and pirate IPTV, and gibberish, punycode/IDN-homograph or raw-IP domains. It must not flag legitimate apps on shared hosting "with no impersonation signals".
  3. Probability > 0.5 blocks. > 0.8 auto-adds the domain to the blacklist.
- **Dub (user-facing):** append `+` to any short link to see an inspector with the destination and OG preview, plus a 🚩 report button ([help article](https://dub.co/help/article/how-to-check-link-destination)).
- **Bitly:**
  - A crawler feeds a Threat Detection Service (malware/phishing), which writes to an Abuse API, "Bitly's single source of truth regarding a URL's trustworthiness". Status can be set by TDS, trusted partners or staff. There is a public report form, and "We read every one of these submissions" ([Bitly T&S blog](https://bitly.com/blog/trust-safety-abuse-system/)).
  - At click time, flagged links get a **Warn** interstitial (shows the long URL) or a **Blocked** interstitial (hides the long URL when visiting could cause direct harm), plus an appeal form (same).
  - Bitly uses Google Web Risk to check "millions of links and QR codes automatically every day, in real-time" with confidence scoring ([Google Cloud blog](https://cloud.google.com/blog/topics/partners/bitly-ensuring-real-time-link-safety-with-web-risk-to-protect-people)). Which API is unstated; the scoring suggests Evaluate (unverified).
  - The Acceptable Use Policy is effective 2024-06-18 ([Bitly AUP](https://bitly.com/pages/acceptable-use), via search summary).

### Implications for Ruka's validation layer

1. Block nested shorteners and redirectors (Dub's rubric, Bitly's AUP per a third-party mirror (unverified)).
2. Block raw-IP and punycode-homograph hosts at creation.
3. Run Web Risk `uris.search` at create and edit. Recheck on a schedule.
4. Allow path-level exceptions for shared hosts so `sites.google.com` doesn't get blanket-blocked ([Dub #3295](https://github.com/dubinc/dub.link/issues/3295)).
5. Add a public `+` inspector page and a report form, with Warn and Block interstitials.
6. Fail open or closed by policy: Sink fails open. Ruka's choice is still open (decision needed).
