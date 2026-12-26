# Stateless Goldfish Reviews, PoC Security Gates & Channel Reach

Wave SEG clean-room architecture uniting stateful Elephant drafting, stateless Goldfish review stages, read-only setup recommendations, SSRF-hardened channel diagnostics, and PoC-verified SARIF gates across ChaosEngine and SHAFT.

Canonical HTML: https://docs.automatest.org/chaos/agents/stateless-review-poc-security-and-reach
Hub Index: https://docs.automatest.org/llms.txt

# Stateless Goldfish Reviews, PoC Security Gates & Channel Reach

ChaosEngine separates long-context authoring from zero-conversation verification while keeping its always-loaded L1 instruction budget frozen (`+0 B` delta).

<figure style={{margin: '1.5rem 0'}}>
  <img
    src="/img/chaos/seg-cleanroom-architecture.svg"
    alt="ChaosEngine Wave SEG Clean-Room Architecture: Codebase Recommender, Channel Doctor, Elephant-Goldfish Stages 5 to 9, and PoC-Verified SARIF Gate"
    width="780"
    height="272"
    style={{width: '100%', maxWidth: '780px', height: 'auto', display: 'block'}}
  />
</figure>

## Four-Pillar Clean-Room Architecture

1. **Read-Only 5-Category Codebase Setup Recommender** — Inspects project manifests (`pyproject.toml`, `pom.xml`, `package.json`, CI workflows, and OpenAPI schemas) with `0` file mutations and emits the top `1–2` highest-impact recommendations across **MCP Servers**, **Skills**, **Hooks**, **Subagents**, and **Workflows**.
2. **Declarative Channel Doctor & SSRF-Hardened Reach** — Probes external knowledge channels via fixed package verbs (`uv`, `pipx`, `go`, `brew`), strict `[command.params]` flag allowlists (`--` literal argument boundary), `--no-playlist` `30s` shared probe budgets, host-pinned short-link redirect validation, and zero host-browser cookie reads.
3. **Elephant-Goldfish Asymmetric Review Pipeline (Stages 5–9)** — The **Elephant** drafter retains project memory and prompt-cache locality, whereas **Goldfish** reviewers run as strictly read-only, zero-conversation subagents:
   - **Stage 5 (`Initial Zoom Out`)**: YAGNI, module reuse, and false-compromise check.
   - **Stage 6 (`Comprehension Test`)**: Standalone document/script check with **zero `GoldfishContext`** so hidden assumptions surface immediately.
   - **Stage 7 (`Critic Review`)**: Adversarial failure-mode and invariant check.
   - **Stage 8 (`Intermediate Zoom Out`)**: Catches post-Critic complexity creep against Stage 5.
   - **Stage 9 (`Implementation Readiness`)** & **`Drift Report`**: Pre-execution completeness gate and read-only `{YYYY-MM-DD}_DRIFT_REPORT.md` spec-vs-code classification (`missing`, `deliberate`, `unexplained`).
4. **PoC-Verified SARIF 2.1.0 & Diff-Scoped Security Gate** — Enforces `<= 5` specialist skills per worker (operator overrides first, unknown skills fail-closed), `<server>_<tool>` MCP tool allowlists, `127.0.0.1` loopback-only viewer binds, and reproducible PoC evidence before promoting `high`/`critical` findings to release-blocking exit code `2`.

## Cross-Repository Wave `SEG` Execution Matrix

| Repository | Module / Gate | Architectural Role |
| --- | --- | --- |
| `AutomatestHQ/chaos-engine` | `seg_harness_governor.py` | Master 4-pillar governor (`+0 B` L1 delta): Goldfish Stages 5–9, 5-category recommender, channel doctor, and PoC SARIF gate. |
| `AutomatestHQ/shaft` | `SegSecurityAndSpecDriftGate.java` | Zero-dependency JDK 25 diff-scoped SARIF 2.1.0 PoC verifier (`exit 0/1/2`), loopback DAST contract planner, and spec-vs-test drift classifier. |
| `AutomatestHQ/chaos-control` | `seg_runtime_channel_and_dast_guard.py` | Offline Drive Queue Bus `MAX_APPROVALS = 1` invariant, signed DAST target scope guard, and host-pinned SSRF/cookie firewall. |
| `AutomatestHQ/chaos-terminal` | `seg_review_and_security_hud_probe.py` | `0600` `O_NOFOLLOW` seqlock 4-color Caliber v2.0 mobile HUD projection for `phone` (`0` `SIGWINCH`, loopback viewer token redaction). |
| `AutomatestHQ/chaos-cut` | `seg_studio_comprehension_and_reach_gate.py` | Stage-6 naive-viewer script comprehension, script-vs-timeline drift detector, and `--no-playlist` `30s` human-first subtitle media probe. |
| `MohabMohie/chaos-hub` | `seg_swarm_and_sarif_governance.py` | Read-only Goldfish toolset guard, Elephant-vs-Goldfish prompt-cache FinOps meter, SARIF deduplicator, and AG-UI 1.0 stage telemetry. |

## Clean-Room Permissive Attribution & Security Firewalls

| Upstream Inspiration | License | Adopted Clean-Room Pattern | Firewalled Hazards (Never Imported) |
| --- | --- | --- | --- |
| `usestrix/strix` | `Apache-2.0` | `<= 5` operator-first skill cap, `<server>_<tool>` MCP filter, diff-scoped PoC SARIF `0/1/2` gate | `app.strix.ai` Stripe agent wallets, unpinned `curl \| bash`, `0.0.0.0` viewer bind, unscoped DAST |
| `anthropics/claude-plugins-official` (`plugins/claude-code-setup/`) | `Apache-2.0` | Read-only 5-category codebase signal recommender (`0` mutations, top `1–2` picks) | Sibling proprietary `plugins/claude-security`, unpinned `@latest` MCP installs, wildcard `Bash(*)` |
| `Panniantong/Agent-Reach` & `jgalea/agent-reach` | `MIT` | TOML `[command.params]` flag allowlists, `doctor --json` probes, `b23.tv` host-pinned SSRF block, `404` vs `PLATFORM_BLOCKED` | PyPI `agent-reach` name collision, `agentreach.cfd` / `agentreach.net`, metered `agent-reach.ai/mcp/`, `browser-cookie3` |
| `google/elephant-goldfish-model` | `Apache-2.0` | Stateful Elephant vs zero-conversation Goldfish Stages 5–9, workspace-bounded `GoldfishContext`, read-only Drift Report | Mutating reviewer tools and unscoped external link fetching |

## Verify the docs contract

```bash
node --test tests/seg-cleanroom-architecture-docs.test.mjs
```

## Related

- [Agentic harness security architecture](/chaos/guides/agentic-harness-security-architecture)
- [Docs discovery, ephemeral auth, and triage](/chaos/guides/docs-discovery-ephemeral-auth-and-triage)
- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
