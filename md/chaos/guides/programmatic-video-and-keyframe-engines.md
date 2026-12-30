# Programmatic video and keyframe engine decision matrix

Clean-room comparison of Remotion 4.0.550 hold, Motion Canvas, fframes, and frame-locked Three.js against Revideo and Theatre.js, plus wrapper-vs-binary SPDX and copyleft leak guards.

Canonical HTML: https://docs.automatest.org/chaos/guides/programmatic-video-and-keyframe-engines
Hub Index: https://docs.automatest.org/llms.txt

# Programmatic video and keyframe engine decision matrix

Chaos Cut routes each shot to the lightest permissive rendering engine without locking the studio into copyleft binaries, default-ON telemetry, or stalled upstream runtimes (`RVT-DOC-E1`).

## Engine decision matrix

| Engine / Tool | License Posture | Studio Role | Key Risk / Firewall |
| :--- | :--- | :--- | :--- |
| **`Remotion 4.0.550`** (`< 5.0.0` hold) | Remotion license (`HOLD_REMOTION_5_LICENSE_REVIEW` before `5.0`) | React composition and stationary `<bdi>` mixed Arabic-English captions | Block major `5.0` upgrades until license review completes |
| **`Motion Canvas` (`mc-launch`)** | `MIT` | Zero-royalty `60 fps` animated plates and explainers | Preferred over stalled `midrender/revideo` |
| **`fframes 1.4.4`** | `Apache-2.0` / `MIT` | Deterministic frame-accurate vector timelines | No PostHog phone-home or unauthenticated serve binding |
| **Frame-locked `Three.js` + `keyframe_evaluator.mjs`** | `MIT` (`0` extra deps) | `UnitBezier`, stepped `hold`, and shortest-arc `QuaternionSlerpTrack` curves | `O(1)` worker sharding with zero `@theatre/studio` dependency |
| **`midrender/revideo`** (`v0.11.0`, stalled) | `MIT` wrapper + **`GPL-3.0-or-later`** binary trap | **Not adopted** | `@ffmpeg-installer/*` ships GPL-3.0 static binaries; default-ON `@revideo/telemetry` sends UUIDs to PostHog; `serve` binds `0.0.0.0`/`::` |
| **`theatre-js/theatre`** (`0.7.x`, frozen) | Split (`@theatre/core` `Apache-2.0` vs `@theatre/studio` **`AGPL-3.0-only`**) | **Not adopted** | `theatric@0.7.2` pulls `AGPL-3.0-only` `@theatre/studio` transitively; `@theatre/sync-server` lacks a license file |

## Wrapper-vs-binary SPDX and copyleft leak guards

A package manifest declaring `MIT`, `Apache-2.0`, or `LGPL-2.1` does not guarantee its transitive runtime artifacts are permissive. Enforce two complementary checks:

1. **Static dependency audit (`CE-SC12`):** Inspect optional platform binary packages (for example `@ffmpeg-installer/linux-x64` built with `--enable-gpl --enable-version3`) and runtime `dependencies` (for example `theatric -> @theatre/studio`) rather than trusting only the root wrapper license.
2. **Production bundle probe (`failOnCopyleftStudioLeak`):** Run SHAFT OculiX E2E assertions against staging and production builds to fail closed whenever copyleft studio globals (such as `__TheatreJS_StudioBundle`) leak into shipped bundles.

## Do-not-adopt rules

- Never adopt `midrender/revideo` (`@ffmpeg-installer/*` GPL-3.0 binaries, default-ON PostHog telemetry, 3-pass generator rewind `#307`, `--single-process` detach crashes `#343`).
- Never bundle `@theatre/studio`, `@theatre/app`, `theatric`, or `@theatre/browser-bundles` in permissive client builds.
- Always pin fonts, media, and shaders locally with SHA-256 digests instead of fetching live CDN assets during headless renders.

## Verify locally

```bash
# Scan portal brand manifests and SVG partition invariants
node scripts/verify_brand_manifest.mjs
```

## Related

- [OculiX WebGL 3D QC and shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Commercial-safe vector and ML pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Frame-exact OTIO and CTC alignment](/chaos/guides/frame-exact-otio-and-ctc-alignment)
- [Core Web Vitals and hybrid E2E](/chaos/guides/core-web-vitals-and-hybrid-e2e)
