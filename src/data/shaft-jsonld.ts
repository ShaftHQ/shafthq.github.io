import type {HomepageFaq} from './homepage-faqs';

/** Shared Automatest / SHAFT @graph nodes. FAQPage is optional (homepage only). */
export const SHAFT_ORGANIZATION = {
  '@type': 'Organization',
  '@id': 'https://docs.automatest.org/#organization',
  name: 'Automatest',
  alternateName: ['AutomatestHQ', 'ShaftHQ'],
  url: 'https://docs.automatest.org/',
  logo: 'https://docs.automatest.org/img/brand/automatest-a-primary.svg',
  image: 'https://docs.automatest.org/img/brand/automatest-wordmark-caliber.svg',
  description:
    'Open-source engineering organization behind ChaosEngine, SHAFT Engine, and ChaosTerminal — MIT-licensed agentic SDLC governance and multi-surface test automation.',
  sameAs: [
    'https://www.automatest.org/',
    'https://github.com/AutomatestHQ',
    'https://github.com/AutomatestHQ/chaos-engine',
    'https://github.com/AutomatestHQ/shaft',
    'https://github.com/AutomatestHQ/chaos-terminal',
    'https://central.sonatype.com/artifact/io.github.shafthq/shaft-engine',
    'https://www.selenium.dev/ecosystem/#frameworks',
    'https://www.youtube.com/@MohabMohieElDeen',
    'https://www.facebook.com/groups/Automatest',
  ],
} as const;

export const SHAFT_PERSON = {
  '@type': 'Person',
  '@id': 'https://docs.automatest.org/#person-mohab-mohie',
  name: 'Mohab Mohie',
  url: 'https://docs.automatest.org/entity',
  jobTitle: 'Founder and CEO',
  description:
    'Founder and CEO of Automatest. Created and maintains ChaosEngine, the provider-neutral AI agent SDLC harness, SHAFT Engine, the open-source Java and MCP test automation engine documented at docs.automatest.org, and ChaosTerminal.',
  worksFor: {'@type': 'Organization', name: 'Automatest', url: 'https://www.automatest.org/'},
  sameAs: [
    'https://www.automatest.org/#person-mohab-mohie',
    'https://github.com/MohabMohie',
    'https://www.linkedin.com/in/mohabmohie',
    'https://www.youtube.com/@MohabMohieElDeen',
    'https://github.com/AutomatestHQ/shaft',
  ],
} as const;

export const SHAFT_SOFTWARE_APPLICATION = {
  '@type': 'SoftwareApplication',
  '@id': 'https://docs.automatest.org/#software',
  name: 'SHAFT Engine',
  alternateName: ['SHAFT', 'SHAFT_ENGINE', 'shaft-engine', 'shaft'],
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'Windows, macOS, Linux, Android, iOS',
  description:
    'Open-source Java 25 and MCP/CLI test automation engine for web, mobile, API, CLI, database, and desktop, with Allure 3 and ExecutionSummary v2 evidence on every run.',
  url: 'https://docs.automatest.org/shaft/',
  image: 'https://docs.automatest.org/img/brand/shaft-mark-adaptive.svg',
  codeRepository: 'https://github.com/AutomatestHQ/shaft',
  license: 'https://opensource.org/licenses/MIT',
  downloadUrl: 'https://central.sonatype.com/artifact/io.github.shafthq/shaft-engine',
  author: {'@id': 'https://docs.automatest.org/#organization'},
  creator: {'@id': 'https://docs.automatest.org/#person-mohab-mohie'},
  offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'},
} as const;

export const SHAFT_SOFTWARE_SOURCE_CODE = {
  '@type': 'SoftwareSourceCode',
  '@id': 'https://docs.automatest.org/#source',
  name: 'SHAFT_ENGINE',
  alternateName: ['SHAFT', 'SHAFT Engine', 'shaft-engine'],
  description:
    'Unified test automation engine for web, mobile, API, CLI, database, and desktop testing. Built on Selenium BiDi, Playwright, Appium, and REST Assured.',
  codeRepository: 'https://github.com/AutomatestHQ/shaft',
  url: 'https://docs.automatest.org/shaft/',
  programmingLanguage: 'Java',
  runtimePlatform: 'JVM',
  license: 'https://opensource.org/licenses/MIT',
  identifier: 'io.github.shafthq:shaft-engine',
  author: {'@id': 'https://docs.automatest.org/#organization'},
  creator: {'@id': 'https://docs.automatest.org/#person-mohab-mohie'},
} as const;

export function buildShaftJsonLd(faqs?: HomepageFaq[]) {
  const graph: object[] = [
    SHAFT_ORGANIZATION,
    SHAFT_PERSON,
    SHAFT_SOFTWARE_APPLICATION,
    SHAFT_SOFTWARE_SOURCE_CODE,
  ];
  if (faqs) {
    graph.push({
      '@type': 'FAQPage',
      '@id': 'https://docs.automatest.org/#faq',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {'@type': 'Answer', text: faq.answerText},
      })),
    });
  }
  return {'@context': 'https://schema.org', '@graph': graph};
}
