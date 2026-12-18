import React from 'react';
import CodeBlock from '@theme/CodeBlock';
import releases from '@site/src/data/releases.json';
import snippets from '@site/src/data/snippets.json';
export {McpApplications} from './McpApplications';

export function EngineDependencies(): JSX.Element {
  return (
    <CodeBlock language="xml">{`<dependencyManagement>
  <dependencies>
    <dependency>
      <groupId>io.github.shafthq</groupId>
      <artifactId>shaft-bom</artifactId>
      <version>${releases.engineVersion}</version>
      <type>pom</type>
      <scope>import</scope>
    </dependency>
  </dependencies>
</dependencyManagement>

<dependencies>
  <dependency>
    <groupId>io.github.shafthq</groupId>
    <artifactId>shaft-engine</artifactId>
  </dependency>
</dependencies>`}</CodeBlock>
  );
}

export function MigrationDependencies(): JSX.Element {
  return (
    <>
      <p>Before:</p>
      <CodeBlock language="xml">{`<dependency>
  <groupId>io.github.shafthq</groupId>
  <artifactId>SHAFT_ENGINE</artifactId>
  <version>&lt;legacy-version&gt;</version>
</dependency>`}</CodeBlock>
      <p>After:</p>
      <EngineDependencies />
    </>
  );
}

export function HealCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.heal}</CodeBlock>;
}

export function DoctorCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.doctor ?? 'shaft-cli doctor env --stateless --json'}</CodeBlock>;
}

export function FirstRunCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.firstRunCommand}</CodeBlock>;
}

export function ReflectionReceiptCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.reflectionReceiptCommand}</CodeBlock>;
}

export function ChaosInstallCommands(): JSX.Element {
  return (
    <>
      <CodeBlock language="bash" title="macOS and Linux">
        {snippets.chaosEngineInstall.posix}
      </CodeBlock>
      <CodeBlock language="powershell" title="Windows PowerShell">
        {snippets.chaosEngineInstall.windows}
      </CodeBlock>
    </>
  );
}

export function ChaosEngineOperatorCommands(): JSX.Element {
  return (
    <>
      <CodeBlock language="powershell" title="Windows">
        {snippets.chaosEngineOperatorCommands.windows}
      </CodeBlock>
      <CodeBlock language="bash" title="macOS and Linux">
        {snippets.chaosEngineOperatorCommands.posix}
      </CodeBlock>
    </>
  );
}

export function FirstRunNoOpenCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.firstRunNoOpenCommand}</CodeBlock>;
}

export function SourceCodeAttachmentCommand(): JSX.Element {
  return <CodeBlock language="bash">{snippets.sourceCodeAttachmentCommand}</CodeBlock>;
}

export function BrowserSelectionProperties(): JSX.Element {
  return (
    <CodeBlock language="properties" title="src/main/resources/properties/custom.properties">
      {snippets.browserSelectionProperties}
    </CodeBlock>
  );
}

export function LighthouseSetupCommands(): JSX.Element {
  return (
    <CodeBlock language="bash" title="Prepare managed Lighthouse">
      {snippets.lighthouseSetupCommands}
    </CodeBlock>
  );
}

export function AndroidSetupCommands(): JSX.Element {
  return (
    <CodeBlock language="bash" title="Prepare and run managed Android">
      {snippets.androidSetupCommands}
    </CodeBlock>
  );
}

export function PlaywrightSetupCommands(): JSX.Element {
  return (
    <CodeBlock language="bash" title="Prepare managed Playwright browsers">
      {snippets.playwrightSetupCommands}
    </CodeBlock>
  );
}

export function ManagedLocalAiSetupCommands(): JSX.Element {
  return (
    <CodeBlock language="bash" title="Review and install managed local AI">
      {snippets.managedLocalAiSetupCommands}
    </CodeBlock>
  );
}

export function AllureReportPath(): JSX.Element {
  return <code>{snippets.allureReportPath}</code>;
}

export function GitHubStarLink(): JSX.Element {
  return (
    <a href={snippets.githubRepository} target="_blank" rel="noreferrer">
      Star SHAFT on GitHub
    </a>
  );
}

export function SkillsInstallerCommands(): JSX.Element {
  return (
    <>
      <CodeBlock language="powershell" title="Windows">
        {snippets.skillsInstaller.windows}
      </CodeBlock>
      <CodeBlock language="bash" title="macOS and Linux">
        {snippets.skillsInstaller.posix}
      </CodeBlock>
    </>
  );
}

export function ReleaseFacts(): JSX.Element {
  return (
    <ul>
      <li>SHAFT Engine: <code>{releases.engineVersion}</code></li>
      <li>Java: <code>{releases.javaVersion}</code></li>
      <li>Maven: <code>{releases.mavenVersion}+</code></li>
    </ul>
  );
}
