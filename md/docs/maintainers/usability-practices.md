# User guide usability practices

The ten human and ten agent practices applied across the SHAFT user guide.

Canonical HTML: https://docs.automatest.org/docs/maintainers/usability-practices
Hub Index: https://docs.automatest.org/llms.txt

# User guide usability practices

This note is the research record for the usability pass. Each practice names a source and the change on this site.

## Human practices

1. **Task-first path.** Say what the page is, who it is for, and the next step before the detail. Source: [Diátaxis](https://diataxis.fr/start-here/). Site: every guide page opens with a page-orientation block (title, description, next link). The landing page leads with the dual-product hero cards (Explore Chaos Engine Docs, For AI Agents, Explore SHAFT Docs, Java API & MCP).
2. **Lead with the answer.** Put the conclusion in the first lines. Source: [Nielsen Norman Group, Inverted Pyramid](https://www.nngroup.com/articles/inverted-pyramid/). Site: the landing hero states what Chaos Engine and SHAFT Engine are and links to their docs; orientation blocks repeat the page description first.
3. **Scannable headings.** Short sections with real headings, not walls of prose. Source: [Nielsen Norman Group, How Users Read on the Web](https://www.nngroup.com/articles/how-users-read-on-the-web/). Site: existing heading outline kept; dependency and reporting facts are separate terms in definition lists.
4. **One term per concept.** Do not rename the product or the engine mid-page. Source: [Microsoft Writing Style Guide, Use simple words and sentences](https://learn.microsoft.com/en-us/style-guide/word-choice/use-simple-words-concise-sentences). Site: pages say SHAFT for the framework and `shaft-engine` for the Maven artifact. The orientation line names the audience by product: “For engineers and coding agents using Chaos Engine.”, “For engineers and coding agents using SHAFT.”, or “ShaftHQ maintainer runbooks and site operations.”
5. **Examples a reader can copy.** Source: [Google developer documentation style guide, Code samples](https://developers.google.com/style/code-samples). Site: the docs quality check still requires a fenced sample on every public page. Boundary pages keep their Java and XML samples next to the lists.
6. **Reflow on a phone.** Two-dimensional scrolling is for real data tables, not prose. Source: [WCAG 2.2, Understanding 1.4.10 Reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html). Site: issue #1085 lists are definition lists. Property matrices stay in a named scroll region because they are columnar data.
7. **One primary action.** Source: [Nielsen Norman Group, Visual Hierarchy](https://www.nngroup.com/articles/visual-hierarchy-ux-definition/). Site: each dual-product landing hero card has one primary CTA and one secondary link—Chaos Engine offers “Explore Chaos Engine Docs” and “For AI Agents”, and SHAFT offers “Explore SHAFT Docs” and “Java API & MCP”.
8. **Link text says where it goes.** Source: [WCAG 2.2, Understanding 2.4.4 Link Purpose](https://www.w3.org/WAI/WCAG22/Understanding/link-purpose-in-context.html). Site: the existing content check rejects “click here”. Orientation links use the next page title.
9. **Chunk related facts.** Source: [Nielsen Norman Group, Chunking](https://www.nngroup.com/articles/chunking/). Site: each former table row is one term and one definition, not a stretched row.
10. **Stay inside one design language.** Source: [Nielsen Norman Group, Maintain Consistency and Adhere to Standards](https://www.nngroup.com/articles/consistency-and-standards/). Site: buttons, type, and color stay on the existing landing and Infima tokens. No new palette.

## Agent practices

1. **A small `llms.txt` index.** Source: [llms.txt](https://llmstxt.org/). Site: `scripts/build-dual-llms-txt.mjs` writes `static/llms.txt` plus per-product `static/chaos/llms.txt` and `static/shaft/llms.txt` indexes (along with their `llms-full.txt` files and combined `static/llms-full.txt`).
2. **A Markdown form of each page.** Source: [llms.txt, Markdown versions](https://llmstxt.org/). Site: the same script writes `static/md/<route>.md` and the product indexes link there.
3. **Keep the index to one fetch.** Source: [llms.txt](https://llmstxt.org/). Site: `static/llms.txt` stays a short hub router to per-product `/chaos/llms.txt` and `/shaft/llms.txt` indexes, which list each page’s title, Markdown link, and full front-matter description. Full page bodies stay in `llms-full.txt` and the per-page Markdown files.
4. **Same-origin links.** Source: [llms.txt](https://llmstxt.org/). Site: index URLs use `https://docs.automatest.org` (matching `SITE_URL` in `docusaurus.config.js`, set as `SITE_URL` in `scripts/build-dual-llms-txt.mjs`).
5. **An in-page pointer.** Source: [llms.txt](https://llmstxt.org/). Site: the orientation block links `/chaos/llms.txt` on Chaos Engine docs, `/shaft/llms.txt` on SHAFT docs, or `/llms.txt` on maintainer docs, plus the Markdown URL for that page.
6. **Sections that do not depend on “above”.** Source: [Google developer documentation style guide, Cross-references](https://developers.google.com/style/cross-references). Site: `docs-shaft/start/upgrade/run.mdx` links directly to sibling upgrade pages instead of “see above” (the standalone IntelliJ IDEA plugin is retired; no IntelliJ upgrade step exists). The pointer tells agents each heading stands alone and to cite its anchor.
7. **Stable heading anchors.** Source: [Docusaurus, Heading IDs](https://docusaurus.io/docs/markdown-features/toc). Site: the restructured sections keep the previous heading text, so the existing ids remain.
8. **Front matter a tool can read.** Source: [Docusaurus Markdown front matter](https://docusaurus.io/docs/api/plugins/@docusaurus/plugin-content-docs#markdown-front-matter). Site: the index uses `title`, `description`, and slug from front matter. The orientation block prints the same description.
9. **Text, not pictures, carries the facts.** Source: [WCAG 2.2, Understanding 1.1.1 Non-text Content](https://www.w3.org/WAI/WCAG22/Understanding/non-text-content.html). Site: `scripts/build-dual-llms-txt.mjs` exports Markdown mirrors directly from the source `.md`/`.mdx` files (emitting `# <title>`, description, and expanded snippet components rather than `docs-loader` output), and the landing evidence diagrams keep text alternatives.
10. **State the canonical HTML URL inside the Markdown file.** Source: [llms.txt](https://llmstxt.org/). Site: each generated Markdown file starts with `# <title>`, the page description, `Canonical HTML:`, and `Hub Index:` (`https://docs.automatest.org/llms.txt`).

## Scroll-region exception

These pages were restructured so the named lists do not scroll horizontally at 390px, including the reporting quick reference at 1440px:

- `/shaft/start/upgrade/reference` (methods that require `shaft-visual`, functionality that remains in `shaft-engine`, BrowserStack SDK rows)
- `/shaft/start/upgrade/run` (missing-provider troubleshooting)
- `/shaft/reference/reporting` (All Reporting Properties)

Other tables, including the properties catalog, stay in `.table-scroll`. They are columnar data. The wrapper is a named, keyboard-reachable region from the earlier wide-table work.
