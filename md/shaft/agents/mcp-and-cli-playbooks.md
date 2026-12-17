# MCP and CLI agent playbooks

Practical end-to-end playbooks for coding agents driving SHAFT Engine via shaft-cli v2 and shaft-mcp v2.

Canonical HTML: https://docs.automatest.org/shaft/agents/mcp-and-cli-playbooks
Hub Index: https://docs.automatest.org/llms.txt

# MCP and CLI agent playbooks

Choose the fastest deterministic workflow when automating or debugging a SHAFT Engine repository as an AI agent.

## Playbook 1: Triage a failing CI run

1. Run offline bundle analysis in stateless mode (`< 300 ms`):

```bash
shaft-cli --stateless triage target/allure-results --json
```

2. Inspect the generated `target/ExecutionSummaryReport.html` Healer patch card or apply verified ARIA locator fixes:

```bash
shaft-cli --stateless heal --apply
mvn test
```

## Playbook 2: Capture and generate a new Java 25 test

```bash
shaft-cli --session checkout web navigate "https://docs.automatest.org/" --headless
shaft-cli --session checkout web snapshot
shaft-cli --session checkout close
```

## Related

- [Single-page AI agent contract](/shaft/agents/)
- [Skills and caching](/shaft/agents/skills-and-caching)
- [MCP tools v2 reference](/shaft/reference/mcp-tools)
- [SHAFT CLI v2 reference](/shaft/reference/cli-commands)
