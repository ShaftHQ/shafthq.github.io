# AsyncElementActions — Java 25 API Reference

Non-blocking parallel DOM actions and event-driven synchronization.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/async-element-actions
Hub Index: https://docs.automatest.org/llms.txt

# AsyncElementActions

Non-blocking parallel DOM actions and event-driven synchronization.

- **Surface:** Web
- **JavaDoc:** [AsyncElementActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/AsyncElementActions.html)

## Public methods

- `captureScreenshot()`
- `clear()`
- `click()`
- `clickAndHold()`
- `clickUsingJavascript()`
- `clipboardActions()`
- `doubleClick()`
- `dragAndDrop()`
- `hover()`
- `join()`
- `select()`
- `setValueUsingJavaScript()`
- `submitFormUsingJavaScript()`
- `sync()`
- `synchronize()`
- `type()`
- `typeAppend()`
- `typeFileLocationForUpload()`
- `typeSecure()`

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.async().element().click(By.cssSelector("a")).synchronize();
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
