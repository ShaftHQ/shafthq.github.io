# Chaos VR — Dual-Eye CardoO VR Max Player & Survival VR Engine

MIT-licensed, kid-safe Android and iOS VR cinema and clean-room voxel survival engine built with Caliber Design System v2.1 and Voxel Emerald accents.

Canonical HTML: https://docs.automatest.org/chaos/vr
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR overview

Chaos VR ([`AutomatestHQ/chaos-vr`](https://github.com/AutomatestHQ/chaos-vr)) is an MIT-licensed Android (`API 29-35`, arm64-v8a) and iOS (`xtool` SwiftPM) VR cinema and clean-room voxel engine maintained by [Automatest](https://www.automatest.org/). It pairs with [Chaos Control](https://github.com/AutomatestHQ/chaos-control) over TLS 1.3 dual-pin leaf-SPKI mTLS for parent-controlled co-pilot sessions while keeping zero cameras, microphones, ads, or cloud telemetry.

> **Brand Palette:** Chaos VR extends Caliber Design System v2.1 (`#0F172A` Stealth Obsidian, `#C4162A` Cyber Garnet alerts) with Voxel Emerald (`#3C8527` primary fill, `#4ADE32` active optical-infinity rest beacon on dark surfaces).

## Core capabilities

| Pillar | Architecture | Safety & License Contract |
| :--- | :--- | :--- |
| **Dual-Context Compositor** | GLES 3.2 + 120 Hz Asynchronous TimeWarp (ATW), CardoO VR Max 40 mm Brown-Conrady pre-warp, 50–70 mm IPD | `200 Hz` `TYPE_GAME_ROTATION_VECTOR` + ADPF 4-tier thermal governor |
| **Live 2D-to-3D & Cinema** | `androidx.media3` zero-copy playback, `Depth-Anything-V2-Small` (`Apache-2.0`, `w8a16`), SGSR 4K pre-warp | `<= 1.5 deg` parallax, `<= 3.0 Hz` WCAG 2.3.1 flash clamp |
| **Kid-Safety Guard** | 5.0 s visor touch-shield, non-skippable 20-20-20 Voxel Emerald rest timer, ITU-R BS.1770 HRTF audio cap | `82 dBA` cap, COPPA zero-egress, zero hardware capture perms |
| **Remote Co-Pilot** | Chaos Control TLS 1.3 leaf-SPKI mTLS + `ChaosEnvelope v3` | Clean-room MIT/Apache-2.0/BSD-3/CC0/LGPL-2.1+ stack |

## Quickstart

Inspect your OS and missing prerequisites without modifying local state:

```bash
git clone https://github.com/AutomatestHQ/chaos-vr.git && cd chaos-vr && python3 scripts/install_and_sign.py --dry-run --json
```

## Related

- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Chaos VR Real-Time Cinema Media Core (Wave CMC)](/chaos/agents/chaos-vr-realtime-cinema-media-core)
- [Chaos VR Predictive Back, Zero-PII Crash Forensics & 4-Layer VR Test Pyramid](/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid)
- [Chaos documentation index](https://docs.automatest.org/chaos/llms.txt)
- [Chaos VR repository on GitHub](https://github.com/AutomatestHQ/chaos-vr)
- [Automatest Documentation Portal `llms.txt` index](https://docs.automatest.org/llms.txt)
