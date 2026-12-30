# Configuration and environment variables

Configure ChaosEngine via .chaos-engine.toml, .chaos-engine-user/, environment variables, and uv-provisioned Python 3.14.

Canonical HTML: https://docs.automatest.org/chaos/reference/configuration-and-env
Hub Index: https://docs.automatest.org/llms.txt

# Configuration and environment variables

Customize Chaos Engine behavior declaratively without modifying managed files inside `.chaos-engine/`.

## Configuration layers

1. `.chaos-engine.toml`: Project-level settings (`plan.pane_mode`, store exclusions, budget limits).
2. `.chaos-engine-user/`: Project-local custom skills and companion overrides.
3. `~/.config/chaos-engine/user-overlay` (and `CHAOS_ENGINE_SKILL_OVERLAY_PATH`): User-level personal overlay across repositories.

## Environment variables

| Variable | Effect | Example |
| :--- | :--- | :--- |
| `CHAOS_ENGINE_HOST` | Select target AI host adapter(s) during install | `CHAOS_ENGINE_HOST=claude,codex` |
| `CHAOS_ENGINE_ADDONS` | Comma-separated add-ons to install | `CHAOS_ENGINE_ADDONS=design-skills,shaft-engine-users` |
| `CHAOS_ENGINE_CONTEXT_WINDOW` | Override detected context window for budget checks | `CHAOS_ENGINE_CONTEXT_WINDOW=200000` |

## Inspect active configuration

```bash
python3 .chaos-engine/install.py config show --project .
```

## Related

- [Project scope vs. user scope](/chaos/walkthroughs/project-vs-user-scope)
- [Host configuration details](/chaos/agents/host-configs)
- [Add-on skill packs](/chaos/guides/addons)
