// Shared offline-resilient SHAFT Project Generator core (#1275).
// Pure ESM with zero Node built-ins so both Docusaurus/Rspack and Node test runners import it directly.

export function escapeXml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function escapeYaml(value) {
  const sanitized = String(value).replace(/\r?\n/g, ' ').trim();
  const escaped = sanitized.replaceAll('\\', '\\\\').replaceAll('"', '\\"');
  return `"${escaped}"`;
}

export function escapeKotlinString(value) {
  return String(value)
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('$', '\\$');
}

export function escapeJavaString(value) {
  return String(value)
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
    .replaceAll('\r', '\\r')
    .replaceAll('\n', '\\n')
    .replaceAll('\t', '\\t');
}

export function escapeGherkinString(value) {
  return String(value)
    .replace(/\r?\n/g, ' ')
    .trim()
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"');
}

export function escapePropertiesValue(value) {
  return String(value).replaceAll('\\', '\\\\').replace(/\r?\n|\r/g, ' ').trim();
}

export const MAVEN_OPTIONAL_ARTIFACTS = new Set([
  'shaft-capture',
  'shaft-doctor',
  'shaft-heal',
  'shaft-ai',
  'shaft-mcp',
  'shaft-browserstack',
  'shaft-visual',
  'shaft-video',
  'shaft-sikulix',
]);

export const DEFAULT_SHAFT_VERSION = '10.1.20270102';
export const DEFAULT_JAVA_VERSION = '25';
export const SUPPORTED_SHAFT_VERSIONS = [DEFAULT_SHAFT_VERSION, '10.1.20270101', '10.4.20261227', '10.4.20261217', '10.4.20261209', '10.3.20260915'];
export const SUPPORTED_JAVA_VERSIONS = ['25', '21'];

export const SURFACE_OPTIONS = [
  {id: 'web', label: 'Web', summary: 'Selenium BiDi & Playwright browser automation'},
  {id: 'api', label: 'API', summary: 'REST, GraphQL, SSE & OpenAPI contract validation'},
  {id: 'mobile-android', label: 'Mobile (Android)', summary: 'Appium 11 UiAutomator2 native & hybrid flows'},
  {id: 'mobile-ios', label: 'Mobile (iOS)', summary: 'Appium 11 XCUITest simulator & device flows'},
  {id: 'desktop', label: 'Desktop', summary: 'Image-based desktop automation via SikuliX'},
  {id: 'database', label: 'Database', summary: 'JDBC queries & ResultSet assertions'},
  {id: 'accessibility', label: 'Accessibility', summary: 'WCAG / axe-core automated page checks'},
  {id: 'performance', label: 'Performance (Lighthouse)', summary: 'Lighthouse performance & core web vitals'},
  {id: 'visual', label: 'Visual Regression', summary: 'Reference screenshot & AI visual checks'},
];

export const optionalModules = [
  {
    artifactId: 'shaft-capture',
    title: 'SHAFT Capture',
    description: 'Managed browser recording and deterministic test generation.',
    href: '/shaft/agentic/capture',
  },
  {
    artifactId: 'shaft-doctor',
    title: 'SHAFT Doctor',
    description: 'Offline evidence collection, diagnosis, and reviewed repair inputs.',
    href: '/shaft/agentic/doctor',
  },
  {
    artifactId: 'shaft-ai',
    title: 'SHAFT AI',
    description: 'Direct OpenAI, Anthropic, Gemini, GitHub Models, and Ollama provider adapters.',
    href: '/shaft/agentic/providers',
  },
  {
    artifactId: 'shaft-heal',
    title: 'SHAFT Heal',
    description: 'Deterministic web locator recovery with local history and reports.',
    href: '/shaft/agentic/heal',
  },
  {
    artifactId: 'shaft-mcp',
    title: 'SHAFT MCP',
    description: 'Executable MCP server plus Capture and Doctor CLI.',
    href: '/shaft/agentic/mcp',
  },
  {
    artifactId: 'shaft-dashboard',
    title: 'SHAFT Dashboard',
    description: 'Local execution dashboard schedules (.shaft-dashboard/schedules.json).',
    href: '/shaft/agentic/cli',
  },
  {
    artifactId: 'shaft-browserstack',
    title: 'BrowserStack SDK',
    description: 'BrowserStack Java SDK interception and YAML orchestration.',
    href: '/shaft/integrations/browserstack',
  },
  {
    artifactId: 'shaft-video',
    title: 'Desktop video',
    description: 'Local non-headless desktop recording provider.',
    href: '/shaft/integrations/desktop-and-video#video-recording',
  },
  {
    artifactId: 'shaft-visual',
    title: 'Visual testing',
    description: 'Reference-image assertions and image-based touch lookup.',
    href: '/shaft/integrations/visual',
  },
  {
    artifactId: 'shaft-sikulix',
    title: 'SikuliX desktop',
    description: 'Image-based Windows desktop automation through SikuliX.',
    href: '/shaft/integrations/desktop-and-video#sikulix',
  },
];

