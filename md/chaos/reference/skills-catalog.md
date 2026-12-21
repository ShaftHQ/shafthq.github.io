# Core skills catalog (28 skills)

Complete catalog of ChaosEngine built-in SDLC skills (28 core skills plus 7 optional add-on packs and 4 vendor companions).

Canonical HTML: https://docs.automatest.org/chaos/reference/skills-catalog
Hub Index: https://docs.automatest.org/llms.txt

# Core skills catalog

ChaosEngine ships 28 core portable SDLC skills (plus 7 opt-in add-on packs = 35 total portable entries) loaded on demand so host context stays minimal until a workflow needs specialized guidance.

## Skill inventory by phase (28 core skills)

| Phase | Skills |
| :--- | :--- |
| **Intake & Discovery** | `chaos-engine`, `explore`, `product-discovery`, `work-item`, `kanban`, `owner-consult` |
| **Context & Architecture** | `architect`, `brain-retrieval`, `data-and-ai-systems`, `local-agency`, `local-runtimes` |
| **Implementation & Craft** | `engineering-craft`, `docs-hygiene`, `technical-presentations` |
| **Testing & Verification** | `test-engineering`, `test-env-setup`, `mcp-cli` |
| **Review, Security & Release** | `pre-done-self-review`, `security-audit`, `ci-cd`, `git-cleanup`, `incident-rca`, `sre-operations`, `self-improve`, `learn-from-external-harnesses`, `token-and-context-efficiency`, `autonomous-routines-and-automations`, `grok-host-hardening` |

## Optional add-on packs (7)

`job-search`, `owned-channel-comms`, `design-skills`, `course-studio`, `artcraft-suite`, `chaos-control`, `secure-by-design`

## Vendor companions (4)

`caveman`, `ultracave`, `ponytail`, `icm-architect`

## Load a skill reference

Agents read the relevant `SKILL.md` only when entering that phase:

```bash
python3 .chaos-engine/tool.py retrieve --query "security-audit" --project .
```

## Related

- [Skill authoring and sync](/chaos/agents/skill-authoring-and-sync)
- [Add-on skill packs](/chaos/guides/addons)
- [Single-page AI agent contract](/chaos/agents/)
