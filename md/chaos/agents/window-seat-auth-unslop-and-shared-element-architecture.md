# Window-Seat Auth Unslop & Shared-Element Morph Architecture (Wave WSA)

Clean-room Wave WSA governance for WS01..WS07 login-to-artifact UX craft enforcing concentric R_inner = max(0, R_outer - d) geometry, single CTA >= 2.4x dominance, >= 16px mobile input floor, CLS == 0.000 FLIP Peak-End morph, NUM01 no_new_numbers, 0.0 ms reduced-motion fallback, and a 5-repo SPDX firewall across 10 repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/window-seat-auth-unslop-and-shared-element-architecture
Hub Index: https://docs.automatest.org/llms.txt

# Window-Seat Auth Unslop & Shared-Element Morph Architecture

Wave `WSA` operationalizes clean-room login-to-artifact UX craft across ten ecosystem components (`24` acyclic DAG edges) with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` growth in `always-loaded-budget.json` (`7,083 B`), and `+0 B` growth in `src/css/tokens.css` (`2,965 B`). Informed by the **Window Seat** (`https://windowseat.app/`) login-to-boarding-pass teardown (Reel `2162833030983946`, `"Day 4 of Removing AI Slop"`, `2026-11-07T17:18:15Z`), all rules execute deterministically with zero copied `CC-BY-4.0` upstream code.

