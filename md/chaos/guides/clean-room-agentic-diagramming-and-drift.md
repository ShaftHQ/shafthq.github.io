# Clean-room agentic diagramming and architecture drift gate

AST-backed 9-gate orthogonal SVG verification, bidirectional .patch.json round-trip, frame-exact Remotion Arabic and English RTL story beats, and immutable architecture drift gating.

Canonical HTML: https://docs.automatest.org/chaos/guides/clean-room-agentic-diagramming-and-drift
Hub Index: https://docs.automatest.org/llms.txt

# Clean-room agentic diagramming and architecture drift gate

> **Status:** Wave `ARC` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1330`](https://github.com/AutomatestHQ/chaos-engine/issues/1330) and [`AutomatestHQ/chaos-cut#79`](https://github.com/AutomatestHQ/chaos-cut/issues/79).

Across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**, Wave `ARC` specifies deterministic, zero-egress architecture diagrams, one-page code explainers, animated walkthroughs, and CI drift gates with `+0 B` L1 prompt growth (`0` copied upstream source lines).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/arc-cleanroom-diagram-drift-pipeline-dark.svg"
    alt="Clean-room agentic diagramming and immutable drift gate pipeline (Dark theme)"
    width="820"
    height="280"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
  <img
    src="/img/chaos/arc-cleanroom-diagram-drift-pipeline-light.svg"
    alt="Clean-room agentic diagramming and immutable drift gate pipeline (Light theme)"
    width="820"
    height="280"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '820px', height: 'auto'}}
  />
</figure>

## Planned architectural stages

1. **AST-backed 9-gate orthogonal layout oracle (`Chaos Engine` and `SHAFT Engine`):** Replaces regex `<svg>` slicing with depth-aware `html.parser` plus `ElementTree` and XXE-hardened JDK 17 StAX parsers immune to `<foreignObject>` nested `<svg>` truncation and `<script>` literal spoofing. Routes orthogonal paths with Dijkstra grids (`clearance: 2px`, `stub: 4px`, `corridor: <8px`, `rhythm: >=8px / >=16px`, `legend: >=12px`) and verifies `single_svg`, `finite_svg`, `orthogonal_arrows`, `label_route_clearance`, `relationship_crossings`, `relationship_corridors`, `container_border_runs`, `route_rhythm`, and `legend_clearance` before atomic `<stem>.finalize.json` output.
2. **Bidirectional `Shift+E` `.patch.json` round-trip and `file://` isolation (`Chaos Control` and `Chaos Hub`):** Compiles `8px`-snapped layout and label edits back into canonical Diagram-IR and AG-UI 1.0 `STATE_DELTA` events across 7 `movable` versus 3 `labels`-only types (`sequence`, `timeline`, `waterfall`). Isolates browser storage keys per `sha256(spec_id):sha256(artifact)` so drafts in separate tabs never collide, and gates lazy headless `browser-check` behind `MAX_APPROVALS = 1`.
3. **Frame-exact Remotion story beats and bilingual AR/EN RTL shaping (`Chaos Cut`, `Automatest`, and `One More Game`):** Compiles `enter`, `connect`, `focus`, `trace`, `metrics`, and 40-hex commit-pinned `detail` (`<= 20` lines) beats directly to `30/60 fps` Remotion timelines (active branches only), pure-stdlib ZIP32 `.pptx` decks, and `.excalidraw` scenes. Shapes mixed Arabic and English text with Unicode visual-unit wrapping, `<bdi dir="ltr">` Latin isolation, and pinned `svg_scene_direction="ltr"`.
4. **Immutable-baseline architecture drift and mobile HUD (`SHAFT Engine` and `Chaos Terminal`):** Separates read-only `findings.baseline.json` from `findings.run.json` so failed retries never overwrite the baseline, rejects invalid severity thresholds with `exit 2`, uses explicit entrypoint reachability roots, strips raw source snippets (`INV-03`), and projects `<= 48 KiB` mTLS 1.3 drift badges with `0 SIGWINCH` redraws.

## Wave ARC cross-repository contract matrix

