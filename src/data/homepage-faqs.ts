import releases from './releases.json';

export type HomepageFaq = {
  question: string;
  /** Plain text for FAQPage JSON-LD and visible FAQ body (must stay byte-identical). */
  answerText: string;
};

export interface PortalSignalFaqInput {
  engineVersion: string;
  javaVersion: string;
  chaosSkills?: number;
  chaosHosts?: number;
  terminalVersion?: string;
}

/**
 * Unified dual-product portal FAQs (English only; visible <details> text and
 * FAQPage JSON-LD stay byte-for-byte identical).
 */
export function getPortalFaqs(signals: PortalSignalFaqInput): HomepageFaq[] {
  const skills = signals.chaosSkills ?? 28;
  const hosts = signals.chaosHosts ?? 10;
  const terminalVer = signals.terminalVersion ? ` (v${signals.terminalVersion})` : '';
  return [
    {
      question: 'How do ChaosEngine, SHAFT Engine, and ChaosTerminal work together?',
      answerText: `ChaosEngine (AutomatestHQ/chaos-engine) governs SDLC planning, AST retrieval, and mechanical review gates across ${hosts} AI hosts with ${skills} core skills (+ 7 opt-in add-ons), SHAFT Engine (AutomatestHQ/shaft) executes deterministic Java ${signals.javaVersion} and MCP/CLI verification across 6 test surfaces, and ChaosTerminal${terminalVer} pairs mobile devices over hardware-bound mTLS 1.3 to steer live agent runs remotely.`,
    },
    {
      question: 'What is ChaosEngine, and how do I install it without polluting git history?',
      answerText:
        'ChaosEngine is an MIT-licensed Python 3.14 SDLC agentic engineering harness (not the 1993 Bitmap Brothers video game and not fault-injection chaos engineering). Run the rootless user-scope installer from https://docs.automatest.org/install (AutomatestHQ/chaos-engine) to provision uv-managed Python 3.14, Graphify, MemPalace, Memory, and thin host adapters outside your git commits.',
    },
    {
      question: 'What is the current SHAFT Engine Maven BOM coordinate?',
      answerText: `Import io.github.shafthq:shaft-bom:${signals.engineVersion} inside Maven dependencyManagement with Java ${signals.javaVersion} LTS, or generate a ready-to-run pom.xml in one click using the SHAFT Project Generator at https://docs.automatest.org/project-generator.`,
    },
    {
      question: 'Can AI coding agents drive SHAFT Engine directly via MCP or CLI?',
      answerText:
        'Yes. Install shaft-mcp and shaft-cli v2 to let Claude Code, Codex, Gemini CLI, Cursor, Copilot, or OpenCode inspect live web, mobile, API, database, CLI, and desktop targets, run self-healing diagnostics, and collect Allure 3 evidence without manual boilerplate.',
    },
    {
      question: 'Is SHAFT free to use?',
      answerText:
        'Yes. ChaosEngine, SHAFT Engine, and ChaosTerminal are 100% free and open source under the MIT license.',
    },
    {
      question: 'Do legacy /docs/* URLs still resolve after the portal split?',
      answerText:
        'Yes. Every legacy /docs/* path redirects cleanly to its canonical /shaft/* or /chaos/* destination, while /docs/maintainers/* and https://automatesthq.github.io/shaft/ JavaDocs remain permanently accessible.',
    },
  ];
}

/**
 * Backward-compatible SHAFT FAQ helper preserved for callers and SEO contract tests.
 */
export function getHomepageFaqs(javaVersion: string): HomepageFaq[] {
  return getPortalFaqs({engineVersion: releases.engineVersion, javaVersion: javaVersion || releases.javaVersion});
}

export function homepageFaqPageJsonLd(faqs: HomepageFaq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answerText,
      },
    })),
  };
}
