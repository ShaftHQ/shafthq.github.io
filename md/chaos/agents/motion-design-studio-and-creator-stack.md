# Motion Design Studio & YouTube Creator Stack Governance

Clean-room 21-repository governance, license/security firewalls, ThreeDLease, and ADR-008 YouTubeStudioDraftLease across ChaosEngine, SHAFT, ChaosControl, and ChaosCut.

Canonical HTML: https://docs.automatest.org/chaos/agents/motion-design-studio-and-creator-stack
Hub Index: https://docs.automatest.org/llms.txt

# Motion Design Studio & YouTube Creator Stack Governance

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/motion-studio-cleanroom-architecture.svg"
    alt="Caliber v2.0 Clean-Room Motion Design Studio & YouTube Creator Stack Architecture"
    width="840"
    height="310"
    style={{width: '100%', maxWidth: '840px', height: 'auto', display: 'block'}}
  />
</figure>

## Four-Lane Clean-Room Disposition Model

1. **Clean-Room Stdlib Primitives (`+0` Runtime Dependencies, `+0 B` L1 Budget):**
   - `ChaosEngine` (`addons/design-skills/scripts/motion_studio_stack_governor.py`) audits package manifests, Three.js `r188` / React Three Fiber `#3750` disposal hygiene, SVGO zero-CLS Caliber v2.0 palettes, Lottie CWE-95 expression quarantine, and draft-only creator plans while preserving `always-loaded-budget.json == 7,086 B`.
   - `ChaosCut` (`shared/scripts/motion_primitives_and_peak_gate.py`) implements analytical velocity-continuous damped springs, arc-length closed-polygon morph alignment, and 16-bit PCM WAV peak extraction (`-14.0 LUFS` / `-1.0 dBTP`) with full local GPU and Cloud-VM CPU parity.
2. **Deterministic Visual & WebGL Frame QA (`AutomatestHQ/shaft`):**
   - `MotionStudioVisualQaValidator` in `shaft-mcp` validates positive numeric `viewBox` zero-CLS attributes, `prefers-color-scheme` dual-theme blocks, `0%` legacy `#005596`, expression-free Lottie payloads, WebGL p95 frame-time/context caps, and audio-video sync drift (`+0` Maven dependencies).
3. **Hard License & Copyleft Firewalls:**
   - Rejects `remotion-dev/skills` (`NOASSERTION` `#31`), `tldraw` (non-commercial SDK), `greensock/GSAP` (Webflow Standard License), and `bbc/audiowaveform` (`GPL-3.0-only`), while confining `FFmpeg` (`shell=False` subprocess), `lovell/sharp` (build-time CLI boundary), and `Vanilagy/mediabunny` (unmodified `MPL-2.0` package boundary).
4. **ADR-008 Draft-Only Creator Lease (`AutomatestHQ/chaos-control`):**
   - `YouTubeStudioDraftLease` enforces `MAX_APPROVALS = 1`, `visibility_ceiling == "private_draft"`, remote CDN/telemetry blocking (`excalidraw`, `tldraw`, `raw.githack.com`), and `O_NOFOLLOW` regular-file media confinement.

## Audited 21-Repository Disposition Matrix

