#!/usr/bin/env node
/**
 * Reproducible SHAFT release metadata sync (#1278).
 * Updates src/data/releases.json and src/data/project-signals.json from Maven Central
 * and AutomatestHQ/shaft without rewriting unchanged files (idempotent --dry-run / --check).
 */
import {readFile, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {resolveSignals, validJava} from './fetch-project-signals.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RELEASES_PATH = path.join(ROOT, 'src', 'data', 'releases.json');
const SIGNALS_PATH = path.join(ROOT, 'src', 'data', 'project-signals.json');
const GENERATOR_CORE_PATH = path.join(ROOT, 'shared', 'project-generator-core.mjs');
const CHAOS_CORE_PATH = path.join(ROOT, 'shared', 'chaos-core.mjs');
const SHAFT_POM_URL = 'https://raw.githubusercontent.com/AutomatestHQ/shaft/main/pom.xml';

function stripXmlComments(xml) {
  return String(xml || '').replace(/<!--[\s\S]*?-->/g, '');
}

function extractJavaVersionFromPom(pom, fallback) {
  const cleanPom = stripXmlComments(pom);
  const patterns = [
    /<jdk\.version>([^<]+)<\/jdk\.version>/g,
    /<java\.version>([^<]+)<\/java\.version>/g,
    /<maven\.compiler\.release>([^<]+)<\/maven\.compiler\.release>/g,
  ];
  for (const pattern of patterns) {
    for (const match of cleanPom.matchAll(pattern)) {
      const candidate = match[1]?.trim();
      if (validJava(candidate)) return candidate;
    }
  }
  return fallback;
}

async function fetchShaftPom(fetchImpl) {
  try {
    const res = await fetchImpl(SHAFT_POM_URL, {
      headers: {'User-Agent': 'shafthq.github.io-release-sync'},
      signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

export async function planReleaseSync({
  currentReleases,
  currentSignals,
  currentGeneratorCore,
  currentChaosCore,
  fetchImpl = fetch,
  token = process.env.GITHUB_TOKEN,
  chaosSkills,
  chaosHosts,
  log = console.warn,
}) {
  const pomText = await fetchShaftPom(fetchImpl);
  const cleanPomText = pomText === null ? null : stripXmlComments(pomText);
  const resolvedJava = cleanPomText === null
    ? currentReleases.javaVersion
    : extractJavaVersionFromPom(cleanPomText, currentReleases.javaVersion);
  const cachedPomFetch = async (url, init) => {
    if (String(url) === SHAFT_POM_URL) {
      return cleanPomText === null
        ? new Response('pom fetch failed', {status: 503})
        : new Response(cleanPomText, {status: 200});
    }
    return fetchImpl(url, init);
  };
  const {signals} = await resolveSignals({
    fetchImpl: cachedPomFetch,
    current: currentSignals,
    javaVersion: resolvedJava,
    chaosSkills: chaosSkills ?? currentSignals.chaosSkills,
    chaosHosts: chaosHosts ?? currentSignals.chaosHosts,
    token,
    log,
  });

  const resolvedSignals = {
    ...signals,
    ...('chaosVersion' in currentSignals ? {chaosVersion: currentSignals.chaosVersion} : {}),
  };

  const nextReleases = {
    ...currentReleases,
    engineVersion: resolvedSignals.engineVersion,
    javaVersion: resolvedJava,
  };

  const changedFiles = [];
  const beforeReleases = `${JSON.stringify(currentReleases, null, 2)}\n`;
  const afterReleases = `${JSON.stringify(nextReleases, null, 2)}\n`;
  if (beforeReleases !== afterReleases) {
    changedFiles.push({path: 'src/data/releases.json', content: afterReleases});
  }

  const beforeSignals = `${JSON.stringify(currentSignals, null, 2)}\n`;
  const afterSignals = `${JSON.stringify(resolvedSignals, null, 2)}\n`;
  if (beforeSignals !== afterSignals) {
    changedFiles.push({path: 'src/data/project-signals.json', content: afterSignals});
  }

  if (typeof currentGeneratorCore === 'string') {
    const prevDefault = currentGeneratorCore.match(/export const DEFAULT_SHAFT_VERSION = '([^']+)';/)?.[1];
    let afterGeneratorCore = currentGeneratorCore
      .replace(
        /export const DEFAULT_SHAFT_VERSION = '[^']+';/,
        `export const DEFAULT_SHAFT_VERSION = '${signals.engineVersion}';`,
      )
      .replace(
        /export const DEFAULT_JAVA_VERSION = '[^']+';/,
        `export const DEFAULT_JAVA_VERSION = '${resolvedJava}';`,
      )
      .replace(
        /export const SUPPORTED_JAVA_VERSIONS = \[([^\]]*)\];/,
        (_match, inner = '') => {
          const existing = [...inner.matchAll(/'([^']+)'/g)].map((m) => m[1]);
          const next = [resolvedJava, ...existing].filter(
            (v, i, arr) => v && arr.indexOf(v) === i,
          );
          return `export const SUPPORTED_JAVA_VERSIONS = [${next.map((v) => `'${v}'`).join(', ')}];`;
        },
      );
    if (signals.seleniumVersion) {
      afterGeneratorCore = afterGeneratorCore
        .replace(/image: selenium\/hub:[^\s]+/, `image: selenium/hub:${signals.seleniumVersion}`)
        .replace(/image: selenium\/node-chrome:[^\s]+/, `image: selenium/node-chrome:${signals.seleniumVersion}`);
    }
    if (prevDefault && prevDefault !== signals.engineVersion) {
      afterGeneratorCore = afterGeneratorCore.replace(
        /export const SUPPORTED_SHAFT_VERSIONS = \[DEFAULT_SHAFT_VERSION(?:, ([^\]]*))?\];/,
        (_match, rest = '') => {
          const existing = [...rest.matchAll(/'([^']+)'/g)].map((m) => m[1]);
          const prior = [prevDefault, ...existing].filter(
            (v, i, arr) => v && v !== signals.engineVersion && arr.indexOf(v) === i,
          );
          const tail = prior.map((v) => `'${v}'`).join(', ');
          return tail
            ? `export const SUPPORTED_SHAFT_VERSIONS = [DEFAULT_SHAFT_VERSION, ${tail}];`
            : 'export const SUPPORTED_SHAFT_VERSIONS = [DEFAULT_SHAFT_VERSION];';
        },
      );
    }
    if (afterGeneratorCore !== currentGeneratorCore) {
      changedFiles.push({path: 'shared/project-generator-core.mjs', content: afterGeneratorCore});
    }
  }

  if (typeof currentChaosCore === 'string') {
    let afterChaosCore = currentChaosCore
      .replace(/io\.github\.shafthq:shaft-bom:[^)\s]+/, `io.github.shafthq:shaft-bom:${signals.engineVersion}`)
      .replace(/Unified Java \d+ & agentic E2E/, `Unified Java ${resolvedJava} & agentic E2E`);
    if (signals.seleniumVersion) {
      afterChaosCore = afterChaosCore.replace(/Selenium [\d.]+ BiDi/, `Selenium ${signals.seleniumVersion} BiDi`);
    }
    if (signals.playwrightVersion) {
      afterChaosCore = afterChaosCore.replace(/Playwright [\d.]+\)/, `Playwright ${signals.playwrightVersion})`);
    }
    if (signals.appiumVersion) {
      afterChaosCore = afterChaosCore.replace(/Appium [\d.]+ \//, `Appium ${signals.appiumVersion} /`);
    }
    if (signals.allureCliVersion) {
      afterChaosCore = afterChaosCore.replace(/Allure \d+\.\d+\.\d+\./, `Allure ${signals.allureCliVersion}.`);
    }
    if (afterChaosCore !== currentChaosCore) {
      changedFiles.push({path: 'shared/chaos-core.mjs', content: afterChaosCore});
    }
  }

  return {
    changed: changedFiles.length > 0,
    nextReleases,
    nextSignals: resolvedSignals,
    changedFiles,
  };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const check = args.has('--check');

  const currentReleases = JSON.parse(await readFile(RELEASES_PATH, 'utf8'));
  const currentSignals = JSON.parse(await readFile(SIGNALS_PATH, 'utf8'));
  const currentGeneratorCore = await readFile(GENERATOR_CORE_PATH, 'utf8');
  const currentChaosCore = await readFile(CHAOS_CORE_PATH, 'utf8');

  const plan = await planReleaseSync({currentReleases, currentSignals, currentGeneratorCore, currentChaosCore});

  if (!plan.changed) {
    console.log(`release-sync: up to date (SHAFT ${plan.nextReleases.engineVersion}, Java ${plan.nextReleases.javaVersion}).`);
    return;
  }

  if (dryRun || check) {
    console.log(`release-sync: ${plan.changedFiles.length} file(s) would change: ${plan.changedFiles.map((f) => f.path).join(', ')}`);
    if (check) process.exitCode = 1;
    return;
  }

  for (const file of plan.changedFiles) {
    await writeFile(path.join(ROOT, file.path), file.content, 'utf8');
  }
  console.log(`release-sync: updated ${plan.changedFiles.map((f) => f.path).join(', ')}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}
