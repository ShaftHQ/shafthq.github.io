import React, { useEffect, useRef, useState } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import ThemedImage from '@theme/ThemedImage';
import { useColorMode } from '@docusaurus/theme-common';
import { SharedImageViewer, type ProductImage } from '../components/ImageViewer';
import projectSignals from '../data/project-signals.json';
import styles from './index.module.css';

interface TabItem {
  id: string;
  label: string;
  summary?: string;
  code: string;
  guideTo?: string;
  guideLabel?: string;
}

const CHAOS_ROLES: TabItem[] = [
  {
    id: 'dev',
    label: 'Developers & Architects',
    summary: 'Query Graphify AST call-graphs and MemPalace history before writing code, with mechanical scope and review gates.',
    code: 'python3 .chaos-engine/tool.py retrieve "handleCheckout"\npython3 .chaos-engine/tool.py plan new feat-checkout --from-md checklist.md',
    guideTo: '/chaos/guides/developers-and-architects',
    guideLabel: 'Architect & Dev Guide',
  },
  {
    id: 'sdet',
    label: 'Testers & SDETs',
    summary: 'Run deterministic verification suites and enforce zero-relaxation test quality with SHAFT Engine add-on skills.',
    code: 'curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash -s -- --with-shaft-engine-users\npython3 .chaos-engine/install.py doctor --project . --json',
    guideTo: '/chaos/guides/testers-and-sdet',
    guideLabel: 'Tester & SDET Guide',
  },
  {
    id: 'po',
    label: 'Product Owners',
    summary: 'Turn vague feature requests into structured acceptance specs and requirement intake plans before implementation starts.',
    code: 'python3 .chaos-engine/tool.py intake 1225 --seed-plan --plan-task portal-revamp',
    guideTo: '/chaos/guides/product-owners',
    guideLabel: 'Product Owner Guide',
  },
  {
    id: 'sm',
    label: 'Scrum Masters & Leads',
    summary: 'Track live plan checklists, audit fleet doctor status, and enforce branch/PR hygiene across teams.',
    code: 'python3 .chaos-engine/tool.py plan show portal-revamp --format md --pr-section\npython3 .chaos-engine/install.py status --project . --json',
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
    summary: 'Selenium 4.54 BiDi & Playwright 1.65.2 backends with automatic waits, self-healing ARIA locators, and Allure screenshots.',
    code: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.browser().navigateToURL("https://docs.automatest.org/");\ndriver.element().click(SHAFT.GUI.Locator.hasRole(Role.BUTTON).and().hasAccessibleName("Get started").build());',
    guideTo: '/shaft/guides/web-testing',
    guideLabel: 'Web Testing Guide',
  },
  {
    id: 'mobile',
    label: 'Mobile & Flutter',
    summary: 'Appium 11.1.0 Android/iOS touch gestures, managed emulator provisioning, and Flutter finder integration.',
    code: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.touch().tap(SHAFT.GUI.Locator.accessibilityId("Views"));\ndriver.verifyThat().element(By.id("screen")).exists();',
    guideTo: '/shaft/guides/mobile-and-flutter',
    guideLabel: 'Mobile & Flutter Guide',
  },
  {
    id: 'api',
    label: 'API',
    summary: 'Fluent REST, GraphQL, SSE, gRPC, OAuth2, and JSON Schema contract assertions with full cURL evidence.',
    code: 'var api = new SHAFT.API("https://api.example.com");\napi.get("/users").setTargetStatusCode(200).perform();\napi.verifyThatResponse().matchesSchema("schemas/users.json");',
    guideTo: '/shaft/guides/api-testing',
    guideLabel: 'API Testing Guide',
  },
  {
    id: 'database',
    label: 'Database',
    summary: 'Parameterized JDBC queries, transactions, snapshots, and ResultSet assertions across PostgreSQL, MySQL, Oracle, SQL Server, and H2.',
    code: 'var db = new SHAFT.DB("jdbc:h2:mem:test");\nvar rows = db.executeSelectQuery("SELECT id, status FROM orders WHERE id = 1");\nSHAFT.Validations.assertThat().object(rows).isNotNull();',
    guideTo: '/shaft/guides/database-testing',
    guideLabel: 'Database Testing Guide',
  },
  {
    id: 'cli',
    label: 'CLI & SSH',
    summary: 'Local shell and authenticated SSH command execution plus FileActions for PDF, Excel, CSV, ZIP, and JSON checks.',
    code: 'String out = SHAFT.CLI.terminal().performTerminalCommand("mvn -version");\nSHAFT.Validations.assertThat().object(out).contains("Apache Maven");',
    guideTo: '/shaft/guides/cli-ssh-and-files',
    guideLabel: 'CLI, SSH & Files Guide',
  },
  {
    id: 'desktop',
    label: 'Desktop',
    summary: 'Appium Windows UIA driver, SikuliX visual targets, and local OCR text verification in the same fluent API.',
    code: 'SHAFT.Properties.platform.set().targetPlatform("Windows").executionAddress("http://127.0.0.1:4723");\nvar driver = new SHAFT.GUI.WebDriver();\ndriver.element().type(By.name("Search"), "SHAFT");',
    guideTo: '/shaft/guides/desktop-automation',
    guideLabel: 'Desktop Automation Guide',
  },
];

