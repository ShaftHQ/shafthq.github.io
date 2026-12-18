#!/usr/bin/env node
// Snapshot of the public SHAFT facade action surface for the user-guide parity check (#1099).
// Reads a SHAFT_ENGINE checkout (fixed sibling checkout ../SHAFT_ENGINE) and writes
// src/data/user-guide-surface.json. tests/user-guide-parity.test.js checks every method in the
// snapshot is mentioned in docs/ or explicitly excluded with a reason.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src', 'data', 'user-guide-surface.json');

// label -> [relative source path, nested class name or null]
export const SURFACE = {
  'SHAFT.API': ['shaft-engine/src/main/java/com/shaft/driver/SHAFT.java', 'API'],
  'SHAFT.DB': ['shaft-engine/src/main/java/com/shaft/db/DatabaseActions.java', null],
  'SHAFT.CLI.Terminal': ['shaft-engine/src/main/java/com/shaft/cli/TerminalActions.java', null],
  'SHAFT.CLI.File': ['shaft-engine/src/main/java/com/shaft/cli/FileActions.java', null],
  'SHAFT.TestData.CSV': ['shaft-engine/src/main/java/com/shaft/tools/io/CSVFileManager.java', null],
  'SHAFT.TestData.EXCEL': ['shaft-engine/src/main/java/com/shaft/tools/io/ExcelFileManager.java', null],
  'SHAFT.TestData.JSON': ['shaft-engine/src/main/java/com/shaft/tools/io/JSONFileManager.java', null],
  'SHAFT.TestData.YAML': ['shaft-engine/src/main/java/com/shaft/tools/io/YAMLFileManager.java', null],
  'RequestBuilder': ['shaft-engine/src/main/java/com/shaft/api/RequestBuilder.java', null],
  'RestValidationsBuilder': ['shaft-engine/src/main/java/com/shaft/validation/internal/RestValidationsBuilder.java', null],
  'WebDriver.element': ['shaft-engine/src/main/java/com/shaft/gui/element/internal/Actions.java', null],
  'WebDriver.elementLegacy': ['shaft-engine/src/main/java/com/shaft/gui/element/ElementActions.java', null],
  'WebDriver.async': ['shaft-engine/src/main/java/com/shaft/gui/element/AsyncElementActions.java', null],
  'WebDriver.alert': ['shaft-engine/src/main/java/com/shaft/gui/element/AlertActions.java', null],
  'WebDriver.browser': ['shaft-engine/src/main/java/com/shaft/gui/browser/BrowserActions.java', null],
  'WebDriver.touch': ['shaft-engine/src/main/java/com/shaft/gui/element/TouchActions.java', null],
  'WebDriver.mobile': ['shaft-engine/src/main/java/com/shaft/gui/mobile/MobileActions.java', null],
  'WebDriver.mobileFiles': ['shaft-engine/src/main/java/com/shaft/gui/mobile/FileActions.java', null],
  'WebDriver.assertThat': ['shaft-engine/src/main/java/com/shaft/driver/internal/WizardHelpers.java', 'WebDriverAssertions'],
  'WebDriver.verifyThat': ['shaft-engine/src/main/java/com/shaft/driver/internal/WizardHelpers.java', 'WebDriverVerifications'],
  'SHAFT.Validations.assertThat': ['shaft-engine/src/main/java/com/shaft/driver/internal/WizardHelpers.java', 'StandaloneAssertions'],
  'SHAFT.Validations.verifyThat': ['shaft-engine/src/main/java/com/shaft/driver/internal/WizardHelpers.java', 'StandaloneVerifications'],
  'Locator': ['shaft-engine/src/main/java/com/shaft/gui/driver/ShaftLocator.java', null],
  'Playwright.element': ['shaft-engine/src/main/java/com/shaft/gui/playwright/element/ElementActions.java', null],
  'Playwright.browser': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/BrowserActions.java', null],
  'Playwright.alert': ['shaft-engine/src/main/java/com/shaft/gui/playwright/element/AlertActions.java', null],
  'WebDriver.browser.network': ['shaft-engine/src/main/java/com/shaft/gui/browser/NetworkActions.java', null],
  'Playwright.browser.network': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/NetworkActions.java', null],
  'WebDriver.browser.dialog': ['shaft-engine/src/main/java/com/shaft/gui/browser/DialogActions.java', null],
  'Playwright.browser.dialog': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/DialogActions.java', null],
  'WebDriver.browser.context': ['shaft-engine/src/main/java/com/shaft/gui/browser/ContextActions.java', null],
  'Playwright.browser.context': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/ContextActions.java', null],
  'WebDriver.browser.storage': ['shaft-engine/src/main/java/com/shaft/gui/browser/StorageActions.java', null],
  'Playwright.browser.storage': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/StorageActions.java', null],
  'WebDriver.browser.console': ['shaft-engine/src/main/java/com/shaft/gui/browser/ConsoleActions.java', null],
  'Playwright.browser.console': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/ConsoleActions.java', null],
  'WebDriver.browser.script': ['shaft-engine/src/main/java/com/shaft/gui/browser/ScriptActions.java', null],
  'Playwright.browser.script': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/ScriptActions.java', null],
  'WebDriver.browser.permission': ['shaft-engine/src/main/java/com/shaft/gui/browser/PermissionActions.java', null],
  'Playwright.browser.permission': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/PermissionActions.java', null],
  'WebDriver.browser.authentication': ['shaft-engine/src/main/java/com/shaft/gui/browser/AuthenticationActions.java', null],
  'Playwright.browser.authentication': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/AuthenticationActions.java', null],
  'WebDriver.browser.download': ['shaft-engine/src/main/java/com/shaft/gui/browser/DownloadActions.java', null],
  'Playwright.browser.download': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/DownloadActions.java', null],
  'WebDriver.browser.emulation': ['shaft-engine/src/main/java/com/shaft/gui/browser/EmulationActions.java', null],
  'Playwright.browser.emulation': ['shaft-engine/src/main/java/com/shaft/gui/playwright/browser/EmulationActions.java', null],
  'WebDriver.mobile.device': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileDeviceActionsContract.java', null],
  'WebDriver.mobile.gesture': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileGestureActionsContract.java', null],
  'WebDriver.mobile.context': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileContextActionsContract.java', null],
  'WebDriver.mobile.file': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileFileActionsContract.java', null],
  'WebDriver.mobile.log': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileLogActionsContract.java', null],
  'WebDriver.mobile.biometric': ['shaft-engine/src/main/java/com/shaft/gui/driver/MobileBiometricActionsContract.java', null],
  'WebDriver.assertThat.mobileValues': ['shaft-engine/src/main/java/com/shaft/validation/internal/WebDriverMobileValidationsBuilder.java', null],
  'SikuliX.element': ['shaft-sikulix/src/main/java/com/shaft/gui/element/SikuliActions.java', null],
};

