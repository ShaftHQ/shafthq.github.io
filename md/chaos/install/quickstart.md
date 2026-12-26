# Install quickstart

Install Chaos Engine on macOS, Linux, or Windows PowerShell with uv-managed Python 3.14 and inspect status.

Canonical HTML: https://docs.automatest.org/chaos/install/quickstart
Hub Index: https://docs.automatest.org/llms.txt

# Install quickstart

Install Chaos Engine in user space or inside a project repository. The installer provisions rootless `uv`-managed Python `3.14`, downloads the verified release payload from `AutomatestHQ/chaos-engine`, and runs `doctor`.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/caliber-installer-pipeline-dark.svg"
    alt="Chaos Engine zero-drift installer pipeline from docs.automatest.org to codeload tarball and VERSION parity (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/caliber-installer-pipeline-light.svg"
    alt="Chaos Engine zero-drift installer pipeline from docs.automatest.org to codeload tarball and VERSION parity (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Run the installer

```bash
curl -fsSL "https://docs.automatest.org/install" | sh
```

```powershell
irm "https://docs.automatest.org/install" | iex
```

Legacy `/install.sh` and `/install.ps1` endpoints stay live as zero-drift trampolines until sunset on `2027-01-23`; prefer `https://docs.automatest.org/install` for both POSIX shells and Windows PowerShell. Single-stream launches pass `CHAOS_ENGINE_STAGE_DIR` so bootstrap reuses the verified tarball without extra HTTP fetches, and set `CHAOS_ENGINE_FORCE_TTY=1` when stdout or stderr is attached to a terminal.

Pass non-interactive flags or select hosts explicitly when automating setup (`--hosts` on macOS/Linux, `-Hosts` on Windows PowerShell). Add `--dry-run` (`-DryRun`) to preview planned writes (`; updated files:` summary) without modifying disk:

```bash
curl -fsSL "https://docs.automatest.org/install" | sh -s -- --yes --hosts claude,codex,gemini
```

```powershell
& ([scriptblock]::Create((irm "https://docs.automatest.org/install"))) -Yes -Hosts claude,codex -DryRun
```

:::info
Even with `--scope project`, Chaos Engine stores rootless `uv` toolchains and offline payload caches outside the repository under `~/.cache/chaos-engine` and `~/.local/share/chaos-engine` on Linux, `~/Library/Caches/chaos-engine` and `~/Library/Application Support/chaos-engine` on macOS, or `%LOCALAPPDATA%\chaos-engine` and `%APPDATA%\chaos-engine` on Windows.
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
