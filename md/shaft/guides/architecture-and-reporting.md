# Architecture and reporting (Allure 3 & ExecutionSummary v2)

Understand SHAFT Engine's modular architecture, Allure 3.34.1 evidence pipeline, and standalone dark/light ExecutionSummaryReport v2.

Canonical HTML: https://docs.automatest.org/shaft/guides/architecture-and-reporting
Hub Index: https://docs.automatest.org/llms.txt

# Architecture and reporting

SHAFT attaches step-by-step screenshots, DOM/network traces, console logs, and test data automatically to Allure `3.34.1` and writes a self-contained dark/light `ExecutionSummaryReport.html` on every run.

## Evidence preview

![SHAFT ExecutionSummary v2 and Allure 3 Evidence](/img/animations/shaft-allure-evidence-dark.svg)

## Control diagnostic attachments

```bash
mvn test -DwhenToAttachSourceCode=FailuresOnly -Dallure.automaticallyOpen=false -DheadlessExecution=true
```

Attach custom evidence or open the local Allure report:

```bash
allure serve target/allure-results
```

## Deep-dive references

- [Modular architecture details](/shaft/features/modules)
- [Reporting properties and profiles](/shaft/reference/reporting)
- [SHAFT.Report Java API](/shaft/reference/java-api/report)

## Related

- [First test to Allure report](/shaft/walkthroughs/first-test-to-allure-report)
- [What's new capability atlas](/shaft/features/whats-new)
- [Troubleshooting](/shaft/troubleshooting/)
