---
id: browser-actions
title: BrowserActions — Java 25 API Reference
description: Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.
keywords: [BrowserActions, Web, Java 25, SHAFT Engine]
---

# BrowserActions

Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.

- **Surface:** Web
- **JavaDoc:** [BrowserActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/browser/BrowserActions.html)

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.browser().captureScreenshot();
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
