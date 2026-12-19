# SHAFT Engine Interactive Troubleshooting Decision Tree

Diagnostic decision tree and fixes for SHAFT Engine zero-test TestNG/JUnit SPI conflicts, locator healing, BiDi/Appium mismatches, and offline Allure triage.

Canonical HTML: https://docs.automatest.org/shaft/troubleshooting
Hub Index: https://docs.automatest.org/llms.txt

# SHAFT Engine Troubleshooting & Diagnostics {/* #troubleshooting */}

```mermaid
flowchart TD
  A["SHAFT Test or Agentic Run Issue"] --> B{"Failure Signature?"}
  B -->|"Tests run: 0, Failures: 0 (mvn test -Dtest=...)"| C["Check residual JUnit SPI in META-INF/services or -Ptestng"]
  B -->|"Element not found / DOM changed"| D["Inspect ExecutionSummaryReport v2 Healer Patch Card"]
  B -->|"Browser / BiDi / Appium driver mismatch"| E["Run shaft-cli doctor env --stdio-ok --json"]
  B -->|"CI failure bundle offline root-cause"| F["Run shaft-cli triage --dir target/allure-results --json"]
```

<details>
<summary><strong>1. <code>mvn test -Dtest=MyTestNgClass</code> exits green with <code>Tests run: 0</code></strong></summary>

- **Probe:** `ls src/test/resources/META-INF/services/`
- **Root Cause:** Residual `org.junit.platform.launcher.LauncherSessionListener` SPI file auto-activates JUnit Platform and ignores TestNG selectors.
- **Fix:** Remove generated test SPI files from `src/test/resources/META-INF/services/` (keep them under `target/test-classes` only) or pass `-Ptestng`.
</details>

<details>
<summary><strong>2. Offline failure clustering &amp; locator healing after CI run</strong></summary>

- **Probe:** `shaft-cli triage --dir target/allure-results --json`
- **Fix:** Review explainable locator diffs in `target/ExecutionSummaryReport.html` and propose candidate ARIA patches with `shaft-cli healer propose repositoryRoot=. healingReportPath=target/shaft-heal/report.json sourcePath=<TestFile.java> --stdio-ok`.
</details>

## Run diagnostics

```bash
shaft-cli doctor env --stdio-ok --json
shaft-cli triage --dir target/allure-results --json
```

## Related

- [CLI commands v2 reference](/shaft/reference/cli-commands)
- [MCP tools v2 reference](/shaft/reference/mcp-tools)
- [Web testing guide](/shaft/guides/web-testing)
