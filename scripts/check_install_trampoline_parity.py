#!/usr/bin/env python3
"""Zero-dep CI gate for docs.automatest.org/install trampolines (ADR-MOB-ARCH-008)."""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path

FILES = ("static/install", "static/install.sh", "static/install.ps1")
STALL = ("--connect-timeout 15", "--speed-time 20", "--speed-limit 10240")
ANTI_STTY = re.compile(r"\{\s*stty\s+size\s*<&2\s*;?\s*\}\s*2>/dev/null")
PTY_OK = re.compile(r"0<&2.*COLUMNS|COLUMNS.*0<&2", re.S)
COLS_OK = re.compile(r"(?:-ge|>=)\s*(4[5-9]|[5-9]\d|\d{3,})")
RETRY_OK = re.compile(r"(1\.\.3|maxAttempts\s*=\s*3|\$attempt\s*-le\s*3|-lt\s*3)", re.I)
PS_BRANCH_OK = re.compile(r"\$ceRef\s*=[^\n]*CHAOS_ENGINE_BRANCH|elseif\s*\(\s*\$env:CHAOS_ENGINE_BRANCH\s*\)|--branch", re.I)

def braces_ok(t: str) -> bool:
    d = 0
    for c in t:
        d += (c == "{") - (c == "}")
        if d < 0: return False
    return d == 0

def check_repo(root: Path, strict: bool = False) -> list[str]:
    errs = [f"missing:{f}" for f in FILES if not (root / f).is_file()]
    if errs: return errs
    txt = {f: (root / f).read_text(encoding="utf-8") for f in FILES}
    for f in FILES[:2]:
        r = subprocess.run(["sh", "-n", str(root / f)], capture_output=True, text=True)
        if r.returncode: errs.append(f"sh_syntax:{f}:{r.stderr.strip()}")
    ps = txt["static/install.ps1"]
    if not braces_ok(ps): errs.append("ps1_unbalanced_braces:static/install.ps1")
    for tok, code in (("$ErrorActionPreference", "ps1_error_action"), ("Tls12", "ps1_tls12"), ("https://raw.githubusercontent.com/", "ps1_https")):
        if tok not in ps: errs.append(f"{code}:static/install.ps1")
    if strict:
        for f in FILES[:2]:
            s = txt[f]
            if ANTI_STTY.search(s): errs.append(f"mob_ins_subshell_stty:{f}")
            if not (PTY_OK.search(s) and COLS_OK.search(s)): errs.append(f"mob_ins_pty_cols:{f}")
            for fl in STALL:
                if fl not in s: errs.append(f"mob_ins_stall:{f}:{fl}")
        for f in FILES:
            s = txt[f]
            if "--branch" not in s and "CHAOS_ENGINE_BRANCH" not in s: errs.append(f"mob_ins_branch:{f}")
            if "Chaos Engine:" in s: errs.append(f"mob_ins_space_brand:{f}")
            if "ChaosEngine:" not in s: errs.append(f"mob_ins_brand:{f}")
        if not RETRY_OK.search(ps): errs.append("mob_ins_ps1_retry:static/install.ps1")
        if not PS_BRANCH_OK.search(ps): errs.append("mob_ins_ps1_branch_fallback:static/install.ps1")
        if "___CE_PS_END___" in txt["static/install"]:
            ps_part = txt["static/install"].split("___CE_PS_END___", 1)[1]
            if not PS_BRANCH_OK.search(ps_part): errs.append("mob_ins_ps1_branch_fallback:static/install")
    return errs

def emit_manifest(root: Path) -> dict:
    return {"schema": "mob-ins-trampoline-manifest/v1", "adr": "ADR-MOB-ARCH-008",
            "files": {f: {"sha256": hashlib.sha256((b := (root / f).read_bytes())).hexdigest(), "bytes": len(b)}
                      for f in FILES if (root / f).is_file()}}

def main(argv=None) -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", type=Path, default=Path("."))
    ap.add_argument("--emit-manifest", action="store_true")
    ap.add_argument("--strict-mob-ins", action="store_true")
    a = ap.parse_args(argv)
    root = a.root.resolve()
    errs = check_repo(root, strict=a.strict_mob_ins)
    if a.emit_manifest: print(json.dumps(emit_manifest(root), indent=2, sort_keys=True))
    for e in errs: print(f"ERROR: {e}", file=sys.stderr)
    if not errs and not a.emit_manifest: print("OK: 3 trampoline files verified")
    return 1 if errs else 0

if __name__ == "__main__": raise SystemExit(main())
