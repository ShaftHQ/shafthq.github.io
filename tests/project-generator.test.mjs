import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import JSZip from 'jszip';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Verify zero runtime GitHub API / CDN JSZip dependencies remain in generator source.
const pgCore = fs.readFileSync(path.join(ROOT, 'shared/project-generator-core.mjs'), 'utf8');
const pgSource = fs.readFileSync(path.join(ROOT, 'src/lib/projectGenerator.ts'), 'utf8');
const pgPage = fs.readFileSync(path.join(ROOT, 'src/pages/project-generator.tsx'), 'utf8');
const releasesJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/releases.json'), 'utf8'));

for (const [label, src] of [
  ['project-generator-core.mjs', pgCore],
  ['projectGenerator.ts', pgSource],
  ['project-generator.tsx', pgPage],
]) {
  assert.doesNotMatch(src, /api\.github\.com|cdnjs\.cloudflare\.com/i, `${label} must be 100% offline-resilient without runtime GitHub API or CDN JSZip calls`);
}

const {
  buildProjectZipEntries,
  createDefaultConfig,
  DEFAULT_JAVA_VERSION,
  DEFAULT_SHAFT_VERSION,
  generateProjectFiles,
  parseConfigFromQuery,
  serializeConfigToQuery,
  STARTER_PRESETS,
  SURFACE_OPTIONS,
  validateArtifactId,
  validateGroupId,
  validatePackageName,
  validateVersion,
} = await import('../shared/project-generator-core.mjs');

assert.equal(DEFAULT_SHAFT_VERSION, releasesJson.engineVersion, 'shared core default SHAFT version must match src/data/releases.json');
assert.equal(DEFAULT_JAVA_VERSION, releasesJson.javaVersion, 'shared core default Java version must match src/data/releases.json');

// 1. Coordinate & package validation
assert.equal(validateGroupId('com.acme.qa'), null);
assert.notEqual(validateGroupId('bad<group>'), null);
assert.equal(validateArtifactId('shaft-web-testng'), null);
assert.notEqual(validateArtifactId('Bad Space'), null);
assert.equal(validatePackageName('com.example.tests'), null);
assert.notEqual(validatePackageName('com.example.class'), null);
assert.notEqual(validatePackageName('com.example._'), null);
assert.notEqual(validatePackageName('com.example.true'), null);
assert.notEqual(validatePackageName('com.example.null'), null);
assert.equal(validateVersion('1.0.0-SNAPSHOT'), null);
assert.notEqual(validateVersion(''), null);

// 2. Default Maven Web TestNG + Wrapper + Properties + GitHub Actions + Dependabot
{
  const cfg = createDefaultConfig();
  const files = generateProjectFiles(cfg);
  assert.ok(files['pom.xml'].includes('<artifactId>shaft-bom</artifactId>'));
  assert.ok(files['pom.xml'].includes('<artifactId>maven-compiler-plugin</artifactId>\n                <version>3.16.0</version>'));
  assert.ok(files['pom.xml'].includes(`<shaft.version>${cfg.shaftVersion}</shaft.version>`));
  assert.ok(files['pom.xml'].includes('<artifactId>shaft-visual</artifactId>'));
  assert.ok(files['mvnw'].includes('exec mvn'));
  assert.ok(files['.mvn/wrapper/maven-wrapper.properties'].includes('3.9.16'));
  assert.ok(files['src/test/resources/testng.xml'].includes('com.example.tests.*'));
  assert.ok(files['src/test/java/com/example/tests/WebSmokeTest.java'].includes('@org.testng.annotations.Test'));
  assert.ok(files['src/main/resources/properties/custom.properties'].includes('targetBrowserName=chrome'));
  assert.ok(files['src/main/resources/properties/custom.properties'].includes('headlessExecution=true'));
  assert.ok(files['src/main/resources/properties/TestNG.properties'].includes('setParallel=NONE'));
  assert.ok(files['.github/workflows/ci.yml'].includes('actions/setup-java@'));
  assert.ok(files['.github/dependabot.yml'].includes('shaft-dependencies'));
  assert.ok(files['.gitignore'].includes('allure-results/'));
  assert.ok(files['README.md'].includes('mvn test'));
}

