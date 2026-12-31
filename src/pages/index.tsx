import React, { useEffect, useRef, useState } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import { useColorMode } from '@docusaurus/theme-common';
import { Highlight, themes, type PrismTheme } from 'prism-react-renderer';
import { ensurePrismLanguages } from '@site/src/lib/ensurePrismLanguages';
import { SharedImageViewer, type ProductImage } from '../components/ImageViewer';
import { CaliberDocsHeroMedia } from '../components/CaliberDocsHeroMedia';
import { CHAOSENGINE_DISAMBIGUATION } from '../data/chaosengine-jsonld';
import { getPortalFaqs } from '../data/homepage-faqs';
import projectSignals from '../data/project-signals.json';
import {
  SHAFT_ORGANIZATION,
  SHAFT_PERSON,
  SHAFT_SOFTWARE_APPLICATION,
  SHAFT_SOFTWARE_SOURCE_CODE,
} from '../data/shaft-jsonld';
import usageMetrics from '../data/usage-metrics.json';
import styles from './index.module.css';

ensurePrismLanguages();

type CodeLang = 'bash' | 'clike' | 'markup';

interface TabItem {
  id: string;
  label: string;
  summary?: string;
  code: string;
  lang: CodeLang;
  guideTo?: string;
  guideLabel?: string;
}

function tunePrismTheme(base: PrismTheme, replacements: Record<string, string>): PrismTheme {
  return {
    ...base,
    styles: base.styles.map((entry) => {
      const color = entry.style.color ? replacements[entry.style.color] : undefined;
      return color ? { ...entry, style: { ...entry.style, color } } : entry;
    }),
  };
}

// WCAG 2.2 AA (>= 4.5:1) contrast-verified token maps on --b-void (#FFFFFF light, #0F172A dark).
const LIGHT_CODE_THEME = tunePrismTheme(themes.github, {
  '#999988': '#525860',
  '#e3116c': '#b50d55',
  '#36acaa': '#186866',
  '#00a4db': '#006182',
  '#d73a49': '#ad2936',
  '#6f42c1': '#5a32a3',
  '#005cc5': '#004da8',
  '#22863a': '#17692b',
});

const DARK_CODE_THEME = tunePrismTheme(themes.dracula, {
  'rgb(98, 114, 164)': '#94a3b8',
  '#6272a4': '#94a3b8',
});

const CHAOS_ROLES: TabItem[] = [
  {
    id: 'dev',
    label: 'Developers & Architects',
    summary: 'Query Graphify AST call-graphs and MemPalace history before writing code, with mechanical scope and review gates.',
    code: 'python3 .chaos-engine/tool.py retrieve "handleCheckout"\npython3 .chaos-engine/tool.py plan new feat-checkout --from-md checklist.md',
    lang: 'bash',
    guideTo: '/chaos/guides/developers-and-architects',
    guideLabel: 'Architect & Dev Guide',
  },
  {
    id: 'sdet',
    label: 'Testers & SDETs',
    summary: 'Run deterministic verification suites and enforce zero-relaxation test quality with SHAFT Engine add-on skills.',
    code: 'curl -fsSL https://docs.automatest.org/install | sh -s -- --with-shaft-engine-users\npython3 .chaos-engine/install.py doctor --project . --json',
    lang: 'bash',
    guideTo: '/chaos/guides/testers-and-sdet',
    guideLabel: 'Tester & SDET Guide',
  },
  {
    id: 'po',
    label: 'Product Owners',
    summary: 'Turn vague feature requests into structured acceptance specs and requirement intake plans before implementation starts.',
    code: 'python3 .chaos-engine/tool.py intake 1225 --seed-plan --plan-task portal-revamp',
    lang: 'bash',
    guideTo: '/chaos/guides/product-owners',
    guideLabel: 'Product Owner Guide',
  },
  {
    id: 'sm',
    label: 'Scrum Masters & Leads',
    summary: 'Track live plan checklists, audit fleet doctor status, and enforce branch/PR hygiene across teams.',
    code: 'python3 .chaos-engine/tool.py plan show portal-revamp --format md --pr-section\npython3 .chaos-engine/install.py status --project . --json',
    lang: 'bash',
    guideTo: '/chaos/guides/scrum-masters-and-leads',
    guideLabel: 'Scrum Master Guide',
  },
];

const CHAOS_HOSTS: Array<[string, string]> = [
  ['Claude Code', 'CLAUDE.md + .claude/'],
  ['Codex CLI', 'AGENTS.md + .codex/'],
  ['Gemini CLI', 'GEMINI.md + .gemini/'],
  ['GitHub Copilot', '.github/copilot-instructions.md'],
  ['Cursor', '.cursor/rules/'],
  ['Antigravity', '.gemini/antigravity-cli/'],
  ['Grok CLI', '.grok/rules/'],
  ['OpenCode', 'opencode.json + skills/'],
  ['Grok-Bot', 'Autonomous bot profile'],
  ['OpenBot', 'Portable tool.py entry'],
];

