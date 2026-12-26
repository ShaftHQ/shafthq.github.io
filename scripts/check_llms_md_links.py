#!/usr/bin/env python3
"""Pure-stdlib verifier for llms.txt indexes and /md/* Markdown mirrors."""

from __future__ import annotations

import argparse
import concurrent.futures
import http.client
import re
import ssl
import sys
import urllib.parse
from pathlib import Path

SITE_HOST = "docs.automatest.org"
SITE_URL = f"https://{SITE_HOST}"
MD_LINK_RE = re.compile(r"\[[^\]]*\]\((https?://[^)\s]+)\)")
FENCE_RE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
TIMEOUT_S = 10
MAX_WORKERS = 8


def _clean_text(value: str) -> str:
    return value.replace("\r", " ").replace("\n", " ").strip()


def extract_site_urls(markdown_text: str) -> list[str]:
    """Return unique docs.automatest.org URLs outside fenced code blocks."""
    urls: list[str] = []
    seen: set[str] = set()
    fence: tuple[str, int] | None = None
    for line in markdown_text.splitlines():
        m = FENCE_RE.match(line)
        if m:
            ch = m.group(1)[0]
            length = len(m.group(1))
            rest = m.group(2)
            if fence is None:
                if not (ch == "`" and "`" in rest):
                    fence = (ch, length)
                continue
            if ch == fence[0] and length >= fence[1] and not rest.strip():
                fence = None
            continue
        if fence is not None:
            continue
        for match in MD_LINK_RE.finditer(line):
            raw = match.group(1).split("#", 1)[0]
            parsed = urllib.parse.urlsplit(raw)
            if parsed.hostname == SITE_HOST and raw not in seen:
                seen.add(raw)
                urls.append(raw)
    return urls


def collect_sources(static_dir: Path) -> list[Path]:
    sources: list[Path] = []
    for rel in ("llms.txt", "chaos/llms.txt", "shaft/llms.txt"):
        candidate = static_dir / rel
        if candidate.is_file():
            sources.append(candidate)
    md_root = static_dir / "md"
    if md_root.is_dir():
        sources.extend(sorted(md_root.rglob("*.md")))
    return sources


def _contained(base: Path, rel: str) -> Path | None:
    if not rel or rel.startswith("/"):
        return None
    base_res = base.resolve()
    target = (base_res / rel).resolve()
    if not target.is_relative_to(base_res):
        return None
    return target


def check_offline(urls: list[str], static_dir: Path, build_dir: Path | None) -> list[str]:
    failures: list[str] = []
    for url in urls:
        parsed = urllib.parse.urlsplit(url)
        if parsed.scheme != "https":
            failures.append(f"non-https: {url}")
            continue
        rel = parsed.path.lstrip("/")
        if rel.startswith("md/"):
            target = _contained(static_dir / "md", rel.removeprefix("md/"))
            if target is None or not target.is_file():
                failures.append(f"missing-static: {url} (static/{rel})")
            continue
        if rel.endswith(("llms.txt", "llms-full.txt", "docs_map.md")):
            target = _contained(static_dir, rel)
            if target is None or not target.is_file():
                failures.append(f"missing-static: {url} (static/{rel})")
            continue
        if build_dir is not None and build_dir.is_dir():
            norm_rel = rel.rstrip("/")
            cands = ("index.html",) if not norm_rel else (f"{norm_rel}/index.html", f"{norm_rel}.html", norm_rel)
            if any(
                (t := _contained(build_dir, cand)) is not None and t.is_file()
                for cand in cands
            ):
                continue
            failures.append(f"missing-build: {url}")
        else:
            norm_rel = rel.rstrip("/")
            if not norm_rel:
                target = _contained(static_dir, "llms.txt")
                if target is None or not target.is_file():
                    failures.append(f"missing-static: {url} (static/llms.txt)")
                continue
            md_sub = f"{norm_rel}.md"
            target = _contained(static_dir / "md", md_sub)
            if target is None or not target.is_file():
                failures.append(f"missing-mirror: {url} (static/md/{md_sub})")
    return failures


