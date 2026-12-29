# AAA Game Subsystems & Live-DCC MCP Firewall

Clean-room AAA game subsystem contract governor, Live-DCC MCP RCE firewall, and 2x5 Bento-Window Showcase Studio (Wave AGS).

Canonical HTML: https://docs.automatest.org/chaos/agents/aaa-game-subsystems-and-dcc-mcp-firewall
Hub Index: https://docs.automatest.org/llms.txt

# AAA Game Subsystems & Live-DCC MCP Firewall

Wave **AGS** defines clean-room contracts across **10 core AAA open-source game subsystems**, **5 companion authoring, Live-DCC, and generative AV tools**, and the **10-stage progressive 3D VR cinema upgrade workflow (`AGS-CVR-E1`)**. It targets zero copied upstream code, `+0` third-party runtime dependencies, and hard firewalls around copyleft licenses, unauthenticated local sockets, and cleartext asset fetch hooks.

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/aaa-subsystems-dcc-firewall-light.svg"
    alt="Wave AGS AAA Subsystem Contract Governor and Live-DCC MCP RCE Firewall Architecture (Light)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/aaa-subsystems-dcc-firewall-dark.svg"
    alt="Wave AGS AAA Subsystem Contract Governor and Live-DCC MCP RCE Firewall Architecture (Dark)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Key Firewalls & Contracts

### 10 Core AAA Subsystems (`1..3` Subsystems per Slice)

- **The-Forge (PC/DX12/Vulkan core only):** 4-tier SRT descriptor update frequency (`NONE`, `PER_FRAME`, `PER_BATCH`, `PER_DRAW`) and runtime-vs-tools VFS isolation. Console SDKs, `PRE_BUILD.bat` cleartext HTTP / `7z -y` archive fetches, and `ReloadServer` daemons are blocked.
- **FastNoise2:** Bounded Base64 `EncodedNodeTree` validator (`<= 4096 B`, `max_depth <= 32`, `max_nodes <= 255`, `UINT8_MAX` ref bounds, finite float check, `x_count >= 4`, cross-ISA `L_inf <= 1e-5`).
- **JoltPhysics & JoltPhysics.js (grouped as 1 subsystem):** `CROSS_PLATFORM_DETERMINISTIC` replay invariant, `StateRecorder` rollback hash parity, `p99 <= 4.0 ms` at `60 Hz`, and hazard checks derived from upstream `jrouwe/JoltPhysics` issues `#2307` and `#2170`.
- **Terrain3D:** Godot 4.x minor ABI pinning and 32-layer texture-array memory ceiling.
- **Effekseer:** `.efkefc` depth bounds, `<= 2,048` alive particles, `<= 3.0 Hz` flash limit, and `DXLib` samples blocked.
- **`godot_voxel`:** Octree streaming queue backpressure and thread-pool shutdown fence.
- **Recast Navigation:** `dtCrowd <= 25` agents within `0.5 ms` and `<= 256`-poly corridor chaining.
- **Material Maker:** `.ptex` 9-port PBR DAG bounds with `CC-BY-SA` (`license_mask=1`) community assets blocked.
- **`ozz-animation`:** `gltf2ozz`-only provenance (`fbx2ozz` blocked), 4-wide SoA layout, and NaN-safe IK (`w > 1e-6`).
- **`meshoptimizer v1.3`:** `meshopt_simplify` quadric error `<= 0.001`, FIFO `ACMR <= 1.25` and `ATVR <= 2.0`, and mandatory `EXT_meshopt_compression` `version == 0`.

### 5 Companion Tool Firewalls & Studio Contracts

