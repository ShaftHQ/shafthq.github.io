#!/bin/sh
echo --% >/dev/null;: ' | out-null
<#'
set -eu
# ChaosEngine single-URL polyglot launcher (POSIX /bin/sh + Termux + PowerShell 5.1/7)
# Usage: curl -fsSL https://docs.automatest.org/install | sh [-s -- [args...]]
ce_os="linux"
ce_arch="$(uname -m 2>/dev/null || echo amd64)"
case "$(uname -s 2>/dev/null || echo Linux)" in
  Darwin*) ce_os="darwin" ;;
  MINGW*|MSYS*|CYGWIN*) ce_os="windows" ;;
  *)
    if [ -n "${TERMUX_VERSION:-}" ] || [ -e /system/bin/linker64 ]; then
      ce_os="android"
    fi
    ;;
esac
case "$ce_arch" in
  x86_64|amd64) ce_arch="amd64" ;;
  aarch64|arm64) ce_arch="arm64" ;;
  armv7*|armhf) ce_arch="armv7" ;;
esac
ce_tmp="${TMPDIR:-${PREFIX:+$PREFIX/tmp}}"
[ -n "$ce_tmp" ] || ce_tmp="${HOME:-.}/.cache/chaos-engine/tmp"
mkdir -p "$ce_tmp" 2>/dev/null || true
[ -d "$ce_tmp" ] && [ -w "$ce_tmp" ] || ce_tmp="/tmp"
ce_bin_dir="${XDG_DATA_HOME:-${HOME:-.}/.local/share}/chaos-engine/bin"
ce_bin="$ce_bin_dir/chaos"
ce_ref="${CHAOS_ENGINE_REF:-main}"
ce_repo="${CHAOS_ENGINE_REPO:-AutomatestHQ/chaos-engine}"
case "$ce_repo" in
  *[!A-Za-z0-9_./-]*|*..*|""|/*|*/|*/*/*|*//*|.*|*/.*|-*|*/-*)
    printf 'ChaosEngine: invalid CHAOS_ENGINE_REPO\n' >&2
    exit 2
    ;;
  */*) ;;
  *)
    printf 'ChaosEngine: invalid CHAOS_ENGINE_REPO\n' >&2
    exit 2
    ;;
esac
case "$ce_ref" in
  *[!A-Za-z0-9_./-]*|*..*|""|/*|*/|*//*|-*|.*|*/.*|./*)
    printf 'ChaosEngine: invalid CHAOS_ENGINE_REF\n' >&2
    exit 2
    ;;
esac
# Prefer verified cached/prebuilt native binary when present
if [ -x "$ce_bin" ] && [ "${CHAOS_ENGINE_NO_NATIVE:-0}" != "1" ]; then
  if [ ! -t 0 ] && (: </dev/tty) 2>/dev/null; then
    exec "$ce_bin" install "$@" </dev/tty
  fi
  exec "$ce_bin" install "$@"
fi
# Fast single-stream fallback: requires Python >= 3.14, else falls through to install.sh
ce_py=""
for _cand in python3.14 python3 python; do
  if command -v "$_cand" >/dev/null 2>&1; then
    if "$_cand" -c 'import sys; raise SystemExit(0 if sys.version_info >= (3, 14) else 1)' 2>/dev/null; then
      ce_py="$_cand"
      break
    fi
  fi
done
if [ -n "$ce_py" ] && command -v curl >/dev/null 2>&1; then
  ce_stage="$(mktemp -d "$ce_tmp/ce-install-XXXXXX")"
  trap 'rm -rf "$ce_stage"' EXIT INT TERM
  ce_url="https://codeload.github.com/${ce_repo}/tar.gz/${ce_ref}"
  printf 'ChaosEngine: streaming %s (%s/%s, user-scope default)\n' "$ce_repo@$ce_ref" "$ce_os" "$ce_arch"
  if curl --proto =https --tlsv1.2 -fsSL --retry 2 --max-time 120 -o "$ce_stage/src.tgz" "$ce_url" 2>/dev/null; then
    if "$ce_py" -c '