def probe_http11(url: str) -> str | None:
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != "https":
        return f"non-https: {url}"
    if parsed.hostname != SITE_HOST or parsed.port not in (None, 443):
        return f"disallowed-host-or-port: {url}"
    target = parsed.path or "/"
    if parsed.query:
        target = f"{target}?{parsed.query}"
    is_md_file = parsed.path.startswith("/md/") and parsed.path.endswith(".md")
    is_llms_file = parsed.path.endswith(("llms.txt", "llms-full.txt", "docs_map.md"))
    allowed_types = ("text/markdown",) if is_md_file else (("text/markdown", "text/plain") if is_llms_file else ())
    headers = {"User-Agent": "shafthq-llms-hygiene/1.0"}
    if allowed_types:
        headers["Accept"] = "text/markdown, text/plain;q=0.9"
    ctx = ssl.create_default_context()
    last_err = ""
    for method in ("HEAD", "GET"):
        conn = http.client.HTTPSConnection(SITE_HOST, 443, timeout=TIMEOUT_S, context=ctx)
        try:
            conn.request(method, target, headers=headers)
            resp = conn.getresponse()
            resp.read(1024)
            status = resp.status
            media_type = (resp.getheader("Content-Type") or "").split(";", 1)[0].strip().lower()
            if method == "HEAD" and status in (403, 405):
                continue
            if status in (301, 302, 307, 308):
                loc = _clean_text(resp.getheader("Location") or "")
                kind = "redirect" if loc.startswith(SITE_URL) else "unexpected-redirect"
                return f"{kind}({status}): {url} -> {loc}"
            if status != 200:
                return f"http-{status}: {url}"
            if allowed_types and media_type not in allowed_types:
                return f"bad-content-type({_clean_text(media_type) or 'none'}): {url}"
            return None
        except Exception as exc:  # pragma: no cover - network error path
            last_err = _clean_text(f"{type(exc).__name__}: {exc}")
        finally:
            conn.close()
    return f"error({last_err}): {url}"


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify llms.txt and /md/* mirror links.")
    parser.add_argument("--static", type=Path, default=Path("static"))
    parser.add_argument("--build", type=Path, default=None)
    parser.add_argument("--offline", action="store_true")
    parser.add_argument("--output", type=Path, default=None)
    args = parser.parse_args()

    sources = collect_sources(args.static)
    if not sources:
        print("No llms.txt or /md/* sources found.", file=sys.stderr)
        return 1

    urls: list[str] = []
    seen: set[str] = set()
    for src in sources:
        for url in extract_site_urls(src.read_text(encoding="utf-8")):
            if url not in seen:
                seen.add(url)
                urls.append(url)

    if args.offline:
        failures = check_offline(urls, args.static, args.build)
    else:
        failures = []
        with concurrent.futures.ThreadPoolExecutor(max_workers=MAX_WORKERS) as pool:
            for err in pool.map(probe_http11, urls):
                if err:
                    failures.append(err)

    summary = f"Checked {len(urls)} unique {SITE_HOST} URLs across {len(sources)} source files ({len(failures)} failure(s))."
    print(summary)
    if args.output is not None:
        lines = ["# llms.txt & `/md/*` Link Hygiene Report", "", summary, ""]
        if failures:
            lines.extend(f"- {item}" for item in failures[:200])
            if len(failures) > 200:
                lines.append(f"- ... and {len(failures) - 200} more failure(s).")
        else:
            lines.append("All checked URLs passed.")
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_text("\n".join(lines) + "\n", encoding="utf-8")

    for item in failures[:50]:
        print(f"  - {item}", file=sys.stderr)
    if len(failures) > 50:
        print(f"  - ... and {len(failures) - 50} more failure(s).", file=sys.stderr)
    return 1 if failures else 0


if __name__ == "__main__":
    raise SystemExit(main())
