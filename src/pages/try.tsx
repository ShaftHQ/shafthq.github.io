import React from 'react';
import Layout from '@theme/Layout';
import TrySandbox from '@site/src/components/TrySandbox/TrySandbox';

export default function TryPage(): React.JSX.Element {
  return (
    <Layout
      title="Try Automatest in 3 Minutes"
      description="Interactive OS and stack quickstart generator for running Automatest Demo Shop, SHAFT Engine, ChaosEngine, and loopback ChaosHub evaluation locally."
    >
      <TrySandbox />
    </Layout>
  );
}
