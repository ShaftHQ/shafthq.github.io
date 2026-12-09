# Guide for scrum masters and engineering leads

Monitor active plans, durable background jobs, checkpoint handoffs, and fleet doctor health across teams.

Canonical HTML: https://shafthq.github.io/chaos/guides/scrum-masters-and-leads
Hub Index: https://shafthq.github.io/llms.txt

# Guide for scrum masters and engineering leads

Track live execution progress, coordinate long-running work across session boundaries, and verify compliance across repositories.

## Render a PR-ready checklist and inspect status

```bash
python3 .chaos-engine/tool.py plan show portal-revamp --format md --pr-section
python3 .chaos-engine/install.py status --project . --json
```

## Checkpoint and resume across sessions

```bash
python3 .chaos-engine/tool.py checkpoint portal-revamp "wave-2" --branch feat/portal --next "Run full a11y scan"
python3 .chaos-engine/tool.py resume portal-revamp
```

## Related

- [Guide for product owners](/chaos/guides/product-owners)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
- [Troubleshooting](/chaos/troubleshooting/)
