# TouchActions — Java 25 API Reference

Appium 11.1.0 tap, doubleTap, longTap, performLongPress, swipeElementIntoView, and pinchToZoom gestures.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/touch-actions
Hub Index: https://docs.automatest.org/llms.txt

# TouchActions

Appium 11.1.0 tap, doubleTap, longTap, performLongPress, swipeElementIntoView, and pinchToZoom gestures.

- **Surface:** Mobile & Flutter
- **JavaDoc:** [TouchActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/element/TouchActions.html)

## Public methods

- `activateAppFromBackground()`
- `activateInjectedImage()`
- `and()`
- `assertThat()`
- `doubleTap()`
- `hideNativeKeyboard()`
- `injectMockImage()`
- `loadAppState()`
- `loadSessionCapabilities()`
- `longTap()`
- `nativeKeyboardKeyPress()`
- `performDoubleClick()`
- `performDragAndDrop()`
- `performLongPress()`
- `pinchToZoom()`
- `pullFile()`
- `pushFile()`
- `rotate()`
- `saveAppState()`
- `saveSessionCapabilities()`
- `sendAppToBackground()`
- `swipeByCoordinates()`
- `swipeByOffset()`
- `swipeElementIntoView()`
- `swipeToElement()`
- `swipeToEndOfView()`
- `tap()`
- `tapByCoordinates()`
- `type()`
- `verifyThat()`
- `waitForAbsent()`
- `waitForVisible()`
- `waitUntilElementIsNotVisible()`
- `waitUntilElementIsVisible()`

## Usage example

```java
// Precondition: requires an active Appium Android or iOS driver session.
var driver = new SHAFT.GUI.WebDriver();
driver.touch().tap(By.id("submit"));
driver.touch().hideNativeKeyboard();
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
