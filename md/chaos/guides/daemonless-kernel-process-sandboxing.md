# Daemonless Linux namespace and seccomp-BPF sandboxing

Engineering reference for layered bwrap namespaces, always-on classic-BPF seccomp filters, leaf-lstat symlink masking, Ubuntu 24.04 AppArmor userns setup, and half-close-safe UNIX-socket egress proxies.

Canonical HTML: https://docs.automatest.org/chaos/guides/daemonless-kernel-process-sandboxing
Hub Index: https://docs.automatest.org/llms.txt

The `[SNS-*]` sandboxing architecture confines agent subprocesses (`cli.exec_scoped`) inside unprivileged Linux namespaces plus an always-on classic-BPF `seccomp` filter and a fail-closed UNIX-socket egress proxy in `AutomatestHQ/chaos-control`, avoiding Docker daemon privileges and multi-container sidecar overhead (`0` upstream source lines copied).

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/sns-kernel-bwrap-seccomp-light.svg"
    alt="Daemonless Linux Namespace and Always-On Seccomp-BPF Sandboxing Architecture (Light)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-light"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
  <img
    src="/img/chaos/sns-kernel-bwrap-seccomp-dark.svg"
    alt="Daemonless Linux Namespace and Always-On Seccomp-BPF Sandboxing Architecture (Dark)"
    width={960}
    height={420}
    decoding="async"
    className="caliber-only-dark"
    style={{width: '100%', height: 'auto', aspectRatio: '960 / 420', borderRadius: '12px'}}
  />
</figure>

## 1. Layered `bwrap` namespaces and always-on `seccomp-bpf`

In `AutomatestHQ/chaos-control`, `desktop-agent/kernel_sandbox_runner.py` (`KernelSandboxRunner`) builds on `SandboxProfileRunner` and refuses to fall back to unsandboxed host execution:

- **Namespace isolation:** Unshares `user`, `pid`, `ipc`, `uts`, `cgroup` (when supported), and `net` namespaces with `--die-with-parent`, `--new-session`, read-only root, private `/tmp` `tmpfs`, read-write bind mounts restricted to leased roots, and `DEFAULT_RLIMITS` (`core: 0:0`, `nofile: 4096:4096`, `fsize: 4294967296:4294967296`).
- **Always-on classic BPF (`seccomp_program()`):** Attached by file descriptor on every spawn, including when the egress proxy socket is mounted. Never disable `seccomp` when enabling a proxy socket (the regression recorded in `srt #796`).
- **Denied syscalls (`EPERM`) and ABI enforcement:** Blocks `socket(AF_VSOCK, ...)`, `io_uring_setup`, `io_uring_enter`, `io_uring_register`, `ptrace`, `process_vm_readv`, `process_vm_writev`, `process_madvise`, `pidfd_getfd`, `kcmp`, nested `seccomp` / `prctl(PR_SET_SECCOMP)`, and `TIOCSTI` / `TIOCLINUX` `ioctl`s on both `x86_64` and `aarch64`. Foreign syscall ABIs (including `x32`) terminate the process (`SECCOMP_UNSUPPORTED_ARCH` on unsupported host architectures).

## 2. Leaf `os.lstat` symlink masking, environment scrubbing, and `argv` hardening

Binding `/dev/null` over a symlinked dotfile fails or leaves the link target readable (`srt #185`). `resolve_deny_masks()` inspects each entry in `DANGEROUS_HOME_ENTRIES` (`.ssh`, `.gnupg`, `.aws`, `.azure`, `.kube`, `.docker`, `.netrc`, `.npmrc`, `.pypirc`, `.git-credentials`, `.gitconfig`, `.config/gh`, `.config/gcloud`, `.chaos-control/secrets`, `.chaos-control/vault`, host config dirs) with leaf `os.lstat`, masking both the link and its resolved target as well as `MANDATORY_ABSENT_DIR_MASKS`.

