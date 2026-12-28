# Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR

Architecture, Top-10 open-licensed VR showcase, CardoO VR Max 40mm chromatic pre-warp, and clean-room Official Minecraft Survival VR setup.

Canonical HTML: https://docs.automatest.org/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr
Hub Index: https://docs.automatest.org/llms.txt

# Chaos VR Universal 15-Modality Engine & Clean-Room Minecraft Survival VR

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-dark"
    src="/img/chaos/chaos-vr-omni-minecraft-architecture.svg"
    alt="Chaos VR Omni & Minecraft Survival Architecture (Dark theme)"
    width="960"
    height="420"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
  <img
    className="caliber-only-light"
    src="/img/chaos/chaos-vr-omni-minecraft-architecture-light.svg"
    alt="Chaos VR Omni & Minecraft Survival Architecture (Light theme)"
    width="960"
    height="420"
    style={{width: '100%', maxWidth: '960px', height: 'auto'}}
  />
</figure>

> **Non-Affiliation Notice:** `NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.` `AutomatestHQ/chaos-vr` (`MIT`) ships **zero** Mojang code, textures, models, or audio. Official characters and assets come strictly from the player's own Microsoft-authenticated installation on the GPU workstation or local `0600` `.cvrmc` personal `BYOA` extraction.

## 1. Complete 15-Modality CardoO VR Max Matrix

| # | Modality | Projection / Pipeline | Comfort & Safety Gate |
| :-: | :--- | :--- | :--- |
| 01 | **2D Virtual IMAX Theater** | Curved `3.5 m` screen + ambient bounce | Cinema Recline + `82 dBA` HRTF |
| 02 | **3D Side-by-Side (`Half/Full`)** | `1920x1080` / `3840x1080` horizontal eye split | L/R swap guard + SGSR 4K |
| 03 | **3D Over-Under (`Half/Full`)** | Vertical stereo split with half-texel seam clamp | Full horizontal pixel density |
| 04 | **VR180 Equirectangular** | Front hemisphere `180 deg` stereo | `1.0-1.8 s` Action-Button yaw recenter |
| 05 | **VR180 Equidistant Fisheye** | `r = f * theta` sensor mesh + `v360=dfisheye:equirect` | Optical center calibration |
| 06 | **360° Equirectangular (`Mono/OU`)** | Full sphere panorama (`2:1` / `1:1`) | Stationary horizon lock |
| 07 | **360° YouTube EAC Cubemap** | `3x2` `atan()` cubemap shader + `v360=eac:equirect` | Eliminates YouTube 4K/8K seam twist |
| 08 | **MV-HEVC Spatial Video** | FFmpeg `7.1+` `[0:v:view:0][0:v:view:1]hstack` | Feathered floating window |
| 09 | **RGB-D 6DoF Depth Cinema** | `.cvr3d` `Depth-Anything-V2-Small` (`Apache-2.0`) | `<= 1.5 deg` parallax + silhouette fade |
| 10 | **9 Offline CC0 CAS Worlds** | Native GLES 3.2 `120 Hz` ATW worlds | `0` network egress (`CC0-1.0`) |
| 11 | **360° Planetarium & ISS Tour** | Starlight ephemeris + NASA/ESA 360 nodes | Gaze-dwell (`1.5 s`) inspection |
| 12 | **FOA Binaural Guided Safari** | `ACN-SN3D` 4ch rotated by `q_head^-1` | `<= 82.0 dBA` limiter |
| 13 | **Seated Comfort Cockpit / Coaster** | Rest-frame cockpit + peripheral FOV vignette | Auto-narrows `100 -> 55 deg` on yaw |
| 14 | **Workstation PCVR & PS5 Remote Stream** | NVENC Full-SBS + `OpenTrack` `4242/udp` + `#53` | `< 15 ms` LAN + DualSense `054C:0CE6` |
| 15 | **Dad Co-Pilot Spectator Mirror** | `854x480 @ 15 fps` mono peek + `ChaosEnvelope v3` | ADPF thermal throttle + `MAX_APPROVALS = 1` |

## 2. Verified Top-10 Sample Videos & Interactive Experiences

1. **NASA SVS `#14576` — Beyond the Brink (Black Hole 360°)** (`CC0-1.0` / Public Domain)
2. **NASA / JPL — Curiosity Rover Leaves Gediz Vallis Channel 360°** (`CC0-1.0` / Public Domain)
3. **NOAA Sanctuaries — Explore the Blue: Florida Keys Coral Restoration 360°** (`CC0-1.0` / Public Domain)
4. **NASA SVS `#13733` — OSIRIS-REx Sample Asteroid Bennu 360°** (Visuals Public Domain; Companion automatically strips licensed music via `-an`)
5. **ESA — ISS Columbus Science Laboratory 360° Tour** (`CC-BY-SA-3.0-IGO`)
6. **Blender Studio — *Spring* (`RGB-D` 6DoF Depth-Mesh Cinema)** (`CC-BY-4.0`)
7. **Blender Studio — *Wing It!* (Kid Comedy Virtual IMAX)** (`CC-BY-4.0`)
8. **Blender Foundation — *Big Buck Bunny* (Stereoscopic 3D Full-SBS)** (`CC-BY-3.0`)
9. **Blender Studio — *Charge* (Myopia & `40 mm` Lateral CA Calibration)** (`CC-BY-4.0`)
10. **Chaos VR Built-In — `10-emerald-sky-coaster` & Interactive Starlight Planetarium** (`CC0-1.0`)

## 3. Official Minecraft Survival Mode VR (Dual-Tier Setup)

- **Tier 1 (Full Vanilla Official Java `1.21.4` + Vivecraft on the GPU workstation):** Runs Official Minecraft Java `1.21.4` + Fabric + `Vivecraft` (`SEATED` mode, `Dual` stereo mirror) + `Sodium` + `Controlify` (PS5 DualSense) + `OpenTrack` (`4242/udp` `200 Hz` IMU head-pose) under `Chaos Control` `desktop.gpu_job` (`prefer_gpusched=False`, `<= 4,740 MiB` VRAM).
- **Tier 1B (PS5 Official Minecraft Bedrock Co-Op):** Streams via Wave W7 (`AutomatestHQ/chaos-vr#53` `[CVR-PSRP-E1]`).
- **Tier 2 (Portable On-Phone Survival VR + Local `.cvrmc` BYOA Pack):** `chaos-vr-baker --bake-minecraft-byoa ~/.minecraft/versions/1.21.4/1.21.4.jar` extracts the player's local textures for all 16 main characters/mobs (`Steve`, `Alex`, `Creeper`, `Zombie`, `Skeleton`, `Spider`, `Enderman`, `Villager`, `Iron Golem`, `Tamed Wolf`, `Pig`, `Cow`, `Sheep`, `Chicken`, `Piglin`, `Ender Dragon`) into an offline `0600` `.cvrmc` bundle (`0` Mojang bytes in git).

```bash
chaos-vr-baker --bake-minecraft-byoa ~/.minecraft/versions/1.21.4/1.21.4.jar
```

## Related

- [Kid-Safe Game Synthesis and SHAFT Engine Oracles](/chaos/agents/kid-safe-game-synthesis-and-shaft-oracles)
- [Non-root Android 14-16 VirtualDisplay architecture](/chaos/guides/android-offscreen-virtualdisplay-architecture)
- [Chaos Terminal operator guide](/chaos/guides/chaosterminal)
