---
id: intellij
title: SHAFT IntelliJ IDEA plugin (retired)
description: Retirement notice for the SHAFT IntelliJ IDEA plugin and recommended replacements using SHAFT agentic skills, shaft-cli, shaft-mcp, and GitHub Copilot in IntelliJ IDEA.
slug: /agentic/intellij
tags: [intellij, retired, mcp, cli, skills, copilot-intellij]
---

# SHAFT IntelliJ IDEA plugin (retired)

:::warning Retired plugin
The standalone SHAFT IntelliJ IDEA plugin is retired. Its source repository is
archived at [`ShaftHQ/SHAFT_INTELLIJ`](https://github.com/ShaftHQ/SHAFT_INTELLIJ)
for historical reference only and is no longer maintained or published.
:::

Use SHAFT's supported agentic and IDE tools instead:

- **GitHub Copilot in IntelliJ IDEA (`copilot-intellij`)** — Configure
  `shaft-mcp` for JetBrains Copilot (`--copilot-intellij`) to call SHAFT Capture,
  Doctor, Heal, and guide tools directly inside IntelliJ IDEA. See
  [IntelliJ IDEA Copilot and `shaft-mcp`](/shaft/walkthroughs/intellij-and-agentic-copilot).
- **SHAFT agentic skills** — Install the first-party skill pack (`$shaft-developer`
  and specialist testing skills) for your coding agent via
  [Install SHAFT agent skills](/shaft/agentic/skills).
- **`shaft-mcp`** — Connect any supported MCP client to local SHAFT tools via
  [Connect `shaft-mcp`](/shaft/agentic/mcp) or the
  [Agentic installer](/shaft/install/agentic-installer).
- **`shaft-cli`** — Run Capture, Doctor, Heal, and setup checks directly from the
  terminal via [SHAFT CLI](/shaft/agentic/cli).

## Recommended replacement setup

Install `shaft-mcp` and SHAFT agentic skills for GitHub Copilot in IntelliJ IDEA
(`copilot-intellij`) from your project root, then verify the local CLI:

```bash
curl -fsSL https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh | sh -s -- --copilot-intellij --install-shaft-skills
shaft-cli doctor env --stateless --json
```

## Related

- [IntelliJ IDEA Copilot and `shaft-mcp`](/shaft/walkthroughs/intellij-and-agentic-copilot)
- [Install SHAFT agent skills](/shaft/agentic/skills)
- [Connect `shaft-mcp`](/shaft/agentic/mcp)
- [SHAFT CLI](/shaft/agentic/cli)
- [Agentic installer](/shaft/install/agentic-installer)
