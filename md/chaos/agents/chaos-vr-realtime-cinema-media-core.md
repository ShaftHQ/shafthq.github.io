# Chaos VR Real-Time Cinema Media Core (Wave CMC)

Android Open-With media player registration, 64-bit zero-copy streaming, real-time 2D-to-Over-Under-3D DIBR frame-filling with SGSR/FSR super-resolution, Direct-to-Cinema launch, and dual-mode spatial surround DSP.

Canonical HTML: https://docs.automatest.org/chaos/agents/chaos-vr-realtime-cinema-media-core
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR Real-Time Cinema Media Core (`Wave CMC`)

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/chaos-vr-cinema-media-core-light.svg"
    alt="Chaos VR Real-Time Cinema Media Core Pipeline (Light)"
    width="840"
    height="320"
    loading="eager"
    style={{ aspectRatio: '840 / 320', width: '100%', height: 'auto' }}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/chaos-vr-cinema-media-core-dark.svg"
    alt="Chaos VR Real-Time Cinema Media Core Pipeline (Dark)"
    width="840"
    height="320"
    loading="eager"
    style={{ aspectRatio: '840 / 320', width: '100%', height: 'auto' }}
  />
</figure>

## Architectural Pillars

1. **System Media Player Registration & Zero-Copy Multi-GB Streaming (`< 50 ms` Classification):**
   - Registers `CinemaPlayerActivity` (`singleTask`, `android:appCategory="video"`) across three disjoint `ACTION_VIEW` `<intent-filter>` blocks (`video/*` + `video/x-matroska` + `application/x-matroska`, `application/octet-stream` with `android:host="*"` + API-31 `pathSuffix` + 7-dot `pathPattern` fallback, and host-free `http`/`https`).
   - Streams multi-gigabyte (`9 GB+`) Matroska/MP4 files via `androidx.media3:1.11.2` (`Apache-2.0`) 64-bit `ParcelFileDescriptor` (`FileDescriptorDataSource`) directly into hardware `MediaCodec` -> `SurfaceTexture` (`GL_TEXTURE_EXTERNAL_OES`) with zero cache copying.
   - Normalizes Matroska EBML `StereoMode` (`0x53B8`), MP4 Spatial Media v2 (`st3d`/`sv3d`), filename tokens, and single-frame half-correlation + hysteresis letterbox crop detection (`2.39:1` inside `16:9`).

2. **Real-Time 2D-to-Over-Under-3D Conversion, Disocclusion Frame-Filling & Seam-Safe VSR:**
   - Runs `Depth-Anything-V2-Small` (`Apache-2.0`, `w8a16` QNN/ONNX NPU or paired 6 GB GPU workstation TensorRT FP16 `<= 4,740 MiB` VRAM; `Base`/`Large`/`Giant` `CC-BY-NC-4.0` and `DepthFlow` `AGPL-3.0` hard-firewalled) asynchronously at native `24-30 Hz` film cadence while reprojecting VR head tracking at locked `60 Hz` / `90 Hz`.
   - Applies **Joint Bilateral Luma-Guided Depth Upsampling**, **Causal Scene-Cut EMA**, **2-Layer Foreground/Background Peeling + Multi-Scale Push-Pull Disocclusion Inpainting**, **Floating Stereo Window** border masking, and `W8` comfort clamps (`<= 1.5 deg` disparity, `<= 3.0 Hz` WCAG 2.3.1 flash clamp).
   - Upscales per eye via `v = 0.5` seam-clamped **`SGSR v1`** (`BSD-3-Clause`) on Android tiled GPUs, **`FSR 1.0 EASU + RCAS`** (`MIT`) for PCVR & Automatest IDE courses, and optional **`Anime4K v4.0.1`** (`MIT`) for `@OMG-OneMoreGame` cel/retro footage.

3. **Zero-Lobby Direct-to-Cinema Insertion & True + Simulated 7.1 Surround Sound:**
   - Launches straight into the dark curved IMAX auditorium (`< 400 ms`), yaw-recentering the full cinema screen along the viewer's seating direction while preserving horizon pitch/roll lock.
   - Decodes `>= 6ch` (`5.1`/`7.1` AAC-LC, AC-3, E-AC-3, Opus, FLAC, PCM) into a head-tracked 7.1 virtual cinema speaker bed convolved with `SADIE II v2-2 KU100` 48 kHz `.sofa` HRTFs (`Apache-2.0` + `libmysofa v1.3.5` `BSD-3-Clause`), and upmixes `1.0`/`2.0` tracks via an energy-steered active center dialogue lock, 90-degree quadrature `14 ms`/`22 ms` Haas surround beds, `80 Hz` Linkwitz-Riley LFE shelf, and `-1.0 dBTP` / `<= 82.0 dBA` safety limiting.

## Verification Contract

```json
{
  "wave": "CMC",
  "classifierBudgetMsMax": 50,
  "directCinemaLaunchMsMax": 400,
  "maxDisparityDeg": 1.5,
  "maxFlashHz": 3.0,
  "vramBudgetMibMax": 4740,
  "audioTruePeakDbtpMax": -1.0,
  "audioLevelDbaMax": 82.0
}
```

## Related

- [Chaos VR Predictive Back, Zero-PII Forensics & 4-Layer Test Pyramid](/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid)
- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks](/chaos/guides/caliber-v2-1-motion-and-components)
