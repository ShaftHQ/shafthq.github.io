// #1130 review + LP-02: build-time project signals are validated inside the
// fetch script across SHAFT, ChaosEngine, ChaosTerminal, and POM drivers.
import assert from 'node:assert/strict';
import {
  resolveSignals,
  shouldWrite,
  VERSION_PATTERN,
  CHAOS_VERSION_PATTERN,
  SEMVER_PATTERN,
  assertFreshInCi,
  pickLatestCalverVersion,
} from '../scripts/fetch-project-signals.mjs';

const current = {engineVersion: '10.4.20261013', javaVersion: '25', stars: 414};
const metadata = (release) => `<metadata><versioning><release>${release}</release></versioning></metadata>`;
const reply = (status, body) => ({ok: status >= 200 && status < 300, status, text: async () => (typeof body === 'string' ? body : JSON.stringify(body))});

function mockFetch({maven, github, githubAnonymous}) {
  const calls = [];
  const impl = async (url, init = {}) => {
    calls.push({url, headers: init.headers ?? {}});
    if (url.includes('repo1.maven.org')) return typeof maven === 'function' ? maven() : maven;
    if (url.includes('api.github.com')) {
      const authed = Boolean(init.headers?.Authorization);
      const value = authed || githubAnonymous === undefined ? github : githubAnonymous;
      return typeof value === 'function' ? value() : value;
    }
    throw new Error(`unexpected ${url}`);
  };
  return {impl, calls};
}

async function run(options, extra = {}) {
  const {impl, calls} = mockFetch(options);
  const result = await resolveSignals({fetchImpl: impl, current, javaVersion: '25', token: extra.token, log: () => {}, ...extra});
  return {...result, calls};
}

// Good replies are applied.
{
  const {signals} = await run({maven: reply(200, metadata('10.4.20261101')), github: reply(200, {stargazers_count: 420})});
  assert.deepEqual(signals, {engineVersion: '10.4.20261101', javaVersion: '25', stars: 420});
}

// Q4 -> Q1 CalVer rollover (#1578): Maven Central's <release> stays on 10.4.20261227 because
// semver sorts 10.1.* before 10.4.*, so pickLatestCalverVersion must select 10.1.20270101 from <versions>.
{
  const rolloverXml = [
    '<metadata><versioning>',
    '  <latest>10.4.20261227</latest>',
    '  <release>10.4.20261227</release>',
    '  <versions>',
    '    <version>10.1.20270101</version>',
    '    <version>10.4.20261217</version>',
    '    <version>10.4.20261227</version>',
    '    <version>10.5.0-SNAPSHOT</version>',
    '  </versions>',
    '</versioning></metadata>',
  ].join('\n');
  assert.equal(pickLatestCalverVersion(rolloverXml), '10.1.20270101');
  const {signals} = await run({maven: reply(200, rolloverXml), github: reply(200, {stargazers_count: 428})});
  assert.equal(signals.engineVersion, '10.1.20270101');
}

// Bad versions keep the committed value.
for (const bad of ['10.4.0-SNAPSHOT', '10.4', '10.4.2026101', 'latest', '10.4.20261013-rc1', '']) {
  const {signals} = await run({maven: reply(200, metadata(bad)), github: reply(200, {stargazers_count: 420})});
  assert.equal(signals.engineVersion, current.engineVersion, `version "${bad}" must be rejected`);
  assert.equal(VERSION_PATTERN.test(bad), false);
}
{
  const {signals} = await run({maven: reply(200, '<html>maintenance</html>'), github: reply(200, {stargazers_count: 420})});
  assert.equal(signals.engineVersion, current.engineVersion, 'a reply without <release> must be rejected');
}

