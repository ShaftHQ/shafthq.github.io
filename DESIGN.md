# DESIGN.md — Automatest Portal Caliber v2.0 Design-Token Contract

> **Design System:** Caliber v2.0 (`caliber-v1` asset geometry in `static/img/brand/brand-manifest.json`, live token source in `src/css/tokens.css`, contrast bridge in `src/css/custom.css`).
> **Enforcement:** `node scripts/ci/ui-anti-slop-sarif.mjs --check`, `node scripts/verify_brand_manifest.mjs`, `node tests/design-contrast.test.js`, and `node scripts/check-web-budgets.mjs`.

## 1. Hierarchical Token Precedence

Styles resolve in strict cascade order:

1. `src/css/tokens.css` (`@layer tokens, infima-bridge, components`, hard size ceiling `< 3,072` bytes).
2. `DESIGN.md` (this site-wide token and vector/motion contract).
3. `pages/<slug>.md` (optional per-page overrides that may only reference approved `--b-*` or `--site-*` CSS variables and must preserve WCAG 2.2 AA contrast).

## 2. Approved Caliber v2.0 Palette (`src/css/tokens.css`)

### ChaosEngine and Portal Root (`html.plugin-id-chaos`, `[data-product='chaos']`)

| Token | Light Theme | Dark Theme | Role |
| :--- | :--- | :--- | :--- |
| `--b-void` | `#F2F7FF` | `#0F172A` | Canvas background |
| `--b-surf` | `#FFFFFF` | `#1E293B` | Elevated card / panel surface |
| `--b-fg` | `#0F172A` | `#F2F7FF` | Primary body and heading text |
| `--b-muted` | `#3A4556` | `#CBD5E1` | Secondary labels and `.theme-last-updated` |
| `--b-accent` | `#C4162A` | `#FB7185` | Primary ChaosEngine brand accent |
| `--b-on-accent` | `#FFFFFF` | `#0F172A` | Foreground text on accent surfaces |
| `--b-ion` | `#2F7DFF` | `#2F7DFF` | Telemetry / action highlight |
| `--b-telem` | `#0B6BCB` | `#61D4FF` | Secondary technical link / badge |
| `--b-seal` | `#C4162A` | `#FB7185` | Seal / warning border |
| `--b-pass` | `#14804A` | `#22C55E` | Verified checkpoint pass state |
| `--b-line` | `#0F172A24` | `#F2F7FF24` | Hairline structural border |

### SHAFT Engine (`html.plugin-id-shaft`, `[data-product='shaft']`)

| Token | Light Theme | Dark Theme | Role |
| :--- | :--- | :--- | :--- |
| `--b-void` | `#F5FDFF` | `#07111F` | Canvas background |
| `--b-surf` | `#FFFFFF` | `#102A31` | Elevated card / panel surface |
| `--b-fg` | `#102A31` | `#F5FDFF` | Primary body and heading text |
| `--b-muted` | `#2C4C55` | `#B9DCE5` | Secondary labels and `.theme-last-updated` |
| `--b-accent` | `#005EA8` | `#4CC2FF` | Primary SHAFT brand accent |
| `--b-on-accent` | `#FFFFFF` | `#07111F` | Foreground text on accent surfaces |
| `--b-ion` / `--b-telem` | `#005EA8` | `#4CC2FF` | Action and telemetry accent |
| `--b-seal` | `#4CC2FF` | `#4CC2FF` | Highlight border |
| `--b-pass` | `#14804A` | `#22C55E` | Verified checkpoint pass state |
| `--b-line` | `#102A3126` | `#F5FDFF29` | Hairline structural border |

## 3. Sandboxed Vector, Brand Asset, and Motion Policy

1. **First-party brand marks**: every brand mark and MCP client icon MUST be verified in `static/img/brand/brand-manifest.json` (`stand_ins_allowed: false`). External Simple Icons CDN URLs are forbidden.
2. **Zero-CLS dual-theme sizing**: every rendered SVG and diagram MUST declare explicit `width`, `height`, and `aspectRatio` (and `viewBox` inside the SVG). Prefer pure-CSS dual-theme `<img>` visibility toggles over hydration-unmounting components to hold `CLS = 0.000`.
3. **Sandboxed Lottie policy**: any Lottie animation embedded on the portal MUST run with `runExpressions: false` (disabling dynamic JS expression evaluation), pin vendored MIT `lottie-web` locally (zero external unpinned CDN scripts), honor `prefers-reduced-motion: reduce`, and keep explicit container dimensions.
4. **OSI license firewall**: bundling non-OSI animation runtimes (such as commercial GSAP plugins) is prohibited.
5. **Executable SVG ban**: `<script>`, `<foreignObject>`, inline `on*` event attributes, `javascript:` URIs, and `data:text/html` URIs are strictly banned in all static SVGs.

## 4. Accessibility, Reflow, and Contrast Barriers

- Normal text contrast `>= 4.5:1` and large text / UI component contrast `>= 3.0:1` in both settled Light and Dark themes (verified via `tests/design-contrast.test.js` and Playwright `axe-core` settled-theme checks on `.theme-last-updated`).
- Minimum interactive target size `2.75rem` (`44px`) on buttons, tabs, nav toggles, summaries, and footer links.
- Zero horizontal overflow (`scrollWidth <= clientWidth + 1`) down to `320px` and at `125%` root font scale (`360px` / `384px`).
- All transitions and animations collapse under `@media (prefers-reduced-motion: reduce)`.
- Never use raw color alone for status indicators; pair every semantic state with explicit text or `aria-label`.

## 5. Per-Page Override Pattern (`pages/<slug>.md`)

When a landing or studio page requires specialized layout geometry or surface grouping, document the override in `pages/<slug>.md` with:

- Target route slug and owning component path.
- Token mappings referencing only `--b-*` or `--site-*` CSS variables.
- Explicit CLS dimensions (`width`, `height`, `aspect-ratio`) and mobile reflow breakpoint notes.
- Proof that `node scripts/ci/ui-anti-slop-sarif.mjs --check` exits `0`.
