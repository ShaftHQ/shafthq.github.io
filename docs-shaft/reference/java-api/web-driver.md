---
id: web-driver
title: SHAFT.GUI.WebDriver — Java 25 API Reference
description: Primary W3C WebDriver & BiDi session facade exposing browser() (incl. browser().network()), element(), alert(), touch(), mobile(), async(), and assertThat()/verifyThat().
keywords: [SHAFT.GUI.WebDriver, Web & Mobile, Java 25, SHAFT Engine]
---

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
