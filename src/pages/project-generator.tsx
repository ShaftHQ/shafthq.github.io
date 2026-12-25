import React, {useEffect, useMemo, useRef, useState} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import JSZip from 'jszip';
import {
  buildProjectZipEntries,
  buildQuickstartCliSnippet,
  checkedModules as selectedProjectModules,
  createDefaultConfig,
  defaultArtifactId,
  generateProjectFiles,
  optionalModules,
  parseConfigFromQuery,
  serializeConfigToQuery,
  STARTER_PRESETS,
  SUPPORTED_JAVA_VERSIONS,
  SUPPORTED_SHAFT_VERSIONS,
  SURFACE_OPTIONS,
  validateArtifactId,
  validateGroupId,
  validatePackageName,
  validateVersion,
  type BuildSystem,
  type CiProvider,
  type ExampleLevel,
  type ProjectConfig,
  type RuntimePropertiesConfig,
  type StarterPreset,
  type TestRunner,
  type TestSurface,
} from '../lib/projectGenerator';
import styles from './project-generator.module.css';

declare global {
  interface Window {
    JSZip?: typeof JSZip;
    __generatedFiles?: Record<string, string>;
  }
}

const CI_OPTIONS: {id: CiProvider; label: string}[] = [
  {id: 'github', label: 'GitHub Actions'},
  {id: 'gitlab', label: 'GitLab CI'},
  {id: 'azure', label: 'Azure Pipelines'},
  {id: 'jenkins', label: 'Jenkins'},
];

const RUNNER_OPTIONS: {id: TestRunner; label: string}[] = [
  {id: 'testng', label: 'TestNG'},
  {id: 'junit', label: 'JUnit 6'},
  {id: 'cucumber', label: 'Cucumber BDD'},
];

const BUILD_OPTIONS: {id: BuildSystem; label: string}[] = [
  {id: 'maven', label: 'Maven'},
  {id: 'gradle', label: 'Gradle (Kotlin DSL)'},
];

