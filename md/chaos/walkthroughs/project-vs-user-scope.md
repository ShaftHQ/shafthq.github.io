# Project scope vs. user scope

Choose between rootless user-scope global protection and project-local ChaosEngine installation without polluting git history.

Canonical HTML: https://docs.automatest.org/chaos/walkthroughs/project-vs-user-scope
Hub Index: https://docs.automatest.org/llms.txt

# Project scope vs. user scope

ChaosEngine supports two installation scopes so teams can enforce shared repository gates or protect every workspace silently from user space.

## Compare scopes

| Aspect | User Scope (Default) | Project Scope (`--project .`) |
| :--- | :--- | :--- |
| Install location | `~/.local/share/chaos-engine/` | `<repo>/.chaos-engine/` |
| Git footprint | Zero tracked files in repository | Shared team pin and project hooks |
| Customizations | `~/.gemini/config/skills/chaos-engine-user/` or `.chaos-engine-user/` | `.chaos-engine.toml` and `.chaos-engine-user/` |
| Upgrade command | `python3 ~/.local/share/chaos-engine/install.py upgrade` | `python3 .chaos-engine/install.py upgrade --project .` |

## Initialize guided project configuration

Run `init` when you want an interactive project-local setup with thin host pointers:

```bash
python3 .chaos-engine/install.py init --project .
```

## Migrate a project install to user scope

Move an existing project-local `.chaos-engine/` install into user space without leaving tracked files behind by passing `--migrate-to-user`:

```bash
python3 .chaos-engine/install.py install --project . --migrate-to-user
```

## Related

- [First 5 minutes walkthrough](/chaos/walkthroughs/first-5-minutes)
- [Configuration and environment](/chaos/reference/configuration-and-env)
- [Host configs](/chaos/agents/host-configs)
