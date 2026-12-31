# ChaosCut studio architecture and brand overlays

Brand-neutral architecture guide for AutomatestHQ/chaos-cut covering ffmpeg, Remotion, Motion Canvas, fframes, 4.8 GB VRAM stage gates, 17-point qa_gate.sh, and CHAOSCUT_BRAND_OVERLAY_PATH.

Canonical HTML: https://docs.automatest.org/chaos/studio/chaos-cut-overview
Hub Index: https://docs.automatest.org/llms.txt

# Chaos Cut studio architecture and brand overlays

**Chaos Cut** (`AutomatestHQ/chaos-cut`, Apache-2.0) is the public video, motion graphics, and narration engine in the Automatest open-source engineering suite alongside **Chaos Engine**, **SHAFT Engine**, **Chaos Control**, and **Chaos Terminal**. It ships 100% brand-neutral out of the box with an `Example Studio` template and keeps private channel kits completely outside the core repository.

<figure className="caliber-lockup-frame">
  <img
    src="/img/brand/chaos-cut-lockup-light.svg"
    alt="Chaos Cut Caliber v2.0 lockup (light theme)"
    width={877}
    height={240}
    decoding="async"
    className="caliber-only-light"
    style={{height: '56px', width: 'auto', aspectRatio: '876.8 / 240'}}
  />
  <img
    src="/img/brand/chaos-cut-lockup-dark.svg"
    alt="Chaos Cut Caliber v2.0 lockup (dark theme)"
    width={877}
    height={240}
    decoding="async"
    className="caliber-only-dark"
    style={{height: '56px', width: 'auto', aspectRatio: '876.8 / 240'}}
  />
</figure>

## Compositing and AI stage architecture

Chaos Cut separates deterministic rendering from GPU-accelerated media stages so a single 6 GB VRAM workstation can produce vertical Shorts (`1080x1920`) and horizontal course videos (`1920x1080`) without out-of-memory crashes:

| Layer | Toolchain | Responsibility |
| :--- | :--- | :--- |
| Timeline and mastering | `ffmpeg` + `loudnorm` | Conform cuts, EBU R128 loudness leveling (`-14.0 LUFS`, `-1.5 dBTP`), audio ducking, and final H.264/AAC encoding |
| Programmatic motion | `Remotion`, `Motion Canvas`, `fframes` | Frame-accurate captions, title openers, kinetic cards, and Rust-backed animation rendering |
| Local AI stages | Permissive `MIT` / `Apache-2.0` / `BSD-3-Clause` models | ASR timestamps, matting, speech denoise, and voice synthesis executed one model at a time under a `<= 4.8 GB` VRAM stage ceiling |
| Quality gate | 17-point `qa_gate.sh` | Verifies audio loudness, true peak, frame rate, resolution, safe-zone caption margins, silence bounds, and provenance manifests before handoff |

## Custom brand overlays (`CHAOSCUT_BRAND_OVERLAY_PATH`)

Keep channel palettes, fonts, intro cards, and voice profiles out of the public `AutomatestHQ/chaos-cut` repository by pointing `CHAOSCUT_BRAND_OVERLAY_PATH` at your own overlay directory. Without an overlay path set, Chaos Cut runs against its built-in `Example Studio` pack.

```bash
# Clone the public AutomatestHQ/chaos-cut repository
git clone https://github.com/AutomatestHQ/chaos-cut.git
cd chaos-cut

# Point ChaosCut at a custom brand overlay outside the public repo
export CHAOSCUT_BRAND_OVERLAY_PATH="./overlays/example-studio"

# Validate overlay manifest, fonts, and commercial SPDX compliance
python3 shared/scripts/video_producer_ctl.py validate-config
python3 shared/scripts/validate_licences.py .

# Run the 17-point pre-delivery quality gate on a rendered cut
bash scripts/qa_gate.sh --input out/episode-v1.mp4 --manifest out/brand-kit.json
```

:::info
Every overlay directory stays self-contained: `brand-kit.json`, typography declarations, color tokens, and license manifests live inside the overlay path, while the public Chaos Cut engine contains zero private assets, private repository references, or personal cloud storage links.
:::

## Zero-CLS dual-theme lockup and portal integration

Portal pages display Chaos Cut using the verified Caliber v2.0 vector assets registered in `static/img/brand/brand-manifest.json` (`chaos-cut-lockup-light.svg`, `chaos-cut-lockup-dark.svg`, and `chaoscut-symbol-primary.svg`). Pure-CSS theme visibility paired with explicit `width`, `height`, and `aspect-ratio` attributes prevents hydration layout shift (`CLS = 0.000`) across light and dark themes.

## Related

- [Chaos Cut operator guide](/chaos/guides/chaoscut)
- [Commercial-safe SPDX and dataset gates](/chaos/guides/chaoscut#commercial-safe-spdx-and-dataset-gates)
- [Chaos VR overview](/chaos/vr/)
- [Open-UI Interaction Oracles](/chaos/agents/open-ui-interaction-contracts-and-anchor-oracles)
- [Unified 60-second ecosystem onboarding](/chaos/walkthroughs/ecosystem-60s-onboarding)
- [Install quickstart](/chaos/install/quickstart)
