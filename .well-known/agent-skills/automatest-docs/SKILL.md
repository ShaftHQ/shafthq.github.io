---
name: automatest-docs
description: Maintain AutomatestHQ/docs Caliber v2.1 guides, zero-CLS dual-theme SVGs, llms.txt token budgets, and well-known discovery. Do not use for product runtime code.
license: MIT
metadata:
  author: AutomatestHQ
  tags: [automatest-docs, docusaurus, caliber-v21, llms-txt, well-known]
---

# Automatest Docs Portal Router

Canonical source: `https://github.com/AutomatestHQ/docs` (`https://docs.automatest.org`).
Enforces `tokens.css < 3,072 B`, zero-CLS paired `caliber-v1` SVGs (`< 3,584 B`, WCAG 2.2 AA `>= 4.5:1`, SC 1.4.11 `>= 3.0:1`), `llms.txt <= 4,096` estTokens, and `--merge` on `main`.
