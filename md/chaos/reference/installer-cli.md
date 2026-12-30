# Installer CLI reference (install.py)

Complete reference for every ChaosEngine install.py subcommand including install, doctor, repair, upgrade, bundle, and rollback.

Canonical HTML: https://docs.automatest.org/chaos/reference/installer-cli
Hub Index: https://docs.automatest.org/llms.txt

# Installer CLI reference (`install.py`)

Run `install.py` from `.chaos-engine/install.py` (project scope) or `~/.local/share/chaos-engine/install.py` (user scope). Use `py -3` on Windows.

## Subcommands

18 top-level subcommands (with nested `cache` and `config` subcommands reconciled against `AutomatestHQ/chaos-engine` `installer/install_parts/06.py`):

| Subcommand | Purpose | Example |
| :--- | :--- | :--- |
| `install` | Install or update Chaos Engine into a project or user space | `python3 .chaos-engine/install.py install --project .` |
| `doctor` | Run 20 deterministic health checks (`--json` supported) | `python3 .chaos-engine/install.py doctor --project . --json` |
| `repair` | Targeted zero-LLM repair for one component | `python3 .chaos-engine/install.py repair --project . --component graphify` |
| `heal` | Deterministically repair safe issues and print consolidated agentic heal prompt | `python3 .chaos-engine/install.py heal --project .` |
| `status` | Print installed version, scope, and host state | `python3 .chaos-engine/install.py status --project . --json` |
| `upgrade` | Upgrade overlay to a pinned 40-hex commit SHA | `python3 .chaos-engine/install.py upgrade --project .` |
| `verify` | Exit 1 and list drifted payload files | `python3 .chaos-engine/install.py verify --project .` |
| `addons` | List installed and available add-on packs | `python3 .chaos-engine/install.py addons --project . --json` |
| `explain` | Explain generated hook rules for a host and event | `python3 .chaos-engine/install.py explain SessionStart --project . --host codex --json` |
| `init` | Guided portable init for role, tool, and thin pointers | `python3 .chaos-engine/install.py init --project .` |
| `bundle` | Build an offline install bundle archive | `python3 .chaos-engine/install.py bundle --source <dir> --commit <40-hex> --output bundle.tar.gz` |
| `cache` | Manage local offline payload cache (`status`, `purge`) | `python3 .chaos-engine/install.py cache status --component downloads` |
| `config` | Show or edit layered installer configuration (`show`, `path`, `validate`, `set`, `migrate-paths`) | `python3 .chaos-engine/install.py config migrate-paths --dry-run` |
| `instructions` | Print host instruction inventory without writing | `python3 .chaos-engine/install.py instructions --project .` |
| `restore-edits` | Copy kept-edits stamp back into `.chaos-engine` | `python3 .chaos-engine/install.py restore-edits <stamp> --project .` |
| `restore` | Undo a `--mode replace` installation | `python3 .chaos-engine/install.py restore --project .` |
| `rollback` | Roll back the last overlay change | `python3 .chaos-engine/install.py rollback --project .` |
| `uninstall` | Remove Chaos Engine adapters and hooks cleanly | `python3 .chaos-engine/install.py uninstall --project .` |

## Example health check

```bash
python3 .chaos-engine/install.py doctor --project . --json
```

## Related

- [Install quickstart](/chaos/install/quickstart)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
- [Troubleshooting](/chaos/troubleshooting/)
