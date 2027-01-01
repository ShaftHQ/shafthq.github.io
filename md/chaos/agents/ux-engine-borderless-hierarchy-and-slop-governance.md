# Border-Free Surface Hierarchy, 4-Axis Restyle Governance & Zero-Binary SARIF Gates

Clean-room 7+1 border-elimination surface solver, 4-axis restyle classifier, dirty-form resilience oracles, and 0/2/1 stale-waiver SARIF governance across Chaos, SHAFT Engine, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/ux-engine-borderless-hierarchy-and-slop-governance
Hub Index: https://docs.automatest.org/llms.txt

# Border-Free Surface Hierarchy, 4-Axis Restyle Governance & Zero-Binary SARIF Gates

Wave `UXE` formalizes a deterministic **7+1 border-free surface hierarchy solver**, **4-axis (`Type`, `Colour`, `Space`, `Finish`) decision-vs-default restyle classifier**, **form resilience and empty-state recovery oracles**, and **zero-binary `0 / 2 / 1` SARIF + stale-waiver CI governance** across Chaos Engine, Chaos Cut, Chaos Control, SHAFT Engine, Chaos Terminal, Chaos Hub, Chaos VR, Automatest, and One More Game (`0` copied upstream lines, `+0` third-party dependencies, `+0 B` `src/css/tokens.css`).

:::info Status
The Wave `UXE` 7+1 borderless surface solver, 4-axis restyle classifier, concentric inner-radius solver, and `0 / 2 / 1` SARIF stale-waiver CI gate documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1535`](https://github.com/AutomatestHQ/chaos-engine/issues/1535), [`AutomatestHQ/chaos-cut#190`](https://github.com/AutomatestHQ/chaos-cut/issues/190), [`AutomatestHQ/chaos-control#449`](https://github.com/AutomatestHQ/chaos-control/issues/449), [`AutomatestHQ/shaft#8913`](https://github.com/AutomatestHQ/shaft/issues/8913), [`AutomatestHQ/chaos-terminal#394`](https://github.com/AutomatestHQ/chaos-terminal/issues/394), and [`AutomatestHQ/chaos-vr#164`](https://github.com/AutomatestHQ/chaos-vr/issues/164).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/ux-engine-borderless-hierarchy-pipeline-light.svg"
    alt="Wave UXE 7+1 Border-Free Surface Hierarchy, 4-Axis Restyle, and 0/2/1 SARIF Governance (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/ux-engine-borderless-hierarchy-pipeline-dark.svg"
    alt="Wave UXE 7+1 Border-Free Surface Hierarchy, 4-Axis Restyle, and 0/2/1 SARIF Governance (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave UXE 7+1 borderless surface solver, 4-axis restyle & dirty-form oracle, and zero-binary 0/2/1 SARIF stale-waiver gate (CLS = 0.000).</figcaption>
</figure>

## 1. The 7+1 Border-Elimination Surface Solver & Accessibility Guards

| Rule | Invariant | Mathematical / DOM Threshold | Hardening Carve-Out |
| :---: | :--- | :--- | :--- |
| `R1` | Proximity over lines | `inter_group_gap / intra_group_gap >= 2.5` (e.g. `40px / 12px = 3.33x`) | Scales proportionally to angular degrees (`>= 2.5x`) in Quest 3 diegetic VR panels |
| `R2` | Surface shift over boxes | `0` nested bordered `card-in-card`; luminance step `0.012 <= abs(Delta Y) <= 0.14` | Emits `@media (forced-colors: active)` transparent-outline fallback for OS High-Contrast |
| `R3` | Single divider per depth | `max_dividers_per_level <= 1` | Bans simultaneous card stroke + `<hr>` + row border |
| `R4` | Whisper-weight hairlines | Residual divider alpha clamped to `0.06 <= alpha <= 0.08` | Bans heavy `>= 0.20` spreadsheet rules |
| `R5` | Text-aligned row inset | `inset-inline-start >= leading_slot_px` | Uses CSS logical `inset-inline-start` (never physical `margin-left`) for Arabic RTL parity |
| `R6` | Vertical-free tables | `0` vertical column borders; `<= 7` visible columns | Right-aligned `tabular-nums` numbers + start-aligned labels |
| `R7` | State-reserved strokes | High-chroma `>= 1px` strokes reserved for `:focus-visible`, selection, and error | Bans decorative accent borders on passive containers |
| `+1` | Mandatory input boundary | Resting input border contrast `>= 3.0:1` (WCAG 2.2 SC 1.4.11) | Verified against **both** outer container surface and inner input fill |

## 2. Concentric Geometry, Motion Restraint & `0 / 2 / 1` CI Exit Semantics

- **Concentric Inner Radius with Distance Cutoff**: Inner cards and inputs compute `R_inner = max(R_outer - B - P, 0.5 * R_outer)` while `B + P < 2 * R_outer`, restoring independent token radii once `B + P >= 2 * R_outer` so generous padding never pinches inner corners to `0px`.
- **Product vs Marketing Register Firewall**: Operational product shells ban marketing hero banners, scroll-triggered reveals, and bounce/elastic overshoot (`cubic-bezier` `y <= 1.0`), enforcing `100 / 300 / 500 ms` duration tiers with asymmetric exits `<= 0.75x` enter duration and `scrollbar-gutter: stable` (`0px` modal open jump).
- **Non-Masking `0 / 2 / 1` SARIF & Stale-Waiver Gate**: Exit `0` denotes clean and waiver-tight; exit `2` denotes active `path:line`-anchored findings or unused `uxe-ignore` waivers; exit `1` denotes scan/parser failure with `executionSuccessful: false` and suppressed empty-result arrays so failed scans never auto-resolve open defects.

## Borderless Surface & SARIF Contract Example

```json
{
  "wave": "UXE",
  "surfaceSolver": {
    "minProximityRatio": 2.5,
    "luminanceDeltaRange": [0.012, 0.14],
    "maxDividersPerLevel": 1,
    "dividerAlphaRange": [0.06, 0.08],
    "maxTableColumns": 7,
    "inputBorderMinContrast": 3.0
  },
  "restyleAxes": ["Type", "Colour", "Space", "Finish"],
  "motion": {
    "tiersMs": [100, 300, 500],
    "maxExitRatio": 0.75,
    "maxBezierY": 1.0,
    "scrollbarGutter": "stable"
  },
  "sarifExitCodes": {
    "clean": 0,
    "scanFailure": 1,
    "findingsOrStaleWaiver": 2
  },
  "tokensCssDeltaBytes": 0
}
```

## Related

- [Anti-Slop design.md, Greyscale Wireframe & Trait Tournament](/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament)
- [Website Unslop 10-Tip Diagnostic & 10-Stage Craft Pass DAG](/chaos/agents/website-unslop-10tips-and-9pass-craft-pipeline)
- [UI/UX 101 Prompting Dictionary & 2-Seed Semantic Bento Architecture](/chaos/guides/ui-ux-101-prompting-dictionary-and-semantic-bento)
- [Agent-Ready Design System & Spec Governance](/chaos/agents/agent-ready-design-system-and-spec-governance)
