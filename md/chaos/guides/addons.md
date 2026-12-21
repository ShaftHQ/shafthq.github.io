# Optional ChaosEngine add-on skill packs

Install, inspect, and remove optional ChaosEngine add-ons for design QC, SHAFT Engine users, and SHAFT core contributors.

Canonical HTML: https://docs.automatest.org/chaos/guides/addons
Hub Index: https://docs.automatest.org/llms.txt

# Optional ChaosEngine add-on skill packs

A default ChaosEngine install gives you the lean 28-skill core only. ChaosEngine ships 7 built-in portable add-on packs under `addons/` (plus external SHAFT repository profiles) that stay opt-in and persist across upgrades until you remove them.

## Available add-ons

### Built-in portable add-on packs (7)

| Pack | Scope | Manifest |
| :--- | :--- | :--- |
| `design-skills` | UI direction, WCAG 2.2 contrast, motion/video cards, and `design_qc.py` gates | `addons/design-skills/SKILL.md` |
| `chaos-control` | Single-approval (`MAX_APPROVALS = 1`) live desktop, mobile, browser, and OculiX 4.0 sessions | `addons/chaos-control/SKILL.md` |
| `secure-by-design` | Zero-trust mTLS 1.3 + OIDC pairing, sealed CI/CD, ANR resilience, and MCP hardening | `addons/secure-by-design/SKILL.md` |
| `artcraft-suite` | Zero-LLM ArtCraft CLI and consent-gated `craft-ai-mcp` creative workflows | `addons/artcraft-suite/SKILL.md` |
| `course-studio` | Branch-tested technical course repo compiler and cross-chapter deck checks | `addons/course-studio/SKILL.md` |
| `owned-channel-comms` | Branded post, reply, and inbox triage guardrails across owned channels | `addons/owned-channel-comms/SKILL.md` |
| `job-search` | Role discovery, channel selection, and draft-only application workflows | `addons/job-search/SKILL.md` |

### Installer flags and SHAFT profiles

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
