# Runtime tool CLI reference (tool.py)

Complete command reference for .chaos-engine/tool.py including retrieve, graphify, mempalace, plan, job, checkpoint, architect, and pre-done.

Canonical HTML: https://docs.automatest.org/chaos/reference/runtime-tool-cli
Hub Index: https://docs.automatest.org/llms.txt

# Runtime tool CLI reference (`tool.py`)

`tool.py` provides the local context, planning, durable execution, and verification commands shared across all 10 AI hosts.

## Context and store commands

| Command | Purpose |
| :--- | :--- |
| `tool.py retrieve [--store memory\|mempalace\|graphify] QUERY` | Two-store retrieval before broad file search |
| `tool.py graphify query QUERY` | Query AST symbol and call-graph index |
| `tool.py mempalace search QUERY` | Search episodic conversation and session memory |
| `tool.py stores refresh [--if-stale]` | Rebuild stale local stores |
| `tool.py stores status` | Inspect Graphify, MemPalace, and Memory store health |
| `tool.py env-memory [--tools a,b]` | Surface `MEMORY.md` entries matching current OS and tools |
| `tool.py kb build-kb \| impact QUERY \| lint` | Build and query code-backed domain knowledge base |

## Planning, jobs, and review gates

| Command | Purpose |
| :--- | :--- |
| `tool.py plan new\|show\|step\|edit\|approve\|gate\|watch` | Manage visual checklists and approval gates |
| `tool.py job start\|status\|wait\|resume\|stop\|checkpoint` | Supervise long-running background commands |
| `tool.py checkpoint` / `tool.py resume` | Hand off state across 35-minute session caps |
| `tool.py architect replan --rca "..."` | Record two-strike architectural root-cause replan |
| `tool.py pre-done REPORT.md [--json]` | Run mechanical done gate and parity checks |
| `tool.py intake REF [--seed-plan]` | Convert issue or spec into a bounded task plan |
| `tool.py supply-chain pin \| provenance` | Verify SHA-256 hashes and external skill provenance |
| `tool.py local-runtime verify \| budget` | Verify OpenAI-compatible local model runtimes |
| `tool.py guide-video FLOW.yaml` | Record deterministic `ce-web-flow/v1` guide videos |
| `tool.py ce-version check \| read` | Verify the harness `VERSION` file |

## Example retrieval and plan flow

```bash
python3 .chaos-engine/tool.py retrieve "handleCheckout" --project .
python3 .chaos-engine/tool.py stores status
```

## Related

- [Installer CLI reference](/chaos/reference/installer-cli)
- [Hooks and lifecycle](/chaos/reference/hooks-and-lifecycle)
- [Single-page AI agent contract](/chaos/agents/)
