import releases from '../data/releases.json';
import {
  buildProjectZipEntries as coreBuildProjectZipEntries,
  buildQuickstartCliSnippet as coreBuildCliSnippet,
  checkedModules as coreCheckedModules,
  createDefaultConfig as coreCreateDefaultConfig,
  DEFAULT_JAVA_VERSION,
  DEFAULT_SHAFT_VERSION,
  defaultArtifactId,
  escapeKotlinString,
  escapePropertiesValue,
  escapeXml,
  escapeYaml,
  generateProjectFiles as coreGenerateProjectFiles,
  optionalModules as coreOptionalModules,
  parseConfigFromQuery as coreParseConfigFromQuery,
  serializeConfigToQuery as coreSerializeConfigToQuery,
  STARTER_PRESETS as coreStarterPresets,
  SUPPORTED_JAVA_VERSIONS,
  SUPPORTED_SHAFT_VERSIONS as coreSupportedShaftVersions,
  SURFACE_OPTIONS as coreSurfaceOptions,
  validateArtifactId,
  validateGroupId,
  validatePackageName,
  validateVersion,
} from '../../shared/project-generator-core.mjs';

export type TestRunner = 'testng' | 'junit' | 'cucumber';
export type BuildSystem = 'maven' | 'gradle';
export type TestSurface =
  | 'web'
  | 'api'
  | 'mobile-android'
  | 'mobile-ios'
  | 'desktop'
  | 'database'
  | 'accessibility'
  | 'performance'
  | 'visual';
export type CiProvider = 'github' | 'gitlab' | 'azure' | 'jenkins';
export type ExampleLevel = 'rich' | 'minimal';

export type OptionalModule = {
  artifactId: string;
  title: string;
  description: string;
  href: string;
};

export type SurfaceOption = {
  id: TestSurface;
  label: string;
  summary: string;
};

export type RuntimePropertiesConfig = {
  targetBrowser: 'chrome' | 'firefox' | 'edge' | 'safari';
  headless: boolean;
  executionAddress: 'local' | 'dockerized' | 'browserstack';
  baseUrl: string;
  parallelMode: 'NONE' | 'METHODS' | 'CLASSES' | 'TESTS';
  threadCount: number;
  retryCount: number;
  allureReport: boolean;
  shaftDashboard: boolean;
};

export type ProjectConfig = {
  runner: TestRunner;
  buildSystem: BuildSystem;
  includeWrapper: boolean;
  surfaces: TestSurface[];
  javaVersion: string;
  shaftVersion: string;
  groupId: string;
  artifactId: string;
  version: string;
  basePackage: string;
  exampleLevel: ExampleLevel;
  modules: string[];
  ciProviders: CiProvider[];
  includeDockerGrid: boolean;
  includeDependabot: boolean;
  properties: RuntimePropertiesConfig;
};

export type StarterPreset = {
  id: string;
  title: string;
  description: string;
  patch: Partial<ProjectConfig> & {properties?: Partial<RuntimePropertiesConfig>};
};

export {
  DEFAULT_JAVA_VERSION,
  DEFAULT_SHAFT_VERSION,
  defaultArtifactId,
  escapeKotlinString,
  escapePropertiesValue,
  escapeXml,
  escapeYaml,
  SUPPORTED_JAVA_VERSIONS,
  validateArtifactId,
  validateGroupId,
  validatePackageName,
  validateVersion,
};

export const SUPPORTED_SHAFT_VERSIONS: string[] = Array.from(
  new Set([releases.engineVersion || DEFAULT_SHAFT_VERSION, ...coreSupportedShaftVersions]),
);
export const SURFACE_OPTIONS = coreSurfaceOptions as SurfaceOption[];
export const optionalModules = coreOptionalModules as OptionalModule[];
export const STARTER_PRESETS = coreStarterPresets as StarterPreset[];

export function createDefaultConfig(): ProjectConfig {
  return coreCreateDefaultConfig(releases) as ProjectConfig;
}

export function checkedModules(selectedModules: string[], surfaces: TestSurface[] | string): string[] {
  return coreCheckedModules(selectedModules, surfaces);
}

export function generateProjectFiles(rawConfig: ProjectConfig): Record<string, string> {
  return coreGenerateProjectFiles(rawConfig);
}

export function serializeConfigToQuery(config: ProjectConfig): string {
  return coreSerializeConfigToQuery(config);
}

export function parseConfigFromQuery(search: string, fallback = createDefaultConfig()): ProjectConfig {
  return coreParseConfigFromQuery(search, fallback) as ProjectConfig;
}

export function buildQuickstartCliSnippet(config: ProjectConfig): string {
  return coreBuildCliSnippet(config);
}

export function buildProjectZipEntries(
  config: ProjectConfig,
  files?: Record<string, string>,
): Array<{fullPath: string; content: string; unixPermissions?: string}> {
  return coreBuildProjectZipEntries(config, files);
}
