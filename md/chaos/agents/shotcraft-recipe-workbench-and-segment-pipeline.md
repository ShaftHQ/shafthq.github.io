# Shotcraft Recipe DSL, Non-Destructive Workbench & Segment Pipeline (Wave VSC)

Clean-room Wave VSC architecture covering normalized progress-t recipe DSL, monotonic shot_overrides.json speed ramps, dirty neighbor CAS segment caching, 16-category WAV OLS beat grids, 7-track CapCut/OTIO export, and DSH host governance.

Canonical HTML: https://docs.automatest.org/chaos/agents/shotcraft-recipe-workbench-and-segment-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Shotcraft Recipe DSL, Non-Destructive Workbench & Segment Pipeline

Wave `VSC` (`ADR-VSC-CE-001` through `ADR-VSC-DOC-011`) establishes a clean-room, deterministic recipe DSL, non-destructive override workbench, incremental segment cache, 7-track integer-microsecond NLE exporter, and DeepSeek Harness (`.dsh`) host governance layer across eleven ecosystem components. It delivers `0` copied lines from non-commercial or unverified repositories, `+0 B` L1 budget growth (`7,083 B <= 9,500 B`), and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
Wave `VSC` recipe DSL, dirty-neighbor CAS segment planning, beat-grid audio mastering, 7-track CapCut/OTIO export, and `.dsh` Cordis host governance are tracked in upstream epics [`AutomatestHQ/chaos-engine#1570`](https://github.com/AutomatestHQ/chaos-engine/issues/1570), [`AutomatestHQ/chaos-cut#201`](https://github.com/AutomatestHQ/chaos-cut/issues/201), [`AutomatestHQ/chaos-control#465`](https://github.com/AutomatestHQ/chaos-control/issues/465), [`AutomatestHQ/shaft#8937`](https://github.com/AutomatestHQ/shaft/issues/8937), [`AutomatestHQ/chaos-terminal#413`](https://github.com/AutomatestHQ/chaos-terminal/issues/413), [`AutomatestHQ/automatest-brain#232`](https://github.com/AutomatestHQ/automatest-brain/issues/232), [`AutomatestHQ/omg-brain#138`](https://github.com/AutomatestHQ/omg-brain/issues/138), and [`AutomatestHQ/chaos-vr#179`](https://github.com/AutomatestHQ/chaos-vr/issues/179). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/vsc-shotcraft-segment-pipeline-light.svg"
    alt="Wave VSC Shotcraft Recipe DSL, Segment Cache and NLE Pipeline (Light)"
    width="860"
    height="320"
    style={{aspectRatio: '860 / 320', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/vsc-shotcraft-segment-pipeline-dark.svg"
    alt="Wave VSC Shotcraft Recipe DSL, Segment Cache and NLE Pipeline (Dark)"
    width="860"
    height="320"
    style={{aspectRatio: '860 / 320', width: '100%', maxWidth: '860px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave VSC normalized progress-t recipe DSL, non-destructive shot_overrides.json, dirty {`{i-1, i, i+1}`} CAS segment cache, 16-category WAV OLS beat grid, and fail-closed SPDX firewall (CLS = 0.000).</figcaption>
</figure>

## 1. Upstream Forensic Audit & Fail-Closed SPDX Firewall

| Upstream Reference | Pinned Commit SHA | SPDX License | Clean-Room Disposition & Firewall Rule |
| :--- | :--- | :--- | :--- |
| `Vincentwei1021/video-shotcraft` | `7c8f06b6720833a48809f2201d8085b78fa4a486` | `Apache-2.0` | Canonical reference (`124` cards / `150` shots, `PageCam` 2.5D, headless `--concurrency=1`). |
| `kingselyjoe/video-shotcraft-dsh` | `fce06e582c4ba025b27a333809417331f134fe39` | `Apache-2.0` | Audited `.dsh` packaging (`152` cards / `209` styles); lacks venv isolation and `9009` stub check. |
| `deepseek-ai/deepseek-harness` | `361c7c02f1cdfd9afb63042cbbdf7f909d127754` | `MIT` | TypeScript Cordis (`vendor/cordis 4.3.1-alpha.1`) host reference; `apply(ctx)` bounded. |
| `JohnChow90/video-shotcraft` / `cs-shotcraft-skill` | `f0849ba478826cffc8f107b8054a6e08c0b943e3` / `865d26b7a8cacf7f16b3b7a56c598399c6153674` | `Apache-2.0` | Studied strictly for schema drift governance and optional silent-master delivery. |
| `Vincentwei1021/video-talkcraft` | `0ff1699cdf63a4936cc816192771ba11c37a1c61` | `PolyForm-Noncommercial-1.0.0` | **HARD-FIREWALLED**: zero source/TSX copied; protects commercial `$199.99` courses and `@OMG-OneMoreGame`. |
| `remotion-dev/skills`, `mcp.hiapi.sh`, `dsh-plugin.org`, `pyJianYingDraft` | External endpoints / packages | `NOASSERTION` / unpinned / restricted | **HARD-FIREWALLED** alongside `npx skills add`, Freesound MP3 previews / `CC-BY-NC`, Mixkit raw SFX, unleased `Upload-Post`, and trade-dress clones. |

## 2. Core Engineering Contracts (`ADR-VSC-CE-001` .. `ADR-VSC-DOC-011`)

1. **Normalized Progress-`t` Determinism**: Every animation evaluates normalized progress `t = clamp((f - f_in) / max(1, f_dur - 1), 0, 1)`. Zero `Math.random()`, `Date.now()`, `requestAnimationFrame`, or CSS `@keyframes` drift is allowed.
2. **Non-Destructive Workbench Overrides**: Timing, easing, and speed-ramp edits live strictly inside `shot_overrides.json` via piecewise monotonic `tau(u)` integration (`s in [0.25, 4.00]`, `Delta tau > 0`). Source `.tsx` recipes suffer zero mutation.
3. **Incremental CAS Segment Cache**: Each shot hashes `H_i = SHA256(recipe_i || props_i || override_i || fps)`. Only dirty shots and their transition-coupled neighbors `{i-1, i, i+1}` re-render under `--concurrency=1` and `chrome-headless-shell`, then concatenate losslessly via `-c:v copy`.
4. **Audio, OLS Beat Grid & Loudness Discipline**: Permits only 16-category MIT/CC0 `48 kHz` `24-bit` WAV foley (zero lossy Freesound MP3 previews or `CC-BY-NC`). Solves closed-form OLS `t_k = beta0 + k * T_beat` with max cut error `<= 3` frames. Enforces `-6.8 dBTP` pre-limiter (`alimiter level=0`), `-14.0 LUFS` integrated, and `-1.5 dBTP` final true peak (or explicit `silent_master=True`).
5. **7-Track Integer-Microsecond NLE Export**: Pure-stdlib `round(f * 1_000_000 / fps)` CapCut `draft_content.json` and OpenTimelineIO `.otio` exporter across seven tracks (`A-Roll`, `2.5D-PageCam`, `UI-Overlay`, `AR-EN-Captions`, `Voiceover`, `Zen-BGM`, `16-Cat-Foley`) replacing `pyJianYingDraft`.
6. **Publish Ceiling & `UNKNOWN_NO_RETRY`**: Social uploads clamp strictly to `private_draft` unless an owner-signed `CampaignApprovalLease` (`MAX_APPROVALS = 1`) authorizes `public_release`. HTTP 504 and network timeouts transition to `UNKNOWN_NO_RETRY` pending idempotency-key reconciliation.
7. **`.dsh` Cordis Host Governance**: DeepSeek Harness adapters add `+0 B` to the L1 always-loaded budget (`7,083 B`), isolate virtualenvs, validate Cordis `apply(ctx)` boundaries, pin 40-hex commit SHAs, and reject Windows Store `9009` Python alias stubs.

## 3. Ecosystem Spoke Matrix (11 Components, 26-Edge DAG)

| Key | Component / Repository | ADR | Enforced Wave `VSC` Contract |
| :--- | :--- | :--- | :--- |
| `VSC-CE-E1` | `AutomatestHQ/chaos-engine` | `ADR-VSC-CE-001` | Progress-`t` recipe DSL, `shot_overrides.json` monotonic `tau(u)`, SPDX firewall, `.dsh` host doctor |
| `VSC-CUT-E1` | `AutomatestHQ/chaos-cut` | `ADR-VSC-CUT-002` | Dirty `{i-1, i, i+1}` CAS render planner, 16-cat WAV OLS beat grid, 7-track CapCut/OTIO exporter |
| `VSC-CTL-E1` | `AutomatestHQ/chaos-control` | `ADR-VSC-CTL-003` | `private_draft` ceiling (`MAX_APPROVALS = 1`), `UNKNOWN_NO_RETRY`, egress denylist |
| `VSC-SHF-E1` | `AutomatestHQ/shaft` | `ADR-VSC-SHF-004` | Pure-JDK 17 `PageCam25dCaptureAndForeshorteningOracle` with BDI Arabic safety |
| `VSC-CT-E1` | `AutomatestHQ/chaos-terminal` | `ADR-VSC-CT-005` | SIGWINCH-free DEC-2026 mobile HUD formatter |
| `VSC-ATB-E1` | `AutomatestHQ/automatest-brain` | `ADR-VSC-ATB-006` | Caliber v2.1 5-beat hook pack & Day-1 Selenium to Day-2 SHAFT JUnit grader |
| `VSC-OMG-E1` | `AutomatestHQ/omg-brain` | `ADR-VSC-OMG-007` | Formula v9.3 arcade overlay, 5-clip B-roll & 7-track NLE verifier |
| `VSC-HUB-E1` | Chaos Hub (private control plane) | `ADR-VSC-HUB-008` | Zero-Postgres CAS ledger, SARIF 2.1.0 `0/2/1`, AG-UI 1.0 SSE bridge |
| `VSC-CVR-E1` | `AutomatestHQ/chaos-vr` | `ADR-VSC-CVR-009` | Meta Quest 3 spatial comfort governor & `4,740 MiB` VRAM fence |
| `VSC-WEB-E1` | Automatest Web (public storefront) | `ADR-VSC-WEB-010` | Zero-CLS recipe gallery & WCAG 2.2 scrubber playground gate |
| `VSC-DOC-E1` | `AutomatestHQ/docs` | `ADR-VSC-DOC-011` | Canonical MDX guide & dual-theme Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 4. Wave VSC Contract Example

```json
{
  "wave": "VSC",
  "adrs": ["ADR-VSC-CE-001", "ADR-VSC-DOC-011"],
  "determinism": {
    "progressFormula": "clamp((f - f_in) / max(1, f_dur - 1), 0, 1)",
    "overridesFile": "shot_overrides.json",
    "speedRampRange": [0.25, 4.0],
    "mutateTsx": false
  },
  "segmentCache": {
    "keyFormula": "SHA256(recipe_i || props_i || override_i || fps)",
    "dirtyWindow": ["i-1", "i", "i+1"],
    "concurrency": 1,
    "browser": "chrome-headless-shell",
    "concatMode": "-c:v copy"
  },
  "audioAndExport": {
    "foleyCategories": 16,
    "format": "48kHz_24bit_WAV_MIT_CC0",
    "olsMaxCutErrorFrames": 3,
    "preLimiterDbtp": -6.8,
    "limiter": "alimiter level=0",
    "targetLufs": -14.0,
    "maxTruePeakDbtp": -1.5,
    "nleTracks": 7,
    "formats": ["CapCut draft_content.json", ".otio"]
  },
  "governance": {
    "publishCeiling": "private_draft",
    "maxApprovals": 1,
    "timeoutState": "UNKNOWN_NO_RETRY",
    "dshL1DeltaBytes": 0,
    "rejectWindowsStore9009Stub": true,
    "firewalled": ["PolyForm-Noncommercial-1.0.0", "NOASSERTION", "mcp.hiapi.sh", "dsh-plugin.org", "pyJianYingDraft", "CC-BY-NC"]
  }
}
```

## Related

- [Remotion Scene Registry & Demo Pipeline](/chaos/agents/remotion-scene-registry-and-demo-pipeline)
- [Programmatic Video & Keyframe Engines](/chaos/guides/programmatic-video-and-keyframe-engines)
- [SFX Sync & AV Verification](/chaos/guides/sfx-sync-and-av-verification)
- [Chaos Cut CLI Guide](/chaos/guides/chaoscut)
- [Queryable Render Gates & Review Loop](/chaos/agents/queryable-render-gates-and-review-loop)
