# Guide for testers and SDETs

Pair ChaosEngine SDLC gates with SHAFT Engine verification, test-engineering skills, and strict zero-relaxation test policies.

Canonical HTML: https://docs.automatest.org/chaos/guides/testers-and-sdet
Hub Index: https://docs.automatest.org/llms.txt

# Guide for testers and SDETs

ChaosEngine treats tests as behavioral contracts: agents are blocked from weakening assertions or skipping suites to make checks appear green.

## Add SHAFT Engine testing skills

Install the optional `shaft-engine-users` add-on for guided E2E, API, mobile, and locator authoring:

```bash
curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash -s -- --with-shaft-engine-users
```

## Run the mechanical done gate

Before marking a delivery complete, verify the report against recorded test observations:

```bash
python3 .chaos-engine/tool.py pre-done REPORT.md --json
```

## Related

- [Add-on skill packs](/chaos/guides/addons)
- [SHAFT Engine AI agent contract](/shaft/agents/)
- [28 core skills catalog](/chaos/reference/skills-catalog)
