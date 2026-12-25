#!/usr/bin/env python3
"""Pure-stdlib SEO, GEO, redirect-chain, and media-hygiene CI gate (#1380).

Emits SARIF 2.1.0 and GitHub Actions annotations without external packages.
"""

from __future__ import annotations

import argparse
import html as html_lib
import json
import os
import re
import struct
import sys
import urllib.parse
import xml.etree.ElementTree as ET
from dataclasses import dataclass
from html.parser import HTMLParser
from pathlib import Path

SITE_HOST = "docs.automatest.org"
MANIFEST_SVG_DIRS = ("img/brand/", "img/mcp-clients/")
INTERNAL_SKIP_PREFIXES = ("/assets/", "/api/", "/SHAFT_ENGINE/")
GEO_REQUIRED_PATHS = (
    "/llms.txt",
    "/llms-full.txt",
    "/shaft/llms.txt",
    "/chaos/llms.txt",
    "/md/",
    "/md/chaos.md",
    "/md/shaft.md",
)
LLMS_MANIFEST_FILES = ("llms.txt", "shaft/llms.txt", "chaos/llms.txt")
FENCE_RE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
DISPLAY_NONE_RE = re.compile(r"(?:^|;)\s*display\s*:\s*none\b", re.I)
VOID_HTML_TAGS = frozenset(
    {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
)
GPS_IFD_TAG = 0x8825
SVG_UNSAFE_RE = re.compile(
    r"<script\b|<foreignObject\b|\bon[a-z]+\s*=|javascript\s*:|data\s*:\s*text/html",
    re.I,
)
SVG_TAG_RE = re.compile(r"<svg\b([^>]*)>", re.I | re.S)
ARCHIVE_ROUTE_RE = re.compile(r"/archive(?:/|$)")


@dataclass(frozen=True)
class Finding:
    rule_id: str
    level: str
    file: str
    message: str


def escape_gha_data(value: str) -> str:
    return value.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def escape_gha_prop(value: str) -> str:
    return escape_gha_data(value).replace(":", "%3A").replace(",", "%2C")


class _HeadAndLinkParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.html_lang = ""
        self.html_dir = ""
        self.in_head = False
        self.svg_depth = 0
        self.template_depth = 0
        self.noscript_depth = 0
        self.elem_stack: list[tuple[str, bool]] = []
        self.hidden_depth = 0
        self.in_h1 = False
        self.h1_hidden = False
        self.h1_buf: list[str] = []
        self.h1_count = 0
        self.in_title = False
        self.title_parts: list[str] = []
        self.in_jsonld = False
        self.jsonld_buf: list[str] = []
        self.jsonld_scripts: list[str] = []
        self.meta_desc = ""
        self.robots_contents: list[str] = []
        self.refresh_content = ""
        self.canonicals: list[str] = []
        self.hrefs: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        amap = {k.lower(): (v or "") for k, v in attrs}
        is_hidden_attr = "hidden" in amap or bool(DISPLAY_NONE_RE.search(amap.get("style", "")))
        if t == "html":
            self.html_lang = amap.get("lang", "").strip().lower()
            self.html_dir = amap.get("dir", "").strip().lower()
        elif t == "head":
            self.in_head = True
        elif t == "svg":
            self.svg_depth += 1
        elif t == "template":
            self.template_depth += 1
        elif t == "noscript":
            self.noscript_depth += 1
        elif t == "h1":
            if self.svg_depth == 0 and self.template_depth == 0 and self.noscript_depth == 0:
                self.in_h1 = True
                self.h1_hidden = is_hidden_attr or self.hidden_depth > 0
                self.h1_buf = []
        elif t == "title" and self.in_head and self.svg_depth == 0:
            self.in_title = True
        elif t == "meta" and self.in_head and self.svg_depth == 0:
            name = amap.get("name", "").strip().lower()
            equiv = amap.get("http-equiv", "").strip().lower()
            content = amap.get("content", "").strip()
            if name == "description" and content:
                self.meta_desc = content
            elif name == "robots" and content:
                self.robots_contents.append(content)
            elif equiv == "refresh" and content:
                self.refresh_content = content
        elif t == "link" and self.in_head and self.svg_depth == 0:
            rel_tokens = amap.get("rel", "").lower().split()
            if "canonical" in rel_tokens and amap.get("href"):
                self.canonicals.append(amap["href"].strip())
        elif t == "script":
            stype = amap.get("type", "").split(";", 1)[0].strip().lower()
            if stype == "application/ld+json":
                self.in_jsonld = True
                self.jsonld_buf = []
        elif t == "a":
            href = amap.get("href", "").strip()
            if href:
                self.hrefs.append(href)
        if t not in VOID_HTML_TAGS:
            self.elem_stack.append((t, is_hidden_attr))
            if is_hidden_attr:
                self.hidden_depth += 1

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t == "head":
            self.in_head = False
        elif t == "svg" and self.svg_depth > 0:
            self.svg_depth -= 1
        elif t == "template" and self.template_depth > 0:
            self.template_depth -= 1
        elif t == "noscript" and self.noscript_depth > 0:
            self.noscript_depth -= 1
        elif t == "h1" and self.in_h1:
            if not self.h1_hidden and "".join(self.h1_buf).strip():
                self.h1_count += 1
            self.in_h1 = False
            self.h1_hidden = False
            self.h1_buf = []
        elif t == "title":
            self.in_title = False
        elif t == "script" and self.in_jsonld:
            self.in_jsonld = False
            self.jsonld_scripts.append("".join(self.jsonld_buf))
        for idx in range(len(self.elem_stack) - 1, -1, -1):
            if self.elem_stack[idx][0] == t:
                for _, was_hidden in self.elem_stack[idx:]:
                    if was_hidden and self.hidden_depth > 0:
                        self.hidden_depth -= 1
                del self.elem_stack[idx:]
                break

    def handle_data(self, data: str) -> None:
        if self.in_title:
            self.title_parts.append(data)
        elif self.in_jsonld:
            self.jsonld_buf.append(data)
        elif self.in_h1 and not self.h1_hidden and self.hidden_depth == 0:
            self.h1_buf.append(data)

    @property
    def title(self) -> str:
        return "".join(self.title_parts).strip()

    @property
    def robots_tokens(self) -> set[str]:
        tokens: set[str] = set()
        for val in self.robots_contents:
            tokens.update(tok.strip().lower() for tok in re.split(r"[\s,]+", val) if tok.strip())
        return tokens

    @property
    def is_noindex(self) -> bool:
        return "noindex" in self.robots_tokens


def _route_for_html(build_dir: Path, html_path: Path) -> str:
    rel = html_path.relative_to(build_dir).as_posix()
    if rel == "index.html":
        return "/"
    if rel.endswith("/index.html"):
        return "/" + rel[: -len("/index.html")]
    if rel.endswith(".html"):
        return "/" + rel[: -len(".html")]
    return "/" + rel


def _route_exists(build_dir: Path, route_path: str) -> bool:
    clean = urllib.parse.unquote(route_path).split("?", 1)[0].split("#", 1)[0]
    base_res = build_dir.resolve()
    rel = clean.lstrip("/").rstrip("/")
    candidates = ("index.html",) if not rel else (rel, f"{rel}/index.html", f"{rel}.html")
    for cand in candidates:
        target = (base_res / cand).resolve()
        if target.is_relative_to(base_res) and target.is_file():
            return True
    return False


def _norm_route(route_path: str) -> str:
    clean = urllib.parse.unquote(route_path).split("?", 1)[0].split("#", 1)[0].rstrip("/")
    return clean or "/"


def _robots_rule_matches(pattern: str, target: str) -> bool:
    """RFC 9309 O(|pattern|*|target|) two-pointer glob matcher supporting * and trailing $."""
    if not pattern:
        return False
    end_anchored = pattern.endswith("$")
    pat = pattern[:-1] if end_anchored else (pattern if pattern.endswith("*") else pattern + "*")
    # Collapse consecutive '*' to keep matching strictly linear on redundant wildcards.
    collapsed: list[str] = []
    for ch in pat:
        if ch == "*" and collapsed and collapsed[-1] == "*":
            continue
        collapsed.append(ch)
    pat = "".join(collapsed)
    pi = ti = 0
    star_pi = -1
    star_ti = 0
    plen, tlen = len(pat), len(target)
    while ti < tlen:
        if pi < plen and pat[pi] == "*":
            star_pi = pi
            pi += 1
            star_ti = ti
        elif pi < plen and pat[pi] == target[ti]:
            pi += 1
            ti += 1
        elif star_pi != -1:
            pi = star_pi + 1
            star_ti += 1
            ti = star_ti
        else:
            return False
    while pi < plen and pat[pi] == "*":
        pi += 1
    return pi == plen


def _robots_group_disallows(rules: list[tuple[str, str]], target: str) -> bool:
    best_len = -1
    best_allow = True
    for directive, pattern in rules:
        if not pattern:
            continue
        if _robots_rule_matches(pattern, target):
            plen = len(pattern.encode("utf-8"))
            if plen > best_len or (plen == best_len and directive == "allow"):
                best_len = plen
                best_allow = directive == "allow"
    return best_len >= 0 and not best_allow


def _parse_robots_groups(text: str) -> list[tuple[str, list[tuple[str, str]]]]:
    """Parse robots.txt and merge groups per case-folded User-agent (RFC 9309 §2.2.1)."""
    clean_text = text.lstrip("\ufeff")
    raw_groups: list[tuple[list[str], list[tuple[str, str]]]] = []
    agents: list[str] = []
    rules: list[tuple[str, str]] = []
    seen_rule = False
    for raw_line in clean_text.splitlines():
        line = raw_line.split("#", 1)[0].strip()
        if not line or ":" not in line:
            continue
        key, val = line.split(":", 1)
        k = key.strip().lower()
        v = val.strip()
        if k == "user-agent":
            if seen_rule:
                raw_groups.append((agents, rules))
                agents = []
                rules = []
                seen_rule = False
            if v:
                agents.append(v)
        elif k in ("allow", "disallow"):
            if agents:
                rules.append((k, v))
                seen_rule = True
    if agents:
        raw_groups.append((agents, rules))

    merged: dict[str, tuple[str, list[tuple[str, str]]]] = {}
    for group_agents, group_rules in raw_groups:
        for agent in group_agents:
            key = agent.casefold()
            if key not in merged:
                merged[key] = (agent, [])
            merged[key][1].extend(group_rules)
    return list(merged.values())


def audit_robots(root_dir: Path, label_prefix: str) -> list[Finding]:
    robots_path = root_dir / "robots.txt"
    file_ref = f"{label_prefix}/robots.txt"
    if not robots_path.is_file():
        return [Finding("seo/robots-missing", "error", file_ref, f"Missing {file_ref}.")]
    text = robots_path.read_text(encoding="utf-8-sig", errors="replace")
    findings: list[Finding] = []
    for agent, rules in _parse_robots_groups(text):
        for geo_path in GEO_REQUIRED_PATHS:
            if _robots_group_disallows(rules, geo_path):
                findings.append(
                    Finding(
                        "seo/robots-blocks-geo",
                        "error",
                        file_ref,
                        f"robots.txt group ({agent}) disallows GEO path {geo_path}.",
                    )
                )
    return findings


def _strip_inline_code_spans(line: str) -> str:
    """Replace CommonMark inline backtick code spans with spaces in strict O(n) time."""
    if "`" not in line:
        return line
    n = len(line)
    runs: list[tuple[int, int, int]] = []
    by_len: dict[int, list[int]] = {}
    i = 0
    while i < n:
        if line[i] != "`":
            i += 1
            continue
        j = i + 1
        while j < n and line[j] == "`":
            j += 1
        rlen = j - i
        ridx = len(runs)
        runs.append((i, j, rlen))
        by_len.setdefault(rlen, []).append(ridx)
        i = j

    out: list[str] = []
    cursors: dict[int, int] = {}
    pos = 0
    ridx = 0
    num_runs = len(runs)
    while ridx < num_runs:
        start, _end, rlen = runs[ridx]
        indices = by_len[rlen]
        c = cursors.get(rlen, 0)
        while c < len(indices) and indices[c] <= ridx:
            c += 1
        cursors[rlen] = c
        if c < len(indices):
            close_idx = indices[c]
            close_end = runs[close_idx][1]
            if start > pos:
                out.append(line[pos:start])
            out.append(" " * (close_end - start))
            pos = close_end
            cursors[rlen] = c + 1
            ridx = close_idx + 1
        else:
            ridx += 1
    if pos < n:
        out.append(line[pos:])
    return "".join(out)


def _normalize_internal_url(raw: str) -> str | None:
    cleaned = raw.strip()
    if cleaned.startswith("/") and not cleaned.startswith("//"):
        return cleaned.split("?", 1)[0].split("#", 1)[0]
    parsed = urllib.parse.urlsplit(cleaned)
    if parsed.scheme in ("http", "https") and parsed.hostname == SITE_HOST:
        return parsed.path or "/"
    return None


def _scan_line_urls(line: str) -> list[str]:
    """Strict O(n) extractor for markdown links (with optional <...> and title) and bare site URLs."""
    text = _strip_inline_code_spans(line)
    n = len(text)
    found: list[str] = []
    consumed: list[tuple[int, int]] = []
    no_more_angle = False
    no_more_paren = False
    i = 0
    while i < n:
        if text[i] != "[":
            i += 1
            continue
        # Advance linearly to next ']' without crossing another '[' (prevents quadratic rescan).
        j = i + 1
        nested_open = -1
        while j < n and text[j] != "]":
            if text[j] == "[":
                nested_open = j
                break
            if text[j] == "\\" and j + 1 < n:
                j += 2
                continue
            j += 1
        if nested_open != -1:
            i = nested_open
            continue
        if j >= n or text[j] != "]" or j + 1 >= n or text[j + 1] != "(":
            i = j + 1
            continue
        p = j + 2
        while p < n and text[p] in " \t":
            p += 1
        if p >= n:
            break
        if text[p] == "<":
            if no_more_angle:
                i = p + 1
                continue
            end_angle = text.find(">", p + 1)
            if end_angle == -1:
                no_more_angle = True
                i = p + 1
                continue
            dest = text[p + 1 : end_angle]
            if no_more_paren:
                i = end_angle + 1
                continue
            close_paren = text.find(")", end_angle + 1)
            if close_paren == -1:
                no_more_paren = True
                i = end_angle + 1
                continue
            found.append(dest)
            consumed.append((i, close_paren + 1))
            i = close_paren + 1
            continue
        start_dest = p
        paren_depth = 0
        while p < n:
            ch = text[p]
            if ch in " \t":
                break
            if ch == "(":
                paren_depth += 1
            elif ch == ")":
                if paren_depth == 0:
                    break
                paren_depth -= 1
            p += 1
        dest = text[start_dest:p]
        if p < n and text[p] == ")":
            close_paren = p
        elif no_more_paren:
            i = p + 1
            continue
        else:
            close_paren = text.find(")", p)
            if close_paren == -1:
                no_more_paren = True
                i = p + 1
                continue
        if dest:
            found.append(dest)
            consumed.append((i, close_paren + 1))
        i = close_paren + 1

    # Also scan bare https://docs.automatest.org/... and http://docs.automatest.org/... URLs outside links.
    prefixes = (f"https://{SITE_HOST}/", f"http://{SITE_HOST}/")
    for pref in prefixes:
        pos = 0
        ci = 0
        clen = len(consumed)
        while True:
            idx = text.find(pref, pos)
            if idx == -1:
                break
            end = idx
            while end < n and not text[end].isspace() and text[end] not in "<>\"'()[]":
                end += 1
            pos = end
            while ci < clen and consumed[ci][1] <= idx:
                ci += 1
            if ci < clen and consumed[ci][0] <= idx:
                continue
            raw = text[idx:end].rstrip(".,;:!?")
            if raw:
                found.append(raw)
    return found


def _extract_llms_internal_paths(markdown_text: str) -> list[str]:
    paths: list[str] = []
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
        for raw in _scan_line_urls(line):
            clean = _normalize_internal_url(raw)
            if clean and clean not in seen:
                seen.add(clean)
                paths.append(clean)
    return paths


def audit_llms_routes(build_dir: Path) -> list[Finding]:
    findings: list[Finding] = []
    for rel in LLMS_MANIFEST_FILES:
        manifest = build_dir / rel
        if not manifest.is_file():
            continue
        text = manifest.read_text(encoding="utf-8", errors="replace")
        for route_path in _extract_llms_internal_paths(text):
            if not _route_exists(build_dir, route_path):
                findings.append(
                    Finding(
                        "seo/llms-dead-route",
                        "error",
                        f"build/{rel}",
                        f"Dead internal route referenced in {rel}: {route_path}.",
                    )
                )
    return findings


def _load_sitemap_routes(build_dir: Path) -> set[str]:
    sm = build_dir / "sitemap.xml"
    if not sm.is_file():
        return set()
    routes: set[str] = set()
    root = ET.fromstring(sm.read_text(encoding="utf-8"))
    for elem in root.iter():
        if elem.tag.endswith("loc") and elem.text:
            parsed = urllib.parse.urlsplit(elem.text.strip())
            routes.add(_norm_route(parsed.path))
    return routes


def _tiff_has_gps_ifd(tiff: bytes) -> bool:
    if len(tiff) < 8:
        return False
    endian = tiff[:2]
    fmt = "<" if endian == b"II" else (">" if endian == b"MM" else "")
    if not fmt:
        return False
    if struct.unpack(fmt + "H", tiff[2:4])[0] != 42:
        return False
    offset = struct.unpack(fmt + "I", tiff[4:8])[0]
    if offset + 2 > len(tiff):
        return False
    count = struct.unpack(fmt + "H", tiff[offset : offset + 2])[0]
    pos = offset + 2
    for _ in range(count):
        if pos + 12 > len(tiff):
            break
        if struct.unpack(fmt + "H", tiff[pos : pos + 2])[0] == GPS_IFD_TAG:
            return True
        pos += 12
    return False


def has_gps_exif(path: Path) -> bool:
    data = path.read_bytes()
    suffix = path.suffix.lower()
    if suffix in (".jpg", ".jpeg"):
        if not data.startswith(b"\xff\xd8"):
            return False
        pos = 2
        while pos < len(data):
            if data[pos] != 0xFF:
                pos += 1
                continue
            while pos < len(data) and data[pos] == 0xFF:
                pos += 1
            if pos >= len(data):
                break
            marker = data[pos]
            pos += 1
            if marker in (0xD9, 0xDA):
                break
            if marker in (0x00, 0x01, 0xD8) or 0xD0 <= marker <= 0xD7:
                continue
            if pos + 2 > len(data):
                break
            length = struct.unpack(">H", data[pos : pos + 2])[0]
            if length < 2 or pos + length > len(data):
                break
            payload = data[pos + 2 : pos + length]
            if marker == 0xE1 and payload.startswith(b"Exif\x00\x00"):
                if _tiff_has_gps_ifd(payload[6:]):
                    return True
            pos += length
    elif suffix == ".png":
        if not data.startswith(b"\x89PNG\r\n\x1a\n"):
            return False
        pos = 8
        while pos + 12 <= len(data):
            length = struct.unpack(">I", data[pos : pos + 4])[0]
            ctype = data[pos + 4 : pos + 8]
            chunk = data[pos + 8 : pos + 8 + length]
            if ctype == b"eXIf" and _tiff_has_gps_ifd(chunk):
                return True
            if ctype == b"IEND":
                break
            pos += 12 + length
    elif suffix == ".webp":
        if len(data) < 12 or data[:4] != b"RIFF" or data[8:12] != b"WEBP":
            return False
        pos = 12
        while pos + 8 <= len(data):
            ctype = data[pos : pos + 4]
            length = struct.unpack("<I", data[pos + 4 : pos + 8])[0]
            chunk = data[pos + 8 : pos + 8 + length]
            if ctype == b"EXIF":
                tiff = chunk[6:] if chunk.startswith(b"Exif\x00\x00") else chunk
                if _tiff_has_gps_ifd(tiff):
                    return True
            pos += 8 + length + (length & 1)
    return False


def _is_valid_jsonld(raw_ld: str) -> tuple[bool, str]:
    try:
        doc = json.loads(raw_ld)
    except json.JSONDecodeError as exc:
        return False, f"Invalid JSON-LD: {exc.msg}."
    items = doc if isinstance(doc, list) else [doc]
    if not items:
        return False, "JSON-LD array must not be empty."
    for item in items:
        if not isinstance(item, dict) or ("@context" not in item and "@graph" not in item and "@type" not in item):
            return False, "JSON-LD items must be objects with @context/@graph/@type."
    return True, ""


def audit_build(build_dir: Path) -> list[Finding]:
    findings: list[Finding] = []
    sitemap_routes = _load_sitemap_routes(build_dir)
    redirects: dict[str, tuple[str, str]] = {}
    noindex_routes: set[str] = set()
    parsed_pages: list[tuple[str, str, _HeadAndLinkParser]] = []

    for html_path in sorted(build_dir.rglob("*.html")):
        rel = html_path.relative_to(build_dir).as_posix()
        if re.match(r"^google[a-f0-9]+\.html$", rel, re.I):
            continue
        parser = _HeadAndLinkParser()
        parser.feed(html_path.read_text(encoding="utf-8", errors="replace"))
        route = _norm_route(_route_for_html(build_dir, html_path))
        if parser.refresh_content:
            m = re.search(r"url\s*=\s*['\"]?([^'\"\s;]+)", parser.refresh_content, re.I)
            if m:
                raw_target = m.group(1)
                resolved = urllib.parse.urljoin(f"https://{SITE_HOST}{route}/", raw_target)
                rp = urllib.parse.urlsplit(resolved)
                if rp.scheme == "https" and rp.hostname == SITE_HOST:
                    redirects[route] = (_norm_route(rp.path), f"build/{rel}")
                    continue
        if parser.is_noindex:
            noindex_routes.add(route)
        parsed_pages.append((route, f"build/{rel}", parser))

    for src, (dst, file_ref) in redirects.items():
        if src in sitemap_routes:
            findings.append(Finding("seo/sitemap-redirect", "error", file_ref, f"Sitemap route {src} is a redirect stub."))
        if not _route_exists(build_dir, dst):
            findings.append(Finding("seo/broken-redirect", "error", file_ref, f"Redirect {src} -> {dst} targets missing route."))
        elif dst in redirects:
            findings.append(Finding("seo/redirect-chain", "error", file_ref, f"Multi-hop redirect chain: {src} -> {dst} -> {redirects[dst][0]}."))
        elif dst in noindex_routes and not ARCHIVE_ROUTE_RE.search(dst):
            findings.append(Finding("seo/redirect-noindex", "error", file_ref, f"Redirect {src} -> {dst} targets a noindex page."))

    for route, file_ref, parser in parsed_pages:
        if not parser.title:
            findings.append(Finding("seo/missing-title", "error", file_ref, f"{route} missing <title>."))
        if not parser.meta_desc:
            findings.append(Finding("seo/missing-description", "error", file_ref, f"{route} missing <meta name='description'>."))
        is_h1_exempt = (
            route == "/404"
            or route == "/search"
            or route.startswith("/search/")
            or parser.is_noindex
        )
        if not is_h1_exempt:
            if parser.h1_count == 0:
                findings.append(Finding("seo/h1-missing", "error", file_ref, f"{route} missing <h1>."))
            elif parser.h1_count > 1:
                findings.append(
                    Finding(
                        "seo/h1-duplicate",
                        "error",
                        file_ref,
                        f"{route} declares {parser.h1_count} <h1> elements (expected 1).",
                    )
                )
        if route in ("/search", "/404") and not parser.is_noindex:
            findings.append(Finding("seo/expected-noindex", "error", file_ref, f"{route} must emit robots noindex."))
        if parser.is_noindex and ({"index", "all"} & parser.robots_tokens):
            findings.append(Finding("seo/conflicting-robots", "error", file_ref, f"{route} emits conflicting noindex and index/all tokens."))
        if route in sitemap_routes and parser.is_noindex:
            findings.append(Finding("seo/sitemap-noindex", "error", file_ref, f"Sitemap route {route} emits noindex."))
        if parser.html_lang.startswith("ar") and parser.html_dir != "rtl":
            findings.append(Finding("seo/ar-missing-rtl", "error", file_ref, f"Arabic page {route} missing dir='rtl'."))
        for canonical in parser.canonicals:
            cp = urllib.parse.urlsplit(canonical)
            if cp.scheme != "https" or cp.hostname != SITE_HOST:
                findings.append(Finding("seo/invalid-canonical", "error", file_ref, f"Non-canonical host/scheme: {canonical}."))
                continue
            target_route = _norm_route(cp.path)
            if target_route in redirects:
                findings.append(Finding("seo/invalid-canonical", "error", file_ref, f"Canonical targets redirect stub: {canonical}."))
            elif not _route_exists(build_dir, target_route) or (target_route in noindex_routes and (not parser.is_noindex or target_route != route)):
                findings.append(Finding("seo/invalid-canonical", "error", file_ref, f"Canonical target missing or noindex: {canonical}."))
        for raw_ld in parser.jsonld_scripts:
            ok, msg = _is_valid_jsonld(raw_ld)
            if not ok:
                findings.append(Finding("seo/invalid-jsonld", "error", file_ref, msg))
        for href in parser.hrefs:
            if not href.startswith("/") or href.startswith("//"):
                continue
            clean = href.split("?", 1)[0].split("#", 1)[0]
            if not clean or clean.startswith(INTERNAL_SKIP_PREFIXES) or (clean.startswith("/md/") and "/archive/" in clean):
                continue
            if not _route_exists(build_dir, clean):
                findings.append(Finding("seo/broken-internal-link", "error", file_ref, f"Broken internal link on {route}: {href}."))
    findings.extend(audit_robots(build_dir, "build"))
    findings.extend(audit_llms_routes(build_dir))
    return findings


def audit_media(static_dir: Path) -> list[Finding]:
    findings: list[Finding] = []
    for svg_path in sorted(p for p in static_dir.rglob("*") if p.is_file() and p.suffix.lower() == ".svg"):
        rel = svg_path.relative_to(static_dir).as_posix()
        text = svg_path.read_text(encoding="utf-8", errors="replace")
        if SVG_UNSAFE_RE.search(text) or SVG_UNSAFE_RE.search(html_lib.unescape(text)):
            findings.append(Finding("media/unsafe-svg", "error", f"static/{rel}", "SVG contains unsafe script, foreignObject, on*, or executable URI."))
        if not any(rel.startswith(prefix) for prefix in MANIFEST_SVG_DIRS):
            match = SVG_TAG_RE.search(text)
            attrs = match.group(1) if match else ""
            missing = [k for k in ("width", "height", "viewBox") if not re.search(rf"(?<![\w:-]){k}\s*=", attrs)]
            if missing:
                findings.append(Finding("media/svg-missing-dims", "error", f"static/{rel}", f"Non-manifest SVG missing {', '.join(missing)}."))
    for img_path in sorted(p for p in static_dir.rglob("*") if p.is_file() and p.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp")):
        rel = img_path.relative_to(static_dir).as_posix()
        if has_gps_exif(img_path):
            findings.append(Finding("media/exif-gps", "error", f"static/{rel}", "Raster asset contains GPS EXIF tag 0x8825."))
    return findings


def to_sarif(findings: list[Finding]) -> dict:
    rules_seen: dict[str, dict] = {}
    results: list[dict] = []
    for f in findings:
        rules_seen.setdefault(f.rule_id, {"id": f.rule_id, "shortDescription": {"text": f.rule_id}})
        results.append(
            {
                "ruleId": f.rule_id,
                "level": f.level,
                "message": {"text": f.message},
                "locations": [{"physicalLocation": {"artifactLocation": {"uri": f.file}}}],
            }
        )
    return {
        "$schema": "https://json.schemastore.org/sarif-2.1.0.json",
        "version": "2.1.0",
        "runs": [
            {
                "tool": {
                    "driver": {
                        "name": "shafthq-seo-geo-gate",
                        "version": "1.0.0",
                        "rules": list(rules_seen.values()),
                    }
                },
                "results": results,
            }
        ],
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="SEO/GEO, redirect-chain, and media hygiene gate.")
    parser.add_argument("--build", type=Path, default=Path("build"))
    parser.add_argument("--static", type=Path, default=Path("static"))
    parser.add_argument("--sarif", type=Path, default=None)
    args = parser.parse_args()

    findings: list[Finding] = []
    if args.build.is_dir():
        findings.extend(audit_build(args.build))
    else:
        findings.append(Finding("seo/missing-build", "error", str(args.build), "Built site directory not found."))
    if args.static.is_dir():
        findings.extend(audit_media(args.static))
        findings.extend(audit_robots(args.static, "static"))

    if args.sarif is not None:
        args.sarif.parent.mkdir(parents=True, exist_ok=True)
        args.sarif.write_text(json.dumps(to_sarif(findings), indent=2) + "\n", encoding="utf-8")

    is_gha = os.environ.get("GITHUB_ACTIONS", "").lower() == "true"
    for f in findings:
        if is_gha:
            print(f"::{f.level} file={escape_gha_prop(f.file)}::{escape_gha_data(f'{f.rule_id}: {f.message}')}")
        else:
            print(f"[{f.level}] {f.rule_id} {f.file}: {f.message}", file=sys.stderr)

    errors = sum(1 for f in findings if f.level == "error")
    print(f"seo-geo-gate: {len(findings)} finding(s), {errors} error(s).")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
