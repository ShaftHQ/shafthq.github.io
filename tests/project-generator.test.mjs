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
assert.equal(validateVersion('1.0.0-SNAPSHOT'), null);
assert.notEqual(validateVersion(''), null);

// 2. Default Maven Web TestNG + Wrapper + Properties + GitHub Actions + Dependabot
{
  const cfg = createDefaultConfig();
  const files = generateProjectFiles(cfg);
  assert.ok(files['pom.xml'].includes('<artifactId>shaft-bom</artifactId>'));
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
  assert.ok(files['docker-compose.yml'].includes('selenium/hub'));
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

// 5. XML/YAML/Kotlin/Java/Gherkin escaping safety
{
  const cfg = {
    ...createDefaultConfig(),
    artifactId: 'my-app',
    groupId: 'com.acme',
    basePackage: 'com.acme.tests',
    properties: {
      ...createDefaultConfig().properties,
      baseUrl: 'https://example.com/?a=1&b="2"&c=$price',
    },
  };
  const files = generateProjectFiles(cfg);
  const javaTest = files['src/test/java/com/acme/tests/WebSmokeTest.java'];
  assert.ok(!javaTest.includes('?a=1&b="2"'));
  assert.ok(javaTest.includes('?a=1&b=\\"2\\"&c=$price'), 'Java URL literal must escape quotes without escaping $');
  assert.ok(!javaTest.includes('\\$price'), 'Java string literal must not emit invalid \\$ escape');

  const bddFiles = generateProjectFiles({...cfg, runner: 'cucumber'});
  const feature = bddFiles['src/test/resources/features/Smoke.feature'];
  assert.ok(feature.includes('https://example.com/?a=1&b=\\"2\\"&c=$price'), 'Gherkin step string must escape quotes');
}

// 6. URL query-string round-trip (including cleared modules/ciProviders)
{
  const cfg = {
    ...createDefaultConfig(),
    runner: 'junit',
    buildSystem: 'gradle',
    surfaces: ['web', 'api'],
    modules: ['shaft-heal', 'shaft-mcp'],
    ciProviders: ['github', 'gitlab'],
    includeDockerGrid: true,
    includeDependabot: false,
  };
  const qs = serializeConfigToQuery(cfg);
  const parsed = parseConfigFromQuery(qs);
  assert.equal(parsed.runner, 'junit');
  assert.equal(parsed.buildSystem, 'gradle');
  assert.deepEqual(parsed.surfaces, ['web', 'api']);
  assert.ok(parsed.modules.includes('shaft-mcp'));
  assert.deepEqual(parsed.ciProviders, ['github', 'gitlab']);
  assert.equal(parsed.includeDockerGrid, true);
  assert.equal(parsed.includeDependabot, false);

  const emptyCleared = parseConfigFromQuery(serializeConfigToQuery({
    ...cfg,
    modules: [],
    ciProviders: [],
  }));
  assert.deepEqual(emptyCleared.modules, []);
  assert.deepEqual(emptyCleared.ciProviders, []);
}

console.log('Project generator unit tests passed.');
