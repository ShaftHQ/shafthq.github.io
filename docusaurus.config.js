// @ts-check
const { themes } = require('prism-react-renderer');
const rehypeTableRegion = require('./src/plugins/rehype-table-region');

const SITE_URL = 'https://docs.automatest.org';
const siteAsset = (assetPath) => new URL(assetPath, SITE_URL).toString();

// Transition-safe editUrl resolution for ShaftHQ/shafthq.github.io (master) -> AutomatestHQ/docs (main) (#1539).
const readTrimmedEnv = (name) => (process.env[name] || '').trim();
const DOCS_REPO_SLUG = readTrimmedEnv('DOCS_REPO_SLUG') || readTrimmedEnv('GITHUB_REPOSITORY') || 'AutomatestHQ/docs';
const rawBaseRef = readTrimmedEnv('GITHUB_BASE_REF');
const rawRefName = readTrimmedEnv('GITHUB_REF_NAME');
const DOCS_EDIT_BRANCH =
  readTrimmedEnv('DOCS_EDIT_BRANCH') ||
  (rawBaseRef === 'master' || rawBaseRef === 'main'
    ? rawBaseRef
    : rawRefName === 'master' || rawRefName === 'main'
      ? rawRefName
      : 'main');
const DOCS_EDIT_URL = `https://github.com/${DOCS_REPO_SLUG}/blob/${DOCS_EDIT_BRANCH}`;

// Prism token colors below WCAG 4.5:1 on code backgrounds are darkened/lightened
// in the same hue so light and dark code blocks maintain AA contrast.
const withTokenColors = (theme, replacements) => ({
  ...theme,
  styles: theme.styles.map((entry) => {
    const color = replacements[entry.style.color];
    return color ? { ...entry, style: { ...entry.style, color } } : entry;
  }),
});

const githubWithReadableNamespaces = {
  ...themes.github,
  styles: themes.github.styles.map((entry) =>
    entry.types.includes('namespace') ? { ...entry, style: { ...entry.style, opacity: 0.85 } } : entry,
  ),
};

const lightTheme = withTokenColors(githubWithReadableNamespaces, {
  '#999988': '#65655a',
  '#e3116c': '#c50f5e',
  '#36acaa': '#23706e',
  '#00a4db': '#006c91',
  '#d73a49': '#b9323f',
});

const darkTheme = withTokenColors(themes.dracula, {
  'rgb(98, 114, 164)': '#8995bb',
});

