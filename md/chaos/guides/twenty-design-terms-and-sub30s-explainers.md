# Twenty Design Terms and Sub-30s Explainers (DT01..DT20)

Deterministic engineering formulas, WCAG 2.2 audits, sub-30s micro-explainer structure, and Review Artifact workflows for the 20 Design Terms (DT01..DT20) across SHAFT Engine, Chaos Terminal, and Chaos Hub.

Canonical HTML: https://docs.automatest.org/chaos/guides/twenty-design-terms-and-sub30s-explainers
Hub Index: https://docs.automatest.org/llms.txt

# Twenty Design Terms and Sub-30s Explainers (`DT01..DT20`)

Wave `CDT` translates 20 typography, layout, color, and motion terms (`DT01..DT20`) into deterministic build/audit oracles, mobile terminal ergonomics, content-addressed Review Artifact bundles, and sub-30s micro-explainers with `+0 B` `src/css/tokens.css` growth and `+0` third-party runtime dependencies.

:::info Status
The Wave `CDT` `DT01..DT20` capsize CLS solver, JDK 17 `TwentyDesignTermsAuditOracle`, Chaos Terminal combobox/safe-area governor, and Chaos Hub Review Artifact SARIF streamer documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1530`](https://github.com/AutomatestHQ/chaos-engine/issues/1530), [`AutomatestHQ/chaos-cut#185`](https://github.com/AutomatestHQ/chaos-cut/issues/185), [`AutomatestHQ/chaos-control#444`](https://github.com/AutomatestHQ/chaos-control/issues/444), [`AutomatestHQ/shaft#8906`](https://github.com/AutomatestHQ/shaft/issues/8906), [`AutomatestHQ/chaos-terminal#389`](https://github.com/AutomatestHQ/chaos-terminal/issues/389), and [`AutomatestHQ/chaos-vr#159`](https://github.com/AutomatestHQ/chaos-vr/issues/159).
:::

