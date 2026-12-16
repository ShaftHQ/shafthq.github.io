# Upgrade an existing Selenium or SHAFT suite

Migrate legacy SHAFT_ENGINE coordinates or raw Selenium suites onto modular shaft-bom with automated upgrade checks.

Canonical HTML: https://docs.automatest.org/shaft/walkthroughs/upgrade-existing-selenium-suite
Hub Index: https://docs.automatest.org/llms.txt

# Upgrade an existing Selenium or SHAFT suite

Move existing Selenium, Appium, REST Assured, or legacy `SHAFT_ENGINE` Maven suites onto modular `shaft-bom` incrementally without rewriting every test at once.

## Replace legacy coordinates

## Run the automated upgrade guide

Follow the step-by-step automated upgrader flow:

```bash
mvn test -Dtest=SmokeTest
```

See the full Diataxis upgrade pages for automated script options and rollback guarantees:

- [Run the automated upgrader](/shaft/start/upgrade/run)
- [How the upgrader works](/shaft/start/upgrade/how-it-works)
- [Upgrade module reference](/shaft/start/upgrade/reference)

## Related

- [First test to Allure report](/shaft/walkthroughs/first-test-to-allure-report)
- [Maven and JDK 25 installation](/shaft/install/maven-and-jdk25)
- [Troubleshooting](/shaft/troubleshooting/)
