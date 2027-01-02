# Chimera Articulatory Phonology & Digital Twin Physics (Wave CVS)

Wave CVS clean-room architecture distilling Borda-Carnot and Flanagan vocal-tract physics into a 0 MiB VRAM 9-DOF articulatory prior, bilingual EN/ARZ phonology locks, Best-of-N JND formant gating, and 16 realism gates for Digital Mohab.

Canonical HTML: https://docs.automatest.org/chaos/agents/chimera-articulatory-phonology-and-digital-twin-physics
Hub Index: https://docs.automatest.org/llms.txt

# Chimera Articulatory Phonology & Digital Twin Physics

Wave `CVS` (`ADR-CVS-DOC-011`) distills articulatory phonology and acoustic airway physics audited from `jamesondh/chimera-vocal-synth` (`15fe6d2d8013102733edef6a024a8bc6692c53df`) into a zero-dependency clean-room CPU kinematic prior and Best-of-N acoustic oracle across eleven ecosystem components. Raw 1D FDTD waveforms are explicitly rejected for photoreal voice cloning; Wave `CVS` delivers `0` copied upstream lines, `+0` third-party runtime dependencies, `+0 B` L1 budget growth (`7,083 B`), and `+0 B` growth to `src/css/tokens.css` (`2,965 B`).