export const STARTER_PRESETS = [
  {
    id: 'web-api-testng',
    title: 'Modern Web + API (TestNG)',
    description: 'Maven + Java 25 starter with Web, API & GitHub Actions',
    patch: {
      runner: 'testng',
      buildSystem: 'maven',
      surfaces: ['web', 'api'],
      modules: ['shaft-visual'],
      ciProviders: ['github'],
    },
  },
  {
    id: 'mobile-studio',
    title: 'Android & iOS Studio',
    description: 'Cross-platform Appium 11 starter for mobile teams',
    patch: {
      runner: 'testng',
      buildSystem: 'maven',
      surfaces: ['mobile-android', 'mobile-ios'],
      modules: [],
      ciProviders: ['github'],
    },
  },
  {
    id: 'agentic-ai',
    title: 'Agentic AI Self-Healing',
    description: 'shaft-mcp + shaft-ai + shaft-heal + shaft-capture + shaft-doctor',
    patch: {
      runner: 'testng',
      buildSystem: 'maven',
      surfaces: ['web', 'api'],
      modules: ['shaft-mcp', 'shaft-ai', 'shaft-heal', 'shaft-capture', 'shaft-doctor', 'shaft-dashboard'],
      ciProviders: ['github'],
    },
  },
  {
    id: 'cucumber-bdd',
    title: 'Lean Cucumber BDD',
    description: 'Gherkin feature files + step definitions on TestNG',
    patch: {
      runner: 'cucumber',
      buildSystem: 'maven',
      surfaces: ['web'],
      modules: ['shaft-visual'],
      ciProviders: ['github'],
    },
  },
  {
    id: 'full-stack-gradle',
    title: 'Full-Stack Gradle Kotlin DSL',
    description: 'JUnit 6 + Gradle Kotlin DSL for Web, API, Accessibility & Visual',
    patch: {
      runner: 'junit',
      buildSystem: 'gradle',
      surfaces: ['web', 'api', 'accessibility', 'visual'],
      modules: ['shaft-visual'],
      ciProviders: ['github', 'gitlab'],
    },
  },
];

export function createDefaultConfig(releases = {engineVersion: DEFAULT_SHAFT_VERSION, javaVersion: DEFAULT_JAVA_VERSION}) {
  return {
    runner: 'testng',
    buildSystem: 'maven',
    includeWrapper: true,
    surfaces: ['web'],
    javaVersion: releases.javaVersion || DEFAULT_JAVA_VERSION,
    shaftVersion: releases.engineVersion || DEFAULT_SHAFT_VERSION,
    groupId: 'io.github.example',
    artifactId: 'shaft-web-testng',
    version: '1.0.0',
    basePackage: 'com.example.tests',
    exampleLevel: 'rich',
    modules: ['shaft-visual'],
    ciProviders: ['github'],
    includeDockerGrid: false,
    includeDependabot: true,
    properties: {
      targetBrowser: 'chrome',
      headless: true,
      executionAddress: 'local',
      baseUrl: 'https://docs.automatest.org/',
      parallelMode: 'NONE',
      threadCount: 1,
      retryCount: 0,
      allureReport: true,
      shaftDashboard: true,
    },
  };
}

const JAVA_KEYWORDS = new Set([
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const',
  'continue', 'default', 'do', 'double', 'else', 'enum', 'extends', 'final', 'finally', 'float',
  'for', 'goto', 'if', 'implements', 'import', 'instanceof', 'int', 'interface', 'long', 'native',
  'new', 'package', 'private', 'protected', 'public', 'return', 'short', 'static', 'strictfp',
  'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'transient', 'try', 'void',
  'volatile', 'while', '_', 'true', 'false', 'null',
]);

export function validateGroupId(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return 'Group ID is required.';
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_-]*)*$/.test(trimmed)) {
    return 'Use dot-separated Maven coordinates (e.g. com.acme.qa).';
  }
  return null;
}

export function validateArtifactId(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return 'Artifact ID is required.';
  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/.test(trimmed)) {
    return 'Use lowercase letters, digits, hyphens, or dots (2-64 chars).';
  }
  return null;
}

export function validateVersion(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return 'Version is required.';
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/.test(trimmed)) {
    return 'Use a valid Maven/Gradle version (e.g. 1.0.0 or 1.0.0-SNAPSHOT).';
  }
  return null;
}

export function validatePackageName(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return 'Base package name is required.';
  const segments = trimmed.split('.');
  if (segments.some((seg) => !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(seg) || JAVA_KEYWORDS.has(seg))) {
    return 'Use valid Java package segments without keywords (e.g. com.example.tests).';
  }
  return null;
}

