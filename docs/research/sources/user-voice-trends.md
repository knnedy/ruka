# Ruka market research: user voice and trends (link management, QR, link-in-bio)

Researched 2026-12-21. Every quote is verbatim from the linked page, as returned by the fetch tool (short excerpts). Trustpilot pages were read as one page of about 20–24 reviews each, not full corpora, so **counts are sample counts**, not population shares.

## Method and limits (read first)

- **Read directly:** Trustpilot (Bitly ×3 pages, qr-code-generator.com, Linktree ×2 incl. 1-star filter, Short.io, Rebrandly, TinyURL, Dub, Beacons, Bio.link), Hacker News threads (6), Product Hunt (Dub), pricing pages (Bitly, Dub, Short.io, Rebrandly, Linktree via PricingSaaS), news (Ransom News, Malwarebytes, Cofense, Postmark, Firebase FAQ).
- **Could not read:** **Reddit is blocked for this agent** (search and fetch both refused), so there are no Reddit quotes. That is a real gap: r/smallbusiness, r/selfhosted and r/InstagramMarketing would add signal. **G2, Capterra, GetApp, TrustRadius all returned HTTP 403.** Inc.com (402) and TechSpot (403) also failed. Where I cite those sites, the claim comes from a search-engine summary, not a page I read, and it is marked **[search summary]**.
- **Bias warning:** Trustpilot skews negative for SaaS (people review when angry) and some profiles (Linktree) look invitation-driven and skew positive. Many "alternatives" articles are written by competitors. I flag vendor sources.
- **Single anecdote = [weak].**

---

## Complaints by product

### Bitly (Trustpilot 1.8/5 from 714 reviews on the UK page; [uk.trustpilot.com/review/bitly.com](https://uk.trustpilot.com/review/bitly.com))

