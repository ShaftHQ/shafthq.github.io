# Live desktop and voice setup runbooks

Cross-OS desktop readiness checks, shipped ChaosControl doctor diagnostics, Guide HUD takeover, and ChaosEngine MCP host wiring.

Canonical HTML: https://docs.automatest.org/chaos/guides/live-desktop-runbooks
Hub Index: https://docs.automatest.org/llms.txt

:::info Status and shipped surface
Verified against `AutomatestHQ/chaos-control` `main` at `86eb968`, `AutomatestHQ/chaos-engine` `main` at `23c7f3e3`, `AutomatestHQ/shaft` `main` at `d2ac568`, and `AutomatestHQ/chaos-terminal` `main` at `328f80c`.

- `./chaos-control doctor --json`: **Shipped**. Checks `secrets_permissions`, `spki_and_vault`, `queue_bus`, `systemd_service`, and `path_wrapper`.
- `python3 addons/chaos-control-playbooks/scripts/chaos_ctl.py doctor --json`: **Shipped** in Chaos Engine. Reports add-on binaries and `maxApprovals: 1`.
- `python3 mcp_server.py` (`stdio` default, `--http --host 127.0.0.1 --port <P>`, `--slot desktop|mobile`): **Shipped** in Chaos Control.
- `python3 tool.py mcp --connect-preset chaos-control-live`: **Shipped** in Chaos Engine. Writes the live desktop preset into the host MCP files listed below.
- `java -jar chaos-terminal-daemon.jar --doctor --offline`: **Shipped** in Chaos Terminal.
- Chaos Terminal Android `PTT` button: **Shipped**. Press starts a voice frame only when `RECORD_AUDIO` is granted.
- `chaos-control bench --json`: **Shipped** (`core/bench_runner.py`, `scripts/chaos_control.py`, flags `--ci-synthetic`, `--with-local-gpu`, `--output`, `--json`; closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).
- `chaos-control mcp --connect <host>`: **Shipped** on the Chaos Control CLI (`scripts/chaos_control.py` `cmd_mcp`; allowed hosts `claude|codex|cursor|opencode|grok|gemini|antigravity`; flags `--config-path`, `--print-config`, `--headless`).
- `shaft-cli doctor desktop-bench`: **Shipped**. Emits `shaft.desktop-bench/v1` JSON via `DoctorCommand.java` / `DesktopBenchReport.java` (closed epic [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)).
- HUD-excluded native capture backends (`desktop-agent/capture_driver.py`): **Shipped** (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)): `x11-mit-shm`, `wayland-pipewire`, `win32-dib` (`WDA_EXCLUDEFROMCAPTURE`), and `screencapturekit` (`SCContentFilter`).
:::

## Cross-OS shipped desktop surface

