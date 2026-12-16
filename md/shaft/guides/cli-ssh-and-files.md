# CLI, SSH, and file verification

Run local shell, Docker, and SSH commands plus PDF, Excel, CSV, ZIP, and JSON assertions with SHAFT.CLI.

Canonical HTML: https://docs.automatest.org/shaft/guides/cli-ssh-and-files
Hub Index: https://docs.automatest.org/llms.txt

# CLI, SSH, and file verification

Automate local processes, authenticated SSH sessions, Dockerized terminals, and cross-OS file assertions with `SHAFT.CLI`.

## Execute terminal and file checks

```java
String versionOut = SHAFT.CLI.terminal().performTerminalCommand("mvn -version");
SHAFT.Validations.assertThat().object(versionOut).contains("Apache Maven");

String jsonText = SHAFT.CLI.file().readFile("target/ExecutionSummaryReport.json");
SHAFT.Validations.assertThat().object(jsonText).isNotNull();
```

## Deep-dive references

- [SHAFT.CLI Java API](/shaft/reference/java-api/cli)
- [TerminalActions Java API](/shaft/reference/java-api/terminal-actions)
- [FileActions Java API](/shaft/reference/java-api/file-actions)
- [SSH terminal guide](/shaft/reference/actions/CLI/SSH_Terminal)

## Related

- [Database testing](/shaft/guides/database-testing)
- [Desktop automation](/shaft/guides/desktop-automation)
- [SHAFT CLI v2 reference](/shaft/reference/cli-commands)