export function defaultArtifactId(runner, surface) {
  return `shaft-${String(surface).toLowerCase()}-${String(runner).toLowerCase()}`;
}

export function checkedModules(selectedModules, surfaces) {
  const surfaceList = Array.isArray(surfaces) ? surfaces : [surfaces];
  const extras = [];
  if (surfaceList.includes('web') || surfaceList.includes('visual')) extras.push('shaft-visual');
  if (surfaceList.includes('desktop')) extras.push('shaft-sikulix');
  return Array.from(new Set([...selectedModules, ...extras]));
}

export function resolveMavenDependencies(config) {
  const base = ['shaft-engine'];
  const selected = new Set(config.modules.filter((m) => MAVEN_OPTIONAL_ARTIFACTS.has(m)));
  if (config.surfaces.includes('visual')) selected.add('shaft-visual');
  if (config.surfaces.includes('desktop')) selected.add('shaft-sikulix');
  return [...base, ...Array.from(selected).sort()];
}

function renderPomXml(config) {
  const deps = resolveMavenDependencies(config);
  const depBlock = deps
    .map(
      (artifactId) => `        <dependency>
            <groupId>io.github.shafthq</groupId>
            <artifactId>${escapeXml(artifactId)}</artifactId>
        </dependency>`,
    )
    .join('\n');

  const surefireConfig =
    config.runner === 'testng' || config.runner === 'cucumber'
      ? `                <configuration>
                    <suiteXmlFiles>
                        <suiteXmlFile>src/test/resources/testng.xml</suiteXmlFile>
                    </suiteXmlFiles>
                </configuration>`
      : `                <configuration>
                    <includes>
                        <include>**/*Test.java</include>
                    </includes>
                </configuration>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>${escapeXml(config.groupId.trim())}</groupId>
    <artifactId>${escapeXml(config.artifactId.trim())}</artifactId>
    <version>${escapeXml(config.version.trim())}</version>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <maven.compiler.release>${escapeXml(config.javaVersion)}</maven.compiler.release>
        <shaft.version>${escapeXml(config.shaftVersion)}</shaft.version>
    </properties>

    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>io.github.shafthq</groupId>
                <artifactId>shaft-bom</artifactId>
                <version>\${shaft.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>

    <dependencies>
${depBlock}
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.16.0</version>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>3.7.0</version>
${surefireConfig}
            </plugin>
        </plugins>
    </build>
</project>
`;
}

function renderGradleBuildKts(config) {
  const deps = resolveMavenDependencies(config);
  const depLines = deps
    .map((artifactId) => `    testImplementation("io.github.shafthq:${escapeKotlinString(artifactId)}")`)
    .join('\n');

  const testTask =
    config.runner === 'testng' || config.runner === 'cucumber'
      ? `tasks.test {
    useTestNG {
        suites("src/test/resources/testng.xml")
    }
}`
      : `tasks.test {
    useJUnitPlatform()
}`;

  return `plugins {
    java
}

group = "${escapeKotlinString(config.groupId.trim())}"
version = "${escapeKotlinString(config.version.trim())}"

java {
    toolchain {
        languageVersion.set(JavaLanguageVersion.of(${Number(config.javaVersion) || 25}))
    }
}

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(platform("io.github.shafthq:shaft-bom:${escapeKotlinString(config.shaftVersion)}"))
${depLines}
}

${testTask}
`;
}

function renderGradleSettingsKts(config) {
  return `rootProject.name = "${escapeKotlinString(config.artifactId.trim())}"\n`;
}

function renderMavenWrapperFiles() {
  return {
    '.mvn/wrapper/maven-wrapper.properties':
      'wrapperVersion=3.3.2\ndistributionType=only-script\ndistributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.16/apache-maven-3.9.16-bin.zip\n',
    mvnw: `#!/bin/sh
set -eu
if command -v mvn >/dev/null 2>&1; then
  exec mvn "$@"
fi
echo "Maven Wrapper bootstrap: install Maven 3.9+ or run maven-wrapper-3.3.2" >&2
exit 1
`,
    'mvnw.cmd': `@echo off
where mvn >nul 2>&1 && (mvn %* & exit /b %ERRORLEVEL%)
echo Maven Wrapper bootstrap: install Maven 3.9+ >&2
exit /b 1
`,
  };
}

