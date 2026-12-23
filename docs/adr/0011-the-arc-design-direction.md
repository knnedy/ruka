# The arc: a product-first design with one literal signature

Ruka's interface is calm and professional (warm neutrals, near-black ink, Schibsted Grotesk,
one orange-red accent), and its only signature is an arc that draws a link jumping from short
link to destination, in the logo, link rows, link creation and stats. "Ruka" means "jump", so the
twist explains itself without a concept to learn. Details live in `docs/design-system.md`.

## Considered Options

- **Postmark** (seals, stamps, postal states): read as old and needed explaining.
- **Violet and lime with Bricolage Grotesque:** competent but indistinguishable from generic
  2021-era SaaS and current AI-generated UI.
- **Five concept directions** (a mascot, Nairobi matatu art, colour-per-link tiles, stickers,
  chat bubbles): distinctive but too playful for a tool people trust with business links.

## Consequences

- The orange `#F2542D` fails text contrast on light backgrounds, so buttons use a deeper
  `brand-fill` and text uses `brand-ink`; the bright orange is kept for graphics.
- Bio pages are the exception to the restraint: twelve expressive themes, still AA-checked.
