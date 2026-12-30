# Chaos VR Predictive Back, Zero-PII Crash Forensics & 4-Layer VR Test Pyramid

Clean-room Wave CVX engineering reference for immersive side-swipe back navigation, stereo-safe Caliber v2.1 floating exit toasts, 90Hz-safe Zero-PII ring diagnostics, and the 4-layer ISO 29119 VR test pyramid across Chaos, SHAFT, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/chaos-vr-navigation-diagnostics-and-test-pyramid
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR Predictive Back, Zero-PII Crash Forensics & 4-Layer VR Test Pyramid

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/chaos-vr-nav-diagnostics-pyramid-light.svg"
    alt="Wave CVX Chaos VR Predictive Back, Zero-PII Diagnostics, and 4-Layer VR Test Pyramid (Light theme)"
    width="840"
    height="320"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/chaos-vr-nav-diagnostics-pyramid-dark.svg"
    alt="Wave CVX Chaos VR Predictive Back, Zero-PII Diagnostics, and 4-Layer VR Test Pyramid (Dark theme)"
    width="840"
    height="320"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

> **Clean-Room Provenance:** Wave `CVX` (`0` copied lines, `+0` runtime dependencies). Permissive architectural references include Google Cardboard SDK `v1.36.0` (`Apache-2.0`), Khronos OpenXR `1.1.67` & `OpenXR-CTS 1.1.65.0` (`Apache-2.0`), Godot `4.8` & `godot-xr-tools v4.5.2` (`MIT`), Android XR Spatial UI & Predictive Back (`API 29-36`), and W3C WCAG `2.3.1`. Copyleft and proprietary surfaces (`Igalia/wolvic` `MPL-2.0`, `chiaki-ng` `AGPL-3.0`, `godot-platform-vr` `LGPL-3.0`, and cloud crash SDKs) are hard-firewalled.

## 1. Predictive & Immersive Side-Swipe Back Hierarchy

1. **Pop-by-One Stack Unwind:** `OnBackInvokedCallback` (`PRIORITY_OVERLAY` for transient dialogs/drawers; `PRIORITY_DEFAULT` for playback and worlds) paired with an immersive-sticky `<= 28dp` edge-gutter recognizer (`|dx| > 1.8 * |dy|`, `180 ms` monotonic dedup) pops active sheets, Remote Play, Cinema playback, or 3D VR worlds one step back while preserving non-skippable `ADR-007` `RestSanctuaryOverlay`.
2. **Dual-Mode Floating Exit Toast (`CaliberToastBanner`):** On the root Main Menu, the first side-swipe arms a `2,200 ms` exit window and displays `"Swipe back again to exit"` as an in-window Caliber v2.1 floating pill in 2D (or stereo-locked L/R HUD quads at `<= 1.5 deg` disparity in VR headsets, avoiding OS `Toast` stereo septum rivalry). A second side-swipe within `2,200 ms` exits cleanly.

## 2. 90Hz-Safe Zero-PII Ring Logger & `ApplicationExitInfo` Forensics

| Subsystem | Contract & Threshold |
| :--- | :--- |
| Hot-Path Producer | Lock-free `ArrayBlockingQueue.offer()` (`0` UI / `GLThread` disk I/O) |
| Storm Sampler | 16-hex SHA-256 top-5-frame fingerprint; logs powers of 10 (`1, 10, 100, 1000`) |
| Disk Ring & Crash Ledger | `3 x 256 KiB` (`0600`) rotated JSONL + `32 KiB` `crash-ledger.jsonl` (`fd.sync <= 150 ms`) |
| `ApplicationExitInfo` (API 30+) | Watermark reader folding `REASON_SIGNALED` (`SIGKILL = 9`) into OOM; `<= 128 B` `ProcessStateSummary`; `<= 64 KiB` trace cap |
| Shader Cache Self-Heal | `>= 2` cold-start crashes within `15 s` purges `cacheDir` + `codeCacheDir` |

## 3. Four-Layer ISO 29119 Automated VR Test Cycle

- **Layer 1 (Pure JVM & Python Unit Gate, `>= 92%` JaCoCo):** Back-nav 7-rung FSM, 90 Hz storm logger & compressed-IPv6 Zero-PII scrubber, Brown-Conrady `<= 6` distortion terms, Caliber v2.1 12-component x 8-state contracts.
- **Layer 2 (Headless EGL GLES 3.2 Stereo & Shader Gate):** `GL_FRAMEBUFFER_SRGB` parity, L/R eye symmetry, `NaN`/`Inf` sentinel check, `<= 1.5 deg` HUD toast disparity, boot shader pre-warm, and sliding `1.0 s` WCAG `2.3.1` (`<= 3.0 Hz`) flash oracle.
- **Layer 3 (`ChaosControl` VirtualDisplay & `SHAFT Engine` OculiX 4.0 E2E):** `100%` and `125%` OS font scale, live Light/Dark switch without `Activity.recreate()`, full side-swipe back stack + double-swipe exit toast, and ADB-free Diagnostics Sheet harvest.
- **Layer 4 (Hardware-in-the-Loop NFR & Safety Gate):** `<= 16.67 ms` (`60 Hz` mobile) / `<= 11.11 ms` (`90 Hz` paired PC-VR workstation) p99 frame time, `<= 4,740 MiB` workstation VRAM, `<= 82.0 dBA` mandatory audio sink clamp, and COPPA `0` microphone/camera permissions.

## Verification Contract

```json
{
  "wave": "CVX",
  "backDedupMs": 180,
  "doubleSwipeWindowMs": 2200,
  "ringBufferFiles": 3,
  "ringBufferFileKib": 256,
  "focalPlaneMeters": 1.75,
  "mobileFrameBudgetMs": 16.67,
  "pcvrFrameBudgetMs": 11.11
}
```

## Related

- [Chaos VR Real-Time Cinema Media Core](/chaos/agents/chaos-vr-realtime-cinema-media-core)
- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Caliber v2.1 Motion, 12-Component Kit & Chaos VR Marks](/chaos/guides/caliber-v2-1-motion-and-components)
