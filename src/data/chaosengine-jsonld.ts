import {chaosEngineFaqs} from './chaosengine-faqs';
import projectSignals from './project-signals.json';
import {SHAFT_ORGANIZATION, SHAFT_PERSON} from './shaft-jsonld';

/**
 * ChaosEngine page @graph. Organization + Person are the shared Automatest nodes
 * (same @id and body as the homepage graph). FAQPage text comes from the same
 * source as the visible <details>, so it matches byte-for-byte.
 */
export const CHAOSENGINE_VERSION = projectSignals.chaosVersion;
export const CHAOSENGINE_DISAMBIGUATION_AR =
  'ChaosEngine مش لعبة The Chaos Engine بتاعت Bitmap Brothers سنة 1993، ومش أداة chaos engineering أو fault injection.';
export const CHAOSENGINE_DISAMBIGUATION =
  'ChaosEngine is not The Chaos Engine, the 1993 Bitmap Brothers video game, and it is not chaos-engineering or fault-injection tooling.';
const DESCRIPTION =
  'An MIT-licensed provider-neutral Python 3.14 AI agent harness (portable working contract for coding agents). Installs canonical skills, host adapters, and verified local tooling across 10 AI hosts (8 hook-integrated: Claude Code, Codex, Gemini CLI, Grok, GitHub Copilot, Cursor, Antigravity, and OpenCode; plus instruction-only Grok-Bot and OpenBot) without tying a project to one model or client. Ships in AutomatestHQ/chaos-engine. ' +
  CHAOSENGINE_DISAMBIGUATION +
  ' ' +
  CHAOSENGINE_DISAMBIGUATION_AR;
const PAGE = 'https://docs.automatest.org/chaos/';
const SOURCE = 'https://github.com/AutomatestHQ/chaos-engine';
const ORG_REF = {'@id': SHAFT_ORGANIZATION['@id']};
const PERSON_REF = {'@id': SHAFT_PERSON['@id']};

const chaosEngineJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    SHAFT_ORGANIZATION,
    SHAFT_PERSON,
    {
      '@type': 'SoftwareApplication',
      '@id': `${PAGE}#software`,
      name: 'ChaosEngine',
      alternateName: ['chaos-engine', 'chaosengine-harness'],
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Windows, macOS, Linux',
      description: DESCRIPTION,
      url: PAGE,
      image: 'https://docs.automatest.org/img/brand/chaosengine-symbol-primary.svg',
      codeRepository: SOURCE,
      license: 'https://opensource.org/licenses/MIT',
      softwareVersion: CHAOSENGINE_VERSION,
      author: ORG_REF,
      creator: PERSON_REF,
      offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'},
    },
    {
      '@type': 'SoftwareSourceCode',
      '@id': `${PAGE}#source`,
      name: 'chaos-engine',
      description: DESCRIPTION,
      codeRepository: SOURCE,
      url: PAGE,
      license: 'https://opensource.org/licenses/MIT',
      author: ORG_REF,
      creator: PERSON_REF,
    },
    {
      '@type': 'FAQPage',
      '@id': `${PAGE}#faq`,
      mainEntity: chaosEngineFaqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        inLanguage: faq.lang,
        acceptedAnswer: {'@type': 'Answer', text: faq.answerText},
      })),
    },
  ],
};

/** Same graph without FAQPage, for CE routes that do not render the visible FAQ. */
export const chaosEngineJsonLdNoFaq = {
  ...chaosEngineJsonLd,
  '@graph': chaosEngineJsonLd['@graph'].filter(
    (node) => (node as {'@type': string})['@type'] !== 'FAQPage',
  ),
};

export default chaosEngineJsonLd;
