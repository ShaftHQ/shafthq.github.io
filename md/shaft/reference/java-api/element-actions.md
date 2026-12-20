# ElementActions — Java 25 API Reference

Auto-synchronized click, type, select, hover, dragAndDrop, clipboard, shadow-DOM, and iframe actions.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/element-actions
Hub Index: https://docs.automatest.org/llms.txt

# ElementActions

Auto-synchronized click, type, select, hover, dragAndDrop, clipboard, shadow-DOM, and iframe actions.

- **Surface:** Web & Mobile
- **JavaDoc:** [ElementActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/ElementActions.html)

## Public methods

- `and()`
- `attribute()`
- `captureScreenshot()`
- `clear()`
- `click()`
- `clickAndHold()`
- `clickUsingJavascript()`
- `clipboard()`
- `copyAll()`
- `cssValue()`
- `cutAll()`
- `deleteAll()`
- `domAttribute()`
- `domProperty()`
- `doubleClick()`
- `dragAndDrop()`
- `dragAndDropByOffset()`
- `dropFileToUpload()`
- `executeNativeMobileCommand()`
- `get()`
- `hover()`
- `isDisplayed()`
- `isEnabled()`
- `isSelected()`
- `name()`
- `originalFailure()`
- `paste()`
- `scrollToElement()`
- `select()`
- `selectedText()`
- `setValueUsingJavaScript()`
- `submitFormUsingJavaScript()`
- `switchToDefaultContent()`
- `switchToIframe()`
- `switchToParentFrame()`
- `text()`
- `type()`
- `typeAppend()`
- `typeFileLocationForUpload()`
- `typeSecure()`
- `waitUntil()`

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.element().click(By.cssSelector("a"));
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
