# Ruka design system: the arc

The source of truth for how Ruka looks, reads and moves. Tokens live in `src/app/globals.css`
(`@theme`); this document explains them. Clickable prototypes of every screen, in light, dark and
phone sizes: https://claude.ai/artifact/MPrQUCpyDC4LP3xCi7153m (sources in `../ruka-design/site`,
outside this repo). Why this direction: [ADR 0011](adr/0011-the-arc-design-direction.md).

## Principles

1. **A product first.** Calm, fast and trustworthy enough for a business's links. No mascots,
   metaphors or concept styling.
2. **One signature: the arc.** Ruka means "jump". Every link jumps someone from a short link to
   a destination, and the arc draws exactly that. It is the only decorative idea.
3. **Plain words.** Say what happened and what to do next, in sentence case.
4. **One job per screen.** Show what's needed now; everything else is one click away.

## The arc

A dot (where the click starts), a curve, and an arrowhead (where it lands).

| Where | How |
| --- | --- |
| Logo | The jump (dot, arc, arrowhead) in `brand` with no tile, next to the lowercase wordmark `ruka`; no tile so it never reads as a link's site icon. App icons: the bare mark for browser tabs (brighter in dark mode), a white mark on a `brand` tile for home screens. All rendered by `scripts/make-icons.mts` |
| Link rows | Small arc between short link and destination, read as "goes to". `line-2` at rest, `brand` on the hovered or selected row |
| New link | Dotted arc from the destination field down to the short link field |
| Link details, visitor pages | Short link, arc, destination |
| Stats | Source-to-link chart drawn as arcs; the selected link's arcs in `brand` |
| Empty and 404 | One large dotted arc as the illustration (404: the arc lands on nothing) |
| Home page | Hero: the short link pill, one arc drawn on load (0.9 s) to the destination page; clicks then travel along it as dots and are counted. All still with reduced motion. Section points use the small row arc; the closing call to action uses the dotted arc |

Rules: never more than one arc per component; the arc always points from short link to
destination (left to right, or top to bottom); never use it as a loading spinner or bullet.

## Colour

Warm neutrals, near-black ink, one orange-red. The orange is for the primary action, the arc and
anything live; nothing else.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `bg` | `#F6F6F4` | `#0F0F11` | Page |
| `surface` | `#FFFFFF` | `#18181B` | Cards, panels, inputs |
| `sunken` | `#EFEFEC` | `#222226` | Segmented controls, quiet fills |
| `hover` | `#FAFAF8` | `#1D1D21` | Hovered rows |
| `ink` | `#17171A` | `#F3F3F1` | Text, primary (ink) buttons |
| `ink-2` | `#45454B` | `#C6C6CB` | Secondary text |
| `muted` | `#6B6B72` | `#8F8F97` | Hints, labels, meta |
| `line` | `#E6E6E2` | `#26262B` | Dividers, card borders |
| `line-2` | `#D8D8D3` | `#35353B` | Input borders, the resting arc |
| `chart-bar` | `#D6D6D0` | `#36363C` | Chart bars at rest; the best bar and anything live use `brand` |
| `chart-prev` | `#A9A9A2` | `#66666E` | The dashed previous-period line |
| `chart-mid` | `#8C8C86` | `#77777F` | The middle part of a stacked bar (Clicks from a link in bio), between `chart-bar` and `brand` |
| `brand` | `#F2542D` | `#FF6A45` | Arc, live dot, logo tile, graphics. **Not for text or white-on-brand fills** |
| `brand-fill` | `#D43C14` | `#D43C14` | Background of brand buttons (white text) |
| `brand-ink` | `#C23A17` | `#FF9C82` | Brand-coloured text |
| `brand-soft` | `#FFEDE7` | `rgb(255 106 69 / .15)` | Live pill, highlighted bars |
| `ok` | `#1E7F4F` | `#4CC38A` | Success, increases |
| `warn` | `#A15C00` | `#F0B35A` | Unsaved changes, pending DNS |
| `danger` | `#C42B2B` | `#FF7B7B` | Errors, delete |

Measured contrast (WCAG 2.x), checked 2026-12-22:

- Light, on `surface`: `ink` 17.9, `ink-2` 9.5, `muted` 5.1, `ok` 5.0, `warn` 5.2, `danger` 5.6. On `bg`: `muted` 4.9.
- Dark, on `surface`: `ink` 16.0, `ink-2` 10.4, `muted` 5.5, `brand` 6.2, `ok` 8.0, `warn` 9.5, `danger` 7.1.
- White on `brand-fill` 4.7; `brand-ink` on `brand-soft` (light) 4.7.
- `brand` on light `bg` is 3.2, enough for graphics (3:1) but not for text. That is why
  `brand-fill` and `brand-ink` exist.

QR codes always render dark modules on white, in both themes, so they scan.

## Type

