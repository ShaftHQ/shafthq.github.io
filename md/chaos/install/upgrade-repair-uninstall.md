# Upgrade, repair, and uninstall

Upgrade ChaosEngine to a pinned 40-hex commit, run targeted zero-LLM component repair, or cleanly roll back and uninstall.

Canonical HTML: https://docs.automatest.org/chaos/install/upgrade-repair-uninstall
Hub Index: https://docs.automatest.org/llms.txt

# Upgrade, repair, and uninstall

Chaos Engine separates targeted single-component repair from version upgrades and clean rollback.

## Targeted repair (zero LLM tokens)

Repair a single drifted component such as `graphify` or Python runtime without wiping stores:

```bash
python3 .chaos-engine/install.py repair --project . --component graphify
```

## Upgrade to a pinned release

Chaos Engine pins upgrades to an immutable 40-character commit SHA and refuses mutable `HEAD` references:

```bash
python3 .chaos-engine/install.py upgrade --project .
python3 .chaos-engine/install.py verify --project .
```

## Rollback or uninstall

```bash
python3 .chaos-engine/install.py rollback --project .
python3 .chaos-engine/install.py uninstall --project .
```

## Related

- [Troubleshooting](/chaos/troubleshooting/)
- [Installer CLI reference](/chaos/reference/installer-cli)
- [Install quickstart](/chaos/install/quickstart)