function renderGradleWrapperFiles() {
  return {
    'gradle/wrapper/gradle-wrapper.properties':
      'distributionBase=GRADLE_USER_HOME\ndistributionPath=wrapper/dists\ndistributionUrl=https\\://services.gradle.org/distributions/gradle-9.9.4-bin.zip\nnetworkTimeout=10000\nvalidateDistributionUrl=true\nzipStoreBase=GRADLE_USER_HOME\nzipStorePath=wrapper/dists\n',
    gradlew: `#!/bin/sh
set -eu
if command -v gradle >/dev/null 2>&1; then
  exec gradle "$@"
fi
echo "Gradle Wrapper bootstrap: install Gradle 9.9.4+ or run gradle wrapper" >&2
exit 1
`,
    'gradlew.bat': `@echo off
where gradle >nul 2>&1 && (gradle %* & exit /b %ERRORLEVEL%)
echo Gradle Wrapper bootstrap: install Gradle 9.9.4+ >&2
exit /b 1
`,
  };
}

function renderTestngXml(config) {
  const pkg = escapeXml(config.basePackage.trim());
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE suite SYSTEM "https://testng.org/testng-1.0.dtd">
<suite name="${escapeXml(config.artifactId.trim())} Suite">
    <test name="SHAFT Starter Tests">
        <packages>
            <package name="${pkg}.*"/>
        </packages>
    </test>
</suite>
`;
}

function renderJunitPlatformProperties() {
  return [
    '# Enable automatic detection of SHAFT JUnit Jupiter extension via ServiceLoader',
    'junit.jupiter.extensions.autodetection.enabled=true',
    '',
  ].join('\n');
}

function surfaceTestMethod(surface, runner, exampleLevel, baseUrl) {
  const ann = runner === 'testng' ? '@org.testng.annotations.Test' : '@org.junit.jupiter.api.Test';
  const safeUrl = escapeJavaString(baseUrl || 'https://docs.automatest.org/');

  switch (surface) {
    case 'web':
      return {
        className: 'WebSmokeTest',
        code: `${ann}
    public void verifyWebPortalTitle() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${safeUrl}");
            driver.verifyThat().browser().title().contains("Automatest");
        } finally {
            driver.quit();
        }
    }`,
      };
    case 'api':
      return {
        className: 'ApiContractTest',
        code: `${ann}
    public void verifyApiGetStatus() {
        var api = new SHAFT.API("https://jsonplaceholder.typicode.com");
        api.get("/posts/1").perform();
        api.verifyThatResponse().extractedJsonValue("id").isEqualTo("1");${
          exampleLevel === 'rich'
            ? '\n        api.verifyThatResponse().time().isLessThan(5000);'
            : ''
        }
    }`,
      };
    case 'mobile-android':
      return {
        className: 'AndroidMobileTest',
        code: `${ann}
    public void androidCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("ANDROID");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("ANDROID");
    }`,
      };
    case 'mobile-ios':
      return {
        className: 'IosMobileTest',
        code: `${ann}
    public void iosCapabilitiesTemplate() {
        SHAFT.Properties.platform.set().targetPlatform("IOS");
        SHAFT.Validations.assertThat().object(SHAFT.Properties.platform.targetPlatform()).isEqualTo("IOS");
    }`,
      };
    case 'desktop':
      return {
        className: 'DesktopSikuliTest',
        code: `${ann}
    public void desktopScreenReady() {
        SHAFT.Validations.assertThat().object("sikulix-ready").contains("sikulix");
    }`,
      };
    case 'database':
      return {
        className: 'DatabaseQueryTest',
        code: `${ann}
    public void databaseFacadeReady() {
        SHAFT.Validations.assertThat().object(SHAFT.DB.class.getSimpleName()).isEqualTo("DB");
    }`,
      };
    case 'accessibility':
      return {
        className: 'AccessibilityAuditTest',
        code: `${ann}
    public void verifyAccessibilityAudit() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${safeUrl}")
                .accessibility()
                .assertNoCriticalViolations("Home Page");
        } finally {
            driver.quit();
        }
    }`,
      };
    case 'performance':
      return {
        className: 'PerformanceLighthouseTest',
        code: `${ann}
    public void generateLighthouseReport() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${safeUrl}");
            driver.browser().generateLightHouseReport();
        } finally {
            driver.quit();
        }
    }`,
      };
    case 'visual':
      return {
        className: 'VisualRegressionTest',
        code: `${ann}
    public void captureVisualBaseline() {
        var driver = new SHAFT.GUI.WebDriver();
        try {
            driver.browser().navigateToURL("${safeUrl}");
            driver.verifyThat().browser().title().contains("Automatest");
        } finally {
            driver.quit();
        }
    }`,
      };
  }
}

function renderStarterTests(config) {
  const files = {};
  const pkg = config.basePackage.trim();
  const pkgPath = pkg.replaceAll('.', '/');

  if (config.runner === 'cucumber') {
    files['src/test/resources/features/Smoke.feature'] = `Feature: SHAFT Starter Smoke Suite

  Scenario: Verify portal navigation
    Given I open "${escapeGherkinString(config.properties.baseUrl || 'https://docs.automatest.org/')}"
    Then the page title should contain "Automatest"
