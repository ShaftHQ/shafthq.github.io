# Live desktop capture and benchmark verification

Shipped SHAFT desktop automation paths, ChaosControl doctor checks, and the shipped shaft-cli doctor desktop-bench contract.

Canonical HTML: https://docs.automatest.org/shaft/guides/desktop-live-capture
Hub Index: https://docs.automatest.org/llms.txt

:::info Feature status
`shaft-cli doctor desktop-bench` is **Shipped** (closed epic [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)). It emits `shaft.desktop-bench/v1` JSON via `DoctorCommand.java` and `DesktopBenchReport.java`. Current `shaft-cli` doctor actions include `analyze`, `analyze-allure`, `analyze-trace`, `suggest`, `local-ai-status`, `cause-label`, `env`, `propose-fix`, `publish-draft-pr`, and `desktop-bench`. Shipped SHAFT desktop automation covers Appium Windows UIA, macOS Mac2, Linux AT-SPI2, OculiX (`shaft-sikulix`), and OCR. See [Desktop automation](/shaft/guides/desktop-automation).
:::

## Verification workflow

1. Complete the OS readiness steps in [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks).
2. Run the shipped Chaos Control doctor check:

```bash
./chaos-control doctor --json
```

3. Run the shipped SHAFT desktop path for the workstation: Windows UIA, macOS Mac2, Linux AT-SPI2, OculiX image targets, or OCR.
4. Keep the Guide HUD click-through and stop a dry run with `Ctrl+Alt+Shift+C` when Chaos Control is driving the session.
5. Run the shipped SHAFT desktop benchmark report (emits `shaft.desktop-bench/v1` JSON; closed epic [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)):

```bash
shaft-cli doctor desktop-bench
```

## Cross-OS summary

| OS | Shipped path today | Full runbook |
| :--- | :--- | :--- |
| Linux | SHAFT Linux AT-SPI2, plus Chaos Control `AT-SPI2`, Wayland token store, `libei` presence probe, and `capture_driver.py` (`x11-mit-shm`, `wayland-pipewire`) | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Windows | SHAFT Appium Windows UIA, plus Chaos Control UI Automation and `capture_driver.py` (`win32-dib` / `WDA_EXCLUDEFROMCAPTURE`) | [Desktop automation](/shaft/guides/desktop-automation) |
| macOS | SHAFT Mac2, plus Chaos Control `AXUIElement` bridge and `capture_driver.py` (`screencapturekit` / `SCContentFilter`) | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Android / iOS | Chaos Control Shizuku Display-0 (`versionName=4.0.3`, `versionCode=38`, `ChaosControl v4.1` contract) or loopback WDA companion | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |

HUD capture-exclusion backends (`x11-mit-shm`, `wayland-pipewire`, `win32-dib` via `WDA_EXCLUDEFROMCAPTURE`, and `screencapturekit` via `SCContentFilter`) are **Shipped** in `desktop-agent/capture_driver.py` (closed epic [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79)).

## Related

- [Desktop automation (Windows UIA, SikuliX, and OCR)](/shaft/guides/desktop-automation)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Desktop architecture and safety reference](/chaos/reference/desktop-architecture-and-safety)
- [Desktop and video integrations](/shaft/integrations/desktop-and-video)
- [OCR integration guide](/shaft/integrations/ocr)
- [Visual testing guide](/shaft/integrations/visual)
