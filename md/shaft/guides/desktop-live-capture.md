# Live desktop capture and benchmark verification

Shipped SHAFT desktop automation paths, ChaosControl doctor checks, and the planned shaft doctor desktop-bench contract.

Canonical HTML: https://docs.automatest.org/shaft/guides/desktop-live-capture
Hub Index: https://docs.automatest.org/llms.txt

:::info Feature status
`shaft doctor --desktop-bench --json` is **Planned / Roadmap** ([AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)). Current `shaft-cli` doctor actions are `analyze`, `analyze-allure`, `analyze-trace`, `suggest`, `local-ai-status`, `cause-label`, `env`, `propose-fix`, and `publish-draft-pr`. Shipped SHAFT desktop automation covers Appium Windows UIA, macOS Mac2, Linux AT-SPI2, OculiX (`shaft-sikulix`), and OCR. See [Desktop automation](/shaft/guides/desktop-automation).
:::

## Verification workflow

1. Complete the OS readiness steps in [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks).
2. Run the shipped ChaosControl doctor check:

```bash
./chaos-control doctor --json
```

3. Run the shipped SHAFT desktop path for the workstation: Windows UIA, macOS Mac2, Linux AT-SPI2, OculiX image targets, or OCR.
4. Keep the Guide HUD click-through and stop a dry run with `Ctrl+Alt+Shift+C` when ChaosControl is driving the session.
5. After [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514) ships, `shaft doctor --desktop-bench --json` will probe display backend, HUD exclusion, DPI scaling, and frame latency.

```bash
# Planned / Roadmap (AutomatestHQ/shaft#8514)
shaft doctor --desktop-bench --json
```

## Cross-OS summary

| OS | Shipped path today | Full runbook |
| :--- | :--- | :--- |
| Linux | SHAFT Linux AT-SPI2, plus ChaosControl `AT-SPI2`, Wayland token store, and `libei` presence probe | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Windows | SHAFT Appium Windows UIA, plus ChaosControl UI Automation | [Desktop automation](/shaft/guides/desktop-automation) |
| macOS | SHAFT Mac2, plus ChaosControl `AXUIElement` bridge | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Android / iOS | ChaosControl Shizuku Display-0 or loopback WDA companion | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |

HUD capture-exclusion for `MIT-SHM` / `XComposite`, `ScreenCaptureKit`, and `WDA_EXCLUDEFROMCAPTURE` remains **Planned / Roadmap** on [AutomatestHQ/chaos-control#79](https://github.com/AutomatestHQ/chaos-control/issues/79).

## Related

- [Desktop automation (Windows UIA, SikuliX, and OCR)](/shaft/guides/desktop-automation)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Desktop architecture and safety reference](/chaos/reference/desktop-architecture-and-safety)
- [Desktop and video integrations](/shaft/integrations/desktop-and-video)
- [OCR integration guide](/shaft/integrations/ocr)
- [Visual testing guide](/shaft/integrations/visual)
