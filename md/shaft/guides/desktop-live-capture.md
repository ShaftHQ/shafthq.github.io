# Live desktop capture and benchmark verification

Capture verification workflow, planned shaft doctor --desktop-bench --json contract, and cross-OS permission matrix links for SHAFT desktop automation.

Canonical HTML: https://docs.automatest.org/shaft/guides/desktop-live-capture
Hub Index: https://docs.automatest.org/llms.txt

:::info Feature status
`shaft doctor --desktop-bench --json` is **Planned / Roadmap** ([AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514)) and is not yet present in `shaft-cli` or `shaft-mcp`. Today, shipped SHAFT desktop automation runs through Appium Windows UIA, SikuliX, and OCR; see [Desktop automation](/shaft/guides/desktop-automation).
:::

## Capture verification workflow

Run host checks in order before executing live desktop test suites:

1. Complete the OS permission and capture-exclusion steps for your workstation in [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks).
2. Run the shipped `chaos-control doctor --json` check to confirm vault permissions, SPKI entries, queue bus writability, and daemon status without API keys:

```bash
./chaos-control doctor --json
```

3. Once [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514) ships, run `shaft doctor --desktop-bench --json` to probe the active display backend, HUD capture exclusion, DPI scaling, and frame latency percentiles before launching test sessions:

```bash
# Planned / Roadmap (AutomatestHQ/shaft#8514)
shaft doctor --desktop-bench --json
```

4. Confirm your screenshot or frame-capture sample excludes the amber consent overlay (`#F59E0B`) and does not steal focus from the application under test.
5. Attach baseline probe output alongside your Allure run evidence when diagnosing flaky desktop coordinates or mixed-DPI offsets.

## Planned `--desktop-bench --json` output contract

The JSON output below illustrates the **Planned / Roadmap** schema tracked in [AutomatestHQ/shaft#8514](https://github.com/AutomatestHQ/shaft/issues/8514). Fields contain zero PII, zero clipboard content, and zero API keys:

```json
{
  "ok": true,
  "status": "pass",
  "planned_issue": "AutomatestHQ/shaft#8514",
  "backend": "linux-wayland",
  "hud_excluded": true,
  "dpi_awareness": "PerMonitorV2",
  "dpi_scale": 1.0,
  "capture_p50_ms": 0,
  "capture_p95_ms": 0,
  "notes": [
    "No raw screenshots, clipboard values, or credentials are emitted."
  ]
}
```

## Cross-OS permission matrix summary

Use the ChaosControl runbooks for step-by-step setup and troubleshooting commands per platform:

| OS | Key API / permission requirement | Full runbook |
| :--- | :--- | :--- |
| Linux X11 | `MIT-SHM` + `XComposite` extensions (**Planned**, chaos-control#79) | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Linux Wayland | `ScreenCast` + `RemoteDesktop` Portal, `libei`, `0600` `restore_token`, `ChaosTerminal` confirm | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| macOS 14+ | `ScreenCaptureKit` TCC grant + `SCContentFilter` HUD exclusion (**Planned**, chaos-control#79) | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Windows 10/11 | `WDA_EXCLUDEFROMCAPTURE` (**Planned**, chaos-control#79), `PerMonitorV2` mixed-DPI, UIPI check, RDP/OSK takeover | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |
| Android / iOS | Shizuku Display-0 (`VirtualDisplay` + `OwnerPolicy`) or `WDA` Companion | [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks) |

## Related

- [Desktop automation (Windows UIA, SikuliX, and OCR)](/shaft/guides/desktop-automation)
- [Live desktop and voice setup runbooks](/chaos/guides/live-desktop-runbooks)
- [Desktop architecture and safety reference](/chaos/reference/desktop-architecture-and-safety)
- [Desktop and video integrations](/shaft/integrations/desktop-and-video)
- [OCR integration guide](/shaft/integrations/ocr)
- [Visual testing guide](/shaft/integrations/visual)
