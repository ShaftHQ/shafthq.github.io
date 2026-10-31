# REVIEW — SEO/AEO/GEO pilot 2 (shafthq.github.io) — Coach adversarial r2

- **Reviewer:** NEW independent adversarial (no prior involvement on this pilot)
- **Subject:** tip `f4d4b5d827cc116a015c9f23fb2b0b45aac3d90a` (local `seo-pilot-shaft-r1-fix` / BRANCH final); pack merge-base `68d18cdf`
- **Pack:** `seo-pilot-shaft/` (+ durable `/workspace/checkpoints/seo-pilot-shaft/`)
- **When:** 2026-10-31 13:34 Africa/Cairo (EET / UTC+2)
- **Scope:** plan + diffs only (no live publish; no PR). READ-ONLY except this review.
- **Prior:** Coach r1 FAIL `c325a5b` (`review/coach-adversarial-r1.md`); Chaos tech FAIL `/workspace/reviews/seo-pilot-tech-review.md` (same desktop blocker); remediation `d44849822f` + tip note `f4d4b5d827`
- **Carl claims:** not trusted; re-measured
- **retrieve:** used → graphify (hits: `seo-ai-visibility.test.js`, `fetch-project-signals.mjs`, desktop/sikuli docs; index stale vs `68d18cdf`); mempalace skipped(no-relevant-hits)
- **CE:** entry --full OK

## Verdict: **PASS**

All r1 blockers and required r2 items cleared. Residual apply risks (W1 dedupe, W2 signals refresh) remain documented and non-blocking for plan+diffs sign-off. Publish still needs Mohab OK + full apply with W1/W2 proof.

## Checklist

| Gate | Result | Notes |
|---|---|---|
| (1) SoftwareSourceCode.desktop + wording | **PASS** | `diffs/01-jsonld-graph.json:71` now includes **desktop**. Org (`:10`), SoftwareApplication (`:45`), FAQ Q1 EN (`:94`), AR Q1 (`:142`), and `diffs/03-llms-header.md` all list the six surfaces. Cap style aligned (lowercase web/mobile…desktop). |
| (2) AR FAQ ×3 | **PASS** | Three EG/MSA Qs in graph + `05-homepage-faqs.ts` + `05-faq-aeo-blocks.md`. Facts OK vs README (six surfaces + Allure every run), MIT, Welcome creator. No unsourced «أفضل» / comparative “best” claims. `rtl: true` documented; natural colloquial EG. `check-faq-byte-match.py` → OK (all 9). |
| (3) yarn build | **PASS** | Carl log `evidence/yarn-build-chaos-pass.log` real (SUCCESS, Done 11.13s) but WHEN.txt ties to `e49f1ea`. **Independent rerun:** tip `@graph` (desktop+AR×3) via `require('./_pilot/01-jsonld-graph.json')` on scratch `/workspace/scratch-seo-pilot-shaft-wt` → `NODE_OPTIONS=--max-old-space-size=5120 yarn build` exit 0 (~10.82s). Log: `evidence/yarn-build-coach-r2-rerun.log`. Built `index.html` contains tip SourceCode+9 FAQ (incl AR). |
| (4) Entity stats + base sha | **PASS** | `diffs/04-entity-page.md:22-23` prefer badges / **as-of** (pilot snapshot 418 / 10.4.20261031 @ 2026-10-31 13:17 Africa/Cairo). `PLAN.md` + `01-apply-notes.md` cite merge-base **`68d18cdf`** (matches `git merge-base HEAD origin/master`). |
| (5) One `@graph` per page | **PASS w/ WARN** | Proposed file is a single `@graph`. `01-apply-notes.md` §W1 requires exactly one injection and removal of page Head SoftwareApplication+FAQPage. Scratch apply of config-only still yields **3** `ld+json` on `/` (page App + old 3-Q FAQ + config `@graph`) — **apply must finish W1** before publish. |
| (6) Regression | **PASS** | JSON parses; types Org/Person/SoftwareApplication/SoftwareSourceCode/FAQPage; Offer price 0 only; no clients/trainee counts/secrets in diffs. `git diff --name-only 68d18cdf..HEAD` = `seo-pilot-shaft/**` only. Authors all `ChaosEngine <chaosengine@mail.grokbot.com>`. |

## Defects (blocking)

None.

## Nits / residual (non-blocking; apply/publish)

1. **W1** — Remove page-level `SoftwareApplication` + old FAQPage when config owns `@graph` (or reverse). Re-count `application/ld+json` on `/` after apply (=1 product graph, no competing FAQ/App).
2. **W2** — Refresh `project-signals.json` at apply (scratch page App still showed stale `softwareVersion` 10.4.20261013).
3. **Entity** — Prefer live shields badge over hardcoding 418 even with as-of.
4. **Channel** (`07`) human-only — OK.
5. Publish still needs Mohab direct go-ahead.

## Measure log

```
tip HEAD = f4d4b5d827
merge-base origin/master = 68d18cdf
01-jsonld-graph.json SoftwareSourceCode.description contains desktop
check-faq-byte-match.py → OK; AR Qs=3
rg أفضل/best claims in proposed answers → none (notes only)
JSON loads; 5 @graph types
git log 68d18cdf..HEAD authors → ChaosEngine ×6
git diff --name-only → seo-pilot-shaft/** only
yarn build (tip graph on scratch) → exit 0; log yarn-build-coach-r2-rerun.log
built index.html → tip @graph present + page-level dup App/FAQ (W1 residual)
README/docs desktop + MIT + creator → OK
```