const SHAFT_SURFACES: TabItem[] = [
  {
    id: 'web',
    label: 'Web',
    summary: `Selenium ${projectSignals.seleniumVersion} BiDi & Playwright ${projectSignals.playwrightVersion} backends with automatic waits, self-healing ARIA locators, and Allure screenshots.`,
    code: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.browser().navigateToURL("https://docs.automatest.org/");\ndriver.element().click(SHAFT.GUI.Locator.hasRole(Role.BUTTON).and().hasAccessibleName("Get started").build());',
    lang: 'clike',
    guideTo: '/shaft/guides/web-testing',
    guideLabel: 'Web Testing Guide',
  },
  {
    id: 'mobile',
    label: 'Mobile & Flutter',
    summary: `Appium ${projectSignals.appiumVersion} Android/iOS touch gestures, managed emulator provisioning, and Flutter finder integration.`,
    code: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.touch().tap(SHAFT.GUI.Locator.accessibilityId("Views"));\ndriver.verifyThat().element(By.id("screen")).exists();',
    lang: 'clike',
    guideTo: '/shaft/guides/mobile-and-flutter',
    guideLabel: 'Mobile & Flutter Guide',
  },
  {
    id: 'api',
    label: 'API',
    summary: 'Fluent REST, GraphQL, SSE, gRPC, OAuth2, and JSON Schema contract assertions with full cURL evidence.',
    code: 'var api = new SHAFT.API("https://api.example.com");\napi.get("/users").setTargetStatusCode(200).perform();\napi.verifyThatResponse().matchesSchema("schemas/users.json");',
    lang: 'clike',
    guideTo: '/shaft/guides/api-testing',
    guideLabel: 'API Testing Guide',
  },
  {
    id: 'database',
    label: 'Database',
    summary: 'Parameterized JDBC queries, transactions, snapshots, and ResultSet assertions across PostgreSQL, MySQL, Oracle, SQL Server, and H2.',
    code: 'var db = new SHAFT.DB("jdbc:h2:mem:test");\nvar rows = db.executeSelectQuery("SELECT id, status FROM orders WHERE id = 1");\nSHAFT.Validations.assertThat().object(rows).isNotNull();',
    lang: 'clike',
    guideTo: '/shaft/guides/database-testing',
    guideLabel: 'Database Testing Guide',
  },
  {
    id: 'cli',
    label: 'CLI & SSH',
    summary: 'Local shell and authenticated SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON checks.',
    code: 'String out = SHAFT.CLI.terminal().performTerminalCommand("mvn -version");\nSHAFT.Validations.assertThat().object(out).contains("Apache Maven");',
    lang: 'clike',
    guideTo: '/shaft/guides/cli-ssh-and-files',
    guideLabel: 'CLI, SSH & Files Guide',
  },
  {
    id: 'desktop',
    label: 'Desktop',
    summary: 'Appium Windows UIA driver, SikuliX visual targets, and local OCR text verification in the same fluent API.',
    code: 'SHAFT.Properties.platform.set().targetPlatform("Windows").executionAddress("http://127.0.0.1:4723");\nvar driver = new SHAFT.GUI.WebDriver();\ndriver.element().type(By.name("Search"), "SHAFT");',
    lang: 'clike',
    guideTo: '/shaft/guides/desktop-automation',
    guideLabel: 'Desktop Automation Guide',
  },
];

const OSS_SUPPORTERS: Array<{ name: string; file: string; width: number; height: number }> = [
  { name: 'BrowserStack', file: '/img/supporters/browserstack.svg', width: 179, height: 31 },
  { name: 'LambdaTest (TestMu)', file: '/img/supporters/testmu.svg', width: 133, height: 42 },
  { name: 'Applitools', file: '/img/supporters/applitools.svg', width: 180, height: 34 },
  { name: 'JetBrains', file: '/img/supporters/jetbrains.svg', width: 32, height: 32 },
];

const COMMUNITY_ADOPTERS: Array<{ name: string; file: string }> = [
  { name: '_VOIS / Vodafone', file: '/img/community/vois.png' },
  { name: 'Vodafone Egypt', file: '/img/community/vodafone-egypt.svg' },
  { name: 'DXC Technology', file: '/img/community/dxc.png' },
  { name: 'STC', file: '/img/community/stc.svg' },
  { name: 'Solutions by STC', file: '/img/community/solutions-by-stc.svg' },
  { name: 'IDEMIA', file: '/img/community/idemia.png' },
  { name: 'Euronet', file: '/img/community/euronet.png' },
  { name: 'EFG Holding', file: '/img/community/efg-holding.png' },
  { name: 'Paymob', file: '/img/community/paymob.png' },
  { name: 'Jahez', file: '/img/community/jahez.png' },
  { name: 'GIZA Systems', file: '/img/community/giza-systems.png' },
  { name: 'Salt Bank', file: '/img/community/salt-bank.svg' },
];

const STARTER_AI_PROMPTS: Array<{ label: string; prompt: string }> = [
  {
    label: 'Configure ChaosEngine in Claude Code & Cursor',
    prompt: 'How do I install ChaosEngine in user scope and enable its 5-stage hooks across Claude Code and Cursor?',
  },
  {
    label: 'Migrate a Selenium Maven suite to SHAFT Java 25',
    prompt: 'Show me the minimal pom.xml BOM setup and 3-line Java 25 WebDriver migration path onto SHAFT Engine.',
  },
  {
    label: 'Connect shaft-mcp to an AI coding agent',
    prompt: 'How do I install shaft-mcp and shaft-cli v2 so an AI agent can run web and API verifications directly?',
  },
];

const PORTAL_FAQS = getPortalFaqs(projectSignals);

function openChaosDock(prompt?: string) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('chaosdock:open', { detail: { prompt } }));
}

