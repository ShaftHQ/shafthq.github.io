# NetworkActions — Java 25 API Reference

BiDi request/response mocking, throttling, blocking, HAR capture, and NetworkTransaction assertions.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/network-actions
Hub Index: https://docs.automatest.org/llms.txt

# NetworkActions

BiDi request/response mocking, throttling, blocking, HAR capture, and NetworkTransaction assertions.

- **Surface:** Web BiDi
- **JavaDoc:** [NetworkActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/gui/browser/NetworkActions.html)

## Public methods

- `and()`
- `assertContract()`
- `block()`
- `blockUrls()`
- `capturedTransactions()`
- `clear()`
- `intercept()`
- `interceptRequest()`
- `mock()`
- `mockResponse()`
- `offline()`
- `online()`
- `replayContract()`
- `routeFromHar()`
- `startContractRecording()`
- `throttle()`
- `verifyContract()`

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().network().blockUrls("*.analytics.example");
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
