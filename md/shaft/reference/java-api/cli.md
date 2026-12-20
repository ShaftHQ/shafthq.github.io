# SHAFT.CLI — Java 25 API Reference

Local process and remote SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON verification.

Canonical HTML: https://docs.automatest.org/shaft/reference/java-api/cli
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT.CLI

Local process and remote SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON verification.

- **Surface:** CLI & Files
- **JavaDoc:** [SHAFT.CLI JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/driver/SHAFT.CLI.html)

## Usage example

```java
var output = SHAFT.CLI.terminal().performTerminalCommand("echo shaft-ok");
SHAFT.Validations.assertThat().object(output).contains("shaft-ok");
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
