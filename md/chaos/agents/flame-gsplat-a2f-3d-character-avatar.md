# Clean-Room 60 Hz 3DGS Character Avatar, A2F-3D & -0.96x VOR Architecture (Wave FGS)

Clean-room Wave FGS 60.000 Hz triangle-bound 3DGS character avatar architecture combining FLAME 2023 Open (CC-BY-4.0), USC-ICT/ICT-FaceKit (MIT), gsplat v1.5.3 (Apache-2.0), Audio2Face-3D ridge solver, bilingual EN/AR JALI, -0.96x VOR gaze stabilization, and a 23-target commercial SPDX firewall.

Canonical HTML: https://docs.automatest.org/chaos/agents/flame-gsplat-a2f-3d-character-avatar
Hub Index: https://docs.automatest.org/llms.txt

# Clean-Room 60 Hz 3DGS Character Avatar, A2F-3D & `-0.96x` VOR Architecture

Wave `FGS` (`ADR-FGS-001` through `ADR-FGS-006`) establishes a commercial-safe, clean-room `60.000 Hz` 3D Gaussian Splatting (`3DGS`) talking character avatar pipeline replacing tombstoned 2D video-loop talking heads (`LivePortrait`, `Ditto`, `MuseTalk`). It enforces five biomechanical invariants, a 23-target commercial SPDX firewall, shared 6 GB GPU workstation VRAM governance (`<= 491 MiB` torch / `0 MiB` CPU ONNX `A2F v2.3.1`), `+0 B` L1 `always-loaded-budget.json` (`7,083 B`), `+0 B` `src/css/tokens.css` (`2,965 B`), and `MAX_APPROVALS = 1`.