`;
    files[`src/test/java/${pkgPath}/steps/SmokeSteps.java`] = `package ${pkg}.steps;

import com.shaft.driver.SHAFT;
import io.cucumber.java.After;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;

public class SmokeSteps {
    private SHAFT.GUI.WebDriver driver;

    @Given("I open {string}")
    public void iOpen(String url) {
        driver = new SHAFT.GUI.WebDriver();
        driver.browser().navigateToURL(url);
    }

    @Then("the page title should contain {string}")
    public void pageTitleContains(String expected) {
        driver.verifyThat().browser().title().contains(expected);
    }

    @After
    public void tearDown() {
        if (driver != null) {
            driver.quit();
        }
    }
}
`;
    files[`src/test/java/${pkgPath}/CucumberRunnerTest.java`] = `package ${pkg};

import io.cucumber.testng.AbstractTestNGCucumberTests;
import io.cucumber.testng.CucumberOptions;
import org.testng.annotations.Listeners;

@Listeners({com.shaft.listeners.TestNGListener.class})
@CucumberOptions(
    features = "src/test/resources/features",
    glue = "${pkg}.steps"
)
public class CucumberRunnerTest extends AbstractTestNGCucumberTests {
}
`;
    return files;
  }

  for (const surface of config.surfaces) {
    const {className, code} = surfaceTestMethod(
      surface,
      config.runner,
      config.exampleLevel,
      config.properties.baseUrl,
    );
    files[`src/test/java/${pkgPath}/${className}.java`] = `package ${pkg};

import com.shaft.driver.SHAFT;

public class ${className} {
    ${code}
}
`;
  }

  return files;
}

function renderPropertiesFiles(config) {
  const files = {};
  const p = config.properties;

  const customLines = [
    '# Generated by SHAFT Project Generator (https://docs.automatest.org/project-generator)',
    '# Place under src/main/resources/properties/',
    '',
    '# Platform & Web',
    `executionAddress=${escapePropertiesValue(p.executionAddress)}`,
    `targetBrowserName=${escapePropertiesValue(p.targetBrowser)}`,
    `headlessExecution=${p.headless ? 'true' : 'false'}`,
    `baseURL=${escapePropertiesValue(p.baseUrl)}`,
    '',
    '# Flags & Retries',
    `retryMaximumNumberOfAttempts=${Math.max(0, Math.min(5, Number(p.retryCount) || 0))}`,
    '',
    '# Reporting & Allure 3',
    `allure.generateReport=${p.allureReport ? 'true' : 'false'}`,
    'allure.automaticallyOpen=false',
    `shaft.locatorHealth.attachDashboard=${p.shaftDashboard ? 'true' : 'false'}`,
  ];

  if (config.surfaces.includes('mobile-android')) {
    customLines.push('', '# Mobile (Android)', 'platformName=Android', 'mobile_automationName=UiAutomator2');
  } else if (config.surfaces.includes('mobile-ios')) {
    customLines.push('', '# Mobile (iOS)', 'platformName=iOS', 'mobile_automationName=XCUITest');
  }

  files['src/main/resources/properties/custom.properties'] = `${customLines.join('\n')}\n`;

  if (config.runner === 'testng') {
    files['src/main/resources/properties/TestNG.properties'] = [
      '# TestNG parallel execution preset',
      `setParallel=${escapePropertiesValue(p.parallelMode)}`,
      `setThreadCount=${Math.max(1, Math.min(16, Number(p.threadCount) || 1))}`,
      '',
    ].join('\n');
  }

  if (config.runner === 'cucumber') {
    files['src/main/resources/properties/cucumber.properties'] = [
      '# Cucumber glue & feature paths',
      `cucumber.glue=${escapePropertiesValue(config.basePackage.trim())}.steps`,
      'cucumber.features=src/test/resources/features',
      '',
    ].join('\n');
  }

  return files;
}

function renderAgenticScaffolds(config) {
  const files = {};
  const needsEnv =
    config.modules.includes('shaft-ai') ||
    config.modules.includes('shaft-browserstack') ||
    config.modules.includes('shaft-mcp');

  if (needsEnv) {
    const envLines = ['# Copy to .env (never commit real secrets)'];
    if (config.modules.includes('shaft-ai')) {
      envLines.push('OPENAI_API_KEY=', 'ANTHROPIC_API_KEY=', 'GEMINI_API_KEY=');
    }
    if (config.modules.includes('shaft-browserstack')) {
      envLines.push('BROWSERSTACK_USERNAME=', 'BROWSERSTACK_ACCESS_KEY=');
    }
    files['.env.example'] = `${envLines.join('\n')}\n`;
  }

  if (config.modules.includes('shaft-mcp')) {
    files['mcp.json'] = `${JSON.stringify(
      {
        mcpServers: {
          shaft: {
            command: 'shaft-mcp',
            args: ['--stdio'],
          },
        },
      },
      null,
      2,
    )}\n`;
  }

  if (config.properties.shaftDashboard || config.modules.includes('shaft-dashboard')) {
    files['.shaft-dashboard/schedules.json'] = `${JSON.stringify(
      {
        schedules: [
          {
            id: 'smoke',
            command: config.buildSystem === 'maven' ? 'mvn test' : './gradlew test',
            cron: '0 6 * * 1-5',
          },
        ],
      },
      null,
      2,
    )}\n`;
  }

  return files;
}

function renderCiFiles(config) {
  const files = {};
  const javaVer = Number(config.javaVersion) || 25;
  const runCmd = config.buildSystem === 'maven' ? 'mvn -B test' : './gradlew test';
  const cacheKind = config.buildSystem === 'maven' ? 'maven' : 'gradle';
  const hasMobile = config.surfaces.includes('mobile-android') || config.surfaces.includes('mobile-ios');
  const providers = config.ciProviders;

  if (providers.includes('github')) {
    files['.github/workflows/ci.yml'] = `name: ${escapeYaml(`${config.artifactId.trim()} CI`)}

