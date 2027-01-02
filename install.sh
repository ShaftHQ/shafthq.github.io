#!/bin/sh
set -eu
# DEPRECATED (SUNSET: 2027-01-23): migrate to https://docs.automatest.org/install
# Zero-drift POSIX trampoline delegating to AutomatestHQ/chaos-engine/${CHAOS_ENGINE_REF:-main}/install
_ce_ls=0;_ce_lo=""
if [ "${LC_ALL+x}" = "x" ];then _ce_ls=1;_ce_lo="$LC_ALL";fi
LC_ALL=C;export LC_ALL
_ce_rlc(){ if [ "$_ce_ls" = "1" ];then LC_ALL="$_ce_lo";export LC_ALL;else unset LC_ALL;fi; }
_ce_cols="${COLUMNS:-}"
case "$_ce_cols" in ""|*[!0-9]*|0) _ce_sz_t="$(stty size 0<&2 2>/dev/null || true)";case "$_ce_sz_t" in *" "*) _ce_cols="${_ce_sz_t#* }";; esac;; esac
case "$_ce_cols" in ""|*[!0-9]*|0) _ce_sz_t="$(stty size </dev/tty 2>/dev/null || true)";case "$_ce_sz_t" in *" "*) _ce_cols="${_ce_sz_t#* }";; esac;; esac
case "$_ce_cols" in ""|*[!0-9]*|0) _ce_sz_t="$(stty size 0<&1 2>/dev/null || true)";case "$_ce_sz_t" in *" "*) _ce_cols="${_ce_sz_t#* }";; esac;; esac
case "$_ce_cols" in ""|*[!0-9]*) ;; *) [ "$_ce_cols" -ge 45 ] 2>/dev/null && COLUMNS="$_ce_cols" && export COLUMNS ;; esac
_ce_q="${CHAOS_ENGINE_QUIET:-0}"
[ "${CHAOS_ENGINE_JSON:-0}" = "1" ] && _ce_q="1"
for _a in ${1+"$@"}; do
  case "$_a" in --) break ;; --quiet|-q|--json) _ce_q="1" ;; esac
done
[ "$_ce_q" = "1" ] || printf 'ChaosEngine: install.sh sunsets 2027-01-23.\nMigrate to:\n  https://docs.automatest.org/install\n' >&2
ce_repo="${CHAOS_ENGINE_REPO:-${CHAOS_ENGINE_REPOSITORY:-AutomatestHQ/chaos-engine}}"
ce_ref="${CHAOS_ENGINE_REF:-${CHAOS_ENGINE_BRANCH:-main}}"
case "$ce_repo" in *[!A-Za-z0-9_./-]*|*..*|""|/*|*/|*/*/*|*//*|.*|*/.*|*.|*./*|*/*.|-*|*/-*) printf 'ChaosEngine: invalid CHAOS_ENGINE_REPO\n' >&2;exit 2;; */*) ;; *) printf 'ChaosEngine: invalid CHAOS_ENGINE_REPO\n' >&2;exit 2;; esac
case "$ce_ref" in *[!A-Za-z0-9_./-]*|*..*|""|/*|*/|*//*|-*|*/-*|.*|*/.*|*.|*./*|*.lock|*/*.lock|*.lock/*|./*) printf 'ChaosEngine: invalid CHAOS_ENGINE_REF\n' >&2;exit 2;; esac
ce_off=0;case "$(printf '%s' "${CHAOS_ENGINE_OFFLINE:-}" | tr '[:upper:]' '[:lower:]' | tr -d ' \t\r\n')" in 1|true|yes|on) ce_off=1;; esac
for _a in ${1+"$@"}; do case "$_a" in --) break;; --offline) ce_off=1;; esac; done
ce_bin="";[ -z "${XDG_DATA_HOME:-}${HOME:-}" ] || ce_bin="${XDG_DATA_HOME:-$HOME/.local/share}/chaos-engine/bin/chaos"
if [ -n "$ce_bin" ] && [ -x "$ce_bin" ] && [ "${CHAOS_ENGINE_NO_NATIVE:-0}" != "1" ];then
  _ce_rlc
  [ ! -t 0 ] && [ "${CHAOS_ENGINE_NO_INPUT:-0}" != "1" ] && (: </dev/tty) 2>/dev/null && exec "$ce_bin" install ${1+"$@"} </dev/tty
  exec "$ce_bin" install ${1+"$@"}