async function createConfigAsync() {
  const { EXPLICIT_LEGACY_REDIRECTS, createLegacyRedirects } = await import('./scripts/legacy-redirects.mjs');

  /** @type {import('@docusaurus/types').Config} */
  return {
    title: 'Automatest: Chaos Engine & SHAFT Engine',
    tagline: 'Automatest open-source engineering hub for Chaos Engine, SHAFT Engine, Chaos Terminal, and Chaos Cut.',
    favicon: 'img/favicon.svg',
    url: SITE_URL,
    baseUrl: '/',
    organizationName: 'AutomatestHQ',
    projectName: 'docs',
    deploymentBranch: 'gh-pages',
    baseUrlIssueBanner: false,
    customFields: {
      googleOAuthClientId: (process.env.GOOGLE_OAUTH_CLIENT_ID || '').trim(),
      googleOAuthQuotaMode:
        (process.env.GOOGLE_OAUTH_QUOTA_MODE || '').trim() === 'peruserquota'
          ? 'peruserquota'
          : 'user-project',
      chaosLlmProxyUrl: (
        process.env.CHAOS_LLM_PROXY_URL || 'https://shaft-engine.mohab-mohieeldeen.workers.dev/api/llm-proxy'
      ).trim(),
    },
    onBrokenLinks: 'throw',
    onBrokenAnchors: 'throw',
    future: { v4: true, faster: true },
    storage: { type: 'localStorage', namespace: true },
    i18n: {
      defaultLocale: 'en',
      locales: ['en'],
      path: 'i18n',
      localeConfigs: {
        en: {
          label: 'English',
          direction: 'ltr',
          htmlLang: 'en-US',
          calendar: 'gregory',
          path: 'en',
        },
      },
    },
    headTags: [
      {
        tagName: 'link',
        attributes: {
          rel: 'icon',
          type: 'image/svg+xml',
          href: '/img/favicon.svg',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'icon',
          href: '/img/favicon.ico',
          sizes: 'any',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'apple-touch-icon',
          sizes: '180x180',
          href: '/img/apple-touch-icon.png',
        },
      },
      {
        tagName: 'meta',
        attributes: {
          name: 'theme-color',
          media: '(prefers-color-scheme: light)',
          content: '#FFFFFF',
        },
      },
      {
        tagName: 'meta',
        attributes: {
          name: 'theme-color',
          media: '(prefers-color-scheme: dark)',
          content: '#0F172A',
        },
      },
      {
        tagName: 'meta',
        attributes: {
          name: 'keywords',
          content:
            'Automatest, AutomatestHQ, ChaosEngine, SHAFT Engine, ChaosTerminal, ChaosCut, agentic SDLC harness, test automation framework, selenium test framework, java 25 test automation, web testing, mobile testing, api testing, appium, playwright, mcp',
        },
      },
      {
        tagName: 'meta',
        attributes: { property: 'og:type', content: 'website' },
      },
      {
        tagName: 'meta',
        attributes: { property: 'og:site_name', content: 'Automatest: Chaos Engine & SHAFT Engine' },
      },
      {
        tagName: 'meta',
        attributes: { property: 'og:image', content: siteAsset('/img/social-card.png') },
      },
      {
        tagName: 'meta',
        attributes: { property: 'og:image:width', content: '1200' },
      },
      {
        tagName: 'meta',
        attributes: { property: 'og:image:height', content: '630' },
      },
      {
        tagName: 'meta',
        attributes: {
          property: 'og:image:alt',
          content: 'Automatest: Chaos Engine SDLC agentic harness and SHAFT Engine test automation.',
        },
      },
      {
        tagName: 'meta',
        attributes: { name: 'twitter:card', content: 'summary_large_image' },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'preload',
          href: '/fonts/caliber-duo/CaliberDisplay-Bold.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'preload',
          href: '/fonts/caliber-duo/CaliberDisplay-SemiBold.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'preload',
          href: '/fonts/caliber-duo/CaliberText-Medium.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'preload',
          href: '/fonts/caliber-duo/CaliberText-Regular.woff2',
          as: 'font',
          type: 'font/woff2',
          crossorigin: 'anonymous',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'alternate',
          type: 'text/plain',
          href: 'https://docs.automatest.org/llms.txt',
          title: 'LLM Documentation Index',
        },
      },
      {
        tagName: 'link',
        attributes: {
          rel: 'alternate',
          type: 'text/markdown',
          href: 'https://docs.automatest.org/docs_map.md',
          title: 'Documentation Heading Map',
        },
      },
    ],
    markdown: {
      mermaid: true,
      mdx1Compat: { comments: true, admonitions: true },
      hooks: { onBrokenMarkdownLinks: 'throw' },
    },
    clientModules: [require.resolve('./src/clientModules/tableRegions.js')],
    stylesheets: ['/fonts/caliber-duo/caliber-duo.css'],
    themes: [
      '@docusaurus/theme-mermaid',
      [
        '@easyops-cn/docusaurus-search-local',
        {
          hashed: true,
          language: ['en'],
          indexDocs: true,
          indexBlog: true,
          indexPages: true,
          docsRouteBasePath: ['chaos', 'shaft', 'docs/maintainers'],
          docsDir: ['docs-chaos', 'docs-shaft', 'docs/maintainers'],
          docsPluginIdForPreferredVersion: 'chaos',
          ignoreFiles: [/\/archive\//, /\/superpowers\//],
          searchContextByPaths: [
            { label: 'ChaosEngine', path: 'chaos' },
            { label: 'SHAFT Engine', path: 'shaft' },
          ],
          useAllContextsWithNoSearchContext: true,
          searchResultLimits: 12,
          explicitSearchResultPath: true,
          removeDefaultStopWordFilter: true,
          fuzzyMatchingDistance: 1,
        },
      ],
    ],
    presets: [
      [
        'classic',
        /** @type {import('@docusaurus/preset-classic').Options} */
        ({
          ...(process.env.GTAG_TRACKING_ID
            ? {
                gtag: {
                  trackingID: process.env.GTAG_TRACKING_ID,
                  anonymizeIP: false,
                },
              }
            : {}),
          docs: false,
          blog: {
            blogTitle: 'Automatest Engineering Blog',
            blogDescription: 'Release notes, architecture deep dives, and testing guides for ChaosEngine and SHAFT Engine.',
            showReadingTime: true,
            onUntruncatedBlogPosts: 'throw',
            routeBasePath: 'blog',
            rehypePlugins: [rehypeTableRegion],
            editUrl: DOCS_EDIT_URL,
          },
          pages: {
            rehypePlugins: [rehypeTableRegion],
          },
          theme: {
            customCss: ['./src/css/tokens.css', './src/css/custom.css', './src/css/caliber-v21-docs-kit.css'],
          },
          sitemap: {
            changefreq: 'weekly',
            priority: 0.5,
            ignorePatterns: ['/search'],
            createSitemapItems: async ({ defaultCreateSitemapItems, ...params }) => {
              const items = await defaultCreateSitemapItems(params);
              return items
                .filter((item) => !/\/search\/?$/.test(new URL(item.url).pathname))
                .map((item) => {
                  if (item.url.endsWith('/chaos/') || item.url.endsWith('/shaft/')) {
                    return { ...item, priority: 0.9 };
                  }
                  if (item.url.includes('/chaos/') || item.url.includes('/shaft/guides/')) {
                    return { ...item, priority: 0.8 };
                  }
                  if (item.url.includes('/shaft/reference/')) {
                    return { ...item, priority: 0.7 };
                  }
                  return item;
                });
            },
          },
        }),
      ],
    ],
    plugins: [
      function splitAsyncStylesPlugin() {
        return {
          name: 'split-async-styles',
          configureWebpack(config, isServer) {
            const prismNoop = require.resolve('./src/lib/prism-noop.js');
            const prismClientModule = require.resolve('@docusaurus/theme-classic/lib/prism-include-languages');
            const aliasConfig = {
              resolve: {
                alias: {
                  [prismClientModule]: prismNoop,
                  [prismClientModule.replace(/\.js$/, '')]: prismNoop,
                  '@docusaurus/theme-classic/lib/prism-include-languages': prismNoop,
                },
              },
            };
            if (isServer) return aliasConfig;
            // Leave static /img/ URLs as runtime paths instead of base64-inlining them into styles.css.
            const applyStaticImgFilter = (rules) => {
              for (const rule of rules ?? []) {
                if (!rule || typeof rule !== 'object') continue;
                if (Array.isArray(rule.oneOf)) applyStaticImgFilter(rule.oneOf);
                if (!Array.isArray(rule.use)) continue;
                for (const use of rule.use) {
                  if (
                    use &&
                    typeof use === 'object' &&
                    typeof use.loader === 'string' &&
                    use.loader.includes('css-loader') &&
                    use.options &&
                    typeof use.options === 'object'
                  ) {
                    const prevUrl = use.options.url;
                    if (prevUrl === false) continue;
                    const prevFilter = typeof prevUrl?.filter === 'function' ? prevUrl.filter : null;
                    use.options.url = {
                      ...(prevUrl && typeof prevUrl === 'object' ? prevUrl : {}),
                      filter: (url, resourcePath) =>
                        !url.startsWith('/img/') && (prevFilter ? prevFilter(url, resourcePath) : true),
                    };
                  }
                }
              }
            };
            applyStaticImgFilter(config.module?.rules);

            const stylesGroup = config.optimization?.splitChunks?.cacheGroups?.styles;
            if (!stylesGroup) return aliasConfig;
            return {
              ...aliasConfig,
              optimization: {
                splitChunks: {
                  cacheGroups: {
                    asyncStyles: {
                      name: 'async-styles',
                      type: 'css/mini-extract',
                      test: /[\\/](?:ChaosDock|MaturityDiagnostic|TrySandbox|BenchmarkExplorer|MotionPhysicsPreview|QuickStartSwitcher)\.module\.css|[\\/]yet-another-react-lightbox[\\/]/,
                      chunks: 'async',
                      enforce: true,
                      priority: 60,
                    },
                    tagJsonChunks: {
                      name: 'tags-data',
                      type: 'json',
                      test: /[\\/]p[\\/](?:blog|chaos|shaft|docs-maintainers)-tags-[^\\/]*\.json$/,
                      chunks: 'async',
                      enforce: true,
                      priority: 45,
                    },
                  },
                },
              },
            };
          },
        };
      },
      [
        '@docusaurus/plugin-content-docs',
        {
          id: 'chaos',
          path: 'docs-chaos',
          routeBasePath: 'chaos',
          sidebarPath: './sidebarsChaos.js',
          rehypePlugins: [rehypeTableRegion],
          showLastUpdateTime: true,
          editUrl: DOCS_EDIT_URL,
        },
      ],
      [
        '@docusaurus/plugin-content-docs',
        {
          id: 'shaft',
          path: 'docs-shaft',
          routeBasePath: 'shaft',
          sidebarPath: './sidebarsShaft.js',
          rehypePlugins: [rehypeTableRegion],
          showLastUpdateTime: true,
          editUrl: DOCS_EDIT_URL,
        },
      ],
      [
        '@docusaurus/plugin-content-docs',
        {
          id: 'maintainers',
          path: 'docs/maintainers',
          routeBasePath: 'docs/maintainers',
          sidebarPath: false,
          rehypePlugins: [rehypeTableRegion],
        },
      ],
      [
        '@docusaurus/plugin-client-redirects',
        {
          redirects: EXPLICIT_LEGACY_REDIRECTS,
          createRedirects: createLegacyRedirects,
        },
      ],
    ],
    themeConfig:
      /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
      ({
        colorMode: {
          defaultMode: 'dark',
          disableSwitch: false,
          respectPrefersColorScheme: true,
        },
        metadata: [
          {
            name: 'description',
            content:
              'Automatest open-source engineering hub for ChaosEngine (portable Python 3.14 SDLC agentic harness), SHAFT Engine (unified Java 25 & agentic E2E test automation engine), ChaosTerminal, and ChaosCut.',
          },
          { name: 'robots', content: 'index, follow' },
          { name: 'msvalidate.01', content: 'B2E359CCB779DC0FD19AA7831E0B82BD' },
        ],
        mermaid: {
          theme: { light: 'neutral', dark: 'dark' },
        },
        navbar: {
          title: '',
          logo: {
            alt: 'Automatest',
            src: 'img/brand/automatest-wordmark-caliber.svg',
            srcDark: 'img/brand/automatest-wordmark-caliber.svg',
            width: 140,
            height: 30,
          },
          items: [
            { to: '/chaos/', label: 'ChaosEngine', position: 'left' },
            { to: '/shaft/', label: 'SHAFT Engine', position: 'left' },
            { to: '/chaos/agents/', label: 'AI Agents', position: 'left' },
            { to: '/blog', label: 'Blog', position: 'left' },
            {
              href: 'https://automatesthq.github.io/shaft/',
              label: 'JavaDocs',
              position: 'right',
              target: '_blank',
            },
            {
              href: 'https://github.com/AutomatestHQ/chaos-engine',
              label: 'Chaos Repo',
              position: 'right',
              target: '_blank',
            },
            {
              href: 'https://github.com/AutomatestHQ/shaft',
              label: 'Star SHAFT',
              position: 'right',
              className: 'header-github-link',
              target: '_blank',
              'aria-label': 'Star SHAFT on GitHub',
            },
            {
              to: 'https://github.com/sponsors/MohabMohie/',
              label: 'Sponsor',
              position: 'right',
              target: '_blank',
              className: 'sponsorship-link',
            },
          ],
        },
        footer: {
          style: 'light',
          links: [
            {
              title: 'Docs',
              items: [
                { label: 'ChaosEngine', to: '/chaos/' },
                { label: 'SHAFT Engine', to: '/shaft/' },
                { label: 'Chaos Control', to: '/chaos/guides/chaos-control-fleet-mesh-and-shared-remote-ui' },
                { label: 'ChaosCut Studio', to: '/chaos/studio/chaos-cut-overview' },
                { label: 'Chaos VR', to: '/chaos/vr/' },
                { label: 'Project Generator', to: '/project-generator' },
                { label: 'For AI Agents', to: '/chaos/agents/' },
                { label: 'Connect MCP', to: '/shaft/reference/mcp-tools' },
                { label: 'SHAFT JavaDocs', href: 'https://automatesthq.github.io/shaft/' },
              ],
            },
            {
              title: 'Automatest & Support',
              items: [
                {
                  label: 'Slack',
                  href: 'https://join.slack.com/t/shaft-engine/shared_invite/zt-oii5i2gg-0ZGnih_Y34NjK7QqDn01Dw',
                },
                { label: 'Automatest.org', href: 'https://www.automatest.org/' },
                { label: 'Chaos Engine Site', href: 'https://www.automatest.org/chaosengine' },
                { label: 'SHAFT Engine Site', href: 'https://www.automatest.org/shaft-engine' },
                {
                  label: 'Security policy',
                  href: 'https://github.com/AutomatestHQ/shaft/security/policy',
                },
              ],
            },
            {
              title: 'Open Source',
              items: [
                { label: 'Blog', to: '/blog' },
                { label: 'AutomatestHQ GitHub', href: 'https://github.com/AutomatestHQ' },
                { label: 'ChaosEngine GitHub', href: 'https://github.com/AutomatestHQ/chaos-engine' },
                { label: 'SHAFT Engine GitHub', href: 'https://github.com/AutomatestHQ/shaft' },
                { label: 'Chaos Control GitHub', href: 'https://github.com/AutomatestHQ/chaos-control' },
                { label: 'ChaosTerminal GitHub', href: 'https://github.com/AutomatestHQ/chaos-terminal' },
                { label: 'ChaosCut GitHub', href: 'https://github.com/AutomatestHQ/chaos-cut' },
                { label: 'Chaos VR GitHub', href: 'https://github.com/AutomatestHQ/chaos-vr' },
                { label: 'Releases', href: 'https://github.com/AutomatestHQ/shaft/releases' },
                { label: 'llms.txt', href: 'pathname:///llms.txt' },
              ],
            },
          ],
          logo: {
            style: { height: '72px' },
            alt: 'Automatest Open-Source Hub',
            src: '/img/brand/automatest-a-primary.svg',
            srcDark: '/img/brand/automatest-a-primary.svg',
            width: 72,
            height: 72,
            href: 'https://github.com/AutomatestHQ',
          },
          copyright: `Copyright © ${new Date().getFullYear()} Automatest (AutomatestHQ). Built with Docusaurus and GitHub Pages.`,
        },
        prism: {
          theme: lightTheme,
          darkTheme: darkTheme,
          additionalLanguages: ['java', 'json', 'properties', 'yaml', 'bash', 'powershell'],
        },
      }),
  };
}

module.exports = createConfigAsync;
