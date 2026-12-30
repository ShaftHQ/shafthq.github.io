# Well-Known Agent Skills and Lockfile v2 Verification

Install and verify official SHAFT, ChaosEngine, and ChaosControl skills via RFC well-known discovery/0.2.0 and zero-telemetry skills-lock.json v2 pins.

Canonical HTML: https://docs.automatest.org/shaft/agentic/well-known-skills
Hub Index: https://docs.automatest.org/llms.txt

# Well-Known Agent Skills and `skills-lock.json` v2

`docs.automatest.org` serves an `agentskills.io` `discovery/0.2.0` index at `/.well-known/agent-skills/index.json` (enforced `< 1 MiB` byte budget) alongside `.claude-plugin/marketplace.json` manifests across `AutomatestHQ/chaos-engine`, `AutomatestHQ/shaft`, `AutomatestHQ/chaos-control`, and `AutomatestHQ/chaos-cut`.

<img
  src="/img/diagrams/agent-skills-wellknown-discovery.svg"
  alt="Automatest Well-Known Agent Skills Discovery and Lockfile v2 Architecture"
  width="880"
  height="260"
/>

## Zero-Telemetry Installation and Offline Verification

- **Chaos Engine Offline Capability Search and Lockfile Verification (`+0 B` L1 overhead):**
  ```bash
  python3 .chaos-engine/tool.py skill find "mobile virtualdisplay"
  python3 .chaos-engine/tool.py skill lock --verify
  python3 .chaos-engine/tool.py skill well-known
  ```
- **External `npx skills` Interoperability (Telemetry Disabled, Copy Mode on Windows):**
  ```bash
  DO_NOT_TRACK=1 npx skills add https://docs.automatest.org --skill shaft-developer --copy
  ```
- **Claude Code Marketplace and SHAFT Installer (`AutomatestHQ/shaft`):**
  ```bash
  claude plugin marketplace add AutomatestHQ/shaft --scope project
  claude plugin install shaft-skills@shafthq --scope project
  ```

:::info Upstream classpath sync (`AutomatestHQ/shaft#8613`)
Offline Maven/Gradle classpath skill synchronization and `SkillLockV2Hasher.java` parity are tracked in [AutomatestHQ/shaft#8613](https://github.com/AutomatestHQ/shaft/issues/8613). Until that release lands, install the full SHAFT skill pack and generated MCP/CLI catalogs using the [SHAFT skills installer](/shaft/agentic/skills).
:::

## Supply-Chain Hardening Over Public Skill Registries

1. **Decoupled Local Security Auditing:** Setting `DO_NOT_TRACK=1` or `DISABLE_TELEMETRY=1` suppresses external install-beacon pings while keeping Chaos Engine `harness/runtime/skill_lint.py`, SHAFT `scripts/ci/skillspector_gate.py`, and Chaos Control `core/verification_harness_guard.py` active locally.
2. **40-Hex Immutable Commit Pins and Cooldowns:** `ChaosEngine` (`harness/runtime/skills_lock_v2.py` `evaluate_commit_cooldown`) and `ChaosControl` (`MAX_APPROVALS = 1`) reject mutable branch references and enforce backdate-resistant commit-age cooldowns (`max(author_commit_ts, verification_ts)`).
3. **Cross-OS `skills-lock.json` v2 `computedHash` Parity:** Both Python (`harness/runtime/skills_lock_v2.py`) and the portal discovery generator (`scripts/build-wellknown-skills.mjs`) normalize non-binary `CRLF -> LF` and sort paths by raw unsigned UTF-8 bytes so Windows and Linux checkouts compute identical SHA-256 digests.

## Related

- [Install SHAFT agent skills](/shaft/agentic/skills)
- [Connect shaft-mcp](/shaft/agentic/mcp)
- [Skill invocation visibility and verification harnesses](/chaos/agents/skill-invocation-and-verification)
- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
