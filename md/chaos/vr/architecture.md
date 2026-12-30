# Chaos VR Architecture Overview (ADR-001 to ADR-007)

Architecture Decision Records ADR-001 through ADR-007 covering 120 Hz GLES 3.2 ATW, CardoO VR Max 40 mm optics, SGSR 4K pre-warp, LiteRT Depth-Anything-V2, Media3 + LGPL FFmpeg, CC0 Voxel Bastion, and Kid Safety Guard.

Canonical HTML: https://docs.automatest.org/chaos/vr/architecture
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR architecture (`ADR-001`..`ADR-007`)

Chaos VR isolates latency-critical stereoscopic rendering from media decode, depth inference, and thermal management through seven Architecture Decision Records (`ADR-001`..`ADR-007`).

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/chaos-vr-architecture-light.svg"
    alt="Chaos VR ADR-001 through ADR-007 Architecture Pipeline (Light theme)"
    width={840}
    height={320}
    loading="eager"
    style={{width: '100%', height: 'auto', aspectRatio: '840 / 320'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/chaos-vr-architecture-dark.svg"
    alt="Chaos VR ADR-001 through ADR-007 Architecture Pipeline (Dark theme)"
    width={840}
    height={320}
    loading="eager"
    style={{width: '100%', height: 'auto', aspectRatio: '840 / 320'}}
  />
</figure>

## Foundational ADRs (`ADR-001`..`ADR-007`)

| ADR | Architectural Scope | Key Invariants |
| :---: | :--- | :--- |
| `ADR-001` | **Dual-Context GLES 3.2 and 120 Hz ATW Compositor** | Dedicated `HIGH`-priority Asynchronous TimeWarp thread + `MEDIUM`-priority producer synchronized via `EGLSyncKHR` fences |
| `ADR-002` | **CardoO VR Max 40 mm Optics, Kid IPD and 200 Hz IMU** | `64x64` Brown-Conrady pre-warp mesh with lateral RGB chromatic aberration correction, `50-70 mm` kid-safe IPD calibration, and `200 Hz` `TYPE_GAME_ROTATION_VECTOR` with `8-14 ms` gyro lead prediction |
| `ADR-003` | **Qualcomm SGSR v1/v2 4K Pre-Warp and Thermal Governor** | Pre-warp 4K upscaling, optical-flow frame fill with scene-cut guard, and ADPF 4-tier thermal governor (`<39`, `39-41`, `41-43`, `>=43 C`) |
| `ADR-004` | **LiteRT / QNN Live 2D-to-3D and Workstation Companion Baker** | `Depth-Anything-V2-Small` (`Apache-2.0`, `W8A16`) on QNN HTP with GPU FP16 fallback, `<= 1.5 deg` parallax clamp (`1.0 deg` default), plus offline `.cvr3d` depth sidecars from the Workstation Companion Baker |
| `ADR-005` | **Media3, Dynamic LGPL FFmpeg, Resonance HRTF and Widevine** | Zero-copy `androidx.media3` playback, dynamically linked LGPL-2.1+ FFmpeg (`--disable-gpl`), Resonance 5.1/7.1 head-tracked HRTF, and fail-closed Widevine `EGL_EXT_protected_content` separation (Tier A unprotected vs Tier B protected) |
| `ADR-006` | **CC0 Voxel Bastion and 9 Offline CAS 60 fps VR Worlds** | Clean-room 1-button Survival Night world plus 9 offline content-addressed (`<= 150 MB` total) `60 fps` worlds with zero third-party game IP |
| `ADR-007` | **Kid Safety Guard and Chaos Control mTLS Dad Co-Pilot** | `5.0 s` visor touch-shield, non-skippable 20-20-20 Voxel Emerald rest sanctuary, `82 dBA` ITU-R BS.1770 limiter, and TLS 1.3 leaf-SPKI mTLS parent co-pilot |

## Caliber v2.1 and Voxel Emerald color contract

Chaos VR inherits Caliber Design System v2.1 (`caliber-v1`, Obsidian-First `#0F172A`) and extends it with Voxel Emerald while keeping `0% #005596` (Krypton Sapphire stays strictly reserved for SHAFT Engine and parent Automatest):

| Token | Hex | Role |
| :--- | :---: | :--- |
| Stealth Obsidian | `#0F172A` | Primary dark canvas, cinema theater, and 20-20-20 rest background |
| Elevated Surface | `#162033` | Elevated dark cards, bars, and modal sheets |
| Interactive Focus Stroke | `#64748B` | WCAG 2.2 SC 1.4.11 focus and control border (`3.75:1` on `#0F172A`) |
| Cyber Garnet | `#C4162A` | Safety abort and critical alert fills |
| Anodized Titanium | `#526378` | Light interactive strokes and decorative hairlines |
| Voxel Emerald (Primary) | `#3C8527` | Primary VR action fill with `#FFFFFF` text (`4.59:1` AA) |
| Voxel Emerald (Luminous) | `#4ADE32` | Active beacon and optical-infinity rest ring on `#0F172A` only |

## Machine-readable architecture contract

```json
{
  "product": "Chaos VR",
  "repository": "AutomatestHQ/chaos-vr",
  "license": "MIT",
  "designSystem": "caliber-v2.1",
  "accentTokens": {
    "voxelEmeraldPrimary": "#3C8527",
    "voxelEmeraldLuminous": "#4ADE32",
    "forbiddenBrandHex": "#005596"
  },
  "compositor": {
    "api": "GLES 3.2",
    "atwHz": 120,
    "imuHz": 200,
    "ipdRangeMm": [50, 70],
    "maxParallaxDeg": 1.5,
    "maxFlashHz": 3.0
  },
  "safety": {
    "audioCapDba": 82,
    "visorTouchShieldSec": 5.0,
    "restIntervalMin": 20,
    "restDurationSec": 20,
    "cameraMicPermissions": 0
  }
}
```

## Related

- [Chaos VR Overview](/chaos/vr/)
- [Chaos VR Quick Start and Signing](/chaos/vr/quickstart)
- [Chaos VR COPPA Kid Safety and Dad Co-Pilot](/chaos/vr/kid-safety-and-copilot)
- [Chaos VR Real-Time Cinema Media Core (Wave CMC)](/chaos/agents/chaos-vr-realtime-cinema-media-core)
- [Caliber v2.1 Motion, 12-Component Kit and Chaos VR Marks](/chaos/guides/caliber-v2-1-motion-and-components)