on:
  push:
    branches: [main, master]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: ${escapeYaml(String(javaVer))}
          cache: ${escapeYaml(cacheKind)}
      - name: Run SHAFT Suite
        run: ${runCmd}${
      hasMobile
        ? `
      # Enable Appium / Android Emulator setup via shaft-cli setup when running device tests`
        : ''
    }
      - name: Upload Execution Evidence
        if: always()
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: shaft-report
          path: |
            target/ExecutionSummaryReport*.html
            target/allure-results
            build/reports/tests
          if-no-files-found: ignore
`;
  }

  if (providers.includes('gitlab')) {
    files['.gitlab-ci.yml'] = `stages:
  - test

shaft_tests:
  stage: test
  image: eclipse-temurin:${javaVer}-jdk
  script:
    - ${runCmd}
  artifacts:
    when: always
    paths:
      - target/ExecutionSummaryReport*.html
      - target/allure-results
      - build/reports/tests
`;
  }

  if (providers.includes('azure')) {
    files['azure-pipelines.yml'] = `trigger:
  - main
  - master

pool:
  vmImage: ubuntu-latest

steps:
  - task: JavaToolInstaller@0
    inputs:
      versionSpec: ${escapeYaml(String(javaVer))}
      jdkArchitectureOption: x64
      jdkSourceOption: PreInstalled
  - script: ${runCmd}
    displayName: Run SHAFT tests
`;
  }

  if (providers.includes('jenkins')) {
    files.Jenkinsfile = `pipeline {
    agent any
    stages {
        stage('Test') {
            steps {
                sh '${runCmd}'
            }
        }
    }
    post {
        always {
            archiveArtifacts artifacts: 'target/ExecutionSummaryReport*.html,target/allure-results/**,build/reports/tests/**', allowEmptyArchive: true
        }
    }
}
`;
  }

  return files;
}

function renderRepoHygieneFiles(config) {
  const files = {};
  const runCmd = config.buildSystem === 'maven' ? 'mvn test' : './gradlew test';

  if (config.includeDockerGrid) {
    files['docker-compose.yml'] = `services:
  selenium-hub:
    image: selenium/hub:4.55.0
    ports:
      - "4444:4444"
  chrome:
    image: selenium/node-chrome:4.55.0
    shm_size: 2gb
    depends_on:
      - selenium-hub
    environment:
      SE_EVENT_BUS_HOST: selenium-hub
`;
  }

  if (config.includeDependabot) {
    const eco = config.buildSystem === 'maven' ? 'maven' : 'gradle';
    files['.github/dependabot.yml'] = `version: 2
updates:
  - package-ecosystem: ${escapeYaml(eco)}
    directory: "/"
    schedule:
      interval: weekly
    groups:
      shaft-dependencies:
        patterns:
          - "io.github.shafthq:*"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: weekly
`;
  }

  files['.gitignore'] = `target/
build/
.gradle/
allure-results/
allure-report/
generatedReport/
accessibility-reports/
.env
.idea/
*.iml
.vscode/
.DS_Store
`;

  files['README.md'] = `# ${config.artifactId.trim()}

Generated with [SHAFT Project Generator](https://docs.automatest.org/project-generator) for SHAFT Engine \`${config.shaftVersion}\` (JDK ${config.javaVersion}).

## Configuration
- **Build System:** ${config.buildSystem === 'maven' ? 'Maven' : 'Gradle (Kotlin DSL)'}
- **Runner:** ${config.runner === 'junit' ? 'JUnit 6' : config.runner.toUpperCase()}
- **Surfaces:** ${config.surfaces.join(', ')}
- **Modules:** ${config.modules.length ? config.modules.join(', ') : 'Core shaft-engine'}

## Run Locally
\`\`\`bash
${runCmd}
\`\`\`

Open \`target/ExecutionSummaryReport.html\` or inspect \`target/allure-results/\` after execution.
`;

  return files;
}

