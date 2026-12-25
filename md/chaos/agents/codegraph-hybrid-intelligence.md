# Clean-Room CodeGraph & ChaosBrain Hybrid Intelligence

Architecture for clean-room polyglot code-graph impact slicing, 2.25 chars/token L0-L2 residual-context compaction, and telemetry firewalling across the 6-repo Chaos ecosystem.

Canonical HTML: https://docs.automatest.org/chaos/agents/codegraph-hybrid-intelligence
Hub Index: https://docs.automatest.org/llms.txt

# Clean-Room CodeGraph & ChaosBrain Hybrid Intelligence

Wave `CGR` integrates clean-room polyglot code-graph impact slicing inspired by the MIT-licensed upstream design study (`colbymchenry/codegraph`, `0` copied source lines; `main @ 7e146f14258673120bc8bbe4c52489c9c3fbb6c3`, `v1.6.7 @ 1dd70eb2f9987e2110f8962557f467f6107a94ae`) across six Chaos repositories and this documentation portal.

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/codegraph-cleanroom-pipeline.svg"
    alt="Four-stage clean-room CodeGraph and ChaosBrain hybrid intelligence pipeline across polyglot scan, provenance weighting, L0 to L2 slicing, and PoRC single-tool MCP gating"
    width="780"
    height="272"
    style={{width: '100%', maxWidth: '780px', height: 'auto', aspectRatio: '780 / 272', display: 'block'}}
  />
</figure>

## Six-Repository Architecture

| Repository | Authoritative Module | Responsibility & Key Symbols |
| :--- | :--- | :--- |
| `AutomatestHQ/chaos-engine` | `harness/skills/explore/scripts/codegraph_cleanroom_governor.py` | Clean-room governor (`build_progressive_slice`, `compact_residual_payload`, `estimate_codegraph_tokens`, `evaluate_wal_valve`, `check_step_aside_lease`, `open_graph_readonly_zero_write`, `detect_borrowed_worktree_index`, `audit_external_codegraph_config`). |
| `AutomatestHQ/shaft` | `shaft-mcp/src/main/java/com/shaft/mcp/CodeGraphRouteBridgeImpactSlicer.java` | Pure-JDK (`+0` deps) route, React Native/WebView bridge, and PageObject impact slicer (`CHARS_PER_TOKEN = 2.25`, `L0 = 600`, `L1 = 2200`, `L2 = 5500`, `DEFAULT_RELEVANCE_FLOOR = 0.25`). |
| `AutomatestHQ/chaos-control` | `core/codegraph_phase0_guard.py` | Phase-0 execution guard (`MAX_APPROVALS = 1`, `verify_and_open_readonly_codegraph`, `evaluate_step_aside_and_wal_health`, `fence_borrowed_worktree_graph`, `enforce_phase0_codegraph_policy`). |
| `AutomatestHQ/chaos-terminal` | `scripts/codegraph_mesh_hud_probe.py` | mTLS mesh HUD seqlock probe (`MAX_SEQLOCK_LOADS = 5`, `CTX_HIGH_RATIO = 0.70`, `WAL_RATIO_CAP = 0.25`, `GREEN_GRAPH_SYNCED`, `BLUE_STEP_ASIDE_REINDEXING`, `AMBER_BORROWED_WORKTREE_OR_CTX_HIGH`, `RED_GRAPH_QUARANTINED`). |
| `AutomatestHQ/chaos-cut` | `shared/scripts/codegraph_remotion_impact_gate.py` | Cross-language Remotion `.tsx`, brand SVG, and Python audio blast-radius gate (`build_remotion_dependency_graph`, `compute_episode_blast_radius`, `detect_import_cycles`, `compact_studio_slice`). |
| `MohabMohie/chaos-hub` | `chaoshub/services/codegraph_telemetry_and_porc_guard.py` | PoRC single-tool MCP policy (`SINGLE_TOOL_DEFAULT = "codegraph_explore"`), residual-context FinOps meter (`COMPACTION_OCCUPANCY_THRESHOLD = 0.25`), partial-graph quarantine (`DEFAULT_MAX_UNRESOLVED_RATIO = 0.20`), and AG-UI 1.0 lifecycle projector. |

