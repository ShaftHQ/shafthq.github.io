# Hybrid deterministic and diff-falsified code review pipeline

Deterministic 6-gate file selection, coupled-file bundling, stackable 4-layer rules, two-stage zero-token static plus 65K-clamped agentic review, and asymmetric diff-only falsification.

Canonical HTML: https://docs.automatest.org/chaos/agents/hybrid-deterministic-code-review-pipeline
Hub Index: https://docs.automatest.org/llms.txt

# Hybrid deterministic and diff-falsified code review pipeline

> **Status:** Wave `OCR` runtime contracts on this page are **tracked** (not yet live across all spokes) in [`AutomatestHQ/chaos-engine#1338`](https://github.com/AutomatestHQ/chaos-engine/issues/1338) and [`AutomatestHQ/shaft#8684`](https://github.com/AutomatestHQ/shaft/issues/8684).

Across **Chaos Engine**, **Chaos Cut**, **Chaos Control**, **Chaos Terminal**, **Chaos Hub**, **SHAFT Engine**, **Automatest**, and **One More Game**, Wave `OCR` separates deterministic engineering constraints from bounded LLM reasoning (clean-room patterns inspired by `alibaba/open-code-review` `Apache-2.0` and `arXiv:2608.09290`, `0` copied lines) with `+0 B` L1 prompt growth.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/ocr-hybrid-review-dark.svg"
    alt="Hybrid deterministic and diff-falsified code review pipeline (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/ocr-hybrid-review-light.svg"
    alt="Hybrid deterministic and diff-falsified code review pipeline (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Nine-repository execution ledger

| Seq | Epic ID | Layer | Repository | Tracking Issue | Planned responsibility |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 01 | `[OCR-CE-E1]` | Tier 1 | `AutomatestHQ/chaos-engine` | [`#1338`](https://github.com/AutomatestHQ/chaos-engine/issues/1338) | 6-gate selector, rule injection scrubber, Git `--`, 65K KV clamp (`<= 48,000` tok) |
| 02 | `[OCR-CUT-E1]` | Tier 1 | `AutomatestHQ/chaos-cut` | [`#87`](https://github.com/AutomatestHQ/chaos-cut/issues/87) | Zero-token Formula v9.3 `alimiter` / `rim_yellow_mean <= 2.0` and POSIX path checks |
| 03 | `[OCR-OMG-E1]` | Tier 2 | `AutomatestHQ/omg-brain` | [`#31`](https://github.com/AutomatestHQ/omg-brain/issues/31) | Egyptian Arabic `<bdi dir="ltr">` shaping and OMG rule overlay (**One More Game**) |
| 04 | `[OCR-ATB-E1]` | Tier 2 | `AutomatestHQ/automatest-brain` | [`#67`](https://github.com/AutomatestHQ/automatest-brain/issues/67) | Caliber v2.0 `#005596` / `#C4162A` surface partition checks (**Automatest**) |
| 05 | `[OCR-CTL-E1]` | Tier 2 | `AutomatestHQ/chaos-control` | [`#251`](https://github.com/AutomatestHQ/chaos-control/issues/251) | `CE-SC11` fence, `CodeReviewAndAutofixLease` (`MAX_APPROVALS = 1`), `0600` undo, `127.0.0.1` viewer |
| 06 | `[OCR-SH-E1]` | Tier 2 | `AutomatestHQ/shaft` | [`#8684`](https://github.com/AutomatestHQ/shaft/issues/8684) | Zero-token `static WebDriver` race, `Thread.sleep`, and locator rules (`+0` Maven deps) |
| 07 | `[OCR-CT-E1]` | Tier 2 | `AutomatestHQ/chaos-terminal` | [`#236`](https://github.com/AutomatestHQ/chaos-terminal/issues/236) | `<= 48 KiB` UTF-8 codepoint-safe mTLS review digest (`0 SIGWINCH`) |
| 08 | `[OCR-HUB-E1]` | Tier 2 | `MohabMohie/chaos-hub` | [`#231`](https://github.com/MohabMohie/chaos-hub/issues/231) | Federated merge-base gate blocking PR-head rule tampering + `INV-03` AG-UI digest |
| 09 | `[OCR-DOC-E1]` | Tier 3 | `ShaftHQ/shafthq.github.io` | [`#1461`](https://github.com/ShaftHQ/shafthq.github.io/issues/1461) | Docs portal guide, zero-CLS dual-theme SVGs, and contract test |

## Planned 6-gate pipeline and hazard remediations

1. **6-gate deterministic file selector and untracked quarantine (`Chaos Engine`, `Chaos Control`):** Evaluates `binary -> secret_exclude (non-overridable CWE-798) -> untracked_quarantine -> user_exclude -> user_include -> unsupported_ext / default_path / 80% token cap` across `workspace`, `--from/--to`, `--commit`, zero-token `--preview`, and Git-less `scan` audits. Forces `--` (`--end-of-options`) and `-c submodule.recurse=false` on Git invocations, deduplicates staged-delete/untracked-recreate collisions, and emits `NO_REVIEWABLE_FILES` instead of silent zero-file green exits.
2. **Semantic coupled-file bundling, 4-layer rule stacking, and 65K KV clamping (`Chaos Engine`, `Chaos Cut`, `SHAFT Engine`):** Merges `< 200`-line deltas and groups coupled implementation, test, schema, Remotion `.tsx`, caption, and `.properties` files into `<= 10`-file bundles with a `100%` file-coverage ledger (`reviewed` or `skipped` with reason). Stacks `core-security + language + repo-architecture + brand-overlay` rules behind an `O_NOFOLLOW` prompt-injection firewall and clamps local 65K endpoints to `<= 48,000` prompt tokens, failing closed with `TRUNCATED_REASONING_BUDGET` on `finish_reason == "length"`.
3. **Two-stage static recall recovery and asymmetric diff-only falsification (`SHAFT Engine`, `Chaos Cut`, `Automatest`, `One More Game`):** Runs zero-token deterministic rules first (capturing parallel `static WebDriver` races, `Thread.sleep`, Formula v9.3 `alimiter level=0` and `rim_yellow_mean <= 2.0`, Caliber v2.0 surface partitions, and `<bdi dir="ltr">` shaping), then re-anchors LLM findings against diff hunks (`ReLocateComment`) and filters false positives through a diff-only falsifier (`4.69x` precision / `14.7x` fewer tokens reported in `arXiv:2608.09290`).
4. **Single-approval autofix lease and mobile mTLS digest (`Chaos Control`, `Chaos Hub`, `Chaos Terminal`):** Gates autofixes behind `CodeReviewAndAutofixLease` (`MAX_APPROVALS = 1`, `0600` shadow undo), blocks PR-head rule/MCP/`.gitattributes` overrides and unpinned `npx skills add` installs (`CE-SC11`), streams `INV-03` AG-UI 1.0 review digests, and exports secret-scrubbed `<= 48 KiB` mTLS 1.3 frames with `0` `SIGWINCH` PTY resizes.

```json
{
  "wave": "OCR",
  "status": "tracked",
  "autofix_lease": "CodeReviewAndAutofixLease",
  "max_approvals": 1,
  "local_65k_prompt_cap_tokens": 48000,
  "truncation_error": "TRUNCATED_REASONING_BUDGET",
  "zero_files_status": "NO_REVIEWABLE_FILES",
  "merge_delta_lines_lt": 200,
  "max_files_per_bundle": 10,
  "rule_layers": ["core-security", "language", "repo-architecture", "brand-overlay"],
  "supply_chain_fence": "CE-SC11",
  "mtls_digest_max_kib": 48
}
```

## Related

- [Stateless review, PoC security, and reachability](/chaos/agents/stateless-review-poc-security-and-reach)
- [Contrastive creative QC](/chaos/agents/contrastive-creative-qc)
- [Clean-room agentic diagramming and drift gates](/chaos/guides/clean-room-agentic-diagramming-and-drift)
