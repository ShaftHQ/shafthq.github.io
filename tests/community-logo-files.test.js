// assert-justified: Wave 1 (#1225) replaces the old SHAFT-only landing community grid; asset contrast checks remain active on static/img/community/.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

const communityDir = path.join(root, 'static', 'img', 'community');
const files = fs.readdirSync(communityDir).filter((f) => !f.startsWith('.'));
assert(files.length >= 20, `expected community logo assets, got ${files.length}`);
for (const file of files) {
  const full = path.join(communityDir, file);
  assert(fs.statSync(full).size > 80, `${file} is empty`);
  assert(!file.endsWith('.ico'), `${file} is a favicon, not a readable mark`);
}
const salt = fs.readFileSync(path.join(communityDir, 'salt-bank.svg'), 'utf8');
assert(!salt.includes('#102a31'), 'Salt Bank must not sit on the deep plate');
assert(!salt.includes('#7BFD80'), 'Salt Bank gradient must not use the pale green that disappears on white');

console.log('community-logo-files.test.js: OK');
