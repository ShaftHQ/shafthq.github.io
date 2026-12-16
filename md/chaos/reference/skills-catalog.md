# Core skills catalog (36 skills)

Complete catalog of ChaosEngine built-in SDLC skills across architecture, intake, implementation, verification, security, and release.

Canonical HTML: https://docs.automatest.org/chaos/reference/skills-catalog
Hub Index: https://docs.automatest.org/llms.txt

# Core skills catalog

ChaosEngine ships 36 core SDLC skills loaded on demand so host context stays minimal until a workflow needs specialized guidance.

## Skill inventory by phase

| Phase | Skills |
| :--- | :--- |
| **Intake & Discovery** | `chaos-engine`, `codebase-onboarding`, `explore`, `product-discovery`, `requirements-intake`, `work-item`, `kanban`, `owner-consult` |
| **Context & Architecture** | `architect`, `brain-retrieval`, `data-and-ai-systems`, `local-agency`, `local-runtimes` |
| **Implementation & Craft** | `engineering-craft`, `docs-hygiene`, `technical-presentations`, `opencode-delegate` |
| **Testing & Verification** | `test-engineering`, `test-env-setup`, `unit-and-component-testing`, `api-integration-testing`, `database-testing`, `web-e2e-automation`, `mobile-testing`, `e2e-scenario-orchestration`, `non-functional-testing`, `mcp-cli` |
| **Review, Security & Release** | `pre-done-self-review`, `security-audit`, `ci-cd`, `git-cleanup`, `incident-rca`, `sre-operations`, `self-improve`, `learn-from-external-harnesses` |

## Load a skill reference

Agents read the relevant `SKILL.md` only when entering that phase:

```bash
python3 .chaos-engine/tool.py retrieve --query "security-audit" --project .
```

## Related

- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Add-on skill packs](/chaos/guides/addons)
- [Single-page AI agent contract](/chaos/agents/)
