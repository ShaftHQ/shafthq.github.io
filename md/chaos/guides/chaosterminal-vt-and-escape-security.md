# ChaosTerminal VT fidelity, OSC 133 shell hooks, and escape security

Reference for ChaosTerminal DECSET 2026 synchronized output, DECSET 2027 Arabic and emoji grapheme clustering, C0-safe OSC 133 shell snippets, stacked agent panes, read-only co-viewing, and VT escape/resurrection security defenses.

Canonical HTML: https://docs.automatest.org/chaos/guides/chaosterminal-vt-and-escape-security
Hub Index: https://docs.automatest.org/llms.txt

The `[GZL-*]` terminal engine in `AutomatestHQ/chaos-terminal` (`v4.3.5`, `protocol-core` + `chaos-server` + zero-AAR Android APK) combines tear-free `DECSET 2026/2027` rendering, `OSC 133` semantic command-output copy, stacked agent panes, read-only mobile/desktop co-viewing, and fail-closed VT escape defenses (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/gzl-chaosterm-vt-security-light.svg"
    alt="ChaosTerminal VT Core DECSET 2026/2027, OSC 133 Copy, Stacked Panes, and Escape Security (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/gzl-chaosterm-vt-security-dark.svg"
    alt="ChaosTerminal VT Core DECSET 2026/2027, OSC 133 Copy, Stacked Panes, and Escape Security (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. `DECSET 2026`, `DECSET 2027`, and `OSC 133` in `AnsiTerminalBuffer`

`protocol-core/src/main/java/io/shafthq/chaosterm/core/AnsiTerminalBuffer.java` implements deterministic byte-by-byte VT state handling (`feedBytes` matches bulk `appendAnsi` byte-for-byte):

- **`DECSET 2026` synchronized output (`1s` safety valve):** `\e[?2026h` freezes frame publication so full-screen Bubble Tea v2 and agent TUI redraws never tear mid-frame. If a misbehaving program forgets `\e[?2026l`, `expirePendingFreezeIfDue()` force-flushes after `SYNC_OUTPUT_TIMEOUT_NANOS` (`1` second).
- **`DECSET 2027` grapheme clustering (Arabic + emoji width alignment):** Enabled by default (`graphemeClusteringMode() == true`), survives full terminal reset (`RIS`, `\ec`), and advertises support over `DECRQM` (`\e[?2026$p` and `\e[?2027$p`) so mixed Arabic Harakat, ZWJ emoji, and TUI box borders stay column-aligned.
- **`OSC 133` semantic prompt/output markers (`133;A/C/D`):**
  - `133;A` marks prompt start so resize reflow clears only the active prompt line without corrupting scrollback history.
  - `133;C` and `133;D;<exit>` bracket command output, powering 1-tap `TerminalCopyFormatter.copyLastCommandOutput(buf)` and capturing `lastCommandExitCode()` (ignoring unpaired trailing `133;D`).
  - Exiting a child command (`133;D`) pops leaked Kitty keyboard flags (`kittyKeyboardFlags()`) and mouse tracking modes (`mouseTrackingMode()`) back to the parent shell state.
- **Remote SSH `terminfo` fallback:** In `AutomatestHQ/chaos-engine`, `harness/runtime/proc_utils.py` (`term_fallback("xterm-ghostty", terminfo_ok=False)`) falls back cleanly to `xterm-256color` when a remote SSH host lacks `xterm-ghostty` terminfo entries.

## 2. C0-safe `OSC 133` shell integration snippets (`GHSA-2r63-vmw6-3m3c`)

:::warning Never emit unsanitized `$PWD` into `OSC 7` or `OSC 2`
A cloned directory whose name contains raw `ESC` (`\x1b`) or `BEL` (`\x07`) bytes can break out of an `OSC 7`/`OSC 2` sequence and inject arbitrary escape commands (`GHSA-2r63-vmw6-3m3c`). Always strip C0 control bytes (`0x00–0x1F`, `0x7F`) before printing prompt hooks, and use `print -r` in `zsh`.
:::

```bash
# Bash (~/.bashrc): C0-sanitized OSC 133 + OSC 7 prompt hooks
__ct_osc133_prompt() {
  local ec=$?
  local clean_pwd
  clean_pwd=$(printf '%s' "$PWD" | tr -d '\000-\037\177')
  printf '\033]133;D;%d\007\033]7;file://%s%s\007\033]133;A\007' "$ec" "${HOSTNAME:-localhost}" "$clean_pwd"
}
PROMPT_COMMAND='__ct_osc133_prompt'
PS0='\033]133;C\007'
```

```zsh
# Zsh (~/.zshrc): print -r avoids backslash escape interpretation
__ct_precmd() {
  local ec=$?
  local clean_pwd=${PWD//[$'\x00'-$'\x1f'$'\x7f']/}
  print -rn -- $'\e]133;D;'"${ec}"$'\a\e]7;file://'"${HOST}${clean_pwd}"$'\a\e]133;A\a'
}
__ct_preexec() { print -rn -- $'\e]133;C\a'; }
autoload -Uz add-zsh-hook
add-zsh-hook precmd __ct_precmd
add-zsh-hook preexec __ct_preexec
```

```powershell
# PowerShell 7 ($PROFILE): strip C0/DEL control characters from provider path
function prompt {
  $ec = if ($?) { 0 } else { 1 }
  $cleanPwd = ($PWD.ProviderPath -replace '[\x00-\x1F\x7F]', '')
  [Console]::Write("`e]133;D;$ec`a`e]7;file:///$cleanPwd`a`e]133;A`a")
  return "PS $cleanPwd> "
}
```

## 3. Stacked agent panes, read-only co-viewing, and Attention Inbox

- **1-line stacked agent panes (`SessionSummary.stackedHeader()`):** Emits a compact `title · badge` line (`NEEDS_INPUT`, `WORKING`, `EXIT <code>`, or idle state), while the detected agent kind (`CRUSH`, `OPENCODE`, `CODEX`, `GEMINI`) is exposed separately on `SessionSummary.agentKind()` so mobile operators switch between concurrent agent panes without horizontal overflow.
- **Per-tab mobile/desktop co-viewing (`WsEnvelope.TYPE_SESSION_WATCH_STATE`):** Broadcasts active viewer presence per tab without forcing destructive terminal resizing across attached clients.
- **Hashed read-only watcher tokens (`MohabMohie/chaos-hub`, migration `013`):** `POST /api/v1/watcher-tokens` creates one-time login tokens stored as SHA-256 digests in `watcher_login_tokens` with a database `CHECK (allow_stdin = FALSE)` constraint (requesting `allow_stdin: true` returns `HTTP 403`). Exchanging via `POST /api/v1/watcher-tokens/{token_id}/exchange` consumes the login token atomically and sets an `HttpOnly; Secure; Path=/` session cookie (`watcher_session_tokens`); `DELETE` cascades revocation to every active watcher session.
- **Fleet Attention Inbox (`attention_inbox_events`):** Records `NEEDS_INPUT`, `OSC_133_COMMAND_FAILED`, and `SESSION_RESURRECT_SUSPENDED` events (`<= 280` chars, pre-truncation secret scan) via `POST /api/v1/attention-inbox`.

## 4. VT escape and roaming resurrection security model

Every untrusted byte crossing the PTY, clipboard, hyperlink, or session-restore boundary passes a fail-closed check in `protocol-core`:

| Attack Surface | Shipped Guard Class | Enforced Defense |
| :--- | :--- | :--- |
| CR/LF & C0 paste injection (`GHSA-4hwh-wx3w-3fqg`) | `PasteSanitizer.java` + `TerminalKeyEncoder.java` | `requiresPasteConfirmation()` flags `\r`, `\n`, and C0 controls (`< 0x20`, excluding `\t`); unbracketed paste converts `\r`/`\r\n` to `\n`; `neutralizeAtPathTokens()` rewrites `@/etc/passwd` and `@../secret` to `@ /...` for Gemini/Codex while keeping Java `@Test` intact |
| `OSC 8` deceptive hyperlinks & media prefetch | `TerminalHyperlinkSupport.java` | `classifyForOpen()` allows only absolute `http`/`https` (`MAX_URI_CHARS = 2048`), rejects `file:`, `javascript:`, `data:`, relative paths, and hidden/BiDi chars (`U+202A..202E`, `U+2066..2069`, `U+200B..200F`); `previewForConfirmation()` converts hosts to lowercase ASCII punycode; `mayPrefetch()` always returns `false` |
| `OSC 52 ?` clipboard read exfiltration | `Osc52ClipboardArbiter.java` + `AnsiTerminalBuffer.java` | Silently denies `OSC 52 ; c ; ?` clipboard reads; accepts direct and `tmux` DCS-wrapped writes (`\ePtmux;...\e\\`) through a bounded `MAX_PENDING_WRITES = 16` queue with `DEDUPE_WINDOW_NANOS = 500 ms` SHA-256 deduplication |
| Session scratch path traversal (`CVE-2026-138334`) | `chaos-engine/harness/hooks/session_scratch.py` | `folder_key(session_id)` hashes raw session identifiers to a 32-character lowercase hex SHA-256 prefix, stripping `../` traversal before creating state directories |
| Resurrected command auto-execution | `attention_inbox_events` (`SESSION_RESURRECT_SUSPENDED`) | Reconnected roaming sessions restore as suspended read-only scrollback with an Attention Inbox alert; ChaosTerminal never auto-executes captured command lines on reconnect |

## Related

- [ChaosTerminal operator guide](/chaos/guides/chaosterminal)
- [OpenCode V1/V2 dual-plugin, zero-port ACP, and ZDR hardening](/chaos/guides/opencode-v2-acp-and-hardening)
- [ChaosHub On-Prem v1.4 AG-UI 1.0 streaming guide](/chaos/guides/chaoshub-agui-streaming)
- [Multi-agent gateway security and mobile device leases](/chaos/reference/multi-agent-gateway-security-and-mobile-leases)
