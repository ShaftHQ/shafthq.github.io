# SHAFT IntelliJ plugin (retired)

The standalone SHAFT IntelliJ IDEA plugin has been retired; use SHAFT agentic skills, shaft-cli, shaft-mcp, and GitHub Copilot in IntelliJ IDEA instead.

Canonical HTML: https://docs.automatest.org/shaft/journeys/intellij
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT IntelliJ plugin (retired)

:::warning Retired plugin
The standalone SHAFT IntelliJ IDEA plugin is retired and archived at
[`ShaftHQ/SHAFT_INTELLIJ`](https://github.com/ShaftHQ/SHAFT_INTELLIJ).
:::

Choose one of the supported replacements for IntelliJ IDEA and terminal
workflows:

- Use **GitHub Copilot in IntelliJ IDEA (`copilot-intellij`)** with `shaft-mcp`
  via [IntelliJ IDEA Copilot and `shaft-mcp`](/shaft/walkthroughs/intellij-and-agentic-copilot).
- Install **SHAFT agentic skills** via [Install SHAFT skills](/shaft/journeys/skills).
- Connect **`shaft-mcp`** to Codex, Claude, Copilot, or Grok via
  [Connect an MCP client](/shaft/journeys/mcp).
- Run **`shaft-cli`** in the terminal via [Use `shaft-cli`](/shaft/journeys/cli).

```bash
curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot-intellij --install-shaft-skills
shaft-cli doctor env --stdio-ok --json
```

## Related

- [SHAFT IntelliJ IDEA plugin retirement notice](/shaft/agentic/intellij)
- [IntelliJ IDEA Copilot and `shaft-mcp`](/shaft/walkthroughs/intellij-and-agentic-copilot)
- [Connect an MCP client](/shaft/journeys/mcp)
- [Install SHAFT skills](/shaft/journeys/skills)
- [Use `shaft-cli`](/shaft/journeys/cli)
