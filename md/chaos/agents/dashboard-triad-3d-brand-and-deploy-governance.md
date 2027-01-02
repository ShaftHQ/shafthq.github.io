# Dashboard Triad 3D, Brand-Token Parity & Deploy Governance (Wave UDB)

Clean-room Wave UDB reference covering 3D WebGL dashboard resilience and WCAG 2.2 AA accessibility, cross-surface OKLCH brand-token parity (deltaE_OK <= 0.02), and 4-gate pre-live deploy safety with read-only source connectors.

Canonical HTML: https://docs.automatest.org/chaos/agents/dashboard-triad-3d-brand-and-deploy-governance
Hub Index: https://docs.automatest.org/llms.txt

# Dashboard Triad 3D, Brand-Token Parity & Deploy Governance

Wave `UDB` (`ADR-UDB-001` through `ADR-UDB-005`) establishes a clean-room three-pillar governance contract across eleven ecosystem components for interactive 3D WebGL dashboards, cross-surface OKLCH brand-token parity between marketing websites and operational dashboards, and pre-live 4-gate deploy safety with honest empty states when live data sources are disconnected (`+0` third-party runtime dependencies, `+0 B` `src/css/tokens.css` at `2,965 B`, `MAX_APPROVALS = 1`).

:::info Status
Wave `UDB` artifacts span pure-JDK 17 governance verification in [`AutomatestHQ/shaft#8965`](https://github.com/AutomatestHQ/shaft/issues/8965), the DEC-2026 Pocket HUD formatter in [`AutomatestHQ/chaos-terminal#430`](https://github.com/AutomatestHQ/chaos-terminal/issues/430), core DTCG/OKLCH/globe math in [`AutomatestHQ/chaos-engine#1600`](https://github.com/AutomatestHQ/chaos-engine/issues/1600), studio motion primitives in [`AutomatestHQ/chaos-cut#218`](https://github.com/AutomatestHQ/chaos-cut/issues/218), remote-MCP firewalling in [`AutomatestHQ/chaos-control#481`](https://github.com/AutomatestHQ/chaos-control/issues/481), spatial depth safety in [`AutomatestHQ/chaos-vr#188`](https://github.com/AutomatestHQ/chaos-vr/issues/188), overlays in [`AutomatestHQ/automatest-brain#244`](https://github.com/AutomatestHQ/automatest-brain/issues/244) and [`AutomatestHQ/omg-brain#145`](https://github.com/AutomatestHQ/omg-brain/issues/145), and this portal reference in [`AutomatestHQ/docs#1603`](https://github.com/AutomatestHQ/docs/issues/1603). The private control-plane (`Chaos Hub (private control plane)`) and public-web (`Automatest Website (private repo)`) workstreams are tracked internally. All upstream patterns are reimplemented clean-room with `0` copied upstream lines.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/udb-dashboard-triad-architecture-light.svg"
    alt="Wave UDB Dashboard Triad Clean-Room Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/udb-dashboard-triad-architecture-dark.svg"
    alt="Wave UDB Dashboard Triad Clean-Room Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave UDB three-pillar clean-room Triad linking WebGL/WCAG resilience, OKLCH brand-token parity, and 4-gate pre-live deploy safety across 11 repositories (CLS = 0.000).</figcaption>
</figure>

## 1. The Three Clean-Room Triad Pillars

### Pillar A: 3D WebGL Dashboard Resilience & WCAG 2.2 AA (`ADR-UDB-003`)

Interactive procedural Fibonacci-sphere extruded-bar globes and stack-glass KPI overlays survive GPU context resets, scrolling viewports, and assistive-technology audits with zero layout shift:

- **Context Recovery (`cobe#137` class)**: Register `webglcontextlost` and `webglcontextrestored` handlers and re-upload compiled shaders and vertex buffers into a non-blank frame.
- **Zero Per-Frame Style Churn (`cobe#124` class)**: Never inject or mutate `<style>` elements inside `<head>` during `requestAnimationFrame` loops; update canvas uniforms or static CSS custom properties instead.
- **Scroll-Offset Bounding-Box Raycast (`globe.gl#266` class)**: Recompute pointer coordinates against `getBoundingClientRect()` accounting for scroll offset before casting rays into 3D bar geometry, preventing south-pole pinch-zoom drift.
- **Procedural Vector Geometry (`three-globe#125` class)**: Generate Fibonacci-sphere land-dot vectors via `polar2Cartesian` math rather than license-ambiguous Blue Marble rasters, and clamp XR vergence depth inside safe optical bounds (`clamp_vergence_depth_m`).
- **Intrinsic Aspect Ratio & WCAG 1.1.1 / 1.4.11**: Declare explicit `width`, `height`, and `aspect-ratio` (`CLS = 0.000`), provide a visually hidden `<table class="sr-only">` tabular fallback mirroring plotted metrics, maintain non-text contrast `>= 3.0:1`, and freeze globe rotation under `prefers-reduced-motion: reduce`.

### Pillar B: Cross-Surface Website-to-Dashboard Brand-Token Parity (`ADR-UDB-002`)

Marketing pages and authenticated dashboards share one W3C DTCG semantic token contract verified in perceptual OKLab/OKLCH space:

- **Required Color Tokens**: `surface.bg`, `surface.card`, `text.primary`, and `accent.primary` accept strict `#RRGGBB` sRGB inputs converted to OKLCH with Euclidean `deltaE_OK <= 0.02` and cycle-safe `$value` alias resolution.
- **Required Structural Tokens**: `radius.card` and `font.display` match identically across marketing website and authenticated dashboard manifests.
- **Forbidden Palette Guard**: Legacy blue and generic violet/indigo placeholder palettes fail closed at oracle evaluation time.

### Pillar C: Pre-Live 4-Gate Deploy & Data-State Honesty (`ADR-UDB-004`, `ADR-UDB-005`)

Every pre-live promotion passes four deterministic gates with `read_only=true` plus explicit `project_ref` scoping before switching `[PUB:HOLD]` to `[PUB:LIVE]`:

1. **Image Bounds Gate (`[IMG:OK]`)**: Responsive `srcset` required, natural width meets effective DPR (clamped `1.0..2.0`), and payload stays `<= 350,000 B`.
2. **Cache Isolation Gate (`[CACHE:OK]`)**: Authenticated routes emit `Cache-Control: no-store` to prevent cross-tenant edge or browser cache leaks.
3. **RLS & Secret Fence (`[RLS:OK]`)**: Reject tautological `USING (true)` Row-Level Security metadata and any client-bundle exposure of `service_role` keys.
4. **Empty-State Honesty Gate**: When `connectedSourceCount == 0`, UI and HUD surfaces render explicit `0.0%` empty states rather than hardcoded placeholder KPI figures, with canonical SHA-256 WORM receipts.

## 2. Eleven-Source SPDX & Watermark Firewall Matrix (`ADR-UDB-001`)

| # | Reference Domain | Clean-Room Boundary | Firewall Check |
| :-: | :--- | :--- | :--- |
| 1 | Proprietary SaaS UI registry & watermarked prompts | `HARD_FIREWALL` (`0` templates/CSS/prompts copied) | Reject zero-width (`U+200B..U+200F`, `U+FEFF`, tag blocks) & tracing markers |
| 2 | Remote OAuth HTTP MCP (`_meta.ui` iframe surface) | `HARD_FIREWALL` (blocked from agent mesh) | Static policy gate forbids untrusted remote MCP endpoints |
| 3 | Copyleft studio wrapper (`AGPL-3.0`) | `HARD_FIREWALL` (`0` lines imported or copied) | SPDX ledger + CI audit |
| 4 | Apache-2.0 workflow concepts (`STUDY_WORKFLOW_ONLY`) | Remediates vendor lock-in & unleased DB/R2 mutations | Explicit `read_only=true` + `project_ref` lease scoping |
| 5 | WebGL globe context recovery & `<head>` style isolation | First-principles shader reload & uniform updates | No per-frame `<style>` writes (`cobe#137`/`#124` class) |
| 6 | Scroll-offset pointer raycast normalization | Viewport bounding-box offset compensation | Unit-tested in oracle probe (`globe.gl#266` class) |
| 7 | Procedural Fibonacci-sphere geometry | `polar2Cartesian` vector land-dots (`0` external rasters) | Manifest validator (`three-globe#125` class) |
| 8 | W3C DTCG `$value` / `$type` token semantics | 6-token cross-surface contract (`STUDY_SPEC_ONLY`) | Cycle-safe alias resolution |
| 9 | Perceptual OKLCH color parity | Pure-JDK 17 & Python stdlib sRGB-to-OKLab math | `deltaE_OK <= 0.02`, `+0` runtime dependencies |
| 10 | Responsive media DPR & auth cache hygiene | `srcset` + `<= 350 KB` cap + `Cache-Control: no-store` | Deterministic integer & case-insensitive header audit |
| 11 | Database RLS & terminal BiDi hygiene | Fence `USING (true)` & `service_role`; strip `U+202A..202E`, `U+2066..2069` | Preserves `U+200D` ZWJ |

## 3. Eleven-Repository Wave UDB Architecture Map

| Slot | Key | Repository / Component | Tracking | Role in Wave UDB |
| :-: | :--- | :--- | :--- | :--- |
| `01/11` | `UDB-CE-E1` | `AutomatestHQ/chaos-engine` | `#1600` | Core DTCG token compiler, OKLCH parity engine, procedural Fibonacci globe math & RLS/cache security gates |
| `02/11` | `UDB-CUT-E1` | `AutomatestHQ/chaos-cut` | `#218` | WebGL context-recovery globe renderer, zero-restyle frame loop & `CLS = 0.000` Remotion motion primitives |
| `03/11` | `UDB-CTL-E1` | `AutomatestHQ/chaos-control` | `#481` | Clean-room remote-MCP firewall, `read_only`/`project_ref` lease scoping & watermark scanner (`MAX_APPROVALS = 1`) |
| `04/11` | `UDB-SHF-E1` | `AutomatestHQ/shaft` | `#8965` | `Dashboard3dParityAndDeployReadinessOracle` (pure-JDK 17, JUnit Jupiter 6.1.3, scroll-offset raycast checks) |
| `05/11` | `UDB-CT-E1` | `AutomatestHQ/chaos-terminal` | `#430` | `DashboardDeployAndSourceParityHudFormatter` (DEC-2026 Pocket HUD, SIGWINCH-free drawer, `69..120 cols`) |
| `06/11` | `UDB-ATB-E1` | `AutomatestHQ/automatest-brain` | `#244` | Caliber Design System brand-token parity manifest, clean-room skill guardrails & SPDX vault records |
| `07/11` | `UDB-OMG-E1` | `AutomatestHQ/omg-brain` | `#145` | OMG arcade 3D telemetry globe preset, WCAG contrast check & Egyptian Arabic `<bdi dir="ltr">` callouts |
| `08/11` | `UDB-HUB-E1` | Chaos Hub (private control plane) | Internal | Dashboard parity deploy CAS, DTCG OKLCH audit, WORM receipt sealing & RLS/`no-store` AG-UI ledger |
| `09/11` | `UDB-CVR-E1` | `AutomatestHQ/chaos-vr` | `#188` | Spatial 3D globe vergence-depth safety governor (`clamp_vergence_depth_m`) & optical overdraw budgeter |
| `10/11` | `UDB-WEB-E1` | Automatest Website (private repo) | Internal | Cross-surface brand CSS OKLCH parity gate, HTML watermark scanner & Cloudflare Pages `_headers` auditor |
| `11/11` | `UDB-DOC-E1` | `AutomatestHQ/docs` | `#1603` | Canonical triad architecture guide, sidebar registration & paired `960x320` Caliber v2.1 SVGs |

## 4. Terminal Companion Monitoring & Contract Example

The Chaos Terminal Pocket HUD (`DashboardDeployAndSourceParityHudFormatter`) mirrors live Triad state over mTLS 1.3 inside a `<= 16,384 B` DEC-2026 synchronized frame (`<= 49,152 B` transport guard), clamped to `Math.max(1, cols - 1)` from narrow `69-col` mobile PTYs to `120-col` desktop screens. When zero sources are connected (`bookings`, `calendar`, `rates`, `metrics`), it switches explicitly to `0.0% NO DATA` honesty mode.

```json
{
  "wave": "UDB",
  "adrs": ["ADR-UDB-001", "ADR-UDB-002", "ADR-UDB-003", "ADR-UDB-004", "ADR-UDB-005"],
  "webglResilience": {
    "contextRecovery": ["webglcontextlost", "webglcontextrestored"],
    "perFrameHeadStyleWrites": 0,
    "scrollOffsetRaycast": true,
    "geometry": "procedural_fibonacci_sphere",
    "clsTarget": 0.0,
    "srOnlyTableFallback": true
  },
  "brandParity": {
    "colorSpace": "OKLCH",
    "maxDeltaEOk": 0.02,
    "requiredColorTokens": ["surface.bg", "surface.card", "text.primary", "accent.primary"],
    "requiredStructuralTokens": ["radius.card", "font.display"]
  },
  "deployGates": {
    "maxImagePayloadBytes": 350000,
    "dprClamp": [1.0, 2.0],
    "authCacheControl": "no-store",
    "rejectRlsUsingTrue": true,
    "rejectClientServiceRole": true,
    "emptySourceHonestyPct": 0.0,
    "readOnlyConnector": true
  },
  "pocketHud": {
    "maxFrameBytes": 16384,
    "maxTransportBytes": 49152,
    "colsRange": [69, 120],
    "maxApprovals": 1
  }
}
```

## Related

- [Stitch DESIGN.md & DTCG Compiler](/chaos/agents/stitch-design-md-and-dtcg-compiler)
- [Anti-Slop DESIGN.md Wireframe & Trait Tournament](/chaos/agents/anti-slop-design-md-wireframe-and-trait-tournament)
- [Window-Seat Auth Unslop & Shared-Element Architecture](/chaos/agents/window-seat-auth-unslop-and-shared-element-architecture)
- [Core Web Vitals & Hybrid E2E](/chaos/guides/core-web-vitals-and-hybrid-e2e)