## Calibrated `L0`-`L2` Residual-Context Economics

Using a conservative **`2.25` chars/token** calibration (`ceil(len / 2.25)`) for mixed code and identifiers prevents silent window overflow while keeping retained graph state compact:

| Tier | Token Budget | Character Cap (`2.25x`) | Contents |
| :--- | ---: | ---: | :--- |
| `L0` | `600` | `1,350` | Compact `< 40`-token residual anchor receipts (`<path>::<sym>@L<s>-L<e>#sha256:<12hex>`), completeness flag (`complete` \| `partial`), and escalation verdict. |
| `L1` | `2,200` | `4,950` | Ranked impact slice with provenance weights (`EXTRACTED 1.0`, `BRIDGE 0.85`, `HEURISTIC 0.65`) and `0.25` relevance floor. |
| `L2` | `5,500` | `12,375` | Deep cross-layer trace packet used only when an impact edge reaches mandatory gates or unresolved dynamic locators. |

When retained graph occupancy reaches **`>= 25%`** of the active model window (`DEFAULT_WINDOW_TOKENS = 200_000`), `meter_session_residual_context` triggers L0 compaction (`compact_residual_payload`, `within_40_tok_budget`) so older slices collapse to deterministic SHA-256 anchors instead of compounding across turns.

## Governor CLI & Locks

```bash
# Estimate token budget, scan codegraph safety, audit host config, and inspect WAL valve
python3 harness/skills/explore/scripts/codegraph_cleanroom_governor.py tokens --help
python3 harness/skills/explore/scripts/codegraph_cleanroom_governor.py scan --help
python3 harness/skills/explore/scripts/codegraph_cleanroom_governor.py audit-config --file mcp.json
python3 harness/skills/explore/scripts/codegraph_cleanroom_governor.py wal-status --help
```

Step-aside coordination honors `writer.pid`, `rebuild.pid`, and `index.lock` with a `64 MiB` WAL soft cap (`0.25` ratio cap) and read-only SQLite access (`?mode=ro`, `PRAGMA query_only=ON`).

## Six Firewalled Upstream Hazards

1. **Residual-context bloat (`#1500`)**: Mitigated via `compact_residual_payload` and `< 40`-token SHA-256 anchor receipts.
2. **Symlink traversal & FIFO hang (`#3309`, CWE-59)**: Mitigated with `O_NOFOLLOW` / `LinkOption.NOFOLLOW_LINKS`, `S_ISREG` / `isRegularFile()`, and non-blocking checks prior to read.
3. **Unreadable build/output directory crashes (`#3868`)**: Mitigated by skipping `target`, `build`, `out`, `node_modules`, and unreadable paths with `os.walk` error handlers and diagnostic records.
4. **Silent partial graphs (`#3867`)**: Mitigated with explicit `completeness` flags (`complete` \| `partial`) and detail tags (`PARTIAL_DYNAMIC_IMPORTS`, `PARTIAL_UNRESOLVED_DYNAMIC_LOCATORS`, `PARTIAL_QUARANTINED`).
5. **Multiline import truncation (`#3858`) & OOM worker drift (`#3853`)**: Mitigated by bounded streaming parsing and fail-closed quarantine when unresolved ratios exceed `0.20`.
6. **Outbound telemetry & tool-surface creep**: Mitigated by single-tool exposure (`codegraph_explore`), blocking `autoAllow` `mcp__codegraph*` rules, enforcing `DO_NOT_TRACK=1`, `CODEGRAPH_TELEMETRY=0`, `CODEGRAPH_NO_UPDATE_CHECK=1`, rejecting `tree-sitter-erlang` and shell-pipe installers, and blocking `telemetry.getcodegraph.com` and `getcodegraph.com/api/waitlist`.

## Related

- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
- [NVMe KV tiering and CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
- [Local inference compositor](/chaos/agents/local-inference-compositor)
- [Daemonless MCP policy and code intelligence](/chaos/guides/daemonless-mcp-policy-and-code-intel)