/** Returns the source of `class <name>` (its braces included), or the whole file when name is null. */
export function classBody(source, name) {
  const sanitized = stripJavaCommentsAndStrings(source);
  if (!name) return sanitized;
  const match = new RegExp(`\\bclass\\s+${name}\\b`).exec(sanitized);
  if (!match) throw new Error(`class ${name} not found`);
  const open = sanitized.indexOf('{', match.index);
  let depth = 0;
  for (let i = open; i < sanitized.length; i += 1) {
    if (sanitized[i] === '{') depth += 1;
    else if (sanitized[i] === '}' && (depth -= 1) === 0) return sanitized.slice(open, i + 1);
  }
  throw new Error(`unbalanced braces in class ${name}`);
}

function stripJavaCommentsAndStrings(source) {
  let out = '';
  let i = 0;
  const n = source.length;
  while (i < n) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < n && source[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < n && !(source[i] === '*' && source[i + 1] === '/')) {
        if (source[i] === '\n') out += '\n';
        i += 1;
      }
      i += 2;
      out += ' ';
      continue;
    }
    if (source.startsWith('"""', i)) {
      i += 3;
      while (i < n && !source.startsWith('"""', i)) {
        if (source[i] === '\\') i += 2;
        else {
          if (source[i] === '\n') out += '\n';
          i += 1;
        }
      }
      i += 3;
      out += '""';
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i += 1;
      while (i < n && source[i] !== quote) {
        if (source[i] === '\\') i += 2;
        else i += 1;
      }
      i += 1;
      out += `${quote}${quote}`;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function stripJavaAnnotations(header) {
  let out = '';
  let i = 0;
  const n = header.length;
  while (i < n) {
    if (header[i] === '@' && /[A-Za-z_$]/.test(header[i + 1] || '')) {
      // Check @interface declaration vs @Annotation usage
      if (/^@interface\b/.test(header.slice(i))) {
        out += '@interface';
        i += '@interface'.length;
        continue;
      }
      i += 1;
      while (i < n && /[A-Za-z0-9_$.]/.test(header[i])) i += 1;
      let j = i;
      while (j < n && /\s/.test(header[j])) j += 1;
      if (header[j] === '(') {
        let depth = 0;
        while (j < n) {
          if (header[j] === '(') depth += 1;
          else if (header[j] === ')' && (depth -= 1) === 0) {
            j += 1;
            break;
          }
          j += 1;
        }
        i = j;
      }
      out += ' ';
      continue;
    }
    out += header[i];
    i += 1;
  }
  return out;
}

function stripAngleGroups(text) {
  let out = '';
  let depth = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (ch === '<') {
      depth += 1;
      continue;
    }
    if (ch === '>' && depth > 0) {
      depth -= 1;
      continue;
    }
    if (depth === 0) out += ch;
  }
  return out;
}

