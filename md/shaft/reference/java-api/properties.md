# SHAFT.Properties — Java 25 API Reference

Strongly typed runtime access and fluent overrides for Platform, Web, Mobile, API, Reporting, Timeouts, Visuals, and Healenium/Heal.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/properties
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.Properties

Strongly typed runtime access and fluent overrides for Platform, Web, Mobile, API, Reporting, Timeouts, Visuals, and Healenium/Heal.

- **Surface:** Configuration
- **JavaDoc:** [SHAFT.Properties JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/properties/internal/Properties.html)

## Usage example

```java
SHAFT.Properties.web.set().headlessExecution(true);
var target = SHAFT.Properties.web.targetBrowserName();
SHAFT.Validations.assertThat().object(target).isNotNull();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