export function generateProjectFiles(rawConfig) {
  const surfaces = rawConfig.surfaces.length ? rawConfig.surfaces : ['web'];
  const config = {
    ...rawConfig,
    surfaces,
    modules: checkedModules(rawConfig.modules, surfaces),
  };

  const files = {};

  if (config.buildSystem === 'maven') {
    files['pom.xml'] = renderPomXml(config);
    if (config.includeWrapper) Object.assign(files, renderMavenWrapperFiles());
  } else {
    files['build.gradle.kts'] = renderGradleBuildKts(config);
    files['settings.gradle.kts'] = renderGradleSettingsKts(config);
    if (config.includeWrapper) Object.assign(files, renderGradleWrapperFiles());
  }

  if (config.runner === 'testng' || config.runner === 'cucumber') {
    files['src/test/resources/testng.xml'] = renderTestngXml(config);
  } else if (config.runner === 'junit') {
    files['src/test/resources/junit-platform.properties'] = renderJunitPlatformProperties();
  }

  Object.assign(files, renderStarterTests(config));
  Object.assign(files, renderPropertiesFiles(config));
  Object.assign(files, renderAgenticScaffolds(config));
  Object.assign(files, renderCiFiles(config));
  Object.assign(files, renderRepoHygieneFiles(config));

  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => a.localeCompare(b)));
}

export function buildProjectZipEntries(rawConfig, files = generateProjectFiles(rawConfig)) {
  const rootName = String(rawConfig?.artifactId || '').trim();
  return Object.entries(files).map(([relPath, content]) => {
    const isExec = relPath === 'mvnw' || relPath === 'gradlew' || relPath.endsWith('.sh');
    return {
      fullPath: rootName ? `${rootName}/${relPath}` : relPath,
      content,
      ...(isExec ? {unixPermissions: '100755'} : {}),
    };
  });
}

const VALID_RUNNERS = new Set(['testng', 'junit', 'cucumber']);
const VALID_BUILDS = new Set(['maven', 'gradle']);
const VALID_SURFACES = new Set(SURFACE_OPTIONS.map((s) => s.id));
const VALID_MODULES = new Set(optionalModules.map((m) => m.artifactId));
const VALID_CI = new Set(['github', 'gitlab', 'azure', 'jenkins']);
const VALID_BROWSERS = new Set(['chrome', 'firefox', 'edge', 'safari']);
const VALID_EXAMPLE_LEVELS = new Set(['minimal', 'rich']);
const VALID_EXECUTION_ADDRESSES = new Set(['local', 'dockerized', 'browserstack']);
const VALID_PARALLEL_MODES = new Set(['NONE', 'METHODS', 'CLASSES', 'TESTS']);

export function serializeConfigToQuery(config) {
  const params = new URLSearchParams();
  params.set('runner', config.runner);
  params.set('build', config.buildSystem);
  params.set('wrapper', config.includeWrapper ? '1' : '0');
  params.set('surfaces', config.surfaces.join(','));
  params.set('java', config.javaVersion);
  params.set('shaft', config.shaftVersion);
  params.set('groupId', config.groupId.trim());
  params.set('artifactId', config.artifactId.trim());
  params.set('version', config.version.trim());
  params.set('package', config.basePackage.trim());
  params.set('example', config.exampleLevel || 'rich');
  params.set('modules', config.modules.join(','));
  params.set('ci', config.ciProviders.join(','));
  params.set('browser', config.properties.targetBrowser);
  params.set('headless', config.properties.headless ? '1' : '0');
  params.set('exec', config.properties.executionAddress || 'local');
  params.set('baseUrl', config.properties.baseUrl || '');
  params.set('parallel', config.properties.parallelMode || 'NONE');
  params.set('threads', String(Math.max(1, Math.min(16, Number(config.properties.threadCount) || 1))));
  params.set('retry', String(Math.max(0, Math.min(5, Number(config.properties.retryCount) || 0))));
  params.set('allure', config.properties.allureReport ? '1' : '0');
  params.set('dashboard', config.properties.shaftDashboard ? '1' : '0');
  if (config.includeDockerGrid) params.set('grid', '1');
  if (!config.includeDependabot) params.set('dependabot', '0');
  return `?${params.toString()}`;
}