function formatCompactMetric(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M+`;
  if (value >= 1_000) return `${Math.floor(value / 1_000)}K+`;
  return String(value);
}

/**
 * Pure-CSS light/dark diagram pair that keeps SSR and hydrated DOM trees
 * identical (avoiding Docusaurus ThemedImage's useIsBrowser() hydration unmount
 * that triggers Chromium layout-shift entries on ?docusaurus-theme=dark).
 */
function ThemeDiagram({
  lightSrc,
  darkSrc,
  alt,
  width,
  height,
  lazy = false,
  className,
  aspectRatio,
}: {
  lightSrc: string;
  darkSrc: string;
  alt: string;
  width: number;
  height: number;
  lazy?: boolean;
  className?: string;
  aspectRatio?: string;
}) {
  const baseClass = className || styles.diagramMedia;
  const aspectStyle: React.CSSProperties = { aspectRatio: aspectRatio || `${width} / ${height}` };
  return (
    <>
      <img
        src={lightSrc}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? 'lazy' : undefined}
        decoding={lazy ? 'async' : undefined}
        className={`${baseClass} ${styles.onlyLight}`}
        style={aspectStyle}
      />
      <img
        src={darkSrc}
        alt={alt}
        width={width}
        height={height}
        loading={lazy ? 'lazy' : undefined}
        decoding={lazy ? 'async' : undefined}
        className={`${baseClass} ${styles.onlyDark}`}
        style={aspectStyle}
      />
    </>
  );
}

function buildPortalJsonLd() {
  const orgRef = { '@id': SHAFT_ORGANIZATION['@id'] };
  const personRef = { '@id': SHAFT_PERSON['@id'] };
  const chaosDescription =
    `Portable Python 3.14 SDLC agentic engineering harness (${projectSignals.chaosSkills} core skills + 7 opt-in add-ons across ${projectSignals.chaosHosts} AI CLI and IDE hosts). ` +
    CHAOSENGINE_DISAMBIGUATION;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      SHAFT_ORGANIZATION,
      SHAFT_PERSON,
      {
        '@type': 'WebSite',
        '@id': 'https://docs.automatest.org/#website',
        name: 'Automatest Open-Source Engineering Hub',
        url: 'https://docs.automatest.org/',
        publisher: orgRef,
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://docs.automatest.org/#chaosengine',
        name: 'ChaosEngine',
        alternateName: ['chaos-engine', 'chaosengine-harness'],
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Linux, macOS, Windows',
        softwareVersion: projectSignals.chaosVersion,
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: 'https://github.com/AutomatestHQ/chaos-engine',
        url: 'https://docs.automatest.org/chaos/',
        image: 'https://docs.automatest.org/img/brand/chaosengine-symbol-primary.svg',
        description: chaosDescription,
        author: orgRef,
        creator: personRef,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'SoftwareSourceCode',
        '@id': 'https://docs.automatest.org/#chaosengine-source',
        name: 'chaos-engine',
        description: chaosDescription,
        codeRepository: 'https://github.com/AutomatestHQ/chaos-engine',
        url: 'https://docs.automatest.org/chaos/',
        image: 'https://docs.automatest.org/img/brand/chaosengine-symbol-primary.svg',
        programmingLanguage: 'Python',
        license: 'https://opensource.org/licenses/MIT',
        author: orgRef,
        creator: personRef,
      },
      {
        ...SHAFT_SOFTWARE_APPLICATION,
        softwareVersion: projectSignals.engineVersion,
      },
      SHAFT_SOFTWARE_SOURCE_CODE,
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://docs.automatest.org/#chaosterminal',
        name: 'ChaosTerminal',
        alternateName: ['chaos-terminal'],
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Android, Linux, macOS, Windows',
        softwareVersion: projectSignals.terminalVersion,
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: 'https://github.com/AutomatestHQ/chaos-terminal',
        url: 'https://github.com/AutomatestHQ/chaos-terminal',
        image: 'https://docs.automatest.org/img/brand/chaosterminal-symbol-primary.svg',
        description:
          'Hardware-bound mTLS 1.3 and SPKI-pinned Android mobile terminal companion and workstation daemon for steering remote AI coding agents.',
        author: orgRef,
        creator: personRef,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://docs.automatest.org/#chaoscut',
        name: 'ChaosCut',
        alternateName: ['chaos-cut'],
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Linux, macOS',
        license: 'https://opensource.org/licenses/Apache-2.0',
        codeRepository: 'https://github.com/AutomatestHQ/chaos-cut',
        url: 'https://docs.automatest.org/chaos/studio/chaos-cut-overview',
        image: 'https://docs.automatest.org/img/brand/chaoscut-symbol-primary.svg',
        description:
          'Brand-neutral open-source AI video, motion graphics, and narration studio combining ffmpeg, Remotion, Motion Canvas, fframes, and commercial-safe local models under a 4.8 GB VRAM stage ceiling.',
        author: orgRef,
        creator: personRef,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      },
      {
        '@type': 'VideoObject',
        '@id': 'https://docs.automatest.org/#install-video',
        name: 'ChaosEngine Clean-Account Zero-Root Install Walkthrough',
        description:
          'Real Linux clean-account terminal recording showing ChaosEngine user-scope installation, uv-managed Python 3.14 provisioning, and 20/20 doctor verification.',
        thumbnailUrl: 'https://docs.automatest.org/video/chaosengine-install/poster.png',
        contentUrl: 'https://docs.automatest.org/video/chaosengine-install/master-1080p.mp4',
        uploadDate: '2026-12-01',
        inLanguage: 'en',
        publisher: orgRef,
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://docs.automatest.org/#faq',
        mainEntity: PORTAL_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answerText },
        })),
      },
    ],
  };
}

function OverflowTabList({
  idPrefix,
  label,
  tabs,
  activeId,
  onSelect,
}: {
  idPrefix: string;
  label: string;
  tabs: Array<{ id: string; label: string }>;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [scrollState, setScrollState] = useState({ left: false, right: false });

  const measure = () => {
    const el = listRef.current;
    if (!el) return;
    setScrollState({
      left: el.scrollLeft > 2,
      right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
  };

  useEffect(() => {
    const el = listRef.current;
    if (!el) return undefined;
    measure();
    el.addEventListener('scroll', measure, { passive: true });
    if (typeof ResizeObserver === 'undefined') {
      return () => el.removeEventListener('scroll', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', measure);
      ro.disconnect();
    };
  }, [tabs, activeId]);

  const onKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % tabs.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = tabs.length - 1;
    else return;
    e.preventDefault();
    onSelect(tabs[next].id);
    const target = tabRefs.current[next];
    target?.focus();
    target?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  };

  const fadeClass = scrollState.left && scrollState.right
    ? styles.tabListFadeBoth
    : scrollState.right
      ? styles.tabListFadeRight
      : scrollState.left
        ? styles.tabListFadeLeft
        : '';

  const nudge = (direction: -1 | 1) => {
    const el = listRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(160, el.clientWidth * 0.65), behavior: 'smooth' });
  };

  return (
    <div className={styles.tabListWrap}>
      {scrollState.left ? (
        <button
          type="button"
          className={`${styles.tabScrollBtn} ${styles.tabScrollBtnLeft}`}
          aria-label={`Scroll ${label} left`}
          onClick={() => nudge(-1)}>
          ‹
        </button>
      ) : null}
      <div ref={listRef} className={`${styles.tabList} ${fadeClass}`} role="tablist" aria-label={label}>
        {tabs.map((tab, idx) => {
          const selected = tab.id === activeId;
          return (
            <button
              key={tab.id}
              id={`${idPrefix}-tab-${tab.id}`}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${idPrefix}-panel`}
              tabIndex={selected ? 0 : -1}
              className={`${styles.tabButton} ${selected ? styles.tabButtonActive : ''}`}
              onClick={() => onSelect(tab.id)}
              onKeyDown={(e) => onKeyDown(e, idx)}>
              {tab.label}
            </button>
          );
        })}
      </div>
      {scrollState.right ? (
        <button
          type="button"
          className={`${styles.tabScrollBtn} ${styles.tabScrollBtnRight}`}
          aria-label={`Scroll ${label} right`}
          onClick={() => nudge(1)}>
          ›
        </button>
      ) : null}
    </div>
  );
}