:::info Status
Wave `CVS` articulatory phonology, CPU spring-mass kinematics, JND formant QA, and spatial duet rig contracts are tracked in upstream epics [`AutomatestHQ/chaos-engine#1567`](https://github.com/AutomatestHQ/chaos-engine/issues/1567), [`AutomatestHQ/chaos-cut#199`](https://github.com/AutomatestHQ/chaos-cut/issues/199), [`AutomatestHQ/chaos-control#463`](https://github.com/AutomatestHQ/chaos-control/issues/463), [`AutomatestHQ/shaft#8925`](https://github.com/AutomatestHQ/shaft/issues/8925), [`AutomatestHQ/chaos-terminal#411`](https://github.com/AutomatestHQ/chaos-terminal/issues/411), [`AutomatestHQ/automatest-brain#230`](https://github.com/AutomatestHQ/automatest-brain/issues/230), [`AutomatestHQ/omg-brain#136`](https://github.com/AutomatestHQ/omg-brain/issues/136), and [`AutomatestHQ/chaos-vr#177`](https://github.com/AutomatestHQ/chaos-vr/issues/177). Private control-plane (`Chaos Hub`) and storefront (`Automatest Web`) workstreams are tracked internally.
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/chimera-articulatory-twin-architecture-light.svg"
    alt="Wave CVS Chimera Articulatory Phonology and Digital Twin Physics Architecture (Light)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/chimera-articulatory-twin-architecture-dark.svg"
    alt="Wave CVS Chimera Articulatory Phonology and Digital Twin Physics Architecture (Dark)"
    width="960"
    height="320"
    style={{aspectRatio: '960 / 320', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave CVS bilingual EN/ARZ phonology IR, 0 MiB VRAM 9-DOF ChimeraArticulatoryPrior, MohabArticulatorNet v5.1 kinematics, Best-of-N JND formant oracle, and 11-repository ecosystem projections (CLS = 0.000).</figcaption>
</figure>

## 1. Upstream Forensic Audit & SPDX Firewall (`0` Copied Lines)

| Upstream Reference | Pinned Commit / Tag | SPDX License | Clean-Room Disposition & Firewall Rule |
| :--- | :--- | :--- | :--- |
| `jamesondh/chimera-vocal-synth` | `15fe6d2d8013102733edef6a024a8bc6692c53df` (`main`) | `MIT` / `Apache-2.0` core | Physics equations and telemetry concept studied clean-room; `0` lines copied. |
| `plugin-v0.2.4` | `5dc9bff0c51751b43c50fd32318daceb55b9aefe` (tag) | Bundled `vst3-sys` risk | Release baseline audited for plugin ABI and `192 kHz` sample-rate hazards. |
| `robbert-vdh/nih-plug` | `de421011f41a6d10fc8c7a6084e4f4dee0143683` | `ISC` (`vst3-sys` `GPL-3.0`) | `default-features = false` mandatory SPDX firewall blocking `GPL-3.0` `vst3-sys`. |
| `alfarouq637/chimera-vocal-synth-arabic` | `e1e1300f5c389f4751cb442e625cc03a9da26090` | Community fork | Arabic pharyngeal/emphatic experiment reference; rebuilt clean-room for `arz`/`ar`. |
| `rnaud/chimera` | `733b6279c068fedaa2fc8073ca4d3d2dd8ddf402` | Fork | Secondary telemetry/control comparison only. |
| `MakeHuman` `proxy741` / `CMUdict` | Bundled assets | `CC0-1.0` / `BSD-3-Clause` | Topological and English G2P references only; `mohab-3d-likeness-v1` stays canonical. |

## 2. Physics Equations, `CHTL` Telemetry & Audited Defects

1. **Airway Network Equations (`crates/chimera/src/airway/network.rs`)**: Uses `rho = 1.14e-3 g/cm^3`, `c = 35000 cm/s`, `mu = 1.86e-4 P`, and `96 kHz` internal human mesh oversampling. Clean-room derivations retain Borda-Carnot constriction junction loss `k = (rho / 2) * (1 / A_up - 1 / A_down)^2` and Flanagan parallel R-L radiation impedance `L_r = 8 * rho / (3 * pi * sqrt(pi * A))`, `R_r = 128 * rho * c / (9 * pi^2 * A)`.
2. **Vocal Tract `AreaLaw` & Epilarynx Ring (`crates/chimera/src/anatomy/human.rs`)**: Smooth constriction mapping `A = alpha * d^beta` avoids zero-area singularities. Epilarynx narrowing shifts the upper formant cluster from `4.0 kHz -> 2.9 kHz` for projection diagnostics only (never applied unguarded to calm narration).
3. **`CHTL` Binary Telemetry Contract (`render.rs:523-600`)**: `--tele` wire framing uses magic header `CHTL`, a `48`-byte little-endian header, and `N_ARTIC = 17` continuous channels per control frame with strict bounds checks, endianness checks, and CAS SHA-256 verification.
4. **Objective Real-Speaker Rejection Benchmarks**: `compare tsp` measures `0.510` (raw FDTD) vs `0.243` (real-speaker JND reference gap), and `compare csd` measures `9.24 dB` Mel-Cepstral Distortion (MCD). Raw 1D FDTD waveforms are therefore **rejected** for photoreal voice cloning and replaced by neural TTS (`Voice P` `ResembleAI/chatterbox-nano` + `Qwen3-TTS 1.7B` Rank-16 LoRA) guided by an articulatory CPU prior and oracle.
5. **Audited Defect Fixes & Guards**:
   - **`network.rs:1431-1486` frication scaling fix**: Replaces `sqrt(96000 / fs)` with rate-invariant `sqrt(fs / 96000)` to stop low-rate spectral hiss blow-up.
   - **Issue `#70` `192 kHz` AudioWorklet starvation guard**: Forbids direct 1D FDTD execution inside browser `AudioWorklet` threads at `192 kHz`; routes web previews to pre-baked decimated telemetry.
   - **Issue `#177` pharyngeal aperture floor**: Clamps extreme `root` tongue retraction above a minimum area floor so Borda-Carnot damping remains stable.

## 3. Digital Mohab `v5.1` Articulator, Bilingual Locks & 3D/2D Rig Parity

- **Critically Damped 9-DOF `ChimeraArticulatoryPrior` (`0 MiB` VRAM)**: CPU-only stdlib ODE `x_dd + 2 * zeta * w0 * x_d + w0^2 * (x - x0(t)) = 0` at `zeta = 1.0` (`25/30/60 Hz`) driving 9 articulatory degrees of freedom with zero overshoot.
- **Pre-Phonation Look-Ahead**: Schedules `80 ms` bilabial closure anticipation (`b`, `p`, `m`) and `120 ms` lip rounding anticipation (`w`, `u`, `o`, emphatic contexts) during preceding silence windows.
- **Egyptian/MSA Arabic & English Phonology Locks**: Pharyngeals apply `+175 Hz` F1 shift; emphatics (`F2 ~ 1100 Hz`) enforce `dw_x` anti-puckering (`>= 4.0 px` separation vs `/u/`); pharyngeal curl clamps lip retraction at `-4.3 px`; Egyptian `CCC -> CCeC` epenthesis inserts unstressed vowel breaks; geminate `shadda` holds `1.8x` duration with `<= 1.4 px` micro-drift; pre-clause breath-parting eases aperture `0.8..2.2 px`.
- **`MohabArticulatorNet v5.1` Upgrade Targets**: Keeps `304,037` frozen neural weights and `1,635 MiB <= 4,740 MiB` peak GPU VRAM on the shared 6 GB GPU workstation while raising acceptance from `12/12` (`v5.0`) to `16/16` deterministic gates (`Principal_p <= 1.64 px`).
- **Best-of-N JND Oracle**: Scores candidate `Voice P` / `Qwen3-TTS 1.7B` LoRA takes on F1/F2/F3 JND stability and rejects velopharyngeal nasal leakage `> 0.35`.
- **Zero-GPU 3D/2D Rig Parity**: `mohab-3d-likeness-v1` (`10,944` vertex `.glb` with rigid glasses frame lock decoupled from jaw/cheek morphs) and `cartoon-mohab-v1` (`25` canonical `y=1773` viseme plates) map deterministically from the 9-DOF prior. Single-use approval leases remain capped at `MAX_APPROVALS = 1`.

## 4. Ecosystem Spoke Matrix (11 Components, 26-Edge DAG)

| Slot | Key | Component / Repository | Enforced Wave `CVS` Contract |
| :--- | :--- | :--- | :--- |
| `01/11` | `CVS-CE-E1` | `AutomatestHQ/chaos-engine` | Syllable IR, `CCC -> CCeC`, `network.rs:1431-1486` fix, `#177` floor, `vst3-sys` `default-features = false` firewall |
| `02/11` | `CVS-CUT-E1` | `AutomatestHQ/chaos-cut` | CPU 9-DOF `ChimeraArticulatoryPrior` (`0 MiB`), `MohabArticulatorNet v5.1` (`16/16` gates), JND `<= 0.35` oracle |
| `03/11` | `CVS-CTL-E1` | `AutomatestHQ/chaos-control` | SPDX/VST3 firewall gate, `MAX_APPROVALS = 1` lease, shared 6 GB GPU workstation admission |
| `04/11` | `CVS-SHF-E1` | `AutomatestHQ/shaft` | Pure-JDK 17 realism oracle enforcing all `16` articulatory and bilabial gates |
| `05/11` | `CVS-CT-E1` | `AutomatestHQ/chaos-terminal` | Bounds-checked `CHTL` 48-byte LE (`N_ARTIC = 17`) mobile telemetry HUD |
| `06/11` | `CVS-ATB-E1` | `AutomatestHQ/automatest-brain` | `mohab-3d-likeness-v1` (`10,944` verts) and `cartoon-mohab-v1` (`25` visemes) course rig parity |
| `07/11` | `CVS-OMG-E1` | `AutomatestHQ/omg-brain` | Beatbox & bestiary SFX pack locked to bilingual articulatory timing |
| `08/11` | `CVS-HUB-E1` | Chaos Hub (private control plane) | `CHTL` CAS SHA-256 ingestion and AG-UI telemetry event streaming |
| `09/11` | `CVS-CVR-E1` | `AutomatestHQ/chaos-vr` | Spatial duet head rig at `72/90/120 Hz` driven by 9-DOF trajectories |
| `10/11` | `CVS-WEB-E1` | Automatest Web (public storefront) | `#70` `192 kHz` AudioWorklet starvation guard routing web previews to pre-baked telemetry |
| `11/11` | `CVS-DOC-E1` | `AutomatestHQ/docs` | `ADR-CVS-DOC-011` canonical guide + dual-theme Caliber v2.1 SVGs (`+0 B` `tokens.css`) |

## 5. Wave CVS Contract Example

```json
{
  "wave": "CVS",
  "adr": "ADR-CVS-DOC-011",
  "upstreamAudit": {
    "repo": "jamesondh/chimera-vocal-synth",
    "commit": "15fe6d2d8013102733edef6a024a8bc6692c53df",
    "copiedLines": 0,
    "rawFdtdVoiceCloneAccepted": false,
    "compareTsp": { "fdtd": 0.51, "realSpeaker": 0.243 },
    "compareCsdMcdDb": 9.24,
    "spdxFirewall": { "blockedCrate": "vst3-sys", "blockedLicense": "GPL-3.0", "nihPlugDefaultFeatures": false }
  },
  "telemetry": {
    "magic": "CHTL",
    "headerBytesLe": 48,
    "nArtic": 17,
    "audioWorklet192kGuard": true,
    "pharyngealApertureFloor": true
  },
  "articulatoryPrior": {
    "dofs": 9,
    "dampingRatioZeta": 1.0,
    "vramMiB": 0,
    "bilabialLookaheadMs": 80,
    "roundingLookaheadMs": 120,
    "arabic": {
      "pharyngealF1ShiftHz": 175,
      "emphaticF2TargetHz": 1100,
      "emphaticCurlLockPx": -4.3,
      "epenthesisRule": "CCC->CCeC",
      "shaddaHoldFactor": 1.8,
      "shaddaMaxDriftPx": 1.4
    }
  },
  "digitalTwin": {
    "model": "MohabArticulatorNet v5.1",
    "gates": "16/16",
    "peakVramMiB": 1635,
    "budgetVramMiB": 4740,
    "jndMaxNasalLeakage": 0.35,
    "rig3dVerts": 10944,
    "rig2dVisemes": 25,
    "maxApprovals": 1
  }
}
```

## Related

- [Egyptian Voice Refinement & Dialect Studio](/chaos/agents/egyptian-voice-refinement-and-dialect-studio)
- [Full-Duplex Voice, Visual ASR & Disentangled TTS](/chaos/agents/full-duplex-voice-visual-asr-and-disentangled-tts)
- [OmniVoice Persona & SmartFit Dubbing](/chaos/agents/omnivoice-persona-and-smartfit-dubbing)
- [Code-First 3D Studio & Digital Twin](/chaos/agents/bloodshot-codefirst-studio-and-3d-twin)
- [Chaos VR Architecture](/chaos/vr/architecture)
