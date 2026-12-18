# MCP and CLI agent playbooks

Practical end-to-end playbooks for coding agents driving SHAFT Engine via shaft-cli v2 and shaft-mcp v2.

Canonical HTML: https://docs.automatest.org/shaft/agents/mcp-and-cli-playbooks
Hub Index: https://docs.automatest.org/llms.txt

# MCP and CLI agent playbooks

Choose the fastest deterministic workflow when automating or debugging a SHAFT Engine repository as an AI agent.

## Playbook 1: Triage a failing CI run

1. Run offline bundle analysis without booting an MCP daemon:

```bash
shaft-cli triage --dir target/allure-results --json
```

2. Inspect the generated `target/ExecutionSummaryReport.html` Healer patch card or propose verified locator fixes:

```bash
shaft-cli healer propose repositoryRoot=. healingReportPath=target/shaft-heal/report.json sourcePath=src/test/java/LoginTest.java --stdio-ok
mvn test
```

## Playbook 2: Capture and generate a new Java 25 test

```bash
shaft-cli browser navigate url="https://docs.automatest.org/" --session checkout --auto-session --headless
shaft-cli browser aria --session checkout
shaft-cli session stop --name checkout
```

## Related

- [Single-page AI agent contract](/shaft/agents/)
- [Skills and caching](/shaft/agents/skills-and-caching)
- [MCP tools v2 reference](/shaft/reference/mcp-tools)
- [SHAFT CLI v2 reference](/shaft/reference/cli-commands)