function extractMethodFromHeader(rawHeader, inInterface) {
  const withoutAnns = stripJavaAnnotations(rawHeader).replace(/\s+/g, ' ').trim();
  if (!withoutAnns) return null;
  if (/^(?:package|import)\b/.test(withoutAnns)) return null;

  // Locate parameter list (...) outside angle brackets, ensuring no top-level '=' precedes it.
  let angle = 0;
  let parenOpen = -1;
  let parenClose = -1;
  let eqBeforeParen = false;
  for (let i = 0; i < withoutAnns.length; i += 1) {
    const ch = withoutAnns[i];
    if (ch === '<') angle += 1;
    else if (ch === '>' && angle > 0) angle -= 1;
    else if (angle === 0) {
      if (ch === '=' && parenOpen === -1) {
        eqBeforeParen = true;
        break;
      }
      if (ch === '(') {
        parenOpen = i;
        let pDepth = 1;
        for (let j = i + 1; j < withoutAnns.length; j += 1) {
          if (withoutAnns[j] === '(') pDepth += 1;
          else if (withoutAnns[j] === ')' && (pDepth -= 1) === 0) {
            parenClose = j;
            break;
          }
        }
        break;
      }
    }
  }
  if (eqBeforeParen || parenOpen === -1 || parenClose === -1) return null;

  const prefix = withoutAnns.slice(0, parenOpen).trim();
  const prefixNoGenerics = stripAngleGroups(prefix).replace(/\s+/g, ' ').trim();
  if (/\b(?:class|interface|enum|record)\b/.test(prefixNoGenerics)) return null;

  const tokens = prefixNoGenerics.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const methodName = tokens[tokens.length - 1];
  if (!/^[a-z]\w*$/.test(methodName) || /^(?:return|new|throw|if|for|while|switch|catch|synchronized)$/.test(methodName)) {
    return null;
  }

  const modifiersAndType = tokens.slice(0, -1);
  if (modifiersAndType.includes('private') || modifiersAndType.includes('protected')) return null;
  const isPublic = modifiersAndType.includes('public');
  if (!isPublic && !inInterface) return null;

  const modifierKeywords = new Set(['public', 'static', 'final', 'abstract', 'default', 'synchronized', 'native', 'strictfp']);
  const nonModifier = modifiersAndType.filter((tok) => !modifierKeywords.has(tok));
  if (nonModifier.length === 0) return null;

  return methodName;
}

