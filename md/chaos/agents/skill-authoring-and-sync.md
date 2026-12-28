# Skill authoring and sync

Author project-local skills in .chaos-engine-user/, verify supply-chain hashes, and keep custom rules synchronized across hosts.

Canonical HTML: https://docs.automatest.org/chaos/agents/skill-authoring-and-sync
Hub Index: https://docs.automatest.org/llms.txt

# Skill authoring and sync

Never hand-edit core files inside `.chaos-engine/` because upgrades overwrite managed payload files. Put custom skills and overrides in `.chaos-engine-user/` or user-level `~/.config/chaos-engine/user-overlay` (or `CHAOS_ENGINE_SKILL_OVERLAY_PATH`).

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

## Pure-narrowing `skills.yaml` export and SHA-256 spoke catalogs

- **CopilotKit OpenBot tenant export (`harness/runtime/cob_openbot.py`):** `export_tenant(out_dir, skills)` writes `skills.yaml` with `pure_narrowing: true` and per-skill `skill_tools` intersections alongside `agents.yaml`, `chaos-entry-gate.cedar`, and `bootstrap-skill.json`. A skill's `skill_tools` list only narrows the base tool catalog and never adds ungranted capabilities.
- **Federated spoke skill index (`harness/runtime/skill_federation.py`):** `write_index(skills_dir, dest)` computes a 64-hex SHA-256 digest of each skill's `SKILL.md` bytes plus an aggregate `index_sha256`. Sync spoke catalogs into **ChaosHub** via `POST /api/v1/registry/spoke-index` (`spoke_skill_catalogs`, PG16 migration `014_skill_recipe_registries_actcache_and_access_audit.sql`).

## Related

- [Host configuration details](/chaos/agents/host-configs)
- [Local 7B-32B models, Architect-Editor isolation, and signed sub-recipes](/chaos/guides/local-models-and-subrecipes)
- [Skills catalog](/chaos/reference/skills-catalog)
- [Project scope vs. user scope](/chaos/walkthroughs/project-vs-user-scope)
