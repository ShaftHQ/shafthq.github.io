# AlertActions — Java 25 API Reference

Native JavaScript alert, confirm, and prompt inspection and dismissal.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/alert-actions
Hub Index: https://docs.automatest.org/llms.txt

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
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("data:text/html,<script>alert('SHAFT')</script>");
var message = driver.alert().getAlertText();
driver.alert().acceptAlert();
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
