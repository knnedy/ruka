# Ruka UI direction: competitor teardown and three design directions

> **Outcome (2026-12-22):** none of the three directions below was adopted. Postmark (B) was built
> and rejected as hard to understand; later rounds were rejected as generic or too conceptual. The
> chosen direction is "the arc": see [ADR 0011](../adr/0011-the-arc-design-direction.md) and
> [docs/design-system.md](../design-system.md). This teardown remains the competitor reference.

**Checked:** 2026-12-21. **Status:** input for the design-system work (`docs/design-system.md`,
PRODUCT.md / DESIGN.md). Nothing here is decided yet.
**Method:** live marketing pages (fetched HTML and CSS, 2026-12-21), official blogs, changelogs and
design docs, and the open-source repos read through `gh api` (Dub, Cal.com, Plausible, Geist).
Logged-in app screens were **not** inspected: I had no accounts, so in-app claims come from each
vendor's own docs, changelogs or source. User opinion is labelled **(user opinion)**. My own
judgement is labelled **Inference** or **Synthesis**.
**Product context:** [competitors.md](competitors.md), [GLOSSARY.md](../../GLOSSARY.md),
[ADR 0005: Page customization is free](../adr/0005-page-customization-is-free.md).

---

## 1. Executive summary

- **Best-in-class SaaS UIs look alike.** Neutral grey ramps, one restrained accent, Inter or Geist,
  6–12px radii, a collapsible sidebar, ⌘K and single-key shortcuts, and motion of about 200ms on
  an ease-out curve. Dub, Vercel, Linear, Cal.com and Plausible all fit this pattern. So the
  pattern is the minimum standard, and on its own it won't make Ruka stand out.
