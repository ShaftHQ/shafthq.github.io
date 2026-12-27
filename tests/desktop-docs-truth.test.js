import {readFileSync} from 'fs';
import {fileURLToPath} from 'url';

const root = fileURLToPath(new URL('..', import.meta.url));

function read(rel) {
  return readFileSync(new URL(rel, `file://${root}/`), 'utf8');
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const runbooks = read('docs-chaos/guides/live-desktop-runbooks.mdx');
const architecture = read('docs-chaos/reference/desktop-architecture-and-safety.mdx');
const shaft = read('docs-shaft/guides/desktop-live-capture.mdx');
const light = read('static/img/diagrams/chaos-5-role-routing-light.svg');
const dark = read('static/img/diagrams/chaos-5-role-routing-dark.svg');
const pages = [runbooks, architecture, shaft, light, dark].join('\n');

assert(runbooks.includes('./chaos-control doctor --json'), 'runbooks must document shipped chaos-control doctor');
assert(
  runbooks.includes('python3 addons/chaos-control-playbooks/scripts/chaos_ctl.py doctor --json'),
  'runbooks must document shipped chaos-control-playbooks addon doctor path',
);
assert(
  !runbooks.includes('addons/chaos-control/scripts/chaos_ctl.py'),
  'runbooks must not reference retired addons/chaos-control/scripts/chaos_ctl.py path',
);
assert(runbooks.includes('python3 tool.py mcp --connect-preset chaos-control-live'), 'runbooks must document shipped ChaosEngine connect preset');
assert(runbooks.includes('python3 mcp_server.py --slot desktop'), 'runbooks must document shipped ChaosControl MCP server');
assert(runbooks.includes('RECORD_AUDIO'), 'runbooks must document the shipped ChaosTerminal PTT permission gate');
assert(runbooks.includes('wayland_portal_restore.token'), 'runbooks must name the shipped Wayland token file');
assert(runbooks.includes('chaos-control bench --json'), 'runbooks must document shipped chaos-control bench --json');
assert(runbooks.includes('desktop-agent/capture_driver.py'), 'runbooks must document shipped capture_driver.py');
for (const backend of ['x11-mit-shm', 'wayland-pipewire', 'win32-dib', 'screencapturekit', 'WDA_EXCLUDEFROMCAPTURE', 'SCContentFilter']) {
  assert(runbooks.includes(backend), `runbooks must document shipped capture backend token ${backend}`);
}
assert(
  runbooks.includes('versionName=4.0.3') && runbooks.includes('versionCode=38') && runbooks.includes('ChaosControl v4.1'),
  'runbooks must clarify Android APK versionName=4.0.3 / versionCode=38 vs ChaosControl v4.1 contract',
);
assert(
  runbooks.includes('chaos-control mcp --connect <host>') && runbooks.includes('cmd_mcp'),
  'runbooks must document shipped chaos-control mcp --connect <host>',
);
assert(
  runbooks.includes('shaft-cli doctor desktop-bench') && runbooks.includes('shaft.desktop-bench/v1'),
  'runbooks must document shipped shaft-cli doctor desktop-bench report',
);
assert(!runbooks.includes('Planned / Roadmap'), 'runbooks must not keep stale Planned / Roadmap labels for shipped #79/#8514 features');
assert(!shaft.includes('Planned / Roadmap'), 'shaft desktop page must not keep stale Planned / Roadmap labels for shipped #79/#8514 features');
assert(
  shaft.includes('shaft-cli doctor desktop-bench') && shaft.includes('shaft.desktop-bench/v1'),
  'shaft desktop page must document shipped shaft-cli doctor desktop-bench',
);
assert(shaft.includes('desktop-agent/capture_driver.py'), 'shaft desktop page must reference shipped capture_driver.py');
assert(architecture.includes('tier3_norm_coords'), 'architecture must document the shipped third playbook tier');
assert(architecture.includes('ADR-005'), 'architecture must document shipped ADR-005');
assert(architecture.includes('MAX_APPROVALS = 1'), 'architecture must keep the shipped approval ceiling');
assert(shaft.includes('shaft-sikulix') || shaft.includes('OculiX'), 'shaft desktop page must name the shipped OculiX module');
assert(shaft.includes('Mac2') && shaft.includes('AT-SPI2'), 'shaft desktop page must name shipped Mac2 and Linux AT-SPI2 paths');
assert(shaft.includes('propose-fix') && shaft.includes('publish-draft-pr'), 'shaft desktop page must list the shipped doctor repair actions');
assert(light.includes('tier3_norm_coords') && dark.includes('tier3_norm_coords'), 'diagrams must show the shipped third tier');
assert(!pages.includes('ADR-007'), 'desktop docs must not cite ADR-007; product mains have no such ADR');
assert(!pages.includes('Dexter'), 'desktop docs must not present Dexter as the shipped third grounding tier');
assert(!pages.includes('Five-role routing'), 'diagrams must not present the unshipped five-role pipeline');
assert(!runbooks.includes('chaos-control mcp --connect "$host"'), 'runbooks must not publish the unshipped ChaosControl connect loop as an operator command');

console.log('desktop docs truth contract passed');