| # | Upstream Repository | Verified Pin / SHA | License | Disposition | Primary Consumer |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `01` | `remotion-dev/remotion` | `4.0.550` locked hold (`< 5.0.0`; audited `v4.0.551 @ 987c54d`) | Remotion License (`<=3` free / `>=4` seat fee; `HOLD_REMOTION_5_LICENSE_REVIEW`) | `PIN_WITH_SEAT_GATE` | `chaos-cut` renderer only |
| `02` | `remotion-dev/skills` | `main @ 2d81424` | `NOASSERTION` (`#31`) | `FIREWALL_NOASSERTION_LICENSE` | `chaos-engine` rule check (`0` bytes copied) |
| `03` | `excalidraw/excalidraw` + `cli` | `v0.18.1 @ c2afe49` / `1.4.0 @ a17ec1f` | `MIT` | `ADOPT_CLEANROOM_SCHEMA` | `chaos-engine`, `chaos-control` offline JSON |
| `04` | `tldraw/tldraw` | `v5.7.0` | Non-Commercial SDK | `FIREWALL_PROPRIETARY_SDK` | Banned family-wide (`@tldraw/*`) |
| `05` | `fontsource/fontsource` | `v5.3.0 @ 6f24eef` | `MIT` + `OFL-1.1` | `PIN_SELF_HOSTED_WOFF2` | `chaos-cut`, `shafthq.github.io` |
| `06` | `phosphor-icons/core` | `v2.1.1 @ 0c99124` | `MIT` | `PIN_PERMISSIVE_ASSETS` | `chaos-cut`, `shafthq.github.io` |
| `07` | `svg/svgo` | `v4.1.0 @ 5765cbe` | `MIT` | `ADOPT_GUARDED_SVGO_CONFIG` | `chaos-engine`, `shaft` SVG QA |
| `08` | `lovell/sharp` | `v0.35.6 @ 7fc8ce0` | `Apache-2.0` + `LGPL-3.0+` | `ISOLATE_BUILD_TIME_CLI_ONLY` | Build-time CLI (`limitInputPixels`) |
| `09` | `greensock/GSAP` | `3.15` | Webflow Standard License | `FIREWALL_PROPRIETARY_LICENSE` | Banned family-wide (`gsap`) |
| `10` | `motiondivision/motion` | `15.0.2` | `MIT` | `ADOPT_CLEANROOM_MATH` | `chaos-cut` damped spring retargeting |
| `11` | `veltman/flubber` | `main @ 9431ecb` | `MIT` | `ADOPT_CLEANROOM_MATH` | `chaos-cut` closed-ring morph resampler |
| `12` | `airbnb/lottie-web` | `v5.13.0` | `MIT` (expression `eval` `#2927`, `#3196`) | `QUARANTINE_EXPRESSIONS_DISABLED` | Reject `"x":` expressions / `new Function` |
| `13` | `mrdoob/three.js` | `r188` | `MIT` | `PIN_UNDER_THREEDLEASE` | `ThreeDLease` + pre-`r188` API block |
| `14` | `pmndrs/drei` | `v10.7.9` | `MIT` | `PIN_OFFLINE_HELPERS_ONLY` | Block remote HDRI/font/DRACO fetches |
| `15` | `pmndrs/react-three-fiber` | `v9.8.2` | `MIT` (`#3750` React 19) | `PIN_WITH_EXPLICIT_DISPOSAL_GATE` | `frameloop="demand"` + `.dispose()` |
| `16` | `cloudai-x/threejs-skills` | `main @ 9dd1234` | `MIT` | `ADOPT_CLEANROOM_PBR_CHECKLIST` | `addons/design-skills` (`+0 B` L1) |
| `17` | `katspaugh/wavesurfer.js` | `8.1.6` | `BSD-3-Clause` | `PIN_UI_PREVIEW_ONLY` | Pre-computed JSON peak arrays only |
| `18` | `bbc/audiowaveform` | `master` | `GPL-3.0-only` | `FIREWALL_STRONG_COPYLEFT` | Replaced by stdlib 16-bit PCM WAV gate |
| `19` | `FFmpeg/FFmpeg` | `9.1` | `LGPL-2.1+` / optional `GPL-2.0+` | `SUBPROCESS_BOUNDARY_ONLY` | `shell=False`, `-protocol_whitelist file,pipe` |
| `20` | `Vanilagy/mediabunny` | `v1.66.8 @ b984163` | `MPL-2.0` | `UNMODIFIED_PACKAGE_BOUNDARY_ONLY` | Unmodified npm boundary only |
| `21` | `jakeschincariol/youtube-agent-skill` | `main @ a2feb2104981` | `MIT` | `ADOPT_CLEANROOM_DRAFT_ONLY` | `YouTubeStudioDraftLease` (`MAX_APPROVALS = 1`) |

## Policy invariants snapshot

```json
{
  "l1_budget_bytes": 7086,
  "l1_budget_delta_bytes": 0,
  "svg_policy": {
    "removeViewBox": false,
    "preserve_prefers_color_scheme": true,
    "disallow_hex": ["#005596"]
  },
  "lottie_allow_expressions": false,
  "youtube_draft_lease": {
    "adr": "ADR-008",
    "max_approvals": 1,
    "visibility_ceiling": "private_draft",
    "o_nofollow_media": true
  },
  "audio_target": {
    "integrated_lufs": -14.0,
    "true_peak_dbtp": -1.0
  }
}
```

## Related

- [Model weights and three-axis SPDX compliance](/chaos/governance/model-weights-spdx)
- [Content studio clean-room architecture](/chaos/guides/content-studio-cleanroom-architecture)
- [Programmatic video and keyframe engines](/chaos/guides/programmatic-video-and-keyframe-engines)
- [Contrastive creative QC](/chaos/agents/contrastive-creative-qc)