import os, sys, tarfile
from pathlib import Path
src, dst = Path(sys.argv[1]), Path(sys.argv[2]).resolve()
want = ("installer/", "harness/", "addons/")
exact = {"VERSION", "install.sh", "install.ps1"}
with tarfile.open(src, "r:gz") as tf:
    for m in tf.getmembers():
        if not m.isfile() or m.issym() or m.islnk():
            continue
        parts = Path(m.name).parts
        if len(parts) < 2 or any(p in ("", ".", "..") for p in parts):
            continue
        rel = "/".join(parts[1:])
        if not (rel in exact or rel.startswith(want)):
            continue
        out = (dst / rel).resolve()
        if not out.is_relative_to(dst):
            raise SystemExit(1)
        out.parent.mkdir(parents=True, exist_ok=True)
        fh = tf.extractfile(m)
        if fh is None:
            continue
        out.write_bytes(fh.read())
        if rel == "install.sh":
            os.chmod(out, 0o755)
' "$ce_stage/src.tgz" "$ce_stage"; then
      if [ -f "$ce_stage/installer/bootstrap.py" ]; then
        if [ ! -t 0 ] && (: </dev/tty) 2>/dev/null; then
          "$ce_py" "$ce_stage/installer/bootstrap.py" --scope user --source "$ce_stage" "$@" </dev/tty
        else
          "$ce_py" "$ce_stage/installer/bootstrap.py" --scope user --source "$ce_stage" "$@"
        fi
        exit $?
      fi
    fi
  fi
fi
# Legacy install.sh fallback (uses existing Python/uv provisioning)
ce_legacy_url="https://raw.githubusercontent.com/${ce_repo}/${ce_ref}/install.sh"
if command -v curl >/dev/null 2>&1; then
  curl --proto =https --tlsv1.2 -fsSL --max-time 60 "$ce_legacy_url" | sh -s -- "$@"
else
  wget --https-only --secure-protocol=TLSv1_2 -qO- --timeout=60 "$ce_legacy_url" | sh -s -- "$@"
fi
exit $?
: <<'___CE_PS_END___'
#>
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue'
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12 } catch {}
  $ceRepo = if ($env:CHAOS_ENGINE_REPO) { $env:CHAOS_ENGINE_REPO } else { 'AutomatestHQ/chaos-engine' }
  $ceRef  = if ($env:CHAOS_ENGINE_REF)  { $env:CHAOS_ENGINE_REF }  else { 'main' }
  if ($ceRepo -notmatch '^[A-Za-z0-9_][A-Za-z0-9_.-]*/[A-Za-z0-9_][A-Za-z0-9_.-]*$' -or $ceRepo -match '\.\.') { throw 'ChaosEngine: invalid CHAOS_ENGINE_REPO' }
  if ($ceRef  -notmatch '^[A-Za-z0-9_][A-Za-z0-9_.-]*(?:/[A-Za-z0-9_][A-Za-z0-9_.-]*)*$' -or $ceRef -match '\.\.') { throw 'ChaosEngine: invalid CHAOS_ENGINE_REF' }
  $ceArch = if ([Environment]::Is64BitOperatingSystem) {
    if ($env:PROCESSOR_ARCHITECTURE -match 'ARM64') { 'arm64' } else { 'amd64' }
  } else { 'armv7' }
  $ceData = if ($env:LOCALAPPDATA) { Join-Path $env:LOCALAPPDATA 'chaos-engine' } else { Join-Path $HOME '.local\share\chaos-engine' }
  $ceBin  = Join-Path $ceData 'bin\chaos.exe'
  if ((Test-Path $ceBin) -and ($env:CHAOS_ENGINE_NO_NATIVE -ne '1')) {
    & $ceBin install @args
    return
  }
  $ceUrl = "https://raw.githubusercontent.com/$ceRepo/$ceRef/install.ps1"
  Write-Host "ChaosEngine: launching $ceRepo@$ceRef (windows/$ceArch, user-scope default)"
  $script = (Invoke-RestMethod -Uri $ceUrl -UseBasicParsing)
  & ([scriptblock]::Create($script)) @args
} @args
<#
___CE_PS_END___
#>