// 3. Gradle Kotlin DSL + Multi-surface + All 4 CI providers + Docker Grid
{
  const cfg = {
    ...createDefaultConfig(),
    runner: 'junit',
    buildSystem: 'gradle',
    surfaces: SURFACE_OPTIONS.map((s) => s.id),
    ciProviders: ['github', 'gitlab', 'azure', 'jenkins'],
    includeDockerGrid: true,
    modules: ['shaft-mcp', 'shaft-ai', 'shaft-heal', 'shaft-browserstack'],
  };
  const files = generateProjectFiles(cfg);
  assert.ok(files['build.gradle.kts'].includes('useJUnitPlatform()'));
  assert.ok(files['build.gradle.kts'].includes('JavaLanguageVersion.of(25)'));
  assert.ok(files['settings.gradle.kts'].includes('rootProject.name'));
  assert.ok(files['gradlew']);
  assert.ok(files['gradle/wrapper/gradle-wrapper.properties']);
  assert.ok(files['src/test/java/com/example/tests/ApiContractTest.java']);
  assert.ok(files['src/test/java/com/example/tests/AndroidMobileTest.java']);
  assert.ok(files['src/test/java/com/example/tests/IosMobileTest.java']);
  assert.ok(files['src/test/java/com/example/tests/AccessibilityAuditTest.java']);
  assert.ok(files['src/test/java/com/example/tests/PerformanceLighthouseTest.java']);
  assert.ok(files['.gitlab-ci.yml'].includes('./gradlew test'));
  assert.ok(files['azure-pipelines.yml'].includes('./gradlew test'));
  assert.ok(files['Jenkinsfile'].includes('./gradlew test'));
  assert.ok(files['docker-compose.yml'].includes('selenium/hub:4.55.0'));
  assert.ok(files['docker-compose.yml'].includes('selenium/node-chrome:4.55.0'));
  assert.ok(files['.env.example'].includes('OPENAI_API_KEY='));
  assert.ok(files['.env.example'].includes('BROWSERSTACK_ACCESS_KEY='));
  assert.ok(!files['.env.example'].match(/sk-|AIza|ghp_/));
  assert.ok(files['mcp.json'].includes('shaft-mcp'));
}

// 4. Cucumber BDD preset + ZIP round-trip
{
  const cucumberPreset = STARTER_PRESETS.find((p) => p.id === 'cucumber-bdd');
  const cfg = {...createDefaultConfig(), ...cucumberPreset.patch};
  const files = generateProjectFiles(cfg);
  assert.ok(files['src/test/resources/features/Smoke.feature']);
  assert.ok(files['src/test/java/com/example/tests/steps/SmokeSteps.java']);
  assert.ok(files['src/test/java/com/example/tests/CucumberRunnerTest.java'].includes('AbstractTestNGCucumberTests'));
  assert.ok(files['src/test/resources/testng.xml'].includes('com.example.tests.*'));
  assert.ok(files['src/main/resources/properties/cucumber.properties'].includes('cucumber.glue=com.example.tests.steps'));

  const zip = new JSZip();
  for (const [k, v] of Object.entries(files)) zip.file(`${cfg.artifactId}/${k}`, v);
  const buf = await zip.generateAsync({type: 'nodebuffer'});
  const loaded = await JSZip.loadAsync(buf);
  assert.ok(loaded.file(`${cfg.artifactId}/pom.xml`));
}

// 5. XML/YAML/Kotlin/Java/Gherkin/Properties escaping safety + UNIX ZIP permissions + SHAFT API checks
{
  const cfg = {
    ...createDefaultConfig(),
    artifactId: 'my: app',
    groupId: 'com.acme',
    basePackage: 'com.acme.tests',
    surfaces: ['web', 'accessibility', 'mobile-android', 'mobile-ios'],
    properties: {
      ...createDefaultConfig().properties,
      baseUrl: 'https://example.com/?a=1&b="2"&c=$price\\path',
    },
  };
  const files = generateProjectFiles(cfg);
  const javaTest = files['src/test/java/com/acme/tests/WebSmokeTest.java'];
  assert.ok(!javaTest.includes('?a=1&b="2"'));
  assert.ok(javaTest.includes('?a=1&b=\\"2\\"&c=$price\\\\path'), 'Java URL literal must escape quotes and backslashes without escaping $');
  assert.ok(!javaTest.includes('\\$price'), 'Java string literal must not emit invalid \\$ escape');
  assert.ok(
    files['src/test/java/com/acme/tests/AccessibilityAuditTest.java'].includes('.assertNoCriticalViolations('),
    'AccessibilityAuditTest must use documented SHAFT AccessibilityActions API',
  );
  assert.ok(
    files['src/test/java/com/acme/tests/AndroidMobileTest.java'].includes('SHAFT.Properties.platform.set().targetPlatform("ANDROID")'),
    'AndroidMobileTest must use documented SHAFT.Properties.platform.set().targetPlatform',
  );
  assert.ok(
    files['src/test/java/com/acme/tests/IosMobileTest.java'].includes('SHAFT.Properties.platform.set().targetPlatform("IOS")'),
    'IosMobileTest must use documented SHAFT.Properties.platform.set().targetPlatform',
  );
  assert.ok(
    files['src/main/resources/properties/custom.properties'].includes('baseURL=https://example.com/?a=1&b="2"&c=$price\\\\path'),
    'custom.properties must escape backslashes for java.util.Properties',
  );
  assert.ok(
    files['.github/workflows/ci.yml'].includes('name: "my: app CI"'),
    'GitHub Actions workflow name must remain safely YAML-quoted',
  );

  const bddFiles = generateProjectFiles({...cfg, runner: 'cucumber'});
  const feature = bddFiles['src/test/resources/features/Smoke.feature'];
  assert.ok(feature.includes('https://example.com/?a=1&b=\\"2\\"&c=$price\\\\path'), 'Gherkin step string must escape quotes and backslashes');

  const execZip = new JSZip();
  for (const [k, v] of Object.entries(generateProjectFiles({...createDefaultConfig(), buildSystem: 'gradle'}))) {
    const isExec = k === 'mvnw' || k === 'gradlew' || k.endsWith('.sh');
    execZip.file(`demo/${k}`, v, isExec ? {unixPermissions: '100755'} : undefined);
  }
  const execBuf = await execZip.generateAsync({type: 'nodebuffer', platform: 'UNIX'});
  const loadedExec = await JSZip.loadAsync(execBuf);
  const gradlewEntry = loadedExec.file('demo/gradlew');
  assert.ok(gradlewEntry);
  assert.equal(gradlewEntry.unixPermissions & 0o777, 0o755, 'gradlew must preserve executable UNIX permissions inside ZIP');
}