## Architecture Overview (`CLS = 0.000`)

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/twenty-design-terms-architecture-light.svg"
    alt="Wave CDT Twenty Design Terms DT01 through DT20 Architecture (Light)"
    width="960"
    height="340"
    style={{aspectRatio: '960 / 340', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/twenty-design-terms-architecture-dark.svg"
    alt="Wave CDT Twenty Design Terms DT01 through DT20 Architecture (Dark)"
    width="960"
    height="340"
    style={{aspectRatio: '960 / 340', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave CDT single-pass SHAFT MCP oracle, Chaos Terminal safe-area combobox governor, Chaos Hub CAS/SARIF Review Artifact pipeline, and sub-30s micro-explainer delivery (CLS = 0.000).</figcaption>
</figure>

## 1. Complete Term & Formula Reference (`DT01..DT20`)

| ID | Term | Engineering Invariant / Formula |
| :--- | :--- | :--- |
| `DT01` | **Kerning** | `font-kerning: normal` enabled for display and body text |
| `DT02` | **Optical centre** | Cap/x-height vertical trim (`0..4px`) so glyphs visually align |
| `DT03` | **Tabular numbers** | `font-variant-numeric: tabular-nums` with `0px` advance jitter |
| `DT04` | **Layout shift** | Fallback font `size-adjust = (cap_primary / cap_fallback) * 100%`, `ascent-override = (ascent_primary / sizeAdjustRatio) * 100%`, `CLS == 0.0` |
| `DT05` | **Tracking** | Size-adaptive em curve (`abs(em) <= 0.04` display / `0.05` body); strict `0em` lock for Arabic cursive script |
| `DT06` | **Optimistic update** | Requires rollback snapshot + idempotency key; forbidden on destructive and auth gates |
| `DT07` | **x-height** | Ratio `rx = xHeight / upm` within `[0.42, 0.62]` for crisp small-size legibility |
| `DT08` | **Touch target** | Minimum `48dp` Android / `44pt` iOS / `40px` Web with `>= 8px` gap |
| `DT09` | **Leading** | Line-height multiplier `>= 1.15` Latin, `>= 1.50` Arabic headroom, `<= 2.0` |
| `DT10` | **Origin-aware animation** | Anchor `transform-origin` directly to the triggering control |
| `DT11` | **OKLCH** | Perceptual lightness `L` in `[0,1]`, chroma `C` clamped inside linear sRGB gamut `[0,1]^3` |
| `DT12` | **Widow** | Non-breaking tail binder and `text-wrap: balance` / `pretty` |
| `DT13` | **Safe area** | Respect `env(safe-area-inset-*)`, Android `WindowInsets` cutout/IME, and vertical chrome clearance |
| `DT14` | **Stagger** | Capped per-item step `min(req, 180 / (N - 1))` so total cascade is `<= 180ms` |
| `DT15` | **Line length** | `45..75ch` web prose, `32..48ch` mobile/card, `<= 38ch` video banner |
| `DT16` | **Affordance** | Explicit interactive signifiers; ban false-button static pills |
| `DT17` | **Combobox** | WAI-ARIA 1.2 `role="combobox"`, `aria-expanded`, `aria-activedescendant`, keyboard nav, and `isComposing` IME guard |
| `DT18` | **Interruptible animation** | C1 velocity-preserving spring retargeting (`abs(v_in - v_out) <= 1e-3`) |
| `DT19` | **Progressive disclosure** | `L0 <= 5` groups and `<= 1` primary CTA per view |
| `DT20` | **Shared element transition** | Unique `view-transition-name` and scale-compensated `borderRadius / scale` FLIP morph using pure `transform` and `opacity` |

## 2. Sub-30s Word-Timed Micro-Explainers & Review Artifacts

1. **Hook (0s to 2s)**: Name the term and show the broken vs fixed frame immediately.
2. **Mechanism (2s to 20s)**: Display one live formula (`size-adjust`, `rx = xHeight / upm`, or `180 / (N - 1)`) with visual callouts anchored to the trigger.
3. **Rule Check (20s to 28s)**: Confirm `DT01..DT20` pass status inside the Chaos Hub Review Artifact bundle (`cas://sha256/<64hex>`, `<= 64 KiB`).
4. **Spoke Execution**:
   - **SHAFT Oracle** (`TwentyDesignTermsAuditOracle`) scores live web/mobile UI snapshots in one pass.
   - **Chaos Terminal Governor** (`TerminalCommandComboboxAndSafeAreaGovernor`) enforces `DT03`, `DT08`, `DT13`, `DT14`, `DT17`, and `DT18` inside `?1049h`-safe `<= 16 KiB` terminal frames.
   - **Chaos Hub Store** (`review_artifact_and_dt20_agui_streamer.py`) seals immutable `cas://sha256/<64hex>` bundles, emits OASIS SARIF 2.1.0 findings, and streams `CUSTOM` (`chaos.design_terms_20.review.v1`) AG-UI 1.0 events.

## Review Artifact Contract Example

```json
{
  "wave": "CDT",
  "termsRange": ["DT01", "DT20"],
  "clsTarget": 0.0,
  "arabicTrackingLockEm": 0.0,
  "staggerCapMs": 180,
  "velocityContinuityEpsilon": 0.001,
  "reviewArtifact": {
    "uriScheme": "cas://sha256/",
    "maxBytes": 65536,
    "sarifVersion": "2.1.0",
    "aguiCustomEvent": "chaos.design_terms_20.review.v1"
  },
  "tokensCssDeltaBytes": 0
}
```

## Related

- [UI/UX 101 Prompting Dictionary & 2-Seed Semantic Bento Architecture](/chaos/guides/ui-ux-101-prompting-dictionary-and-semantic-bento)
- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
- [Open-UI Interaction Contracts & Anchor Oracles](/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles)
