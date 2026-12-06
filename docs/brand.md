# K-Culture Files: brand and frontend design rules

Source of truth for the public site. Do not add colors or typefaces without a recorded decision.

## Palette

| Token | Value | Use |
|---|---|---|
| Celeste (primary) | `#8597ff` | Surfaces and accents: hero and page bands, section markers, header/footer rules, links' underline |
| Rosita | `#ff7da5` | Accent: hover underline, correction note border |
| Marrón dudoso | `#5b313e` | Headlines, links, buttons |
| Text gray | `#58595b` | Body text |

Tints for surfaces are mixes of the palette with white: Celeste 14% `#eef0ff`, Celeste 5% `#f9faff`, Rosita 14% `#ffedf2`.

## Typography

Hanken Grotesk **Light (300)** for body, decks and captions; **Black (900)** for headlines, labels, navigation and the wordmark.
Only these two weights are loaded. Files live in `src/app/(frontend)/fonts/` (SIL OFL, license included), loaded with `next/font/local`.

## Contrast (WCAG 2.x)

| Pair | Ratio | Rule |
|---|---|---|
| Celeste or Rosita text on white | 2.67 / 2.41 | Never use as text |
| Marrón on Celeste | 4.03 | Large text only (headlines 24px+) |
| Gray on Celeste | 2.63 | Never |
| Marrón on white / white on Marrón | 10.75 | Headlines, links, buttons |
| Gray on white | 7.01 | Body text |
| Marrón on Celeste or Rosita tint | 9.49 / 9.54 | Chips, kickers, correction note |

Focus rings use Marrón; Celeste is not enough contrast on white.

## Logo

Files in `public/brand/` are outlined vector paths in the three brand colors (no live text).

| File | Use |
|---|---|
| `k-culture-files-horizontal.svg` | Header and footer, through `BrandLogo` |
| `k-culture-files-stacked.svg` | Large placements; source of `og-default.png` |
| `k-culture-files-symbol.svg` | Favicon (`src/app/(frontend)/icon.svg`) and small square uses |

Rules:
- Place the logo only on white or the light tints (`#eef0ff`, `#f9faff`). No reversed version exists, so never on Celeste, Rosita or Marrón surfaces, where its crescents or letters disappear.
- The files are cropped tight; spacing comes from the layout.
- The tagline inside the lockups is artwork. It is unreadable below roughly 100px of logo height, so never depend on it.
- `public/brand/og-default.png` (1200×630) and `src/app/(frontend)/apple-icon.png` (180×180) were generated from the stacked and symbol logos. Regenerate them if the logos change.
