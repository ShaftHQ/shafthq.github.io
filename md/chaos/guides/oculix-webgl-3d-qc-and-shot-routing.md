# OculiX 4.0 WebGL visual gates, 3D QC, and 7-engine shot routing

Deterministic WebGL and model-viewer visual verification in SHAFT OculiX 4.0, 0 MiB VRAM 3D mesh and splat QC in ChaosEngine, 7-engine ChaosCut shot routing, and upfront 3D lease confinement.

Canonical HTML: https://docs.automatest.org/chaos/guides/oculix-webgl-3d-qc-and-shot-routing
Hub Index: https://docs.automatest.org/llms.txt

The `[AMS-*]` clean-room architecture spans **SHAFT**, **Chaos Engine**, **Chaos Control**, and **Chaos Cut** (`0` upstream source lines copied). It couples deterministic WebGL and `<model-viewer>` E2E verification with `0 MiB` VRAM 3D asset QC, 7-engine shot routing, upfront `<= 4,740 MiB` VRAM leases, and static SPDX/socket confinement.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ams-oculix-webgl-3d-qc-light.svg"
    alt="AMS OculiX 4.0 WebGL Visual Gates, 3D Asset QC, 7-Engine Shot Routing, and SPDX Confinement (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/ams-oculix-webgl-3d-qc-dark.svg"
    alt="AMS OculiX 4.0 WebGL Visual Gates, 3D Asset QC, 7-Engine Shot Routing, and SPDX Confinement (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. OculiX 4.0 WebGL, Three.js, and `<model-viewer>` Visual Gates

Core pure-Java 25 gate classes (`+0` Maven runtime dependencies) are implemented in `AutomatestHQ/shaft` under `shaft-engine/src/main/java/com/shaft/validation/internal/webgl/` (while broader Wave `SH-W6` integration remains tracked in open issue `AutomatestHQ/shaft#8569`):

- **`WebGlFrameClockInjector`**:
  - `preloadShimScript()` wraps `HTMLCanvasElement.prototype.getContext` for `webgl`, `webgl2`, and `experimental-webgl` with `preserveDrawingBuffer: true`, overrides `performance.now` and `window.requestAnimationFrame`, and installs `window.__shaftSetFrameTime(tMs)` and `window.__shaftRenderAtFrame(idx, fps)`.
  - `stepToFrameScript(frameIndex, fps)` advances the virtual clock to `frameIndex * (1000 / fps)` and calls `gl.finish()` on every `<canvas>` before capture.
  - `nonBidiFallbackStepScript(frameIndex, fps)` combines shim injection and stepping into a single classic `JavascriptExecutor` call for browsers without WebDriver BiDi preload support (such as macOS SafariDriver).
- **`ModelViewerSettleBarrier`**:
  - `browserReadyProbeScript()` confirms every `<model-viewer>` reports `loaded !== false` and flushes `gl.finish()` on active WebGL contexts.
  - `awaitSettle(readyProbe, timeoutMs, pollIntervalMs)` requires two consecutive idle probe passes before returning `SettleStatus(settled, checks, elapsedMs)` — eliminating arbitrary fixed waits.
- **`WebGlDiagnosticsGate`**:
  - `probeScript()` reads `window.__shaftWebGlContextLost`, `window.__shaftWebGlShaderErrors`, and `window.__TheatreJS_StudioBundle`.
  - `evaluate(snapshot, failOnCopyleftStudioLeak)` fails fast on lost contexts, GLSL shader compile/link errors, or production `window.__TheatreJS_StudioBundle` leaks when `shaft.oculix.webgl.failOnCopyleftStudioLeak` (`STUDIO_LEAK_PROPERTY`) is set.

