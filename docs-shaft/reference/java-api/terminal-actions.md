---
id: terminal-actions
title: TerminalActions — Java 25 API Reference
description: Local shell and authenticated SSH session runner with exit-code and stream evidence.
keywords: [TerminalActions, CLI & SSH, Java 25, SHAFT Engine]
---

# TerminalActions

Local shell and authenticated SSH session runner with exit-code and stream evidence.

- **Surface:** CLI & SSH
- **JavaDoc:** [TerminalActions JavaDoc](https://automatesthq.github.io/shaft/shaft-engine/com/shaft/cli/TerminalActions.html)

## Public methods

- `close()`
- `downloadFile()`
- `executeTerminalCommand()`
- `forwardLocalPort()`
- `forwardRemotePort()`
- `getInstance()`
- `getJschSession()`
- `getPassphrase()`
- `getPassword()`
- `getRemoteInstance()`
- `isDockerizedTerminal()`
- `isRemoteTerminal()`
- `openShell()`
- `performSshCommand()`
- `performSshCommands()`
- `performTerminalCommand()`
- `performTerminalCommands()`
- `promptKeyboardInteractive()`
- `promptPassphrase()`
- `promptPassword()`
- `promptYesNo()`
- `quit()`
- `showMessage()`
- `uploadFile()`

## Usage example

```java
var result = SHAFT.CLI.terminal().performTerminalCommand("java -version");
SHAFT.Validations.assertThat().object(result).isNotNull();
```

## Related

- [All 20 SHAFT Java facades](/shaft/reference/java-api/)
- [Properties reference](/shaft/reference/properties/)
- [Troubleshooting](/shaft/troubleshooting/)
