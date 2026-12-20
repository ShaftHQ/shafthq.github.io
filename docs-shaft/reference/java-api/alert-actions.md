---
id: alert-actions
title: AlertActions — Java 25 API Reference
description: Native JavaScript alert, confirm, and prompt inspection and dismissal.
keywords: [AlertActions, Web, Java 25, SHAFT Engine]
---

# AlertActions

Native JavaScript alert, confirm, and prompt inspection and dismissal.

- **Surface:** Web
- **JavaDoc:** [AlertActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/AlertActions.html)

## Public methods

- `acceptAlert()`
- `dismissAlert()`
- `getAlertText()`
- `isAlertPresent()`
- `typeIntoPromptAlert()`

## Usage example

```java
// Precondition: call after triggering a native browser alert, confirm, or prompt.
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://example.com");
var message = driver.alert().getAlertText();
driver.alert().acceptAlert();
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