Before exec, `sanitize_sandbox_env()` strips `HAZARDOUS_ENV_KEYS` (`LD_PRELOAD`, `LD_AUDIT`, `LD_LIBRARY_PATH`, `BASH_ENV`, `ENV`, `PROMPT_COMMAND`, `GIT_SSH_COMMAND`, `GIT_EXTERNAL_DIFF`, `GIT_CONFIG_PARAMETERS`, `NODE_OPTIONS`, `PYTHONSTARTUP`, `PAGER`, `LESSOPEN`) and `harden_sandbox_argv()` rejects forbidden `git -c` config keys (`core.fsmonitor`, `core.sshcommand`, `core.hookspath`, `core.pager`, `core.editor`, `credential.helper`).

## 3. Fail-closed network egress (`CVE-2025-66479`) and half-close proxy

:::danger Empty `allowed_domains` must deny all egress
Treating an empty `allowedDomains` list as "disable the network sandbox" creates a silent fail-open bypass (`CVE-2025-66479` / `GHSA-9gqj-5w7c-vx47`). `KernelSandboxRunner` always passes `--unshare-net` and raises `SANDBOX_NETWORK_DENIED_EMPTY_ALLOWLIST` when no allowlisted domains are configured.
:::

When an explicit domain allowlist is present, `--unshare-net` remains active and the only outbound path runs through `desktop-agent/sandbox_netns_bridge.py` (`127.0.0.1:3128` inside the private namespace) to `desktop-agent/sandbox_egress_proxy.py` (`EgressProxy`, `EgressPolicy`, `MAX_HEAD_BYTES = 16384`) over a UNIX domain socket. `relay_half_close()` forwards TCP `FIN` half-closes cleanly so HTTP `CONNECT` tunnels do not truncate trailing response bytes (`srt #756`).

## 4. Ubuntu 24.04+ AppArmor `userns` profile

Ubuntu 24.04 sets `kernel.apparmor_restrict_unprivileged_userns=1`, which blocks unprivileged `bwrap` user namespaces (`srt #74`, `nsjail #236`). `desktop-agent/sandbox_runner.py` reads `USERNS_SYSCTL` (`/proc/sys/kernel/apparmor_restrict_unprivileged_userns`) and raises `SANDBOX_USERNS_RESTRICTED` with remediation guidance. Install a minimal profile granting `userns` strictly to `/usr/bin/bwrap`:

```bash
# Install /etc/apparmor.d/bwrap on Ubuntu 24.04+ (keeps global userns restriction intact)
sudo tee /etc/apparmor.d/bwrap >/dev/null <<'EOF'
abi <abi/4.0>,
include <tunables/global>

profile bwrap /usr/bin/bwrap flags=(unconfined) {
  userns,
  include if exists <local/bwrap>
}
EOF
sudo apparmor_parser -r /etc/apparmor.d/bwrap
```

## 5. Architecture comparison: `bwrap` + BPF vs. `nsjail` vs. Docker sidecars

| Dimension | `bwrap` + classic BPF (`KernelSandboxRunner`) | `google/nsjail` (`3.6` + `kafel`) | Docker / Podman sidecars |
| :--- | :--- | :--- | :--- |
| Root daemon required | No (unprivileged `userns`) | No (unprivileged `userns`) | Yes (root or rootless daemon + containerd) |
| Startup latency | Single-digit ms per command | Single-digit ms per command | Hundreds of ms to seconds + image pulls |
| Seccomp policy | Embedded classic BPF via FD (`x86_64`/`aarch64`) | Compiled `kafel` policy | Default Docker seccomp profile |
| Egress enforcement | `--unshare-net` + UNIX-socket `EgressProxy` | `--disable_clone_newnet=false` + external proxy | Bridge/sidecar containers (`dnsmasq` raw-TCP gaps) |
| Static CI guard | `SC12-EMPTY-ALLOWLIST`, `SC12-SECCOMP-DROP` | Optional external binary | Requires `@sha256:` image pinning |

## Related

- [Daemonless MCP policy, Cedar arg_* flattening, and zero-pickle code intelligence](/chaos/guides/daemonless-mcp-policy-and-code-intel)
- [Agentic IDE harness security: zero-shell argv, CSWSH gates, and role sandboxes](/chaos/guides/agentic-harness-security-architecture)
- [Desktop architecture, safety, and privacy](/chaos/reference/desktop-architecture-and-safety)
- [Six-framework security crosswalk](/chaos/reference/security-crosswalk)
