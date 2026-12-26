# Spatial 3D modeling, Chaos3D-Pipe, and early-cutoff CAS

Clean-room watertight 3D polyhedral, SVG-extrusion, and MagicaVoxel turntable pipeline across Chaos Engine, Chaos Cut, Chaos Control, SHAFT Engine, Chaos Terminal, Chaos Hub, Automatest, and One More Game.

Canonical HTML: https://docs.automatest.org/chaos/agents/spatial-3d-modeling-and-chaos3d-pipe
Hub Index: https://docs.automatest.org/llms.txt

# Spatial 3D modeling, Chaos3D-Pipe, and early-cutoff CAS

> **Status:** Wave `SCU` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1334`](https://github.com/AutomatestHQ/chaos-engine/issues/1334) and [`AutomatestHQ/chaos-cut#82`](https://github.com/AutomatestHQ/chaos-cut/issues/82).

`Chaos3D-Pipe` specifies a deterministic, zero-GPU-ready 3D modeling, MagicaVoxel `.vox` v150 meshing, 2D SVG plate extrusion, and binary `GLB 2.0` (`0x46546C67`) export pipeline across **Chaos Engine**, **Chaos Cut**, **Automatest**, **One More Game**, **Chaos Control**, **SHAFT Engine**, **Chaos Terminal**, and **Chaos Hub** with `0` copied upstream source lines.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/spatial-3d-chaoscut-architecture-dark.svg"
    alt="Spatial 3D modeling, Chaos3D-Pipe, and early-cutoff CAS architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/spatial-3d-chaoscut-architecture-light.svg"
    alt="Spatial 3D modeling, Chaos3D-Pipe, and early-cutoff CAS architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[SCU-CE-E1]` | Tier 1 | `AutomatestHQ/chaos-engine` | [`#1334`](https://github.com/AutomatestHQ/chaos-engine/issues/1334) | Spatial governor, pre-eval CSG breaker, 7-repo SPDX firewall, SHA-256 early-cutoff CAS (`+0 B` L1) |