```java
import com.shaft.validation.internal.webgl.ModelViewerSettleBarrier;
import com.shaft.validation.internal.webgl.WebGlDiagnosticsGate;
import com.shaft.validation.internal.webgl.WebGlFrameClockInjector;
import org.openqa.selenium.JavascriptExecutor;
import java.util.List;
import java.util.Map;

// 1. Preload via BiDi on Chromium/Edge, or step directly on SafariDriver via fallback
JavascriptExecutor js = (JavascriptExecutor) driver;
js.executeScript(WebGlFrameClockInjector.nonBidiFallbackStepScript(24, 30.0));

// 2. Wait for <model-viewer> and WebGL quiescence (two consecutive idle probes)
var status = ModelViewerSettleBarrier.awaitSettle(
    () -> Boolean.TRUE.equals(js.executeScript(ModelViewerSettleBarrier.browserReadyProbeScript())),
    5_000L,
    50L);
assertTrue(status.settled());

// 3. Fail closed on context loss, GLSL errors, or copyleft Studio bundle leaks
@SuppressWarnings("unchecked")
Map<String, Object> raw = (Map<String, Object>) js.executeScript(WebGlDiagnosticsGate.probeScript());
var snapshot = new WebGlDiagnosticsGate.WebGlSnapshot(
    Boolean.TRUE.equals(raw.get("contextLost")),
    (List<String>) raw.getOrDefault("shaderErrors", List.of()),
    Boolean.TRUE.equals(raw.get("copyleftStudioBundleDetected")));
var verdict = WebGlDiagnosticsGate.evaluate(
    snapshot,
    Boolean.getBoolean(WebGlDiagnosticsGate.STUDIO_LEAK_PROPERTY));
assertTrue(verdict.passed(), () -> String.join("; ", verdict.violations()));
```

### 3-OS Headless CI Configuration

| Runner OS | Browser Engine | Recommended GPU / Rasterizer Flags |
| :--- | :--- | :--- |
| Linux (`ubuntu-latest`) | Chromium | `--headless=new --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader` |
| Windows (`windows-latest`) | Microsoft Edge / Chromium | `--headless=new --use-gl=angle --use-angle=warp` (D3D11 WARP) |
| macOS (`macos-latest`) | WebKit / SafariDriver | Metal software/hardware pipeline with `nonBidiFallbackStepScript(frameIndex, fps)` |

## 2. `0 MiB` VRAM 3D Mesh and 3DGS Splat QC

`AutomatestHQ/chaos-engine` implements pure-Python stdlib 3D quality gates in `addons/design-skills/scripts/design_qc_pkg/three_d_qc.py` exposed through `design_qc.py mesh-glb-qc` and `design_qc.py splat-qc` with `0 MiB` GPU allocation:

| Profile (`PROFILES_3D`) | Max Triangles | Max Draw Calls | Max Texture Edge | Max Size | Watertight Required |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `web_hero` | `100,000` | `16` | `2048 px` | `10.0 MiB` | No |
| `remotion_insert` | `250,000` | `32` | `4096 px` | `25.0 MiB` | No |
| `mobile_ar` | `50,000` | `8` | `2048 px` | `5.0 MiB` | No |
| `cad_solid` | `500,000` | `64` | `4096 px` | `50.0 MiB` | Yes |

- **10 Mesh Gates (`mesh-glb-qc` for `.glb`, `.gltf`, binary `.stl`)**: container integrity (`HB_3D_CONTAINER`), path-traversal and remote URI firewall (`HB_3D_URI`), acyclic scene DAG (`HB_3D_SCENE_DAG`), negative-determinant mirrored scale (`HB_3D_NEG_SCALE`), unit normals (`HB_3D_NORMALS`), finite UVs and `[0, 1]` PBR factors (`HB_3D_UV_PBR`), finite vertices (`HB_3D_NAN_GEOM`), bounding extents (`HB_3D_BOUNDS`), half-edge manifold/sliver/open-edge topology (`HB_3D_TOPOLOGY`), and profile budgets (`HB_3D_BUDGET`).
- **7 Streaming Splat Gates (`splat-qc` for `.ply`, `.splat`, `.spz`)**: streams `65,536`-row chunks checking SPDX provenance (`HB_SPLAT_SPDX`), binary header integrity (`HB_SPLAT_HEADER`), finite unit quaternions (`HB_SPLAT_NAN_QUAT`), anisotropy ratio (`HB_SPLAT_ANISOTROPY`), dead-alpha ratio (`HB_SPLAT_DEAD_ALPHA`), floating outliers (`HB_SPLAT_FLOATERS`), and workstation VRAM projection against the `4,740 MiB` workstation VRAM ceiling (`HB_SPLAT_VRAM`).

```bash
python3 addons/design-skills/scripts/design_qc.py mesh-glb-qc ./hero.glb --profile web_hero
python3 addons/design-skills/scripts/design_qc.py mesh-glb-qc ./part.stl --profile cad_solid
python3 addons/design-skills/scripts/design_qc.py splat-qc ./scene.ply --provenance-json ./prov.json
```

## 3. Deterministic 7-Engine Shot Router (`route-beat/v1`)

`AutomatestHQ/chaos-cut` routes every storyboard beat in `shared/scripts/shot_router.py` (`SCHEMA_VERSION = "route-beat/v1"`) across seven locked commercial-safe engines (`LOCKED_ENGINES`):

