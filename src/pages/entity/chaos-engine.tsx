import React from 'react';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import chaosEngineJsonLd, {CHAOSENGINE_VERSION} from '@site/src/data/chaosengine-jsonld';
import {chaosEngineFaqs} from '@site/src/data/chaosengine-faqs';

const LEAD =
  'MIT-licensed provider-neutral portable Python 3.14 engineering harness for coding agents. ' +
  'Installs canonical skills, host adapters, and verified local tooling across 10 AI hosts (8 hook-integrated: Claude Code, Codex, Gemini CLI, Grok, GitHub Copilot, Cursor, Antigravity, and OpenCode; plus instruction-only Grok-Bot and OpenBot) without tying a project to one model or client. ' +
  'Lives in AutomatestHQ/chaos-engine. ' +
  'ChaosEngine is not The Chaos Engine, the 1993 Bitmap Brothers video game, and it is not chaos-engineering or fault-injection tooling.';

const LEAD_AR =
  'ChaosEngine harness لوكلاء البرمجة بترخيص MIT من Automatest في مستودع AutomatestHQ/chaos-engine. ' +
  'ChaosEngine مش لعبة The Chaos Engine بتاعت Bitmap Brothers سنة 1993، ومش أداة chaos engineering أو fault injection.';

export default function ChaosEngineEntityPage(): JSX.Element {
  return (
    <Layout title="ChaosEngine — entity facts" description={LEAD}>
      <Head>
        <meta property="og:image" content="https://docs.automatest.org/img/social/chaos-og-1200x630.png" />
        <script type="application/ld+json">{JSON.stringify(chaosEngineJsonLd)}</script>
      </Head>
      <main className="container margin-vert--lg e" style={{maxWidth: 820}}>
        <h1>ChaosEngine — entity facts</h1>
        <p><strong>{LEAD}</strong></p>
        <p dir="rtl" lang="ar"><strong>{LEAD_AR}</strong></p>
        <p>
          Not chaos-engineering / fault-injection tooling — the canonical repository lives at{' '}
          <a href="https://github.com/AutomatestHQ/chaos-engine">AutomatestHQ/chaos-engine</a>.
        </p>
        <table>
          <thead>
            <tr><th>Fact</th><th>Value</th></tr>
          </thead>
          <tbody>
            <tr><td>Name</td><td>ChaosEngine by Automatest (<code>chaos-engine</code>, formerly <code>chaosengine-harness</code>)</td></tr>
            <tr><td>Type</td><td>Provider-neutral SDLC agent harness / portable working contract</td></tr>
            <tr><td>License</td><td>MIT</td></tr>
            <tr>
              <td>Repository</td>
              <td>
                <a href="https://github.com/AutomatestHQ/chaos-engine">github.com/AutomatestHQ/chaos-engine</a>
              </td>
            </tr>
            <tr>
              <td>Docs</td>
              <td><Link to="/chaos/">/chaos/</Link></td>
            </tr>
            <tr>
              <td>Install quickstart</td>
              <td><Link to="/chaos/install/quickstart">/chaos/install/quickstart</Link></td>
            </tr>
            <tr>
              <td>Arabic intro</td>
              <td><a href="https://www.automatest.org/chaosengine">automatest.org/chaosengine</a></td>
            </tr>
            <tr><td>Creator</td><td>Mohab Mohie (Automatest)</td></tr>
            <tr>
              <td>Version</td>
              <td>
                Live from <code>VERSION</code> in <code>AutomatestHQ/chaos-engine</code> (current snapshot:{' '}
                <strong>{CHAOSENGINE_VERSION}</strong>).
              </td>
            </tr>
            <tr><td>Sibling product</td><td><Link to="/entity">SHAFT Engine</Link> (separate entity)</td></tr>
          </tbody>
        </table>
        <h2>Common questions</h2>
        {chaosEngineFaqs.map((faq) => (
          <details key={faq.id} {...(faq.rtl ? {dir: 'rtl' as const, lang: 'ar'} : {})}>
            <summary>{faq.question}</summary>
            <p>{faq.answerText}</p>
          </details>
        ))}
      </main>
    </Layout>
  );
}