fi
if [ "$ce_off" = "1" ];then printf 'ChaosEngine: offline mode requires local chaos binary\n' >&2;exit 2;fi
ce_tmp="${TMPDIR:-${PREFIX:+$PREFIX/tmp}}"
[ -n "$ce_tmp" ] || [ -z "${HOME:-}" ] || ce_tmp="$HOME/.cache/chaos-engine/tmp"
[ -n "$ce_tmp" ] || ce_tmp="/tmp"
mkdir -p "$ce_tmp" 2>/dev/null || true;[ -d "$ce_tmp" ] && [ -w "$ce_tmp" ] || ce_tmp="/tmp"
ce_script=""
ce_cl(){ [ -z "${ce_script:-}" ] || rm -f "$ce_script" 2>/dev/null || true; }
trap ce_cl EXIT;trap 'ce_cl;trap - EXIT;exit 129' HUP;trap 'ce_cl;trap - EXIT;exit 130' INT;trap 'ce_cl;trap - EXIT;exit 143' TERM
ce_url="https://raw.githubusercontent.com/${ce_repo}/${ce_ref}/install"
ce_script="$(mktemp "$ce_tmp/ce-install-XXXXXX")"
if command -v curl >/dev/null 2>&1;then
  curl --proto =https --tlsv1.2 -fsSL --retry 2 --connect-timeout 15 --speed-time 20 --speed-limit 10240 --max-time 60 --max-filesize 2097152 -o "$ce_script" "$ce_url"
elif command -v wget >/dev/null 2>&1;then
  ce_wh="$(wget --help 2>&1 || true)"
  case "$ce_wh" in
    *--https-only*)
      case "$ce_wh" in
        *--secure-protocol*) wget --https-only --secure-protocol=TLSv1_2 --tries=2 -qO "$ce_script" --timeout=60 "$ce_url" ;;
        *) wget --https-only --tries=2 -qO "$ce_script" --timeout=60 "$ce_url" ;;
      esac ;;
    *) printf 'ChaosEngine: curl or GNU wget (--https-only) required to avoid HTTPS downgrade\n' >&2;exit 1 ;;
  esac
else
  printf 'ChaosEngine: curl or wget required\n' >&2;exit 1
fi
[ -s "$ce_script" ] || { printf 'ChaosEngine: failed to download %s\n' "$ce_url" >&2;exit 1; }
ce_sz="$(wc -c < "$ce_script" 2>/dev/null | tr -d '[:space:]')"
case "$ce_sz" in ""|*[!0-9]*) printf 'ChaosEngine: unreadable installer size\n' >&2;exit 1;; esac
[ "$ce_sz" -le 2097152 ] || { printf 'ChaosEngine: installer exceeds 2 MiB limit\n' >&2;exit 1; }
ce_first="$(awk '{sub(/^\357\273\277/,""); sub(/^[[:space:]]+/,""); sub(/^\357\273\277/,""); sub(/^[[:space:]]+/,""); if (length($0)>0){sub(/^<[[:space:]]+/,"<"); print tolower(substr($0,1,32)); exit}}' "$ce_script" 2>/dev/null || true)"
case "$ce_first" in
  '<!doctype'*|'<html'*|'<?xml'*|'<head'*|'<body'*|'<script'*) printf 'ChaosEngine: upstream returned HTML instead of installer script\n' >&2;exit 1 ;;
esac
_ce_rlc
sh "$ce_script" ${1+"$@"}
exit $?
