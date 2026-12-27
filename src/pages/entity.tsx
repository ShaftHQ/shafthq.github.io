import React from 'react';
import Head from '@docusaurus/Head';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import projectSignals from '@site/src/data/project-signals.json';
import {getPortalFaqs} from '@site/src/data/homepage-faqs';

/**
 * GEO entity facts page for SHAFT Engine (SEO/AEO/GEO pilot2).
 * Star/release numbers prefer live badges; committed signals shown as fallback baseline.
 */
export default function EntityPage(): JSX.Element {
  const faqs = getPortalFaqs(projectSignals);
  return (
    <Layout
      title="SHAFT Engine entity facts"
      description="Entity facts for SHAFT Engine: MIT-licensed open-source Java test automation for web, mobile, API, CLI, database, and desktop.">
      <Head>
        <meta property="og:image" content="https://docs.automatest.org/img/social/entity-og-1200x630.png" />
      </Head>
      <main className="container margin-vert--lg e" data-testid="entity-main">
        <Heading as="h1">SHAFT Engine: entity facts</Heading>
        <p>
          <strong>SHAFT Engine</strong> (also <strong>SHAFT</strong>, <strong>SHAFT_ENGINE</strong>, Maven{' '}
          <code>io.github.shafthq:shaft-engine</code>) is an MIT-licensed open-source Java test automation engine for web,
          mobile, API, CLI, database, and desktop testing. Drivers, waits, and evidence are handled; every run ends in an
          Allure report.
        </p>
        <table>
          <thead>
            <tr>
              <th>Fact</th>
              <th>Value</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Creator</td>
              <td>Mohab Mohie, Founder and CEO of Automatest; created SHAFT_ENGINE and ChaosEngine</td>
              <td>
                <Link to="/blog/welcome">Welcome</Link> (author title: SHAFT_Engine creator); Maven Central developers
              </td>
            </tr>
            <tr>
              <td>Organization</td>
              <td>Automatest (AutomatestHQ)</td>
              <td>
                <a href="https://github.com/AutomatestHQ" target="_blank" rel="noreferrer">
                  https://github.com/AutomatestHQ
                </a>
              </td>
            </tr>
            <tr>
              <td>User guide</td>
              <td>
                <a href="https://docs.automatest.org/">https://docs.automatest.org/</a>
              </td>
              <td>live canonical</td>
            </tr>
            <tr>
              <td>Product page</td>
              <td>
                <a href="https://www.automatest.org/shaft-engine">automatest.org/shaft-engine</a>
              </td>
              <td>cross-portal hub</td>
            </tr>
            <tr>
              <td>Source repo</td>
              <td>
                <a href="https://github.com/AutomatestHQ/shaft" target="_blank" rel="noreferrer">
                  https://github.com/AutomatestHQ/shaft
                </a>
              </td>
              <td>GitHub</td>
            </tr>
            <tr>
              <td>License</td>
              <td>MIT</td>
              <td>GitHub API license.spdx_id</td>
            </tr>
            <tr>
              <td>Java baseline</td>
              <td>{projectSignals.javaVersion}</td>
              <td>
                <Link to="/shaft/install/maven-and-jdk25">Installation</Link> / project-signals
              </td>
            </tr>
            <tr>
              <td>Selenium ecosystem</td>
              <td>Listed under frameworks</td>
              <td>
                <a href="https://www.selenium.dev/ecosystem/#frameworks" target="_blank" rel="noreferrer">
                  selenium.dev/ecosystem/#frameworks
                </a>
              </td>
            </tr>
            <tr>
              <td>Stars</td>
              <td>
                <a href="https://img.shields.io/github/stars/AutomatestHQ/shaft" target="_blank" rel="noreferrer">
                  GitHub stargazers badge
                </a>
                {' '}
                (committed baseline {projectSignals.stars.toLocaleString('en-US')}; live badge preferred)
              </td>
              <td>GitHub API</td>
            </tr>
            <tr>
              <td>Latest release</td>
              <td>
                <a href="https://github.com/AutomatestHQ/shaft/releases/latest" target="_blank" rel="noreferrer">
                  Releases
                </a>
                {' '}
                (committed baseline {projectSignals.engineVersion}; live release preferred)
              </td>
              <td>GitHub Releases / Maven Central</td>
            </tr>
          </tbody>
        </table>

        <Heading as="h2">Common questions</Heading>
        <div>
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answerText}</p>
            </details>
          ))}
        </div>
      </main>
    </Layout>
  );
}