export default function ProjectGenerator(): React.JSX.Element {
  const [config, setConfig] = useState<ProjectConfig>(() => createDefaultConfig());
  const [activePresetId, setActivePresetId] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<string>('pom.xml');
  const [artifactTouched, setArtifactTouched] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedCount, setGeneratedCount] = useState<number | null>(null);
  const [generationError, setGenerationError] = useState('');
  const [actionStatus, setActionStatus] = useState('');
  const [hydratedQuery, setHydratedQuery] = useState(false);
  const feedbackRef = useRef<HTMLElement>(null);
  const shaftLogoUrl = useBaseUrl('/img/brand/shaft-mark-adaptive.svg');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.location.search) {
        const restored = parseConfigFromQuery(window.location.search, createDefaultConfig());
        setConfig(restored);
        setSelectedFile(restored.buildSystem === 'maven' ? 'pom.xml' : 'build.gradle.kts');
      }
      setHydratedQuery(true);
    }
  }, []);

  useEffect(() => {
    if (!hydratedQuery || typeof window === 'undefined') return;
    const nextQuery = serializeConfigToQuery(config);
    const nextUrl = `${window.location.pathname}${nextQuery}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [config, hydratedQuery]);

  const errors = useMemo(
    () => ({
      groupId: validateGroupId(config.groupId),
      artifactId: validateArtifactId(config.artifactId),
      version: validateVersion(config.version),
      basePackage: validatePackageName(config.basePackage),
    }),
    [config.groupId, config.artifactId, config.version, config.basePackage],
  );

  const hasValidationErrors = Boolean(
    errors.groupId || errors.artifactId || errors.version || errors.basePackage,
  );

  const generatedFiles = useMemo(() => generateProjectFiles(config), [config]);
  const fileNames = useMemo(() => Object.keys(generatedFiles), [generatedFiles]);
  const effectiveSelectedFile = generatedFiles[selectedFile] !== undefined
    ? selectedFile
    : fileNames[0] || '';
  const effectiveModules = useMemo(
    () => selectedProjectModules(config.modules, config.surfaces),
    [config.modules, config.surfaces],
  );

  useEffect(() => {
    if (generationError || generatedCount !== null) {
      feedbackRef.current?.focus();
    }
  }, [generationError, generatedCount]);

  function applyPreset(preset: StarterPreset): void {
    const base = createDefaultConfig();
    const surfaces = preset.patch.surfaces ?? base.surfaces;
    const runner = preset.patch.runner ?? base.runner;
    const next: ProjectConfig = {
      ...base,
      ...preset.patch,
      surfaces,
      runner,
      artifactId: defaultArtifactId(runner, surfaces[0] || 'web'),
      properties: {
        ...base.properties,
        ...(preset.patch.properties || {}),
      },
    };
    setActivePresetId(preset.id);
    setArtifactTouched(false);
    setConfig(next);
    setSelectedFile(next.buildSystem === 'maven' ? 'pom.xml' : 'build.gradle.kts');
    setGeneratedCount(null);
    setGenerationError('');
    setActionStatus(`Applied preset: ${preset.title}`);
  }

  function updateRunner(runner: TestRunner): void {
    setActivePresetId('');
    setConfig((prev) => ({
      ...prev,
      runner,
      artifactId: artifactTouched
        ? prev.artifactId
        : defaultArtifactId(runner, prev.surfaces[0] || 'web'),
    }));
  }

  function updateBuildSystem(buildSystem: BuildSystem): void {
    setActivePresetId('');
    setConfig((prev) => ({...prev, buildSystem}));
    setSelectedFile(buildSystem === 'maven' ? 'pom.xml' : 'build.gradle.kts');
  }

  function toggleSurface(surface: TestSurface, checked: boolean): void {
    setActivePresetId('');
    setConfig((prev) => {
      const nextSurfaces = checked
        ? Array.from(new Set([...prev.surfaces, surface]))
        : prev.surfaces.filter((s) => s !== surface);
      const safeSurfaces = nextSurfaces.length ? nextSurfaces : [surface];
      return {
        ...prev,
        surfaces: safeSurfaces,
        artifactId: artifactTouched
          ? prev.artifactId
          : defaultArtifactId(prev.runner, safeSurfaces[0]),
      };
    });
  }

  function toggleModule(artifactId: string, checked: boolean): void {
    setActivePresetId('');
    setConfig((prev) => ({
      ...prev,
      modules: checked
        ? Array.from(new Set([...prev.modules, artifactId]))
        : prev.modules.filter((m) => m !== artifactId),
    }));
  }

  function toggleCiProvider(provider: CiProvider, checked: boolean): void {
    setActivePresetId('');
    setConfig((prev) => ({
      ...prev,
      ciProviders: checked
        ? Array.from(new Set([...prev.ciProviders, provider]))
        : prev.ciProviders.filter((p) => p !== provider),
    }));
  }

  function updateProps<K extends keyof RuntimePropertiesConfig>(
    key: K,
    value: RuntimePropertiesConfig[K],
  ): void {
    setConfig((prev) => ({
      ...prev,
      properties: {
        ...prev.properties,
        [key]: value,
      },
    }));
  }

  async function generateProject(): Promise<void> {
    if (hasValidationErrors) return;
    setGenerationError('');
    setGeneratedCount(null);
    setGenerating(true);
    try {
      const ZipCtor = (typeof window !== 'undefined' && window.JSZip) || JSZip;
      const zip = new ZipCtor();
      const rootName = config.artifactId.trim();
      const recorded: Record<string, string> = {};

      for (const entry of buildProjectZipEntries(config, generatedFiles)) {
        zip.file(
          entry.fullPath,
          entry.content,
          entry.unixPermissions ? {unixPermissions: entry.unixPermissions} : undefined,
        );
        recorded[entry.fullPath] = entry.content;
      }

      if (typeof window !== 'undefined') {
        window.__generatedFiles = recorded;
      }

      const blob = await zip.generateAsync({type: 'blob', platform: 'UNIX'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${rootName}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setGeneratedCount(Object.keys(generatedFiles).length);
      setActionStatus(`Generated ${rootName}.zip (${Object.keys(generatedFiles).length} files).`);
    } catch (error) {
      setGenerationError(
        error instanceof Error ? error.message : 'Could not build ZIP archive.',
      );
    } finally {
      setGenerating(false);
    }
  }

  async function copyText(label: string, text: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      setActionStatus(`${label} copied to clipboard.`);
    } catch {
      setActionStatus(`Clipboard unavailable — copy ${label} manually.`);
    }
  }

  function resetGenerator(): void {
    const fresh = createDefaultConfig();
    setConfig(fresh);
    setActivePresetId('');
    setArtifactTouched(false);
    setSelectedFile('pom.xml');
    setGeneratedCount(null);
    setGenerationError('');
    setActionStatus('Reset configuration to defaults.');
  }

  return (
    <Layout
      title="SHAFT Project Generator"
      description="Offline-resilient multi-surface SHAFT Engine starter studio for Maven, Gradle Kotlin DSL, TestNG, JUnit 6, Cucumber, and Agentic AI."
    >
      <Head>
        <title>SHAFT Project Generator | Automatest</title>
      </Head>
      <main className={styles.page}>
        <div className={styles.studioShell} inert={generating}>
          <header className={styles.header}>
            <img className={styles.logo} src={shaftLogoUrl} alt="SHAFT logo" width={56} height={56} />
            <div>
              <h1>SHAFT Project Generator Studio</h1>
              <p>
                Configure a zero-drift Java {config.javaVersion} + SHAFT {config.shaftVersion} starter project, inspect every generated file live, and download 100% offline.
              </p>
            </div>
          </header>

          <section className={styles.presetStrip} aria-label="Starter presets">
            <h2 className={styles.sectionTitle}>Quickstart Presets</h2>
            <div className={styles.presetGrid}>
              {STARTER_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`${styles.presetCard} ${activePresetId === preset.id ? styles.selected : ''}`}
                  onClick={() => applyPreset(preset)}
                >
                  <strong>{preset.title}</strong>
                  <span>{preset.description}</span>
                </button>
              ))}
            </div>
          </section>

          <div className={styles.splitLayout}>
            <section className={styles.configPane} aria-label="Project configuration">
              <fieldset className={styles.card}>
                <legend>1. Stack, Build System &amp; Toolchain</legend>
                <div className={styles.fieldRow}>
                  <div className={styles.radioGroup} role="radiogroup" aria-label="Test runner">
                    <span className={styles.fieldLabel}>Test Runner</span>
                    <div className={styles.pillRow}>
                      {RUNNER_OPTIONS.map((opt) => (
                        <label
                          key={opt.id}
                          className={`${styles.pillOption} ${config.runner === opt.id ? styles.selected : ''}`}
                        >
                          <input
                            type="radio"
                            name="runner"
                            value={opt.id}
                            checked={config.runner === opt.id}
                            onChange={() => updateRunner(opt.id)}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className={styles.radioGroup} role="radiogroup" aria-label="Build system">
                    <span className={styles.fieldLabel}>Build System</span>
                    <div className={styles.pillRow}>
                      {BUILD_OPTIONS.map((opt) => (
                        <label
                          key={opt.id}
                          className={`${styles.pillOption} ${config.buildSystem === opt.id ? styles.selected : ''}`}
                        >
                          <input
                            type="radio"
                            name="buildSystem"
                            value={opt.id}
                            checked={config.buildSystem === opt.id}
                            onChange={() => updateBuildSystem(opt.id)}
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className={styles.threeCol}>
                  <label className={styles.inputGroup}>
                    <span>SHAFT Release</span>
                    <select
                      value={config.shaftVersion}
                      onChange={(e) => setConfig((p) => ({...p, shaftVersion: e.target.value}))}
                    >
                      {SUPPORTED_SHAFT_VERSIONS.map((ver) => (
                        <option key={ver} value={ver}>
                          {ver}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Java Toolchain</span>
                    <select
                      value={config.javaVersion}
                      onChange={(e) => setConfig((p) => ({...p, javaVersion: e.target.value}))}
                    >
                      {SUPPORTED_JAVA_VERSIONS.map((ver) => (
                        <option key={ver} value={ver}>
                          JDK {ver}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Starter Examples</span>
                    <select
                      value={config.exampleLevel}
                      onChange={(e) =>
                        setConfig((p) => ({...p, exampleLevel: e.target.value as ExampleLevel}))
                      }
                    >
                      <option value="rich">Rich assertions</option>
                      <option value="minimal">Minimal skeleton</option>
                    </select>
                  </label>
                </div>

                <label className={styles.checkboxLine}>
                  <input
                    type="checkbox"
                    checked={config.includeWrapper}
                    onChange={(e) => setConfig((p) => ({...p, includeWrapper: e.target.checked}))}
                  />
                  <span>
                    Include {config.buildSystem === 'maven' ? 'Maven Wrapper (mvnw)' : 'Gradle Wrapper (gradlew)'}
                  </span>
                </label>
              </fieldset>

              <fieldset className={styles.card}>
                <legend>2. Test Surfaces (Multi-Select)</legend>
                <div className={styles.surfaceGrid}>
                  {SURFACE_OPTIONS.map((surface) => {
                    const checked = config.surfaces.includes(surface.id);
                    const onlySelected = checked && config.surfaces.length === 1;
                    return (
                      <label
                        key={surface.id}
                        className={`${styles.checkCard} ${checked ? styles.selected : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={onlySelected}
                          onChange={(e) => toggleSurface(surface.id, e.target.checked)}
                        />
                        <div>
                          <strong>{surface.label}</strong>
                          <small>{surface.summary}</small>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className={styles.card}>
                <legend>3. Project Coordinates &amp; Package</legend>
                <div className={styles.twoCol}>
                  <label className={styles.inputGroup}>
                    <span>Group ID</span>
                    <input
                      value={config.groupId}
                      aria-invalid={Boolean(errors.groupId)}
                      onChange={(e) => setConfig((p) => ({...p, groupId: e.target.value}))}
                    />
                    {errors.groupId ? <small className={styles.fieldError}>{errors.groupId}</small> : null}
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Artifact ID</span>
                    <input
                      value={config.artifactId}
                      aria-invalid={Boolean(errors.artifactId)}
                      onChange={(e) => {
                        setArtifactTouched(true);
                        setConfig((p) => ({...p, artifactId: e.target.value}));
                      }}
                    />
                    {errors.artifactId ? <small className={styles.fieldError}>{errors.artifactId}</small> : null}
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Project Version</span>
                    <input
                      value={config.version}
                      aria-invalid={Boolean(errors.version)}
                      onChange={(e) => setConfig((p) => ({...p, version: e.target.value}))}
                    />
                    {errors.version ? <small className={styles.fieldError}>{errors.version}</small> : null}
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Base Java Package</span>
                    <input
                      value={config.basePackage}
                      aria-invalid={Boolean(errors.basePackage)}
                      onChange={(e) => setConfig((p) => ({...p, basePackage: e.target.value}))}
                    />
                    {errors.basePackage ? <small className={styles.fieldError}>{errors.basePackage}</small> : null}
                  </label>
                </div>
              </fieldset>

              <fieldset className={styles.card}>
                <legend>4. Modular SHAFT Capabilities</legend>
                <div className={styles.moduleGrid}>
                  {optionalModules.map((mod) => {
                    const requiredBySurface =
                      (mod.artifactId === 'shaft-visual' &&
                        (config.surfaces.includes('web') || config.surfaces.includes('visual'))) ||
                      (mod.artifactId === 'shaft-sikulix' && config.surfaces.includes('desktop'));
                    const checked = requiredBySurface || effectiveModules.includes(mod.artifactId);
                    return (
                      <div
                        key={mod.artifactId}
                        className={`${styles.moduleOption} ${checked ? styles.selected : ''}`}
                      >
                        <input
                          id={`module-${mod.artifactId}`}
                          type="checkbox"
                          checked={checked}
                          disabled={requiredBySurface}
                          onChange={(e) => toggleModule(mod.artifactId, e.target.checked)}
                        />
                        <div>
                          <label htmlFor={`module-${mod.artifactId}`}>{mod.title}</label>
                          <p>
                            {mod.description}{' '}
                            <Link to={mod.href}>Docs</Link>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset className={styles.card}>
                <legend>5. Runtime Properties &amp; Reporting</legend>
                <div className={styles.threeCol}>
                  <label className={styles.inputGroup}>
                    <span>Target Browser</span>
                    <select
                      value={config.properties.targetBrowser}
                      onChange={(e) =>
                        updateProps(
                          'targetBrowser',
                          e.target.value as RuntimePropertiesConfig['targetBrowser'],
                        )
                      }
                    >
                      <option value="chrome">Chrome</option>
                      <option value="firefox">Firefox</option>
                      <option value="edge">Edge</option>
                      <option value="safari">Safari</option>
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Parallel Mode</span>
                    <select
                      value={config.properties.parallelMode}
                      disabled={config.runner !== 'testng'}
                      onChange={(e) =>
                        updateProps(
                          'parallelMode',
                          e.target.value as RuntimePropertiesConfig['parallelMode'],
                        )
                      }
                    >
                      <option value="NONE">NONE</option>
                      <option value="METHODS">METHODS</option>
                      <option value="CLASSES">CLASSES</option>
                      <option value="TESTS">TESTS</option>
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Retry Attempts</span>
                    <input
                      type="number"
                      min={0}
                      max={5}
                      value={config.properties.retryCount}
                      onChange={(e) => updateProps('retryCount', Number(e.target.value) || 0)}
                    />
                  </label>
                </div>

                <div className={styles.threeCol}>
                  <label className={styles.inputGroup}>
                    <span>Execution Address</span>
                    <select
                      value={config.properties.executionAddress}
                      onChange={(e) => {
                        const nextExec = e.target.value as RuntimePropertiesConfig['executionAddress'];
                        setConfig((p) => ({
                          ...p,
                          includeDockerGrid: nextExec === 'dockerized',
                          properties: {...p.properties, executionAddress: nextExec},
                        }));
                      }}
                    >
                      <option value="local">local</option>
                      <option value="dockerized">dockerized</option>
                      <option value="browserstack">browserstack</option>
                    </select>
                  </label>

                  <label className={styles.inputGroup}>
                    <span>Base URL</span>
                    <input
                      value={config.properties.baseUrl}
                      onChange={(e) => updateProps('baseUrl', e.target.value)}
                    />
                  </label>
                </div>

                <div className={styles.pillRow}>
                  <label className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={config.properties.headless}
                      onChange={(e) => updateProps('headless', e.target.checked)}
                    />
                    <span>Headless</span>
                  </label>
                  <label className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={config.properties.allureReport}
                      onChange={(e) => updateProps('allureReport', e.target.checked)}
                    />
                    <span>Allure 3 report</span>
                  </label>
                  <label className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={config.properties.shaftDashboard}
                      onChange={(e) => updateProps('shaftDashboard', e.target.checked)}
                    />
                    <span>SHAFT Dashboard</span>
                  </label>
                </div>
              </fieldset>

              <fieldset className={styles.card}>
                <legend>6. CI/CD, Container Grid &amp; Hygiene</legend>
                <div className={styles.pillRow}>
                  {CI_OPTIONS.map((ci) => (
                    <label key={ci.id} className={styles.checkboxLine}>
                      <input
                        type="checkbox"
                        checked={config.ciProviders.includes(ci.id)}
                        onChange={(e) => toggleCiProvider(ci.id, e.target.checked)}
                      />
                      <span>{ci.label}</span>
                    </label>
                  ))}
                </div>
                <div className={styles.pillRow}>
                  <label className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={config.includeDockerGrid}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setConfig((p) => ({
                          ...p,
                          includeDockerGrid: checked,
                          properties: {
                            ...p.properties,
                            executionAddress: checked
                              ? p.properties.executionAddress === 'local'
                                ? 'dockerized'
                                : p.properties.executionAddress
                              : p.properties.executionAddress === 'dockerized'
                                ? 'local'
                                : p.properties.executionAddress,
                          },
                        }));
                      }}
                    />
                    <span>Docker Selenium Grid 4 (docker-compose.yml)</span>
                  </label>
                  <label className={styles.checkboxLine}>
                    <input
                      type="checkbox"
                      checked={config.includeDependabot}
                      onChange={(e) =>
                        setConfig((p) => ({...p, includeDependabot: e.target.checked}))
                      }
                    />
                    <span>Grouped weekly Dependabot</span>
                  </label>
                </div>
              </fieldset>
            </section>

            <aside className={styles.previewPane} aria-label="Live project preview and download">
              <div className={styles.previewCard}>
                <div className={styles.previewHeader}>
                  <div>
                    <h2 className={styles.sectionTitle}>Live File Preview</h2>
                    <span className={styles.muted}>
                      {fileNames.length} files · {config.buildSystem === 'maven' ? 'Maven' : 'Gradle'} · JDK {config.javaVersion}
                    </span>
                  </div>
                  <div className={styles.previewActions}>
                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={generateProject}
                      disabled={generating || hasValidationErrors}
                    >
                      {generating ? 'Generating...' : 'Download ZIP'}
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() =>
                        copyText(
                          'Shareable URL',
                          typeof window !== 'undefined' ? window.location.href : '',
                        )
                      }
                    >
                      Share Link
                    </button>
                    <button
                      type="button"
                      className={styles.secondaryButton}
                      onClick={() => copyText('CLI quickstart', buildQuickstartCliSnippet(config))}
                    >
                      Copy CLI
                    </button>
                    <button type="button" className={styles.secondaryButton} onClick={resetGenerator}>
                      Reset
                    </button>
                  </div>
                </div>

                {actionStatus ? (
                  <p className={styles.statusBanner} role="status" aria-live="polite">
                    {actionStatus}
                  </p>
                ) : null}

                {generationError ? (
                  <section className={styles.errorMessage} role="alert" ref={feedbackRef} tabIndex={-1}>
                    <h3>We could not generate your project</h3>
                    <p>{generationError}</p>
                    <button type="button" className={styles.primaryButton} onClick={generateProject}>
                      Retry
                    </button>
                  </section>
                ) : null}

                {generatedCount !== null ? (
                  <section className={styles.successBanner} aria-live="polite" ref={feedbackRef} tabIndex={-1}>
                    <strong>Project Generated Successfully</strong> ({generatedCount} files in{' '}
                    <code>{config.artifactId}.zip</code>)
                  </section>
                ) : null}

                <div className={styles.previewSplit}>
                  <nav className={styles.fileTree} aria-label="Generated project files">
                    {fileNames.map((filePath) => (
                      <button
                        key={filePath}
                        type="button"
                        className={`${styles.fileTreeItem} ${effectiveSelectedFile === filePath ? styles.fileTreeActive : ''}`}
                        onClick={() => setSelectedFile(filePath)}
                      >
                        {filePath}
                      </button>
                    ))}
                  </nav>

                  <div className={styles.codePreviewBox}>
                    <div className={styles.codePreviewBar}>
                      <code>{effectiveSelectedFile}</code>
                      <button
                        type="button"
                        className={styles.copyFileBtn}
                        onClick={() =>
                          copyText(effectiveSelectedFile, generatedFiles[effectiveSelectedFile] || '')
                        }
                      >
                        Copy file
                      </button>
                    </div>
                    <pre
                      className={styles.codePre}
                      tabIndex={0}
                      role="region"
                      aria-label={`Code preview for ${effectiveSelectedFile}`}
                    >
                      <code>{generatedFiles[effectiveSelectedFile] || ''}</code>
                    </pre>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {generating && (
        <div className={styles.generationOverlay} role="status" aria-live="polite" aria-label="Generating project">
          <div className={styles.generationContent}>
            <strong>Generating your project</strong>
            <span>Bundling offline ZIP archive...</span>
          </div>
        </div>
      )}
    </Layout>
  );
}
