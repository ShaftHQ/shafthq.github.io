export const EXPLICIT_LEGACY_REDIRECTS = [
  { from: '/docs', to: '/shaft/' },
  { from: '/docs/start/quick-start', to: '/shaft/walkthroughs/first-test-to-allure-report' },
  { from: '/docs/testing/web', to: '/shaft/guides/web-testing' },
  { from: '/docs/testing/flakiness', to: '/shaft/guides/web-testing' },
  { from: '/docs/features/architecture', to: '/shaft/guides/architecture-and-reporting' },
  { from: '/docs/features/reporting', to: '/shaft/guides/architecture-and-reporting' },
  { from: '/docs/agentic/overview', to: '/chaos/' },
  { from: '/docs/agentic/chaos-engine', to: '/chaos/' },
  { from: '/docs/agentic/chaos-engine-install-guide', to: '/chaos/install/quickstart' },
  { from: '/docs/agentic/chaos-engine-addons', to: '/chaos/guides/addons' },
  { from: '/docs/agentic/mcp', to: '/shaft/reference/mcp-tools' },
  { from: '/docs/agentic/mcp/manual', to: '/shaft/reference/mcp-tools' },
  { from: '/docs/agentic/heal', to: '/shaft/guides/web-testing' },
  { from: '/docs/agentic/pilot', to: '/shaft/agents/' },
  { from: '/docs/agentic/examples', to: '/shaft/agents/' },
  { from: '/docs/agentic/intellij', to: '/shaft/walkthroughs/intellij-and-agentic-copilot' },
  { from: '/docs/reference/overview', to: '/shaft/reference/java-api/' },
  { from: '/docs/reference/configuration/basicConfig3', to: '/shaft/reference/properties/' },
  { from: '/docs/reference/properties/custom-properties-generator', to: '/shaft/reference/properties/' },
  { from: '/docs/reference/actions/Validations/Elements', to: '/shaft/reference/java-api/validations' },
  { from: '/docs/reference/actions/GUI/didYouKnow/Self_Healing_Locators', to: '/shaft/guides/web-testing' },
  { from: '/docs/integrations/browserstack', to: '/shaft/install/local-and-cloud-infra' },
  // Historical legacy redirects preserved from prior configuration
  {
    to: '/shaft/reference/reporting',
    from: ['/docs/Reporting/Custom_Report_Messages', '/docs/reference/reporting/Custom_Report_Messages'],
  },
  { to: '/shaft/reference/actions/GUI/Element_Identification', from: '/docs/reference/guides/Element_Identification' },
  { to: '/shaft/guides/architecture-and-reporting', from: '/docs/reference/guides/Architecture' },
  { to: '/shaft/features/modules', from: ['/docs/features/technology', '/docs/features/partners', '/docs/Getting_Started/integrations'] },
  { to: '/shaft/integrations/desktop-and-video', from: ['/docs/integrations/video', '/docs/integrations/sikulix'] },
  { to: '/shaft/reference/configuration/webConfig', from: '/docs/reference/configuration/basicConfig' },
  { to: '/shaft/reference/configuration/mobileConfig', from: '/docs/reference/configuration/basicConfig2' },
  { to: '/shaft/start/overview', from: ['/docs/Getting_Started/first_steps', '/docs/Getting_Started/support'] },
  { to: '/shaft/walkthroughs/first-test-to-allure-report', from: ['/docs/Getting_Started/first_steps_2', '/docs/Getting_Started/first_steps_3'] },
  { to: '/shaft/start/installation', from: ['/docs/Getting_Started/first_steps_4', '/docs/Getting_Started/first_steps_5', '/docs/Getting_Started/first_steps_6', '/docs/Getting_Started/shaft_wizard'] },
  { to: '/shaft/guides/web-testing', from: ['/docs/Getting_Started/setup_web', '/docs/Demos/web'] },
  { to: '/shaft/guides/mobile-and-flutter', from: ['/docs/Getting_Started/setup_mobile', '/docs/Getting_Started/flutter_testing', '/docs/Demos/mobile'] },
  { to: '/shaft/guides/api-testing', from: '/docs/Getting_Started/setup_api' },
  { to: '/shaft/reference/guides/JUnit_Integration', from: '/docs/Getting_Started/JUnit5_Integration' },
  {
    to: '/shaft/reference/actions/Validations',
    from: [
      '/docs/reference/actions/Validations/Overview',
      '/docs/reference/actions/Validations/Browser',
      '/docs/reference/actions/Validations/Files',
      '/docs/reference/actions/Validations/Objects',
      '/docs/reference/actions/Validations/Nums',
      '/docs/reference/actions/Validations/Response',
      '/docs/reference/actions/Validations/JSON_Schema_Validation',
      '/docs/reference/actions/Validations/ForceFail',
      '/docs/reference/actions/Validations/Soft_vs_Hard_Assertions',
      '/docs/reference/actions/GUI/Element_Validations',
    ],
  },
  {
    to: '/shaft/reference/actions/GUI/Locators_And_Self_Healing',
    from: [
      '/docs/reference/actions/GUI/Did_You_Know',
      '/docs/reference/actions/GUI/didYouKnow/ARIA_Locators',
      '/docs/reference/actions/GUI/didYouKnow/Shadow_Dom_Locator_Builder',
      '/docs/reference/actions/GUI/didYouKnow/Shaft_Locator_Builder',
      '/docs/reference/actions/GUI/didYouKnow/Smart_Locators',
      '/docs/reference/actions/GUI/didYouKnow/iFrame_Handling',
    ],
  },
  {
    to: '/shaft/reference/actions/GUI/Waits_And_Synchronization',
    from: ['/docs/reference/actions/GUI/didYouKnow/Explicit_Waits', '/docs/reference/actions/GUI/didYouKnow/Clipboard_Actions'],
  },
  {
    to: '/shaft/reference/actions/GUI/Infrastructure_Network_And_Visual',
    from: [
      '/docs/reference/actions/GUI/didYouKnow/Native_selenium_Webdriver',
      '/docs/reference/actions/GUI/didYouKnow/Custom_Capabilities',
      '/docs/reference/actions/GUI/didYouKnow/Mobile_Emulation',
      '/docs/reference/actions/GUI/didYouKnow/Local_Selenium_Grid_Execution',
      '/docs/reference/actions/GUI/didYouKnow/Kubernetes_Selenium_Grid',
      '/docs/reference/actions/GUI/didYouKnow/Network_Mocking',
      '/docs/reference/actions/GUI/didYouKnow/Using_Cookies_In_Your_Tests',
      '/docs/reference/actions/GUI/didYouKnow/Accessibility_Testing',
      '/docs/reference/actions/GUI/didYouKnow/Integrate_JIRA_With_SHAFT_Engine',
    ],
  },
  { to: '/shaft/reference/actions/GUI/Async_Element_Actions', from: '/docs/reference/actions/GUI/didYouKnow/Async_Element_Actions' },
  { to: '/shaft/integrations/visual', from: '/docs/reference/actions/GUI/didYouKnow/Visual_Testing' },
  {
    to: '/blog/release-history',
    from: [
      '/blog/release_announcement_7.1.20230309',
      '/blog/release-10.1.20260324',
      '/blog/release-10.1.20260331',
      '/blog/release-10.2.20260501',
      '/blog/release-10.2.20260505',
      '/blog/release-10.2.20260506',
      '/blog/release-10.2.20260605',
      '/blog/release-10.2.20260610',
      '/blog/release-10.2.20260612',
      '/blog/release-10.2.20260614',
      '/blog/release-10.2.20260615',
      '/blog/release-10.2.20260617',
      '/blog/release-10.2.20260618',
    ],
  },
];

