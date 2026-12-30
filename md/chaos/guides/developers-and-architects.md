# Guide for developers and architects

Use Graphify AST queries, architect replanning, ponytail minimal diffs, and fresh-context adversarial review during daily engineering.

Canonical HTML: https://docs.automatest.org/chaos/guides/developers-and-architects
Hub Index: https://docs.automatest.org/llms.txt

# Guide for developers and architects

Chaos Engine enforces a research-before-edit loop: query `Graphify` and `MemPalace` before reading broadly, scope changes tightly with `ponytail`, and close every task with a fresh-context adversarial review.

## Retrieve before broad search

```bash
python3 .chaos-engine/tool.py retrieve --query "OrderController" --project .
python3 .chaos-engine/tool.py graphify query "OrderController"
```

## Two-strike architect escalation

After two failed attempts on a single bug or hypothesis, stop patching and record an architectural replan receipt:

```bash
python3 .chaos-engine/tool.py architect replan --rca "Schema mismatch between worker and client" --plan feat-checkout
```

## Related

- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
- [Hooks and lifecycle](/chaos/reference/hooks-and-lifecycle)
- [Single-page AI agent contract](/chaos/agents/)
