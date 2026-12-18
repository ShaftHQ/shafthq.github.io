import assert from 'node:assert/strict';
import {scanRepoCliParity, validateCliSnippet} from '../scripts/check-cli-parity.mjs';

const validSnippets = [
  'shaft-cli properties validate --stateless --json',
  'shaft-cli doctor env --stdio-ok --json',
  'shaft-cli triage --dir target/allure-results --json',
  'shaft-cli healer propose repositoryRoot=. --stdio-ok',
  'shaft-cli dashboard --self-test --json',
  'shaft-cli tools --json',
  'shaft-cli call doctor_propose_healed_locator',
  'shaft-cli browser navigate url="https://docs.automatest.org/" --session checkout --auto-session --headless',
  'shaft-cli setup status --profile LOCAL_AI --mode MANAGED',
];

for (const cmd of validSnippets) {
  const res = validateCliSnippet(cmd);
  assert.equal(res.ok, true, `Expected valid snippet "${cmd}", got: ${res.reason}`);
}

const invalidSnippets = [
  'shaft-cli --stateless doctor --json',
  'shaft-cli --stateless triage',
  'shaft-cli doctor --stateless --json',
  'shaft-cli heal --apply',
  'shaft-cli doctor --json',
  'shaft-cli call playwright_click',
  'shaft-cli call --json playwright_click',
  'shaft-cli boguscmd --json',
];

for (const cmd of invalidSnippets) {
  const res = validateCliSnippet(cmd);
  assert.equal(res.ok, false, `Expected invalid snippet "${cmd}" to fail validation`);
}

const repoResult = scanRepoCliParity();
assert.equal(repoResult.ok, true, `Repo CLI parity failed:\n${repoResult.errors.join('\n')}`);
assert.ok(repoResult.checkedSnippets > 20, 'Expected at least 20 shaft-cli snippets in repo scan');

console.log(`CLI parity unit & repo tests passed (${repoResult.checkedSnippets} snippets).`);