const normalizeRedirectPath = (p) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
const EXPLICIT_FROM_SET = new Set(
  EXPLICIT_LEGACY_REDIRECTS.flatMap((entry) => (Array.isArray(entry.from) ? entry.from : [entry.from])).map(normalizeRedirectPath),
);

export function createLegacyRedirects(existingPath) {
  if (existingPath.startsWith('/SHAFT_ENGINE') || existingPath.startsWith('/docs/maintainers')) {
    return undefined;
  }
  const candidates = [];
  if (existingPath.startsWith('/shaft/') && !existingPath.startsWith('/shaft/agents')) {
    const legacyCandidate = existingPath.replace(/^\/shaft\//, '/docs/');
    if (!EXPLICIT_FROM_SET.has(normalizeRedirectPath(legacyCandidate))) {
      candidates.push(legacyCandidate);
    }
    const wildcardPrefixMap = {
      '/shaft/reference/actions/': '/docs/Keywords/',
      '/shaft/reference/configuration/': '/docs/Basic_Config/',
      '/shaft/reference/guides/': '/docs/Best_Practices/',
      '/shaft/reference/properties/': '/docs/Properties/',
      '/shaft/reference/reporting/': '/docs/Reporting/',
    };
    for (const [newPrefix, oldPrefix] of Object.entries(wildcardPrefixMap)) {
      if (existingPath.startsWith(newPrefix)) {
        const mapped = existingPath.replace(newPrefix, oldPrefix);
        if (!EXPLICIT_FROM_SET.has(normalizeRedirectPath(mapped))) candidates.push(mapped);
      }
    }
  }
  return candidates.length > 0 ? candidates : undefined;
}
