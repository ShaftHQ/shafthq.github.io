import React from 'react';
import Layout from '@theme/Layout';
import MaturityDiagnostic from '@site/src/components/MaturityDiagnostic/MaturityDiagnostic';

export default function MaturityAssessmentPage(): React.JSX.Element {
  return (
    <Layout
      title="QA Maturity & ROI Diagnostic"
      description="Client-side Human-to-Leviathan QA maturity assessment, transparent ROI capacity calculator, and downloadable engineering action plan for SHAFT Engine and ChaosEngine."
    >
      <MaturityDiagnostic />
    </Layout>
  );
}
