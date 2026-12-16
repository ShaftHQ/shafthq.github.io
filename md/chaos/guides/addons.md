# Optional ChaosEngine add-on skill packs

Install, inspect, and remove optional ChaosEngine add-ons for design QC, SHAFT Engine users, and SHAFT core contributors.

Canonical HTML: https://docs.automatest.org/chaos/guides/addons
Hub Index: https://docs.automatest.org/llms.txt

# Optional ChaosEngine add-on skill packs

A default ChaosEngine install gives you the lean core only. Extra skill packs ship as opt-in add-ons and persist across upgrades until you remove them.

## Available add-ons

| Add-on | Purpose | POSIX Flag | PowerShell Switch |
| :--- | :--- | :--- | :--- |
| `design-skills` | UI direction, contrast, media, and deterministic `design_qc.py` checks | `--with-design-skills` | `-WithDesignSkills` |
| `shaft-engine-users` | Test-writing skills for teams using SHAFT Engine | `--with-shaft-engine-users` | `-WithShaftEngineUsers` |
| `shaft-core-developers` | Contributor profile for changing SHAFT Engine itself | `--with-shaft-core-developers` | `-WithShaftCoreDevelopers` |

## Install and inspect add-ons

```bash
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash -s -- --with-design-skills --with-shaft-engine-users
python3 .chaos-engine/install.py addons --project . --json
```

Remove an add-on with `--without-<name>` (or `-Without<Name>` on Windows).

## Related

- [Install quickstart](/chaos/install/quickstart)
- [Guide for testers and SDETs](/chaos/guides/testers-and-sdet)
- [Installer CLI reference](/chaos/reference/installer-cli)
