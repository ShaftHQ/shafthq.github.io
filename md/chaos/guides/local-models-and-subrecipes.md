# Local 7B-32B models, Architect-Editor isolation, and signed sub-recipes

Engineering guide for quantized 7B-32B GGUF edit-format routing (whole vs method vs diff), the n_ctx >= 8192 law, Architect-Editor stage isolation, import-diff and python3 -P linter firewalls, and Ed25519-signed non-nesting declarative sub-recipes.

Canonical HTML: https://docs.automatest.org/chaos/guides/local-models-and-subrecipes
Hub Index: https://docs.automatest.org/llms.txt

The `[AGB-*]` local-model and recipe architecture keeps quantized `7B–32B` `llama.cpp` and Ollama coding runs reliable within `<= 4,740 MiB` workstation VRAM by enforcing `n_ctx >= 8192`, routing small models to `whole`/`method` edits instead of fragile unified diffs, separating `Architect -> Editor` stages, and validating signed non-nesting sub-recipes before spawn (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/agb-local-models-subrecipes-light.svg"
    alt="Local-Model Edit-Format Routing, n_ctx 8192 Law, Architect-Editor Isolation, and Signed Sub-Recipes (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/agb-local-models-subrecipes-dark.svg"
    alt="Local-Model Edit-Format Routing, n_ctx 8192 Law, Architect-Editor Isolation, and Signed Sub-Recipes (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. The `n_ctx >= 8192` law (preventing silent truncation)

Default `2,048`-token Ollama and `llama.cpp` context windows silently drop system instructions and tool schemas as soon as a file read or test log enters the prompt. Both **ChaosEngine** and **SHAFT** enforce an `8,192`-token floor fail-closed:

- **ChaosEngine (`harness/runtime/local_writer_health.py`):** `MIN_N_CTX = 8192` and `require_n_ctx(n_ctx)` raise `ValueError("CE_LOCAL_CTX_TOO_SMALL")` below `8,192`. `select_rung(fixture)` also escalates to the `paid` rung when generation speed drops below half of `benchmark_tok_s` or `swap_free < 0.10`.
- **SHAFT MCP (`shaft-mcp/.../LocalModelEditPolicy.java`):** `requireContextWindow(int configuredNumCtx)` throws `IllegalStateException` when `configuredNumCtx < MIN_NUM_CTX` (`8_192`).

:::info Upstream SHAFT tracking status
`LocalModelEditPolicy.java` is shipped on `AutomatestHQ/shaft` `main` (`+0` Maven runtime dependencies), while broader Wave SH-W4 Autobot router wiring remains tracked in open epic [AutomatestHQ/shaft#8541](https://github.com/AutomatestHQ/shaft/issues/8541).
:::

## 2. Quantized `7B–32B` edit-format routing matrix

Small quantized models frequently corrupt unified diff line numbers on short files. `LocalModelEditPolicy.selectEditFormat(int modelBillions, int targetLineCount)` routes edits deterministically, while `ChaosEngine` guards diff application and `ChaosHub` tracks first-pass lint yield:

| Model Class | Target File Length | Routed Format | Backing Enforcement |
| :--- | :--- | :---: | :--- |
| Local quantized `<= 32B` (`7B`, `14B`, `32B`) | `<= 350` lines (`MAX_WHOLE_FILE_LINES`) | `whole` | Full-file replacement avoids line-offset drift |
| Local quantized `<= 32B` | `> 350` lines | `method` | Scoped method/block edit keeps output inside KV budget |
| Frontier / `> 32B` | Any | `diff` | Unified patch checked by `harness/runtime/safe_patch.py` (`AmbiguousHunk` raises `CE_AMBIGUOUS_HUNK` if a hunk matches `!= 1` location) |

Track real-world malformed-patch and first-pass lint rates per `(model_id, quant, n_ctx, edit_format)` through ChaosHub `POST /api/v1/telemetry/edit-format` (`edit_format_yield_metrics` table in PG16 migration `014_skill_recipe_registries_actcache_and_access_audit.sql`, `CHECK (edit_format IN ('whole', 'udiff', 'diff'))`).

## 3. `Architect -> Editor` isolation, import-diff firewall, and `python3 -P`

:::warning Reject mid-session `LeadWorker` turn-counter model switching
Swapping models mid-thread on a fixed turn counter (`Goose#8221`) busts prompt-prefix KV caches and leaks planning prose into patch generation. Always run **Architect** (planning/spec) and **Editor** (bounded file mutation) as separate isolated stages.
:::

Three deterministic guards harden the Editor stage:

- **Import-diff firewall (`Aider#5058`, `LocalModelEditPolicy.unauthorizedNewImports`):** Compares imports before and after a generated Java edit. Newly added `java.lang.Runtime`, `java.lang.ProcessBuilder`, `java.lang.reflect`, or `javax.script` imports are denied unconditionally; only safe JDK packages (`java.util`, `java.time`, `java.math`, `java.nio.charset`, `java.util.regex`), `com.shaft.*`, and caller-supplied `allowedPrefixes` pass static preflight. (Static guard only—never replaces OS sandboxing.)
- **ACP `json_schema` preflight (`Goose#11296`, `LocalModelEditPolicy.supportsJsonSchema`):** Fails fast on turn 1 if an ACP bridge does not advertise `json_schema` capability rather than burning retries on malformed structured output.
- **CWD-decoy-proof Python linters (`Aider#6057`, `harness/runtime/proc_utils.py`):** `python_safe_argv()` and `python_safe_env()` launch Python linters and tools with `-P` (`PYTHONSAFEPATH=1`) so an untrusted repository containing a malicious `./json.py` or `./typing.py` cannot hijack stdlib imports during lint checks.

```python
from runtime.local_writer_health import require_n_ctx, select_rung

assert require_n_ctx(8192) == 8192
assert select_rung({"n_ctx": 4096})["rung"] == "paid"
print("Local n_ctx gate verified")
```

## 4. Signed non-nesting declarative `sub_recipes` and pre-spawn security

Declarative workflow recipes stay flat and verified before any subprocess spawns:

- **Non-nesting depth cap (`signed_recipes`, PG16 migration `014`):** `POST /api/v1/recipes` enforces `sub_recipes_depth BETWEEN 0 AND 1` (at most one level of declarative sub-recipes; recursive nesting is rejected), requires an Ed25519 signature (`signature_b64`, failing `HTTP 503` if no policy signer is configured), and binds the recipe to its `bundle_sha256`.
- **Pre-spawn manifest scanner (`Goose#10325`, `chaoshub/services/batch_a_governance.py`):** `_scan_recipe_manifest()` walks every extension entry and `retry.on_failure` hook (bounded by `_MAX_RECIPE_WALK_DEPTH`), returning `HTTP 422` if any entry contains raw secrets (`sk-*`, API keys) or shell downloaders such as `/usr/bin/curl`.

```bash
# Publish and verify a signed declarative recipe in ChaosHub
curl -sS -X POST "https://chaoshub.example.internal/api/v1/recipes" \
  -H "Authorization: Bearer ${CHAOSHUB_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "manifest": {
      "name": "shaft-unit-repair",
      "sub_recipes": [{"name": "compile-check", "command": "mvn -B -ntp test-compile"}]
    }
  }'
```

## Related

- [OpenCode V1/V2 dual-plugin, zero-port ACP, and ZDR hardening](/chaos/guides/opencode-v2-acp-and-hardening)
- [Self-hosted PG16 LLM gateway, episodic DICL, and eval-driven CI](/chaos/guides/llm-gateway-episodic-dicl-and-eval-ci)
- [Zero-token cached AI self-healing and generation-fenced ARIA snapshots](/shaft/guides/cached-ai-self-healing-and-aria-snapshots)
- [Daemonless MCP policy, Cedar arg_* flattening, and zero-pickle code intelligence](/chaos/guides/daemonless-mcp-policy-and-code-intel)