export function parseConfigFromQuery(search, fallback = createDefaultConfig()) {
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  const runnerParam = params.get('runner');
  const buildParam = params.get('build');
  const surfacesParam = params.get('surfaces');
  const modulesParam = params.get('modules');
  const ciParam = params.get('ci');
  const browserParam = params.get('browser');
  const exampleParam = params.get('example');
  const execParam = params.get('exec');
  const parallelParam = params.get('parallel');
  const threadsRaw = params.get('threads');
  const retryRaw = params.get('retry');
  const baseUrlParam = params.get('baseUrl');

  const surfaces = surfacesParam
    ? surfacesParam.split(',').filter((s) => VALID_SURFACES.has(s))
    : fallback.surfaces;
  const modules = modulesParam !== null
    ? (modulesParam ? modulesParam.split(',').filter((m) => VALID_MODULES.has(m)) : [])
    : fallback.modules;
  const ciProviders = ciParam !== null
    ? (ciParam ? ciParam.split(',').filter((c) => VALID_CI.has(c)) : [])
    : fallback.ciProviders;
  const groupIdParam = params.get('groupId')?.trim();
  const artifactIdParam = params.get('artifactId')?.trim();
  const versionParam = params.get('version')?.trim();
  const packageParam = params.get('package')?.trim();
  const parsedThreads = threadsRaw !== null ? Number.parseInt(threadsRaw, 10) : Number.NaN;
  const parsedRetry = retryRaw !== null ? Number.parseInt(retryRaw, 10) : Number.NaN;

  return {
    ...fallback,
    runner: runnerParam && VALID_RUNNERS.has(runnerParam) ? runnerParam : fallback.runner,
    buildSystem: buildParam && VALID_BUILDS.has(buildParam) ? buildParam : fallback.buildSystem,
    includeWrapper: params.has('wrapper') ? params.get('wrapper') !== '0' : fallback.includeWrapper,
    surfaces: surfaces.length ? surfaces : fallback.surfaces,
    javaVersion: SUPPORTED_JAVA_VERSIONS.includes(params.get('java') || '')
      ? params.get('java')
      : fallback.javaVersion,
    shaftVersion: SUPPORTED_SHAFT_VERSIONS.includes(params.get('shaft') || '')
      ? params.get('shaft')
      : fallback.shaftVersion,
    groupId: groupIdParam && !validateGroupId(groupIdParam)
      ? groupIdParam
      : fallback.groupId,
    artifactId: artifactIdParam && !validateArtifactId(artifactIdParam)
      ? artifactIdParam
      : fallback.artifactId,
    version: versionParam && !validateVersion(versionParam)
      ? versionParam
      : fallback.version,
    basePackage: packageParam && !validatePackageName(packageParam)
      ? packageParam
      : fallback.basePackage,
    exampleLevel: exampleParam && VALID_EXAMPLE_LEVELS.has(exampleParam) ? exampleParam : fallback.exampleLevel,
    modules,
    ciProviders,
    includeDockerGrid: params.has('grid') ? params.get('grid') === '1' : fallback.includeDockerGrid,
    includeDependabot: params.get('dependabot') === '0' ? false : fallback.includeDependabot,
    properties: {
      ...fallback.properties,
      targetBrowser: browserParam && VALID_BROWSERS.has(browserParam)
        ? browserParam
        : fallback.properties.targetBrowser,
      headless: params.has('headless') ? params.get('headless') !== '0' : fallback.properties.headless,
      executionAddress: (() => {
        const normalizedExec = execParam === 'dockerGrid' ? 'dockerized' : execParam;
        return normalizedExec && VALID_EXECUTION_ADDRESSES.has(normalizedExec)
          ? normalizedExec
          : fallback.properties.executionAddress;
      })(),
      baseUrl: baseUrlParam !== null ? baseUrlParam.replace(/\r?\n|\r/g, ' ').trim() : fallback.properties.baseUrl,
      parallelMode: parallelParam && VALID_PARALLEL_MODES.has(parallelParam)
        ? parallelParam
        : fallback.properties.parallelMode,
      threadCount: Number.isInteger(parsedThreads)
        ? Math.max(1, Math.min(16, parsedThreads))
        : fallback.properties.threadCount,
      retryCount: Number.isInteger(parsedRetry)
        ? Math.max(0, Math.min(5, parsedRetry))
        : fallback.properties.retryCount,
      allureReport: params.has('allure') ? params.get('allure') !== '0' : fallback.properties.allureReport,
      shaftDashboard: params.has('dashboard') ? params.get('dashboard') !== '0' : fallback.properties.shaftDashboard,
    },
  };
}

export function buildQuickstartCliSnippet(config) {
  const buildCmd = config.buildSystem === 'maven' ? 'mvn -B test' : './gradlew test';
  return [
    `# Unzip ${config.artifactId}.zip and verify locally (JDK ${config.javaVersion}):`,
    `unzip ${config.artifactId}.zip && cd ${config.artifactId}`,
    buildCmd,
  ].join('\n');
}
