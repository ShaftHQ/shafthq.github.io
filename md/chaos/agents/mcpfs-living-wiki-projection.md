# 4-Pillar Living Wikis and FUSE-free MCP-VFS projection

Clean-room synthesis of openai/mcpfs, io.modelcontextprotocol/skills, and ICM (arXiv:2603.16021v2) for ChaosBrain 4-Pillar Living Wikis and rootless read-only MCP projections.

Canonical HTML: https://docs.automatest.org/chaos/agents/mcpfs-living-wiki-projection
Hub Index: https://docs.automatest.org/llms.txt

# 4-Pillar Living Wikis and FUSE-free MCP-VFS projection

`harness/skills/explore/scripts/mcpfs_wiki_projection.py` combines **Interpretable Context Methodology (`arXiv:2603.16021v2`)** with the clean-room filesystem invariants of **`openai/mcpfs`** (`Apache-2.0`, `main@48b359f59fb58b7d679594d42dadaa205fd2e62c`, 0 lines copied) and **`io.modelcontextprotocol/skills`** — without requiring `/dev/fuse`, root privileges, or third-party dependencies.

<figure className="caliber-lockup-frame">
  <img
    src="/img/chaos/mcpfs-living-wiki-architecture-dark.svg"
    alt="ChaosBrain 4-Pillar Living Wiki and FUSE-free MCP-VFS architecture (Dark theme)"
    width="840"
    height="310"
    className="caliber-only-dark"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
  <img
    src="/img/chaos/mcpfs-living-wiki-architecture-light.svg"
    alt="ChaosBrain 4-Pillar Living Wiki and FUSE-free MCP-VFS architecture (Light theme)"
    width="840"
    height="310"
    className="caliber-only-light"
    style={{width: '100%', maxWidth: '840px', height: 'auto'}}
  />
</figure>

## Plane A: 4-Pillar Growing Living Wiki

Numbered MCPFS projection folders map 1:1 to the 4 canonical `ChaosBrain` wiki directories: `01_business-domain/` -> `business/`, `02_product/` -> `product/`, `03_technical/` -> `technology/`, and `04_decisions/` -> `decisions/`. `domain-operations` is an internal DSL bucket, not a 4th `operations/` pillar directory.

| Shelf (`ChaosBrain` dir) | Responsibility | Invariant |
| --- | --- | --- |
| `01_business-domain/` | Domain rules, entities, compliance | Typed YAML frontmatter (`pillar`, `type`, `status`, `anchors`, `commit_sha`, `supersedes`, `valid_to`, `consumes`, `produces`, `access_tier`) |
| `02_product/` | Capabilities, journeys, requirements | `<= 8,000` estimated tokens per hop |
| `03_technical/` | Architecture, APIs, invariants | Verifiable verbatim quotes (`verify_note_quotes`) |
| `04_decisions/` | ADRs and superseded tombstones | Episode ingestion emits MemPalace KG triples (`valid_to: superseded`) |
| `_sources/`, `_claims/`, `_effects/` | Provenance and impact | `_effects/CONTEXT.md` declares `Hits`, `Does not hit`, and `universe: live \| leftover \| ghost` |

Generated `_index.md` holds pointers only (zero payload) and uses **SHA-256 mtime-stable writes** so timestamps update only when canonical bytes change.

## Plane B: Cross-platform FUSE-free MCP-VFS

- **Bijective URI-to-path encoding**: Preserves scheme, authority, and segments with `~empty`, `~opaque`, `~suffix`, `~value`, `~server-` (for reserved roots `search`, `tools`, `resources`, `skills`), and `~sha256-<16>` truncation for overlong names.
- **Hardened read-only surface**: Writes `0444` files via `O_NOFOLLOW` with `.xattr.json` sidecar metadata (works on Linux, macOS, and Windows without POSIX xattrs).
- **Budgets and local search**: Enforces `262,144` nodes and `64 MiB` catalog limits; `search_projection()` queries `.search-index.json` locally with zero RPCs.
- **Security firewalls**:
  - `io.modelcontextprotocol/skills` enforces advertised byte-size and `sha256:{hex}` digest checks.
  - Strict **`resources/read` ≠ skill activation** taint firewall rejects unverified skill activation from untrusted resource reads.
  - Tool descriptions are sanitized for control chars and prompt-injection patterns.
  - Every tool descriptor is tagged (`read-only`, `mutating-side-effect`, `mutating-destructive`, or `unclassified-assume-mutating`) with `executable_via_fs: false`.

## Projected directory layout

```text
wiki/
  _index.md                  # pointers only, SHA-256 mtime-stable
  01_business-domain/
  02_product/
  03_technical/
  04_decisions/
  _sources/
  _claims/
  _effects/CONTEXT.md        # Hits | Does not hit | universe: live|leftover|ghost
mcp-vfs/                     # 0444, O_NOFOLLOW, 64 MiB / 262,144-node cap
  .search-index.json         # local search_projection() index (0 RPCs)
  tools/*.json               # executable_via_fs: false + mutation tag
  resources/~value           # bijective URI encoding (~empty/~opaque/~suffix/~server-)
  skills/*/SKILL.md          # byte-size + sha256:{hex} verified
  *.xattr.json               # portable sidecar metadata
```

## Related

- [ICM filesystem architecture](/chaos/agents/icm-filesystem-architecture)
- [CodeGraph hybrid intelligence](/chaos/agents/codegraph-hybrid-intelligence)
- [ReadKnit knowledge hydration](/chaos/agents/readknit-knowledge-hydration)
