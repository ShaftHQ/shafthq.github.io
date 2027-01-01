// Resolves the landing page's build-time project signals (#1128, #1130 review, LP-02).
// Sources: Maven Central metadata (SHAFT release version), AutomatestHQ/shaft pom.xml
// (bundled Selenium, Playwright, and Appium versions), public GitHub REST API
// (stargazers_count + latest release tags across AutomatestHQ/shaft, chaos-engine,
// and chaos-terminal), and docs-chaos/reference/skills-catalog.mdx (core skill count).
// Every value is validated here; a failed request or bad reply keeps the committed
// value so the build never breaks and the page never shows an invented number.
//
// The committed src/data/project-signals.json is only rewritten in CI (CI=true)
// and only when a valid value changed, so a local `yarn build` never dirties git.
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

export const VERSION_PATTERN = /^\d+\.\d+\.\d{8}$/;
export const CHAOS_VERSION_PATTERN = /^\d+\.\d{8}(?:\.\d+)?$/;
export const SEMVER_PATTERN = /^\d+\.\d+\.\d+$/;
const MAVEN_METADATA = 'https://repo1.maven.org/maven2/io/github/shafthq/shaft-engine/maven-metadata.xml';
const GITHUB_REPO = 'https://api.github.com/repos/AutomatestHQ/shaft';
const CHAOS_RELEASE_URL = 'https://api.github.com/repos/AutomatestHQ/chaos-engine/releases/latest';
const TERMINAL_RELEASE_URL = 'https://api.github.com/repos/AutomatestHQ/chaos-terminal/releases/latest';
const SHAFT_POM_URL = 'https://raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml';
const TIMEOUT_MS = 8000;

export const validVersion = (value) => typeof value === 'string' && VERSION_PATTERN.test(value);
export const validChaosVersion = (value) => typeof value === 'string' && CHAOS_VERSION_PATTERN.test(value);
export const validSemver = (value) => typeof value === 'string' && SEMVER_PATTERN.test(value);
export const validStars = (value) => Number.isSafeInteger(value) && value > 0;
export const validCount = (value) => Number.isSafeInteger(value) && value > 0;
export const validJava = (value) => typeof value === 'string' && /^\d+$/.test(value);

const valid = (signals) => {
  if (!validVersion(signals.engineVersion) || !validJava(signals.javaVersion) || !validStars(signals.stars)) {
    return false;
  }
  if ('chaosVersion' in signals) {
    return (
      validChaosVersion(signals.chaosVersion) &&
      validCount(signals.chaosSkills) &&
      validCount(signals.chaosHosts) &&
      validSemver(signals.terminalVersion) &&
      validSemver(signals.seleniumVersion) &&
      validSemver(signals.playwrightVersion) &&
      validSemver(signals.appiumVersion) &&
      (!('allureCliVersion' in signals) || validSemver(signals.allureCliVersion))
    );
  }
  return true;
};

