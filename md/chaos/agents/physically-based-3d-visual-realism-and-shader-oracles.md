# Physically Based 3D Visual Realism & Shader Oracles

Four-layer physically based 3D realism pipeline, 12 verified shader primitives, Filament FP16 GGX firefly clamping, Godot Mobile GI fallback, and AgX vs ACES tone mapping.

Canonical HTML: https://docs.automatest.org/chaos/agents/physically-based-3d-visual-realism-and-shader-oracles
Hub Index: https://docs.automatest.org/llms.txt

# Physically Based 3D Visual Realism & Shader Oracles

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/pbr-3d-visual-realism-light.svg"
    alt="Physically Based 3D Visual Realism Pipeline (Light theme)"
    width="960"
    height="420"
    loading="eager"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/pbr-3d-visual-realism-dark.svg"
    alt="Physically Based 3D Visual Realism Pipeline (Dark theme)"
    width="960"
    height="420"
    loading="eager"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
</figure>

> **Provenance:** Derived clean-room (`0` copied lines, `+0` third-party runtime dependencies) from the verified 12-primitive real-time look-dev reference set across `Auburn/FastNoiseLite` (`v1.1.1`, `MIT`), `google/filament` (`v1.82.0`, `Apache-2.0`), `KhronosGroup/glTF-Sample-Renderer` (`v1.1.0`, `Apache-2.0`), `mrdoob/three.js` (`r188`, `MIT`), and `godotengine/godot` (`4.8-stable`, `MIT`).

## 1. The Four Physical Realism Layers

1. **Layer 1: Surface Micro-Structure (Linear Data Maps):** `procedural_noise`, `normal_mapping`, `roughness_mapping`, and `ambient_occlusion`. All normal and ORM maps **must** declare linear `NoColorSpace` to prevent sRGB EOTF double-gamma corruption (`0.5 -> 0.214`, IEC 61966-2-1; gamma-2.2 approx `0.218`).
2. **Layer 2: Direct Illumination & Translucency:** `soft_directional_shadows` (PCF/PCSS with positive slope-scaled normal bias) and `subsurface_scattering` (wrap-diffuse plus thickness attenuation).
3. **Layer 3: Optics, Reflections & Atmosphere:** `planar_reflections` (`<= 1` oblique clip-plane pass on mobile/VR with PMREM roughness fallback), `water_caustics` (dual-scroll Voronoi/Gerstner), `fresnel_effect` (Schlick reflectance), and `volumetric_fog`.
4. **Layer 4: Post-Processing, Bloom & Tone Mapping:** `emissive_bloom` (Karis-averaged dual-filter glow with WCAG 2.3.1 `<= 3.0 Hz` strobe clamp) and `aces_and_agx_tone_mapping`.

## 2. Complete 12-Primitive Verification Matrix

| # | Primitive | Canonical Math / Source Guard | Oracle Check |
| :-: | :--- | :--- | :--- |
| 01 | `procedural_noise` | `FastNoiseLite v1.1.1` (`MIT`) deterministic seed | Active seed and non-repeating octaves |
| 02 | `normal_mapping` | MikkTSpace tangent normal, linear `NoColorSpace` | Unit length in `[0.98, 1.02]` |
| 03 | `roughness_mapping` | Filament `v1.82.0` linear G-channel ORM | `perceptualRoughness >= 0.045` (`alpha >= 0.002025`) |
| 04 | `ambient_occlusion` | Linear R-channel ORM multi-bounce AO | `NoColorSpace` enforced |
| 05 | `soft_directional_shadows` | PCF/PCSS penumbra plus slope-scaled normal bias | `shadowNormalBias > 0` |
| 06 | `subsurface_scattering` | `glTF-Sample-Renderer v1.1.0` wrap-diffuse | Thickness attenuation bounded |
| 07 | `planar_reflections` | `three.js r188` oblique clip-plane pass | `<= 1` plane on mobile/VR plus PMREM fallback |
| 08 | `water_caustics` | Dual-scroll Voronoi / Gerstner refraction | Linear blend, zero clipping |
| 09 | `fresnel_effect` | Schlick `F(theta) = F0 + (1 - F0) * (1 - max(N · V, 0))^5` | `F0 in [0.02, 1.0]` |
| 10 | `volumetric_fog` | Beer-Lambert plus Henyey-Greenstein (Forward+) | Analytical height-fog plus baked AO on GLES 3.2 |
| 11 | `emissive_bloom` | Karis-averaged dual-filter glow | WCAG 2.3.1 flash rate `<= 3.0 Hz` |
| 12 | `aces_and_agx_tone_mapping` | `ACESFilmic` vs `AgX` / `KhronosPbrNeutral` | Advisory on saturated highlight hue skew |

## 3. Mobile FP16 GGX Math & Firefly Guard

On half-precision (`FP16`, max `65,504.0`) mobile GPUs, evaluating `1.0 - NdotH * NdotH` near `NdotH -> 1.0` underflows and overflows the GGX normal distribution denominator into `Inf`/`NaN` specular fireflies. Following `google/filament v1.82.0`, use the Lagrange identity `dot(cross(N, h), cross(N, h))` and clamp perceptual roughness prior to squaring:

```text
r_safe = max(r_perceptual, 0.045)
alpha  = r_safe^2 >= 0.002025
```

## 4. Godot Mobile / GLES 3.2 Volumetric Fog Fallback

On Godot Mobile (`RenderForwardMobile` on Vulkan/Metal/D3D12, `godotengine/godot 4.8-stable`), `is_volumetric_supported()` returns `false` and screen-space GI/reflections (`ssao`, `ssil`, `ssr`, `voxel_gi`, `sdfgi_update`) stub to no-ops; Android GLES 3.2 (Compatibility / `RasterizerSceneGLES3`) similarly lacks volumetric fog. Leaving volumetric fog enabled without a fallback silently flattens the scene. `PbrVisualRealismAndColorSpaceOracle` requires **both**:

- Analytical height-fog plus screen-space sun-shafts enabled, and
- Baked ambient occlusion fallback enabled.

## 5. `AgX` vs `ACESFilmic` Tone Mapping

`ACESFilmic` delivers punchy cinematic contrast, but at high highlight saturation (`>= 0.72`) bright primaries rotate in hue (for example, saturated red shifting toward orange and blue toward purple). When an asset contains brand-critical or neon-saturated highlights, prefer **`AgX`** (`[-12.47393, +4.026069] EV` log2 encoding range plus 3x3 inset/outset gamut matrices) or **`KhronosPbrNeutral`** to preserve chromatic identity.

```json
{
  "wave": "PBR",
  "oracle": "PbrVisualRealismAndColorSpaceOracle",
  "primitives": 12,
  "minMobileFp16Roughness": 0.045,
  "minAlpha": 0.002025,
  "normalLengthRange": [0.98, 1.02],
  "fresnelF0Range": [0.02, 1.0],
  "maxMobilePlanarReflections": 1,
  "maxWcagFlashHz": 3.0,
  "acesHighlightChromaSkewThreshold": 0.72
}
```

## Related

- [Chaos VR Omni & Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Kid-Safe Game Synthesis and SHAFT Engine Oracles](/chaos/agents/kid-safe-game-synthesis-and-shaft-oracles)
- [Spatial 3D Modeling and Chaos3D Pipe](/chaos/agents/spatial-3d-modeling-and-chaos3d-pipe)
