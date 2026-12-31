# Chaos VR Dual-Eye CardoO VR Max Player and Survival VR Engine

MIT-licensed, kid-safe Android and iOS VR cinema and clean-room voxel survival engine built with Caliber Design System v2.1 and Voxel Emerald accents.

Canonical HTML: https://docs.automatest.org/chaos/vr
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/brand/chaosvr-lockup-light.svg"
    alt="Chaos VR Voxel Emerald Lockup (Light theme)"
    width={858}
    height={240}
    loading="eager"
    style={{width: '100%', maxWidth: '429px', height: 'auto', aspectRatio: '858 / 240'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/brand/chaosvr-lockup-dark.svg"
    alt="Chaos VR Voxel Emerald Lockup (Dark theme)"
    width={858}
    height={240}
    loading="eager"
    style={{width: '100%', maxWidth: '429px', height: 'auto', aspectRatio: '858 / 240'}}
  />
</figure>

**Chaos VR** ([`AutomatestHQ/chaos-vr`](https://github.com/AutomatestHQ/chaos-vr)) is an MIT-licensed Android (`API 29-35`, `arm64-v8a`) and iOS 17+ (`xtool` SwiftPM `.ipa`, zero `Xcode.xip`) VR cinema and clean-room voxel engine maintained by [Automatest](https://www.automatest.org/). It pairs with **Chaos Control** ([`AutomatestHQ/chaos-control`](https://github.com/AutomatestHQ/chaos-control)) over TLS 1.3 dual-pin leaf-SPKI mTLS for parent-controlled co-pilot sessions while enforcing zero cameras, zero microphones, zero ads, and zero cloud telemetry.

> **Brand Palette:** Chaos VR extends Caliber Design System v2.1 (`#0F172A` Stealth Obsidian, `#162033` Elevated Surface, `#64748B` WCAG 2.2 SC 1.4.11 focus border, `#C4162A` Cyber Garnet alerts) with Voxel Emerald (`#3C8527` primary fill with `#FFFFFF` text at `4.59:1` AA; `#4ADE32` active optical-infinity rest beacon on `#0F172A`; `0% #005596`).

## Diataxis documentation map

| Guide | Diataxis Type | Focus |
| :--- | :--- | :--- |
| [Quick Start and Signing](/chaos/vr/quickstart) | Tutorial / How-to | Interactive `scripts/install_and_sign.py`, Workstation Companion Baker, Android APK, and zero-Xcode iOS `.ipa` via `xtool` |
| [Architecture (`ADR-001`..`ADR-007`)](/chaos/vr/architecture) | Explanation / Reference | Dual-Context GLES 3.2 `120 Hz` ATW, CardoO `40 mm` optics, SGSR 4K, LiteRT depth, Media3 + LGPL FFmpeg, and 9 CAS worlds |
| [COPPA Kid Safety and Dad Co-Pilot](/chaos/vr/kid-safety-and-copilot) | Reference / Security | `82 dBA` HRTF cap, zero-mic/camera COPPA boundary, `5.0 s` visor touch-shield, 20-20-20 rest sanctuary, and Chaos Control mTLS |

## Core capabilities

| Pillar | Architecture | Safety and License Contract |
| :--- | :--- | :--- |
| **Dual-Context Compositor** | GLES 3.2 + `120 Hz` Asynchronous TimeWarp (ATW), CardoO VR Max `40 mm` Brown-Conrady pre-warp, `50-70 mm` IPD | `200 Hz` `TYPE_GAME_ROTATION_VECTOR` + ADPF 4-tier thermal governor |
| **Live 2D-to-3D and Cinema** | `androidx.media3` zero-copy playback, `Depth-Anything-V2-Small` (`Apache-2.0`, `W8A16`), SGSR 4K pre-warp, Workstation Companion Baker | `<= 1.5 deg` parallax, `<= 3.0 Hz` WCAG 2.3.1 flash clamp |
| **Kid-Safety Guard** | `5.0 s` visor touch-shield, non-skippable 20-20-20 Voxel Emerald rest timer, ITU-R BS.1770 HRTF audio cap | `82 dBA` cap, COPPA zero-egress, zero hardware capture permissions |
| **Remote Co-Pilot** | Chaos Control TLS 1.3 leaf-SPKI mTLS + `ChaosEnvelope v3` | Clean-room MIT / Apache-2.0 / BSD-3 / CC0 / dynamic LGPL-2.1+ stack |

## One-line preflight

Inspect your host OS and missing prerequisites without modifying local files:

```bash
git clone https://github.com/AutomatestHQ/chaos-vr.git && cd chaos-vr && python3 scripts/install_and_sign.py --dry-run --json
```

## Related

- [Chaos VR Quick Start and Signing](/chaos/vr/quickstart)
- [Chaos VR Architecture (`ADR-001`..`ADR-007`)](/chaos/vr/architecture)
- [Chaos VR COPPA Kid Safety and Dad Co-Pilot](/chaos/vr/kid-safety-and-copilot)
- [Chaos VR 15-Modality Glasses Engine and Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Chaos VR Real-Time Cinema Media Core (Wave CMC)](/chaos/agents/chaos-vr-realtime-cinema-media-core)
- [Chaos VR Predictive Back, Zero-PII Crash Forensics and 4-Layer VR Test Pyramid](/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid)
- [Chaos Cut Studio Overview](/chaos/studio/chaos-cut-overview)
- [Open-UI Interaction Oracles](/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles)
- [Chaos Engine overview and 15-repo ecosystem map](/chaos/)