// 6. URL query-string round-trip (including all editable Studio settings & cleared arrays)
{
  const cfg = {
    ...createDefaultConfig(),
    runner: 'junit',
    buildSystem: 'gradle',
    includeWrapper: false,
    exampleLevel: 'minimal',
    surfaces: ['web', 'api'],
    modules: ['shaft-heal', 'shaft-mcp'],
    ciProviders: ['github', 'gitlab'],
    includeDockerGrid: true,
    includeDependabot: false,
    properties: {
      ...createDefaultConfig().properties,
      targetBrowser: 'firefox',
      headless: false,
      executionAddress: 'dockerized',
      baseUrl: 'https://staging.example.org/app',
      parallelMode: 'METHODS',
      threadCount: 4,
      retryCount: 2,
      allureReport: false,
      shaftDashboard: false,
    },
  };
  const qs = serializeConfigToQuery(cfg);
  const parsed = parseConfigFromQuery(qs);
  assert.equal(parsed.runner, 'junit');
  assert.equal(parsed.buildSystem, 'gradle');
  assert.equal(parsed.includeWrapper, false);
  assert.equal(parsed.exampleLevel, 'minimal');
  assert.deepEqual(parsed.surfaces, ['web', 'api']);
  assert.ok(parsed.modules.includes('shaft-mcp'));
  assert.deepEqual(parsed.ciProviders, ['github', 'gitlab']);
  assert.equal(parsed.includeDockerGrid, true);
  assert.equal(parsed.includeDependabot, false);
  assert.equal(parsed.properties.targetBrowser, 'firefox');
  assert.equal(parsed.properties.headless, false);
  assert.equal(parsed.properties.executionAddress, 'dockerized');
  assert.equal(parseConfigFromQuery('?exec=dockerGrid').properties.executionAddress, 'dockerized');
  const dockerizedFiles = generateProjectFiles(parsed);
  assert.ok(dockerizedFiles['src/main/resources/properties/custom.properties'].includes('executionAddress=dockerized'));
  assert.deepEqual(parseConfigFromQuery('?surfaces=').surfaces, ['web']);
  assert.deepEqual(parseConfigFromQuery('?surfaces=invalid').surfaces, ['web']);
  assert.equal(parsed.properties.baseUrl, 'https://staging.example.org/app');
  assert.equal(parsed.properties.parallelMode, 'METHODS');
  assert.equal(parsed.properties.threadCount, 4);
  assert.equal(parsed.properties.retryCount, 2);
  assert.equal(parsed.properties.allureReport, false);
  assert.equal(parsed.properties.shaftDashboard, false);

  assert.equal(parseConfigFromQuery('?grid=0', {...cfg, includeDockerGrid: true}).includeDockerGrid, false);
  const zipEntries = buildProjectZipEntries({...cfg, artifactId: 'zip-check'}, {
    ...generateProjectFiles({...cfg, artifactId: 'zip-check'}),
    'scripts/run.sh': '#!/bin/sh\necho ok\n',
  });
  assert.equal(zipEntries.find((e) => e.fullPath === 'zip-check/scripts/run.sh')?.unixPermissions, '100755');
  assert.equal(zipEntries.find((e) => e.fullPath === 'zip-check/pom.xml')?.unixPermissions, undefined);

  const emptyCleared = parseConfigFromQuery(serializeConfigToQuery({
    ...cfg,
    modules: [],
    ciProviders: [],
  }));
  assert.deepEqual(emptyCleared.modules, []);
  assert.deepEqual(emptyCleared.ciProviders, []);
}

