# SHAFT Engine — Single-Page AI Agent Operating Contract

Single-page SHAFT Engine operating contract for AI coding agents covering shaft-cli v2 vs shaft-mcp v2 selection, 3-tier ARIA locators, and forbidden legacy patterns.

Canonical HTML: https://docs.automatest.org/shaft/agents
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT Engine Operating Contract for AI Coding Agents {/* #operating-contract */}

SHAFT Engine (`io.github.shafthq:shaft-bom:10.4.20261217`, Java `25` LTS) unifies Web (`Selenium 4.55.0 BiDi` + `Playwright 1.66.0`), Mobile (`Appium 11.1.0` + Flutter), API (`REST` / `GraphQL` / `SSE` / `gRPC`), Database (`JDBC`), CLI/SSH, and Desktop (`UIA` / `SikuliX` / `OCR`) testing with built-in Allure `3.34.1` and `ExecutionSummaryReport` v2 evidence.

## 1. Runtime Selection Matrix (`shaft-cli` vs `shaft-mcp` v2) {/* #runtime-matrix */}

| Scenario | Preferred Tool | Command / Invocation |
| :--- | :--- | :--- |
| Shell-capable coding agent (in-process AppCDS API, DB, File, Terminal, Properties, Visual) | `shaft-cli <cmd> --stateless` (`< 300 ms`, no MCP JVM) | `shaft-cli properties validate --stateless --json` |
| One-shot environment or failure diagnosis via stdio `shaft-mcp` | `shaft-cli doctor <action> --stdio-ok` | `shaft-cli doctor env --stdio-ok --json` |
| Multi-step interactive Web/Mobile/Desktop exploration & capture | `shaft-cli <cmd> --session <name>` persistent daemon (`--headed` or `--headless`) | `shaft-cli browser navigate url="https://example.org" --session checkout --auto-session --headed` |
| Local execution web dashboard & headless CI schedule runner | `shaft-cli dashboard` loopback server (`127.0.0.1:18765`) | `shaft-cli dashboard --self-test --json` |
| IDE host without shell execution (MCP-only client) | `shaft-mcp` v2 unified 6-surface server (`executionMode: "headed" \| "headless"`) | `mcp call web_navigate {"url":"https://example.org","executionMode":"headless"}` |

## 2. Three-Tier Locator Hierarchy {/* #locator-hierarchy */}

1. **Tier 1 — Semantic ID / Test Attribute:** `SHAFT.GUI.Locator.hasAnyTagName().and().hasId("checkout-submit").build()`
2. **Tier 2 — W3C ARIA Role & Accessible Name:** `SHAFT.GUI.Locator.hasRole(Role.BUTTON).and().hasAccessibleName("Pay Now").build()`
3. **Tier 3 — Scoped Relative Structural XPath:** `By.xpath("//section[@aria-label='Summary']//button[@type='submit']")`

## 3. Do Not Hallucinate — Forbidden & Retired Patterns {/* #negative-guardrails */}

- **Never write `Thread.sleep(...)`, explicit `WebDriverWait` boilerplate, or `PageFactory` (`@FindBy`)**: SHAFT synchronizes DOM, network, and animations automatically.
- **Never call deleted pre-v2 MCP tool names** (`playwright_click`, `playwright_navigate`, `natural_act`): use the unified v2 surface tools (`shaft-cli tools --json`).

## Verify live runtime tools

```bash
shaft-cli doctor env --stdio-ok --json
shaft-cli tools --json
```

## Related

- [MCP and CLI agent playbooks](/shaft/agents/mcp-and-cli-playbooks)
- [Skills and session caching](/shaft/agents/skills-and-caching)
- [20-facade Java 25 API reference](/shaft/reference/java-api/)
