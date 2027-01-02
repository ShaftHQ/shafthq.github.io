# Clean-Room Code-First 3D Studio, 30-Rule Pre-Render QA & 3D GLB Digital Twin (Wave BLS)

Wave BLS clean-room architecture distilling 30-rule 4-frame CPU pre-render QA, integer-nanosecond BeatGrid mastering, a 3-tier hybrid bilingual EN/ARZ 3D GLB Digital Twin, Ed25519 SPKI fencing, and hybrid Vulkan dGPU routing.

Canonical HTML: https://docs.automatest.org/chaos/agents/bloodshot-codefirst-studio-and-3d-twin
Hub Index: https://docs.automatest.org/llms.txt

# Clean-Room Code-First 3D Studio, 30-Rule Pre-Render QA & 3D GLB Digital Twin

Wave `BLS` (`ADR-BLS-001` through `ADR-BLS-007`) distills clean-room rendering verification, deterministic audio clocking, capability DI, and script-confinement primitives from `anomalyco/bloodshot`, `anomalyco/blood`, `anomalyco/blood-sound`, and `anomalyco/psychoscript` across eleven ecosystem components with `0` copied upstream lines, `+0` third-party runtime dependencies, and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
The Wave `BLS` 30-rule 4-frame CPU pre-render linter, integer-nanosecond `BeatGrid` mastering pipeline, 3-tier hybrid bilingual EN/Egyptian-Arabic `.glb` Digital Twin bust, Ed25519 SPKI binary fence, and hybrid Vulkan dGPU router documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1590`](https://github.com/AutomatestHQ/chaos-engine/issues/1590), [`AutomatestHQ/chaos-engine#1591`](https://github.com/AutomatestHQ/chaos-engine/issues/1591), [`AutomatestHQ/chaos-cut#211`](https://github.com/AutomatestHQ/chaos-cut/issues/211), [`AutomatestHQ/chaos-cut#212`](https://github.com/AutomatestHQ/chaos-cut/issues/212), [`AutomatestHQ/chaos-control#476`](https://github.com/AutomatestHQ/chaos-control/issues/476), [`AutomatestHQ/shaft#8961`](https://github.com/AutomatestHQ/shaft/issues/8961), [`AutomatestHQ/chaos-terminal#426`](https://github.com/AutomatestHQ/chaos-terminal/issues/426), [`AutomatestHQ/automatest-brain#240`](https://github.com/AutomatestHQ/automatest-brain/issues/240), [`AutomatestHQ/omg-brain#143`](https://github.com/AutomatestHQ/omg-brain/issues/143), and [`AutomatestHQ/chaos-vr#186`](https://github.com/AutomatestHQ/chaos-vr/issues/186). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/bls-codefirst-3d-twin-light.svg"
    alt="Wave BLS Clean-Room 3D Studio and Hybrid GLB Digital Twin Pipeline (Light)"
    width="880"
    height="300"
    style={{aspectRatio: '880 / 300', width: '100%', maxWidth: '880px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/bls-codefirst-3d-twin-dark.svg"
    alt="Wave BLS Clean-Room 3D Studio and Hybrid GLB Digital Twin Pipeline (Dark)"
    width="880"
    height="300"
    style={{aspectRatio: '880 / 300', width: '100%', maxWidth: '880px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave BLS capability DI and Ed25519 SPKI fence, 30-rule 4-frame CPU pre-render QA, u64 nanosecond BeatGrid vocal-pocket audio, and 3-tier hybrid bilingual EN/ARZ 3D GLB Digital Twin (CLS = 0.000).</figcaption>
</figure>

## 1. Upstream Clean-Room Provenance & License Firewall (`0` Copied Lines)

| Upstream Target | Pinned Reference | SPDX License | Clean-Room Disposition & Enforced Firewall |
| :--- | :--- | :--- | :--- |
| `anomalyco/bloodshot` | `v0.1.2` (`dev @ ac83b8d89543`) | `MIT` | Concepts rebuilt clean-room (`0` copied lines). Dynamic GPLv3+ `libavcodec.so.62` firewalled behind external `ffmpeg -protocol_whitelist file,pipe` subprocesses. |
| `anomalyco/blood` | `v0.0.30` (`dev @ b56403a183b8`) | `MIT` | Pre-alpha `blood 0.0.x` compiler permanently excluded from CI (`12` releases in `9.25` days, unaudited `std.crypto`/`pkg/tls`). `needs`/`provide`, `tls.Disabled`, `SimLog`, and lexicon AST lint rebuilt in stdlib Python/Java. |
| `anomalyco/blood-sound` | `v0.3.0` (`main @ b9f5e301ce5d`) | `MIT` | Integer-nanosecond `BeatGrid` and `9 dB` smoothstep soft-knee vocal-pocket ducking math rebuilt cleanly and tightened to Formula v9.3 loudness ceilings. |
| `anomalyco/psychoscript` | `v0.23.0` (`dev @ 3ecc87c89b1d`) | `MIT` | `Host.observe({before, after})` audit hooks, static `script.globals` allowlist, `idempotent: true` suspension guard, and build-pinned `SnapshotError` resume checks rebuilt clean-room. |

## 2. Core Engineering Contracts (`ADR-BLS-001` .. `ADR-BLS-007`)

1. **4-Frame Sliding-Ring 30-Rule CPU Pre-Render QA (`BLS001..BLS030`, `ADR-BLS-004`)**: Validates every frame on CPU in milliseconds before invoking GPU or Chromium renders across `9` temporal rules (`PopIn`, `PopOut`, `Jump`, `Teleport >= 300 pt`, `Snap >= 2,800 pt/s`, `Jiggle`, `FadeCut`, `NonFinite`, `Duplicate`), `4` spatial rules (`Crowded < 4 pt`, `Overlap`, `Outside`, `Cut` on `1080x1920` safe zones `[72..1008]x[180..1500]` and right-rail clearance `x <= 772`), and `17` extra rules including WCAG 2.2 AA (`4.5:1` / `3.0:1`), `BlurStrobeRisk > 48 px`, and `GpuCapExceeded`. Results project to Chaos Terminal `?1049h` (`<= 16,384 B` HUD) and Chaos Hub SARIF 2.1.0.
2. **Integer-Nanosecond `u64` `BeatGrid` & 9 dB Smoothstep Vocal Pocket (`ADR-BLS-005`)**: Eliminates IEEE-754 float drift across `30/60/90/120 fps` video and `48 kHz` audio using `u64` integer nanoseconds (`120/128/140 BPM`). Tightens permissive mastering bounds to Formula v9.3: `-25.0 LUFS` vocal-pocket bed via `9 dB` smoothstep soft-knee lookahead ducking, `-14.0 +/- 0.3 LUFS` integrated master, `<= -1.5 dBTP` true peak, and `alimiter=limit=0.794328:level=0`.
3. **3-Tier Hybrid Digital Twin (`ADR-BLS-003`)**:
   - **Tier A (Shared 6 GB GPU Workstation, `<= 4,740 MiB` VRAM)**: Owner-approved `Ditto` (`Apache-2.0`) + `LivePortrait` (`MIT`) + `MediaPipe` (`Apache-2.0`) close-up presenter A-roll with zero rejected mouth-repaint or non-commercial dependencies.
   - **Tier B (`0 MiB` CPU Failover + Meta Quest 3 `90/120 Hz`)**: Standard binary glTF 2.0 (`.glb`) 15-viseme morph-target bust (`Rest..BrowUp`), dielectric `IOR 1.52` eyeglasses (`KHR_materials_ior`), bilingual EN + Egyptian Arabic (`M/B/P` + `م/ب` bilabial closure dominance -> `Mm`, `ف/F/V` -> `Fv`, `و/W/OO` -> `Ooh`, `<bdi dir="ltr">`), SplitMix64 vowel-cost blink scheduling (`0.0` blink on open vowels), and `0.0 deg` synthetic 2D yaw warp.
   - **Tier C (Pixel Companion)**: 16-bit / HD sprite companion locked to the same `u64` nanosecond `BeatGrid` and bilingual bilabial cue track (`x <= 772` social right-rail safe).
4. **Ed25519 SPKI Binary Fence & Hybrid Vulkan dGPU Routing (`ADR-BLS-001`, `ADR-BLS-002`)**: Permanently blocks `curl | sh` TOFU bootstrap pipes; requires out-of-band `<ed25519-spki-pin>`, SHA-256 verification, and non-root `O_NOFOLLOW` regular-file admission (`<= 512 MiB`). On hybrid iGPU + dGPU Linux workstations, static look-dev plates inject `VK_LOADER_DRIVERS_SELECT=*nvidia*` (`#1353`) within `<= 4,740 MiB` VRAM, moving-instance scenes (`#1363`) auto-demote to CPU tracing or Three.js frame-lock, and multi-frame renders force `BLOODSHOT_DENOISE=off` (`#1342` leak prevention).
5. **Capability DI, `SimLog`, `Host.observe` & `MAX_APPROVALS = 1` (`ADR-BLS-006`)**: Enforces explicit `needs`/`provide` capability injection with fail-closed `tls.Disabled` test transports, deterministic SplitMix64 fiber `SimLog` replay, AST banned-knob lexicon linting (`Ctx`, `Ctrl`, `Err`), semantic `api-diff` compatibility checks, `Host.observe({before, after})` audit hooks, static `script.globals` allowlists, and `MAX_APPROVALS = 1`.
6. **4-Wave Delivery Schedule & Prototype Gate (`ADR-BLS-007`)**: Sequences PRs along the 39-edge acyclic DAG (`Wave 1/4` core -> `Wave 2/4` QA/twin/oracles/CAS -> `Wave 3/4` HUD/course/media/VR/web -> `Wave 4/4` docs sign-off) and gates Tier-B `.glb` acceptance on a 15-second bilingual EN + Egyptian Arabic voiceover take (`100%` `M/B/P` + `م/ب` closure, `0` `BLS001..BLS030` errors, `-14.0 +/- 0.3 LUFS`, `<= -1.5 dBTP`).

## 3. Ecosystem Spoke Matrix (11 Components, 39-Edge DAG)

| Key | Component / Repository | ADR Scope | Enforced Clean-Room Contract |
| :--- | :--- | :--- | :--- |
| `BLS-CE-E1` | `AutomatestHQ/chaos-engine` | `ADR-BLS-001/002/005` | Studio governor, `u64` ns `BeatGrid`, GPLv3+ ffmpeg firewall (`+0 B` L1) |
| `BLS-CE-S1` | `AutomatestHQ/chaos-engine` | `ADR-BLS-006` | `needs`/`provide` DI, `tls.Disabled`, `SimLog`, `Host.observe`, `api-diff` |
| `BLS-CUT-E1` | `AutomatestHQ/chaos-cut` | `ADR-BLS-001/004/005` | `FourFramePreRenderLinter` (`BLS001..BLS030`), `9 dB` vocal pocket, `BLOODSHOT_DENOISE=off` |
| `BLS-CUT-S1` | `AutomatestHQ/chaos-cut` | `ADR-BLS-003` | Binary `.glb` 15-viseme bust, `IOR 1.52`, EN + ARZ bilabials, SplitMix64 blinks |
| `BLS-CTL-E1` | `AutomatestHQ/chaos-control` | `ADR-BLS-001/002` | `<ed25519-spki-pin>` fence (zero `curl \| sh`), `VK_LOADER_DRIVERS_SELECT=*nvidia*`, `#1363` CPU demotion |
| `BLS-SHF-E1` | `AutomatestHQ/shaft` | `ADR-BLS-004/006` | Pure-JDK 17 temporal lint, bilabial closure, and `api-diff` oracle |
| `BLS-CT-E1` | `AutomatestHQ/chaos-terminal` | `ADR-BLS-004` | SIGWINCH-free `?1049h` `<= 16,384 B` 30-rule QA and twin HUD |
| `BLS-ATB-E1` | `AutomatestHQ/automatest-brain` | `ADR-BLS-003` | `16:9` / `9:16` course plate safe-zones and Tier-B twin integration |
| `BLS-OMG-E1` | `AutomatestHQ/omg-brain` | `ADR-BLS-003/005` | Formula v9.3 `BeatGrid`, `arz` `<bdi dir="ltr">`, Tier-C Pixel companion |
| `BLS-HUB-E1` | Chaos Hub (private control plane) | `ADR-BLS-004/006` | `cas://sha256/<64hex>` twin/take store, SARIF `BLS001..BLS030`, AG-UI SSE |
| `BLS-CVR-E1` | `AutomatestHQ/chaos-vr` | `ADR-BLS-003` | Quest 3 `90/120 Hz` `.glb` twin, `[0.85, 2.50] m` stereo comfort gate |
| `BLS-WEB-E1` | Automatest Web (public storefront) | `ADR-BLS-007` | Reduced-motion and Zero-CLS (`cls == 0.0`) showcase gate |
| `BLS-DOC-E1` | `AutomatestHQ/docs` | `ADR-BLS-007` | Canonical portal reference + dual-theme Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 4. Wave BLS Contract Example

```json
{
  "wave": "BLS",
  "adrs": ["ADR-BLS-001", "ADR-BLS-002", "ADR-BLS-003", "ADR-BLS-004", "ADR-BLS-005", "ADR-BLS-006", "ADR-BLS-007"],
  "preRenderQa": {
    "ruleRange": "BLS001..BLS030",
    "ringFrames": 4,
    "temporalRules": 9,
    "spatialRules": 4,
    "extraRules": 17,
    "safeZone": { "x": [72, 1008], "y": [180, 1500], "rightRailMaxX": 772 }
  },
  "audioMastering": {
    "beatGridUnit": "u64_nanoseconds",
    "bedLufs": -25.0,
    "masterLufs": -14.0,
    "masterToleranceLufs": 0.3,
    "maxTruePeakDbtp": -1.5,
    "duckDb": 9.0,
    "limiter": "alimiter=limit=0.794328:level=0"
  },
  "digitalTwin": {
    "tiers": ["A_workstation_ditto_liveportrait", "B_cpu_quest3_glb_15viseme", "C_pixel_companion"],
    "glassesIor": 1.52,
    "bilabialLocales": ["en", "arz"],
    "syntheticYawWarpDeg": 0.0,
    "quest3RefreshHz": [90, 120]
  },
  "securityAndGpu": {
    "ed25519SpkiPin": "<ed25519-spki-pin>",
    "allowCurlPipeSh": false,
    "excludePreAlphaBlood00x": true,
    "vulkanDriverSelect": "*nvidia*",
    "multiFrameDenoise": "off",
    "sharedVramCapMiB": 4740,
    "maxApprovals": 1
  }
}
```

## Related

- [Chaos Cut Studio Overview](/chaos/studio/chaos-cut-overview)
- [Physically Based 3D Visual Realism & Shader Oracles](/chaos/agents/physically-based-3d-visual-realism-and-shader-oracles)
- [Chaos VR Architecture](/chaos/vr/architecture)
- [Queryable Render Gates & Review Loop](/chaos/agents/queryable-render-gates-and-review-loop)