const PORTAL_FAQS = [
  {
    question: 'How do ChaosEngine and SHAFT Engine work together?',
    answer: 'ChaosEngine (AutomatestHQ/chaos-engine) governs SDLC planning, AST retrieval, and mechanical review gates across 10 AI hosts, while SHAFT Engine (AutomatestHQ/shaft) provides Java 25 and shaft-mcp / shaft-cli v2 execution across 6 test surfaces.',
  },
  {
    question: 'What is the current SHAFT Engine BOM coordinate?',
    answer: `Import io.github.shafthq:shaft-bom:${projectSignals.engineVersion} in Maven dependencyManagement with Java ${projectSignals.javaVersion} LTS, or run shaft-cli --stateless doctor to verify your environment.`,
  },
  {
    question: 'How do I install ChaosEngine without polluting git history?',
    answer: 'Run the rootless user-scope installer from AutomatestHQ/chaos-engine (install.sh or install.ps1). It provisions uv-managed Python 3.14, Graphify, MemPalace, Memory, and thin host adapters.',
  },
  {
    question: 'Do legacy /docs/* URLs still resolve after the portal split?',
    answer: 'Yes. Every legacy /docs/* path redirects cleanly to its canonical /shaft/* or /chaos/* destination, while /docs/maintainers/* and /SHAFT_ENGINE/* JavaDocs remain at their permanent paths.',
  },
];

function buildPortalJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://docs.automatest.org/#organization',
        name: 'Automatest',
        url: 'https://docs.automatest.org/',
        sameAs: ['https://github.com/AutomatestHQ'],
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://docs.automatest.org/#chaosengine',
        name: 'ChaosEngine',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Linux, macOS, Windows',
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: 'https://github.com/AutomatestHQ/chaos-engine',
        url: 'https://docs.automatest.org/chaos/',
        description: 'Portable Python 3.14 SDLC agentic engineering harness across 10+ AI CLI and IDE hosts.',
      },
      {
        '@type': 'SoftwareApplication',
        '@id': 'https://docs.automatest.org/#shaft-engine',
        name: 'SHAFT Engine',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Linux, macOS, Windows, Android, iOS',
        softwareVersion: projectSignals.engineVersion,
        license: 'https://opensource.org/licenses/MIT',
        codeRepository: 'https://github.com/AutomatestHQ/shaft',
        url: 'https://docs.automatest.org/shaft/',
        description: `Unified Java ${projectSignals.javaVersion} and agentic E2E test automation engine across Web, Mobile, API, Database, CLI, and Desktop.`,
      },
      {
        '@type': 'FAQPage',
        '@id': 'https://docs.automatest.org/#faq',
        mainEntity: PORTAL_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      },
    ],
  };
}