1. **`Donchitos/Claude-Code-Game-Studios` (`v1.3.0`):** Blocks eager 49-agent / 75-skill L1 context dumps (`L1 Delta: +0 B`, lazy routing, `1..3` subsystems per slice).
2. **`EpicGames/unreal-engine-skills-for-claude-code-plugin` (`3.1.2`):** Blocks unrestricted `AllToolsets` live-editor execution outside single-approval `0600` `O_NOFOLLOW` scene-undo leases (`MAX_APPROVALS = 1`).
3. **`ahujasid/mcp-for-blender` (`v2.4.0+`, `GPL-3.0`):** Hard-firewalls copyleft code, unauthenticated `127.0.0.1:9876` TCP `exec()` sockets, and non-loopback `0.0.0.0` binds.
4. **`NVIDIA/Audio2Face-3D`:** Firewalls custom `Audio2Emotion` terms, eval-only datasets, and commercial `NIM` requirements.
5. **`ACE-Music/ACE-Step-1.5` (`v0.1.8`):** Flags music similarity risk and routes production BGM to cleared original pipelines.

- **Showcase & Mobile Telemetry Targets:** Defines the `2x5` Bento-Window `1080x1920` Showcase Reel specification and the `aaa-sla-hud/v1` mobile mTLS telemetry frame **contract target** (`<= 4096 B`, `0` SIGWINCH churn; pending runtime rollout in Chaos Terminal).

### Chaos VR 10-Stage Progressive Cinema Upgrade (`AGS-CVR-E1`)

Compiles greybox VR blockout scenes progressively across:

`01_noise_displacement`, `02_procedural_modeling`, `03_instanced_foliage`, `04_pbr_materials`, `05_shadow_mapping`, `06_water_shader`, `07_volumetric_lighting`, `08_atmospheric_particles`, `09_post_processing_bloom`, `10_aces_filmic_grade`.

- `mobile_cardoo_60hz`: `<= 16.67 ms`, `<= 45,000` tris/eye, `<= 60` draw calls/eye, `<= 512` alive particles, CardoO VR Max `40 mm` RGB lateral CA pre-warp, and graceful clamp on stages `07..09`.
- GPU workstation `90 Hz` PCVR (profile id `workstation_pcvr_90hz`): `<= 11.11 ms`, `<= 250,000` tris/eye, `<= 2,048` particles, and `<= 4,740 MiB` VRAM.
- Stereo comfort invariants reject eye-divergent post-FX (`independent_eye_auto_exposure`, `monocular_ssr_water_uv`, `uncoupled_eye_bloom`) and enforce `stereo_disparity_deg <= 1.5`, world-space shoreline foam SDF, shared stereo exposure buffer, `horizon_roll_deg == 0.0`, and WCAG 2.3.1 `<= 3.0 Hz` beam and specular flash limits.

## Contract Envelope Example

```json
{
  "wave": "AGS",
  "maxSubsystemsPerSlice": 3,
  "meshopt": { "ext": "EXT_meshopt_compression", "version": 0, "maxQuadricError": 0.001, "maxAcmr": 1.25, "maxAtvr": 2.0 },
  "physics": { "deterministic": true, "p99MsMax": 4.0, "tickHz": 60 },
  "dccFirewall": { "blockedPorts": ["127.0.0.1:9876"], "blockNonLoopback": true, "leaseMode": "0600", "maxApprovals": 1 },
  "vrCinema": { "profile": "mobile_cardoo_60hz", "stereoDisparityDegMax": 1.5, "horizonRollDeg": 0.0, "maxFlashHz": 3.0 },
  "mobileHud": { "schema": "aaa-sla-hud/v1", "status": "contract-target", "maxBytes": 4096 }
}
```

## Related

- [Chaos VR 15-Modality Glasses Engine & Clean-Room Minecraft Survival VR](/chaos/agents/chaos-vr-omni-experiences-and-minecraft-survival-vr)
- [Kid-Safe Game Synthesis and SHAFT Engine Oracles](/chaos/agents/kid-safe-game-synthesis-and-shaft-oracles)
- [Chaos Hub Web & Mobile Companion](/chaos/guides/chaoshub-web-and-mobile-companion)
