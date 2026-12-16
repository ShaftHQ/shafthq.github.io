# Skill authoring and sync

Author project-local skills in .chaos-engine-user/, verify supply-chain hashes, and keep custom rules synchronized across hosts.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-authoring-and-sync
Hub Index: https://docs.automatest.org/llms.txt

# Skill authoring and sync

Never hand-edit core files inside `.chaos-engine/` because upgrades overwrite managed payload files. Put custom skills and overrides in `.chaos-engine-user/` or user-level `~/.gemini/config/skills/chaos-engine-user/`.

## Author a custom skill

Create a skill directory with a frontmatter `SKILL.md` file and optional `references/` folder:

```markdown
---
name: team-release-checks
description: Verify release checklist and changelog links before tagging.
---

# Team release checks
1. Confirm `CHANGELOG.md` includes the target tag.
2. Run `yarn test && yarn build`.
```

## Verify external skill provenance

```bash
python3 .chaos-engine/tool.py supply-chain provenance --name team-release-checks --origin internal --trust team-reviewed
```

## Related

- [Host configuration details](/chaos/agents/host-configs)
- [Skills catalog](/chaos/reference/skills-catalog)
- [Project scope vs. user scope](/chaos/walkthroughs/project-vs-user-scope)
