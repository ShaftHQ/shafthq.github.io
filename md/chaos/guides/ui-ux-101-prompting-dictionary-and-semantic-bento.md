# UI/UX 101 Prompting Dictionary & 2-Seed Semantic Bento Architecture

Deterministic OG01-ST10 prompting vocabulary, hue-locked OKLCH 2-seed semantic token synthesis, 286-byte DCT-II BlurHash LQIP, and +D/12 optical centering across Chaos, SHAFT, Automatest, and OMG.

Canonical HTML: https://docs.automatest.org/chaos/guides/ui-ux-101-prompting-dictionary-and-semantic-bento
Hub Index: https://docs.automatest.org/llms.txt

# UI/UX 101 Prompting Dictionary & 2-Seed Semantic Bento Architecture

Prompting coding and design agents with vague directives (*"make the UI cleaner"*) produces generic layouts, raw hex leaks, and WCAG 2.2 contrast regressions. Wave `UXD` codifies ten concrete, machine-verifiable UI/UX primitives (`OG01` through `ST10`) across all ten repositories with `+0 B` L1 context growth, `+0 B` `src/css/tokens.css` growth, and `+0` third-party dependencies.

:::info Status
The Wave `UXD` OKLCH 2-seed DTCG synthesizer, 286-byte DCT-II BlurHash BMP compiler, Shoelace optical-center solver, and JDK 17 OculiX/SHAFT verification oracles documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1525`](https://github.com/AutomatestHQ/chaos-engine/issues/1525), [`AutomatestHQ/chaos-cut#181`](https://github.com/AutomatestHQ/chaos-cut/issues/181), [`AutomatestHQ/chaos-control#440`](https://github.com/AutomatestHQ/chaos-control/issues/440), [`AutomatestHQ/shaft#8902`](https://github.com/AutomatestHQ/shaft/issues/8902), [`AutomatestHQ/chaos-terminal#386`](https://github.com/AutomatestHQ/chaos-terminal/issues/386), and [`AutomatestHQ/chaos-vr#156`](https://github.com/AutomatestHQ/chaos-vr/issues/156).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/uiux101-semantic-bento-architecture-light.svg"
    alt="UI/UX 101 Prompting Dictionary and 2-Seed Semantic Bento Pipeline (Light)"
    width="960"
    height="340"
    style={{aspectRatio: '960 / 340', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/uiux101-semantic-bento-architecture-dark.svg"
    alt="UI/UX 101 Prompting Dictionary and 2-Seed Semantic Bento Pipeline (Dark)"
    width="960"
    height="340"
    style={{aspectRatio: '960 / 340', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave UXD OG01..ST10 lexicon, hue-locked OKLCH solver, 286-byte BlurHash BMP LQIP, and +D/12 optical-center gates (CLS = 0.000).</figcaption>
</figure>

## 1. The Ten Deterministic Primitives (`OG01..ST10`)

| Code | Term | Prompt Intent Unlocked | Enforced Quantitative Gate |
| :--- | :--- | :--- | :--- |
| `OG01` | **Open Graph** | Structured link unfurling cards | `1200x630` (`1.91:1`) `https://` `og:image` (`< 300 KB`), `og:title <= 60` chars, `summary_large_image` |
| `GZ02` | **Gaze cueing** | Attention steering toward primary action | Portrait/avatar eye-line & directional cues converge on CTA column (`rtl_mirrored: true`) |
| `HD03` | **HiDPI images** | Crisp retina rendering without 1x bloat | `srcset` + non-empty `sizes`, `image-set()`, or inline SVG (`naturalWidth >= clientWidth * min(dpr, 2)`) |
| `MC04` | **Microcopy** | Self-explanatory controls & error recovery | `Verb + object` CTAs and `cause + remedy` error guidance; bans `Submit` / `Click here` |
| `OC05` | **Optical center** | Perceptual balance on asymmetric shapes | Area-moment centroid alignment (`+D/12 = +8.33%` play-triangle right nudge; `-2.5%` vertical lift) |
| `AF06` | **Affordance** | Perceived clickability & state feedback | All 8 states (`hover`, `focus-visible >= 3:1`, `active`, `disabled`, `loading`, `empty`, `error`) + `48dp`/`44pt`/`40px` |
| `FL07` | **Front-loading** | F-pattern rapid scannability | Domain noun/verb in first 3 words (`<= 18` chars); strips boilerplate `Welcome to` / `Are you sure` |
| `BH08` | **BlurHash** | Smooth zero-flash media loading | `4x3` (28-char) DCT-II Base83 compiled to `286 B` inline `data:image/bmp` (`0 B` client JS) |
| `LS09` | **Layout shift** | Geometry stability across hydration | `CLS = 0.000` via intrinsic `width`/`height` or `aspect-ratio` + `tabular-nums` on live counters |
| `ST10` | **Semantic tokens** | Instant role-based retheming | W3C DTCG `2025.10` role tokens (`0` raw hex or `--primitive-*` leaks in component rules) |

## 2. Why Naive 2-Color Prompting Fails WCAG 2.2 AA (And How `ST10` Fixes It)

A popular two-color bento demo pairs vivid crimson `#F31B5C` (`OKLCH 0.6213, 0.2382, 13.07 deg`) with pastel blush `#FFE3EA` (`OKLCH 0.9406, 0.0320, 0.81 deg`). Direct sRGB luminance math exposes two hidden traps:

1. `#F31B5C` on `#FFE3EA` yields **`3.402:1`**, passing WCAG 1.4.11 (`3.0:1`) for large vinyl, dial, and VU meter graphics while **failing** WCAG 1.4.3 (`4.5:1`) for `11-13px` receipt and departure-board microcopy.
2. Both `#FFFFFF` (`4.100:1`) and `#0F172A` (`4.355:1`) fall below `4.5:1` for small label copy over solid `#F31B5C` fills.

`synthesize_two_seed_dtcg_bento_tokens()` preserves hue (`H = 13.0 deg`) in OKLCH while solving exact lightness steps: `ink.on_tint = #CD004A` (`4.72:1` AA), `ink.on_tint_aaa = #9C0036` (`7.07:1` AAA), and `ink.on_accent = #0B1225` (`4.54:1` AA), emitting paired Light and Dark W3C DTCG `2025.10` token sets across all six bento widget archetypes.

## 3. Optical Centering (`+D/12`) & Zero-JS `286 B` BlurHash BMP

- **Shoelace Area-Moment Centroid (`OC05`)**: A right-pointing play triangle of width `W_tri = 0.5 D` has centroid `W_tri / 3` versus bounding-box center `W_tri / 2`, requiring a rightward optical offset of `dx = +W_tri / 6 = +D / 12` (`+4.0 px` inside a `48 px` circular control) plus `-2.5%` vertical horizon lift.
- **Zero-JS Build-Time BlurHash (`BH08`)**: Pre-compiles `4x3` (28-character) Base83 DCT-II BlurHash strings at build or server time into `286-byte` `8x6` 24-bit `data:image/bmp;base64` URIs inside `aspect-ratio`-locked containers (`0 B` client JS, eliminating ~`24,576` UI-thread `cos()` calls).
- **Clean-Room Firewall**: Excludes `CC-BY-4.0` and `CC-BY-NC-ND` third-party prompt/color kits with zero copied upstream lines.

## 2-Seed Semantic Bento Contract Example

```json
{
  "wave": "UXD",
  "primitives": ["OG01", "GZ02", "HD03", "MC04", "OC05", "AF06", "FL07", "BH08", "LS09", "ST10"],
  "dtcgSpec": "2025.10",
  "twoSeedRemediation": {
    "accentSeed": "#F31B5C",
    "tintSeed": "#FFE3EA",
    "rawPairContrast": 3.402,
    "inkOnTintAA": "#CD004A",
    "inkOnTintAAA": "#9C0036",
    "inkOnAccentAA": "#0B1225"
  },
  "opticalCenterPlayOffsetRatio": 0.083333,
  "blurHashLqip": {
    "grid": "4x3",
    "hashLength": 28,
    "inlineBmpBytes": 286,
    "clientJsBytes": 0
  },
  "tokensCssDeltaBytes": 0
}
```

## Related

- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Stitch DESIGN.md and W3C DTCG 2025.10 Token Compiler](/chaos/agents/stitch-design-md-and-dtcg-compiler)
- [Agent-Ready Design System & Spec Governance](/chaos/agents/agent-ready-design-system-and-spec-governance)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