| 02 | `[SCU-CUT-E1]` | Tier 1 | `AutomatestHQ/chaos-cut` | [`#82`](https://github.com/AutomatestHQ/chaos-cut/issues/82) | Zero-GPU PBR turntable rasterizer, straight-alpha `5 px` RGB dilation, `.vox` and SVG extrusion |
| 03 | `[SCU-OMG-E1]` | Tier 2 | `AutomatestHQ/omg-brain` | [`#27`](https://github.com/AutomatestHQ/omg-brain/issues/27) | 16/32-bit voxel sprites and `2.55-2.85s` turntable cuts (**One More Game**) |
| 04 | `[SCU-ATB-E1]` | Tier 2 | `AutomatestHQ/automatest-brain` | [`#63`](https://github.com/AutomatestHQ/automatest-brain/issues/63) | Caliber v2.0 octagon plate extrusion and geometry partition (**Automatest**) |
| 05 | `[SCU-CTL-E1]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#246`](https://github.com/AutomatestHQ/chaos-control/issues/246) | `Spatial3dSandboxLease` (`MAX_APPROVALS = 1`), `O_NOFOLLOW` root-confined `.glb`/`.vox` SSRF fence |
| 06 | `[SCU-SHF-E1]` | Tier 2 | `AutomatestHQ/shaft` | [`#8680`](https://github.com/AutomatestHQ/shaft/issues/8680) | Pure-JDK 17 binary `GLB 2.0`, watertightness, CoM tipping, and contact oracle (`+0` Maven deps) |
| 07 | `[SCU-CT-E1]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#232`](https://github.com/AutomatestHQ/chaos-terminal/issues/232) | `<= 4,096 B` `CT3D` (`0x43543344`) 52-column `0 SIGWINCH` wireframe HUD |
| 08 | `[SCU-HUB-E1]` | Tier 2 | `MohabMohie/chaos-hub` | [`#226`](https://github.com/MohabMohie/chaos-hub/issues/226) | Artifact CAS and AG-UI 1.0 `SPATIAL_3D_EVAL_DELTA` projection (`INV-03`) |
| 09 | `[SCU-DOC-E1]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1457`](https://github.com/ShaftHQ/shafthq.github.io/issues/1457) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## Seven-repository SPDX and provenance firewall

| Upstream project | Audited pin | License / status | Chaos ecosystem disposition |
| :--- | :--- | :--- | :--- |
| `wrong-nebula/sculta` | `v0.5.1 @ 6b63c23` | `GPL-3.0-or-later` | **Hard Firewall** (`0` linking, `0` crates/WASM bundled; external process isolation only) |
| `wrong-nebula/clipen` | `v0.6.0` | `MIT OR Apache-2.0` | Clean-room 2D contour rollback invariants (`SI=0`, `OPEN_FILL=0`, `SLIVER=0`, `OOB=0`) |
| `wrong-nebula/hullyeah` | `v0.4.0 @ 8f1f97c` | `MIT OR Apache-2.0` | Clean-room signed-tetrahedron inertia, CoM, and 2D convex-hull tipping margin math |
| `wrong-nebula/planner` | `v0.2.2 @ f167f36` | `MIT OR Apache-2.0` | Clean-room Kahn parallel wave DAG and multi-revision early-cutoff SHA-256 CAS |
| `wrong-nebula/jolteon` & `bonedry` | `2026-12` | Blender-derived taint | **Quarantined** (`BLENDER_DERIVATIVE_PROVENANCE_TAINT`) |
| `wrong-nebula/rootcause` | `2026-12` | Unverified license | **Hard Firewall** (`UNVERIFIED_LICENSE`; `Sculpta/bobseq` and `sculta.cc` blocked) |

## Fail-closed manifold kernel and halo-free compositing

1. **Semantic selectors and pre-eval CSG breaker:** **Chaos Engine** compiles a `<= 485`-token `Chaos3D-Pipe` specification and `.gbnf` grammar, excludes `_private` helper bindings from `--scene` exports, returns `0` tokens on clean `--critique` passes, and blocks `V * F * boolean_ops` complexity stalls before evaluation.
2. **Straight-alpha `5 px` RGB dilation (target `0%` halo):** **Chaos Cut** (`shared/scripts/chaos3d_studio_engine.py`) renders directional-lit 30 fps PBR turntables on CPU or GPU and dilates nearest-foreground RGB `5 px` into `alpha == 0` pixels to prevent dark fringes in Remotion and FFmpeg composites, keeping `(540.0, 960.0)` stage symmetry and `[792, 1159, 984, 1366]` companion alcove clearance.
3. **Zero-trust confinement and pure-JDK 17 verification:** **Chaos Control** enforces `Spatial3dSandboxLease` (`MAX_APPROVALS = 1`) and inspects `.glb` and `.vox` files under `O_NOFOLLOW` to block external glTF buffer URIs (`http://`, `file://`, `../`). **SHAFT Engine** (`+0` Maven deps) asserts watertightness (`WT == ok`, `NM == 0`, Euler `V - E + F`) and tipping stability. **Chaos Terminal** streams `<= 4,096 B` `0x43543344` (`CT3D`) 52-column `0 SIGWINCH` wireframe silhouettes. **Chaos Hub** projects `SPATIAL_3D_EVAL_DELTA` events under `INV-03` with `CAS_HIT_0MS` on `A -> B -> A` edits and `EARLY_CUTOFF` on cosmetic changes.

```json
{
  "wave": "SCU",
  "status": "tracked",
  "spec_token_budget_max": 485,
  "clean_critique_tokens": 0,
  "alpha_dilation_px": 5,
  "stage_center": [540.0, 960.0],
  "companion_alcove_box": [792, 1159, 984, 1366],
  "glb_magic": "0x46546C67",
  "ct3d_magic": "0x43543344",
  "ct3d_max_bytes": 4096,
  "sandbox_lease": "Spatial3dSandboxLease",
  "max_approvals": 1,
  "cas_modes": ["CAS_HIT_0MS", "EARLY_CUTOFF"]
}
```

## Related

- [Oculix WebGL 3D QC and shot routing](/chaos/guides/oculix-webgl-3d-qc-and-shot-routing)
- [Clean-room agentic diagramming and drift gates](/chaos/guides/clean-room-agentic-diagramming-and-drift)
- [Offline Remotion scene registry and product-demo pipeline](/chaos/agents/remotion-scene-registry-and-demo-pipeline)
