---
id: playwright
title: SHAFT.GUI.Playwright — Java 25 API Reference
description: Playwright 1.66.0 backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts.
keywords: [SHAFT.GUI.Playwright, Web (Playwright), Java 25, SHAFT Engine]
---

# SHAFT.GUI.Playwright

Playwright 1.66.0 backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts.

- **Surface:** Web (Playwright)
- **JavaDoc:** [SHAFT.GUI.Playwright JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.GUI.Playwright.html)

## Usage example

```java
var driver = new SHAFT.GUI.Playwright();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.assertThat().browser().title().contains("Automatest");
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
