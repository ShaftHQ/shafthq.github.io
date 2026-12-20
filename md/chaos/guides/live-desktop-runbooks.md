# Live desktop and voice setup runbooks

Cross-OS permission checklists, HUD capture-exclusion verification, zero-key doctor and bench diagnostics, and clean-room safety limits for ChaosControl desktop nodes.

Canonical HTML: https://docs.automatest.org/chaos/guides/live-desktop-runbooks
Hub Index: https://docs.automatest.org/llms.txt

:::info Status and shipped surface
Commands and flags in this guide are tagged **Shipped** when present in the local `main` branches or **Planned / Roadmap** when tracked in open issues:

- `chaos-control doctor --json`: **Shipped** (`scripts/chaos_control.py` checks `secrets_permissions`, `spki_and_vault`, `queue_bus`, `systemd_service`, and `path_wrapper`). Desktop capture, HUD exclusion, and voice probes are **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).
- `chaos-control bench --json`: **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).
- `python3 mcp_server.py` (`stdio` default, `--http --host 127.0.0.1 --port <P>`): **Shipped**. Unified 10-host `chaos-control mcp --connect`: **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79), [AutomatestHQ/chaos-engine#1072](https://github.com/AutomatestHQ/chaos-engine/issues/1072)).
- `java -jar chaos-terminal-daemon.jar --doctor --offline`: **Shipped** (`ChaosDaemonMain.java`). Wayland hardware confirm handoff updates: **Planned / Roadmap** ([AutomatestHQ/chaos-terminal#115](https://github.com/AutomatestHQ/chaos-terminal/issues/115)).
- `shaft doctor --desktop-bench --json`: **Planned / Roadmap** ([AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)).
:::

## Cross-OS permission and capture-exclusion matrix

| Platform | Capture & input backend | HUD capture-exclusion mechanism | Operator takeover & isolation |
| :--- | :--- | :--- | :--- |
| Linux X11 | `MIT-SHM` + `XComposite` (**Planned**, [#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) | Excluded compositor window or border-only overlay outside capture region (**Planned**) | `Ctrl+Alt+Shift+C` (`USER_TAKEOVER_EPOCH_REVOKED`) |
| Linux Wayland | `ScreenCast` + `RemoteDesktop` Portal + `libei` | Portal stream omits excluded client surfaces; `0600` `restore_token` | `ChaosTerminal` hardware confirm; `systemd --user` preserved |
| macOS 14+ | `ScreenCaptureKit` + `AXUIElement` (**Planned**, [#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) | `SCContentFilter` excluding the HUD window ID (**Planned**) | `Allow sudo` off by default; `LaunchAgents` isolated |
| Windows 10/11 | WGC / DXGI + `UIA` (**Planned** capture path, [#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) | `WDA_EXCLUDEFROMCAPTURE` window display affinity (**Planned**) | `PerMonitorV2` scaling, UIPI boundary check, RDP/OSK takeover |
| Android 12-17+ | Shizuku `uid 2000` `VirtualDisplay` + hybrid `AccessibilityService` | Display-0 click-through `ChaosGuideOverlayManager` HUD | `OwnerPolicy` `blocked_packages` + Quick Settings pause epoch |
| iOS | WebDriverAgent (`WDA`) Companion (`desktop-agent/ios_companion.py`) | Companion viewport frame outside host desktop capture | Explicit WDA session pairing and epoch cancellation |

## OS setup and verification runbooks

### Linux X11 (`MIT-SHM` and `XComposite`)

These capture steps are **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). The shipped HUD check is the amber border and takeover chord below.

1. Confirm both X11 extensions are active before enrolling a desktop node:

```bash
xdpyinfo | grep -E "MIT-SHM|Composite"
echo "DISPLAY=${DISPLAY:-unset}"
```

2. Verify `GuideHudController` (`desktop-agent/guide_hud.py`) uses amber consent border color `#F59E0B` without stealing window focus (`focus_stolen: false`), and confirm your screen capture region excludes the HUD pill or captures only the target client window via `XComposite`.
3. Press `Ctrl+Alt+Shift+C` during a dry run to verify local takeover emits `USER_TAKEOVER_EPOCH_REVOKED` and halts queued steps immediately.

### Linux Wayland (`ScreenCast`, `RemoteDesktop`, `libei`, and `ChaosTerminal`)

1. Verify a Wayland session and xdg-desktop-portal backend are running:

```bash
echo "WAYLAND_DISPLAY=${WAYLAND_DISPLAY:-unset}"
systemctl --user status xdg-desktop-portal --no-pager
```

2. Grant `ScreenCast` and `RemoteDesktop` consent once when prompted by the desktop portal. Persist the `restore_token` only in a `0600` file under the user secrets directory (never in git, env logs, or world-readable `/tmp`):

```bash
ls -l ~/.chaos-control/secrets/
# Expect mode -rw------- (0600) on token, vault, and lock files.
```

3. Use `libei` for non-focus-stealing pointer and keyboard injection when the compositor supports it. Confirm `ChaosControl` HUD overlays stay click-through and excluded from the selected portal stream.
4. For interactive terminal handoff, verify `ChaosTerminal` health without stopping `chaos-control-desktop.service` (`ADR-006` plane separation):

```bash
java -jar ~/chaos-terminal-bin/chaos-terminal-daemon.jar --doctor --offline
systemctl --user is-active chaos-control-desktop.service
```

:::note Wayland hardware confirm
Hardware-confirmed Wayland session handoff cues between `ChaosControl` and `ChaosTerminal` are tracked in [AutomatestHQ/chaos-terminal#115](https://github.com/AutomatestHQ/chaos-terminal/issues/115) (**Planned / Roadmap**).
:::

### macOS 14+ (`ScreenCaptureKit` TCC and `SCContentFilter`)

`ScreenCaptureKit` capture and `SCContentFilter` HUD exclusion are **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). Do not treat the grants below as a shipped operator procedure.

1. Open **System Settings > Privacy & Security** and grant permissions only to the daemon runtime host:
   - **Screen & System Audio Recording** for `ScreenCaptureKit` frame capture.
   - **Accessibility** for `AXUIElement` background inspection and actions.
2. Build capture streams with an explicit `SCContentFilter` excluding the `GuideHudController` window ID so amber consent chrome never feeds back into vision-language grounding loops.
3. Verify the `ChaosTerminal` user `LaunchAgent` (`org.automatest.chaos-terminal.plist`, `Umask=63`) and daemon health:

```bash
launchctl list | grep org.automatest.chaos-terminal
java -jar ~/chaos-terminal-bin/chaos-terminal-daemon.jar --doctor --offline
```

4. Re-check macOS TCC after major OS upgrades or runtime binary replacements, because ad-hoc signature changes revoke `ScreenCaptureKit` grants.

### Windows 10/11 (`WDA_EXCLUDEFROMCAPTURE`, mixed-DPI, UIPI, and RDP/OSK)

`WDA_EXCLUDEFROMCAPTURE` HUD exclusion is **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). The UIPI, RDP, and OSK checks below are operator safety limits, not a shipped capture backend.

1. Apply `WDA_EXCLUDEFROMCAPTURE` (`SetWindowDisplayAffinity`) to the local Guide HUD window handle so Windows capture APIs omit the overlay without hiding it from the operator. Verify by capturing a single frame and confirming the HUD border does not appear in the image passed to OCR or VLM inspection.
2. Enable `PerMonitorV2` DPI awareness for the desktop agent process when mixing monitors (for example `100%` external + `150%` laptop display). Confirm normalized click coordinates map to the target monitor's physical pixel rect rather than the primary monitor scale.
3. Check UIPI (User Interface Privilege Isolation): an unelevated agent cannot inject input into elevated Administrator windows. Keep target apps at standard user integrity during automated runs instead of elevating the daemon globally.
4. Test RDP disconnect and Windows On-Screen Keyboard (`OSK`) takeover flows. When a human opens RDP or interacts via `OSK`, advance the takeover epoch (`Ctrl+Alt+Shift+C` or Stop Guide pill) so queued steps abort with `USER_TAKEOVER_EPOCH_REVOKED`.

:::warning Do not blindly filter `LLMHF_INJECTED`
Per clean-room design finding `DeskDive#182`, Windows hooks must **not** blindly drop events flagged with `LLMHF_INJECTED`. Legitimate assistive tools, Windows `OSK`, and remote-session input carry that flag; dropping them breaks operator takeover and accessibility. Gate automation with `generation_epoch` leases and explicit takeover revocation instead.
:::

### Android (`Shizuku` / Display-0) and iOS (`WDA` Companion)

- **Android 12-17+**:
  - Start Shizuku (`uid 2000`) and confirm `org.automatest.chaoscontrol` (`v4.0.0`, `versionCode=35`) holds Shizuku authorization plus optional hybrid `AccessibilityService` fallback.
  - Keep the Display-0 `ChaosGuideOverlayManager` HUD click-through so physical taps reach the foreground app.
  - Enforce `OwnerPolicy` `blocked_packages` and test the Quick Settings pause tile to confirm epoch revocation stops active runs.
  - Treat `-1` / `display_state_known: false` as unknown screen state (do not retry blindly as unlocked).
- **iOS**:
  - Use `desktop-agent/ios_companion.py` paired with a local or tunneled WebDriverAgent (`WDA`) Companion session.
  - Confirm device screen capture and input actions stay scoped to the explicit WDA session URL and are torn down on campaign completion (`finally: stop_bg()`).

## Zero-key `doctor`, `bench`, and 10-host `mcp --connect`

### Shipped: `chaos-control doctor --json`

`chaos-control doctor --json` runs read-only, zero-key local diagnostics and scrubs sensitive details before output:

```bash
./chaos-control doctor --json
```

Representative shipped output shape (`run_doctor_checks` in `scripts/chaos_control.py`):

```json
{
  "ok": true,
  "status": "pass",
  "exit_reason": "ok",
  "exit_code": 0,
  "checks": [
    {
      "name": "secrets_permissions",
      "status": "pass",
      "detail": "Secrets directory and key files enforce 0700/0600 permissions."
    },
    {
      "name": "spki_and_vault",
      "status": "pass",
      "detail": "Owner vault and active desktop SPKI entry verified."
    },
    {
      "name": "queue_bus",
      "status": "pass",
      "detail": "Local Drive Queue Bus directory structure is writable."
    },
    {
      "name": "systemd_service",
      "status": "pass",
      "detail": "Service manifest present and chaos-control-desktop.service is active."
    },
    {
      "name": "path_wrapper",
      "status": "pass",
      "detail": "Wrapper resolves and is executable in $PATH."
    }
  ]
}
```

### Planned / Roadmap: `chaos-control bench --json`

Track delivery in [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79). Once shipped, `bench --json` will measure capture latency, HUD exclusion verification, DPI mapping accuracy, and zero-key local inference headroom:

```bash
# Planned / Roadmap (AutomatestHQ/chaos-control#79)
chaos-control bench --json
```

```json
{
  "status": "planned",
  "issue": "AutomatestHQ/chaos-control#79",
  "platform": "linux-wayland",
  "hud_excluded": true,
  "capture_p50_ms": 0,
  "capture_p95_ms": 0,
  "dpi_scale": 1.0,
  "vram_used_mib": 0
}
```

### 10-host `mcp --connect` quickstarts

Today, `mcp_server.py` is **Shipped** in fail-closed `stdio` mode (default) or loopback-only HTTP mode (`127.0.0.1`, `::1`, or `localhost`):

```bash
# Shipped today: stdio MCP server (desktop slot)
python3 mcp_server.py --slot desktop

# Shipped today: loopback-only HTTP MCP endpoint
python3 mcp_server.py --http --host 127.0.0.1 --port 8765 --slot desktop
```

Unified single-command host wiring (`chaos-control mcp --connect <host>`) is **Planned / Roadmap** ([AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79), [AutomatestHQ/chaos-engine#1072](https://github.com/AutomatestHQ/chaos-engine/issues/1072)) across all 10 supported AI hosts:

```bash
# Planned / Roadmap: one-command host registration (zero API keys stored in MCP config)
for host in \
  claude-code \
  codex \
  grok-cli \
  github-copilot-cli \
  opencode \
  antigravity \
  cursor \
  gemini-cli \
  grok-bot \
  openbot
do
  chaos-control mcp --connect "$host" --slot desktop
done
```

| Host label | `--connect` target | Current shipped transport |
| :--- | :--- | :--- |
| Claude Code | `claude-code` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Codex | `codex` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Grok CLI | `grok-cli` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| GitHub Copilot CLI | `github-copilot-cli` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| OpenCode | `opencode` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Antigravity | `antigravity` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Cursor | `cursor` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Gemini CLI | `gemini-cli` | `python3 mcp_server.py --slot desktop` (`stdio`) |
| Grok Bot | `grok-bot` | `python3 mcp_server.py --http --host 127.0.0.1 --port 8765` |
| OpenBot | `openbot` | `python3 mcp_server.py --http --host 127.0.0.1 --port 8765` |

## Clean-room provenance and ROG VRAM/SPDX firewall

- **Clean-room reference provenance**: architecture concepts reviewed from `lymvista/DeskDive` `v0.4.1` (commit `b1b87d6e89bda2c56e8cc65ac1897bc49fd29f28`, license `MIT OR Apache-2.0`), with **0 source lines copied**.
- **Workstation VRAM and thermal guardrails (ROG 6 GB envelope)**:
  - Hard VRAM ceiling: `<= 4,740 MiB`.
  - Thermal pause: `90C`; thermal abort: `95C`.
- **Approved local perception and decision stack (SPDX-cleared)**:
  - Deterministic/OCR chain: `OsPredicate` + `OculiX 4.0` + `Tess4J`
  - Small local decision model: `Dexter-1-0.8B`
  - Vision-language grounding: `Qwen3-VL-2B-Instruct`
  - Icon detection: `OmniParser-v2.0 icon_detect_v3`
- **Rejected or disallowed models and licenses**:
  - `omlab/VLX-Decide-1.0-2B` (rejected)
  - `Qwen2.5-VL-3B` (rejected)
  - `LiquidAI/d1-2B` (rejected)
  - Legacy `AGPL-3.0` dependencies (disallowed)

## Related

- [Live desktop capture and benchmark verification (SHAFT)](/shaft/guides/desktop-live-capture)
- [Desktop architecture and safety reference](/chaos/reference/desktop-architecture-and-safety)
- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [ChaosEngine quickstart installation](/chaos/install/quickstart)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