| Wave | Epic ID | Repository | Tracking Issue | Scope |
| :--- | :--- | :--- | :--- | :--- |
| Wave 1 | `[ARC-CE-E1]` | `AutomatestHQ/chaos-engine` | [`#1330`](https://github.com/AutomatestHQ/chaos-engine/issues/1330) | Opt-in `+0 B` L1 diagramming contract and AST checker |
| Wave 1 | `[ARC-CUT-E1]` | `AutomatestHQ/chaos-cut` | [`#79`](https://github.com/AutomatestHQ/chaos-cut/issues/79) | Remotion story beats, Arabic RTL wrapper, ZIP32 `.pptx` and `.excalidraw` |
| Wave 2 | `[ARC-OMG-E1]` | `AutomatestHQ/omg-brain` | [`#24`](https://github.com/AutomatestHQ/omg-brain/issues/24) | **One More Game** brand diagram overlay spoke |
| Wave 2 | `[ARC-ATB-E1]` | `AutomatestHQ/automatest-brain` | [`#60`](https://github.com/AutomatestHQ/automatest-brain/issues/60) | **Automatest** course explainer and walkthrough overlay spoke |
| Wave 2 | `[ARC-CTL-E1]` | `AutomatestHQ/chaos-control` | [`#243`](https://github.com/AutomatestHQ/chaos-control/issues/243) | Viewer isolation, `MAX_APPROVALS = 1`, and icon SSRF guard |
| Wave 2 | `[ARC-SHF-E1]` | `AutomatestHQ/shaft` | [`#8676`](https://github.com/AutomatestHQ/shaft/issues/8676) | Pure-JDK 17 StAX and JDeps architecture oracle |
| Wave 2 | `[ARC-CT-E1]` | `AutomatestHQ/chaos-terminal` | [`#230`](https://github.com/AutomatestHQ/chaos-terminal/issues/230) | `<= 48 KiB` mTLS receipt HUD badge spoke |
| Wave 2 | `[ARC-HUB-E1]` | `MohabMohie/chaos-hub` | [`#225`](https://github.com/MohabMohie/chaos-hub/issues/225) | AG-UI 1.0 `.patch.json` delta and drift review plane |
| Wave 3 | `[ARC-DOC-E1]` | `ShaftHQ/shafthq.github.io` | [`#1454`](https://github.com/ShaftHQ/shafthq.github.io/issues/1454) | Portal architecture guide and zero-CLS dual-theme SVGs |

## Security, license, and egress firewalls

| Surface | Status | Policy |
| :--- | :--- | :--- |
| `CC-BY-NC-SA-4.0` icon marks (for example Vue.js in `simple-icons`) | Blocked | Excluded from generated diagrams and bundles |
| Remote `archify.si` 24-hour update polling | Blocked | Zero background phone-home telemetry |
| `npx -y skills@latest` unpacked skill bloat | Blocked | Opt-in `+0 B` L1 add-on packaging only |
| Remote `image/svg+xml`, IPv6 `%zone_id`, and RFC1918 icon URLs | Blocked | Airgapped local asset resolution only |

## Target contract schema (Wave ARC)

Validate generated drift configs against this baseline before wiring CI gates in [`AutomatestHQ/chaos-engine#1330`](https://github.com/AutomatestHQ/chaos-engine/issues/1330):

```json
{
  "wave": "ARC",
  "status": "tracked",
  "gates": [
    "single_svg",
    "finite_svg",
    "orthogonal_arrows",
    "label_route_clearance",
    "relationship_crossings",
    "relationship_corridors",
    "container_border_runs",
    "route_rhythm",
    "legend_clearance"
  ],
  "svg_scene_direction": "ltr",
  "storage_key_format": "sha256(spec_id):sha256(artifact)",
  "baseline_file": "findings.baseline.json",
  "run_file": "findings.run.json",
  "invalid_threshold_exit_code": 2,
  "max_approvals": 1,
  "include_raw_source_snippets": false
}
```

## Related

- [Commercial-safe vector and ML pipeline](/chaos/guides/commercial-safe-vector-and-ml-pipeline)
- [Collage explainer and plugin firewall](/chaos/guides/collage-explainer-and-plugin-firewall)
- [Security crosswalk](/chaos/reference/security-crosswalk)
