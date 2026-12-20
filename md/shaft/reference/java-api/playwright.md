# SHAFT.GUI.Playwright — Java 25 API Reference

Playwright 1.66.0 backend sharing SHAFT fluent navigation, locator, and Allure 3 reporting contracts.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/playwright
Hub Index: https://docs.automatest.org/llms.txt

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
