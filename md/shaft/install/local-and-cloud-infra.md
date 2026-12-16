# Local and cloud test infrastructure

Provision managed Android emulators, Playwright browsers, Lighthouse, local AI models, and BrowserStack/Grid cloud execution.

Canonical HTML: https://docs.automatest.org/shaft/install/local-and-cloud-infra
Hub Index: https://docs.automatest.org/llms.txt

# Local and cloud test infrastructure

Use `shaft-cli setup` for deterministic, SHA-256 plan-approved provisioning of local mobile, browser, audit, and AI dependencies, or connect remote Selenium Grid and BrowserStack runners.

Check current setup status across profiles:

```bash
shaft-cli setup status --json
```

## Managed Android and Appium

```bash
shaft-cli setup status --profile MOBILE_ANDROID --mode MANAGED
shaft-cli setup plan \
  --profile MOBILE_ANDROID \
  --mode MANAGED \
  --output /absolute/path/android-plan.json
shaft-cli setup install \
  --plan /absolute/path/android-plan.json \
  --approve sha256:<reviewed-digest> \
  --accept-license android-sdk-license
shaft-cli setup verify --profile MOBILE_ANDROID --mode MANAGED
shaft-cli setup start \
  --plan /absolute/path/android-plan.json \
  --approve sha256:<reviewed-digest> \
  --accept-license android-sdk-license
shaft-cli setup logs --profile MOBILE_ANDROID
shaft-cli setup stop --profile MOBILE_ANDROID
```

## Managed Playwright browsers

```bash
shaft-cli setup status --profile PLAYWRIGHT --mode MANAGED
shaft-cli setup plan \
  --profile PLAYWRIGHT \
  --mode MANAGED \
  --output /absolute/path/playwright-plan.json
shaft-cli setup install \
  --plan /absolute/path/playwright-plan.json \
  --approve sha256:<reviewed-digest>
shaft-cli setup verify --profile PLAYWRIGHT --mode MANAGED
```

## Managed Lighthouse

```bash
shaft-cli setup status --profile LIGHTHOUSE
shaft-cli setup plan \
  --profile LIGHTHOUSE \
  --mode MANAGED \
  --output /absolute/path/lighthouse-plan.json
shaft-cli setup install \
  --plan /absolute/path/lighthouse-plan.json \
  --approve sha256:<reviewed-digest>
shaft-cli setup verify --profile LIGHTHOUSE
```

## Managed local AI runtime

```bash
shaft-cli setup status --profile LOCAL_AI --mode MANAGED
shaft-cli setup plan \
  --profile LOCAL_AI \
  --mode MANAGED \
  --operation INSTALL \
  --output /absolute/path/local-ai-plan.json
shaft-cli setup install \
  --plan /absolute/path/local-ai-plan.json \
  --approve sha256:<reviewed-digest> \
  --accept-license MIT \
  --accept-license Apache-2.0
shaft-cli setup verify --profile LOCAL_AI --mode MANAGED
shaft-cli doctor local-ai-status
```

For remote cloud capabilities and BrowserStack Local tunnels, inspect the [BrowserStack integration guide](/shaft/integrations/browserstack) and [local infrastructure reference](/shaft/start/local-infrastructure/reference).

## Related

- [Mobile and Flutter testing](/shaft/guides/mobile-and-flutter)
- [Web testing guide](/shaft/guides/web-testing)
- [Properties reference](/shaft/reference/properties/)
