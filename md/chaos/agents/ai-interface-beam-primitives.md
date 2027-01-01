# AI Interface Beam Primitives & SPDX Firewall

Caliber v1 guide to clean-room AI interface beam primitives, SPDX registry gating, 120 Hz ATW-safe VR gaze beams, and zero-growth tokens.css guarantees.

Canonical HTML: https://docs.automatest.org/chaos/agents/ai-interface-beam-primitives
Hub Index: https://docs.automatest.org/llms.txt

# AI Interface Beam Primitives & SPDX Firewall

Wave `AIB` defines clean-room AI interface latency and voice-activity primitives (`BorderBeam`, `VoiceRing`, `DistortionWaves`, `GooeyMelt`, and `LiquidMetal`) governed by an on-premise `registry.json` SPDX license firewall, `prefers-reduced-motion` static fallbacks, and `+0 B` `src/css/tokens.css` growth.

:::info Status
The Wave `AIB` interface beam presets, One More Game Formula v9.3 `ar-EG`/EN Goertzel voice ring, Chaos Hub `registry.json` SPDX WORM gate, and Chaos VR `120 Hz` ATW-safe gaze beams documented on this page are tracked in upstream epics [`AutomatestHQ/chaos-engine#1534`](https://github.com/AutomatestHQ/chaos-engine/issues/1534), [`AutomatestHQ/chaos-cut#189`](https://github.com/AutomatestHQ/chaos-cut/issues/189), [`AutomatestHQ/chaos-control#448`](https://github.com/AutomatestHQ/chaos-control/issues/448), [`AutomatestHQ/shaft#8912`](https://github.com/AutomatestHQ/shaft/issues/8912), [`AutomatestHQ/chaos-terminal#393`](https://github.com/AutomatestHQ/chaos-terminal/issues/393), and [`AutomatestHQ/chaos-vr#163`](https://github.com/AutomatestHQ/chaos-vr/issues/163).
:::

## Architecture Overview

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/aib-primitives-light.svg"
    alt="Wave AIB AI Interface Beam Primitives, SPDX Firewall, and 120 Hz VR Gaze Beam Architecture (Light)"
    width="960"
    height="520"
    style={{aspectRatio: '960 / 520', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/aib-primitives-dark.svg"
    alt="Wave AIB AI Interface Beam Primitives, SPDX Firewall, and 120 Hz VR Gaze Beam Architecture (Dark)"
    width="960"
    height="520"
    style={{aspectRatio: '960 / 520', width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <figcaption>Figure 1: Wave AIB OMG Formula v9.3 beam HUD, Chaos Hub registry.json SPDX WORM gate, and Chaos VR 120 Hz ATW-safe gaze beam envelope (CLS = 0.000).</figcaption>
</figure>

## 1. Cross-Surface Primitive Contracts

| Surface | Primitive Suite | Hard Constraints |
| :--- | :--- | :--- |
| **One More Game HUD** | `LiquidMetal`, `DistortionWaves`, `GooeyMelt`, `ar-EG`/EN Goertzel `VoiceRing` | Formula v9.3 (`show_series_subtitle=False`), `<bdi dir="ltr">` bidi isolation, `0` frozen stills |
| **Chaos Hub Registry** | `registry.json` SPDX admission gate + SHA-256 WORM receipt | Allows `MIT` and `Apache-2.0` clean-room modules; blocks proprietary model bundles, `Bencho-Pro`, `Libraries.dev-Model-1.8`, `Commons-Clause`, and `CC-BY-NC-*` |
| **Chaos VR Spatial** | `120 Hz` ATW-safe `BorderBeam` gaze indicator | `<= 0.8 deg` angular clamp (`0 deg` when `reduced_motion=True`), `<= 4,740 MiB` workstation VRAM cap, Voxel Emerald `#3C8527`/`#4ADE32` |
| **Docs & Web Portals** | Dual-theme CSS-swapped `caliber-v1` SVGs (`960x520`) | `+0 B` `src/css/tokens.css`, WCAG 2.2 AA contrast, `@media (prefers-reduced-motion: reduce)` instant freeze |

## 2. Clean-Room Attribution & SPDX Firewall

- **Concepts Only**: Inspiration credits remain strictly non-code provenance metadata. Zero proprietary shaders, binary effect packs, or restricted third-party bundles are vendored into any Automatest repository.
- **Fail-Closed Admission**: Every new beam preset or shader module must declare an allowed SPDX identifier (`MIT` or `Apache-2.0`) and emit a SHA-256 WORM receipt prior to publication in `registry.json`.

## AI Interface Beam Contract Example

```json
{
  "wave": "AIB",
  "primitives": ["BorderBeam", "VoiceRing", "DistortionWaves", "GooeyMelt", "LiquidMetal"],
  "registrySpdxGate": {
    "allow": ["MIT", "Apache-2.0"],
    "deny": ["Libraries.dev-Model-1.8", "Bencho-Pro", "Commons-Clause", "CC-BY-NC-*"],
    "receiptDigest": "sha256-worm"
  },
  "vrSafety": {
    "refreshHz": 120,
    "atwSafe": true,
    "maxAngularClampDeg": 0.8,
    "reducedMotionDeg": 0.0,
    "maxVramMiB": 4740
  },
  "tokensCssDeltaBytes": 0
}
```

## Related

- [Caliber v2.1 Motion & Components](/chaos/guides/caliber-v2-1-motion-and-components)
- [Disney 12 Motion Principles & UI Physics](/chaos/agents/disney-12-motion-principles-and-ui-physics)
- [Motion Director Choreography & Accessibility Gates](/chaos/agents/motion-director-choreography-and-a11y-gates)
- [Model Weights SPDX Governance](/chaos/governance/model-weights-spdx)