- **The 2026 direction is "calmer, warmer".** Linear moved to warmer greys, fewer dividers and a
  dimmer sidebar ([Linear, Mar 2026](https://linear.app/now/behind-the-latest-design-refresh)).
  Resend added a serif display face and physical, tactile materials
  ([Resend, Jul 2025](https://resend.com/blog/rebranding-resend)). Vercel moved to a hideable
  sidebar ([Vercel, Jan 2026](https://vercel.com/changelog/new-dashboard-navigation-available)).
- **Link-in-bio editors are where competitors look dated.** Linktree and Beacons pile on themes,
  fonts and AI makeovers, but the best styling sits behind paid tiers. Reviewers say the pages
  still "feel a bit generic" **(user opinion)**
  ([G2](https://www.g2.com/products/Linktree/reviews)). Ruka gives every Theme control away for
  free (ADR 0005), so its Theme editor can be the product's showpiece.
- **No competitor puts its trust promise into the UI.** Users' main pain is links and QR codes
  that die or get repointed ([competitors.md §1](competitors.md)). No competitor UI shows
  permanence or privacy as a visible object.
- **Recommendation: Direction B, "Postmark".** It uses an editorial serif display with a precise
  sans for the UI, warm paper neutrals and a stamp-red accent. Its signature element is a "Forever
  postmark" on every Link, QR code and Page, which shows permanence and privacy directly. Section 6
  explains why, and how it carries over to the dashboard, auth, Page Themes and interstitials.

---

## 2. Per-product findings

### 2.1 Dub (dub.co, app, `dubinc/dub`)

| Aspect | Finding |
|---|---|
| Type | **Satoshi** (display, variable 300–900, self-hosted woff2), **Inter** (UI), **Geist Mono** ([fonts.ts](https://github.com/dubinc/dub/blob/main/apps/web/styles/fonts.ts); [tailwind config](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/tailwind.config.ts)). Live CSS on dub.co loads `satoshi`, `Inter` and `GeistMono` (fetched 2026-12-21). Satoshi uses the Fontshare licence, not the OFL (Inference: check before copying it). Adds a `2xs` size of 10/14px. |
| Colour | Pure neutral ramp stored as RGB triplets: `--bg-default` 255, `--bg-muted` 250, `--content-emphasis` 23 23 23, `--border-subtle` 229. A `.dark` set also exists, with `--bg-default` 0 0 0 and `--bg-muted` 23 23 23 ([themes.css](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/themes.css)). The primary button is black, inverting to white in dark mode, and gets a 4px ring on hover ([button.tsx](https://github.com/dubinc/dub/blob/main/packages/ui/src/button.tsx)). **Unverified:** whether the app exposes a dark-mode toggle. I found tokens but no theme provider. |
| Layout | Sidebar with folders, tags, UTM templates and a workspace switcher ([AlternativeTo, Jun 2025](https://alternativeto.net/news/2025/6/dub-co-sidebar-gets-folders-tags-utm-templates-workspace-switcher)). The Links list offers **Cards or Rows** views and 9 togglable display properties, and the view can be saved as the default ([blog](https://dub.co/blog/new-links-dashboard)). |
| Link creation | Press `c`, **paste a URL anywhere on the dashboard**, or use `dub.new`. Advanced options sit on the left and a live social-card preview (X, Facebook, LinkedIn) on the right. Single-key shortcuts: D domain, T tags, Q QR, U UTM, E expiry, P password and more ([help](https://dub.co/help/article/dub-link-builder.md)). Buttons accept a `shortcut` prop that renders a key hint. Each Link also has its own page ([AlternativeTo, Apr 2025](https://alternativeto.net/news/2025/4/dub-enhances-link-management-with-dedicated-pages)). |
| Analytics | Custom visx charts: time series, bars, a **funnel chart** and synced tooltips ([packages/ui/src/charts](https://github.com/dubinc/dub/tree/main/packages/ui/src/charts)). Clicking a row filters the whole view ([blog](https://dub.co/blog/introducing-new-analytics)). |
| QR | Dot and marker colours plus a logo. **The Dub logo is forced on free plans** ([help](https://dub.co/help/article/custom-qr-codes)). |
| Motion | `motion` v12, cmdk, vaul and sonner ([package.json](https://github.com/dubinc/dub/blob/main/packages/ui/package.json)). Popovers use slide-up-fade at 0.4s `cubic-bezier(0.16,1,0.3,1)`, modals scale-in at 0.2s, lists use spring stagger, and the hero has an "aurora" background ([tailwind config](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/tailwind.config.ts); [motion-constants](https://github.com/dubinc/dub/blob/main/packages/ui/src/motion-constants.tsx)). |
| Sentiment | **(user opinion)** "after logging into Dub once, I knew this was going to make my life 10x better" ([Trustpilot](https://ca.trustpilot.com/review/dub.co)). Recent 1-star reviews are about payouts, not the UI ([competitors sources](sources/user-voice-trends.md)). |

**Take:** Dub is the bar for craft: keyboard-first, paste-to-create, and solid empty-state and chart
components. Its look is still black and white with Inter, which is the generic SaaS look. Its
marketing now centres on attribution and affiliates ("Turn clicks into revenue",
[dub.co](https://dub.co)).

### 2.2 Linktree (editor, Themes, public profiles)

- **Brand type:** a custom **Link Sans** (variable), made with COLLINS for the 2022 rebrand
  ([Linktree blog](https://linktr.ee/blog/the-story-behind-linktrees-brand-new-typeface)). The
  homepage CSS also loads Anybody, Roboto Flex and Roboto Serif (fetched 2026-12-21). Inference:
  some of these are Theme fonts.
- **Colour:** the palette grows out of the logo's "Canopy" green into purples, yellows and oranges,
  with accessibility as the stated constraint
  ([blog, 2022](https://linktr.ee/blog/motion-color-collage-and-more)). Hex values such as Pear
  `#D2E823` come only from third parties ([Mobbin](https://mobbin.com/colors/brand/linktree.md)),
  so they are unverified.
- **Editor:** redesigned in Sept 2025 with live previews, AI "Enhance" (suggested layouts,
  wallpapers and colours), "Restyle with AI" for photos, Canva integration and "a dozen" new
  Themes, fonts and layouts. **Video profile pictures and looping backgrounds are Pro only**
  ([blog, 2025-09-24](https://linktr.ee/blog/smarter-design-tools)). Custom fonts, logo removal
  and QR colour and logo are paid
  ([Pro features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview)).
- **Public profile:** a centred single column of pill buttons over a background. Inference from
  the format; I did not inspect individual profiles.
- **Sentiment (user opinion):** "very limited font and display design options" on free; it "still
  feels a bit generic"; a fully branded look "requires the paid plan"
  ([G2](https://www.g2.com/products/Linktree/reviews)). A third-party guide says "every Linktree
  looks like a Linktree"
  ([Gamma](https://gamma.app/explore/content/guides/linktree-alternatives)); that guide is a
  vendor source. Branding removal is Premium only, at $35/mo
  ([pricing](https://linktr.ee/s/pricing)).

### 2.3 Bitly (dashboard, analytics, QR)

- **Navigation:** the 2022 makeover added a left icon rail with a blue **"+" create button**
  (Links, Pages, QR codes). Dashboard became home, and the palette moved from a dark "night owl"
  look to a lighter one, because users couldn't find features
  ([Bitly blog, Aug 2022](https://bitly.com/blog/the-bitly-connections-platform-gets-a-makeover/)).
- **Type:** custom "Bitly Display" (`BitlyDisplaayStandard-*.woff2` on bitly.com, fetched
  2026-12-21). Older brand material names Brandon Grotesque
  ([Bitly Design](https://medium.com/bitly-design/evolving-a-brand-ba919b2be5a9)). I couldn't
  find the official colour palette.
- **Home:** "Understand what clicks with your audience". The page shows mockups of dynamic
  routing rules, a QR panel and an analytics card ([bitly.com](https://bitly.com)).
- **QR editor:** 9 patterns, 10 corner styles, gradients, transparent backgrounds, CTA frames and
  logos. Many of these depend on the plan
  ([blog, Jun 2023](https://bitly.com/blog/qr-code-customization-features/)).
- **Sentiment (user opinion):** G2 complaints are mostly about cost and gated analytics, not
  layout ([G2](https://www.g2.com/products/bitly/reviews)). Trustpilot rates it 2.2/5
  ([Trustpilot](https://www.trustpilot.com/review/bitly.com?page=3)). One Capterra reviewer
  finds the dashboard "straightforward"
  ([Capterra](https://www.capterra.com/p/172575/Bitly/reviews/)). Bitly's support "What's new"
  page returned 403, so recent in-app UI changes are unverified.

### 2.4 Beacons

- **Editor:** 4 header layout types (12 options), preset Themes plus a "rainbow" custom option,
  image and **video backgrounds**, "over 1,024 fonts", and block shape, shadow, outline and
  transparency. Tabs or a hamburger menu for navigation
  ([help](https://help.beacons.ai/en/articles/4697153)). The article doesn't say which options
  are paid.
- **Sentiment (user opinion):** "feature-heavy… may feel bloated for users wanting a minimal
  link-in-bio" ([TechReviewer](https://techreviewer.co/products/beacons)). Editor bugs
  ([Trustpilot SE](https://se.trustpilot.com/review/beacons.ai)). Trustpilot rates it 1.9/5,
  mostly over fees and payouts
  ([Trustpilot AU](https://au.trustpilot.com/review/beacons.ai)).
- beacons.ai returned an almost empty shell to `curl`, so I couldn't verify fonts or colours.

### 2.5 Bio.link

- Advertises "15+ trending themes or create your own". Its custom Theme controls cover
  background, button style and font (snippet only;
  [help](https://help.bio.link/en/articles/5291280-how-to-create-custom-themes)). Trustpilot
  reviewers call it "customizable" and "easy" **(user opinion)**
  ([Trustpilot](https://ch.trustpilot.com/review/bio.link)).
- **Unverified:** bio.link and its help centre returned 403 or a near-empty page. I couldn't
  check its typography, colours or editor layout.

### 2.6 Short.io

- **Type:** Plus Jakarta Sans on short.io (live CSS, fetched 2026-12-21). The hero dashboard and
  logo come in light and dark variants ([short.io](https://short.io)).
- **Empty state:** the empty Links list was redesigned in May 2026 with an **inline shortener and
  quick actions**. Other changes: a reworked account sidebar with an inline organization
  switcher, folder colours, tag chips with suggestions, and dark-mode fixes to the payment form
  ([changelog](https://docs.short.io/changelog/2026/06/02/may-updates)).
- **Framing:** a Link can become a post, poll, form or "AI-built page" styled with the brand's
  colours and font ([short.io](https://short.io)).
- **Sentiment (user opinion):** "The UI feels clunky and the price is too high"
  ([Trustpilot](https://ca.trustpilot.com/review/short.io), via
  [user-voice-trends.md](sources/user-voice-trends.md)).

### 2.7 Rebrandly

- **Type:** Figtree and Rethink Sans on rebrandly.com (live CSS, fetched 2026-12-21). The 2024
  brand refresh describes a "clean, sophisticated palette" but publishes no hex values or font
  names ([blog, Sep 2024](https://www.rebrandly.com/blog/the-new-rebrandly-a-look-at-our-2024-brand-refresh)).
- **Homepage:** an inline demo creates a branded Link and QR code with no sign-up, then shows
  "Well done! You created your first branded link and QR code". Edit and analytics actions are
  locked behind sign-up prompts. QR exports come in 64–512px or SVG. A banner announces a merger
  with IntelligenceBank to form "Radiate" ([rebrandly.com](https://www.rebrandly.com/)).
- **Free QR codes carry a watermark** ([competitors.md](competitors.md)).

### 2.8 Linear

| Aspect | Finding |
|---|---|
| Type | **Inter Display** for headings, **Inter** for body ([2024 redesign](https://linear.app/now/how-we-redesigned-the-linear-ui)). linear.app loads `InterVariable.woff2` (fetched 2026-12-21). |
| Colour | The theme generator moved from HSL to **LCH**. A theme is now **3 inputs (base, accent, contrast)** where it used to be 98 variables, and LCH also drives elevation ([2024](https://linear.app/now/how-we-redesigned-the-linear-ui)). The Mar 2026 refresh moved to a "warmer gray that still feels crisp", less saturated ([2026](https://linear.app/now/behind-the-latest-design-refresh)). |
| Layout & density | Mar 2026: the **sidebar is dimmed** so content leads, the tab bar is compact and rounded, there are fewer and smaller icons, and **fewer separators**. Principles: "Don't compete for attention you haven't earned" and "Structure should be felt not seen" ([2026](https://linear.app/now/behind-the-latest-design-refresh); [changelog](https://linear.app/changelog/2026-03-12-ui-refresh)). |
| Motion | The mobile apps use a frosted Liquid Glass material, with an Increase Contrast mode ([Liquid Glass post](https://linear.app/now/linear-liquid-glass)). |
| Sentiment | I found no independent user reaction to the 2026 refresh (searched). Linear says it counts it as success "if most people don't immediately notice" ([2026](https://linear.app/now/behind-the-latest-design-refresh)). |

**Take:** the most useful idea for Ruka is the 3-input LCH theme generator. It maps directly onto
Page Themes (see §5 and §6).

### 2.9 Vercel dashboard and Geist

- **Fonts:** Geist Sans, Geist Mono, Geist Serif and Geist Pixel
  ([Geist intro](https://vercel.com/geist/introduction)). Geist is under the OFL-1.1
  ([vercel/geist-font](https://github.com/vercel/geist-font)). The type scale uses named roles,
  such as `heading-32`, `label-14`, `label-13-mono` and `copy-14`, and tabular figures for
  numbers ([typography](https://vercel.com/geist/typography.md)).
- **Colour:** 10 scales with 10 steps each, and every step has a fixed job: 100 background, 200
  hover, 300 active, 400 border, 500 border hover, 600 border active, 700–800 high-contrast fill,
  900 secondary text, 1000 primary text. There are only two backgrounds, and P3 colours are used
  where the display supports them ([colors](https://vercel.com/geist/colors.md)).
- **Materials:** a fixed radius per surface level: base and small 6px, medium and large 12px,
  tooltip 6px, menu and modal 12px, fullscreen 16px
  ([materials](https://vercel.com/geist/materials.md)).
- **Navigation:** horizontal tabs became a **resizable, hideable sidebar** with the same links at
  team and project level. Mobile gets a floating bottom bar for one-handed use. This was opt-in in
  Jan 2026 and is now the default
  ([changelog](https://vercel.com/changelog/new-dashboard-navigation-available);
  [rollout](https://vercel.com/changelog/dashboard-navigation-redesign-rollout)).

**Take:** copy the discipline of fixed step roles and fixed radius per surface. Ruka already uses
Geist (`src/app/layout.tsx`), which is one reason to look further for a distinctive display face.

### 2.10 Raycast

- **Type on raycast.com:** Inter (with an `interHeading` cut), **Instrument Serif**, **VT323**
  (pixel) and JetBrains Mono (live CSS, fetched 2026-12-21).
- **Interaction:** the 2022 redesign added an **action bar** that shows the actions available in
  context next to their shortcuts, "so users can learn shortcuts over time". It also enlarged the
  search field and added a Compact Mode
  ([blog, Jul 2022](https://raycast.com/blog/a-fresh-look-and-feel)). Raycast 2.0 (beta, May
  2026) redrew "every pixel" and uses Liquid Glass "in tasteful ways" for function, not decoration
  ([blog](https://www.raycast.com/blog/the-new-raycast.md)). The Windows app gained Custom Themes
  and a Theme Studio
  ([0.55](https://www.raycast.com/changelog/windows/0-55.md)).

### 2.11 Resend

- **Type:** **Domaine** (serif) for editorial headlines, **Favorit** for subheads, **Inter** for
  body. A serif was a "deliberate departure from typical tech typography"
  ([rebrand, Jul 2025](https://resend.com/blog/rebranding-resend)). Live CSS loads `domaine`,
  `aBCFavorit`, `Inter Website` and `Commit Mono Website` (fetched 2026-12-21). Domaine and
  Favorit are commercial fonts.
- **Colour and materials:** dark-first, with new greys (Eggshell, Iron, Stone, Zinc). The brand
  uses 3D forms, glass and metal UI details, and "physicality" to feel trustworthy
  ([rebrand](https://resend.com/blog/rebranding-resend)).
- **Light mode (Jan 2024):** added for accessibility and for non-developer teammates. It was not
  a simple inversion: lightness and saturation were retuned on **Radix Colors** (slate plus alpha
  scales) and mapped into Tailwind. Marketing pages stay dark
  ([light mode post](https://resend.com/blog/introducing-light-mode.md)).

### 2.12 Cal.com (open source)

- **Repo:** `calcom/cal.com` now redirects to `calcom/cal.diy` (`gh api`, 2026-12-21).
- **Type:** **Cal Sans** (display; now OFL-1.1 on
  [Google Fonts](https://github.com/google/fonts/tree/main/ofl/calsans) and
  [calcom/font](https://github.com/calcom/font)) plus a sans for UI (live CSS loads `calSans`).
- **Tokens:** semantic `--cal-bg`, `--cal-text-*` and `--cal-border-*`. Dark mode is neutral
  greys (`--cal-bg` hsl 0 0% 6%). There are **7 visualization colours** with subtle and emphasis
  pairs. Radius defaults to 4px. Buttons use layered "solid" shadows with an inner highlight
  ([tokens.css](https://github.com/calcom/cal.diy/blob/main/packages/config/theme/tokens.css)).
- **v6.6 (Jun 2026):** the whole app moved to **coss.com/ui, built on Base UI**, the same
  foundation Ruka uses. Scheduling settings now have a **live booker preview**, and right-click
  context menus were added
  ([blog](https://cal.com/blog/calcom-v6-6)).
- **Lesson:** a Nov 2025 bookings-page redesign was **rolled back** for inconsistent layouts and
  for moving information away from where users expected it
  ([incident review](https://cal.com/blog/incident-review-booking-page-update-november-14-2025)).

### 2.13 Plausible (open source)

- **Layout:** one page with no sub-menus. A row of top metrics (click one to plot it), a main
  graph whose **in-progress period is drawn as a dashed line**, and panels for Sources, Pages,
  Locations and Devices, each expandable. **Clicking any row filters the dashboard.**
  Comparisons use the `X` key, realtime covers the last 5 minutes, and annotations can be added
  ([guided tour](https://plausible.io/docs/guided-tour)).
- **Tokens:** Tailwind `gray` is remapped to `zinc`, the accent and focus ring are `indigo-500`
  and `-600`, buttons are `rounded-md` at 32/36/40px heights, and dark mode is class-based. Charts
  are built with d3 ([app.css](https://github.com/plausible/analytics/blob/master/assets/css/app.css);
  [package.json](https://github.com/plausible/analytics/blob/master/assets/package.json)).
- **Sentiment:** praise for "one page, no 100-page reports" comes mostly from vendor and blog
  sources ([DEV](https://dev.to/0012303/plausible-has-a-free-privacy-friendly-web-analytics-tool-357b);
  [opensource.com](https://opensource.com/article/20/5/plausible-analytics)).

### 2.14 Framer editor

- **Fonts:** framer.com loads Inter, Inter Tight, Geist, EB Garamond, JetBrains Mono, VT323 and
  more (live CSS, fetched 2026-12-21). Inference: these are mostly site and template fonts.
- **Editing pattern:** the **Editor Bar** (Feb 2025) sits at the bottom of the live published
  site for owners only and opens the current page for editing. Framer aims to keep it "out of the
  way when you don't" need it ([update](https://www.framer.com/updates/editor-bar)). Framer 3.0
  (18 Jun 2026) added AI agents on the canvas, branching, and an "all-new UI". I couldn't find a
  detailed description of the new UI
  ([AlternativeTo](https://alternativeto.net/news/2026/6/framer-3-0-launches-ai-agents-branching-external-agents-and-a-redesigned-community/)).
- **Take for Ruka:** let owners edit a Page **on the Page itself**, with an owner-only bar,
  instead of only in a separate form and preview.

---

## 3. Shared patterns: where modern link and SaaS UIs converge

| Pattern | Who | Ruka stance |
|---|---|---|
| Neutral ramp + one accent; semantic tokens with fixed step roles | Vercel, Dub, Cal.com, Plausible, Linear | Adopt (Vercel-style step roles) |
| Warmer, less saturated greys in 2026 | Linear, Resend | Adopt |
| Inter or Geist UI + mono for codes and numbers; tabular numbers | everyone | Adopt mono for Slugs and tabular numbers; **differentiate the display face** |
| Collapsible or dimmed sidebar; content leads | Linear, Vercel, Dub | Adopt |
| ⌘K plus single-key shortcuts shown as hints in context | Dub, Raycast, Linear, Plausible (`X`) | Adopt |
| Paste a URL anywhere to start a Link | Dub | Adopt |
| Inline shortener in the empty state; demo before sign-up | Short.io, Rebrandly, Bitly | Adopt in the empty state |
| Live preview beside the form (social card, booker, Page) | Dub, Cal.com, Linktree | Adopt for Link, QR and Page editors |
| Click a row to filter the whole analytics view | Plausible, Dub | Adopt |
| 6px controls, 12px overlays, 16px fullscreen | Vercel, Cal.com | Adopt the scale |
| ~200ms ease-out entrances, springs for lists | Dub, Linear | Adopt, with reduced-motion fallbacks |
| Single-column pill-button bio pages | Linktree, Beacons, Bio.link | **Break away from it** (see §4) |

---

## 4. Gaps: dated, generic, cluttered, disliked

1. **The look is the same everywhere.** Black and white with Inter (Dub), zinc and indigo
   (Plausible), neutral greys (Cal.com dark). The tools feel well made but nothing about them is
   memorable. **Synthesis.**
2. **The trust promise never appears in the UI.** No competitor shows that a Link is permanent,
   that its Slug can't be reissued, or what a Click stores. Yet users' top complaints are dead and
   hijacked links and QR codes ([competitors.md](competitors.md)). **Synthesis.**
3. **Paywalled personality.** Linktree charges for custom fonts, logo removal, QR colour and video
   backgrounds ([Pro](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview);
   [blog](https://linktr.ee/blog/smarter-design-tools)). Dub forces its logo on free QR codes
   ([help](https://dub.co/help/article/custom-qr-codes)). Rebrandly watermarks free QR codes.
   **(user opinion)** "generic", "limited themes" ([G2](https://www.g2.com/products/Linktree/reviews)).
4. **Bloat in bio editors.** Beacons offers "1,024 fonts" and its editor is called
   "feature-heavy… bloated" **(user opinion)**
   ([TechReviewer](https://techreviewer.co/products/beacons)). Too many choices without
   guardrails produce unreadable pages. Beacons' own help warns that background colour hurts
   readability ([help](https://help.beacons.ai/en/articles/4697153)).
5. **Upsell clutter.** Rebrandly's homepage locks Edit and analytics behind sign-up prompts
   ([rebrandly.com](https://www.rebrandly.com/)). Bitly's free tier comes "With Ads"
   ([competitors.md](competitors.md)). **(user opinion)** "UI feels clunky" (Short.io,
   [Trustpilot](https://ca.trustpilot.com/review/short.io)).
6. **AI makeovers in place of design systems.** Linktree's "Enhance" suggests wallpapers and
   colour schemes ([blog](https://linktr.ee/blog/smarter-design-tools)), but nothing guarantees
   contrast. **Inference:** a Theme engine that is accessible by construction is a gap.
7. **Redesign risk.** Cal.com rolled back a redesign that moved information users relied on
   ([incident](https://cal.com/blog/incident-review-booking-page-update-november-14-2025)).
   Linear calls it success when users barely notice the change
   ([Linear](https://linear.app/now/behind-the-latest-design-refresh)). Ruka is still
   pre-launch, so it can set its structure once, now.

---

## 5. Three design directions

All fonts below are on Google Fonts under the **SIL Open Font License 1.1**, so they can be
self-hosted with `next/font/local` (checked in
[google/fonts/ofl](https://github.com/google/fonts/tree/main/ofl) on 2026-12-21).

**How I checked the colours:** I computed WCAG contrast against `background` with a script. Text
and muted pass 4.5:1, accent text passes 4.5:1, and chart colours pass 3:1 (non-text contrast).
Ratios are shown in brackets.

### Direction A: "Ledger"

**Mood:** precise, quiet, dense, like a well-kept instrument. It is Linear and Vercel discipline
with warm greys and one green accent that means "go". It feels the most professional and is the
least risky choice.

- **Type:** **Geist** (UI and display, tight tracking at large sizes) and **Geist Mono** (Slugs,
  numbers, keys). Both OFL-1.1.
- **Radius and density:** 6px controls, 10px cards, 12px overlays. Dense: 13px label and 14px
  copy, 32px rows, a 36px input height.
- **Signature motion, "hop-copy":** on copy, the short Link text rises 4px and settles on a spring
  (about 220ms) while the copy icon morphs into a check. With reduced motion, only a colour
  change.
- **Twist, the "Privacy receipt":** every Click detail and the analytics header show a small
  receipt. Stored: country, device, referrer, bot-filtered. **Never stored:** IP, shown struck
  through, with a link to ADR 0002. Privacy becomes something users can see.

| Token | Light | Dark |
|---|---|---|
| background | `#FAFAF8` | `#0F100F` |
| surface | `#FFFFFF` | `#181917` |
| text | `#191A18` (16.7) | `#ECEDE8` (16.2) |
| muted | `#65675F` (5.5) | `#9A9C94` (6.9) |
| border | `#E4E4DF` | `#2A2C28` |
| accent (Jade) | `#0A7D5F` (4.9; white on it 5.1) | `#34D3A0` (10.0) |
| chart 1 / 2 / 3 | `#0A7D5F` / `#3E5FD8` / `#A8740F` | `#34D3A0` / `#7C96F2` / `#E8B04A` |

### Direction B: "Postmark" (recommended)

**Mood:** editorial, warm and permanent. Think of a well-kept post office: paper, ink, a dated
stamp. A link is a delivery and a postmark proves it got there. It nods to "jump" through the
idea of sending something on, without using savanna imagery. It is crafted like Resend and calm
like Linear, but warmer.

- **Type:** **Instrument Serif** (display only: page titles, KPI headlines, empty states, Page
  headings), **Instrument Sans** (all UI; variable width and weight) and **Geist Mono** (Slugs,
  tabular numbers, keys). All OFL-1.1. Instrument Serif has a single Regular weight plus Italic,
  so it is never used below 20px or for dense data.
- **Radius and density:** 4px controls, 8px cards, 12px overlays, 16px fullscreen; Page buttons
  can be anything. Medium density: 14px copy, 36px rows in tables, more air on Page and auth
  screens.
- **Signature motion, "the stamp":** when a Link, QR code or Page is published, its postmark lands
  with a scale from 1.06 to 1, a −2° to −1° rotation and an ink fade-in, in about 180ms ease-out
  with no bounce. Reduced motion shows a plain fade.
- **Twist, the "Forever postmark":** a circular, dated seal on every Link, Dynamic QR code and
  Page: *"ruka.to/spring · redirecting since 21 Dec 2026 · never reissued"*. It shows whether a QR
  code is Static or Dynamic, marks Retired slugs ("retired, held forever"), and doubles as the
  footer of the public inspector. The core promise from competitors.md becomes a visual asset.

| Token | Light | Dark |
|---|---|---|
| background (Paper / Night paper) | `#F7F3EC` | `#16140F` |
| surface | `#FFFDF9` | `#1F1C17` |
| text (Ink) | `#1E1B16` (15.5) | `#F0EBE1` (15.5) |
| muted | `#6E675C` (5.1) | `#A39B8D` (6.7) |
| border | `#E3DCCF` | `#342F27` |
| accent (Stamp red) | `#B8361F` (5.3; white on it 5.9) | `#FF8466` (7.7) |
| chart 1 / 2 / 3 | `#B8361F` / `#2F4AA8` / `#9A7414` | `#FF8466` / `#8EA2F0` / `#D9B25A` |

### Direction C: "Springboard"

**Mood:** kinetic, bold and playful, for creators. It has big type, generous radii and colour you
can feel. "Jump" shows up as motion, not as an illustration. It is the most memorable direction
and carries the most risk in a dense dashboard.

- **Type:** **Bricolage Grotesque** (display; optical size and width axes for punchy headlines),
  **Mona Sans** (UI; width axis), **JetBrains Mono** (Slugs and numbers). All OFL-1.1.
- **Radius and density:** 10px controls, 16px cards, 20px overlays, pill-shaped primary buttons.
  Roomy: 15px copy, 44px rows.
- **Signature motion, "the arc":** a new Link chip leaves the input along a short parabola and
  lands in the list (about 320ms). It uses a spring with slight overshoot, and transforms only
  `transform` and `opacity`. Reduced motion makes it a cross-fade.
- **Twist, the "Jump map":** analytics shows referrer → Link → Destination as arcs whose thickness
  is the Click count, like a Sankey diagram with hops. It is useful and on brand, and needs no
  personal data.

| Token | Light | Dark |
|---|---|---|
| background | `#F5F6FA` | `#0A0B14` |
| surface | `#FFFFFF` | `#141626` |
| text | `#0D0E1A` (17.8) | `#EEEFF8` (17.1) |
| muted | `#5D6075` (5.7) | `#9497AE` (6.8) |
| border | `#DFE1EA` | `#262941` |
| accent (Ultramarine) | `#3B2EF0` (6.9; white on it 7.4) | `#8C84FF` (6.4) |
| chart 1 / 2 / 3 | `#3B2EF0` / `#E0458B` / `#0E9F8E` | `#8C84FF` / `#FF6FAE` / `#2BD4BE` |

---

## 6. Recommendation: "Postmark"

**Why this one:**

1. **It expresses the product's promise.** Ruka's position is the link platform you can trust
   ([competitors.md §1](competitors.md)). A postmark is a recognisable sign of something delivered
   and dated. The Forever postmark makes permanence something users can see, which no competitor
   does (§4.2).
2. **It stands out from a crowd that all looks alike.** Every reference here uses a neutral ramp
   with Inter or Geist (§3). A serif display on warm paper looks clearly different. Resend shows
   that a serif display with a sans body still reads as a modern developer tool
   ([Resend](https://resend.com/blog/rebranding-resend)). It also follows Linear's 2026 move to
   warmer greys ([Linear](https://linear.app/now/behind-the-latest-design-refresh)).
3. **It is calm enough for a dense dashboard.** The serif appears only at display sizes. All data
   UI uses Instrument Sans and Geist Mono, so density comes from the Ledger rules (fixed step
   roles, fixed radii, a dim sidebar).
4. **It lets Pages be expressive.** The dashboard is quiet paper, so users' Themes can be loud
   without clashing with the editor around them.

Borrow from the other directions: **A's Privacy receipt** for the analytics header, and **C's arc**
as an optional, reduced-motion-safe flourish on the Page "publish" moment.

### 6.1 Dashboard

- **Layout:** a resizable, hideable sidebar dimmed one step below the content (Vercel, Linear),
  with the Workspace switcher at the top. Navigation: Links, Pages, QR codes, Analytics, Domains,
  Settings. On mobile, a floating bottom bar.
- **Link creation:** a ⌘K palette, `c` to create, and **paste a URL anywhere** (Dub). The builder
  puts Destination and Slug first. The Slug is in Geist Mono with live availability, reserved and
  retired states, and a live preview on the right. Single-key shortcuts appear as hints inside
  each control (Raycast's action bar). Publishing triggers the stamp motion.
- **Links list:** Rows by default (Dub recommends Rows at scale,
  [blog](https://dub.co/blog/new-links-dashboard)), with a compact postmark glyph per row.
- **Analytics:** the page title and KPI headline numbers ("1,204 Clicks") use Instrument Serif at
  32px or larger, with deltas and axes in Geist Mono tabular figures. Use Plausible's model: one
  page, click a row to filter, the in-progress period drawn dashed, `X` to compare. The Privacy
  receipt sits in the header. Use the 3 chart colours in a fixed order, and reach for a 4th only
  in breakdowns.
- **Empty states:** an inline shortener with an Instrument Serif headline ("Send your first
  Link") and an unstamped postmark outline that gets stamped on success.

### 6.2 Auth screens

- A split layout on paper. One side holds the form in Instrument Sans with a 36px input height.
  The other shows a large Instrument Serif line ("Links that never die.") over an oversized,
  faint postmark. On mobile, a single column with a small seal above the form.
- Better Auth flows (sign-in, sign-up, verify, reset) share one frame. Errors use stamp red with a
  text label, never colour alone. No carousel and no stock illustration.

### 6.3 Page Themes (free for everyone, ADR 0005)

- **A Linear-style 3-input Theme engine:** base, accent and contrast generate the full Theme in
  OKLCH (background, surface, text, button fill and text, border). **Contrast is checked by
  construction**: the engine clamps text and button pairs to at least 4.5:1, so a user can't ship
  an unreadable Page. This answers Beacons' readability warning and Linktree's unchecked AI
  makeovers (§4.4, §4.6).
- **Curated presets beyond pill stacks:** Postmark (default), Ledger (mono, minimal), Poster
  (Bricolage display, big blocks), Zine (serif, offset grid) and Night (dark). Each preset is
  only a set of engine inputs plus a font pair and a button shape (square, soft or pill) chosen
  from a short OFL list. A **short** list on purpose, the opposite of Beacons' 1,024 fonts.
- **Editing on the Page itself** (Framer's Editor Bar): owners see a bottom bar on their live
  Page. The dashboard editor keeps a live phone-frame preview (Linktree, Cal.com).
- **Ruka's credit on a Page:** an optional small postmark in the footer that the user can turn
  off for free, unlike Linktree's $35 tier.

### 6.4 Interstitials (password, expired, paused, warning, blocked, inspector)

These are the only Ruka screens that strangers see, so they all use one quiet, recognisable frame:
a paper card on paper, the postmark at the top, an Instrument Serif headline, and a sans body.

| Page | Treatment |
|---|---|
| Password | Seal shown as "sealed". Headline "This Link is sealed". One field, the Slug in mono |
| Expired / paused | Seal outlined in muted ink with "returned to sender" wording; the owner's note if set |
| Warning | Seal in amber ink, with the Destination's domain set in mono so it's legible; a clear "Continue" or "Go back"; never auto-redirect |
| Blocked | Stamp-red seal and plain reason text; a link to report or appeal |
| Inspector (`+`) | The full Forever postmark: Destination, created date, "never reissued", Static or Dynamic QR, plus the Privacy receipt ("Ruka doesn't store your IP") |

They follow the Workspace's Page Theme only for the accent, never for layout. That keeps safety
screens recognisable as Ruka and hard to spoof. **Inference:** this resists phishing pages that
imitate them.

### 6.5 Motion rules (all directions)

- Entrances use 150–220ms `cubic-bezier(0.16,1,0.3,1)`, the curve Dub uses
  ([tailwind config](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/tailwind.config.ts)).
  Exits are faster, at 120ms. No bounce in the dashboard.
- Animate only `transform` and `opacity`. Every signature motion has a `prefers-reduced-motion`
  fallback (CLAUDE.md).

---

## 7. Sources

**Open-source repos (read via `gh api`, 2026-12-21)**
- Dub: [tailwind config](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/tailwind.config.ts) · [themes.css](https://github.com/dubinc/dub/blob/main/packages/tailwind-config/themes.css) · [fonts.ts](https://github.com/dubinc/dub/blob/main/apps/web/styles/fonts.ts) · [button.tsx](https://github.com/dubinc/dub/blob/main/packages/ui/src/button.tsx) · [motion-constants.tsx](https://github.com/dubinc/dub/blob/main/packages/ui/src/motion-constants.tsx) · [charts](https://github.com/dubinc/dub/tree/main/packages/ui/src/charts) · [ui package.json](https://github.com/dubinc/dub/blob/main/packages/ui/package.json)
- Cal.com: [tokens.css](https://github.com/calcom/cal.diy/blob/main/packages/config/theme/tokens.css) · [calcom/font](https://github.com/calcom/font)
- Plausible: [app.css](https://github.com/plausible/analytics/blob/master/assets/css/app.css) · [package.json](https://github.com/plausible/analytics/blob/master/assets/package.json)
- Fonts: [vercel/geist-font](https://github.com/vercel/geist-font) · [google/fonts OFL directory](https://github.com/google/fonts/tree/main/ofl) (Instrument Serif, Instrument Sans, Bricolage Grotesque, Mona Sans, JetBrains Mono, Geist, Geist Mono, Cal Sans)

**Official design docs, blogs and changelogs**
- Linear: [How we redesigned the Linear UI (2024)](https://linear.app/now/how-we-redesigned-the-linear-ui) · [Behind the latest design refresh (Mar 2026)](https://linear.app/now/behind-the-latest-design-refresh) · [UI refresh changelog](https://linear.app/changelog/2026-03-12-ui-refresh) · [Liquid Glass](https://linear.app/now/linear-liquid-glass)
- Vercel: [Geist intro](https://vercel.com/geist/introduction) · [colors](https://vercel.com/geist/colors.md) · [materials](https://vercel.com/geist/materials.md) · [typography](https://vercel.com/geist/typography.md) · [new navigation](https://vercel.com/changelog/new-dashboard-navigation-available) · [rollout](https://vercel.com/changelog/dashboard-navigation-redesign-rollout)
- Raycast: [A fresh look and feel](https://raycast.com/blog/a-fresh-look-and-feel) · [The new Raycast](https://www.raycast.com/blog/the-new-raycast.md) · [Windows 0.55 themes](https://www.raycast.com/changelog/windows/0-55.md)
- Resend: [Rebranding Resend](https://resend.com/blog/rebranding-resend) · [Introducing light mode](https://resend.com/blog/introducing-light-mode.md)
- Cal.com: [v6.6](https://cal.com/blog/calcom-v6-6) · [Booking page incident review](https://cal.com/blog/incident-review-booking-page-update-november-14-2025)
- Plausible: [Guided tour](https://plausible.io/docs/guided-tour)
- Framer: [Editor Bar](https://www.framer.com/updates/editor-bar) · [Framer 3.0 (AlternativeTo)](https://alternativeto.net/news/2026/6/framer-3-0-launches-ai-agents-branching-external-agents-and-a-redesigned-community/)
- Dub: [new links dashboard](https://dub.co/blog/new-links-dashboard) · [new analytics](https://dub.co/blog/introducing-new-analytics) · [link builder help](https://dub.co/help/article/dub-link-builder.md) · [custom QR codes](https://dub.co/help/article/custom-qr-codes) · [dub.co](https://dub.co) · [AlternativeTo: link pages](https://alternativeto.net/news/2025/4/dub-enhances-link-management-with-dedicated-pages) · [AlternativeTo: sidebar](https://alternativeto.net/news/2025/6/dub-co-sidebar-gets-folders-tags-utm-templates-workspace-switcher)
- Linktree: [Smarter design tools (Sep 2025)](https://linktr.ee/blog/smarter-design-tools) · [Link Sans story](https://linktr.ee/blog/the-story-behind-linktrees-brand-new-typeface) · [Motion, colour, collage (2022)](https://linktr.ee/blog/motion-color-collage-and-more) · [Pro features](https://linktr.ee/help/articles/5434140-linktree-pro-features-overview) · [pricing](https://linktr.ee/s/pricing)
- Bitly: [Connections Platform makeover (2022)](https://bitly.com/blog/the-bitly-connections-platform-gets-a-makeover/) · [QR customization (2023)](https://bitly.com/blog/qr-code-customization-features/) · [Evolving a brand](https://medium.com/bitly-design/evolving-a-brand-ba919b2be5a9) · [bitly.com](https://bitly.com)
- Beacons: [Design help](https://help.beacons.ai/en/articles/4697153)
- Bio.link: [Custom themes help](https://help.bio.link/en/articles/5291280-how-to-create-custom-themes) (snippet only; site returned 403)
- Short.io: [May 2026 changelog](https://docs.short.io/changelog/2026/06/02/may-updates) · [short.io](https://short.io)
- Rebrandly: [2024 brand refresh](https://www.rebrandly.com/blog/the-new-rebrandly-a-look-at-our-2024-brand-refresh) · [rebrandly.com](https://www.rebrandly.com/)
- Live CSS font checks: HTML and CSS fetched with `curl` from dub.co, linktr.ee, bitly.com, short.io, rebrandly.com, resend.com, raycast.com, linear.app, cal.com, vercel.com and framer.com on 2026-12-21

**User opinion and third-party sources**
- [G2: Linktree](https://www.g2.com/products/Linktree/reviews) · [G2: Bitly](https://www.g2.com/products/bitly/reviews) · [Capterra: Bitly](https://www.capterra.com/p/172575/Bitly/reviews/) · [Trustpilot: Bitly](https://www.trustpilot.com/review/bitly.com?page=3) · [Trustpilot: Dub](https://ca.trustpilot.com/review/dub.co) · [Trustpilot: Short.io](https://ca.trustpilot.com/review/short.io) · [Trustpilot: Beacons AU](https://au.trustpilot.com/review/beacons.ai) · [Trustpilot: Beacons SE](https://se.trustpilot.com/review/beacons.ai) · [Trustpilot: Bio.link](https://ch.trustpilot.com/review/bio.link) · [TechReviewer: Beacons](https://techreviewer.co/products/beacons) · [Gamma: Linktree alternatives](https://gamma.app/explore/content/guides/linktree-alternatives) (vendor) · [Mobbin: Linktree colours](https://mobbin.com/colors/brand/linktree.md) (third party) · [DEV: Plausible](https://dev.to/0012303/plausible-has-a-free-privacy-friendly-web-analytics-tool-357b) · [opensource.com: Plausible](https://opensource.com/article/20/5/plausible-analytics)
- Earlier Ruka research: [competitors.md](competitors.md), [sources/user-voice-trends.md](sources/user-voice-trends.md), [sources/link-in-bio.md](sources/link-in-bio.md)
