---
id: async-element-actions
title: AsyncElementActions — Java 25 API Reference
description: Non-blocking parallel DOM actions and event-driven synchronization.
keywords: [AsyncElementActions, Web, Java 25, SHAFT Engine]
---

# AsyncElementActions

Non-blocking parallel DOM actions and event-driven synchronization.

- **Surface:** Web
- **JavaDoc:** [AsyncElementActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/AsyncElementActions.html)

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.async().element().click(By.cssSelector("a"));
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
