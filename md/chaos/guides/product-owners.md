# Guide for product owners

Convert GitHub issues and vague feature ideas into bounded acceptance specs and verifiable plan checklists with tool.py intake.

Canonical HTML: https://docs.automatest.org/chaos/guides/product-owners
Hub Index: https://docs.automatest.org/llms.txt

# Guide for product owners

Use Chaos Engine `intake` and `plan` commands to transform raw issues into testable acceptance criteria before implementation starts.

## Seed a structured plan from an issue

```bash
python3 .chaos-engine/tool.py intake 1225 --seed-plan --plan-task portal-revamp
python3 .chaos-engine/tool.py plan show portal-revamp --format md
```

## Approve or annotate plan steps

```bash
python3 .chaos-engine/tool.py plan approve portal-revamp --comment "1:Verified scope"
```

## Related

- [Guide for scrum masters and leads](/chaos/guides/scrum-masters-and-leads)
- [Runtime tool CLI reference](/chaos/reference/runtime-tool-cli)
- [Skills catalog](/chaos/reference/skills-catalog)