:::info Status
Wave `FGS` spans thirteen cross-repo tickets tracked across [`AutomatestHQ/chaos-engine#1597`](https://github.com/AutomatestHQ/chaos-engine/issues/1597), [`AutomatestHQ/chaos-engine#1598`](https://github.com/AutomatestHQ/chaos-engine/issues/1598), [`AutomatestHQ/chaos-cut#215`](https://github.com/AutomatestHQ/chaos-cut/issues/215), [`AutomatestHQ/chaos-cut#216`](https://github.com/AutomatestHQ/chaos-cut/issues/216), [`AutomatestHQ/chaos-control#478`](https://github.com/AutomatestHQ/chaos-control/issues/478), [`AutomatestHQ/shaft#8963`](https://github.com/AutomatestHQ/shaft/issues/8963), [`AutomatestHQ/chaos-terminal#428`](https://github.com/AutomatestHQ/chaos-terminal/issues/428), [`AutomatestHQ/automatest-brain#241`](https://github.com/AutomatestHQ/automatest-brain/issues/241), [`AutomatestHQ/omg-brain#144`](https://github.com/AutomatestHQ/omg-brain/issues/144), [`AutomatestHQ/chaos-vr#187`](https://github.com/AutomatestHQ/chaos-vr/issues/187), and [`AutomatestHQ/docs#1601`](https://github.com/AutomatestHQ/docs/issues/1601). The private control-plane (`Chaos Hub (private control plane)`) and public-web (`Automatest Website (private repo)`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/fgs-3dgs-a2f-vor-pipeline-light.svg"
    alt="Wave FGS FLAME 2023 Open, A2F-3D JALI, gsplat v1.5.3, and -0.96x VOR 60 fps Pipeline (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/fgs-3dgs-a2f-vor-pipeline-dark.svg"
    alt="Wave FGS FLAME 2023 Open, A2F-3D JALI, gsplat v1.5.3, and -0.96x VOR 60 fps Pipeline (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave FGS clean-room 60.000 Hz 3DGS avatar pipeline from FLAME 2023 Open and A2F-3D ridge-solved JALI animation through gsplat v1.5.3 rendering and -0.96x VOR gaze stabilization (CLS = 0.000).</figcaption>
</figure>

## 1. Five Biomechanical Invariants & Decisions (`ADR-FGS-001` .. `ADR-FGS-006`)

Every rendered sequence is verified against five deterministic biomechanical and broadcast invariants:

1. **Zero Looped Video Frames**: `looped_video_frames == 0` (procedural 3DGS splat deformation replaces 2D looped plates).
2. **Rigid `SO(3)` Skull Geometry**: Skull width drift `< 0.25%` at `Z0 = 0.650 m` (empirical `spike_05` result: `0.1394%`).
3. **Eyelid & Specular Integrity**: `eyeWide == 0.0`, `MediaPipe #5329` `eyeSquint` blink mask, and cornea specular suppression across `65/15/140 ms` blink phases.
4. **Vestibulo-Ocular Reflex (`VOR`) Gaze Lock**: `-0.96x` counter-rotation keeping world gaze error `< 0.50 deg` (empirical `spike_05` result: `0.0442 deg`).
5. **Broadcast Audio & Cadence Gate**: `-14.0 +/- 0.2 LUFS` integrated loudness, exact `60/1` CFR, and 12-panel Pixar FACS Calisthenics sign-off.

### Architecture Decision Records

- **`ADR-FGS-001` (23-Target Commercial SPDX Firewall)**: Allows `FLAME 2023 Open` (`CC-BY-4.0`, non-defamatory commercial clause), `USC-ICT/ICT-FaceKit` (`MIT`), `MPFB2` (`CC0-1.0`), `gsplat v1.5.3` (`Apache-2.0`), and `Audio2Face-3D` (`MIT`/`Apache-2.0`/NVIDIA Open Model) while hard-blocking all non-commercial or tombstoned components (`L1 == 7,083 B`, `+0 B`).
- **`ADR-FGS-002` (Local Triangle-Frame 3DGS & Optical Rigidity)**: Binds splats in local mesh triangle frames (`mu' = k R mu + T, s' = k s`), isolates rigid `IOR 1.52` eyewear (`88+` vertices), recesses a `24-28 mm` oral socket (`eff_jaw <= 0.10 -> 0.0`), and enforces unfeathered `v1 == H` lower torso matting.
- **`ADR-FGS-003` (`A2F-3D` Ridge Solver & Bilingual `JALI`)**: Solves `[140, 72006] -> [72006, 52]` frontal-masked damped ridge weights (`a2f_pca_to_arkit_solved = true`, `51` active channels), upsamples `30 -> 60 Hz`, and blends English and Egyptian Arabic `JALI` lip/jaw trajectories.
- **`ADR-FGS-004` (Shared 6 GB GPU Workstation VRAM Governor)**: Preserves resident `llama-server` (`5,094 MiB`), caps `torch <= 0.08` (`491 MiB`) while running `A2F-v2.3.1` at `0 MiB` on CPU ONNX, and blocks `4.4 GiB` `A2F-v3.0` on constrained 6 GB hosts.
- **`ADR-FGS-005` (Pure-JDK Oracle, SARIF & Quest 3 Comfort)**: Enforces `FGS001..FGS012` SARIF `2.1.0` rules, SHA-256 CAS receipts, AG-UI telemetry, and Quest 3 `72/90/120 Hz` stereo comfort bounds.
- **`ADR-FGS-006` (Multi-Angle Dual-Eyewear Capture Remediation)**: Remediates all four single-plate 2.5D `spike_05` defects via a `45 s` `4K` multi-angle glasses-off and glasses-on FACS capture protocol.

## 2. Empirical `spike_05` Telemetry

- **Splat Budget & Reconstruction**: `112,665` splats inside `roi [64, 104, 1552, 1080]`, `253.35 MiB` GPU footprint, `23.90 dB` PSNR, `3.43 fps` (`170.14 s` offline render).
- **Biomechanical & Broadcast Pass**: `0` looped frames, `0.1394%` skull drift, `eyeWide = 0.0`, `0.0442 deg` VOR world gaze error, `-14.0 LUFS`, `60/1` CFR, `10,961 -> 10,944` GLB vertices across canonical 3D likeness `v1 -> v2`.

## 3. 23-Target Commercial SPDX Firewall Matrix

| # | Component | Pinned Ref | License / SPDX | Verdict |
| :-: | :--- | :--- | :--- | :--- |
| 1 | FLAME 2023 Open | `v2023-open` | `CC-BY-4.0` (non-defamatory commercial clause) | `ALLOW_NOTICE` |
| 2 | `USC-ICT/ICT-FaceKit` | `main` | `MIT` | `ALLOW` |
| 3 | `MPFB2` (exported assets) | `v2.0` | `CC0-1.0` | `ALLOW` |
| 4 | MediaPipe Tasks | `v1.5.0` | `Apache-2.0` | `ALLOW` |
| 5 | `gsplat` | `v1.5.3@937e299` | `Apache-2.0` | `ALLOW` |
| 6 | `Audio2Face-3D-SDK` | `1ca0f02535ed` | `MIT` | `ALLOW` |
| 7 | `A2F-Training-Framework` | `112c5eb3408a` | `Apache-2.0` | `ALLOW` |
| 8 | `A2F-v2.3.1-James` | `327d000d9f76` | NVIDIA Open Model | `ALLOW_NOTICE` |
| 9 | `A2F-v2.3.1-Claire` | `a46eafb067ad` | NVIDIA Open Model | `ALLOW_NOTICE` |
| 10 | `A2F-v2.3-Mark` | `5451728e0737` | NVIDIA Open Model | `ALLOW_NOTICE` |
| 11 | `A2F-v3.0` | `b74132732fd9` | NVIDIA Open Model | `ALLOW_GPU_ONLY` |
| 12 | `wav2vec2-base-960h` | `22aad52d435e` | `Apache-2.0` | `ALLOW` |
| 13 | `hubert-base-ls960` | `dba3bb02fda4` | `Apache-2.0` | `ALLOW` |
| 14 | `aigc3d/LAM` (Issue `#111`) | `issue-111` | Non-Commercial | `BLOCK` |
| 15 | Classic FLAME | `legacy` | Non-Commercial | `BLOCK` |
| 16 | INRIA `diff-gaussian-rasterization` | `59f5f77` | Non-Commercial | `BLOCK` |
| 17 | `GaussianAvatars` | `main` | Non-Commercial | `BLOCK` |
| 18 | `SplattingAvatar` | `main` | Non-Commercial | `BLOCK` |
| 19 | `Audio2Emotion-v2.2` | `ce1358310179` | Restricted | `BLOCK` |
| 20 | NGC NIM | `container` | Proprietary | `BLOCK` |
| 21 | `VOCASET` / `BIWI` | `legacy` | Non-Commercial | `BLOCK` |
| 22 | `InsightFace` | `buffalo_l` | Non-Commercial | `BLOCK` |
| 23 | `LivePortrait` / `Ditto` / `MuseTalk` | `deprecated` | Tombstoned 2D loops | `BLOCK` |

## 4. Thirteen-Ticket Cross-Repo Wave FGS Spoke Matrix

| Slot | Key | Repository / Component | Tracking | Scope |
| :-: | :--- | :--- | :--- | :--- |
| `01/13` | `FGS-CE-E1` | `AutomatestHQ/chaos-engine` | `#1597` | 23-target SPDX firewall & core Wave FGS governance (`+0 B` L1) |
| `01a/13` | `FGS-CE-S1` | `AutomatestHQ/chaos-engine` | `#1598` | Shared workstation VRAM governor (`5,094 MiB` resident / `491 MiB` torch / `0 MiB` CPU ONNX) |
| `02/13` | `FGS-CUT-E1` | `AutomatestHQ/chaos-cut` | `#215` | Triangle-frame 3DGS (`mu' = k R mu + T`), rigid `IOR 1.52` eyewear, `24-28 mm` oral socket |
| `02a/13` | `FGS-CUT-S1` | `AutomatestHQ/chaos-cut` | `#216` | `A2F-3D` damped ridge `[140, 72006] -> [72006, 52]`, `30 -> 60 Hz` EN/AR `JALI`, `-0.96x VOR` |
| `03/13` | `FGS-CTL-E1` | `AutomatestHQ/chaos-control` | `#478` | Workstation lease guard blocking `4.4 GiB` `A2F-v3.0` on 6 GB hosts (`MAX_APPROVALS = 1`) |
| `04/13` | `FGS-SHF-E1` | `AutomatestHQ/shaft` | `#8963` | Pure-JDK 17 biomechanical & SPDX oracle (`FGS001..FGS012`) |
| `05/13` | `FGS-CT-E1` | `AutomatestHQ/chaos-terminal` | `#428` | Pure-JDK 17 `?1049h`-safe 3DGS telemetry & VRAM HUD |
| `06/13` | `FGS-ATB-E1` | `AutomatestHQ/automatest-brain` | `#241` | `45 s` `4K` dual-eyewear FACS capture protocol & brand overlay binding |
| `07/13` | `FGS-OMG-E1` | `AutomatestHQ/omg-brain` | `#144` | Egyptian Arabic `JALI` phoneme calibration & `-14.0 LUFS` / `60/1` CFR profile |
| `08/13` | `FGS-HUB-E1` | Chaos Hub (private control plane) | Internal | CAS `sha256` receipt ledger, SARIF `2.1.0` `FGS001..FGS012`, AG-UI progress stream |
| `09/13` | `FGS-CVR-E1` | `AutomatestHQ/chaos-vr` | `#187` | Quest 3 `72/90/120 Hz` stereo avatar comfort & IPD safety verifier |
| `10/13` | `FGS-WEB-E1` | Automatest Website (private repo) | Internal | Commercial SPDX provenance disclosure & zero-CLS preview guard |
| `11/13` | `FGS-DOC-E1` | `AutomatestHQ/docs` | `#1601` | Canonical Wave FGS architecture guide & paired `960x320` Caliber v2.1 SVGs |

## 5. Wave FGS Contract Example

```json
{
  "wave": "FGS",
  "adrs": ["ADR-FGS-001", "ADR-FGS-002", "ADR-FGS-003", "ADR-FGS-004", "ADR-FGS-005", "ADR-FGS-006"],
  "biomechanicalInvariants": {
    "loopedVideoFrames": 0,
    "skullWidthDriftPctMax": 0.25,
    "skullWidthDriftObservedPct": 0.1394,
    "referenceDepthMeters": 0.65,
    "eyeWide": 0.0,
    "blinkMaskIssue": "MediaPipe #5329",
    "vorFactor": -0.96,
    "vorWorldGazeErrorDegMax": 0.5,
    "vorWorldGazeErrorObservedDeg": 0.0442,
    "integratedLufsTarget": -14.0,
    "integratedLufsTolerance": 0.2,
    "fpsRational": "60/1"
  },
  "spike05Telemetry": {
    "splatCount": 112665,
    "vramFootprintMiB": 253.35,
    "psnrDb": 23.9,
    "a2fPcaToArkitSolved": true,
    "activeChannels": 51,
    "eyewearIor": 1.52,
    "oralSocketDepthMm": [24, 28],
    "effJawZeroThreshold": 0.1
  },
  "workstationVramGovernor": {
    "residentLlamaServerMiB": 5094,
    "torchFractionMax": 0.08,
    "torchMiBMax": 491,
    "a2fV231CpuOnnxMiB": 0,
    "blockA2fV30On6Gb": true,
    "maxApprovals": 1
  },
  "spdxFirewall": {
    "totalTargets": 23,
    "allowedCount": 13,
    "blockedCount": 10,
    "flameLicense": "CC-BY-4.0 (non-defamatory commercial clause)",
    "gsplatVersion": "v1.5.3",
    "gsplatLicense": "Apache-2.0"
  }
}
```

## Related

- [Chimera Articulatory Phonology & Digital Twin Physics](/chaos/agents/chimera-articulatory-phonology-and-digital-twin-physics)
- [Clean-Room Code-First 3D Studio & 3D Twin](/chaos/agents/bloodshot-codefirst-studio-and-3d-twin)
- [Physically Based 3D Visual Realism & Shader Oracles](/chaos/agents/physically-based-3d-visual-realism-and-shader-oracles)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
