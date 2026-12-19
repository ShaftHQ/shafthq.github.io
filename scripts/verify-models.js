#!/usr/bin/env node

/**
 * Prints the live shared free-tier Gemini model fallback chain from
 * shared/chaos-core.mjs so verification output never drifts from runtime code.
 */
(async () => {
  const { SHARED_FREE_TIER_GEMINI_MODELS } = await import('../shared/chaos-core.mjs');
  if (!Array.isArray(SHARED_FREE_TIER_GEMINI_MODELS) || SHARED_FREE_TIER_GEMINI_MODELS.length === 0) {
    throw new Error('SHARED_FREE_TIER_GEMINI_MODELS is missing or empty in shared/chaos-core.mjs');
  }

  console.log('='.repeat(70));
  console.log('CHAOSDOCK SHARED GEMINI MODEL FALLBACK CONFIGURATION');
  console.log('='.repeat(70));
  console.log('\nConfigured shared free-tier Gemini models (from shared/chaos-core.mjs):\n');

  SHARED_FREE_TIER_GEMINI_MODELS.forEach((model, index) => {
    const label = index === 0 ? 'Primary' : index === 1 ? 'Secondary' : `Fallback ${index - 1}`;
    console.log(`  ${index + 1}. ${label.padEnd(12)} : ${model}`);
  });

  console.log('\nHow it works:');
  console.log('  - worker/index.js tries each model in order on retryable upstream errors.');
  console.log('  - Rate limits depend on the active Google AI Studio project quota.');
  console.log('\n' + '='.repeat(70));
  console.log(`Verified ${SHARED_FREE_TIER_GEMINI_MODELS.length} model(s) from shared/chaos-core.mjs`);
  console.log('='.repeat(70));
})().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exit(1);
});