:::info Status
The Wave `WSA` `WS01..WS07` concentric geometry law, FLIP Peak-End morph, `NUM01` numeric integrity oracle, 5-repo SPDX firewall, and sealed session-pass pipeline are tracked in upstream issues [`AutomatestHQ/chaos-engine#1559`](https://github.com/AutomatestHQ/chaos-engine/issues/1559), [`AutomatestHQ/chaos-cut#195`](https://github.com/AutomatestHQ/chaos-cut/issues/195), [`AutomatestHQ/chaos-control#459`](https://github.com/AutomatestHQ/chaos-control/issues/459), [`AutomatestHQ/shaft#8923`](https://github.com/AutomatestHQ/shaft/issues/8923), [`AutomatestHQ/chaos-terminal#407`](https://github.com/AutomatestHQ/chaos-terminal/issues/407), [`AutomatestHQ/automatest-brain#227`](https://github.com/AutomatestHQ/automatest-brain/issues/227), [`AutomatestHQ/omg-brain#134`](https://github.com/AutomatestHQ/omg-brain/issues/134), [`AutomatestHQ/chaos-vr#173`](https://github.com/AutomatestHQ/chaos-vr/issues/173), and [`AutomatestHQ/docs#1587`](https://github.com/AutomatestHQ/docs/issues/1587). The private control-plane (`Chaos Hub (private control plane)`) workstream is tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/window-seat-auth-unslop-architecture-light.svg"
    alt="Wave WSA Window-Seat Auth Unslop Architecture (Light)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/window-seat-auth-unslop-architecture-dark.svg"
    alt="Wave WSA Window-Seat Auth Unslop Architecture (Dark)"
    width="860"
    height="360"
    style={{aspectRatio: '860 / 360', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave WSA concentric 32px/24px/8px login geometry, Peak-End shade-pull FLIP morph with SPDX firewall, and cas://sha256 sealed session pass with SARIF 2.1.0 telemetry (CLS == 0.000).</figcaption>
</figure>

## 1. Concentric Geometry Law & Spatial Tolerance

```text
R_inner = max(0, R_outer - d)
```

For the canonical Window Seat login card (`R_outer = 32px`, padding `d = 8px`), the inner curve locks at `R_inner = 24px`. In Meta Quest 3 spatial UI (`AutomatestHQ/chaos-vr`), the equivalent 3D bezel tolerance enforces `abs(inner_r_m - max(0.0, outer_r_m - pad_m)) <= 0.001 m`.

## 2. `WS01..WS07` Rule Matrix

| Rule | Gate | Enforced Contract |
| :--- | :--- | :--- |
| `WS01` | Concentric radius math | `R_inner == max(0, R_outer - d)` (`32px`/`8px` -> `24px`; Quest 3 `<= 0.001 m`) |
| `WS02` | Single CTA dominance | Exactly `1` primary filled CTA (`>= 2.4x` contrast/area dominance ratio) |
| `WS03` | Mobile input font floor | `>= 16px` input font size (eliminates iOS Safari auto-zoom) |
| `WS04` | FLIP Peak-End shared-element morph | `CLS == 0.000` transition from Login Card to Session/Boarding Pass (`SFO 7:40 AM -> JFK 4:12 PM`, `UA 1532`, `Gate B12`, `SEAT 23A`) |
| `WS05` | Tabular telemetry numerals | `font-variant-numeric: tabular-nums` on every counter, gate, and timing field |
| `WS06` | `no_new_numbers` integrity (`NUM01`) | Zero invented numeric literals relative to baseline telemetry |
| `WS07` | Reduced-motion comfort fallback | `0.0 ms` instant snap under `prefers-reduced-motion: reduce` |

## 3. 5-Repo Upstream SPDX Firewall & Security Remediations

| # | Upstream Repo | Pinned SHA | SPDX | Disposition & Remediations |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `heydamir/unslop` | `86c7e48a902b3ebab404a79489efdf16ae068773` | `CC-BY-4.0` | Hard-firewalled (`0` copied lines); remediated `story.mjs` XSS, `snapshot.mjs` OOM/SSRF, and hardcoded Windows Chrome paths |
| 2 | `LemonFace0309/charles-skills` | `779419f4289653042ae71e87e5a6a99da6373455` | Root `MIT` / `charles-unslop` `CC-BY-4.0` | Hard-firewalled (`0` copied lines) |
| 3 | `erkamyaman/unslop-anything` | `cb36b1730fbc0022293a5a7795787bfbad78cd25` | `MIT` | Concepts studied; fixed `rust/compat/load.js:23` `new Function` execution risk, `476K`-LOC bloat, and `2,758` `new RegExp` ReDoS exposure |
| 4 | `felipebasurto/unslop-ui` | `073666a5afcfdf64d9ad890cbc4ed2d7681a3594` | `MIT` | Patterns studied (`no_new_numbers`, RTL layout); fixed `evals/run.py:121,152` `shlex.split(--agent)` command parsing risk |
| 5 | `una/unslop-ui` | `c8b18b584a1af490132067fb710a87f09b183c40` | `MIT` | 50-tell taxonomy studied (`#39` concentric, `#38` `tabular-nums`, `#25` single CTA, `16px` floor); backed by deterministic oracles |

## 4. Wave WSA 10-Repository Spoke Matrix

| Slot | Key | Repository / Component | Tracking | Enforced Clean-Room Invariants |
| :--- | :--- | :--- | :--- | :--- |
| `01/10` | `WSA-CE-E1` | `AutomatestHQ/chaos-engine` | `#1559` | Root `WS01..WS07` schema, `NUM01` guard, 5-repo SPDX firewall (`+0 B` L1) |
| `02/10` | `WSA-CUT-E1` | `AutomatestHQ/chaos-cut` | `#195` | Peak-End shade-pull morph storyboard and `CLS == 0.000` render lint |
| `03/10` | `WSA-CTL-E1` | `AutomatestHQ/chaos-control` | `#459` | Zero-PII check, `MAX_APPROVALS = 1` single-approval law, safe argv handling |
| `04/10` | `WSA-SHF-E1` | `AutomatestHQ/shaft` | `#8923` | Pure JDK 17 (`-Xlint:all -Werror`) `9/9` violation oracle for `WS01..WS07` |
| `05/10` | `WSA-CT-E1` | `AutomatestHQ/chaos-terminal` | `#407` | Pure JDK 17 `tabular-nums` aligned HUD output (`<= 16,384 B`) |
| `06/10` | `WSA-ATB-E1` | `AutomatestHQ/automatest-brain` | `#227` | Clean-room auth-to-dashboard lab verifying `WS01..WS07` and `NUM01` |
| `07/10` | `WSA-OMG-E1` | `AutomatestHQ/omg-brain` | `#134` | Reduced-motion `0.0 ms` fallback and Brand-safe contrast gates |
| `08/10` | `WSA-HUB-E1` | Chaos Hub (private control plane) | Internal | `cas://sha256/<64hex>` artifact sealing, `SARIF 2.1.0` emitter, AG-UI SSE |
| `09/10` | `WSA-CVR-E1` | `AutomatestHQ/chaos-vr` | `#173` | Quest 3 concentric bezel tolerance `<= 0.001 m` and comfort fallback |
| `10/10` | `WSA-DOC-E1` | `AutomatestHQ/docs` | `#1587` | Guide + paired `860x360` Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 5. Wave WSA Contract Example

```json
{
  "wave": "WSA",
  "rules": ["WS01", "WS02", "WS03", "WS04", "WS05", "WS06", "WS07"],
  "concentricGeometry": {
    "formula": "R_inner = max(0, R_outer - d)",
    "outerPx": 32,
    "paddingPx": 8,
    "innerPx": 24,
    "quest3ToleranceM": 0.001
  },
  "uiFloors": {
    "singlePrimaryCta": true,
    "ctaDominanceRatioMin": 2.4,
    "mobileInputFontPxMin": 16,
    "tabularNums": true,
    "flipMorphCls": 0.0,
    "noNewNumbersRule": "NUM01",
    "reducedMotionSnapMs": 0.0
  },
  "evidenceAndSecurity": {
    "casScheme": "cas://sha256/<64hex>",
    "reportFormat": "SARIF 2.1.0",
    "maxApprovals": 1,
    "blockedCcBy40": ["heydamir/unslop", "LemonFace0309/charles-skills"],
    "remediatedPatterns": {
      "erkamyaman/unslop-anything": "removed new Function and ReDoS",
      "felipebasurto/unslop-ui": "replaced shlex.split(--agent) handling"
    }
  }
}
```

## Related

- [Website Unslop 10 Tips & 9-Pass Craft Pipeline](/chaos/agents/website-unslop-10tips-and-9pass-craft-pipeline)
- [Anti-Slop DESIGN.md, Wireframe & Trait Tournament](/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament)
- [UX Engine Borderless Hierarchy & Slop Governance](/chaos/agents/ux-engine-borderless-hierarchy-and-slop-governance)
- [Core Web Vitals & Hybrid E2E](/chaos/guides/core-web-vitals-and-hybrid-e2e)
