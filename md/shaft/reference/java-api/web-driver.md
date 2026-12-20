# SHAFT.GUI.WebDriver — Java 25 API Reference

Primary W3C WebDriver & BiDi session facade exposing browser() (incl. browser().network()), element(), alert(), touch(), mobile(), async(), and assertThat()/verifyThat().

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/web-driver
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.GUI.WebDriver

Primary W3C WebDriver & BiDi session facade exposing browser() (incl. browser().network()), element(), alert(), touch(), mobile(), async(), and assertThat()/verifyThat().

- **Surface:** Web & Mobile
- **JavaDoc:** [SHAFT.GUI.WebDriver JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.GUI.WebDriver.html)

## Usage example

```java
var driver = new SHAFT.GUI.WebDriver();
driver.browser().navigateToURL("https://docs.automatest.org/");
driver.assertThat().browser().title().contains("Automatest");
driver.quit();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
