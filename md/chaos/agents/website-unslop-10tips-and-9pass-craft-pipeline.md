# Website Unslop 10-Tip Diagnostic & 10-Stage Craft Pass DAG

Clean-room Wave USP diagnostic rules (US01..US10) and monotonic 10-stage craft pass DAG (P0_SUBTRACT through P9_MOTION_STAGGER) with zero-CLS Caliber v2.1 dual-theme SVGs.

Canonical HTML: https://docs.automatest.org/chaos/agents/website-unslop-10tips-and-9pass-craft-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Website Unslop 10-Tip Diagnostic & 10-Stage Craft Pass DAG

Wave `USP` formalizes ten deterministic anti-slop diagnostics (`US01..US10`) and a monotonic ten-stage refinement DAG (`P0_SUBTRACT` through `P9_MOTION_STAGGER`) implemented purely with standard-library tooling, `+0` third-party runtime dependencies, `+0 B` L1 context growth (`7,083 B`), and `+0 B` `src/css/tokens.css` growth (`< 3,072 B`).

:::info Status
The Wave `USP` `US01..US10` diagnostic engine, ten-stage monotonic pass DAG, Chaos Hub SARIF/CAS bridge, and Chaos VR `90 Hz` shimmer governor documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1533`](https://github.com/AutomatestHQ/chaos-engine/issues/1533), [`AutomatestHQ/chaos-cut#188`](https://github.com/AutomatestHQ/chaos-cut/issues/188), [`AutomatestHQ/chaos-control#447`](https://github.com/AutomatestHQ/chaos-control/issues/447), [`AutomatestHQ/shaft#8910`](https://github.com/AutomatestHQ/shaft/issues/8910), [`AutomatestHQ/chaos-terminal#392`](https://github.com/AutomatestHQ/chaos-terminal/issues/392), and [`AutomatestHQ/chaos-vr#161`](https://github.com/AutomatestHQ/chaos-vr/issues/161).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/website-unslop-pass-dag-architecture-light.svg"
    alt="Wave USP Website Unslop 10-Stage Monotonic Craft Pass DAG (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/website-unslop-pass-dag-architecture-dark.svg"
    alt="Wave USP Website Unslop 10-Stage Monotonic Craft Pass DAG (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave USP monotonic P0_SUBTRACT through P9_MOTION_STAGGER craft pipeline, US01..US10 diagnostics, and cross-repository CAS/SARIF/90 Hz verification (CLS = 0.000).</figcaption>
</figure>

## 1. Ten Anti-Slop Diagnostics (`US01..US10`)

| Rule | Diagnostic Focus | Deterministic Gate |
| :--- | :--- | :--- |
| `US01` | Disjoint bounds | Zero overlapping siblings or clipped hero/CTA containers |
| `US02` | Filler subtitles | Strips generic hype eyebrows and redundant subheads |
| `US03` | Container nesting | Caps boxed wrapper nesting at depth `<= 2` |
| `US04` | Slop chrome | Removes unrequested rainbow pills, glow rings, and faux glass cards |
| `US05` | Mentioned logos | Verifies every cited brand mark resolves to an approved local SVG |
| `US06` | OKLCH contrast | Enforces WCAG 2.2 AA (`>= 4.5:1` text, `>= 3.0:1` UI borders) |
| `US07` | Depth limit | Constrains surface elevation tiers to semantic light/dark steps |
| `US08` | Real assets | Rejects placeholder stock stubs and missing intrinsic dimensions |
| `US09` | Moving B-roll | Enforces kinetic video/canvas clips (`0` frozen slides) in media lanes |
| `US10` | Loudness & motion | Verifies `-14.0 LUFS` audio bounds and `prefers-reduced-motion` compliance |

## 2. Ten-Stage Monotonic Craft Pass DAG & Rollout

Each refinement pass must strictly preserve or improve prior pass invariants without reintroducing removed clutter:

`P0_SUBTRACT -> P1_HIERARCHY -> P2_PALETTE -> P3_TYPOGRAPHY -> P4_SPACING -> P5_CONTRAST -> P6_DEPTH -> P7_STATES -> P8_ASSETS -> P9_MOTION_STAGGER`

- **Core Tooling (`01..06`)**: Chaos Engine, Chaos Cut, SHAFT Engine, Chaos Control, Chaos Terminal, and Automatest Course Caliber checks.
- **Media (`07`)**: One More Game Formula v9.3 HUD & `<bdi dir="ltr">` RTL isolation.
- **Registry (`08`)**: Chaos Hub `cas://sha256/<64hex>` receipts, OASIS SARIF 2.1.0 findings, and AG-UI 1.0 SSE frames.
- **Spatial (`09`)**: Chaos VR Quest 3 (`90 Hz`) shimmer governor.
- **Docs (`10`)**: Dual-theme pure-CSS `caliber-v1` SVGs with `+0 B` `src/css/tokens.css` growth.

## Pass DAG Contract Example

```json
{
  "wave": "USP",
  "diagnostics": ["US01", "US02", "US03", "US04", "US05", "US06", "US07", "US08", "US09", "US10"],
  "passes": [
    "P0_SUBTRACT",
    "P1_HIERARCHY",
    "P2_PALETTE",
    "P3_TYPOGRAPHY",
    "P4_SPACING",
    "P5_CONTRAST",
    "P6_DEPTH",
    "P7_STATES",
    "P8_ASSETS",
    "P9_MOTION_STAGGER"
  ],
  "maxNestingDepth": 2,
  "tokensCssDeltaBytes": 0,
  "spdxCleanRoom": true
}
```

## Related

- [Anti-Slop design.md, Greyscale Wireframe & Trait Tournament](/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament)
- [Border-Free Surface Hierarchy, 4-Axis Restyle Governance & Zero-Binary SARIF Gates](/chaos/agents/ux-engine-borderless-hierarchy-and-slop-governance)
- [UI/UX 101 Prompting Dictionary & 2-Seed Semantic Bento Architecture](/chaos/guides/ui-ux-101-prompting-dictionary-and-semantic-bento)
- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
