# SHAFT UI Design Language

This file is the canonical reference for visual styling changes in the Docusaurus site.

## Approved palette (site-wide)

Live product theming runs on `--b-*` tokens defined in `src/css/tokens.css` (bridged to `--ifm-*` inside `@layer infima-bridge`), paired with `--site-*` bridge tokens verified by `tests/design-contrast.test.js`:

- **Quantum Mandate (`html.plugin-id-chaos` / `[data-product='chaos']`, portal root):** `--b-void` (`#F2F7FF` light / `#06080D` dark), `--b-surf` (`#FFFFFF` / `#10141C`), `--b-fg` (`#10141C` / `#F2F7FF`), `--b-muted` (`#3A4556` / `#B8C7DC`), `--b-accent` (`#C8192E` / `#FF5C6C`), `--b-on-accent` (`#FFFFFF` / `#06080D`), `--b-ion` (`#2F7DFF`), `--b-telem` (`#0B6BCB` / `#61D4FF`), `--b-seal` (`#FF3B4D`), `--b-pass` (`#14804A` / `#22C55E`), `--b-line`.
- **Atlantic Evidence (`html.plugin-id-shaft` / `[data-product='shaft']`):** `--b-void` (`#F5FDFF` light / `#07111F` dark), `--b-surf` (`#FFFFFF` / `#102A31`), `--b-fg` (`#102A31` / `#F5FDFF`), `--b-muted` (`#2C4C55` / `#B9DCE5`), `--b-accent` (`#005EA8` / `#4CC2FF`), `--b-on-accent` (`#FFFFFF` / `#07111F`), `--b-ion` / `--b-telem` (`#005EA8` light / `#4CC2FF` dark), `--b-seal` (`#4CC2FF`), `--b-pass` (`#14804A` / `#22C55E`), `--b-line`.

The legacy `--site-*` palette below remains documented as the contrast-audit baseline for landing and shared chrome:

### Light theme
- Primary: `#005ea8` (`--site-color-primary`; legacy RGB bridge `--site-color-primary-rgb` remains `0, 110, 192`)
- Deep: `#102a31` (`--site-color-deep`)
- Deep-alt: `#181f2a` (`--site-color-deep-alt`)
- Deep RGB: `16, 42, 49` (`--site-color-deep-rgb`)
- Deep-alt RGB: `24, 31, 42` (`--site-color-deep-alt-rgb`)
- Muted: `#c8d6e7` (`--site-color-muted`)
- Muted RGB: `200, 214, 231` (`--site-color-muted-rgb`)
- On-dark: `#ffffff` (`--site-color-on-dark`)

### Dark theme
- Primary: `#4cc2ff` (`--site-color-primary`)
- Primary RGB: `76, 194, 255` (`--site-color-primary-rgb`)
- Deep: `#07111f` (`--site-color-deep`)
- Deep-alt: `#102a31` (`--site-color-deep-alt`)
- Deep RGB: `7, 17, 31` (`--site-color-deep-rgb`)
- Deep-alt RGB: `16, 42, 49` (`--site-color-deep-alt-rgb`)
- Muted: `#dff5f4` (`--site-color-muted`)
- Muted RGB: `223, 245, 244` (`--site-color-muted-rgb`)
- On-dark: `#f5fdff` (`--site-color-on-dark`)

### Landing action tokens (#1128)

- Hero action: `#4cc2ff` (`--site-hero-primary`) with `#07111f` text (`--site-hero-on-primary`) in both themes. Light primary `#006ec0` measures 2.86:1 against the deep hero surface (below the 3:1 UI minimum); `#4cc2ff` measures 7.49:1 and its text 9.44:1.
- Pass tick: `--site-color-pass` with `--site-on-pass` (`#ffffff` light, `#07111f` dark).

### Semantic status colors

- Light pass: `#14804a`; dark pass: `#4ade80`.
- Light warning: `#8a5a00`; dark warning: `#fbbf24`.
- Light fail: `#c53030`; dark fail: `#ff6b6b`.
- Primary indicates action, selection, focus, or progress. Progress never uses pass or fail colors.
- Pass indicates an explicitly passed checkpoint only. Ordinary successful actions remain primary.
- Fail indicates a failed checkpoint, error, exception, or throwable only.
- Warning indicates an actionable warning.

## Typography tokens

- `--site-font-heading`
- `--site-font-display`
- `--site-font-display-small`
- `--site-font-body-large`
- `--site-font-body`
- `--site-font-label`
- `--site-font-small`
- `--site-font-caption`
- `--site-font-code`
- `--site-font-code-small`
- `--site-font-card-title-lg`
- `--site-font-card-title`
- `--site-font-card-title-md`
- `--site-font-card-title-sm`

### Font weights

- `--site-font-weight-regular: 500`
- `--site-font-weight-medium: 600`
- `--site-font-weight-bold: 700`

Only these weights are allowed for reusable UI styles: `400|500|600|700`.

## Styling rule

**Migration rule**: Do not use raw hex/RGB values for reusable UI elements unless the change is explicitly justified and listed as an exception. Use `var(--site-*)` for all shared, reusable UI styles and map exceptions in `src/css/custom.css`.

### Allowed exceptions

- One-off brand marks, inline SVG data, or highly component-specific decorative effects.
- Hard-coded values that are already part of external embeds where theming is not practical.
- `docusaurus.config.js` Mermaid theme variables.
- Focus outlines and semantic utility shadows when tokenized colors fail contrast; capture those overrides as token references in `src/css/custom.css`.