**Schibsted Grotesk** (variable, 400 to 800, loaded with `next/font`) for everything. No second
family, no monospace in the UI. Bio page themes bring their own fonts (see below).

| Role | Size / line height | Weight | Tracking |
| --- | --- | --- | --- |
| Page title | 26 / 1.15 | 750 | -0.03em |
| Big number | 28 to 30 / 1.1 | 700 | -0.03em |
| Section title | 15.5 / 1.3 | 700 | 0 |
| Body | 14.5 / 1.45 | 400 | 0 |
| Short link | 15 | 650 (`ruka.to/` at 400 in `muted`) | -0.01em |
| Meta, hints | 12.5 to 13 | 500 | 0 |

Sentence case everywhere. Numbers use `toLocaleString` grouping; don't apply `tabular-nums` to
sentences (it spaces out punctuation in this font).

## Space, shape, depth

- Spacing in 4px steps; page gutters 36px desktop, 16px phone.
- Radius: 8 (small controls), 10 (buttons, inputs), 12 to 16 (cards), 20 (dialogs), full (pills).
- Depth comes from `line` borders, not shadows. Shadows only on things that float: dialogs,
  toasts, menus.

## Components

| Component | Notes |
| --- | --- |
| Button | `primary` (ink), `brand` (one per screen, the main action), `outline`, `ghost`, `destructive`. 36px default, 32px small, 44px+ on phones |
| Link row | Site-icon tile, short link, arc, destination; meta line; status pill only when not normal; clicks with weekly change; Copy and More appear on hover and focus |
| Site-icon tile | 34px rounded square, the destination's initial, colour derived from its hostname (same site, same colour) |
| Live pill | `brand-soft` with a `brand` dot: "12 this hour" |
| Recap line | One sentence under the page title, key facts in `ink` 650 |
| Segmented control | Filters (All, Active, Paused, Expired) with counts |
| Toast | Ink background, white text, one action: "ruka.to/winter is live. Copied" |
| Bulk bar | Floats at the bottom while Links are selected; ink like a toast: count, Select all, Tags (each tag shows all, some or none of the selection), Pause or Resume, Delete. The site-icon tile turns into a checkbox on hover, focus or tap |
| QR code | Rounded modules, rounded finder eyes, Ruka tile in the centre (error correction H) |
| App shell | Sidebar (232px) on desktop; under 760px a bottom tab bar: Links, Bio page, New, Stats, Settings |

## Bio page themes

Twenty-four presets, all available to everyone (ADR 0005), filtered in the editor as Light,
Dark and Colourful. Light: Paper, Editorial, Mono, Blush, Matcha, Dune, Sunset, Lavender, Chrome,
Riso. Dark: Ink, Noir, Night, Aurora, Lagoon, Forest, Terminal, Arcade. Colourful: Ember, Pop,
Citrus, Bubblegum, Cobalt, Poster. Each sets background (colour, gradient, mesh or pattern), text,
button fill, button style (fill, outline, shadow, glass, soft), corner radius and fonts, plus a
finish only presets carry: a title font and treatment (weight, case, italic, size), button label
alignment and case, fine grain, a soft glow behind the profile and an avatar ring. Picking a font
by hand sets the name too. Fonts (self-hosted, loaded only when a Page uses them): Schibsted
Grotesk, Space Grotesk, Syne, Fredoka, Unbounded, Archivo Black, Anton, Instrument Serif,
Fraunces, Young Serif, Bodoni Moda, JetBrains Mono, Pixelify Sans. Every preset, and every custom
combination, must pass WCAG AA for text and buttons; the editor checks contrast live and says so.

## Writing

- Say what happened and what to do next. "That's not it. Check with whoever sent you the link."
- Name things by what people control: links, QR codes, bio page, stats, domains.
- An action keeps its name through the flow: "Create link" produces "ruka.to/winter is live".
- Errors don't apologise and are never vague. Empty screens invite one action.
- Privacy is stated plainly where it matters: "Place and source only. Ruka never tracks who someone is."
- No pricing, plans or limits in copy while Ruka is a portfolio project.

## Motion

Short and purposeful: 150 to 200ms ease-out for hovers and toasts; the arc may draw on (stroke
dash) when a link is created. Everything respects `prefers-reduced-motion`.

## Avoid (the generic "AI look")

Violet or indigo primaries, gradient words in headlines, "New" badge pills, Inter, Geist or
Bricolage, everything wrapped in soft cards, a sparkline in every row, number tiles over a
gradient area chart, glowing "live" dots in lime, emoji as icons. Also: mascots, metaphors and
themed concepts (rejected in earlier rounds; see ADR 0011).

## Accessibility

WCAG 2.2 AA: contrast as above, visible focus rings (`ink`, 2px offset), labels tied to inputs,
44px touch targets on phones, light and dark, reduced motion. Playwright journeys run axe checks
on the auth and visitor pages.
