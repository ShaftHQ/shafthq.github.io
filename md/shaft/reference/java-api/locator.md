# SHAFT.GUI.Locator — Java 25 API Reference

3-tier ARIA role, accessible name, semantic ID, shadow-DOM, and relative structural locator builder returning ShaftLocator.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/locator
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.GUI.Locator

3-tier ARIA role, accessible name, semantic ID, shadow-DOM, and relative structural locator builder returning ShaftLocator.

- **Surface:** Locators
- **JavaDoc:** [SHAFT.GUI.Locator JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/driver/ShaftLocator.html)

## Public methods

- `accessibleName()`
- `css()`
- `from()`
- `role()`
- `secondaryValue()`
- `strategy()`
- `text()`
- `toBy()`
- `toPlaywrightLocator()`
- `toPlaywrightSelector()`
- `toString()`
- `value()`
- `xpath()`

## Usage example

```java
var searchBox = SHAFT.GUI.Locator.role("searchbox", "Search");
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.element().type(searchBox.toBy(), "SHAFT");
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