## Navigation, focus, and viewport rules

- Reduced motion turns off every transition and animation site-wide (`src/css/custom.css`).
- The site follows the visitor's OS colour scheme until they pick a theme (`respectPrefersColorScheme`).

- Keyboard focus uses a 3px solid `--ifm-color-primary` outline site-wide. On
  deep landing surfaces (hero, final CTA, surface explorer, footer) the ring uses
  `--site-color-on-dark`, because primary blue is below 3:1 there.
- Links inside docs prose and entity fact pages are underlined; color alone is not enough in the dark theme.
- The current sidebar page and navbar section carry an inset primary bar plus
  weight, not only a tint.
- Touch targets in the mobile/tablet navigation and on coarse pointers are at
  least 44px (`2.75rem`).
- Large monitors scale the root font size (106.25% from 1920px, 118.75% from
  2400px, 137.5% from 3200px) and widen `--ifm-container-width-xl` and
  `--doc-sidebar-width` with it. Mermaid labels are capped at 14px because
  Mermaid sizes nodes from its own 16px text measurement.

## Code block and Mermaid constraints

- Code blocks should only receive global shell shaping from `src/css/custom.css` (`pre`, `.theme-code-block`, `.prism-code`), while Prism token colors should remain untouched unless contrast must be improved.
- Contrast exception: `docusaurus.config.js` replaces the Prism GitHub (light)
  and Dracula (dark) token colors that fall below 4.5:1 with same-hue shades
  that clear it. Keep that map when changing Prism themes.
- Mermaid styling should be constrained to labels, node/edge strokes, and highlights via:
  - `docusaurus.config.js` (`themeConfig.mermaid`)
  - `.docusaurus-mermaid-container` in `src/css/custom.css`
- Avoid structural overrides (no node/edge class rewrites that alter diagram layout).

## PR checklist for future UI edits

1. Use `src/css/custom.css` tokens as defaults for all site-wide style updates.
2. Replace existing shared sizes/colors in changed modules with the closest matching `--site-*` token.
3. Keep font weights to 400/500/600/700.
4. Keep component-unique/viewport-driven sizes only when needed for layout.
5. Ensure landing, docs cards, `code`/`pre`, and Mermaid visuals remain on the same blue-centric palette.
6. Run a quick grep for `landing-` and hard-coded palette values before handoff.
7. Document any justified token exceptions in this file and this checklist.
8. Interactive components ship focus, loading, empty, and error states. Match
   a loading placeholder to the real layout's dimensions instead of a
   centered spinner.

## Admonition severity vocabulary

The Docusaurus admonition type is not a stylistic choice — it signals consequence severity to the reader. Every callout uses exactly one of the following types, chosen against this vocabulary:

- `:::tip` — An optional best practice or shortcut. The reader can skip it without harm.
- `:::note` — A neutral aside or qualification of the surrounding text. Adds context, not risk.
- `:::info` — A supplementary factual detail: version behavior, defaults, or environment specifics.
- `:::warning` — Ignoring this can make an action fail, silently misbehave, or have side effects.
- `:::danger` — The consequence is irreversible, destructive, or security-sensitive.
- `:::caution` — Do not use. It is a legacy alias of `warning`. Convert any occurrence to `:::warning`.

**Migration rule**: when a callout's body describes a failure mode, a destructive outcome, or a security consequence that its current type does not cover, reclassify it to the type above that matches — do not reword the body to fit the existing type.

## Content style guide

Binding rules for prose in `docs/`:

1. **Descriptive link text.** Never use bare "here" or "click here" as link text — the link text itself must describe the destination.
2. **One end-of-page navigation pattern.** Every page ends with a single `## Related` section listing internal links. Do not add a separate inline navigation line (for example `[A](...) · [B](...)`); fold every destination into `## Related`.
3. **Sentence-case headings.** Capitalize only the first word and proper nouns.
4. **Short paragraphs.** Prefer two to four sentences per paragraph; break up longer explanations with lists or subheadings.
5. **Runnable example required.** Every doc includes at least one fenced, runnable code example relevant to its topic.
6. **Second-person imperative tone.** Address the reader directly and lead with verbs ("Run…", "Add…", "Configure…") rather than passive or third-person phrasing.
7. **Sparing em dashes.** Prefer a period, comma, colon, or parentheses. The
   public docs currently average about four to five em dashes per page, which
   reads as generated rather than written. Table cells and numeric ranges are
   exempt.
8. **No inflated vocabulary.** Do not use `seamless`/`seamlessly`, `robust`,
   `leverage` (as a verb), `comprehensive`, or `essential` as praise. Say what
   the thing does. "Integrates seamlessly with" is "works with"; "leverage
   the fluent API" is "use the fluent API".
9. **Plain copulas.** Prefer "is", "are", "has" over "serves as", "stands
   as", "represents a", "boasts".

### Editing pass

When rewriting existing prose rather than authoring new prose, run one pass
before committing: draft the rewrite, then ask two questions of it.

1. What still marks this as generated rather than written?
2. Does the rewrite state any fact, name, number, version, or citation that
   is not in the source or verified against engine source?

A rewrite that invents a specific detail is a defect even when it reads
better than the vague original. Opinion and phrasing are yours to change;
factual claims are not.

Rules 7-9 and the editing pass above are re-expressed from blader/humanizer
(MIT, Copyright (c) 2025 Siqi Chen); the states rule in the PR checklist below
is re-expressed from leonxlnx/taste-skill (MIT, Copyright (c) 2026 Leonxlnx).
