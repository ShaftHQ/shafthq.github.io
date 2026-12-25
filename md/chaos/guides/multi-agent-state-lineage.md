# Multi-agent state lineage, replay fixtures, and Stack-1 SPDX/CVE firewall

Reference for explicit reads/writes state slices, fork-from-sequence lineage, deterministic replay fixtures, static-vs-dynamic prompt-prefix caching, lossless tool-output spilling, and Stack-1 CVE defenses.

Canonical HTML: https://docs.automatest.org/chaos/guides/multi-agent-state-lineage
Hub Index: https://docs.automatest.org/llms.txt

The `[MAO-*]` architecture brings deterministic state-slice lineage, prompt-prefix cache stability, lossless tool-output spilling, and tag-subscribed SOP routing to **ChaosEngine**, **ChaosHub**, and **SHAFT**, backed by a five-repository clean-room SPDX and CVE firewall (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/mao-state-lineage-replay-light.svg"
    alt="Multi-Agent State Lineage, Replay Fixtures and Stack-1 Firewall Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/mao-state-lineage-replay-dark.svg"
    alt="Multi-Agent State Lineage, Replay Fixtures and Stack-1 Firewall Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Stack-1 clean-room disposition and SPDX/CVE firewall

Five multi-agent orchestration repositories were audited statically in clean-room mode before selecting the patterns adopted into Automatest:

| Studied upstream pin | License | Verdict | Adopted pattern / rejected trap |
| :--- | :--- | :--- | :--- |
| `apache/burr` (`v0.43.0-incubating @ ab3a8f24f21d`) | `Apache-2.0` | Adopted patterns | Explicit `reads`/`writes` state slices, `fork_seq_no` lineage, state diffs, and `2,000`-char preview cap; unauthenticated loopback `/mcp` rejected |
| `Eigenwise/atomic-agents` (`v2.16.3 @ 5aaa1f0c0efb`) | `MIT` | Adopted patterns | Static-vs-dynamic prompt-prefix split and `v2.16.1` symmetric trace redaction; `litellm`/`instructor`/`textual` dependencies rejected |
| `camel-ai/camel` (`v0.2.90 @ 7e3ff3b41f71`) | `Apache-2.0` | Adopted patterns + firewall | Subtask failure-recovery metadata and lossless spill (`#3376`); unapproved `CodeExecutionToolkit`/`SubprocessInterpreter` RCE (`CVE-2026-51857`) blocked |
| `FoundationAgents/MetaGPT` (`v0.8.1 @ 11cdf466d042`) | `MIT` | Adopted patterns + firewall | Tag-subscribed typed SOP artifact routing; `Terminal.run_command` injection (`CVE-2026-5972`) and unpatched `eval()` injection (`CVE-2026-6110`) blocked |
| `metauto-ai/GPTSwarm` (`v0.1.0 @ c23a827f561c`) | `MIT` | **100% Rejected** | `numpy 1.x` bit-rot and stochastic RL `EdgeOptimizer` runtime graph mutation violate deterministic `MAX_APPROVALS = 1` execution |

## 2. Explicit `reads`/`writes` lineage and PG16 fork/diff replay

In `MohabMohie/chaos-hub` (`migrations/018_durable_workflows_locks_and_lineage.sql` and `chaoshub/api/batch_b.py`), every durable workflow step records its declared `reads`, `writes`, and `state_snapshot` in `durable_operation_outputs`. Operators inspect state evolution and fork deterministic replays from any sequence point:

- **`GET /api/v1/workflows/{workflow_uuid}/diff`:** Computes RFC 6902 state diffs across step sequences with a hard `MAX_PREVIEW_CHARS = 2000` preview cap (`chaoshub/services/batch_b_w6.py`).
- **`POST /api/v1/workflows/{workflow_uuid}/fork`:** Creates a child workflow linked via `parent_workflow_uuid` and `fork_seq_no` so regression fixtures replay from an exact historical checkpoint without mutating parent history.
- **`POST /api/v1/sop/artifacts` & `GET /api/v1/sop/artifacts`:** Routes typed SOP artifacts by subscribed tag in `sop_tag_artifacts`, replacing chatty `O(N^2)` multi-agent broadcasts.

```bash
# Inspect state diffs for a workflow run and fork a deterministic replay at seq_no=4
curl -sS "https://chaoshub.example.internal/api/v1/workflows/0194b8c0-7a1d-7f2a-9c41-2d8e4b6a1f00/diff?from_seq=1&to_seq=4" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}"

curl -sS -X POST "https://chaoshub.example.internal/api/v1/workflows/0194b8c0-7a1d-7f2a-9c41-2d8e4b6a1f00/fork" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{"fork_seq_no": 4, "workflow_name": "pr-verification-replay"}'
```

In `AutomatestHQ/shaft`, browser contract and HAR replay are shipped via `BrowserContractReplay` and `HarReplayRules`. Deterministic step-diff replay fixture export (tracked in `AutomatestHQ/shaft#8580` alongside remaining open items in `AutomatestHQ/shaft#8571`) is not yet shipped as a Java API on `shaft` `main` and runs server-side through the ChaosHub JSON diff and fork endpoints above.

## 3. Static-vs-dynamic prompt-prefix caching and lossless tool spill

Two `AutomatestHQ/chaos-engine` orchestration modules prevent cache thrashing and lossy truncation:

- **Static-vs-dynamic prompt splitting (`scripts/orchestration/prompt_prefix_builder.py`):**
  - `build()` concatenates static sections and alphabetically sorted `canonical_tools_json(tools)` before appending `## dynamic`, returning a stable `prefix_sha256`.
  - `lint_prefix_determinism()` flags volatile ISO timestamps, UUIDs, `/tmp/` paths, `pid=` counters, and unsigned thought blocks that bust prompt caches.
  - `lint_cache_breakpoints()` enforces at most `4` `cache_control` breakpoints, a `20`-block lookback window, per-family token floors (`haiku: 4096`, `gemini: 2048`, `sonnet`/`opus`/`gpt: 1024`), and `5m` vs `1h` TTL selection.
  - `evaluate_warm_prefix_switch()` applies the break-even theorem before switching a warm loop to a cheaper model.
- **Lossless tool-output spill (`scripts/orchestration/tool_output_spill.py`):**
  - Keeps the trailing `WINDOW_M = 10` turns byte-immutable for cache hits, spilling outputs over `LIMIT = 2000` characters to private SHA-256 files (`0600`) with a 160-char preview (`PREVIEW = 160`) and head/tail pointers.
  - `rehydrate_spill(spill_dir, digest, start_line, max_lines)` slices spilled outputs back on demand under strict 64-hex and symlink containment checks, avoiding the lossy truncation regression documented in `camel #3376`.

```python
from pathlib import Path
from scripts.orchestration.prompt_prefix_builder import Section, build
from scripts.orchestration.tool_output_spill import rehydrate_spill

assembled = build(
    [Section("policy", "Enforce MAX_APPROVALS = 1 and strict JSON state.")],
    dynamic_context="Current task: verify workflow diff endpoint",
)
print(assembled["prefix_sha256"])
```

## 4. Symmetric trace redaction and RCE firewalls

:::warning Symmetric redaction on failed tool calls
When `hide_inputs=True` and `hide_outputs=False`, returning an exception trace from a failed tool call can echo hidden input arguments back into logs (`atomic-agents v2.16.1`). Run `scripts/security/trace_redactor.py` symmetrically across both success and exception paths.
:::

`scripts/security/ce_sc12_supply_chain_lint.py` scans Python orchestration code via AST checks (`_eval_exec_model`) so `eval()` / `exec()` code injection (`CVE-2026-6110`) and unapproved subprocess execution bridges (`CVE-2026-51857`, `CVE-2026-5972`) fail CI before merge.

## Related

- [PG16 JSONB durable agent workflows and typed state graphs](/chaos/guides/postgres-durable-agent-workflows)
- [Agent memory architecture, bounded MemFS, and zero-pickle GEPA](/chaos/guides/agent-memory-and-prompt-compilation)
- [Event-sourced agent state and 5-pattern stuck-loop breakers](/chaos/guides/event-sourced-agents-and-stuck-detection)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
