# ADR-MOB-ARCH-008: Mobile Terminal Trampoline Parity

- **Status:** Accepted (`Wave MOB-INS`, Phase-2 `MOB-INS-ARCH-DOC-E2`)
- **Depends on:** `AutomatestHQ/docs#1597` (`DOC-E1`), `AutomatestHQ/chaos-engine#1592`
- **Repos:** `docs`, `chaos-engine`, `chaos-terminal` (69-col PTY), `chaos-control`

## Context & 69-Col Ergonomics

Running `curl -fsSL https://docs.automatest.org/install | sh` inside a 69-column **Chaos Terminal** + `tmux` mobile pane exposes three regressions:
1. **Narrow-PTY width loss:** `{ stty size <&2; } 2>/dev/null` fails in POSIX subshells; installers fall back to 80 cols and mis-wrap 6-row `40`-hex SHA URLs.
2. **Cellular stalls:** Unbounded `curl` hangs `tmux` ephemeral `WAIT` panes without connect/speed timeouts; PS1 needs 3-attempt retry.
3. **Brand/ref drift:** Space-split `Chaos Engine:` wraps mid-word at col 69; `--branch` must forward cleanly.

## Decision

1. Probe width via `0<&2`, guard `>= 45`, export `COLUMNS`. Keep `tmux` `WAIT` single-line and cap wrapped `40`-hex SHA URLs to 6 rows.
2. POSIX enforces `--connect-timeout 15 --speed-time 20 --speed-limit 10240`. PS1 enforces balanced braces, `$ErrorActionPreference`, TLS 1.2, HTTPS raw GitHub origin, and 3-attempt retry.
3. Enforce single-word `ChaosEngine:` prefix and `--branch` / `CHAOS_ENGINE_BRANCH` forwarding across `docs` and `chaos-engine`.
4. Gate changes with `scripts/check_install_trampoline_parity.py` (`--emit-manifest`, `--strict-mob-ins`) and `tests/test_install_trampoline_parity.py`.
