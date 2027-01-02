"""Unittest suite for scripts/check_install_trampoline_parity.py."""
import hashlib, importlib.util, json, shutil, tempfile, unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SPEC = importlib.util.spec_from_file_location("parity", ROOT / "scripts/check_install_trampoline_parity.py")
MOD = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(MOD)

OK_SH = """#!/bin/sh
set -eu
_c=$(stty size 0<&2 2>/dev/null | awk '{print $2}' || true)
[ -n "$_c" ] && [ "$_c" -ge 45 ] && COLUMNS="$_c" && export COLUMNS
_b="${CHAOS_ENGINE_BRANCH:-main}"
curl -fsSL --connect-timeout 15 --speed-time 20 --speed-limit 10240 "https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/$_b/install"
printf 'ChaosEngine: ok (--branch %s)\\n' "$_b" >&2
"""
OK_PS = """$ErrorActionPreference='Stop';[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$ceRef=if($env:CHAOS_ENGINE_REF){$env:CHAOS_ENGINE_REF}elseif($env:CHAOS_ENGINE_BRANCH){$env:CHAOS_ENGINE_BRANCH}else{'main'}
$u="https://raw.githubusercontent.com/AutomatestHQ/chaos-engine/$ceRef/install.ps1"
foreach($a in 1..3){Write-Host "ChaosEngine: $a"}
"""

class TrampolineParityTest(unittest.TestCase):
    def setUp(self): self.tmp = Path(tempfile.mkdtemp(prefix="mobins-"))
    def tearDown(self): shutil.rmtree(self.tmp, ignore_errors=True)
    def _fx(self, inst=OK_SH, sh=OK_SH, ps=OK_PS):
        d = self.tmp / "static"; d.mkdir(parents=True, exist_ok=True)
        (d / "install").write_text(inst); (d / "install.sh").write_text(sh); (d / "install.ps1").write_text(ps)
        return self.tmp
    def test_baseline_passes(self): self.assertEqual(MOD.check_repo(ROOT, False), [])
    def test_live_repo_strict_mob_ins_passes(self): self.assertEqual(MOD.check_repo(ROOT, True), [])
    def test_valid_strict_passes(self): self.assertEqual(MOD.check_repo(self._fx(), True), [])
    def test_rejects_stty_subshell(self):
        self.assertTrue(any("subshell_stty" in e for e in MOD.check_repo(self._fx(inst=OK_SH+"{ stty size <&2; } 2>/dev/null\n"), True)))
    def test_rejects_missing_stall(self):
        self.assertTrue(any("mob_ins_stall" in e for e in MOD.check_repo(self._fx(sh=OK_SH.replace("--speed-limit 10240","")), True)))
    def test_rejects_space_brand(self):
        self.assertTrue(any("space_brand" in e for e in MOD.check_repo(self._fx(inst=OK_SH.replace("ChaosEngine:","Chaos Engine:")), True)))
    def test_rejects_missing_ps1_branch_fallback(self):
        no_fb = OK_PS.replace("elseif($env:CHAOS_ENGINE_BRANCH){$env:CHAOS_ENGINE_BRANCH}", "") + "# --branch comment bypass\n$pb=$env:CHAOS_ENGINE_BRANCH\n"
        self.assertTrue(any("mob_ins_ps1_branch_fallback" in e for e in MOD.check_repo(self._fx(ps=no_fb), True)))
    def test_rejects_comment_only_pty_and_retry_bypasses(self):
        comment_pty = "# stty size 0<&2\n# export COLUMNS -ge 45\n" + OK_SH.replace("stty size 0<&2", "true").replace("export COLUMNS", "true")
        self.assertTrue(any("mob_ins_pty_cols" in e for e in MOD.check_repo(self._fx(inst=comment_pty), True)))
        no_loop_ps = OK_PS.replace("foreach($a in 1..3){Write-Host \"ChaosEngine: $a\"}", "if($x -lt 3){Write-Host 'ChaosEngine: 1'}")
        self.assertTrue(any("mob_ins_ps1_retry" in e for e in MOD.check_repo(self._fx(ps=no_loop_ps), True)))
    def test_rejects_missing_retry_in_embedded_polyglot_ps1_block(self):
        polyglot_ok = OK_SH + ": <<'___CE_PS_END___'\n#>\n" + OK_PS + "<#\n___CE_PS_END___\n#>\n"
        self.assertEqual(MOD.check_repo(self._fx(inst=polyglot_ok), True), [])
        no_retry_ps = OK_PS.replace("foreach($a in 1..3){Write-Host \"ChaosEngine: $a\"}", "# foreach($a in 1..3)\nWrite-Host 'ChaosEngine: 1'")
        polyglot_bad = OK_SH + ": <<'___CE_PS_END___'\n#>\n" + no_retry_ps + "<#\n___CE_PS_END___\n#>\n"
        self.assertIn("mob_ins_ps1_retry:static/install", MOD.check_repo(self._fx(inst=polyglot_bad), True))
    def test_rejects_bad_ps1_braces(self):
        self.assertTrue(any("unbalanced_braces" in e for e in MOD.check_repo(self._fx(ps=OK_PS+"{\n"), False)))
    def test_emit_manifest(self):
        m = json.loads(json.dumps(MOD.emit_manifest(self._fx())))
        self.assertEqual(m["files"]["static/install"]["sha256"], hashlib.sha256(OK_SH.encode()).hexdigest())

if __name__ == "__main__": unittest.main()
