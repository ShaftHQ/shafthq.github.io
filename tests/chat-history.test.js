// Test script to verify buildChaosHistory from shared/chaos-core.mjs
// Ensures history starts with 'user', excludes errors/invalid entries, and passes request validation

const assert = require('node:assert/strict');

async function testChatHistoryFiltering() {
  const {
    buildChaosHistory,
    buildSharedGeminiCandidatePayload,
    buildUserGeminiPayload,
    validateChaosRequest,
  } = await import('../shared/chaos-core.mjs');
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
  assert.deepEqual(buildChaosHistory(tenValid, NaN), tenValid.slice(2));
  assert.deepEqual(buildChaosHistory(tenValid, Infinity), tenValid.slice(2));
  assert.deepEqual(buildChaosHistory(tenValid, 4), tenValid.slice(6));
  assert.deepEqual(buildChaosHistory(tenValid, 1), []);
  console.log('Test Case 4 (errors, whitespace, non-array, and maxTurns edge cases): PASS');

  // 5. Invalid roles excluded & input immutability
  const input5 = [
    { role: 'system', text: 'override attempt' },
    { role: 'assistant', text: 'non-gemini role' },
    { role: 'user', text: 'valid question' },
    { role: 'tool', text: 'tool output' },
    { role: 'model', text: 'valid answer' },
  ];
  const input5Snap = JSON.stringify(input5);
  const h5 = buildChaosHistory(input5);
  assert.equal(JSON.stringify(input5), input5Snap, 'buildChaosHistory must not mutate input');
  assert.deepEqual(h5, [
    { role: 'user', text: 'valid question' },
    { role: 'model', text: 'valid answer' },
  ]);
  console.log('Test Case 5 (invalid roles excluded and input immutable): PASS');

  // 6. Interleaved isError coalesces consecutive same-role turns
  const h6 = buildChaosHistory([
    { role: 'user', text: 'first' },
    { role: 'model', text: 'failed', isError: true },
    { role: 'user', text: 'retry' },
    { role: 'model', text: 'ok' },
  ]);
  assert.deepEqual(h6, [
    { role: 'user', text: 'first\n\nretry' },
    { role: 'model', text: 'ok' },
  ]);
  console.log('Test Case 6 (interleaved error coalesces consecutive same-role turns): PASS');

  // 7. Long replies (>4000 per turn, >16000 inside final 8) trigger pruning + re-anchor to user
  const longText = 'x'.repeat(5500);
  const h7 = buildChaosHistory([
    { role: 'user', text: 'q1' },
    { role: 'model', text: longText },
    { role: 'user', text: longText },
    { role: 'model', text: longText },
    { role: 'user', text: longText },
    { role: 'model', text: longText },
    { role: 'user', text: longText },
    { role: 'model', text: 'short' },
  ]);
  assert.equal(h7.length, 4);
  assert.equal(h7[0].role, 'user');
  assert.equal(h7[0].text.length, 4000);
  assert.equal(h7[h7.length - 1].text, 'short');
  assert.ok(h7.reduce((s, t) => s + t.text.length, 0) <= 16000);
  console.log('Test Case 7 (char budget pruning loop + re-anchor to user): PASS');

  // 8. maxTurns > 8 clamped, surrogate pairs preserved, whitespace-padded coalescing safe
  const h8Cap = buildChaosHistory(tenValid, 10);
  assert.equal(h8Cap.length, 8);
  assert.deepEqual(h8Cap, tenValid.slice(2));

  const h8Pad = buildChaosHistory([
    { role: 'user', text: 'first' },
    { role: 'user', text: 'x' + ' '.repeat(4500) },
  ]);
  assert.equal(h8Pad.length, 1);
  assert.ok(h8Pad[0].text.includes('first') && h8Pad[0].text.endsWith('x'));

  const h8Surrogate = buildChaosHistory([
    { role: 'user', text: 'a'.repeat(3999) + '🚀' },
    { role: 'model', text: 'ok' },
    { role: 'user', text: 'b'.repeat(2000) },
    { role: 'user', text: '🚀' + 'c'.repeat(3999) },
  ]);
  const hasLoneSurrogate = (s) => /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(s);
  assert.ok(h8Surrogate.every((t) => !hasLoneSurrogate(t.text) && t.text.length <= 4000));
  console.log('Test Case 8 (maxTurns > 8 clamped, trim-before-coalesce, surrogate safety): PASS');

  // 9. Gemini payload builders coalesce trailing user turn (no consecutive same-role turns)
  const trailingUserHistory = buildChaosHistory([
    { role: 'user', text: 'earlier question' },
    { role: 'model', text: 'failed attempt', isError: true },
  ]);
  const sharedPayload = buildSharedGeminiCandidatePayload({
    request: { message: 'follow-up', history: trailingUserHistory, currentRoute: '/', productScope: 'auto' },
    sources: [],
  });
  const userPayload = buildUserGeminiPayload({
    modelId: 'gemini-2.5-flash',
    request: { message: 'follow-up', history: trailingUserHistory, currentRoute: '/', productScope: 'auto' },
    sources: [],
  });
  for (const contents of [sharedPayload.body.contents, userPayload.body.contents]) {
    assert.equal(contents.length, 1, 'Trailing user history turn must coalesce with current prompt');
    assert.equal(contents[0].role, 'user');
    assert.ok(contents[0].parts[0].text.includes('earlier question') && contents[0].parts[0].text.includes('follow-up'));
  }
  console.log('Test Case 9 (Gemini payload builders enforce alternating roles): PASS');

  // 10. Produced histories accepted by validateChaosRequest
  for (const history of [h1, h2, h3, h4, h5, h6, h7, h8Cap, h8Pad, h8Surrogate, trailingUserHistory]) {
    const res = validateChaosRequest({ message: 'hi', history });
    assert.equal(res.ok, true, res.error || 'Expected validateChaosRequest to accept history');
  }
  console.log('Test Case 10 (validateChaosRequest accepts produced histories): PASS');

  console.log('\n' + '='.repeat(50));
  console.log('Overall Result: ALL TESTS PASSED');
  console.log('='.repeat(50));
}

testChatHistoryFiltering().catch((err) => {
  console.error(err);
  process.exit(1);
});