// Bad star totals keep the committed value.
for (const bad of [0, -3, 3.5, '414', null, undefined, Number.NaN, 1e309]) {
  const {signals} = await run({maven: reply(200, metadata('10.4.20261101')), github: reply(200, {stargazers_count: bad})});
  assert.equal(signals.stars, current.stars, `stars ${String(bad)} must be rejected`);
}
{
  const {signals} = await run({maven: reply(200, metadata('10.4.20261101')), github: reply(200, 'not json')});
  assert.equal(signals.stars, current.stars, 'a non-JSON GitHub reply must be rejected');
}

// Failures and timeouts keep both committed values.
{
  const {signals} = await run({maven: () => { throw new Error('offline'); }, github: reply(503, 'busy')});
  assert.deepEqual(signals, current);
}

// A rejected token (401) is retried once without the auth header.
{
  const {signals, calls} = await run({maven: reply(200, metadata('10.4.20261101')), github: reply(401, {message: 'Bad credentials'}), githubAnonymous: reply(200, {stargazers_count: 431})}, {token: 'ghs_test'});
  const githubCalls = calls.filter((call) => call.url.includes('api.github.com'));
  assert.equal(githubCalls.length, 2);
  assert.equal(githubCalls[0].headers.Authorization, 'Bearer ghs_test');
  assert.equal(githubCalls[1].headers.Authorization, undefined);
  assert.equal(signals.stars, 431);
}
{
  const {calls} = await run({maven: reply(200, metadata('10.4.20261101')), github: reply(200, {stargazers_count: 431})});
  assert.equal(calls.find((call) => call.url.includes('api.github.com')).headers.Authorization, undefined, 'no token, no auth header');
}

// Both requests start together (Promise.allSettled), not one after the other.
{
  let releaseMaven;
  const started = [];
  const impl = (url) => {
    started.push(url.includes('maven') ? 'maven' : 'github');
    if (url.includes('maven')) return new Promise((resolve) => { releaseMaven = () => resolve(reply(200, metadata('10.4.20261101'))); });
    return Promise.resolve(reply(200, {stargazers_count: 420}));
  };
  const pending = resolveSignals({fetchImpl: impl, current, javaVersion: '25', log: () => {}});
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(started.sort(), ['github', 'maven'], 'GitHub must not wait for Maven Central');
  releaseMaven();
  await pending;
}

// A missing or malformed Java baseline keeps the committed one (no "Java undefined").
for (const javaVersion of [undefined, '', 'twenty-five', null]) {
  const {impl} = mockFetch({maven: reply(200, metadata('10.4.20261101')), github: reply(200, {stargazers_count: 420})});
  const {signals} = await resolveSignals({fetchImpl: impl, current, javaVersion, log: () => {}});
  assert.equal(signals.javaVersion, '25', `javaVersion ${String(javaVersion)} must fall back`);
}

