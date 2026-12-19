# First 5 minutes with ChaosEngine

Visual walkthrough from running the ChaosEngine one-line installer to passing the 20/20 doctor check and opening your first coding agent session.

Canonical HTML: https://docs.automatest.org/chaos/walkthroughs/first-5-minutes
Hub Index: https://docs.automatest.org/llms.txt

# First 5 minutes with ChaosEngine

Follow this walkthrough to provision ChaosEngine, inspect your 20/20 doctor health check, and launch your first agent session.

![ChaosEngine 5-minute install animated terminal walkthrough](/img/walkthroughs/chaos-first-5-min-install-animated.svg)

## Step 1: Run the installer

Run the installer for your operating system:

```bash
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash
```

```powershell
irm "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1" | iex
```

## Step 2: Run the smoke check (`doctor`)

Confirm all stores, host adapters, and hooks report healthy before opening a full host matrix:

```bash
python3 .chaos-engine/install.py doctor --project . --json
```

## Step 3: Watch the real clean-account install (optional)

<video
  controls
  preload="none"
  poster="/video/chaosengine-install/poster.png"
  style={{ width: '100%', borderRadius: '8px', border: '1px solid var(--b-line)' }}>
  <source src="/video/chaosengine-install/master-1080p.mp4" type="video/mp4" />
  <track
    kind="captions"
    src="/video/chaosengine-install/master-1080p.en.vtt"
    srcLang="en"
    label="English"
    default
  />
</video>

## Related

- [Project vs. user scope](/chaos/walkthroughs/project-vs-user-scope)
- [IDE and host tour](/chaos/walkthroughs/ide-and-host-tour)
- [Install quickstart](/chaos/install/quickstart)
- [Troubleshooting](/chaos/troubleshooting/)