function CopyCodeRow({
  code,
  lang = 'bash',
  panelId,
  labelledById,
}: {
  code: string;
  lang?: CodeLang;
  panelId?: string;
  labelledById?: string;
}) {
  const { colorMode } = useColorMode();
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  const prismTheme = colorMode === 'dark' ? DARK_CODE_THEME : LIGHT_CODE_THEME;

  return (
    <div
      id={panelId}
      role={panelId ? 'tabpanel' : undefined}
      aria-labelledby={panelId ? labelledById : undefined}
      className={styles.codeRow}>
      <Highlight theme={prismTheme} code={code} language={lang}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className={styles.codePre} tabIndex={0}>
            <code>
              {tokens.map((line, lineIdx) => {
                const lineProps = getLineProps({ line });
                return (
                  <React.Fragment key={lineIdx}>
                    <span {...lineProps} style={undefined}>
                      {line.map((token, tokenIdx) => {
                        const tokenProps = getTokenProps({ token });
                        return <span key={tokenIdx} {...tokenProps} />;
                      })}
                    </span>
                    {lineIdx < tokens.length - 1 ? '\n' : null}
                  </React.Fragment>
                );
              })}
            </code>
          </pre>
        )}
      </Highlight>
      <button
        type="button"
        className={`${styles.copyBtn} ${copied ? styles.copyBtnCopied : ''}`}
        onClick={copy}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span className={styles.srOnly} role="status" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  );
}

export default function HomePage(): React.JSX.Element {
  return (
    <Layout
      title="ChaosEngine & SHAFT Engine"
      description="Automatest Open-Source Engineering Ecosystem — ChaosEngine, SHAFT Engine, ChaosTerminal, and ChaosCut">
      <Head>
        <script type="application/ld+json">{JSON.stringify(buildPortalJsonLd()).replace(/</g, '\\u003c')}</script>
      </Head>
      <HomeMain />
    </Layout>
  );
}

