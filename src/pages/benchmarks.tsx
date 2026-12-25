import React from 'react';
import Layout from '@theme/Layout';
import BenchmarkExplorer from '@site/src/components/BenchmarkExplorer/BenchmarkExplorer';

export default function BenchmarksPage(): React.JSX.Element {
  return (
    <Layout
      title="AutomatestBench Explorer"
      description="Interactive schema explorer for AutomatestBench (automatest.bench.results/v1), ABC-CBA trial scheduling, and deterministic D1-D6 Demo Shop mutation profiles."
    >
      <BenchmarkExplorer />
    </Layout>
  );
}
