# Install quickstart

Install ChaosEngine on macOS, Linux, or Windows PowerShell with uv-managed Python 3.14 and inspect status.

Canonical HTML: https://shafthq.github.io/chaos/install/quickstart
Hub Index: https://shafthq.github.io/llms.txt

# Install quickstart

Install ChaosEngine in user space or inside a project repository. The installer provisions rootless `uv`-managed Python `3.14`, downloads the verified release payload from `ShaftHQ/chaosengine-harness`, and runs `doctor`.

## Run the installer

```bash
curl -fsSL "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.sh" | bash
```

```powershell
irm "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.ps1" | iex
```

Pass non-interactive flags or select hosts explicitly when automating setup (`--hosts` on macOS/Linux, `-Hosts` on Windows PowerShell). Add `--dry-run` (`-DryRun`) to preview planned writes (`; updated files:` summary) without modifying disk:

```bash
curl -fsSL "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.sh" | bash -s -- --yes --hosts claude,codex,gemini
```

```powershell
& ([scriptblock]::Create((irm "https://raw.githubusercontent.com/ShaftHQ/chaosengine-harness/main/install.ps1"))) -Yes -Hosts claude,codex -DryRun
```

:::info
Even with `--scope project`, ChaosEngine stores rootless `uv` toolchains and offline payload caches outside the repository under `~/.cache/chaos-engine` and `~/.local/share/chaos-engine` on Linux, `~/Library/Caches/chaos-engine` and `~/Library/Application Support/chaos-engine` on macOS, or `%LOCALAPPDATA%\chaos-engine` and `%APPDATA%\chaos-engine` on Windows.
:::

## Inspect status and explain hooks

```powershell
py -3 .chaos-engine/install.py status --project . --json
py -3 .chaos-engine/install.py explain SessionStart --project . --host codex --json
py -3 .chaos-engine/install.py rollback --project .
```

```bash
python3 .chaos-engine/install.py status --project . --json
python3 .chaos-engine/install.py explain SessionStart --project . --host codex --json
python3 .chaos-engine/install.py rollback --project .
```

## Related

- [Air-gapped installs and offline bundles](/chaos/install/airgapped-and-bundles)
- [Upgrade, repair, and uninstall](/chaos/install/upgrade-repair-uninstall)
- [Add-on skill packs](/chaos/guides/addons)
- [Installer CLI reference](/chaos/reference/installer-cli)
