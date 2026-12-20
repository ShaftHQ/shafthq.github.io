# BrowserActions — Java 25 API Reference

Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/browser-actions
Hub Index: https://docs.automatest.org/llms.txt

# BrowserActions

Navigation, tabs/windows, cookies, storage, viewport, BiDi network/console capture, and browser assertions.

- **Surface:** Web
- **JavaDoc:** [BrowserActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/browser/BrowserActions.html)

## Public methods

- `acceptAlert()`
- `accessibility()`
- `addCookie()`
- `and()`
- `assertContract()`
- `assertThat()`
- `authentication()`
- `blockNetworkResources()`
- `capturePageSnapshot()`
- `captureScreenshot()`
- `captureSnapshot()`
- `capturedNetworkTransactions()`
- `clearNetworkInterceptors()`
- `closeCurrentWindow()`
- `console()`
- `context()`
- `deleteAllCookies()`
- `deleteCookie()`
- `dialog()`
- `dismissAlert()`
- `downloads()`
- `emulation()`
- `fullScreenWindow()`
- `generateLightHouseReport()`
- `getAlertText()`
- `getAllCookies()`
- `getContext()`
- `getContextHandles()`
- `getCookie()`
- `getCookieDomain()`
- `getCookiePath()`
- `getCookieValue()`
- `getCurrentURL()`
- `getCurrentWindowTitle()`
- `getPageSource()`
- `getWindowHandle()`
- `getWindowHandles()`
- `getWindowHeight()`
- `getWindowPosition()`
- `getWindowSize()`
- `getWindowWidth()`
- `goOffline()`
- `importCookiesFrom()`
- `importHeaderToLocalStorage()`
- `intercept()`
- `interceptRequest()`
- `isAlertPresent()`
- `loadStorageState()`
- `maximizeWindow()`
- `mock()`
- `navigateBack()`
- `navigateForward()`
- `navigateToURL()`
- `navigateToURLWithBasicAuthentication()`
- `network()`
- `openNewTab()`
- `openNewWindow()`
- `permissions()`
- `refreshCurrentPage()`
- `replayContract()`
- `restoreNetwork()`
- `routeFromHar()`
- `saveStorageState()`
- `script()`
- `scrollToLoadAll()`
- `setContext()`
- `setWindowSize()`
- `startContractRecording()`
- `storage()`
- `switchToWindow()`
- `throttleNetwork()`
- `typeIntoPromptAlert()`
- `verifyContract()`
- `verifyThat()`
- `waitForLazyLoading()`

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