function OverflowTabList({
  label,
  tabs,
  activeId,
  onSelect,
}: {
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
    tabRefs.current[next]?.focus();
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
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={selected}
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

function CopyCodeRow({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className={styles.codeRow}>
      <pre className={styles.codePre} tabIndex={0}>
        <code>{code}</code>
      </pre>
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
    <Layout title="ChaosEngine & SHAFT Engine" description="ShaftHQ Open-Source Engineering Ecosystem">
      <Head>
        <script type="application/ld+json">{JSON.stringify(buildPortalJsonLd())}</script>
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

  const chaosHeroSvg = useBaseUrl('/img/animations/chaosengine-sdlc-hero-animated.svg');
  const shaftEvidenceLightSvg = useBaseUrl('/img/animations/shaft-allure-evidence-light.svg');
  const shaftEvidenceDarkSvg = useBaseUrl('/img/animations/shaft-allure-evidence-dark.svg');
  const betterTogetherSvg = useBaseUrl('/img/animations/better-together-closed-loop-animated.svg');
  const chaosWalkthroughSvg = useBaseUrl('/img/walkthroughs/chaos-first-5-min-install-animated.svg');
  const shaftWalkthroughSvg = useBaseUrl('/img/walkthroughs/shaft-3line-to-allure-animated.svg');

  const diagrams: ProductImage[] = [
    {
      id: 'chaos-sdlc',
      title: 'ChaosEngine Live Plan TUI and 5-Stage Hook Gates',
      body: 'Live SDLC plan orchestration and determinism gates.',
      image: chaosHeroSvg,
      preview: chaosHeroSvg,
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
      image: colorMode === 'dark' ? shaftEvidenceDarkSvg : shaftEvidenceLightSvg,
      preview: colorMode === 'dark' ? shaftEvidenceDarkSvg : shaftEvidenceLightSvg,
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
      image: betterTogetherSvg,
      preview: betterTogetherSvg,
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
      image: chaosWalkthroughSvg,
      preview: chaosWalkthroughSvg,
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
      image: shaftWalkthroughSvg,
      preview: shaftWalkthroughSvg,
      previewSrcSet: '',
      previewSizes: '',
      alt: 'Animated walkthrough from 3-line Java 25 SHAFT test to Allure 3 and ExecutionSummary report',
      width: 920,
      height: 310,
    },
  ];
  const activeDiagram = diagrams.find((d) => d.id === zoomId) ?? null;

  const chaosSnippets: Record<'unix' | 'win' | 'doctor', string> = {
    unix: 'curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.sh" | bash',
    win: 'irm "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/main/install.ps1" | iex',
    doctor: 'python3 .chaos-engine/install.py doctor --project .',
  };
  const shaftSnippets: Record<'java' | 'agentic' | 'bom', string> = {
    java: 'var driver = new SHAFT.GUI.WebDriver();\ndriver.browser().navigateToURL("https://docs.automatest.org/");\ndriver.verifyThat().browser().title().contains("Automatest");',
    agentic: 'curl -fsSL "https://raw.githubusercontent.com/AutomatestHQ/shaft/main/scripts/mcp/install-shaft-agentic-tools.sh" | bash',
    bom: `<dependency>\n  <groupId>io.github.shafthq</groupId>\n  <artifactId>shaft-bom</artifactId>\n  <version>${projectSignals.engineVersion}</version>\n  <type>pom</type>\n  <scope>import</scope>\n</dependency>`,
  };

  const activeRole = CHAOS_ROLES.find((r) => r.id === roleTab) || CHAOS_ROLES[0];
  const activeSurface = SHAFT_SURFACES.find((s) => s.id === surfaceTab) || SHAFT_SURFACES[0];

  return (
    <>
      <main data-testid="landing-main">
        <section className={styles.hero}>
          <div className={styles.heroInner}>
            <div className={styles.eyebrow}>ShaftHQ Open-Source Engineering Ecosystem</div>
            <h1 className={styles.heroHeadline}>
              Autonomous SDLC Governance Meets Evidence-Backed Test Automation.
            </h1>

            <div className={styles.heroSplit}>
              <article className={styles.productCard} data-product="chaos">
                <div className={styles.cardHeader}>
                  <ThemedImage
                    alt="ChaosEngine"
                    sources={{
                      light: useBaseUrl('/img/brand/chaos-lockup-light.svg'),
                      dark: useBaseUrl('/img/brand/chaos-lockup-dark.svg'),
                    }}
                    width={2400}
                    height={1024}
                    style={{ height: '42px', width: 'auto', borderRadius: '8px' }}
                  />
                  <span className={styles.cardMeta}>Python 3.14 · 36 Skills · 10 Hosts</span>
                </div>
                <p>
                  The provider-neutral software engineering agentic harness turning Claude Code, Codex, Gemini CLI,
                  Grok, Copilot, Cursor, Antigravity, and OpenCode into disciplined architects, developers, testers,
                  product owners, and scrum masters across any repository.
                </p>
                <OverflowTabList
                  label="ChaosEngine Quickstart"
                  tabs={[
                    { id: 'unix', label: 'macOS / Linux' },
                    { id: 'win', label: 'Windows PowerShell' },
                    { id: 'doctor', label: 'Verify Doctor' },
                  ]}
                  activeId={chaosTab}
                  onSelect={(id) => setChaosTab(id as 'unix' | 'win' | 'doctor')}
                />
                <CopyCodeRow code={chaosSnippets[chaosTab]} />
                <figure className={styles.diagramFigure}>
                  <img
                    src={chaosHeroSvg}
                    alt="ChaosEngine Live Plan TUI and 5-Stage Hook Gates"
                    width={960}
                    height={360}
                    style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '10px' }}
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
                  <Link className={styles.primaryCta} to="/chaos/">Explore ChaosEngine Docs <span className={styles.ctaArrow} aria-hidden="true">→</span></Link>
                  <Link className={styles.secondaryCta} to="/chaos/agents/">For AI Agents <span className={styles.ctaArrow} aria-hidden="true">→</span></Link>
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
                    width={2400}
                    height={1024}
                    style={{ height: '42px', width: 'auto', borderRadius: '8px' }}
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
                  label="SHAFT Engine Quickstart"
                  tabs={[
                    { id: 'java', label: '3-Line Java 25' },
                    { id: 'agentic', label: 'Agentic Tools' },
                    { id: 'bom', label: 'Maven BOM' },
                  ]}
                  activeId={shaftTab}
                  onSelect={(id) => setShaftTab(id as 'java' | 'agentic' | 'bom')}
                />
                <CopyCodeRow code={shaftSnippets[shaftTab]} />
                <figure className={styles.diagramFigure}>
                  <ThemedImage
                    alt="SHAFT ExecutionSummary v2 and Healer Patch Card"
                    sources={{
                      light: shaftEvidenceLightSvg,
                      dark: shaftEvidenceDarkSvg,
                    }}
                    width={880}
                    height={320}
                    style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '10px' }}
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
                  <Link className={styles.primaryCta} to="/shaft/">Explore SHAFT Docs <span className={styles.ctaArrow} aria-hidden="true">→</span></Link>
                  <Link className={styles.secondaryCta} to="/shaft/reference/java-api/">Java API &amp; MCP <span className={styles.ctaArrow} aria-hidden="true">→</span></Link>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <h2>Better Together — Closed-Loop Engineering &amp; Real-Runtime Verification</h2>
            <p className={styles.sectionLead}>
              ChaosEngine plans waves, retrieves AST call-graphs, and governs code quality while delegating real
              6-surface execution and failure forensics to SHAFT Engine.
            </p>
            <figure className={styles.diagramFigure}>
              <img
                src={betterTogetherSvg}
                alt="ChaosEngine and SHAFT Engine closed-loop SDLC diagram"
                width={960}
                height={310}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '14px' }}
              />
              <button
                type="button"
                className={styles.diagramZoomBtn}
                aria-label="Tap to zoom: ChaosEngine and SHAFT Engine closed-loop SDLC"
                onClick={() => setZoomId('better-together')}>
                Tap to zoom
              </button>
            </figure>
          </div>
        </section>

        <section className={styles.section} data-product="chaos">
          <div className={styles.sectionInner}>
            <h2>ChaosEngine Across 4 SDLC Roles &amp; 10 AI Hosts</h2>
            <p className={styles.sectionLead}>
              One portable Python 3.14 stdlib harness enforces retrieval-before-edit, budget caps, and fresh-context
              adversarial review across every team role and coding agent.
            </p>
            <OverflowTabList
              label="ChaosEngine SDLC Roles"
              tabs={CHAOS_ROLES}
              activeId={roleTab}
              onSelect={setRoleTab}
            />
            <div className={styles.panelCard} role="tabpanel" aria-label={activeRole.label}>
              <p>{activeRole.summary}</p>
              <CopyCodeRow code={activeRole.code} />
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
              Write one fluent Java 25 test or drive the same 6 surfaces from <code>shaft-cli</code> and{' '}
              <code>shaft-mcp</code> v2 with unified Allure 3 and ExecutionSummaryReport v2 evidence.
            </p>
            <OverflowTabList
              label="SHAFT Test Surfaces"
              tabs={SHAFT_SURFACES}
              activeId={surfaceTab}
              onSelect={setSurfaceTab}
            />
            <div className={styles.panelCard} role="tabpanel" aria-label={activeSurface.label}>
              <p>{activeSurface.summary}</p>
              <CopyCodeRow code={activeSurface.code} />
              {activeSurface.guideTo ? (
                <div>
                  <Link className={styles.secondaryCta} to={activeSurface.guideTo}>
                    {activeSurface.guideLabel} <span className={styles.ctaArrow} aria-hidden="true">→</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionInner}>
            <h2>Visual Walkthroughs &amp; Evidence Previews</h2>
            <p className={styles.sectionLead}>
              Inspect the real ChaosEngine clean-account install walkthrough and theme-adaptive execution previews.
            </p>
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
                  <img
                    className={styles.evidenceMedia}
                    src={chaosWalkthroughSvg}
                    width={920}
                    height={330}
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
                  <img
                    className={styles.evidenceMedia}
                    src={shaftWalkthroughSvg}
                    width={920}
                    height={310}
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
            <h2>Common Questions</h2>
            <div className={styles.faqGrid}>
              {PORTAL_FAQS.map((faq) => (
                <details key={faq.question} className={styles.faqItem}>
                  <summary className={styles.faqSummary}>{faq.question}</summary>
                  <p className={styles.faqAnswer}>{faq.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SharedImageViewer items={diagrams} activeItem={activeDiagram} onClose={() => setZoomId(null)} />
    </>
  );
}