Sample: about 60 unique reviews across three pages ([US p2](https://www.trustpilot.com/review/bitly.com?page=2), [UK p1](https://uk.trustpilot.com/review/bitly.com), [CA p4](https://ca.trustpilot.com/review/bitly.com?page=4)), 2025–Dec 2026. Approximate unique counts by theme (one review can hit several):

| Theme | ~Count | Representative verbatim quotes |
|---|---|---|
| **Interstitial ads / preview page on free links** | ~14 | "The shortened link takes you to a bitly page that looks super suspicious with a 99% drop off." (G C, Mar 2026, [US p2](https://www.trustpilot.com/review/bitly.com?page=2)); "Free Users Now Forced Through Ad Interstitials — No Clear Notice" (Lee G, Feb 2026, same); "artificial 10-second countdown screen and ad gate" (Mallam Yahai, Sep 2026, [UK p1](https://uk.trustpilot.com/review/bitly.com)); "Hostile paywall traps charity fundraiser!" (M J, Sep 2026, same); "then they added ad delays to my old links forcing me to upgrade" (Mark R., Jul 2025, [CA p4](https://ca.trustpilot.com/review/bitly.com?page=4)) |
| **Billing: auto-renewal with no reminder, refunds refused, annual lock-in** | ~14 | "They took €184.50 and hid behind a bot." (Emilia Egiazaryan, Apr 2026); "They will renew automatically. You do not get a reminder." (David, Sep 2026, [UK p1](https://uk.trustpilot.com/review/bitly.com)); "I was charged for an auto renew on an account that I haven't even logged into in a year" (The Waltons, Apr 2026, [US p2](https://www.trustpilot.com/review/bitly.com?page=2)); "Advanced subscription is only paid for annually, no monthly option." (Adaline Dorca, Jul 2026, UK p1) |
| **No human support (AI/bot only)** | ~13 | "Their support is AI. Zero customer support." (Daniel Linares, Apr 2026, US p2); "there is absolutely no way to talk to a human or get an email address" (Thierry De Vynck, Apr 2026, same); "No customer support for free users" (MM, Dec 2026, UK p1) |
| **Links suddenly broken / blocked as spam** | ~7 | "Awful they randomly block your links and make you look like you are a scammer" (Andrew Walter, Jul 2025, CA p4); "they had marked my link as spam" (fotiskaf, Aug 2026, UK p1); "Short URL worked inside the app, but didn't work after posting it publicly." (Don Turner, Aug 2026, UK p1); "Suddenly the URL does not work." (Gert Holmfred, Jul 2025, CA p4, about a `spoti.fi` branded link) |
| **Pricing too high vs. rivals / price hikes** | ~6 | "they charge 30 usd a month for tools any other competitor gives you for 8-10 usd." (Alejandro Pérez, Jun 2025, CA p4); "Price gouging without notice" (Kevin Yan, Nov 2026, UK p1); "will cost an extra USD 10 per month, for NO REASON!!!" (Cristiano Nogueira, Jul 2025, CA p4) |
| **Basic analytics paywalled / data lost** | ~4 | "I am migrating to a company that doesn't hide basic stats behind a paywall." (Dan, Mar 2026, US p2); "I lost 1 year of tracking data." (Frederic Simard, May 2025, CA p4) |
| **QR codes deactivated unless you pay** | 3 | "Pretends to be free: then deactivates your codes 7 days later and asks for a subscription to keep them open." (Adam, May 2026, US p2); "Bitly QR codes expire after a few weeks" (G Aronson, Nov 2026, UK p1); "they block it and ask you to pay if you want to continue using it" (Stjepan Dešković, Jul 2025, CA p4). Note: Bitly replies on the UK page point some of these users to **QRCG by Bitly** (qr-code-generator.com), which Bitly calls a separate product, so users are confusing the two Bitly-owned brands. |

**Notable 2025–2026 events**
- **Feb 2025: ads on free links.** HN thread "Bitly injecting ads into shortened links" (19 points; [HN 43049525](https://news.ycombinator.com/item?id=43049525)): "Links from non-paid users will get an interstitial." (deweller); "It's imgur all over again." (lupire); "Just use is.gd, it has lasted a long time without any enshittification." (xigoi). Bitly's own framing, seen only via search summary: ads let it "keep offering free plans at no cost" ([support.bitly.com](https://support.bitly.com/hc/en-us/articles/32874287800333-Why-are-there-ads-on-my-links)) [search summary].
- **Nov 14–15, 2026: old Bitly links hijacked.** Someone re-registered the back-halves of 2011-era Bitly links in Burger King, McDonald's and Donald Trump tweets. The Burger King link opened Wikipedia's list of Nazi concentration camps, and the McDonald's link opened the 9/11 article. Bitly said an issue "allowed bad actors to repurpose certain old, inactive links" and that it is "disabling the affected links", although its help pages say endings "cannot be re-used" ([Ransom News](https://ransomnews.com/burger-king-tweet-bitly-link-hijack-2026/); corroborated by [Malwarebytes, Nov 16 2026](https://www.malwarebytes.com/blog/news/2026/11/hijacked-bitly-links-turn-old-brand-posts-into-offensive-redirects)). HN: 381 points, 208 comments ([HN 50511395](https://news.ycombinator.com/item?id=50511395)): "Link shorteners that are outsourced are in my humble opinion an order of magnitude worse for the internet" (xp84); "running one from your own domain lets you own the 301 redirect permanently." (j45); "The whole issue could be resolved if bit.ly just actually did what they said rather than lie." (thrownaway561). **This is the biggest trust event of 2026 in this category and it is five weeks old.**
- **Spotify's `spoti.fi` (Bitly-run branded domain) links stopped working** with no redirect offered (Gert Holmfred, [CA p4](https://ca.trustpilot.com/review/bitly.com?page=4)) [weak, single review, but it shows the vendor lock-in risk even on branded domains].

### QR Code Generator Pro / qr-code-generator.com, i.e. "QRCG by Bitly" (Trustpilot **1.3/5 from 9,363 reviews**; [UK p2](https://uk.trustpilot.com/review/www.qr-code-generator.com?page=2))

The worst-rated product in the set by volume. Reviewers note it is run by Bitly Europe GmbH (formerly Egoditor). Sample of 24: **22 one-star**.

| Theme | Count (of 24) | Quotes |
|---|---|---|
| **"Free" codes die after the 7–30-day trial, so printed materials break** | 11 | "You create "free" QR codes but don't find out until 14 days later that you have to pay a monthly fee" (Ali Wright, Sep 2026); "Whilst in reality the codes only work for one week." (Barry Cohen, Oct 2026); "Thought I was creating a static QR code, but without being told or informed apparently I've created a "Dynamic" one" (TLuds, Feb 2026); "make any QR codes you have completely inoperable if you dont keep their plus plan" (Vaibhav Hans, Oct 2026) |
| **Monthly price shown, annual charged / unauthorised renewals** | 7 | "They show an $18.99 monthly subscription rate but then charge you for the entire year" (Adisyn Pyles, Sep 2026); "100€ a year for a freaking QR code is ridiculous." (Technik WoolFit GmbH, Sep 2026); "I'm not paying 96 EUR for a year just for one QR code." (David Kováč, Oct 2026) |
| **Can't cancel** | 5 | "I can't even cancel as there is no option to cancel on billing page." (Jameson, Oct 2026); "They ensured us they would stop charging. They charged us again." (Sean Choiselat, Oct 2026) |

- The pricing page says "Start with 14 days for free" and **does not say what happens to codes when the trial or plan ends** ([pricing](https://www.qr-code-generator.com/pricing/)).
- The same "dynamic-by-default, then hostage" pattern appears at other QR vendors on BBB Scam Tracker. One report says the code was available "for 5 days before a monthly subscription was required", and a complaint about QR.io says it "after 7 days deactivates them and requires a $35 per month subscription" ([BBB QR.io complaints](https://www.bbb.org/us/nd/fargo/profile/electronics-and-technology/qr-codeio-0704-1000073373/complaints)) [search summary]. A Trustpilot reply reports the company **refused to convert a dynamic code to static for a one-time fee** [search summary].
- **This is the most consistent, highest-volume pain in the whole category.**

### Linktree (Trustpilot 4.0/5 from 7,187 reviews, 9% one-star; [trustpilot p1](https://www.trustpilot.com/review/linktr.ee?page=1))

The overall score skews positive (support praise dominates recent 5-star reviews, which looks invitation-driven). 1-star sample of 20 ([1-star filter](https://www.trustpilot.com/review/linktr.ee?stars=1)):

| Theme | Count (of 20 one-star reviews) | Quotes |
|---|---|---|
| **Billing / surprise auto-renewal / can't cancel** | 11 | "My plan auto-renewed at CA$183.06 on Nov 13, 2026 without notice." (Educorock); "they will hold your design HOSTAGE." (Aeijm Amor, Dec 2026); "the cost of my plan keeps changing, and I'm not being informed about it." (Melissa, Jun 2026); "they got more greedy by permanently remove free access" (Emery Hayward, Aug 2026) |
| **Account bans / page disappears** | 3 | "my Pro subscription was ended and my public Linktree page disappeared entirely" (Alexander Jones, Sep 2026); "they just block me no reason" (Creativity, Nov 2026) |
| **Paying for broken features / poor value** | 2 | "I am actively paying for features that do not work." (Tim, Jun 2026) |

- **Pricing moves in 2026** (via [PricingSaaS change log](https://pricingsaas.com/companies/linktree)): Jul 3, social scheduling removed from all plans. **Oct 4, the Free plan lost selling** and Pro got 0% sell fees. Oct 26, Starter went from $8 to $9 a month and Pro from $15 to $17 (about +17%). Current prices: Starter $9, Pro $17, Premium $35 monthly, plus Growth $61 and Scale $249. **Branding removal is listed only on Premium** ([linktr.ee/s/pricing](https://linktr.ee/s/pricing)).
- Older seller-fee figures (Free 12%, Starter 9%) come only from competitor blogs ([Payhip](https://payhip.com/blog/linktree-alternatives/), [Stan](https://stan.store/blog/stan-store-vs-linktree/)) [search summary, unverified].
- A competitor claims Linktree's terms effective **Jul 5, 2026 include a generative-AI clause** letting content be processed to improve its AI ([search summary](https://payhip.com/blog/linktree-alternatives/)) [unverified, competitor source].
- HN sentiment on dependence: "depending on another single point of failure - as opposed to linking to a url you actually own - is what distresses me" ([HN search summary](https://news.ycombinator.com/item?id=40344518)) [search summary]. "Kind of useful but easily made obsolete once said social networks improve things." (gtirloni, [HN 37947577](https://news.ycombinator.com/item?id=37947577)).

### Beacons (Trustpilot **1.9/5 from 43 reviews**, 77% one-star; [au.trustpilot.com/review/beacons.ai](https://au.trustpilot.com/review/beacons.ai))

Sample of 18 negative reviews: **support 10, cancellation/downgrade/domain lock-in 7, fees 6, bugs 5, payouts 3, sign-up 3.**
- "BILLING 30$ per month just to not have their branding on my links..." (Invi, Mar 2026)
- "Affiliate payouts (~$728 / €600) have been marked as pending/processing for over one year." (SKR, Feb 2026)
- "After I canceled my subscription, they refused to release my artist website address." (Ferenc Fellner, Jun 2026). **This is domain/URL hostage-taking in link-in-bio.**
- "Paid features changed without notice." (Small Creator, Jan 2026)
- "I was never informed that it will take half of what you make" (Chocolate Flower, May 2026)
- "Go to JOINKLIQ, linktr.ee or Stan, both are cheaper with much better features." (Coneigh, Aug 2025)
- Beacons' own comparison page: 9% fee on Free and Creator, 0% on Creator Plus ($30/mo) ([beacons.ai compare](https://beacons.ai/i/compare/beacons-vs-stan-store)) [search summary].

### Bio.link (Trustpilot 3.8/5 from 32 reviews; [trustpilot](https://www.trustpilot.com/review/bio.link))

- **0 reviews in the last 12 months**, which suggests a stagnant or low-activity product [weak inference].
- "It's an OK service but missing a lot of features. The UI feels clunky and the price is too high." (Fitness Dana, Oct 2024) [weak].
- Related: **Hopp by Wix (link-in-bio) is shutting down.** Users are being migrated to Base44 and have 30 days from the migration email to back up their data ([Wix support](https://support.wix.com/en/article/hopp-by-wix-migrating-your-hopp-link-in-bio-to-base44)) [search summary]. A competitor says hopp.bio links work only until the shutdown, reportedly **Jan 13, 2027** ([Taplink](https://taplink.at/en/blog/hopp-by-wix-over.html)) [competitor source]. This is **link rot in link-in-bio**, a live switching moment right now.

### Short.io (Trustpilot 4.3/5 from 105 reviews; [ca.trustpilot.com/review/short.io](https://ca.trustpilot.com/review/short.io))

Generally liked: support is praised by name ("Nick got on it and had the certificate provisioned and my domain working the same morning."). Negatives (6 on the page):
- **Suspensions without warning**, 2: "no warning's, no announcement, nothing and poof all gone" (Sep 2026); "I appealed my case, but remained suspended." (Jul 2026)
- **Quota hit with no warning**, 1: "We moved all three of our short-link domains off Short.io because of this." (Dec 2026)
- **Billing confusion**, 2: "charged US$50 when I believed I had selected the US$5/month Hobby plan" (Jul 2026)
- Over the free-plan click quota, "Short.io continues collecting data but restricts your ability to see it." ([pricing FAQ](https://short.io/pricing)). That is an analytics-hostage pattern.
- TrustRadius cons: bulk tag editing and a hover preview of the destination were wanted ([TrustRadius](https://www.trustradius.com/products/short-io/reviews)) [search summary].

### Rebrandly (Trustpilot 3.3/5 from 208 reviews, 20% one-star; [trustpilot](https://www.trustpilot.com/review/rebrandly.com))

Of 11 negatives: **support 6, billing 3, links broken 3, downtime 3.**
- "replaced effective customer service with an AI assistant named Brandy." (Billy C, Jun 2026)
- "my 300 plus links are not working for the second time this week." (Mike K, Aug 2026)
- "I've had more downtime with your service than with any other provider." (AC, Nov 2025)
- "They don't block URLs of abusers anymore" (Will, Dec 2025) [weak]
- "There's no option to delete my account with them." (Thomas, Feb 2026). A GDPR-flavoured complaint [weak].
- Capterra, per search summary: "they've consistently downgraded the account tiers, making this service much more expensive." ([Capterra](https://capterra.com/p/166180/Rebrandly/reviews/)) [search summary; page 403].

### TinyURL (Trustpilot 3.5/5 from 133 reviews; [trustpilot](https://www.trustpilot.com/review/tinyurl.com))

Low signal: 8 of 20 visible reviews were about other businesses. On-topic: "So slow and unrelible" (Jul 2026), "they block your account as soon as the money for the subscription is automatically debited" (Jun 2026) [weak]. Historically, TinyURL routed via VigLink, which set cookies (2021, [ylukem](https://ylukem.com/blog/url-shorteners-set-ad-tracking-cookies)).

### Dub (Trustpilot 2.6/5 from 27 reviews; [ca.trustpilot.com/review/dub.co](https://ca.trustpilot.com/review/dub.co); Product Hunt 5.0 from 24 reviews, [PH](https://www.producthunt.com/products/dub/reviews))

- **Link product: loved.** "I used Bitly previously and after logging into Dub once, I knew this was going to make my life 10x better." (Jul 2024); "I transferred all my links (over 5,000) from Rebrandly to Dub." (Mar 2024); "The ability to update links on the fly through their dashboard is a total game-changer" (Jun 2024).
- **Every recent 1-star (6 since Oct 2025) is about Dub Partners or affiliate payouts, not links.** "I got 4 withdrawals from affiliates that will never come to my Bank account" (Dec 2025); "I am extremely disappointed with my experience with Dub Partners." (Dec 2025); "They just do wrong calculations" (Oct 2026, an event-billing dispute). **Moving into payouts brings payout-support complaints**, the same pattern as Beacons and Linktree.
- Cons per review aggregators: free plan capped at 25 links and 1K events, Pro "expensive", and a "steep jump" between tiers ([search summary](https://www.g2.com/products/dub/reviews)) [search summary; G2 403].
- HN on self-hosting Dub: "its deployment is more complicated and relies on multiple platforms." (ccbikai, [HN 40843683](https://news.ycombinator.com/item?id=40843683)).

### Google goo.gl (shutdown) and Firebase Dynamic Links

- Google planned to 404 all goo.gl links after **Aug 25, 2025**. On Aug 1, 2025 it **partially reversed**: links "still embedded in countless documents, videos, and posts" that showed activity in late 2024 survive, while links already showing a deactivation notice die ([Google Developers Blog](https://developers.googleblog.com/en/google-url-shortener-links-will-no-longer-be-available/); [Engadget](https://www.engadget.com/big-tech/some-googl-urls-will-live-to-fight-another-day-183508123.html)) [search summary]. The "actively used" threshold is undocumented.
- Scholarly fallout: one 2017 paper cites 26 goo.gl URLs, and an extrapolation puts "at least 4,000" lost scholarly goo.gl URLs ([WS-DL blog, Aug 2025](https://ws-dl.blogspot.com/2025/08/2025-08-10-who-cares-about-all-those.html)) [search summary; extrapolation].
- Blogger reaction: "any URL that you don't control yourself is dependent on at least one other person or organisation." ([statusq.org](https://statusq.org/archives/2025/07/26/)).
- **Firebase Dynamic Links:** the official FAQ (read today) says "On January 11th, 2027, Firebase Dynamic Links will shut down." ([Firebase FAQ](https://firebase.google.com/support/dynamic-links-faq)). Older Firebase pages and AppsFlyer said Aug 25, 2025, so the date appears to have been extended. **Shutdown is about three weeks away.** Google offers "no direct replacement". Bitly already publishes a migration guide ([dev.bitly.com](https://dev.bitly.com/docs/tutorials/migrate-firebase-links-to-bitly/)).

---

## Most-wanted missing features

Ranked by how often the need showed up across sources (complaints read as unmet needs plus explicit requests). Counts are rough tallies from the samples above.

1. **Links/QR codes that never die or get held hostage: honest static vs. dynamic, and a "your codes keep working if you stop paying" guarantee** (~25+ mentions: QRCG 11+, Bitly QR 3, BBB reports, Beacons domain hostage, Linktree "design HOSTAGE"). Users want to know up front whether a code is dynamic, and want a one-time "freeze to static/permanent" option ([QRCG Trustpilot](https://uk.trustpilot.com/review/www.qr-code-generator.com?page=2), [BBB](https://www.bbb.org/us/nd/fargo/profile/electronics-and-technology/qr-codeio-0704-1000073373/complaints) [search summary]).
2. **No interstitials/ads, direct 301 redirects even on free** (~14 Bitly reviews plus the HN thread). "it does not open directly for customers." ([US p2](https://www.trustpilot.com/review/bitly.com?page=2)). Competitors now market "no ads ever" ([Cuttly](https://cutt.ly/resources/blog/no-ads-on-short-links-cuttly)) [vendor].
3. **A real human support channel and transparent billing: monthly option, renewal reminders, self-serve cancel, receipts** (~40 mentions across Bitly, QRCG, Linktree, Beacons, Rebrandly). "they refuse to issue a receipt that is required for my accounting team." (Pinch Valve, [US p2](https://www.trustpilot.com/review/bitly.com?page=2)).
4. **Basic analytics on free/cheap plans, with no data loss on plan changes** (Bitly ×4, Short.io FAQ, Dub retention tiers). "Access to basic information such as the analytics of your link are behind a paywall" (taylor b., [US p2](https://www.trustpilot.com/review/bitly.com?page=2)).
5. **Own your domain and your data: free custom domain, full export, painless migration** (HN 50511395 thread ×5+, statusq, Bitly export paywalled). "Just use something like go.(mycompany).com/slug" (xp84, [HN](https://news.ycombinator.com/item?id=50511395)). Free Bitly accounts reportedly **cannot export links** ([lc.cx help](https://lc.cx/en/help/how-do-i-export-short-links-bitly)) [search summary]. Bitly: on a custom-domain change, old links "will eventually stop working" [search summary].
6. **Warnings before limits and suspensions, plus a clear appeal path** (Short.io ×3, Linktree bans ×3, Bitly spam blocks ×3). "We moved all three of our short-link domains off Short.io because of this." ([Short.io TP](https://ca.trustpilot.com/review/short.io)).
7. **Link-in-bio without a commission or branding tax: branding removal on cheap tiers, 0% fees** (Beacons ×6, Linktree Premium-only branding removal, HN zero-commission launches). "$30 a month 😭" (Lewis, [Beacons TP](https://au.trustpilot.com/review/beacons.ai)).
8. **Built-in UTM builder and campaign analytics** (HN 32939407: "build UTM tags in the product, and pull analytics on them." foxbee, [HN](https://news.ycombinator.com/item?id=32939407)) [weak, single explicit request; widely standard in Dub, Bitly paid].
9. **Bot/scanner-filtered click counts** (marketer forums: email security scanners click every link, and shortened links are suspected triggers; [Adobe community](https://experienceleaguecommunities.adobe.com/adobe-marketo-engage-general-27/massively-inflated-clicks-march-2026-249657), [Suped](https://www.suped.com/email-deliverability/answers/why-am-i-seeing-inflated-clicks-in-my-esp-reporting-due-to-bot-activity)) [search summary]. Dub reviewer values "click reporting accuracy" ([PH](https://www.producthunt.com/products/dub/reviews)).
10. **Public, verifiable destination preview (append "+" or similar)** for recipients' trust (HN: "add "+" at the end of any bit.ly link", midspectrum; "you hide URL's that I can click on and have no idea where I end up." Moru, [HN 25624112](https://news.ycombinator.com/item?id=25624112)). Short.io TrustRadius: hover-to-see destination [search summary].
11. **Open-in-app deep links** (Instagram's in-app browser stops Universal Links firing, so shoppers land in a browser, not the Amazon/YouTube app; [Linkly](https://linklyhq.com/support/open-in-app), [Airbridge](https://www.airbridge.io/en/blog/deep-link-opened-in-social-app-browser-what-breaks)) [vendor sources]. Firebase Dynamic Links' exit adds demand.
12. **Bulk editing / tags management, editable destinations** (Short.io TrustRadius bulk tag editing [search summary]; Dub: "update links on the fly"; HN: "the redirect address of the sent link can be modified" ccbikai).
13. **Account deletion / GDPR self-service** (Rebrandly ×1 [weak]).

---

## Trust, abuse and deliverability

**Shared shortener domains hurt delivery and reach**
- **Email:** Postmark found Gmail blocking messages with "Our system has detected that this message is suspicious due to the nature of the content and/or the links within." The common factor was free shorteners, "most commonly bit.ly". Delivery recovered after links were unshortened ([Postmark, 2021](https://postmarkapp.com/blog/url-shorteners-hurt-gmail-deliverability-quite-a-bit)). Moosend (2024) says "Gmail blocks consistently" mail containing shorteners ([Moosend](https://moosend.com/blog/gmail-blocking-url-shorteners/)) [anecdotal, vendor]. The standard advice is a **branded short domain whose reputation you build yourself** ([Suped](https://www.suped.com/email-deliverability/answers/are-url-shorteners-like-bitly-bad-for-email-deliverability)) [search summary].
- **HN:** "the links were flagged by gmail as being dangerous." (gnicholas, [HN 32939407](https://news.ycombinator.com/item?id=32939407)); "If you are sending automated sms, to around phone carrier blocking people use bit.ly" (ransom1538, same). In SMS, shorteners are used *both* to dodge and to trigger filters.
- **Social:** Facebook blocked Bitly's j.mp domain in 2010, citing that >70% of j.mp links were spam ([TechCrunch](https://techcrunch.com/2010/12/23/facebook-appears-to-be-blocking-all-bit-ly-operated-j-mp-links)). Meta's filters evaluate every redirect hop and can block a URL, subdomain or whole domain ([Linkly](https://linklyhq.com/support/facebook-community-standards)) [search summary]. A Rite.ly help article (Sep 2025) says FB and LinkedIn block its short links ([Rite.ly](https://help.ritekit.com/en/article/why-are-posts-going-out-without-ritely-link-shortening-1a6epb7/)) [weak, single vendor].
- **Bitly's own anti-abuse filtering misfires on legit users** (Trustpilot ×3, above).

**Phishing via shorteners and link-in-bio**
- Cofense (Nov 2025; Jul 2024–Jun 2025 data) names **t.ly, TinyURL, Rebrand.ly, is.gd, goo.su, qrco.de**. 28% of campaigns using them delivered malware, and qrco.de campaigns were ~96% credential phishing. Key point: "Many shortened URL services are free or offer a free trial", so new accounts are easy to open, and **click analytics help attackers profile targets** ([Cofense](https://cofense.com/blog/the-6-url-shorteners-you-didn-t-know-were-helping-hackers)).
- Abnormal AI: of phishing attacks that use redirects, **10.2% rely on link shorteners** (H2 2025, ~800K attacks) ([Abnormal](https://abnormal.ai/blog/2026-attack-landscape-report-phishing)) [search summary].
- Linktree pages are abused to host credential-phishing redirects ([Avanan](https://avanan.com/blog/phishing-links-via-linktree), [KnowBe4](https://blog.knowbe4.com/phishing-for-credentials-linktree)) [search summary].
- **QR "quishing":** FTC alert, Sep 2026: "See a QR code parked somewhere? Don't scan it…yet" ([FTC](https://www.consumer.ftc.gov/consumer-alerts/2026/09/see-qr-code-parked-somewhere-dont-scan-ityet)). Fake stickers were found on 150 San Clemente meters [search summary]. UK: 784 quishing reports and ~£3.5M losses, Apr 2024–Apr 2025 ([CloudSEK](https://www.cloudsek.com/knowledge-base/top-phishing-attack-trends)) [search summary].
- **Link takeover / slug reuse:** the Bitly hijack (above), plus a similar memecoin hijack in Feb 2025 reported in the same article ([Ransom News](https://ransomnews.com/burger-king-tweet-bitly-link-hijack-2026/)).

**How users react**
- Move to **owned domains / in-house shorteners**: "Have been trying to advocate for an in-house URL shortener since I joined" (emsixteen); "one can have a short-url service in the same domain" (citrin_ru) ([HN 50511395](https://news.ycombinator.com/item?id=50511395)).
- **Abandon shorteners entirely**: "Great time to stop using URL shorteners." (ceejayoz, [HN 43049525](https://news.ycombinator.com/item?id=43049525)); "Don't shorten URLs if you don't have to because if the shortener ceases working your link is dead." (ohadron, [HN 40843683](https://news.ycombinator.com/item?id=40843683)).
- **Builders' warning:** "The problem domain for link shorteners is one of anti-spam and abuse." (overshard); "your service will be (ab)used for linking to malware, pirated content, porn." (TonyTrapp) ([HN 32939407](https://news.ycombinator.com/item?id=32939407)).

---

## Privacy sentiment

- **Tracking cookies on redirects** are a long-running HN grievance: "URL shorteners set ad tracking cookies" got 497 points (2021; [HN 25624112](https://news.ycombinator.com/item?id=25624112)). t.co and bit.ly set cookies, and TinyURL routed via VigLink ([ylukem](https://ylukem.com/blog/url-shorteners-set-ad-tracking-cookies)). One shortener operator replied: "We do not set any cookies on redirects but do use cookies for authentication for users." (TimLeland). Privacy is a selling point technical users notice.
- "The tracking is the real reason for it in the majority of cases it is used IMHO." (freedomben, [HN 40843683](https://news.ycombinator.com/item?id=40843683)); "aggressive corporate tracking" (pluc, [HN 32939407](https://news.ycombinator.com/item?id=32939407)). **Skepticism of shorteners is partly skepticism of tracking.**
- Bitly's privacy policy: collects the clicker's "IP address and physical location", with an "IP masking procedure" mentioned ([Bitly privacy](https://bitly.com/pages/privacy)) [search summary]. Under GDPR an IP is usually personal data, so B2B buyers need a DPA ([u2l.ai](https://u2l.ai/blog/gdpr-link-tracking)) [vendor].
- Self-hosters ask to strip third-party analytics: Kutt issue "Disable Google Analytics" ([kutt#461](https://github.com/thedevs-network/kutt/issues/461)) and "non Google alternatives" ([kutt#235](https://github.com/thedevs-network/kutt/issues/235)) [weak, 6 reactions each].
- Open-source trust caveat: "How do we know the code that is running on the service is the same as the open source code?" (jedberg, [HN 32939407](https://news.ycombinator.com/item?id=32939407)).
- **Regulation:**
  - EU Digital Omnibus: the Nov 2025 proposal moved cookie rules into the GDPR (Art. 88a). Later 2026 Council drafts returned them to ePrivacy Art. 5(3) with a short list of consent exemptions, **including audience measurement, extended to commissioned third parties if aggregated and anonymised** (April 2026 text). Not final ([Osborne Clarke](https://osborneclarke.com/insights/digital-omnibus-reshapes-eu-cookie-rules-leaves-banner-fatigue-largely-intact), [Heuking](https://www.heuking.de/en/news-events/newsletter-articles/detail/cookie-consent-under-the-digital-omnibus-planned-changes-and-technical-implementation.html), [Taylor Wessing](https://www.taylorwessing.com/de/global-data-hub/2026/the-digital-omnibus-proposal/gdh---the-digital-omnibus---cookies)) [search summary; provisional]. **Implication: aggregated, cookieless click measurement is the design most likely to stay consent-free.**
  - US: ~20 state comprehensive privacy laws in effect in 2026. Indiana, Kentucky and Rhode Island started Jan 1, 2026, with more in 2027 ([IAPP](https://iapp.org/news/a/new-year-new-rules-us-state-privacy-requirements-coming-online-as-2026-begins), [MultiState](https://www.multistate.us/insider/2026/10/28/twenty-four-states-now-have-comprehensive-consumer-privacy-laws)) [search summary].
- Market proof that privacy-first sells: Plausible (cookieless analytics) is bootstrapped and "solely funded by our 10,000+ paying subscribers" ([plausible.io/about](https://plausible.io/about)) [search summary].
- **Honest read:** mainstream SMB and creator reviewers almost never mention privacy. They complain about money and reliability. Privacy matters to developers, EU B2B buyers and HN-type early adopters, and it acts as a **trust amplifier**, not a primary purchase driver.

---

## Why people switch

| From → To | Trigger | Evidence |
|---|---|---|
| Bitly → Dub | Better UX, editable links, free custom domain | "I used Bitly previously and after logging into Dub once, I knew this was going to make my life 10x better."; "It's a great free alternative to bitly and even supports custom domains" ([Dub TP](https://ca.trustpilot.com/review/dub.co)); Alex Bass tried "Bitly, Short.io, and self-hosted options" before Dub ([PH](https://www.producthunt.com/products/dub/reviews)) |
| Rebrandly → Dub | Price + support | "I transferred all my links (over 5,000) from Rebrandly to Dub." ([Dub TP](https://ca.trustpilot.com/review/dub.co)); Dub ships a Rebrandly migrator ([Dub help](https://dub.co/help/article/migrating-from-rebrandly)) |
| Bitly → (unnamed) | Ads on free links, analytics paywall, price | 4 reviews on [CA p4](https://ca.trustpilot.com/review/bitly.com?page=4) say they're leaving, **none names the destination**; "when they start putting ads on free tier seems obsolete with all the options around" (Lethalone) |
| Bitly → Rebrandly | Features/price | "better features and more customization at a better price" ([Capterra](https://capterra.com/p/166180/Rebrandly/reviews/)) [search summary] |
| Short.io → elsewhere | Hit quota without warning | "We moved all three of our short-link domains off Short.io" ([TP](https://ca.trustpilot.com/review/short.io)) [weak] |
| Beacons → Linktree / Stan / others | Fees, support, payouts | "Go to JOINKLIQ, linktr.ee or Stan" ([Beacons TP](https://au.trustpilot.com/review/beacons.ai)) |
| Any hosted → self-hosted / own domain | Link rot, hijack, ads | YOURLS "for years without any issues" (srhngpr, [HN 32939407](https://news.ycombinator.com/item?id=32939407)); "I dumped bit.ly long ago, and have my own that I can control." (mig39, [HN 43049525](https://news.ycombinator.com/item?id=43049525)) |
| Hopp by Wix → (forced) | Product shutdown | [Wix support](https://support.wix.com/en/article/hopp-by-wix-migrating-your-hopp-link-in-bio-to-base44) [search summary] |
| Firebase Dynamic Links → Branch/AppsFlyer/Bitly | Forced shutdown, Jan 11 2027 | [Firebase FAQ](https://firebase.google.com/support/dynamic-links-faq) |

- **Switching costs:** links on vendor-owned domains (bit.ly) **can't be migrated**, only custom-domain links can ([BL.INK guide](https://www.bl.ink/blog/the-ultimate-guide-to-migrating-your-links-from-bitly), [BitlyEscape](https://github.com/Lazza/BitlyEscape)) [search summary]. Every competitor ships Bitly importers (Dub, Rebrandly, Short.io, T.LY), so import is table stakes.
- **Vendor-driven switching campaigns:** Rebrandly's "Break up with Bitly" promo offers "up to $10,000 off" plus free migration ([Rebrandly](https://www.rebrandly.com/landing/bitly-2025-promotion)) [vendor].
- **Open-source adoption signal** (GitHub stars, Dec 21 2026): dubinc/dub ~25.3K, YOURLS ~12.3K, Kutt ~11.3K, Shlink ~5.5K, LinkStack (self-hosted link-in-bio) ~4.0K. All actively maintained (via `gh api`).

---

## Market trends 2025–2026

1. **Free tiers squeezed and monetised.** Bitly's free plan is now 5 links and 2 QR codes a month, "With Ads" ([Bitly pricing](https://bitly.com/pages/pricing)). Linktree removed selling from Free (Oct 2026) and raised Starter/Pro ~17% ([PricingSaaS](https://pricingsaas.com/companies/linktree)). Dub's free plan is 25 links and 1K events. **The low end is being vacated**, which opens room for an honest free tier.
2. **Shortener → attribution/affiliate platform.** Dub repositioned as "link attribution" with Dub Conversions (Jan 2025) and Dub Partners (GA Aug 2025): **$10M in partner payouts in six months** (Dec 2025). Payout fees are 5% (Business/Advanced) and 3% (Enterprise) ([Dub pricing](https://dub.co/pricing); [TechCrunch](https://techcrunch.com/2025/01/16/dub-co-is-an-open-source-url-shortener-and-link-attribution-engine-packed-into-one/)). CB Insights lists a $30M Series A in May 2025 [unverified aggregator]. Downside: payout complaints dominate Dub's recent 1-star reviews.
3. **AI features are now standard at incumbents.** Bitly Assist (chat over analytics) and Weekly Insights launched Apr 2, 2026 for paid plans. There's an **"AI traffic" card estimating visits from AI assistants**, a hosted **Bitly MCP server** (OAuth 2.1, ~27 tools) for Claude/ChatGPT/Cursor, ChatGPT/Claude/Copilot integrations, and AI Performance Reports (Nov 2026) ([Bitly blog](https://bitly.com/blog/introducing-bitly-assist-weekly-insights/), [Bitly MCP](https://bitly.com/blog/bitly-mcp-announcement/)) [search summary]. Linktree has Insights Chat (Mar 2026) and Creator Index (Apr 2026) [search summary, Sacra]. Short.io meters "AI usage" by plan ($1–$100/mo; [Short.io pricing](https://short.io/pricing)). **No user review asked for AI features.** Demand is vendor-led.
4. **Link-in-bio → storefront / creator OS.** Stan is at ~$35–40M ARR and ~80–85K creators at $29/$99 with 0% fees ([Sacra](https://sacra.com/research/stan-store-in-bio/), [Contrary](https://research.contrary.com/report/stan)) [search summary]. Linktree: AI plus social commerce plus Instagram auto-replies. Beacons: email, store, 9% fee on low tiers.
5. **Platforms erode the bio link from both sides:**
   - **Instagram:** 5 bio links since 2023 ([TechCrunch](https://techcrunch.com/2023/04/18/instagram-takes-on-linktree-and-others-with-support-for-up-to-5-links-in-bio/)). **Nov 16, 2026: Amazon affiliate links in Reels (up to 30) and posts (20) for eligible US creators, no commission. Instagram says in-post product links get ~2× the clicks of bio links** ([RetailDive](https://retaildive.com/news/instagram-creators-add-amazon-affiliate-links-reels-posts/874889), [MediaPost](https://mediapost.com/publications/article/419481/instagram-allows-creators-to-add-amazon-affiliate.html)) [search summary]. Clickable caption links are in test for Meta Verified ($14.99/mo), capped at ~10 a month (Mar 2026, [PetaPixel](https://petapixel.com/2026/03/16/instagram-begins-testing-clickable-links-in-post-captions/)).
   - **Facebook:** Dec 2025 test capping organic link posts at **2 per month** for non-Meta-Verified professional accounts and Pages ([TechCrunch](https://techcrunch.com/2025/12/17/facebook-is-testing-a-link-posting-limit-for-professional-accounts-and-pages)). **Links are becoming a paid feature on Meta**, so every click that does happen is worth more, which raises demand for measurement.
   - **X:** Musk admitted reach reduction for "lazy linking" (2024). Buffer found non-Premium link posts "effectively invisible" after Mar 2025. X's Jul 2026 position is that the penalty was removed "over a year" earlier. Disputed ([Buffer](https://buffer.com/resources/links-on-x/), [PPC Land](https://ppc.land/x-drops-year-old-link-penalty-musk-tells-zuckerberg-on-platform/)) [search summary].
   - **TikTok:** bio link requires 1,000 followers or a business account ([Buffer](https://buffer.com/library/how-to-put-a-link-in-tiktok-bio/)) [search summary].
   - **Net effect:** the single bio link matters less for top creators. It still matters for the long tail and for cross-platform identity, and **measurement of links that live inside posts, DMs, email and QR codes matters more**.
6. **QR resurgence plus GS1 Sunrise 2027.** US retail POS is expected to read GS1 Digital Link 2D codes by end-2027. ~2,000 retailers and 1,900 brands are piloting ([Packaging Dive](https://www.packagingdive.com/news/gs1-sunrise-2027-adoption-pack-expo/872821/), [GS1 statement](https://gs1.org/sites/gs1/files/2024-06/global-industry-endorsement-statement-qr-codes-with-gs1-standards.pdf)) [search summary]. Scan stats are vendor-reported and conflict (QR TIGER +211%, QRStuff code creation −12.2%; [Bitly State of QR 2026](https://bitly.com/blog/state-of-qr-code-scans-2026/)). eMarketer: ~102.6M US scanners [search summary]. Quishing rises alongside, so **trust signals on QR destinations** become a feature.
7. **Link-rot events create switching windows:** goo.gl (Aug 2025), the Bitly slug-reuse hijack (Nov 2026), Firebase Dynamic Links (Jan 11, 2027), Hopp by Wix (reportedly Jan 13, 2027). **Three of these land within weeks of today.**
8. **AI-assisted phishing volume:** APWG counted 971,181 attacks in Q1 2026, +13.8% QoQ ([APWG Q1 2026](https://docs.apwg.org/reports/apwg_trends_report_q1_2026.pdf)) [search summary]. Abuse prevention costs keep rising for any free tier.

---

## Pricing expectations

**Benchmarks (read from pricing pages today unless marked):**

| Product | Free | Entry paid | Mid | Notes |
|---|---|---|---|---|
| Bitly | 5 links/mo, 2 QR, **with ads** | Core $10/mo, **annual only** (100 links, 5 QR, 30-day history) | Growth $29/mo (500 links, 4-mo history) | Premium $199/mo ([pricing](https://bitly.com/pages/pricing)) |
| Dub | 25 links, 1K events, 3 domains, 30-day | Pro $30 ($27 annual), 1K links, 50K events, 1-yr | Business $90, conversions, 3-yr | Partner payout fee 5%/3% ([pricing](https://dub.co/pricing)) |
| Short.io | 1,000 links, 50K clicks/mo, 5 domains, commercial use OK | Hobby $5 | Pro $18; Team $48 | 7-day trials ([pricing](https://short.io/pricing)) |
| Rebrandly | 10 links, 10 QR, 1 domain, 30-day | Essentials ~$8–11 | Professional $22–32 | Growth $104–149 ([pricing](https://www.rebrandly.com/pricing)) |
| QRCG (Bitly) | 14-day trial only | Starter: 2 dynamic codes (price not rendered) | — | Users cite ~€96–100/yr for one code ([TP](https://uk.trustpilot.com/review/www.qr-code-generator.com?page=2)) |
| Linktree | Free (no selling since Oct 2026) | Starter $9 | Pro $17 (0% sell fee) | Premium $35 (branding removal) ([PricingSaaS](https://pricingsaas.com/companies/linktree)) |
| Beacons | Free, 9% fee | Creator (9% fee) | Creator Plus $30 (0%) | [search summary] |
| Stan | — | $29 | $99 | 0% fees [search summary] |
| Facebook / Instagram | — | Meta Verified $14.99/mo for more links | — | Tests only |

**What users signal as fair:**
- "**$8–10/month**" for a shortener with a custom domain: "they charge 30 usd a month for tools any other competitor gives you for 8-10 usd." ([CA p4](https://ca.trustpilot.com/review/bitly.com?page=4)). An HN commenter cites T.LY at "$5 a month" covering custom domains and API ([HN search summary](https://news.ycombinator.com/item?id=39941039)) [search summary]. In 2020, "$30/month (basic) which seems like an outrageous amount of money" [search summary].
- **One QR code should not cost ~€100/year:** "100€ a year for a freaking QR code is ridiculous." The **expectation is a one-time fee or a permanent free static code**.
- **$30/mo just to remove branding is resented** (Beacons ×2). Linktree gates branding removal at $35.
- **Monthly billing must exist.** Annual-only plans (Bitly Core, QRCG Advanced+) generate "misleading annual subscription" complaints.
- **Fair free tier, as users describe it:** no ads, direct redirect, links that never expire, at least one custom domain, basic analytics (clicks, referrer, country, device) with ≥30 days of history, commercial use allowed, export allowed. Short.io's free tier (1,000 links, 5 domains, commercial use) is the most generous benchmark. Dub (25 links) and Bitly (5 links + ads) are seen as stingy.
- **Fees on creator sales:** the market is converging to **0% platform fee on paid tiers** (Linktree Pro, Stan, Beacons Creator Plus, Instagram's no-commission affiliate links). 9–12% on free tiers is the main pain point.

---

## Opportunity signals for a new entrant

> **This section is my synthesis, not sourced findings.** It is inference from the evidence above.

1. **Make "links and QR codes never die" the core promise, and back it contractually.** The biggest, most consistent pain (QRCG 1.3★ from 9,363 reviews; Bitly QR; Beacons and Linktree "hostage") is codes and pages that stop working when payment lapses. Offer: (a) honest labelling, "this QR code is static: works forever, no tracking" vs. "dynamic: editable + analytics"; (b) **free-forever redirects for every link and code ever created, even after downgrade**, with only editing/analytics paywalled; (c) a published link-permanence policy (e.g., an escrow or export so redirects survive if Ruka shuts down). This directly answers the goo.gl, Firebase and Hopp shutdowns and the Bitly hijack.
2. **Never reuse a slug, and say so.** The Bitly hijack came from re-registering freed back-halves. A tombstone table (deleted slugs stay reserved forever) is cheap and is a marketable trust feature: "a Ruka link can never be repointed by someone else." This fits the existing CLAUDE.md rule on reserved slugs.
3. **No interstitials, ever, on any tier.** That makes Bitly's ad wall the foil. The only exception should be an opt-in safety preview ("+" suffix) that recipients can use to see the destination, which answers the "where will this take me?" privacy/trust ask.
4. **Bring-your-own-domain on the free tier, plus a reputation story.** Deliverability and social blocking punish shared domains. Free custom domains let users build their own reputation and own their 301s. On the shared domain, invest heavily in abuse screening (Safe Browsing/URLhaus checks at creation, rate limits, new-account throttles), since free shorteners are the phishers' favourite (Cofense, Abnormal).
5. **Privacy-first analytics, aimed at the people who care.** Cookieless, no raw IPs, bot/scanner-filtered counts shown separately from raw clicks, aggregated-only data. This aligns with where the EU Omnibus audience-measurement exemption is heading and with HN sentiment. Don't over-rely on it for mass-market positioning: creators and SMBs buy on price and reliability. Use it as the reason to trust Ruka, and as a feature for EU B2B.
6. **Billing hygiene as a feature.** Monthly plans on every tier, renewal reminder emails 7 days before annual renewals, one-click cancel, auto-receipts, a human support email. Nearly half of all negative reviews across Bitly, QRCG, Linktree and Beacons are billing/support, so being decent here is unusually differentiating.
7. **Price where users say "fair."** About $8–10/mo for a pro individual with custom domain, real analytics and QR. Free tier modelled on Short.io's generosity, not Dub's or Bitly's. Branding removal on the first paid tier, not $30–35. 0% platform fee on bio-page sales if commerce is added.
8. **Short links and bio page in one account, unified analytics.** Competitors split this (Bitly Pages is weak; Linktree has no real shortener; Dub has no bio). Platforms are pushing links into posts, DMs, email and QR codes, so the moat is measuring every surface in one place, not the bio page alone.
9. **Time-boxed migration wedges.** Ship importers (Bitly CSV, Rebrandly, Short.io, Linktree page scrape) and target these windows:
   - Firebase Dynamic Links shutdown (Jan 11, 2027). Deep-link/open-in-app support would matter here, but it's a bigger build, so treat it as a later wedge.
   - Hopp by Wix refugees (Jan 2027).
   - Bitly free users hit by ads.
   - Brands spooked by the Bitly hijack.
10. **AI: do the useful, cheap parts only.** No user asked for AI chat. Incumbents ship it anyway (Bitly Assist, MCP). Low-cost, high-signal options: an **MCP server/API** so agents can create links (developer pull, cheap to build on a clean API); AI-referrer detection ("traffic from ChatGPT/Perplexity") as a referrer category, since Bitly already markets it; plain-language weekly summaries. Skip AI page builders until core trust features ship.
11. **Watch the attribution/affiliate path, but avoid payouts early.** Dub's move into partner payouts is commercially strong but now dominates its 1-star reviews (stuck withdrawals, suspensions), and the same holds for Beacons. Conversion tracking (events → revenue per link) is a high-value, lower-risk step before moving money.
12. **Gaps in this research to fill later:** Reddit (blocked here; worth a manual pass on r/smallbusiness, r/selfhosted, r/InstagramMarketing and r/Entrepreneur for "QR code stopped working" and "linktree alternative"); full G2/Capterra review text (403); a quantitative survey of willingness to pay.