| Engine ID | Primary Role | Preflight Hook / Rule |
| :--- | :--- | :--- |
| `fframes-1.4.4` | Zero-text `60 fps` ambient/rig plates | Reroutes to `remotion-4.0.550` if text or logos are present |
| `remotion-4.0.550` | React composition and Arabic-English RTL captions | Pinned `< 5.0.0` (`HOLD_REMOTION_5_LICENSE_REVIEW`) |
| `motion-canvas-mc-launch` | `16:9` code diffs, state traces, architecture flows | Reroutes to `remotion-4.0.550` when Arabic RTL is detected |
| `manim-ce-headless` | Math proofs, graph derivations, tensor diagrams | Reroutes to `remotion-4.0.550` when Arabic RTL is detected |
| `solidcraft-cadquery-manifold` | Watertight CAD cutaway `.glb` compilation | `design_qc.py mesh-glb-qc --profile cad_solid` |
| `threejs-headless-framelock` | Frame-locked `.glb`/`.gltf` 3D inserts | `design_qc.py mesh-glb-qc --profile remotion_insert` |
| `gsplat-turntable` | Permissive `Apache-2.0` 3DGS `.ply`/`.splat`/`.spz` turntables | `design_qc.py splat-qc` + workstation GPU VRAM lease |

The router rejects banned upstream tools (`HB_ROUTER_BANNED_TOOL`), enforces mentioned-only logos against `spoken_transcript` (`HB_LOGO_UNMENTIONED`), floors frame boundaries (`math.floor(t * fps + 1e-9)`), and auto-splits `9:16` B-roll clips longer than channel limits (`4.0 s` on `retro-shorts` / `omg-shorts`).

## 4. Upfront 3D Lease Admission and Supply-Chain Firewall

- **Upfront VRAM and SPDX Admission (`AutomatestHQ/chaos-control`)**: `core/three_d_lease.py` (`ThreeDLeasePreflightValidator`, `MAX_APPROVALS = 1`) enforces `VRAM_BUDGET_MIB = 4740`, `CPU_NICE_MIN = 10`, `MAX_THREADS = 7`, `THERMAL_PAUSE_C = 90`, `THERMAL_ABORT_C = 95`, and allowlisted permissive templates (`triposr_fp16_chunked` under `MIT` and `gsplat_turntable` under `Apache-2.0`), returning `DENY_NON_PERMISSIVE_3D_OR_AUDIO` or `DENY_VRAM_BUDGET_EXCEEDED` before execution.
- **MCP Raw-Exec Socket Confinement (`AutomatestHQ/chaos-control`)**: `core/mcp_exec_guard.py` (`McpSocketExecPolicyGuard`, `DENY_MCP_RAW_EXEC_SOCKET`) blocks unauthenticated TCP port `:9876` bridges, raw eval tools (`execute_blender_code`, `execute_code`, `eval_script`, `run_python_code`), unpinned `uvx`, `npx --yes` / `skills update`, and `uv pip install --system`, and requires `DISABLE_TELEMETRY=1`, `--background`, `--factory-startup`, and a `safe_fs` / `workspace_root` boundary for headless DCC invocations.
- **Static SPDX Firewall (`AutomatestHQ/chaos-engine`)**: `scripts/security/ce_sc12_supply_chain_lint.py` catches altered `LICENSE` files resolving to GitHub `NOASSERTION` (`SC12-LICENSE-NOASSERTION`), nested GPL/copyleft or NC subtrees behind an `MIT` root (`SC12-SUBTREE-LICENSE`), remote `skills update` (`SC12-SKILLS-UPDATE`), host-mutating `uv pip install --system` (`SC12-UV-SYSTEM`), raw-exec `:9876` bridges (`SC12-EXEC-BRIDGE`), and unpinned MCP launchers (`SC12-MCP-UNPINNED`). Non-commercial or RCE-prone upstream tools (`TRELLIS`, `InstantMesh`, `Hunyuan3D-2`, `graphdeco-inria/gaussian-splatting`, `Wan2.2`, `lygia`, `AudioCraft`, `Fish Speech`, `mcp-for-blender`, and `Remotion 5.0` above `4.0.550`) stay firewalled.

## Related

- [Frame-exact OpenTimelineIO rational time and commercial CTC alignment](/chaos/guides/frame-exact-otio-and-ctc-alignment)
- [Commercial-safe Typst, BiRefNet, and Silero-VAD media pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Chaos Cut studio architecture and brand overlays](/chaos/studio/chaos-cut-overview)
- [SHAFT web testing reference](/shaft/testing/web)
