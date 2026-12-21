# Link-in-bio competitor research (Linktree, Bio.link, Beacons, Stan Store, Carrd)

Date checked: **2026-12-21**. Primary sources only (vendor pricing, help center, feature pages, changelogs, privacy policies). Where a vendor page could not be fetched, that is stated. A competitor's comparison page is used once (Beacons on Linktree prices) and labeled as such. "(unverified)" marks anything not confirmed on the vendor's own page.

**Fetch notes**
- `linktr.ee/s/pricing` and `/pricing` load, but prices come in by region via JS. The fetched text has **no dollar figures and no fee percentages**, so Linktree USD prices below come from a competitor's page.
- Every `bio.link` and `help.bio.link` URL returned **HTTP 403** (bot protection). Bio.link facts come from search-engine snippets of bio.link's own pages and are marked "(snippet)". Treat them as lower confidence.
- `beacons.ai/pricing` returned 403, but `beacons.ai/i/pricing` and `help.beacons.ai` loaded.
- `stan.store/pricing` returned 404. Stan's own pricing blog post (updated 2026-07-22) was used instead.

---

## Linktree

### 1. Plans and pricing
- There are four tiers: Free, Starter, Pro and Premium. Pricing "varies by region and is shown in local currency", and annual billing is discounted ([linktr.ee/s/pricing](https://linktr.ee/s/pricing)). The fetched page text had no dollar figures.
- Per tier, from the pricing page ([linktr.ee/pricing](https://linktr.ee/pricing)):
  - Free: "unlimited links, core appearance options, basic analytics"
  - Starter: "expanded appearance controls, link scheduling, more icons"
  - Pro: "advanced analytics, priority links, monetisation tools, SEO controls"
  - Premium: "full analytics, commerce, marketing integrations, priority support, and removable Linktree branding"
- **USD prices, competitor-sourced (unverified on Linktree's own page):** Starter $9, Pro $17, Premium $35 per month on monthly billing; $7, $14 and $30 per month on annual billing. Beacons "rechecked Nov 6, 2026" ([beacons.ai compare page](https://beacons.ai/i/compare/beacons-vs-linktree)).
- **Transaction fees:**
  - "From October 2026, new customers on Pro or Premium pay 0% Linktree transaction fees." Earlier customers keep their old rates ([help: transaction fees](https://linktr.ee/help/articles/11410206-understanding-transaction-and-processing-fees-on-linktree)).
  - Free and Starter: "Create free products only. No commissions." ([linktr.ee/solutions/earn.md](https://linktr.ee/solutions/earn.md))
  - Partner earnings (Shops, sponsored links, affiliate): the fee is "a percentage of the commission you earn". The help page doesn't state the percentage ([help](https://linktr.ee/help/articles/11410206-understanding-transaction-and-processing-fees-on-linktree)).
  - Stripe's processing fee applies on top ([earn.md](https://linktr.ee/solutions/earn.md)).
- **Feature gating** ([help: paid plan features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)):
  - **Starter+:** scheduling, Prioritize (Spotlight or animation), QR scan counts, 90-day Insights.
  - **Pro+:**
    - Custom fonts and font color, and the "lightning bolt" themes
    - Hide the Linktree logo, including on the QR code
    - Custom SEO meta title and description
    - QR colors and logo
    - Email integrations: Mailchimp, Klaviyo, Kit, beehiiv, Flodesk, Google Sheets
    - Meta Pixel and Google Analytics
    - Phone number collection and subscriber CSV export
    - 365-day Insights
  - **Premium:** lifetime Insights, Insights CSV export, and admins (other people can manage the Linktree).
- **Free plan limits:** Insights history is 28 days. Free keeps the Linktree logo, can't sell paid products, and gets no email-tool sync ([same](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview); [features.md](https://linktr.ee/features.md)).

### 2. Profile page features
- **Customization:** fonts, colors, backgrounds, header imagery and themes, plus removable branding ([features.md](https://linktr.ee/features.md)). Video profile pictures and looping backgrounds are Pro ([blog 2025-09-24](https://linktr.ee/blog/smarter-design-tools)). Custom CSS isn't mentioned on any page fetched (unverified that it's absent).
- **Link types:** Classic Links (AI title suggestions), Smart Links (open in the visitor's preferred app or store), Connected Links (embeds to watch or listen on the page), FAQs, Maps, GoFundMe donations, Collections (grouped links), Archive ([features.md](https://linktr.ee/features.md)).
- **Lock:** gate links "behind a password, code, age check or subscription" ([features.md](https://linktr.ee/features.md)).
- **Scheduling:** start and end times, Starter+ ([help](https://linktr.ee/help/en/articles/5434174-schedule-links-on-your-linktree); [paid features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Prioritize:** Animate, Auto-expand (Spotlight), or Redirect, which sends all traffic to one link for a set time and then restores the profile ([help: prioritize](https://linktr.ee/help/articles/5434173-prioritize-link)). "Rules" also cover redirecting all traffic ([features.md](https://linktr.ee/features.md)).
- **Social icons, Social Proof, Verification Badge** ([features.md](https://linktr.ee/features.md)). The verified badge needs a paid plan, a profile image and a connected Instagram, TikTok or YouTube account ([help: verified badge](https://linktr.ee/help/articles/5620035-get-a-verified-badge-on-linktree)) (requirements from search snippet).
- **Custom domains:** not supported. "Linktree doesn't support custom domains." ([help](https://linktr.ee/help/articles/6571689-can-i-change-the-linktree-url-to-a-custom-domain))
- **SEO:** custom meta title and description on Pro+ ([paid features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Sensitive content:**
  - Profile-wide 18+, 21+ or 25+ overlay, plus per-link sensitive labels and an Age Lock that asks for a birthdate ([help: sensitive content](https://linktr.ee/help/articles/5434166-sensitive-content-labels); [help: link labels](https://linktr.ee/help/en/articles/11649871-link-labels-and-sensitive-content-labels)). Details are from a search snippet.
  - Turning labels on "may limit access to Earn features" because of payment-processor rules (same source).
- **QR for profile:** yes. Scan counts on Starter, color and logo on Pro ([paid features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Multiple profiles:** a help article "How to upgrade multiple Linktrees" exists, and the MCP integration can "access and update multiple Linktrees in one session" ([MCP help](https://linktr.ee/help/articles/15551042-manage-linktree-ai-tools)). Per-plan limits weren't found (unverified).
- **Contact cards:** Apple and Google Wallet contact sharing ([features.md](https://linktr.ee/features.md)).

### 3. Commerce and monetization
All from [earn.md](https://linktr.ee/solutions/earn.md):
- **Digital downloads and courses:** courses are "powered by Kajabi" and start from an AI-generated outline.
- **Bookings:** calendar connection, availability, buffers; Calendly too.
- **Partner sales:** Cameo personalized video; Seated and Bandsintown ticketing.
- **US-only:** Affiliate Links, Sponsored Links (up to 3 brand offers), Brand Deals.
- **Global:** Media Kit.
- **Linktree Shop:** affiliate products; commissions need Pro or Premium.
- **Selling tools:** promotions, discount codes and checkout cross-sell. You can connect a store such as Shopify for physical goods.
- **Payments:** Stripe, with Apple Pay, Google Pay and card.
- **Restrictions:** selling works only in selected countries.
- **Tips:** not on the earn page. The plans help page says Shops/Earn let you "collect tips" in supported countries ([plans explained](https://linktr.ee/help/articles/5434130-linktree-plans-explained)).

### 4. Audience
- **Capture:** emails, enquiries and sign-ups, with a Contacts view showing where each sign-up came from ([features.md](https://linktr.ee/features.md)).
- **Broadcasts:** "Email subscribers" ([features.md](https://linktr.ee/features.md)). Beacons says Linktree "collects sign-ups but doesn't send email" ([competitor claim](https://beacons.ai/i/compare/beacons-vs-linktree)). The two conflict (unverified).
- **Integrations (Pro+):** Mailchimp, Klaviyo, Kit, beehiiv, Flodesk, Google Sheets. Phone collection is Pro+ ([paid features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Community and messaging:** links to WhatsApp, Discord, Slack or SMS communities, and opt-in Messaging ([features.md](https://linktr.ee/features.md)).
- **Instagram automation:** auto-reply DMs triggered by keywords in comments ([features.md](https://linktr.ee/features.md); [blog 2025-03-12](https://linktr.ee/blogs/categories/product-news)).

### 5. Analytics
All from [help: Insights](https://linktr.ee/help/articles/5434178-understanding-your-insights) unless noted:
- **Metrics:** total and unique views, total and unique clicks, click rate (CTR), subscribers, earnings.
- **Breakdowns by plan:**
  - Pro+: Sources (referrers), Locations (country and city), Devices, Interests and Languages
  - Starter+: Most Clicked
- **History:** Free 28 days, Starter 90 days, Pro 365 days, Premium lifetime. Insights CSV export is Premium only.
- **Bot filtering:** not documented in the Insights article.
- **Other analytics features:**
  - Social analytics: follower growth and posts that drove traffic, free with connected socials ([features/insights](https://linktr.ee/features/insights)).
  - Campaign tags ([features.md](https://linktr.ee/features.md)).
  - QR scans counted separately ([features.md](https://linktr.ee/features.md)).
- **Pixels:** Meta Pixel and GA are Pro+ ([paid features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Privacy** ([privacy notice, effective 5 Jul 2026](https://linktr.ee/s/privacy)):
  - Collects "IP address, device type, unique device identification numbers, browser-type" and "broad geographic location (e.g. country or city-level location)".
  - Uses cookies. Advertising partners "may use cookies, pixels, and similar technologies to collect information such as device identifiers, IP address".
  - No specific retention period. Data is kept "for the period necessary".
  - Visitor details go to the creator when the visitor subscribes, messages or buys.

### 6. AI, creator tools, mobile
- **Sept 2025 design tools** ([blog 2025-09-24](https://linktr.ee/blog/smarter-design-tools)): "Enhance with AI" one-click profile makeover; "Restyle Your Image with AI"; Suggested Titles; a deeper Canva integration (free plans too).
- **Insights Chat:** AI Q&A over your Linktree and social data. Free and Starter get a trial; Pro and Premium get full access ([features/insights](https://linktr.ee/features/insights)).
- **Content Creation:** AI ideas and captions ([features.md](https://linktr.ee/features.md)).
- **Social Planner:** schedules posts to Instagram, TikTok, Facebook, LinkedIn, Pinterest and YouTube Shorts ([features.md](https://linktr.ee/features.md)).
- **MCP server:** `https://mcp.linktr.ee/mcp`. Claude, ChatGPT, Cursor and others can add, edit, reorder or delete links, change appearance and read Insights. "Available on Premium plans." It can't access visitor data ([help, updated 2026-10-27](https://linktr.ee/help/articles/15551042-manage-linktree-ai-tools)).
- **Mobile app:** iOS and Android ([App Store](https://apps.apple.com/us/app/linktree-link-in-bio-creator/id1593515263)).

### 7. Notable launches 2025–2026
- **Mar 2025:** Instagram DM automation ([product news](https://linktr.ee/blogs/categories/product-news)).
- **Apr 2025:** Kajabi courses, shops and sponsored links. The only source found is TechCrunch, a secondary source ([TechCrunch](https://techcrunch.com/2025/04/23/linktree-rolls-out-a-suite-of-monetization-features-for-creators/)).
- **Sep 2025:** AI design tools ([blog](https://linktr.ee/blog/smarter-design-tools)).
- **Jul 2026:** new privacy notice, effective 5 Jul 2026 ([privacy](https://linktr.ee/s/privacy)).
- **Oct 2026:**
  - 0% transaction fees for new Pro and Premium customers ([fees help](https://linktr.ee/help/articles/11410206-understanding-transaction-and-processing-fees-on-linktree)).
  - MCP integration, Premium only ([help](https://linktr.ee/help/articles/15551042-manage-linktree-ai-tools)).
- **Changelog:** the "What's New" page (`/whats-new`) lists only guides for Sep–Nov 2026, not feature notes ([whats-new](https://linktr.ee/whats-new)).

### 8. Weaknesses (from primary sources)
- **No custom domains** ([help](https://linktr.ee/help/articles/6571689-can-i-change-the-linktree-url-to-a-custom-domain)).
- **Analytics history is heavily tiered** (28, 90 or 365 days, then lifetime). Referrers, location and devices need Pro. CSV export needs Premium ([Insights help](https://linktr.ee/help/articles/5434178-understanding-your-insights)).
- **Paywalled basics:** custom fonts, SEO meta, logo removal and pixels need Pro; scheduling needs Starter.
- **Free and Starter can't sell paid products** ([earn.md](https://linktr.ee/solutions/earn.md)).
- **Fee grandfathering:** pre-Oct-2026 customers keep their old fee rates ([fees help](https://linktr.ee/help/articles/11410206-understanding-transaction-and-processing-fees-on-linktree)).
- **Many earning features are US-only** ([earn.md](https://linktr.ee/solutions/earn.md)).
- **Privacy:** collects IP and device IDs, and lets ad partners use pixels; no stated retention period ([privacy](https://linktr.ee/s/privacy)).
- **Pricing isn't transparent to bots or non-JS clients**, since prices vary by region.

---

## Bio.link

> Every bio.link page returned HTTP 403 to the fetcher. The items below come from search-engine snippets of bio.link's own pages ("(snippet)"). Bio.link appears to have repositioned around an "AI assistant" site ("Launch Your Site in Seconds").

### 1. Plans and pricing
- **Homepage** (snippet): a single plan at **$7.49/month**, with yearly billing marked "Save 50%". It includes unlimited sites and visitors, custom domain, no branding, and posts with an email list ([bio.link](https://bio.link/)).
- **Older help article** (snippet, about 3 years old):
  - Pro: custom domain, verified badge, email list, up to 3 sites
  - Advanced: up to 20 sites
  - One-month free trial; annual billing gives 20% off ([help: upgrade plan](https://help.bio.link/en/articles/8010257-how-to-upgrade-your-bio-link-plan))
  - Advanced may no longer exist (unverified).
- **Free tier:** an older FAQ says analytics, themes and embeds are "free forever" ([landingtest.bio.link/faq](https://landingtest.bio.link/faq/)) (snippet). The current free/paid boundary is unclear (unverified).
- **Transaction fees:** no commerce found, so none apply (unverified).

### 2. Profile page features
- **Themes:** "15+ trending themes or create your own" ([bio.link](https://bio.link/)) (snippet). A custom theme guide covers background, button style and font ([help: custom themes](https://help.bio.link/en/articles/5291280-how-to-create-custom-themes)) (snippet). No custom CSS found (unverified).
- **Content:** posts and blog pages with themes ([help: blog theme](https://help.bio.link/en/articles/8419000-how-to-set-up-a-theme-for-your-blog-page)), plus embeds and email (snippet).
- **Custom domain:** paid, set up with a DNS CNAME ([help: custom domain](https://help.bio.link/en/articles/6365173-how-to-add-my-custom-domain-to-bio-link)) (snippet).
- **Verified badge:** requires Pro or Advanced. Review takes up to 7 business days ([help: badge](https://help.bio.link/en/articles/7056550-how-to-get-a-verification-badge-on-my-bio-link-page); [verification.bio.link](https://verification.bio.link/)) (snippet).
- **Sensitive content:** a "Sensitive Content" interstitial appears on public pages (snippet). How creators set it isn't documented in anything retrieved (unverified).
- **Multiple sites:** "manage multiple Bio Link accounts using the same email" ([help](https://help.bio.link/en/articles/7969437-how-to-manage-multiple-bio-link-accounts-using-the-same-email-address)) (snippet).
- **Not found:** scheduling, spotlight, SEO controls, password links, QR (unverified).

### 3. Commerce
- Nothing found on products, tips or payments (unverified).

### 4. Audience
- **Email list and newsletter:** a built-in builder that bio.link says "replaces Mailchimp, ActiveCampaign" ([bio.link](https://bio.link/)) (snippet).
- **Integrations:** a Google Analytics connection is mentioned (snippet). No Klaviyo, Kit or Zapier found (unverified).

### 5. Analytics
- **Metrics:** views, link clicks, popular content and "visitor interactions with your AI" ([bio.link](https://bio.link/)) (snippet), plus an analytics help article ([help](https://help.bio.link/en/articles/5291287-understanding-analytics-of-your-bio-link)) (snippet).
- **Not retrieved:** retention, geo/device breakdowns and the privacy policy (all 403).

### 6. AI
- **AI assistant:** "trained on your content to guide visitors, answer questions", built from the creator's links, posts and knowledge base ([bio.link](https://bio.link/)) (snippet). Launch date unknown (unverified).

### 7. Recent launches
- No changelog could be retrieved (403).

### 8. Weaknesses
- Help content is thin and old. Its pages and pricing are inconsistent ($7.49 single plan vs Pro/Advanced).
- No commerce found.
- Its pages block automated access, which may also hurt crawlers and previews (unverified).

---

## Beacons (beacons.ai)

### 1. Plans and pricing
From [beacons.ai/i/pricing](https://beacons.ai/i/pricing) and [help: pricing plans](https://help.beacons.ai/en/articles/4695681):

| | Free | Creator | Creator Plus | Creator Max |
|---|---|---|---|---|
| Monthly | $0 | $10 | $30 | $100 |
| Annual (per month) | – | $8.33 ($100/yr) | $25 ($300/yr) | $83.33 ($1,000/yr) |
| Seller fee (store and affiliate) | 9% | 9% (0% on invoices) | 0% | 0% |
| Email sends per month | 50 | 500 | Unlimited | Unlimited |
| Daily AI credits | 30 | 300 | Unlimited | Unlimited |
| Websites × pages | 1 × 1 | 5 × 3 | 10 × 5 | 15 × 10 |
| Custom domain | No | Free first year | Yes | Yes |
| Remove Beacons branding | No | No | Yes | Yes |
| Courses | 1, no video | 1, no video | Unlimited + video hosting | Unlimited + video hosting |
| Memberships | No | No | Unlimited | Unlimited |
| Pixels (FB, TikTok, Pinterest) | No | No | Yes | Yes |
| Buy Now Pay Later | No | No | Yes | Yes |
| Support response | under 48h | under 24h | under 12h | under 6h |

- **Every plan includes:** Link in Bio, Smart Reply (unlimited keyword DMs), media kit, unlimited digital products, real-time analytics, and the Beam AI. Beam chat doesn't consume credits ([pricing](https://beacons.ai/i/pricing)).
- **Creator Max extras:** Google Workspace, NFC card, white-glove onboarding ([pricing](https://beacons.ai/i/pricing)).
- **Conflict:** the help article says Free includes "5 link-in-bio pages", but the pricing page says 1 site × 1 page ([help](https://help.beacons.ai/en/articles/4695681) vs [pricing](https://beacons.ai/i/pricing)).

### 2. Profile page features
- **Design** ([help: design your page](https://help.beacons.ai/en/articles/4697153)):
  - 12 header layouts, preset themes plus a custom "rainbow" option
  - Image and **video backgrounds**, "over 1024 different fonts"
  - Block shape, shadow, outline and transparency
  - Tabs or hamburger navigation, store pop-ups, a toggle for the Beacons logo
  - Custom CSS isn't mentioned (unverified).
- **Layouts:** cards, carousels and image grids ([link-in-bio page](https://beacons.ai/i/app-pages/link-in-bio)).
- **Blocks** ([help collection](https://help.beacons.ai/en/categories/1086529-beacons-link-in-bio-and-website-🔗)):
  - Links, Link Redirect
  - Video (YouTube, Vimeo, TikTok), YouTube Autopilot
  - Music (Bandcamp, YouTube Music, Spotify, SoundCloud), Tours and Events (Bandsintown, Seated)
  - Email and SMS form, Lead Magnet, Follower Counts, Substack, Media Kit
  - Store, Support (tips), TikTok Shopping
  - Text, Image, Spacer, NFT embed
  - Apple Wallet pass for the page
- **Added in Aug 2026:** countdown timer block and copyable discount codes ([whats-new](https://beacons.ai/i/whats-new)).
- **Scheduling:** "Set a link to appear or disappear at a date and time you choose" ([link-in-bio page](https://beacons.ai/i/app-pages/link-in-bio)). Plan gating not stated.
- **Animation:** "animated text" ([link-in-bio page](https://beacons.ai/i/app-pages/link-in-bio)). Spotlight-style link animation isn't documented (unverified).
- **Social icons:** "as many social icons as you are active on" ([help](https://help.beacons.ai/en/articles/4697153)).
- **Custom domains:** Creator+ ([link-in-bio page](https://beacons.ai/i/app-pages/link-in-bio)), with a 6-article help collection ([help](https://help.beacons.ai/en/)).
- **SEO:** "advanced SEO" on Creator ([pricing](https://beacons.ai/i/pricing)).
- **Locked and sensitive links:** "Gate an individual Link in Bio link with a sensitive-content warning, an age check, or a password" (Oct 27, 2026) ([whats-new](https://beacons.ai/i/whats-new)).
- **Tracked share link per card:** "Every Link in Bio card has a tracked share link" (Oct 6, 2026) ([whats-new](https://beacons.ai/i/whats-new)).
- **Archive:** archive a link and keep its click history; move links between blocks without losing clicks (Aug 2026) ([whats-new](https://beacons.ai/i/whats-new)).
- **Cookie banner:** creators can enable one for GDPR ([search result pointing to help](https://help.beacons.ai/en/articles/5229249)) (unverified detail).
- **Not found:** QR for profile and verified badges (unverified).

### 3. Commerce and monetization
- **Store:** unlimited digital products on all plans ([pricing](https://beacons.ai/i/pricing)).
- **Courses and memberships:** unlimited with video hosting on Creator Plus+. Quarterly memberships added Nov 2026; course access time limits Aug 2026 ([pricing](https://beacons.ai/i/pricing); [whats-new](https://beacons.ai/i/whats-new)).
- **Appointments:** booking, with date blocking ([whats-new](https://beacons.ai/i/whats-new)).
- **Checkout:** order bumps and custom URLs on Creator Plus ([help pricing](https://help.beacons.ai/en/articles/4695681)); Buy Now Pay Later on Creator Plus ([pricing](https://beacons.ai/i/pricing)).
- **Other selling:** Support (tips) block; TikTok Shopping; Coming Soon products with waitlists ([help collection](https://help.beacons.ai/en/categories/1086529-beacons-link-in-bio-and-website-🔗); [whats-new](https://beacons.ai/i/whats-new)).
- **Brand side:** Brand Commission Affiliate (new), Brand Collabs, a media kit with live stats, a rate Pricing Calculator, an AI Brand-Deal Inbox ([help](https://help.beacons.ai/en/); [whats-new](https://beacons.ai/i/whats-new)).
- **Fees:** 9% on Free and Creator, 0% on Plus and Max, applied to store and affiliate commissions ([pricing](https://beacons.ai/i/pricing)).

### 4. Audience
- **Built-in email marketing:**
  - Broadcasts, automations, welcome flows, post-purchase automations (Plus and Max, Nov 2026)
  - Audience Manager; brands that unlock your media kit are added as leads ([pricing](https://beacons.ai/i/pricing); [whats-new](https://beacons.ai/i/whats-new))
- **Capture:** email and SMS forms ([help](https://help.beacons.ai/en/articles/4697537); [link-in-bio page](https://beacons.ai/i/app-pages/link-in-bio)).
- **Integrations:**
  - Zapier webhooks for email and SMS ([help collection](https://help.beacons.ai/en/categories/1086529-beacons-link-in-bio-and-website-🔗))
  - Mailchimp sync and import ([help: Mailchimp import](https://help.beacons.ai/en/articles/4703553))
  - Flodesk (Aug 2026) ([whats-new](https://beacons.ai/i/whats-new))
  - Kit, per Beacons' compare page ([compare](https://beacons.ai/i/compare/beacons-vs-linktree))
  - Shopify product import ([help](https://help.beacons.ai/en/articles/4699457))
  - Klaviyo and Google Sheets: not found (unverified).
- **Smart Reply:** Instagram keyword DMs with email capture inside the DM and follow-up DMs ([whats-new](https://beacons.ai/i/whats-new)).

### 5. Analytics
- **Metrics** ([help: Insights - Traffic](https://help.beacons.ai/en/articles/4698753)):
  - Views, clicks and CTR
  - "Traffic In" sources and "Traffic Out" destinations
  - Ranges: 7 days, 30 days, lifetime
  - Clicks can't be reset, your own test clicks are counted, data refreshes in up to 30 minutes
  - Location, device and bot filtering aren't documented.
- **2026 additions** ([whats-new](https://beacons.ai/i/whats-new)):
  - Oct 21: an All-time view with CSV export, and product clicks linked to orders.
  - Dec 5: which traffic sources drive buyers.
- **Pixels and GA:** GA tracking ID and Facebook Pixel help articles exist ([help collection](https://help.beacons.ai/en/categories/1086529-beacons-link-in-bio-and-website-🔗)). The pricing page gates FB, TikTok and Pinterest pixels to Creator Plus+ ([pricing](https://beacons.ai/i/pricing)).
- **Privacy** ([privacy policy, effective 2024-08-19, page dated 2025-11-22](https://beacons.ai/i/beacons-privacy-policy)):
  - Collects "IP address, unique identifiers (including identifiers used for advertising purposes)", plus city- or state-level location, cookies, local storage and web beacons.
  - Uses Google Analytics. Does "not respond to 'Do Not Track'".
  - CCPA: does not "sell" or "share".
  - No retention periods given.
  - The [cookie notice](https://beacons.ai/i/cookie-notice) describes advertising cookies (search snippet).

### 6. AI, creator tools, mobile
- **Beam, the AI teammate** (May 1, 2026; all plans, Free included), per [whats-new](https://beacons.ai/i/whats-new) and [pricing](https://beacons.ai/i/pricing). Beam can:
  - Edit link-in-bio photos, colors, fonts and share previews
  - Edit the store and discount codes
  - Draft and schedule email broadcasts
  - Build charts of views, clicks and sales
  - Edit websites, with changes applied only after you confirm
  - Turn one video into a week of posts
  - Run a brand-deal inbox
  - Use MCP tool connections, voice requests and memory
- **2025 AI:** AI onboarding sidekick (Oct 2025), natural-language edits to page, store and email (Sep 2025), AI-first home screen (Sep 2025) ([whats-new](https://beacons.ai/i/whats-new)).
- **Mobile:** whats-new mentions web, Mac summaries and mobile flows. A dedicated app listing wasn't checked (unverified).

### 7. Notable launches 2025–2026
From [whats-new](https://beacons.ai/i/whats-new):
- **2025:**
  - Mar: affiliate collections
  - Jul: Threads, LinkedIn and Pinterest stats
  - Aug: Notifications center
  - Sep–Oct: AI edits and AI onboarding
- **2026:**
  - Jan: AI Brand-Deal Inbox
  - May: Beam
  - Aug: countdown block, Flodesk, waitlists, Instagram feed auto-sync, archive with history
  - Sep: Beam edits the link-in-bio
  - Oct: tracked share links, All-time analytics plus CSV, gated (password, age, sensitive) links
  - Nov: quarterly memberships, post-purchase automations
  - Dec: video-to-posts, sources that drive buyers

### 8. Weaknesses
- **9% fee** on Free and Creator sales and affiliate commissions ([pricing](https://beacons.ai/i/pricing)).
- **Branding removal costs $30/month** (Creator Plus) ([pricing](https://beacons.ai/i/pricing)).
- **Pixels gated to Creator Plus** ([pricing](https://beacons.ai/i/pricing)).
- **Low email caps** on lower tiers (50 and 500 sends) ([pricing](https://beacons.ai/i/pricing)).
- **Thin analytics docs:** test clicks are counted, clicks can't be reset, no location or device breakdowns documented ([help](https://help.beacons.ai/en/articles/4698753)).
- **Inconsistent docs:** page counts differ between help and pricing.
- **Ad-oriented privacy:** advertising identifiers, Google Analytics, ignores DNT ([privacy](https://beacons.ai/i/beacons-privacy-policy)).
- **Product sprawl:** the product has grown into a broad AI suite.

---

## Stan Store (adjacent)

### 1. Plans and pricing
- **Creator:** $29/month or $300/year. **Creator Pro:** $99/month or $948/year ([Stan pricing blog, updated 2026-07-22](https://stan.store/blog/stan-store-pricing/)).
- **No free plan;** 14-day trial (same).
- **0% Stan fees** on both plans. Stripe or PayPal processing applies (same).

### 2–5. Features
All from the [same post](https://stan.store/blog/stan-store-pricing/):
- **Creator:**
  - Storefront with 11 link-in-bio templates, landing pages, external and affiliate links
  - Booking and calendar, unlimited courses, subscriptions, community
  - Lead magnets and email collection
  - AutoDM for Instagram
  - Store, product and course analytics
- **Creator Pro:**
  - Discount codes, upsells and order bumps
  - Afterpay and Klarna, affiliate management
  - Email broadcasts and flows, contact import
  - Meta, Google, Pinterest and TikTok pixels

### 6–7. AI and launches
- **Stanley:** an AI "Head of Content" that learns the creator's voice and writes scripts and captions ([blog](https://stan.store/blog/stanley/)).
- **Stanley Studio:** AI video editor, Aug 2026 ([blog](https://stan.store/blog/stanley-studio/)).
- **Stan Store updates (unverified):** search results described June 2026 order-bump and funnel updates on [Features and Updates](https://stan.store/blog/category/features-and-updates/). That page wasn't read.

### 8. Weaknesses
- No free tier, $29 minimum ([pricing blog](https://stan.store/blog/stan-store-pricing/)).
- Pixels and email broadcasts need the $99 Pro plan (same).
- Commerce-first, so link-page customization is limited to templates (same).

---

## Carrd (adjacent)

### 1. Plans and pricing
Annual billing, from [carrd.com/pro](https://carrd.com/pro):

| Plan | Price per year | Sites | What it adds |
|---|---|---|---|
| Pro Lite | $9 | 3 | Removes branding; "Premium URLs" but no custom domain, forms, embeds or analytics |
| Pro Standard | $19 | 10 | Custom domain, forms (including payment forms), embeds, widgets, third-party analytics such as GA |
| Pro Plus | $49 | 25 | "Advanced Forms" and password protection |

- Each family also comes in larger site-count tiers, up to 1,000 sites.
- No Carrd transaction fee was found on the page (unverified).

### 2–8. Notes
- **Page builder, not a link-in-bio app:** maximum design freedom; no built-in click analytics. Analytics means "a supported third-party provider like Google Analytics" ([carrd.com/pro](https://carrd.com/pro)).
- **Price:** $19/year for a custom domain is the cheapest custom-domain bio page found.
- **Weaknesses:** no native analytics, audience CRM or commerce dashboard. Password protection is only in Plus (same).

---

## How short links and bio pages overlap

### Link-in-bio products that also shorten links
- **Linktree: yes, with tr.ee.**
  - Unlimited links that "do not expire", a free QR per link, real-time click stats "without relying on cookies" ([link shortener page](https://linktr.ee/products/link-tools/link-shortener)).
  - Created from a link's **Share** menu or Tools; the back-half is editable; channels and tags show where clicks came from ([help: tr.ee](https://linktr.ee/help/en/articles/8133719-how-to-shorten-and-share-links-with-tr-ee-links)).
  - Analytics live in Linktree Insights (Individual Link Insights), so data is partly shared with the profile (same).
  - Domain is fixed to tr.ee; no custom domains.
- **Beacons: partial.** "Every Link in Bio card has a tracked share link" (Oct 2026) ([whats-new](https://beacons.ai/i/whats-new)). These are per-card tracked links, not a general-purpose shortener.
- **Bio.link, Stan, Carrd:** no shortener found (unverified).

### Short-link products that offer bio pages

| Product | Bio-page feature | Limits / tiers | Domain | Shared analytics? |
|---|---|---|---|---|
| **Bitly** | "Bitly Pages" / Link-in-bio | Free 2 pages (Bitly-branded, ads, no data history); Core $10/mo (annual) 5 pages; Growth $29 10; Premium $199 20 ([pricing](https://bitly.com/pages/pricing)) | Complimentary custom domain from Core ([pricing](https://bitly.com/pages/pricing)); custom back-half editable ([blog](https://bitly.com/blog/bitly-redirect/)) | Yes: links, QR codes and Pages are managed on the "Bitly Connections Platform", and data history covers all three ([landing](https://bitly.com/pages/landing/link-in-bio); [pricing](https://bitly.com/pages/pricing)). History: 30 days (Core), 4 months (Growth), 1 year (Premium) |
| **Rebrandly** | "Link Gallery" | Free 1 (watermark), Essentials 3, Professional 4, Growth 11 ([pricing](https://www.rebrandly.com/pricing)); logo removal on Essentials+ ([linkgallery](https://www.rebrandly.com/linkgallery)) | Hosted as a microsite "directly on your domain"; free plan includes 1 custom domain ([linkgallery](https://www.rebrandly.com/linkgallery); [pricing](https://www.rebrandly.com/pricing)) | Per-link clicks, sources, devices and demographics ([linkgallery](https://www.rebrandly.com/linkgallery)). Whether this merges with short-link reports isn't stated. History: 30 days (Free) to 1 year (Growth) ([pricing](https://www.rebrandly.com/pricing)) |
| **Short.io** | "Posts" (link-in-bio content pages) and "Link bundles" | No per-plan cap, counts against storage (10 MB free to 200 GB) ([pricing](https://short.io/pricing)) | On your own short domains (5 free domains) ([pricing](https://short.io/pricing)) | Same dashboard implied; not explicit (unverified) |
| **Dub** | None | Pricing lists only an "AI landing page generator" for partner recruiting ([dub.co/pricing](https://dub.co/pricing)). Link-in-bio was a stated roadmap item in older posts ([blog](https://dub.co/blog/launch-week-recap)) | – | – |

**Takeaway:** nobody offers a deeply integrated short-link platform and creator-grade bio page on one custom domain with unified, privacy-first analytics.
- Linktree has both, but no custom domains, and its analytics are cookie/IP-based in its privacy notice (though the tr.ee page claims cookieless).
- Bitly integrates them, but its bio pages are basic and capped (2–20).
- Rebrandly and Short.io bio pages are add-ons.

---

## Cross-product observations

### Table stakes (everyone has, or a challenger must have)
- **Basics:** unlimited links, drag reorder, themes with fonts and colors, social icons, embeds (YouTube, Spotify, TikTok), email capture block, mobile-friendly page.
- **Analytics:** views, clicks and CTR at minimum ([Linktree](https://linktr.ee/help/articles/5434178-understanding-your-insights); [Beacons](https://help.beacons.ai/en/articles/4698753)).
- **Scheduled links** with start and end times ([Linktree](https://linktr.ee/help/en/articles/5434174-schedule-links-on-your-linktree); [Beacons](https://beacons.ai/i/app-pages/link-in-bio)).
- **Sensitive and age-gated content.** Linktree has profile and per-link controls; Beacons added per-link gates in Oct 2026 ([Linktree](https://linktr.ee/help/articles/5434166-sensitive-content-labels); [Beacons](https://beacons.ai/i/whats-new)).
- **Password-locked links** ([Linktree Lock](https://linktr.ee/features.md); [Beacons](https://beacons.ai/i/whats-new)).
- **Redirect mode:** send the whole profile to one link temporarily ([Linktree](https://linktr.ee/help/articles/5434173-prioritize-link); [Beacons Link Redirect](https://help.beacons.ai/en/articles/4696513)).
- **QR code for the profile** ([Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **SEO meta title and description**, on paid plans ([Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview); [Beacons](https://beacons.ai/i/pricing)).
- **AI assistance is now expected.** Linktree has Enhance, Suggested Titles, Insights Chat and MCP; Beacons has Beam; Bio.link has a visitor AI assistant; Stan has Stanley.

### Rare or differentiating features
- **Linktree MCP server** for AI agents, Premium only ([help](https://linktr.ee/help/articles/15551042-manage-linktree-ai-tools)). Ruka could ship an MCP or API on a cheap or free tier.
- **Video backgrounds and 1024+ fonts** (Beacons) ([help](https://help.beacons.ai/en/articles/4697153)); video profile pictures (Linktree Pro) ([blog](https://linktr.ee/blog/smarter-design-tools)).
- **Smart Links** that open the visitor's preferred app (Linktree) ([features.md](https://linktr.ee/features.md)). This overlaps with deep linking, which Bitly gates to Premium ([Bitly pricing](https://bitly.com/pages/pricing)).
- **Countdown block** (Beacons) ([whats-new](https://beacons.ai/i/whats-new)).
- **Archive that keeps click history,** and moving links without losing stats (Beacons) ([whats-new](https://beacons.ai/i/whats-new)).
- **Apple and Google Wallet passes / contact cards** ([Linktree](https://linktr.ee/features.md); [Beacons](https://help.beacons.ai/en/articles/4697473)).
- **Per-link tracked share links and channel/tag attribution** ([Beacons](https://beacons.ai/i/whats-new); [Linktree tr.ee](https://linktr.ee/help/en/articles/8133719-how-to-shorten-and-share-links-with-tr-ee-links)). This is natural for Ruka, which is a shortener first.
- **Custom CSS:** not documented by Linktree, Beacons or Bio.link (unverified). Carrd is the only "design freedom" option ([carrd.com/pro](https://carrd.com/pro)).

### Pricey gates a challenger could give away
| Gate | Who charges | Source |
|---|---|---|
| Custom domain | Linktree doesn't offer it at all; Beacons Creator $10/mo; Bitly Core $10/mo annual; Bio.link paid | [Linktree](https://linktr.ee/help/articles/6571689-can-i-change-the-linktree-url-to-a-custom-domain), [Beacons](https://beacons.ai/i/pricing), [Bitly](https://bitly.com/pages/pricing) |
| Remove branding | Linktree Pro (about $17/mo, competitor-sourced); Beacons Creator Plus $30/mo | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview), [Beacons](https://beacons.ai/i/pricing) |
| Analytics history | Linktree 28 days free, lifetime only on Premium; Bitly free has no history | [Linktree](https://linktr.ee/help/articles/5434178-understanding-your-insights), [Bitly](https://bitly.com/pages/pricing) |
| Referrer, location and device breakdowns | Linktree Pro+; Bitly city/device on Premium $199/mo | [Linktree](https://linktr.ee/help/articles/5434178-understanding-your-insights), [Bitly](https://bitly.com/pages/pricing) |
| Analytics CSV export | Linktree Premium only | [Linktree](https://linktr.ee/help/articles/5434178-understanding-your-insights) |
| Custom fonts | Linktree Pro | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview) |
| SEO meta | Linktree Pro; Beacons Creator | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview), [Beacons](https://beacons.ai/i/pricing) |
| Link scheduling | Linktree Starter | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview) |
| Email-tool sync (Mailchimp, Kit, etc.) | Linktree Pro | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview) |
| Pixels / GA | Linktree Pro; Beacons Creator Plus; Stan Pro $99 | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview), [Beacons](https://beacons.ai/i/pricing), [Stan](https://stan.store/blog/stan-store-pricing/) |
| Multiple admins | Linktree Premium | [Linktree](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview) |
| Password pages | Carrd Pro Plus $49/yr | [Carrd](https://carrd.com/pro) |
| Sales fees | Beacons 9% below $30/mo; Linktree: no paid selling on Free and Starter | [Beacons](https://beacons.ai/i/pricing), [Linktree](https://linktr.ee/solutions/earn.md) |

### Privacy posture
- **Linktree** ([privacy](https://linktr.ee/s/privacy)): collects IP addresses, device IDs and city-level location; ad partners use cookies and pixels; no fixed retention. The tr.ee shortener page claims cookieless click stats ([shortener](https://linktr.ee/products/link-tools/link-shortener)). The claim on that page and the policy aren't fully aligned.
- **Beacons** ([privacy](https://beacons.ai/i/beacons-privacy-policy)): collects IP addresses and advertising identifiers; uses Google Analytics and web beacons; ignores DNT; no retention periods. It does claim no CCPA "sale" or "sharing". Creators can enable a cookie banner, which implies visitor-facing cookies.
- **Bio.link:** the policy couldn't be fetched (403).
- **Bot filtering:** no vendor documents it in user-facing analytics. Beacons openly counts creators' own test clicks ([help](https://help.beacons.ai/en/articles/4698753)). Rebrandly offers bot-vs-human reporting only on Enterprise ([search result on rebrandly.com](https://www.rebrandly.com/linkgallery)) (unverified detail).
- **Opening for Ruka:** a no-raw-IP, cookieless analytics stack with bots filtered and a published retention period would be unique in this set. It's also the honest version of what Linktree's tr.ee page markets. Pair it with free referrer, country and device breakdowns, which Linktree gates to Pro.
