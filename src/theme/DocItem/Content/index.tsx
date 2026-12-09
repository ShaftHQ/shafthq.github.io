import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {useDoc} from '@docusaurus/plugin-content-docs/client';
import Content from '@theme-original/DocItem/Content';

function markdownHref(permalink: string): string {
  const trimmed = permalink.replace(/\/+$/, '');
  return `/md${trimmed || '/index'}.md`;
}

export default function DocItemContent(props: {children: ReactNode}): ReactNode {
  const {metadata} = useDoc();
  const mdHref = markdownHref(metadata.permalink);
  const isChaos = metadata.permalink.startsWith('/chaos');
  const isMaintainer = metadata.permalink.startsWith('/docs/maintainers');
  const llmsHref = isChaos ? '/chaos/llms.txt' : isMaintainer ? '/llms.txt' : '/shaft/llms.txt';
  const fallbackHref = isChaos
    ? '/chaos/walkthroughs/first-5-minutes'
    : isMaintainer
      ? '/docs/maintainers/overview'
      : '/shaft/journeys';
  const fallbackLabel = isChaos
    ? 'ChaosEngine walkthrough'
    : isMaintainer
      ? 'Maintainer overview'
      : 'Choose a path';
  const audienceLine = isChaos
    ? 'For engineers and coding agents using ChaosEngine.'
    : isMaintainer
      ? 'ShaftHQ maintainer runbooks and site operations.'
      : 'For engineers and coding agents using SHAFT.';
  const next = metadata.next;
  const docId = metadata.id;
  const background = docId.startsWith('features/')
    || docId.endsWith('flakiness')
    || docId.endsWith('how-it-works')
    || docId === 'agentic/overview';

  return (
    <>
      <nav className="doc-orientation" aria-label="Page orientation" data-testid="doc-orientation">
        {background ? (
          <p>
            This page explains behavior. It is not a setup path.{' '}
            <Link to={fallbackHref}>{fallbackLabel}</Link> when you want the steps.
          </p>
        ) : null}
        <p>
          <strong>{metadata.title}.</strong> {metadata.description}
        </p>
        <p>
          {audienceLine}{' '}
          {next ? (
            <Link to={next.permalink}>Next: {next.title}</Link>
          ) : (
            <Link to={fallbackHref}>Back to {fallbackLabel}</Link>
          )}
        </p>
        <p className="doc-agent-pointer">
          Agents: fetch <a href={llmsHref}>{llmsHref}</a> or this page as Markdown at <a href={mdHref}>{mdHref}</a>.
          Each heading on this page stands alone; cite its anchor.
        </p>
      </nav>
      <Content {...props} />
    </>
  );
}