function HomeMain(): React.JSX.Element {
  const { colorMode } = useColorMode();
  const [chaosTab, setChaosTab] = useState<'unix' | 'win' | 'doctor'>('unix');
  const [shaftTab, setShaftTab] = useState<'java' | 'agentic' | 'bom'>('java');
  const [roleTab, setRoleTab] = useState<string>('dev');
  const [surfaceTab, setSurfaceTab] = useState<string>('web');
  const [zoomId, setZoomId] = useState<string | null>(null);

  const chaosHeroDarkSvg = useBaseUrl('/img/animations/chaosengine-sdlc-hero-animated.svg');
  const chaosHeroLightSvg = useBaseUrl('/img/animations/chaosengine-sdlc-hero-light.svg');
  const shaftEvidenceLightSvg = useBaseUrl('/img/animations/shaft-allure-evidence-light.svg');
  const shaftEvidenceDarkSvg = useBaseUrl('/img/animations/shaft-allure-evidence-dark.svg');
  const betterTogetherDarkSvg = useBaseUrl('/img/animations/better-together-closed-loop-animated.svg');
  const betterTogetherLightSvg = useBaseUrl('/img/animations/better-together-closed-loop-light.svg');
  const chaosWalkthroughDarkSvg = useBaseUrl('/img/walkthroughs/chaos-first-5-min-install-animated.svg');
  const chaosWalkthroughLightSvg = useBaseUrl('/img/walkthroughs/chaos-first-5-min-install-light.svg');
  const shaftWalkthroughDarkSvg = useBaseUrl('/img/walkthroughs/shaft-3line-to-allure-animated.svg');
  const shaftWalkthroughLightSvg = useBaseUrl('/img/walkthroughs/shaft-3line-to-allure-light.svg');
  const docsHeroLightGif = useBaseUrl('/img/hero/hero-light.gif');
  const docsHeroDarkGif = useBaseUrl('/img/hero/hero-dark.gif');
  const docsHeroLightPoster = useBaseUrl('/img/hero/hero-light-poster.png');
  const docsHeroDarkPoster = useBaseUrl('/img/hero/hero-dark-poster.png');

  const isDark = colorMode === 'dark';
  const diagrams: ProductImage[] = [
    {
      id: 'chaos-sdlc',
      title: 'ChaosEngine Live Plan TUI and 5-Stage Hook Gates',
      body: 'Live SDLC plan orchestration and determinism gates.',
      image: isDark ? chaosHeroDarkSvg : chaosHeroLightSvg,
      preview: isDark ? chaosHeroDarkSvg : chaosHeroLightSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'ChaosEngine Live Plan TUI and 5-Stage Hook Gates',
      width: 960,
      height: 360,
    },
    {
      id: 'shaft-evidence',
      title: 'SHAFT ExecutionSummary v2 and Healer Patch Card',
      body: 'Self-healing locator diagnostics and failure forensics.',
      image: isDark ? shaftEvidenceDarkSvg : shaftEvidenceLightSvg,
      preview: isDark ? shaftEvidenceDarkSvg : shaftEvidenceLightSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'SHAFT ExecutionSummary v2 and Healer Patch Card',
      width: 880,
      height: 320,
    },
    {
      id: 'better-together',
      title: 'ChaosEngine and SHAFT Engine closed-loop SDLC diagram',
      body: 'Closed-loop orchestration across 6 verification surfaces.',
      image: isDark ? betterTogetherDarkSvg : betterTogetherLightSvg,
      preview: isDark ? betterTogetherDarkSvg : betterTogetherLightSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'ChaosEngine and SHAFT Engine closed-loop SDLC diagram',
      width: 960,
      height: 310,
    },
    {
      id: 'chaos-walkthrough',
      title: 'ChaosEngine 5-Minute Install',
      body: 'Animated terminal walkthrough of ChaosEngine 5-minute install and doctor check.',
      image: isDark ? chaosWalkthroughDarkSvg : chaosWalkthroughLightSvg,
      preview: isDark ? chaosWalkthroughDarkSvg : chaosWalkthroughLightSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'Animated terminal walkthrough of ChaosEngine 5-minute install and doctor check',
      width: 920,
      height: 330,
    },
    {
      id: 'shaft-walkthrough',
      title: 'SHAFT 3-Line Java 25 to Allure 3',
      body: 'Animated walkthrough from 3-line Java 25 SHAFT test to Allure 3 and ExecutionSummary report.',
      image: isDark ? shaftWalkthroughDarkSvg : shaftWalkthroughLightSvg,
      preview: isDark ? shaftWalkthroughDarkSvg : shaftWalkthroughLightSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'Animated walkthrough from 3-line Java 25 SHAFT test to Allure 3 and ExecutionSummary report',
      width: 920,
      height: 310,
    },
  ];
  const activeDiagram = diagrams.find((d) => d.id === zoomId) ?? null;

  const chaosSnippets: Record<'unix' | 'win' | 'doctor', { code: string; lang: CodeLang }> = {
    unix: {
      code: 'curl -fsSL https://docs.automatest.org/install | sh',
      lang: 'bash',
    },
    win: {
      code: 'irm "https://docs.automatest.org/install" | iex',
      lang: 'bash',
    },
    doctor: {
      code: 'python3 .chaos-engine/install.py doctor --project .',
      lang: 'bash',
    },
  };
  const shaftSnippets: Record<'java' | 'agentic' | 'bom', { code: string; lang: CodeLang }> = {
    java: {
      code: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.browser().navigateToURL("https://docs.automatest.org/");\ndriver.verifyThat().browser().title().contains("Automatest");',
      lang: 'clike',
    },
    agentic: {
      code: 'curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh" | bash',
      lang: 'bash',
    },
    bom: {
      code: `<dependency>\n  <groupId>io.github.shafthq</groupId>\n  <artifactId>shaft-bom</artifactId>\n  <version>${projectSignals.engineVersion}</version>\n  <type>pom</type>\n  <scope>import</scope>\n</dependency>`,
      lang: 'markup',
    },
  };

  const activeRole = CHAOS_ROLES.find((r) => r.id === roleTab) || CHAOS_ROLES[0];
  const activeSurface = SHAFT_SURFACES.find((s) => s.id === surfaceTab) || SHAFT_SURFACES[0];

  return (
    <>
      <main data-testid="landing-main">
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.eyebrow}>Automatest Open-Source Engineering Ecosystem</div>
            <h1 className={styles.heroHeadline}>
              Autonomous SDLC Governance Meets Evidence-Backed Test Automation.
            </h1>
            <div className={styles.heroSplit}>
              <article className={styles.productCard} data-product="chaos">
                <div className={styles.cardHeader}>
                  <ThemedImage
                    alt="Chaos Engine"
                    sources={{
                      light: useBaseUrl('/img/brand/chaos-engine-lockup-light.svg'),
                      dark: useBaseUrl('/img/brand/chaos-engine-lockup-dark.svg'),
                    }}
                    width={1043}
                    height={240}
                    style={{ height: '42px', width: 'auto', aspectRatio: '1042.8 / 240', borderRadius: '8px' }}
                  />
                  <span className={styles.cardMeta}>
                    Python 3.14 · v{projectSignals.chaosVersion} · {projectSignals.chaosSkills} Core Skills · {projectSignals.chaosHosts} Hosts
                  </span>
                </div>
                <p>
                  The provider-neutral software engineering agentic harness turning Claude Code, Codex, Gemini CLI,
                  Grok, Copilot, Cursor, Antigravity, and OpenCode into disciplined architects, developers, testers,
                  product owners, and scrum masters across any repository.
                </p>
                <OverflowTabList
                  idPrefix="chaos-qs"
                  label="ChaosEngine Quickstart"
                  tabs={[
                    { id: 'unix', label: 'macOS / Linux' },
                    { id: 'win', label: 'Windows PowerShell' },
                    { id: 'doctor', label: 'Verify Doctor' },
                  ]}
                  activeId={chaosTab}
                  onSelect={(id) => setChaosTab(id as 'unix' | 'win' | 'doctor')}
                />
                <CopyCodeRow
                  panelId="chaos-qs-panel"
                  labelledById={`chaos-qs-tab-${chaosTab}`}
                  code={chaosSnippets[chaosTab].code}
                  lang={chaosSnippets[chaosTab].lang}
                />
                <figure className={styles.diagramFigure}>
                  <ThemeDiagram
                    alt="ChaosEngine Live Plan TUI and 5-Stage Hook Gates"
                    lightSrc={chaosHeroLightSvg}
                    darkSrc={chaosHeroDarkSvg}
                    width={960}
                    height={360}
                  />
                  <button
                    type="button"
                    className={styles.diagramZoomBtn}
                    aria-label="Tap to zoom: ChaosEngine Live Plan TUI and 5-Stage Hook Gates"
                    onClick={() => setZoomId('chaos-sdlc')}>
                    Tap to zoom
                  </button>
                </figure>
                <div className={styles.ctaRow}>
                  <Link className={styles.primaryCta} to="/chaos/">
                    Explore ChaosEngine Docs <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                  <Link className={styles.secondaryCta} to="/chaos/agents/">
                    For AI Agents <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>

              <article className={styles.productCard} data-product="shaft">
                <div className={styles.cardHeader}>
                  <ThemedImage
                    alt="SHAFT Engine"
                    sources={{
                      light: useBaseUrl('/img/brand/shaft-lockup-light.svg'),
                      dark: useBaseUrl('/img/brand/shaft-lockup-dark.svg'),
                    }}
                    width={1078}
                    height={240}
                    style={{ height: '42px', width: 'auto', aspectRatio: '1077.8 / 240', borderRadius: '8px' }}
                  />
                  <span className={styles.cardMeta}>
                    Java {projectSignals.javaVersion} · v{projectSignals.engineVersion} · {projectSignals.stars.toLocaleString('en-US')} Stars
                  </span>
                </div>
                <p>
                  A 3-line test, <code>mvn test</code>, and the Allure 3 + ExecutionSummary v2 evidence it writes
                  across Web (BiDi &amp; Playwright), Mobile (Appium), API (REST/GraphQL/SSE), Database, CLI, and Desktop.
                </p>
                <OverflowTabList
                  idPrefix="shaft-qs"
                  label="SHAFT Engine Quickstart"
                  tabs={[
                    { id: 'java', label: '3-Line Java 25' },
                    { id: 'agentic', label: 'Agentic Tools' },
                    { id: 'bom', label: 'Maven BOM' },
                  ]}
                  activeId={shaftTab}
                  onSelect={(id) => setShaftTab(id as 'java' | 'agentic' | 'bom')}
                />
                <CopyCodeRow
                  panelId="shaft-qs-panel"
                  labelledById={`shaft-qs-tab-${shaftTab}`}
                  code={shaftSnippets[shaftTab].code}
                  lang={shaftSnippets[shaftTab].lang}
                />
                <figure className={styles.diagramFigure}>
                  <ThemeDiagram
                    alt="SHAFT ExecutionSummary v2 and Healer Patch Card"
                    lightSrc={shaftEvidenceLightSvg}
                    darkSrc={shaftEvidenceDarkSvg}
                    width={880}
                    height={320}
                  />
                  <button
                    type="button"
                    className={styles.diagramZoomBtn}
                    aria-label="Tap to zoom: SHAFT ExecutionSummary v2 and Healer Patch Card"
                    onClick={() => setZoomId('shaft-evidence')}>
                    Tap to zoom
                  </button>
                </figure>
                <div className={styles.ctaRow}>
                  <Link className={styles.primaryCta} to="/shaft/">
                    Explore SHAFT Docs <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                  <Link className={styles.secondaryCta} to="/shaft/reference/java-api/">
                    Java API &amp; MCP <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <h2>Better Together — Closed-Loop Engineering, Verification &amp; Mobile Control</h2>
            <p className={styles.sectionLead}>
              ChaosEngine plans waves, retrieves AST call-graphs, and governs code quality while delegating real
              6-surface execution and failure forensics to SHAFT Engine.
            </p>
            <div className={styles.quickBar} role="group" aria-label="Quick actions">
              <button
                type="button"
                className={styles.quickBtn}
                onClick={() => openChaosDock()}>
                Open AI Architect <span className={styles.ctaArrow} aria-hidden="true">→</span>
              </button>
              <Link className={styles.quickBtn} to="/project-generator">
                SHAFT Project Generator <span className={styles.ctaArrow} aria-hidden="true">→</span>
              </Link>
              <Link className={styles.quickBtn} to="/shaft/features/whats-new">
                What&apos;s New Atlas <span className={styles.ctaArrow} aria-hidden="true">→</span>
              </Link>
            </div>
            <figure className={styles.diagramFigure}>
              <ThemeDiagram
                alt="ChaosEngine and SHAFT Engine closed-loop SDLC diagram"
                lightSrc={betterTogetherLightSvg}
                darkSrc={betterTogetherDarkSvg}
                width={960}
                height={310}
                lazy
              />
              <button
                type="button"
                className={styles.diagramZoomBtn}
                aria-label="Tap to zoom: ChaosEngine and SHAFT Engine closed-loop SDLC"
                onClick={() => setZoomId('better-together')}>
                Tap to zoom
              </button>
            </figure>

            <div className={styles.companionCard} data-product="chaos" data-testid="chaosterminal-companion">
              <div className={styles.cardHeader}>
                <ThemedImage
                  alt="Chaos Terminal"
                  sources={{
                    light: useBaseUrl('/img/brand/chaos-terminal-lockup-light.svg'),
                    dark: useBaseUrl('/img/brand/chaos-terminal-lockup-dark.svg'),
                  }}
                  width={1149}
                  height={240}
                  loading="lazy"
                  decoding="async"
                  style={{ height: '38px', width: 'auto', aspectRatio: '1148.7 / 240', borderRadius: '8px' }}
                />
                <span className={styles.cardMeta}>
                  Android &amp; Workstation Daemon · v{projectSignals.terminalVersion} · mTLS 1.3 + SPKI Pinning
                </span>
              </div>
              <p style={{ margin: 0 }}>
                Monitor and steer live <strong>ChaosEngine</strong> and <strong>SHAFT Engine</strong> terminal sessions
                from your phone over hardware-bound mTLS 1.3 with zero cloud relay, zero SIGWINCH layout thrash, and
                instant prompt notifications.
              </p>
              <div className={styles.ctaRow}>
                <Link className={styles.secondaryCta} href="https://github.com/AutomatestHQ/chaos-terminal">
                  ChaosTerminal Repository <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
                <Link className={styles.secondaryCta} href="https://github.com/AutomatestHQ/chaos-terminal/releases">
                  Download Sealed APK &amp; Daemon <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div
              className={styles.companionCard}
              data-product="chaos"
              data-testid="chaoscut-companion"
              style={{ marginTop: '1.25rem' }}>
              <div className={styles.cardHeader}>
                <ThemeDiagram
                  alt="Chaos Cut"
                  lightSrc={useBaseUrl('/img/brand/chaos-cut-lockup-light.svg')}
                  darkSrc={useBaseUrl('/img/brand/chaos-cut-lockup-dark.svg')}
                  width={877}
                  height={240}
                  aspectRatio="876.8 / 240"
                  lazy
                  className={styles.companionLockup}
                />
                <span className={styles.cardMeta}>
                  Apache-2.0 · ffmpeg + Remotion + Motion Canvas + fframes · &lt;= 4.8 GB VRAM Ceiling
                </span>
              </div>
              <p style={{ margin: 0 }}>
                Produce commercial-safe Shorts and engineering training videos with <strong>ChaosCut</strong>, a
                100% brand-neutral local studio backed by a 17-point <code>qa_gate.sh</code> verifier and{' '}
                <code>CHAOSCUT_BRAND_OVERLAY_PATH</code> extensibility.
              </p>
              <div className={styles.ctaRow}>
                <Link className={styles.secondaryCta} to="/chaos/studio/chaos-cut-overview">
                  Explore ChaosCut Studio <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
                <Link className={styles.secondaryCta} href="https://github.com/AutomatestHQ/chaos-cut">
                  ChaosCut Repository <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
            </div>

            <div
              className={styles.companionCard}
              data-product="chaos"
              data-testid="chaosvr-companion"
              style={{ marginTop: '1.25rem' }}>
              <div className={styles.cardHeader}>
                <ThemeDiagram
                  alt="Chaos VR"
                  lightSrc={useBaseUrl('/img/brand/chaosvr-lockup-light.svg')}
                  darkSrc={useBaseUrl('/img/brand/chaosvr-lockup-dark.svg')}
                  width={858}
                  height={240}
                  aspectRatio="858 / 240"
                  lazy
                  className={styles.companionLockup}
                />
                <span className={styles.cardMeta}>
                  MIT · 120 Hz GLES 3.2 ATW · iOS xtool .ipa · COPPA 82 dBA / Zero Mic &amp; Cam
                </span>
              </div>
              <p style={{ margin: 0 }}>
                Run kid-safe dual-eye VR cinema and clean-room voxel worlds with <strong>Chaos VR</strong>, pairing
                CardoO VR Max 40 mm optics, zero-Xcode <code>xtool</code> iOS signing, and{' '}
                <strong>Chaos Control</strong> mTLS Dad Co-Pilot with zero cameras, microphones, or cloud telemetry.
              </p>
              <div className={styles.ctaRow}>
                <Link className={styles.secondaryCta} to="/chaos/vr/">
                  Explore Chaos VR Docs <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
                <Link className={styles.secondaryCta} href="https://github.com/AutomatestHQ/chaos-vr">
                  Chaos VR Repository <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} data-product="chaos">
          <div className={styles.sectionInner}>
            <h2>ChaosEngine Across 4 SDLC Roles &amp; {projectSignals.chaosHosts} AI Hosts</h2>
            <p className={styles.sectionLead}>
              One portable Python 3.14 stdlib harness enforces retrieval-before-edit, budget caps, and fresh-context
              adversarial review across every team role and coding agent.
            </p>
            <OverflowTabList
              idPrefix="chaos-roles"
              label="ChaosEngine SDLC Roles"
              tabs={CHAOS_ROLES}
              activeId={roleTab}
              onSelect={setRoleTab}
            />
            <div
              id="chaos-roles-panel"
              className={styles.panelCard}
              role="tabpanel"
              aria-labelledby={`chaos-roles-tab-${activeRole.id}`}>
              <p>{activeRole.summary}</p>
              <CopyCodeRow code={activeRole.code} lang={activeRole.lang} />
              {activeRole.guideTo ? (
                <div>
                  <Link className={styles.secondaryCta} to={activeRole.guideTo}>
                    {activeRole.guideLabel} <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : null}
            </div>
            <div className={styles.hostGrid} aria-label="Supported AI Hosts">
              {CHAOS_HOSTS.map(([name, target]) => (
                <div key={name} className={styles.hostCard}>
                  <span className={styles.hostName}>{name}</span>
                  <span className={styles.hostTarget}>{target}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.section} data-product="shaft">
          <div className={styles.sectionInner}>
            <h2>SHAFT Engine Across Six Test Surfaces</h2>
            <p className={styles.sectionLead}>
              Write one fluent Java {projectSignals.javaVersion} test or drive the same 6 surfaces from{' '}
              <code>shaft-cli</code> and <code>shaft-mcp</code> v2 with unified Allure 3 and ExecutionSummaryReport v2
              evidence.
            </p>
            <OverflowTabList
              idPrefix="shaft-surfaces"
              label="SHAFT Test Surfaces"
              tabs={SHAFT_SURFACES}
              activeId={surfaceTab}
              onSelect={setSurfaceTab}
            />
            <div
              id="shaft-surfaces-panel"
              className={styles.panelCard}
              role="tabpanel"
              aria-labelledby={`shaft-surfaces-tab-${activeSurface.id}`}>
              <p>{activeSurface.summary}</p>
              <CopyCodeRow code={activeSurface.code} lang={activeSurface.lang} />
              <div className={styles.ctaRow}>
                {activeSurface.guideTo ? (
                  <Link className={styles.secondaryCta} to={activeSurface.guideTo}>
                    {activeSurface.guideLabel} <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                ) : null}
                <Link className={styles.secondaryCta} to="/project-generator">
                  Generate Maven Project <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} data-product="shaft">
          <div className={styles.sectionInner}>
            <h2>Verified Ecosystem Scale &amp; Open-Source Supporters</h2>
            <p className={styles.sectionLead}>
              Production telemetry, open-source infrastructure partners, and engineering teams running the Automatest
              stack across enterprise CI pipelines.
            </p>
            <div className={styles.statsGrid} aria-label="Ecosystem usage metrics">
              <div className={styles.statCard}>
                <span className={styles.statValue}>{formatCompactMetric(usageMetrics.testsRun30d)}</span>
                <span className={styles.statLabel}>Tests Executed (30 Days)</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{formatCompactMetric(usageMetrics.activeUsers12m)}</span>
                <span className={styles.statLabel}>Active Engineers (12 Months)</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{usageMetrics.countries}</span>
                <span className={styles.statLabel}>Active Countries</span>
              </div>
              <div className={styles.statCard}>
                <span className={styles.statValue}>{usageMetrics.releases}+</span>
                <span className={styles.statLabel}>Maven Central Releases</span>
              </div>
            </div>
            <p className={styles.footnote}>
              Telemetry window: {usageMetrics.activeUsers12mRange} ({usageMetrics.source}, as of {usageMetrics.asOf}).
            </p>

            <h3 className={styles.subHeading}>Official Open-Source Infrastructure Supporters</h3>
            <div className={styles.supporterGrid} aria-label="Official open-source supporters">
              {OSS_SUPPORTERS.map((item) => (
                <div key={item.name} className={styles.logoTile}>
                  <img
                    className={styles.logoImg}
                    src={useBaseUrl(item.file)}
                    alt={item.name}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>

            <h3 className={styles.subHeading}>Adopted by Engineering Teams At</h3>
            <div className={styles.adopterGrid} aria-label="Community survey organizations">
              {COMMUNITY_ADOPTERS.map((org) => (
                <div key={org.name} className={styles.logoTile}>
                  <img
                    className={styles.logoImg}
                    src={useBaseUrl(org.file)}
                    alt={org.name}
                    width={140}
                    height={40}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              ))}
            </div>
            <p className={styles.footnote}>
              Reported by anonymous community surveys; nominative identification only, no endorsement implied.
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <h2>Visual Walkthroughs &amp; Evidence Previews</h2>
            <p className={styles.sectionLead}>
              Inspect the real ChaosEngine clean-account install walkthrough and theme-adaptive execution previews.
            </p>
            <div style={{ maxWidth: '960px', marginInline: 'auto', marginBottom: '1.5rem' }}>
              <CaliberDocsHeroMedia
                lightSrc={docsHeroLightGif}
                darkSrc={docsHeroDarkGif}
                reducedMotionLightSrc={docsHeroLightPoster}
                reducedMotionDarkSrc={docsHeroDarkPoster}
                alt="Automatest Docs Portal animated workflow preview matched to Obsidian #0F172A dark canvas"
                width={960}
                height={540}
                eager={false}
              />
            </div>
            <div className={styles.videoFrame}>
              <div className={styles.videoMetaBar}>
                <span className={styles.metaPill}>Real Linux Account Install</span>
                <span className={styles.metaPill}>Captioned (WebVTT EN)</span>
                <span className={styles.metaPill}>Zero-Root User Space</span>
              </div>
              <video
                className={styles.videoEl}
                width={1280}
                height={720}
                controls
                preload="none"
                poster={useBaseUrl('/video/chaosengine-install/poster.png')}>
                <source src={useBaseUrl('/video/chaosengine-install/master-1080p.mp4')} type="video/mp4" />
                <track
                  kind="captions"
                  src={useBaseUrl('/video/chaosengine-install/master-1080p.en.vtt')}
                  srcLang="en"
                  label="English"
                  default
                />
              </video>
            </div>
            <div className={styles.evidenceGrid} style={{ marginTop: '1.5rem' }}>
              <div className={styles.evidenceCard} data-product="chaos">
                <h3>ChaosEngine 5-Minute Install</h3>
                <figure className={styles.diagramFigure}>
                  <ThemeDiagram
                    className={styles.evidenceMedia}
                    lightSrc={chaosWalkthroughLightSvg}
                    darkSrc={chaosWalkthroughDarkSvg}
                    width={920}
                    height={330}
                    lazy
                    alt="Animated terminal walkthrough of ChaosEngine 5-minute install and doctor check"
                  />
                  <button
                    type="button"
                    className={styles.diagramZoomBtn}
                    aria-label="Tap to zoom: ChaosEngine 5-Minute Install"
                    onClick={() => setZoomId('chaos-walkthrough')}>
                    Tap to zoom
                  </button>
                </figure>
                <Link className={styles.secondaryCta} to="/chaos/walkthroughs/first-5-minutes">
                  Open ChaosEngine Walkthrough <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
              <div className={styles.evidenceCard} data-product="shaft">
                <h3>SHAFT 3-Line Java 25 to Allure 3</h3>
                <figure className={styles.diagramFigure}>
                  <ThemeDiagram
                    className={styles.evidenceMedia}
                    lightSrc={shaftWalkthroughLightSvg}
                    darkSrc={shaftWalkthroughDarkSvg}
                    width={920}
                    height={310}
                    lazy
                    alt="Animated walkthrough from 3-line Java 25 SHAFT test to Allure 3 and ExecutionSummary report"
                  />
                  <button
                    type="button"
                    className={styles.diagramZoomBtn}
                    aria-label="Tap to zoom: SHAFT 3-Line Java 25 to Allure 3"
                    onClick={() => setZoomId('shaft-walkthrough')}>
                    Tap to zoom
                  </button>
                </figure>
                <Link className={styles.secondaryCta} to="/shaft/walkthroughs/first-test-to-allure-report">
                  Open SHAFT Walkthrough <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <h2>Common Questions &amp; Grounded AI Assistant</h2>
            <p className={styles.sectionLead}>
              Browse key architecture answers or launch <strong>ChaosDock</strong> with a prefilled prompt grounded on
              the live portal index.
            </p>
            <div className={styles.faqGrid}>
              {PORTAL_FAQS.map((faq) => (
                <details key={faq.question} className={styles.faqItem}>
                  <summary className={styles.faqSummary}>{faq.question}</summary>
                  <p className={styles.faqAnswer}>{faq.answerText}</p>
                </details>
              ))}
            </div>
            <div className={styles.promptGrid} role="group" aria-label="ChaosDock starter prompts">
              {STARTER_AI_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  className={styles.quickBtn}
                  onClick={() => openChaosDock(item.prompt)}>
                  Prompt AI: {item.label} <span className={styles.ctaArrow} aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SharedImageViewer items={diagrams} activeItem={activeDiagram} onClose={() => setZoomId(null)} />
    </>
  );
}
