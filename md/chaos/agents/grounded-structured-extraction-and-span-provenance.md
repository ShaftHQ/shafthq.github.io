# Grounded Structured Extraction & Span Provenance

Clean-room order-preserving DP and density-gated LCS span grounding across Chaos Engine, SHAFT, Chaos Control, Chaos Cut, Automatest, OMG, Chaos Terminal, and Chaos Hub.

Canonical HTML: https://docs.automatest.org/chaos/agents/grounded-structured-extraction-and-span-provenance
Hub Index: https://docs.automatest.org/llms.txt

# Grounded Structured Extraction & Span Provenance

Chaos Engine and the wider Automatest ecosystem enforce **deterministic post-hoc character-interval grounding** for LLM-extracted entities, assertions, UI action targets, and studio transcript beats — re-implemented clean-room (`0` copied lines, `+0` third-party runtime dependencies) from the algorithmic principles of `google/langextract` (`v1.7.3`, `Apache-2.0`, `DOI: 10.5281/zenodo.17015089`).

<figure className="caliber-lockup-frame">
  <img
    className="caliber-only-light"
    src="/img/chaos/grounded-span-extraction-light.svg"
    alt="Wave LGX Clean-Room Grounded Structured Extraction Pipeline (Light)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    className="caliber-only-dark"
    src="/img/chaos/grounded-span-extraction-dark.svg"
    alt="Wave LGX Clean-Room Grounded Structured Extraction Pipeline (Dark)"
    width="840"
    height="310"
    loading="eager"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Core Architectural Guarantees

1. **4-Breakpoint Prefix-Cache-Pinned Prompt Layout**: Static rules, validated verbatim few-shot examples, and JSON Schema / GBNF grammars sit strictly ahead of dynamic cross-chunk lookback and chunk text, preserving `100%` KV-prefix reuse on local `llama-server` (`Qwen4-35B-A3B` + MTP) and cloud providers.
2. **Order-Preserving Monotonic DP + Bounded Density-Gated LCS**: Exact repeated mentions align monotonically via Pareto-frontier dynamic programming, while fuzzy fallback enforces `coverage >= 0.75`, `density >= 1/3`, and `n * m^2 <= 25,000,000` operations over `NFKC` and Arabic-folded comparison keys without shifting original UTF-8 `CharInterval(start, end)` offsets.
3. **Fail-Closed Hallucination Quarantine**: Empty/control strings are dropped and ungrounded LLM inferences (`char_interval == null`) are isolated in a deduplicated `quarantined` ledger rather than polluting SHAFT test verdicts, Chaos Control UI actions, or OMG Formula v9.3 `mentioned_only_logos` wordmarks.
4. **CSP-Hardened Editable HITL Review & AG-UI CAS Streaming**: Chaos Cut and Chaos Hub provide `<bdi dir="auto">` mixed Arabic-English span review with in-browser class/attribute correction, false-positive deletion, and content-addressed (`sha256`) JSONL export.

```json
{
  "wave": "LGX",
  "alignment": "monotonic-dp-with-density-gated-lcs",
  "coverageMin": 0.75,
  "densityMin": 0.3333,
  "maxLcsOps": 25000000,
  "charInterval": { "start": 0, "end": 18 },
  "ungroundedPolicy": "quarantine"
}
```

## Related

- [Agent-ready design systems, concern-routed spec governance, and Night Watch](/chaos/agents/agent-ready-design-system-and-spec-governance)
- [Agent memory and prompt compilation](/chaos/guides/agent-memory-and-prompt-compilation)