// Multi-repo ecosystem signals resolve and validate ChaosEngine, ChaosTerminal, and POM driver versions (LP-02).
{
  const ecoCurrent = {
    engineVersion: '10.4.20261201',
    javaVersion: '25',
    stars: 425,
    chaosVersion: '1.20261209',
    chaosSkills: 29,
    chaosHosts: 10,
    terminalVersion: '4.2.2',
    seleniumVersion: '4.54.0',
    playwrightVersion: '1.65.0',
    appiumVersion: '11.0.0',
  };
  const ecoImpl = async (url) => {
    if (url.includes('repo1.maven.org')) return reply(200, metadata('10.4.20261213'));
    if (url.endsWith('/repos/AutomatestHQ/shaft')) return reply(200, {stargazers_count: 428});
    if (url.includes('/chaos-engine/releases/latest')) return reply(200, {tag_name: '1.20261217.0'});
    if (url.includes('/chaos-terminal/releases/latest')) return reply(200, {tag_name: 'v4.2.3'});
    if (url.includes('/AutomatestHQ/shaft/main/pom.xml')) {
      return reply(
        200,
        [
          '<!-- <selenium.version>1.0.0</selenium.version> -->',
          '<!-- <playwright.version>1.0.0</playwright.version> -->',
          '<!-- <appium.version>1.0.0</appium.version> -->',
          '<project>',
          '  <properties>',
          '    <selenium.version>4.55.0</selenium.version>',
          '    <playwright.version>1.65.2</playwright.version>',
          '    <appium.version>11.1.0</appium.version>',
          '  </properties>',
          '</project>',
        ].join('\n'),
      );
    }
    throw new Error(`unexpected ${url}`);
  };
  const {signals} = await resolveSignals({
    fetchImpl: ecoImpl,
    current: ecoCurrent,
    javaVersion: '25',
    chaosSkills: 29,
    chaosHosts: 10,
    log: () => {},
  });
  assert.deepEqual(signals, {
    engineVersion: '10.4.20261213',
    javaVersion: '25',
    stars: 428,
    chaosVersion: '1.20261217.0',
    chaosSkills: 29,
    chaosHosts: 10,
    terminalVersion: '4.2.3',
    seleniumVersion: '4.55.0',
    playwrightVersion: '1.65.2',
    appiumVersion: '11.1.0',
  });
  assert.equal(CHAOS_VERSION_PATTERN.test('1.20261217.0'), true);
  assert.equal(SEMVER_PATTERN.test('4.55.0'), true);

  // Malformed upstream tags or POM properties fall back safely to committed values.
  const badEcoImpl = async (url) => {
    if (url.includes('repo1.maven.org')) return reply(200, metadata('10.4.20261213'));
    if (url.endsWith('/repos/AutomatestHQ/shaft')) return reply(200, {stargazers_count: 428});
    if (url.includes('/chaos-engine/releases/latest')) return reply(200, {tag_name: 'nightly-beta'});
    if (url.includes('/chaos-terminal/releases/latest')) return reply(503, 'unavailable');
    if (url.includes('/AutomatestHQ/shaft/main/pom.xml')) return reply(200, '<project></project>');
    throw new Error(`unexpected ${url}`);
  };
  const fallback = await resolveSignals({
    fetchImpl: badEcoImpl,
    current: ecoCurrent,
    javaVersion: '25',
    chaosSkills: 0,
    log: () => {},
  });
  assert.equal(fallback.signals.chaosVersion, '1.20261209');
  assert.equal(fallback.signals.chaosSkills, 29);
  assert.equal(fallback.signals.terminalVersion, '4.2.2');
  assert.equal(fallback.signals.seleniumVersion, '4.54.0');
}

// A local build never dirties the tracked file; CI writes only valid, changed values.
const next = {...current, stars: 420};
assert.equal(shouldWrite({env: {}, current, next}), false, 'local build must not write');
assert.equal(shouldWrite({env: {CI: 'true'}, current, next: {...current}}), false, 'unchanged values are not written');
assert.equal(shouldWrite({env: {CI: 'true'}, current, next}), true);
assert.equal(shouldWrite({env: {CI: 'true'}, current, next: {...next, stars: 0}}), false, 'invalid values are never written');

// CI freshness assert fails when Maven release differs from resolved signals.
{
  const {impl} = mockFetch({maven: reply(200, metadata('10.4.20261201')), github: reply(200, {stargazers_count: 420})});
  let threw = false;
  try {
    await assertFreshInCi({fetchImpl: impl, signals: current, env: {CI: 'true'}});
  } catch (error) {
    threw = /stale/.test(error.message);
  }
  assert.equal(threw, true);
}
{
  const {impl} = mockFetch({maven: reply(200, metadata(current.engineVersion)), github: reply(200, {stargazers_count: 420})});
  const result = await assertFreshInCi({fetchImpl: impl, signals: current, env: {CI: 'true'}});
  assert.equal(result.ok, true);
}
{
  const result = await assertFreshInCi({signals: current, env: {CI: 'false'}});
  assert.equal(result.skipped, true);
}

console.log('project-signals tests passed');