async function get(fetchImpl, url, headers = {}) {
  const response = await fetchImpl(url, {
    headers: {'User-Agent': 'shafthq.github.io-build', ...headers},
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) {
    const error = new Error(`${url} returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return response.text();
}

async function getGithubJson(fetchImpl, url, token) {
  const accept = {Accept: 'application/vnd.github+json'};
  let body;
  try {
    body = await get(fetchImpl, url, token ? {...accept, Authorization: `Bearer ${token}`} : accept);
  } catch (error) {
    if (!(token && (error.status === 401 || error.status === 403))) throw error;
    body = await get(fetchImpl, url, accept); // A rejected token: retry anonymously once.
  }
  return JSON.parse(body);
}

export function compareCalverVersions(left, right) {
  const [lMajor, lQuarter, lDate] = String(left).split('.').map(Number);
  const [rMajor, rQuarter, rDate] = String(right).split('.').map(Number);
  if (lMajor !== rMajor) return lMajor - rMajor;
  if (lDate !== rDate) return lDate - rDate;
  return lQuarter - rQuarter;
}

export function pickLatestCalverVersion(xml) {
  const text = String(xml ?? '');
  const candidates = new Set();
  for (const match of text.matchAll(/<version>([^<]*)<\/version>/g)) {
    const candidate = match[1]?.trim();
    if (validVersion(candidate)) candidates.add(candidate);
  }
  const release = text.match(/<release>([^<]*)<\/release>/)?.[1]?.trim();
  if (validVersion(release)) candidates.add(release);
  if (candidates.size === 0) return null;
  return [...candidates].sort(compareCalverVersions).at(-1);
}

async function fetchVersion(fetchImpl) {
  const xml = await get(fetchImpl, MAVEN_METADATA);
  const version = pickLatestCalverVersion(xml);
  if (!validVersion(version)) {
    const rawRelease = xml.match(/<release>([^<]*)<\/release>/)?.[1] ?? '';
    throw new Error(`rejected release "${rawRelease}"`);
  }
  return version;
}

async function fetchStars(fetchImpl, token) {
  const stars = (await getGithubJson(fetchImpl, GITHUB_REPO, token)).stargazers_count;
  if (!validStars(stars)) throw new Error(`rejected stargazers_count ${String(stars)}`);
  return stars;
}

async function fetchChaosRelease(fetchImpl, token) {
  const raw = String((await getGithubJson(fetchImpl, CHAOS_RELEASE_URL, token)).tag_name ?? '').replace(/^v/i, '');
  if (!validChaosVersion(raw)) throw new Error(`rejected chaos tag "${raw}"`);
  return raw;
}

async function fetchTerminalRelease(fetchImpl, token) {
  const raw = String((await getGithubJson(fetchImpl, TERMINAL_RELEASE_URL, token)).tag_name ?? '').replace(/^v/i, '');
  if (!validSemver(raw)) throw new Error(`rejected terminal tag "${raw}"`);
  return raw;
}

async function fetchDriverVersions(fetchImpl) {
  const pom = (await get(fetchImpl, SHAFT_POM_URL)).replace(/<!--[\s\S]*?-->/g, '');
  const pick = (tag) => pom.match(new RegExp(`<${tag}>([^<]+)</${tag}>`))?.[1]?.trim();
  const seleniumVersion = pick('selenium\\.version');
  const playwrightVersion = pick('playwright\\.version');
  const appiumVersion = pick('appium\\.version');
  const allureCliVersion = pick('allure\\.cli\\.version');
  if (!validSemver(seleniumVersion) || !validSemver(playwrightVersion) || !validSemver(appiumVersion)) {
    throw new Error('rejected pom driver versions');
  }
  return {
    seleniumVersion,
    playwrightVersion,
    appiumVersion,
    ...(validSemver(allureCliVersion) ? {allureCliVersion} : {}),
  };
}

export async function resolveSignals({
  fetchImpl = fetch,
  current,
  javaVersion,
  chaosSkills,
  chaosHosts,
  token,
  log = console.warn,
}) {
  const hasEcosystem = Boolean(current && 'chaosVersion' in current);
  const tasks = [fetchVersion(fetchImpl), fetchStars(fetchImpl, token)];
  if (hasEcosystem) {
    tasks.push(
      fetchChaosRelease(fetchImpl, token),
      fetchTerminalRelease(fetchImpl, token),
      fetchDriverVersions(fetchImpl),
    );
  }

  const [version, stars, chaosRel, terminalRel, drivers] = await Promise.allSettled(tasks);
  const liveEngineVersion = version.status === 'fulfilled' ? version.value : null;
  const signals = {
    engineVersion: liveEngineVersion ?? current.engineVersion,
    javaVersion: validJava(javaVersion) ? javaVersion : current.javaVersion,
    stars: stars.status === 'fulfilled' ? stars.value : current.stars,
  };
  if (version.status === 'rejected') log(`project-signals: kept engineVersion ${current.engineVersion} (${version.reason.message})`);
  if (stars.status === 'rejected') log(`project-signals: kept stars ${current.stars} (${stars.reason.message})`);
  if (!validJava(javaVersion)) log(`project-signals: kept javaVersion ${current.javaVersion} (releases.json has "${javaVersion ?? ''}")`);

  if (hasEcosystem) {
    signals.chaosVersion = chaosRel.status === 'fulfilled' ? chaosRel.value : current.chaosVersion;
    signals.chaosSkills = validCount(chaosSkills) ? chaosSkills : current.chaosSkills;
    signals.chaosHosts = validCount(chaosHosts) ? chaosHosts : current.chaosHosts;
    signals.terminalVersion = terminalRel.status === 'fulfilled' ? terminalRel.value : current.terminalVersion;
    signals.seleniumVersion = drivers.status === 'fulfilled' ? drivers.value.seleniumVersion : current.seleniumVersion;
    signals.playwrightVersion = drivers.status === 'fulfilled' ? drivers.value.playwrightVersion : current.playwrightVersion;
    signals.appiumVersion = drivers.status === 'fulfilled' ? drivers.value.appiumVersion : current.appiumVersion;
    if ('allureCliVersion' in current || (drivers.status === 'fulfilled' && drivers.value.allureCliVersion)) {
      signals.allureCliVersion =
        drivers.status === 'fulfilled' && drivers.value.allureCliVersion
          ? drivers.value.allureCliVersion
          : current.allureCliVersion;
    }
    if (chaosRel.status === 'rejected') log(`project-signals: kept chaosVersion ${current.chaosVersion} (${chaosRel.reason.message})`);
    if (terminalRel.status === 'rejected') log(`project-signals: kept terminalVersion ${current.terminalVersion} (${terminalRel.reason.message})`);
    if (drivers.status === 'rejected') log(`project-signals: kept driver versions (${drivers.reason.message})`);
  }

  return {signals, liveEngineVersion};
}

export function shouldWrite({env, current, next}) {
  return env.CI === 'true' && valid(next) && JSON.stringify(next) !== JSON.stringify(current);
}

export async function assertFreshInCi({fetchImpl = fetch, signals, liveVersion, env = process.env, log = console.warn}) {
  if (env.CI !== 'true' || env.ASSERT_SIGNALS_FRESH === '0') return {ok: true, skipped: true};
  try {
    const live = validVersion(liveVersion) ? liveVersion : await fetchVersion(fetchImpl);
    if (live !== signals.engineVersion) {
      const error = new Error(`project-signals stale: committed/resolved ${signals.engineVersion} != Maven release ${live}`);
      error.code = 'STALE_SIGNALS';
      throw error;
    }
    return {ok: true, live};
  } catch (error) {
    if (error.code === 'STALE_SIGNALS') throw error;
    log(`project-signals freshness assert: could not confirm live release (${error.message})`);
    return {ok: false, skipped: true, reason: error.message};
  }
}

async function readLocalChaosSkillsCount(fallback) {
  try {
    const catalog = await readFile(
      fileURLToPath(new URL('../docs-chaos/reference/skills-catalog.mdx', import.meta.url)),
      'utf8',
    );
    const matched = Number(catalog.match(/^title: Core skills catalog \((\d+) skills\)$/m)?.[1]);
    return validCount(matched) ? matched : fallback;
  } catch {
    return fallback;
  }
}

async function main() {
  const target = fileURLToPath(new URL('../src/data/project-signals.json', import.meta.url));
  const releases = JSON.parse(await readFile(fileURLToPath(new URL('../src/data/releases.json', import.meta.url)), 'utf8'));
  const current = JSON.parse(await readFile(target, 'utf8'));
  const chaosSkills = await readLocalChaosSkillsCount(current.chaosSkills);
  const {signals, liveEngineVersion} = await resolveSignals({
    current,
    javaVersion: releases.javaVersion,
    chaosSkills,
    chaosHosts: current.chaosHosts,
    token: process.env.GITHUB_TOKEN,
  });
  if (shouldWrite({env: process.env, current, next: signals})) await writeFile(target, `${JSON.stringify(signals, null, 2)}\n`);
  else if (JSON.stringify(signals) !== JSON.stringify(current)) console.log('project-signals: newer values found; the committed file is only rewritten in CI.');
  await assertFreshInCi({signals, liveVersion: liveEngineVersion});
  console.log(`project-signals: SHAFT ${signals.engineVersion}, ChaosEngine ${signals.chaosVersion ?? 'n/a'}, Java ${signals.javaVersion}, ${signals.stars} stars`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
