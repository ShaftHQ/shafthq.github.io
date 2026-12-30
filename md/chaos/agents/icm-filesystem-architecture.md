# ICM filesystem architecture across Chaos and SHAFT

Clean-room assimilation of Interpretable Context Methodology (arXiv:2603.16021v2) across ChaosEngine, SHAFT, ChaosControl, ChaosTerminal, ChaosCut, and ChaosHub with disk-only stage verification and <= 8,000-token step loads.

Canonical HTML: https://docs.automatest.org/chaos/agents/icm-filesystem-architecture
Hub Index: https://docs.automatest.org/llms.txt

# ICM filesystem architecture across Chaos and SHAFT

The **Interpretable Context Methodology (ICM)** (`arXiv:2603.16021v2`, MIT) treats the filesystem itself as the agent orchestration runtime. Instead of forwarding opaque chat histories between agents, every workflow step reads a bounded `CONTEXT.md` (`<= 8,000` tokens), writes artifacts into `stages/NN_*/output/`, and terminates with a verifiable `check.md` whose first non-empty line is `pass` or `fail: <why>`.

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/icm-five-layer-pipeline.svg"
    alt="ICM five-layer filesystem pipeline from L0 orientation through L4 disk-only check.md verification, capped at 8,000 tokens per step."
    width="780"
    height="272"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  />
</figure>

## Five-layer contract

| Layer | Canonical path | Responsibility | Token and safety invariant |
| --- | --- | --- | --- |
| L0 Orientation | `CLAUDE.md` / `AGENTS.md` | High-level workspace map and routing | Read-only entry point |
| L1 Shared rules | `_shared/` | Factory rules (Caliber v2.0 brand, voice, policies) | Immutable from stage outputs |
| L2 Stage spec | `stages/NN_*/CONTEXT.md` | Exact inputs, constraints, and step goal | `<= 8,000` tokens per step |
| L3 Product artifacts | `stages/NN_*/output/` | Per-run deliverables and human-edit gate files | Never writes into `_shared/` |
| L4 Verification | `stages/NN_*/check.md` | Deterministic first-line verdict (`pass` \| `fail: <why>`) | Disk-only source of truth |

## Cross-repository integration

- **Chaos Engine** (`harness/skills/explore/scripts/icm_workspace_engine.py`): Validates stage contracts (`verify_stage_contract(..., max_step_tokens=8000)`), detects write-scope overlaps (`check_write_scope_overlaps`), runs bounded cold-walk checks (`run_cold_walk_test`), verifies links and source quotes, and plans backup-gated restructures.
- **SHAFT** (`shaft-engine/src/main/java/com/shaft/tools/internal/icm/IcmWorkspaceContractValidator.java`): Enforces `MAX_AGENTS_LINES = 60`, `MAX_STAGE_TOKENS = 8_000`, `MAX_FILE_BYTES = 1024 * 1024`, `@AGENTS.md` pointer checks, and `Universe` classification (`LIVE`, `LEFTOVER`, `GHOST`) with `CheckVerdict` and `StageReport` records.
- **Chaos Control** (`core/icm_stage_gate_guard.py`): Enforces `MAX_APPROVALS = 1`, `MAX_STAGE_TOKENS`, `STAGE_CHECK_FAILED_HALT`, `STAGE_WRITE_SCOPE_VIOLATION`, `DO_NOT_LOAD_VIOLATION`, and `RESTRUCTURE_BACKUP_REQUIRED`.
- **Chaos Terminal** (`scripts/icm_pipeline_probe.py` with `scripts/_seqlock_probe_io.py`): Inspects ICM workspaces or `0600` even-`seq` seqlock snapshots with `O_NOFOLLOW | O_NONBLOCK | O_CLOEXEC` bounded reads (`MAX_SEQLOCK_LOADS = 5`, zero `SIGWINCH`), emitting 4-color mobile HUD badges (`GREEN_PIPELINE_PASS`, `BLUE_STAGE_IN_PROGRESS`, `AMBER_HUMAN_EDIT_GATE`, `RED_CHECK_FAILED`).
- **Chaos Cut** (`shared/scripts/icm_episode_bundle_gate.py`): Enforces `_shared/` factory isolation versus per-episode `stages/NN_*/output/`, bilingual Arabic and English Unicode normalization (`normalize_bilingual`), reversed/non-finite timestamp-range rejection, EN/AR ellipsis-cut negation-drop detection, and `_meta/keep-out.txt` blocking.
- **Chaos Hub control plane** (telemetry & governance service): Scores Context-Map process cards (`VALID_AI_LEVELS`: `L0`..`L3`, `value: 1..5`, `pain: 1..5`, `PILOT_SCORE_THRESHOLD = 8`), validates `consumes` / `produces` data-asset DAG acyclicity via Kahn's algorithm, and projects disk-backed `check.md` verdicts into **AG-UI 1.0** run-state snapshots.

## Run a local pipeline probe

Inspect an ICM workspace directory or a `0600` seqlock snapshot from Chaos Terminal:

```bash
python3 scripts/icm_pipeline_probe.py --workspace ./my-icm-workspace --status-json
python3 scripts/icm_pipeline_probe.py --snapshot /run/user/$(id -u)/chaos-icm.seqlock --status-json
```

## Upstream clean-room provenance

- `RinDig/icm-architect` (`main @ 8bc2f5610d3843b3ffa31a142effe6b6337fef3c`, MIT): workspace and process-map design methodology.
- `RinDig/Interpretable-Context-Methodology` (`main @ 02ba5d85c7871b75c7c702a2d8da6524723d53d4`, `arXiv:2603.16021v2`, MIT): reference filesystem specification.

## Related

- [Local inference compositor](/chaos/agents/local-inference-compositor)
- [Contrastive creative QC](/chaos/agents/contrastive-creative-qc)
- [NVMe KV tiering and CRAQ](/chaos/agents/nvme-kv-tiering-and-craq)
- [Local voice and dubbing](/chaos/agents/local-voice-dubbing-and-provenance)