// 7. JUnit 6 (Maven & Gradle, Java 25 & 21) + junit-platform.properties + Cucumber Gradle
{
  const fullStackPreset = STARTER_PRESETS.find((p) => p.id === 'full-stack-gradle');
  assert.ok(fullStackPreset.description.includes('JUnit 6'), 'full-stack-gradle preset must reference JUnit 6');
  assert.doesNotMatch(fullStackPreset.description, /JUnit 5|5\.10\.2/i);
  assert.equal(parseConfigFromQuery('?runner=junit&build=gradle').runner, 'junit');

  for (const buildSystem of ['maven', 'gradle']) {
    for (const javaVersion of ['25', '21']) {
      const cfg = {
        ...createDefaultConfig(),
        runner: 'junit',
        buildSystem,
        javaVersion,
        surfaces: ['web', 'api'],
      };
      const files = generateProjectFiles(cfg);
      const propsPath = 'src/test/resources/junit-platform.properties';
      assert.ok(files[propsPath], `${buildSystem} JUnit 6 (Java ${javaVersion}) must emit ${propsPath}`);
      assert.ok(
        files[propsPath].includes('junit.jupiter.extensions.autodetection.enabled=true'),
        `${propsPath} must enable Jupiter extension autodetection`,
      );
      assert.equal(files['src/test/resources/testng.xml'], undefined);
      assert.ok(files['src/test/java/com/example/tests/WebSmokeTest.java'].includes('@org.junit.jupiter.api.Test'));
      assert.ok(files['README.md'].includes('JUnit 6'));

      if (buildSystem === 'maven') {
        assert.ok(files['pom.xml'].includes('<artifactId>shaft-bom</artifactId>'));
        assert.ok(files['pom.xml'].includes(`<maven.compiler.release>${javaVersion}</maven.compiler.release>`));
        assert.ok(files['pom.xml'].includes('<include>**/*Test.java</include>'));
      } else {
        assert.ok(files['build.gradle.kts'].includes('io.github.shafthq:shaft-bom:'));
        assert.ok(files['build.gradle.kts'].includes(`JavaLanguageVersion.of(${javaVersion})`));
        assert.ok(files['build.gradle.kts'].includes('useJUnitPlatform()'));
      }

      for (const [relPath, content] of Object.entries(files)) {
        assert.doesNotMatch(
          content,
          /JUnit 5|5\.10\.2/i,
          `${buildSystem} JUnit 6 (Java ${javaVersion}) file ${relPath} must not contain stale JUnit 5 or 5.10.2 text`,
        );
      }
    }
  }

  assert.equal(
    generateProjectFiles({...createDefaultConfig(), runner: 'testng'})['src/test/resources/junit-platform.properties'],
    undefined,
  );
  assert.equal(
    generateProjectFiles({...createDefaultConfig(), runner: 'cucumber'})['src/test/resources/junit-platform.properties'],
    undefined,
  );

  const cucumberGradleCfg = {
    ...createDefaultConfig(),
    runner: 'cucumber',
    buildSystem: 'gradle',
    javaVersion: '25',
    surfaces: ['web'],
  };
  const cucumberGradleFiles = generateProjectFiles(cucumberGradleCfg);
  assert.ok(cucumberGradleFiles['build.gradle.kts'].includes('useTestNG'));
  assert.ok(cucumberGradleFiles['build.gradle.kts'].includes('suites("src/test/resources/testng.xml")'));
  assert.ok(cucumberGradleFiles['build.gradle.kts'].includes('JavaLanguageVersion.of(25)'));
  assert.ok(cucumberGradleFiles['src/test/resources/testng.xml'].includes('com.example.tests.*'));
  assert.ok(cucumberGradleFiles['src/test/resources/features/Smoke.feature']);
  assert.ok(cucumberGradleFiles['src/test/java/com/example/tests/steps/SmokeSteps.java']);
  assert.ok(cucumberGradleFiles['src/test/java/com/example/tests/CucumberRunnerTest.java'].includes('AbstractTestNGCucumberTests'));
  assert.ok(cucumberGradleFiles['src/main/resources/properties/cucumber.properties'].includes('cucumber.glue=com.example.tests.steps'));
  assert.equal(cucumberGradleFiles['src/test/resources/junit-platform.properties'], undefined);
  assert.ok(cucumberGradleFiles['README.md'].includes('./gradlew test'));
}

console.log('Project generator unit tests passed.');