function scanJavaMembers(source, startIdx, inInterface, names) {
  let i = startIdx;
  const n = source.length;
  let headerStart = startIdx;
  let parenDepth = 0;

  while (i < n) {
    const ch = source[i];
    if (ch === '(') {
      parenDepth += 1;
      i += 1;
      continue;
    }
    if (ch === ')' && parenDepth > 0) {
      parenDepth -= 1;
      i += 1;
      continue;
    }
    if (parenDepth === 0 && ch === ';') {
      const header = source.slice(headerStart, i);
      const name = extractMethodFromHeader(header, inInterface);
      if (name) names.add(name);
      headerStart = i + 1;
      i += 1;
      continue;
    }
    if (parenDepth === 0 && ch === '{') {
      const header = source.slice(headerStart, i);
      const headerClean = stripAngleGroups(stripJavaAnnotations(header)).replace(/\s+/g, ' ').trim();
      const isTypeDecl = /\b(?:class|interface|enum|record)\b/.test(headerClean);
      if (isTypeDecl) {
        const nestedIsInterface = /\binterface\b/.test(headerClean) && !/@interface\b/.test(headerClean);
        i = scanJavaMembers(source, i + 1, nestedIsInterface, names);
      } else {
        const name = extractMethodFromHeader(header, inInterface);
        if (name) names.add(name);
        // Skip method / initializer / block body
        let depth = 1;
        i += 1;
        while (i < n && depth > 0) {
          if (source[i] === '{') depth += 1;
          else if (source[i] === '}') depth -= 1;
          i += 1;
        }
      }
      headerStart = i;
      continue;
    }
    if (parenDepth === 0 && ch === '}') {
      return i + 1;
    }
    i += 1;
  }
  return i;
}

/** Public method names in a class body, including public members of its nested fluent helpers. */
export function publicMethods(body) {
  const names = new Set();
  const cleaned = stripJavaCommentsAndStrings(body);
  const trimmed = cleaned.trimStart();
  const offset = cleaned.length - trimmed.length;
  // classBody() returns `{ ... }` for a named nested class; start inside its opening brace.
  if (trimmed.startsWith('{')) {
    const isInterface = /^\s*(?:public\s+)?(?:sealed\s+)?interface\b/.test(cleaned);
    scanJavaMembers(cleaned, offset + 1, isInterface, names);
  } else {
    const topIsInterface = /(?:^|\n)\s*(?:public\s+)?(?:sealed\s+)?interface\s+\w+/.test(cleaned);
    scanJavaMembers(cleaned, 0, topIsInterface, names);
  }
  return [...names].sort();
}

function engineRoot() {
  // Fixed sibling checkout ../SHAFT_ENGINE; no user-controlled path (CodeQL js/path-injection, PR #1100).
  const resolved = path.resolve(ROOT, '..', 'SHAFT_ENGINE');
  if (!fs.existsSync(path.join(resolved, 'shaft-engine', 'pom.xml'))) {
    throw new Error(`Not a SHAFT_ENGINE checkout: ${resolved}`);
  }
  return resolved;
}

/** Resolves a SURFACE source path inside the engine checkout, rejecting anything that escapes it. */
export function engineSourcePath(root, rel) {
  const base = path.resolve(root);
  const target = path.resolve(base, rel);
  if (!target.startsWith(base + path.sep)) throw new Error(`Source path escapes the engine checkout: ${rel}`);
  return target;
}

function main() {
  const root = engineRoot();
  const surface = {};
  for (const [label, [rel, nested]] of Object.entries(SURFACE)) {
    const source = fs.readFileSync(engineSourcePath(root, rel), 'utf8');
    surface[label] = publicMethods(classBody(source, nested));
  }
  fs.writeFileSync(OUT, `${JSON.stringify(surface, null, 2)}\n`);
  const total = Object.values(surface).reduce((sum, list) => sum + list.length, 0);
  console.log(`Wrote ${OUT}: ${total} public methods across ${Object.keys(surface).length} surfaces.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
