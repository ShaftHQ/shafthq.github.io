# Wave FBM Motion, Registry & Chart Governance

Clean-room Wave FBM governance enforcing deterministic frame clocks, FB01..FB08 remediation rules, a 5-upstream commercial SPDX firewall, CAS/SARIF/AG-UI streaming, Quest 3 comfort caps, and Zero-CLS web gates across eleven repositories.

Canonical HTML: https://docs.automatest.org/chaos/agents/felix-bravo-motion-registry-chart-governance
Hub Index: https://docs.automatest.org/llms.txt

# Wave FBM Motion, Registry & Chart Governance

Wave `FBM` (`ADR-FBM-DOC-001`) establishes deterministic clean-room gates for motion choreography, component registries, and animated charts across eleven ecosystem components. It enforces rules `FB01..FB08`, `FBM01..FBM12`, `FBM-LIC-01`, `FBM-SUP-01`, and `INJ01` with `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` L1 budget growth (`7,083 B`), and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
Wave `FBM` motion determinism, chart accessibility, registry CAS pinning, SARIF 2.1.0 streaming, and Quest 3 spatial comfort contracts are tracked in upstream epics [`AutomatestHQ/chaos-engine#1568`](https://github.com/AutomatestHQ/chaos-engine/issues/1568), [`AutomatestHQ/chaos-cut#200`](https://github.com/AutomatestHQ/chaos-cut/issues/200), [`AutomatestHQ/chaos-control#464`](https://github.com/AutomatestHQ/chaos-control/issues/464), [`AutomatestHQ/shaft#8930`](https://github.com/AutomatestHQ/shaft/issues/8930), [`AutomatestHQ/chaos-terminal#412`](https://github.com/AutomatestHQ/chaos-terminal/issues/412), [`AutomatestHQ/automatest-brain#231`](https://github.com/AutomatestHQ/automatest-brain/issues/231), [`AutomatestHQ/omg-brain#137`](https://github.com/AutomatestHQ/omg-brain/issues/137), and [`AutomatestHQ/chaos-vr#178`](https://github.com/AutomatestHQ/chaos-vr/issues/178). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/fbm-motion-chart-governance-light.svg"
    alt="Wave FBM Motion Registry and Chart Governance Architecture (Light)"
    width="860"
    height="320"
    style={{aspectRatio: '860 / 320', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/fbm-motion-chart-governance-dark.svg"
    alt="Wave FBM Motion Registry and Chart Governance Architecture (Dark)"
    width="860"
    height="320"
    style={{aspectRatio: '860 / 320', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave FBM 5-upstream SPDX firewall, FB01..FB08 clean-room rules, CAS/SARIF 2.1.0/AG-UI 1.0 governance, Quest 3 spatial comfort, and Zero-CLS web gates (CLS = 0.000).</figcaption>
</figure>

## 1. Five-Upstream SPDX & Commercial Tier Firewall

| # | Upstream Reference | Pinned Commit SHA & Version | SPDX License | Commercial / SaaS Firewall Rule |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `juliangarnier/anime` (`Anime.js`) | `271ec6787976305647d63cb4d406a8b3ca4fe447` (`v5.1.0`) | `MIT` (`0` deps) | Clean-room concepts allowed (`OPEN_MIT`); no paid firewall in `LICENSE.md`. |
| 2 | `motiondivision/motion` (`Motion`) | `50300ac431f071ce3cc063a16f4712bcbac0e99f` (`v15.1.0`) | `MIT` core (`0` deps) | **`Motion+` HARD-FIREWALLED** (paid examples, Motion UI source, MotionScore, CSS spring generator). |
| 3 | `kokonut-labs/kokonutui` (`Kokonut UI`) | `6e8f991fad68877b21f9661920a7e54f1e9fd47c` (`0.1.0`) | `MIT` core (`26` deps) | **`Kokonut UI Pro` HARD-FIREWALLED** (commercial paid tier excluded). |
| 4 | `bklit/bklit-ui` (`Bklit UI`) | `a71feb4cd05a830388902c2e16de6d6e0a2345ec` (`@bklit/ui@0.1.0-beta.1`) | `MIT` `packages/ui` | **`packages/studio` (`LICENSE-STUDIO.md`) HARD-FIREWALLED** (proprietary all-rights-reserved). |
| 5 | `FoundationAgents/OpenManus` / `manus.im` | `3309bf4e416fb1c74b008f3e86494439a31bad53` (`0.1.0`) | `MIT` (`OpenManus`) | **`manus.im` (`Manus 1.6 Lite`) closed SaaS HARD-FIREWALLED**; `OpenManus` is architectural reference only. |

## 2. Clean-Room Remediation Mapping (`FB01..FB08`)

| Rule | Category | Deterministic Remediation Guarantee |
| :--- | :--- | :--- |
| `FB01` | Deterministic Clock | Replace `requestAnimationFrame`, `performance.now()`, and `Date.now()` with pure `frame_index / fps` evaluation. |
| `FB02` | Reduced Motion | Enforce `prefers-reduced-motion` / `MotionConfig reducedMotion='user'` fallback on every animated component. |
| `FB03` | Keyboard & A11y | Require `keydown` (Enter/Space) fallback, `.sr-only` chart tables, `aria-label`, `tabular-nums`, and `500 ms` ARIA throttle. |
| `FB04` | RTL Grapheme Safety | Replace naive `text.split('')` with `Intl.Segmenter({granularity:'grapheme'})` and CSS logical properties. |
| `FB05` | Responsive Geometry | Lock `aspect-ratio` containers, `clamp()` fluid typography, and guarded `overflow: hidden` clipping. |
| `FB06` | CAS Supply-Chain Pin | Reject unpinned remote CLI installs; pin registry artifacts exclusively via `cas://sha256/<64hex>`. |
| `FB07` | Zero Injection / Shell | Ban `innerHTML`, `dangerouslySetInnerHTML`, `eval`/`exec`/`new Function`, and `subprocess` `shell=True`. |
| `FB08` | Approval Lease & Firewall | Enforce `MAX_APPROVALS = 1` single-use leases and block all firewalled commercial/SaaS tiers. |

## 3. SARIF, Spatial Comfort & Ecosystem Spoke Matrix (11 Components, 26-Edge DAG)

Canary epoch `CE-EPOCH-FBM-2027` binds `FB01..FB08`, license rule `FBM-LIC-01`, supply-chain rule `FBM-SUP-01`, and injection rule `INJ01` into `SARIF 2.1.0` reports streamed over `AG-UI 1.0` SSE alongside immutable `cas://sha256/<64hex>` pointers. Spatial comfort on Meta Quest 3 locks `72/90/120 Hz` refresh, damping ratio `zeta >= 0.85`, angular sweep `<= 30 deg/s` (or vignette), WCAG SC 2.5.7 dual input, and `<= 4,740 MiB` VRAM.

| Slot | Key | Component / Repository | Enforced Wave `FBM` Contract |
| :--- | :--- | :--- | :--- |
| `01/11` | `FBM-CE-E1` | `AutomatestHQ/chaos-engine` | `FB01..FB08` schema, 5-upstream SPDX firewall, `CE-EPOCH-FBM-2027` (`+0 B` L1 `7,083 B`) |
| `02/11` | `FBM-CUT-E1` | `AutomatestHQ/chaos-cut` | Deterministic `frame_index / fps` motion/chart rendering and `-14.0 +/- 0.5 LUFS` mastering |
| `03/11` | `FBM-CTL-E1` | `AutomatestHQ/chaos-control` | Zero-PII check, `MAX_APPROVALS = 1` single-approval lease enforcement, CAS pin verification |
| `04/11` | `FBM-SHF-E1` | `AutomatestHQ/shaft` | Pure-JDK 17 `MotionComponentChartAndAgentUiOracleTest` (`6/6` pass, `-Xlint:all -Werror`) |
| `05/11` | `FBM-CT-E1` | `AutomatestHQ/chaos-terminal` | `TerminalTelemetrySparklineAndApprovalHudTest` (`6/6` pass) sparkline and lease HUD |
| `06/11` | `FBM-ATB-E1` | `AutomatestHQ/automatest-brain` | Brand v2.0 white-plate lock, `$199.99` SPDX firewall, `FBM01..FBM12` grader (Selenium to SHAFT JUnit) |
| `07/11` | `FBM-OMG-E1` | `AutomatestHQ/omg-brain` | Arcade Midnight (`>= 8.0:1`), concentric HUD geometry, `arz` bidi isolation, `<= -1.5 dBTP` |
| `08/11` | `FBM-HUB-E1` | Chaos Hub (private control plane) | Zero-Postgres `cas://sha256/<64hex>` sealer, `SARIF 2.1.0` (`FB01..FB08`, `FBM-LIC-01`, `FBM-SUP-01`, `INJ01`), AG-UI SSE |
| `09/11` | `FBM-CVR-E1` | `AutomatestHQ/chaos-vr` | Quest 3 (`72/90/120 Hz`), `zeta >= 0.85`, sweep `<= 30 deg/s`, SC 2.5.7 dual input, `<= 4,740 MiB` VRAM |
| `10/11` | `FBM-WEB-E1` | Automatest Web (public storefront) | `CLS == 0.0`, `360w` zero overflow, hover/touch guards, SC 2.5.7/2.5.8 targets, `.sr-only` chart table |
| `11/11` | `FBM-DOC-E1` | `AutomatestHQ/docs` | `ADR-FBM-DOC-001` canonical guide + dual-theme Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 4. Wave FBM Contract Example

```json
{
  "wave": "FBM",
  "adr": "ADR-FBM-DOC-001",
  "canaryEpoch": "CE-EPOCH-FBM-2027",
  "rules": ["FB01", "FB02", "FB03", "FB04", "FB05", "FB06", "FB07", "FB08"],
  "sarif": {
    "version": "2.1.0",
    "extraRuleIds": ["FBM-LIC-01", "FBM-SUP-01", "INJ01"],
    "graderRange": "FBM01..FBM12"
  },
  "casScheme": "cas://sha256/<64hex>",
  "firewalledTiers": ["Motion+", "Kokonut UI Pro", "Bklit packages/studio LICENSE-STUDIO.md", "manus.im SaaS"],
  "quest3Comfort": {
    "refreshHz": [72, 90, 120],
    "minDampingRatioZeta": 0.85,
    "maxAngularSweepDegPerSec": 30,
    "maxVramMiB": 4740
  },
  "webAndA11y": {
    "cls": 0.0,
    "minViewportWidthPx": 360,
    "ariaThrottleMs": 500,
    "requireSrOnlyTable": true,
    "requireTabularNums": true,
    "requireIntlSegmenter": true,
    "maxApprovals": 1
  }
}
```

## Related

- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Motion Director Choreography & A11y Gates](/chaos/agents/motion-director-choreography-and-a11y-gates)
- [Motion Design Studio & Creator Stack](/chaos/agents/motion-design-studio-and-creator-stack)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
- [Core Web Vitals & Hybrid E2E](/chaos/guides/core-web-vitals-and-hybrid-e2e)