| Platform | Shipped control backend | Shipped readiness or safety check | Shipped capture exclusion (`capture_driver.py`) |
| :--- | :--- | :--- | :--- |
| Linux | `AT-SPI2` through `gdbus` / `pyatspi`, plus optional isolated `Xvfb` | Wayland Portal `restore_token` store and `libei` / D-Bus probe | `x11-mit-shm` (`MIT-SHM` with fail-closed HUD exclusion) and `wayland-pipewire` (`capture_wayland_pipewire`) ([#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) |
| Windows | User-token `.NET UIAutomation` PowerShell bridge | `blocked_apps.json` and Guide HUD takeover | `win32-dib` (`WDA_EXCLUDEFROMCAPTURE` via `SetWindowDisplayAffinity`) ([#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) |
| macOS | `AXUIElement` / `osascript` System Events bridge | LaunchAgent `org.automatest.chaoscontrol.desktop.plist` | `screencapturekit` (`ScreenCaptureKit` + `SCContentFilter` HUD exclusion) ([#79](https://github.com/AutomatestHQ/chaos-control/issues/79)) |
| Android | Shizuku and hybrid `AccessibilityService`, `minSdkVersion=31`, `targetSdkVersion=35` | `OwnerPolicy` `blocked_packages`, pause denial `OWNER_PAUSED`, `display_state_known` | No pixel-capture exclusion backend |
| iOS | `desktop-agent/ios_companion.py` loopback WDA `/status` on ports `8100..8199` | Explicit WDA port validation and cert-expiry warning | No pixel-capture exclusion backend |

## OS setup and verification runbooks

### Linux (`AT-SPI2`, Wayland Portal token, and `libei` probe)

Shipped Linux control uses `AT-SPI2`. The Wayland helper stores a Portal token and reports whether `libei` and D-Bus are present. Shipped pixel capture backends in `desktop-agent/capture_driver.py` are `x11-mit-shm` (`MIT-SHM` with fail-closed HUD exclusion) and `wayland-pipewire` (`capture_wayland_pipewire`).

1. Confirm the session type and that a desktop display is present:

```bash
echo "XDG_SESSION_TYPE=${XDG_SESSION_TYPE:-unset}"
echo "WAYLAND_DISPLAY=${WAYLAND_DISPLAY:-unset}"
echo "DISPLAY=${DISPLAY:-unset}"
```

2. Keep the Portal restore token in the owner secrets directory. Chaos Control writes `wayland_portal_restore.token` at mode `0600` under `~/.chaos-control/secrets/`:

```bash
ls -l ~/.chaos-control/secrets/
# Expect mode -rw------- (0600) on token, vault, and lock files.
```

3. Read the secret-free Wayland probe fields from desktop readiness: `session_type`, `restore_token_present`, `libei_available`, `dbus_portal_available`, and `fallback_mode` (`libei-portal`, `dbus-at-spi2`, or `xvfb-headless`).
4. Verify Guide HUD takeover on a dry run. `desktop-agent/guide_hud.py` uses consent color `#F59E0B`, reports `click_through: true` and `focus_stolen: false`, and binds `Ctrl+Alt+Shift+C` to `USER_TAKEOVER_EPOCH_REVOKED`.
5. Check Chaos Terminal health and keep the desktop service on its own plane ([ADR-006](https://github.com/AutomatestHQ/chaos-control/blob/main/docs/ADR-006-chaos-terminal-handoff.md)):

```bash
java -jar ~/chaos-terminal-bin/chaos-terminal-daemon.jar --doctor --offline
systemctl --user is-active chaos-control-desktop.service
```

### Windows (UI Automation)

1. Run desktop actions through the shipped user-token UI Automation bridge. The desktop agent stays unelevated.
2. Keep blocked windows in `~/.chaos-control/secrets/blocked_apps.json`.
3. Use `Ctrl+Alt+Shift+C` so queued steps stop with `USER_TAKEOVER_EPOCH_REVOKED`.

`win32-dib` (`WDA_EXCLUDEFROMCAPTURE` via `SetWindowDisplayAffinity`) HUD exclusion is **Shipped** in `desktop-agent/capture_driver.py` (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).

### macOS (`AXUIElement`)

1. Grant Accessibility to the daemon runtime host so the `AXUIElement` bridge can inspect and act.
2. Confirm the Chaos Control LaunchAgent path `~/Library/LaunchAgents/org.automatest.chaoscontrol.desktop.plist`.
3. Confirm the Chaos Terminal LaunchAgent and daemon health:

```bash
launchctl list | grep org.automatest.chaos-terminal
java -jar ~/chaos-terminal-bin/chaos-terminal-daemon.jar --doctor --offline
```

`screencapturekit` (`ScreenCaptureKit` + `SCContentFilter`) HUD exclusion is **Shipped** in `desktop-agent/capture_driver.py` (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).

### Android and iOS

- **Android** (`org.automatest.chaoscontrol`, Android APK `versionName=4.0.3`, `versionCode=38`, `minSdkVersion=31`, `targetSdkVersion=35`; implements the `ChaosControl v4.1` multi-device execution contract):
  - Metadata is sourced from `core/version.py` and `android-app/src/main/AndroidManifest.xml`; `ChaosControl v4.1` denotes the multi-device execution contract, while `4.0.3` (`versionCode=38`) is the Android APK version.
  - Start Shizuku and confirm the app holds Shizuku authorization. Hybrid `AccessibilityService` is the shipped fallback.
  - Keep the Display-0 `ChaosGuideOverlayManager` HUD click-through.
  - Enforce `OwnerPolicy` `blocked_packages`. A paused owner policy returns `OWNER_PAUSED`.
  - Treat `display_state_known: false` as an unknown screen state.
- **iOS**:
  - Use `desktop-agent/ios_companion.py` against a loopback WebDriverAgent `/status` endpoint on ports `8100..8199`.
  - Keep the companion port inside that range. The helper rejects any other `wda_local_port`.

## Chaos Terminal voice button

The Android Chaos Terminal workspace shows a `PTT` button. Holding it calls the push-to-talk controller, which stays idle unless `android.permission.RECORD_AUDIO` is granted. See the [Chaos Terminal operator guide](/chaos/guides/chaosterminal).

## Shipped `doctor` checks and host MCP wiring

### `chaos-control doctor --json`

```bash
./chaos-control doctor --json
```

`run_doctor_checks` in `scripts/chaos_control.py` returns `ok`, `status`, `exit_reason`, `exit_code`, and `checks`. Each check has `name`, `status`, and a scrubbed `detail`. Passing Linux details use these templates:

- `secrets_permissions`: secrets directory and sensitive files are owner-only.
- `spki_and_vault`: owner vault and registry signature are valid.
- `queue_bus`: `~/.chaos-control/bus` is writable with owner-only write permissions.
- `systemd_service`: the service manifest is present and `chaos-control-desktop.service` is active.
- `path_wrapper`: the `chaos-control` wrapper is executable and in `$PATH`.

Optional flags: `--secrets-dir`, `--bus-root`, `--install-dir`, `--bin-dir`, `--service-manifest`, `--skip-systemd`, `--json`.

### Chaos Engine add-on doctor

```bash
python3 addons/chaos-control-playbooks/scripts/chaos_ctl.py doctor --json
```

The add-on report includes `addon`, `maxApprovals`, `totalCampaignApprovalsMax`, `gatewayOps`, `loopbackOnlyDefault`, `binaries`, and `status` (`ready` or `missing-runtime`).

### Shipped `chaos-control bench --json`

```bash
chaos-control bench --json
```

Implemented in `core/bench_runner.py` and `scripts/chaos_control.py` (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)). Supported flags: `--ci-synthetic`, `--with-local-gpu`, `--output`, and `--json`.

### Chaos Control CLI MCP wiring

`chaos-control mcp --connect <host>` is **Shipped** in `scripts/chaos_control.py` (`cmd_mcp`). Allowed host values are `claude`, `codex`, `cursor`, `opencode`, `grok`, `gemini`, and `antigravity`. Supported flags: `--config-path`, `--print-config`, and `--headless`. Pass an explicit host name, for example:

```bash
chaos-control mcp --connect claude --print-config
```

### Chaos Engine host wiring

Chaos Engine ships one command that writes the `chaos-control-live` preset into the user MCP files for Claude, Codex, Grok, Gemini, Copilot, Copilot IntelliJ, OpenCode, Cursor, Antigravity, and Grok Bot:

```bash
python3 tool.py mcp --connect-preset chaos-control-live
```

The preset uses stdio `python3 -m chaos_control.mcp_server` unless `CHAOS_CONTROL_HTTP_URL` is set, in which case it uses that loopback HTTP URL and `Authorization: Bearer ${CHAOS_MCP_BEARER_TOKEN}`. The live preset sets `liveDesktop: true`.

Until a Chaos Control checkout is installed as that module, start the repository server directly:

```bash
python3 mcp_server.py --slot desktop
python3 mcp_server.py --http --host 127.0.0.1 --port 8765 --slot desktop
```

## Chaos Engine desktop guardrails

Chaos Engine `harness/runtime/bench_gate.py` enforces a `4,740 MiB` VRAM ceiling, thermal pause at `88C`, and thermal abort at `95C`. The Chaos Engine desktop skills list the SPDX allow and reject sets for optional local models. Those model files are skill policy. Chaos Control playbooks store locators as `tier1_a11y`, `tier2_oculix`, and `tier3_norm_coords`.

## Related

- [Live desktop capture and benchmark verification (SHAFT)](/shaft/guides/desktop-live-capture)
- [Desktop architecture and safety reference](/chaos/reference/desktop-architecture-and-safety)
- [AI host configurations and thin pointers](/chaos/agents/host-configs)
- [Chaos Engine quickstart installation](/chaos/install/quickstart)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
