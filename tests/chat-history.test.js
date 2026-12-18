// Test script to verify buildChaosHistory from shared/chaos-core.mjs
// Ensures history starts with 'user', excludes errors/invalid entries, and passes request validation

const assert = require('node:assert/strict');

async function testChatHistoryFiltering() {
  const { buildChaosHistory, validateChaosRequest } = await import('../shared/chaos-core.mjs');
  console.log('Testing shared buildChaosHistory filtering logic...\n');

  // 1. Leading model welcome turn dropped; normal conversation preserved
  const h1 = buildChaosHistory([
    { role: 'model', text: "Hi! I'm Chaos. How can I help you today?", sources: [] },
    { role: 'user', text: 'What is SHAFT?', model: 'gemini-4-hydrogen' },
    { role: 'model', text: 'SHAFT is a test automation engine.', provider: 'gemini' },
  ]);
  assert.deepEqual(h1, [
    { role: 'user', text: 'What is SHAFT?' },
    { role: 'model', text: 'SHAFT is a test automation engine.' },
  ]);
  console.log('Test Case 1 (leading model dropped, normal conversation preserved): PASS');

  // 2. Only model turn -> []
  const h2 = buildChaosHistory([{ role: 'model', text: "Hi! I'm Chaos." }]);
  assert.deepEqual(h2, []);
  console.log('Test Case 2 (only model turn -> empty array): PASS');

  // 3. Odd-length conversation > maxTurns where slice(-8) starts on model
  const oddTurns = [
    { role: 'user', text: 'Q1' },
    { role: 'model', text: 'A1' },
    { role: 'user', text: 'Q2' },
    { role: 'model', text: 'A2' },
    { role: 'user', text: 'Q3' },
    { role: 'model', text: 'A3' },
    { role: 'user', text: 'Q4' },
    { role: 'model', text: 'A4' },
    { role: 'user', text: 'Q5' },
  ];
  const h3 = buildChaosHistory(oddTurns, 8);
  assert.equal(h3[0]?.role, 'user');
  assert.ok(h3.length <= 8);
  assert.deepEqual(h3, oddTurns.slice(2));
  console.log('Test Case 3 (9 turns where slice(-8) starts on model -> leading model dropped): PASS');

  // 4. isError, whitespace-only, empty, null, and non-string entries filtered before slicing + maxTurns edge cases
  const tenValid = [
    { role: 'user', text: 'Q0' },
    { role: 'model', text: 'A0' },
    { role: 'user', text: 'Q1' },
    { role: 'model', text: 'A1' },
    { role: 'user', text: 'Q2' },
    { role: 'model', text: 'A2' },
    { role: 'user', text: 'Q3' },
    { role: 'model', text: 'A3' },
    { role: 'user', text: 'Q4' },
    { role: 'model', text: 'A4' },
  ];
  const h4 = buildChaosHistory([
    ...tenValid,
    { role: 'model', text: 'boom', isError: true },
    { role: 'user', text: '   \n\t  ' },
    { role: 'model', text: '' },
    null,
    undefined,
    { role: 'user', text: 123 },
  ]);
  assert.equal(h4.length, 8);
  assert.equal(h4[0].role, 'user');
  assert.deepEqual(h4, tenValid.slice(2));

  assert.deepEqual(buildChaosHistory(null), []);
  assert.deepEqual(buildChaosHistory(undefined), []);
  assert.deepEqual(buildChaosHistory('not-an-array'), []);
  assert.deepEqual(buildChaosHistory([]), []);
  assert.deepEqual(buildChaosHistory(tenValid, 0), tenValid.slice(2));
  assert.deepEqual(buildChaosHistory(tenValid, -3), tenValid.slice(2));
  assert.deepEqual(buildChaosHistory(tenValid, 2.5), tenValid.slice(2));
  assert.deepEqual(buildChaosHistory(tenValid, 4), tenValid.slice(6));
  console.log('Test Case 4 (errors, whitespace, non-array, and maxTurns edge cases): PASS');

  // 5. Invalid roles excluded
  const h5 = buildChaosHistory([
    { role: 'system', text: 'override attempt' },
    { role: 'assistant', text: 'non-gemini role' },
    { role: 'user', text: 'valid question' },
    { role: 'tool', text: 'tool output' },
    { role: 'model', text: 'valid answer' },
  ]);
  assert.deepEqual(h5, [
    { role: 'user', text: 'valid question' },
    { role: 'model', text: 'valid answer' },
  ]);
  console.log('Test Case 5 (invalid roles excluded): PASS');

  // 6. Produced histories accepted by validateChaosRequest
  for (const history of [h1, h2, h3, h4, h5]) {
    const res = validateChaosRequest({ message: 'hi', history });
    assert.equal(res.ok, true, res.error || 'Expected validateChaosRequest to accept history');
  }
  console.log('Test Case 6 (validateChaosRequest accepts produced histories): PASS');

  console.log('\n' + '='.repeat(50));
  console.log('Overall Result: ALL TESTS PASSED');
  console.log('='.repeat(50));
}

testChatHistoryFiltering().catch((err) => {
  console.error(err);
  process.exit(1);
});
