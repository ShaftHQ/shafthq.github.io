"""Unit tests for pure-stdlib SEO/GEO gate and llms.txt mirror verifier."""

from __future__ import annotations

import struct
import sys
import tempfile
import time
import unittest
import zlib
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))

import check_llms_md_links  # noqa: E402
import seo_geo_gate  # noqa: E402


def _make_tiff_with_gps() -> bytes:
    header = b"II" + struct.pack("<HI", 42, 8)
    ifd = struct.pack("<H", 1) + struct.pack("<HHII", 0x8825, 4, 1, 26) + struct.pack("<I", 0)
    return header + ifd


def _make_jpeg_with_fill(app1: bytes) -> bytes:
    seg = b"\xff\xff\xff\xe1" + struct.pack(">H", len(app1) + 2) + app1
    return b"\xff\xd8" + seg + b"\xff\xd9"


def _make_png(chunks: list[tuple[bytes, bytes]]) -> bytes:
    out = [b"\x89PNG\r\n\x1a\n"]
    for ctype, body in chunks:
        crc = zlib.crc32(ctype + body) & 0xFFFFFFFF
        out.append(struct.pack(">I", len(body)) + ctype + body + struct.pack(">I", crc))
    return b"".join(out)


class SeoGeoGateTest(unittest.TestCase):
    def test_extract_site_urls_skips_fences_and_probe_rejects_http(self) -> None:
        md = (
            "- [ok](https://docs.automatest.org/md/chaos/index.md#intro)\n"
            "```md\n[skip](https://docs.automatest.org/md/fake.md)\n```\n"
            "- [ext](https://example.com/a)\n"
        )
        self.assertEqual(
            check_llms_md_links.extract_site_urls(md),
            ["https://docs.automatest.org/md/chaos/index.md"],
        )
        self.assertEqual(
            check_llms_md_links.probe_http11("http://docs.automatest.org/llms.txt"),
            "non-https: http://docs.automatest.org/llms.txt",
        )

    def test_check_offline_root_url_uses_llms_txt_not_md_dot_md(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            static_dir = Path(tmp)
            self.assertEqual(
                check_llms_md_links.check_offline(["https://docs.automatest.org/"], static_dir, None),
                ["missing-static: https://docs.automatest.org/ (static/llms.txt)"],
            )
            (static_dir / "llms.txt").write_text("# Hub\n", encoding="utf-8")
            (static_dir / "md").mkdir()
            self.assertEqual(
                check_llms_md_links.check_offline(
                    ["https://docs.automatest.org/", "https://docs.automatest.org"],
                    static_dir,
                    None,
                ),
                [],
            )
            # Prevent md/../ escape back into static/llms.txt
            traversal = check_llms_md_links.check_offline(
                ["https://docs.automatest.org/md/../llms.txt"],
                static_dir,
                None,
            )
            self.assertEqual(len(traversal), 1)
            self.assertTrue(traversal[0].startswith("missing-static:"))
            with tempfile.TemporaryDirectory() as outside:
                ext_llms = Path(outside) / "llms.txt"
                ext_llms.write_text("# Outside\n", encoding="utf-8")
                (static_dir / "llms.txt").unlink()
                (static_dir / "llms.txt").symlink_to(ext_llms)
                self.assertEqual(
                    check_llms_md_links.check_offline(["https://docs.automatest.org/"], static_dir, None),
                    ["missing-static: https://docs.automatest.org/ (static/llms.txt)"],
                )

    def test_media_checks_svg_and_gps_exif(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "bad.svg").write_text('<svg stroke-width="2" viewBox="0 0 10 10"><script>alert(1)</script></svg>', encoding="utf-8")
            (root / "gps.jpg").write_bytes(_make_jpeg_with_fill(b"Exif\x00\x00" + _make_tiff_with_gps()))
            (root / "gps.png").write_bytes(_make_png([(b"eXIf", _make_tiff_with_gps()), (b"IEND", b"")]))
            (root / "clean.svg").write_text('<svg width="10" height="10" viewBox="0 0 10 10"></svg>', encoding="utf-8")
            findings = seo_geo_gate.audit_media(root)
            ids = {f.rule_id for f in findings}
            self.assertIn("media/unsafe-svg", ids)
            self.assertIn("media/svg-missing-dims", ids)
            self.assertIn("media/exif-gps", ids)
            self.assertEqual(sum(1 for f in findings if f.rule_id == "media/exif-gps"), 2)

    def test_audit_build_catches_redirect_chain_svg_title_and_jsonld_array(self) -> None:
        # assert-justified: literal HTML fixtures for SEO/GEO gate parser unit test
        home_html = "\n".join([
            "<!doctype html>",
            '<html lang="en"><head>',
            '<meta name="description" content="desc">',
            '<link rel="canonical" href="https://docs.automatest.org/">',
            '<script type="application/ld+json">[{"@context":"https://schema.org","@type":"WebSite"}]</script>',
            "</head>",
            "<body>",
            "<svg><title>Icon</title></svg>",
            '<a href="/missing">x</a>',
            "</body></html>",
        ])
        search_html = "\n".join([
            "<html><head>",
            "<title>Search</title>",
            '<meta name="description" content="s">',
            "</head></html>",
        ])
        with tempfile.TemporaryDirectory() as tmp:
            b = Path(tmp)
            (b / "index.html").write_text(home_html, encoding="utf-8")
            (b / "search").mkdir()
            (b / "search" / "index.html").write_text(search_html, encoding="utf-8")
            (b / "a").mkdir()
            (b / "b").mkdir()
            (b / "a" / "index.html").write_text('<html><head><meta http-equiv="refresh" content="0; url=/b"></head></html>', encoding="utf-8")
            (b / "b" / "index.html").write_text('<html><head><meta http-equiv="refresh" content="0; url=/"></head></html>', encoding="utf-8")
            findings = seo_geo_gate.audit_build(b)
            ids = {f.rule_id for f in findings}
            self.assertIn("seo/missing-title", ids)
            self.assertNotIn("seo/invalid-jsonld", ids)
            self.assertIn("seo/broken-internal-link", ids)
            self.assertIn("seo/expected-noindex", ids)
            self.assertIn("seo/redirect-chain", ids)
            sarif = seo_geo_gate.to_sarif(findings)
            self.assertEqual(sarif["version"], "2.1.0")
            self.assertEqual(len(sarif["runs"][0]["results"]), len(findings))

    def test_gha_escaping(self) -> None:
        self.assertEqual(seo_geo_gate.escape_gha_data("a%b\r\nc"), "a%25b%0D%0Ac")
        self.assertEqual(seo_geo_gate.escape_gha_prop("a:b,c"), "a%3Ab%2Cc")

    def test_h1_missing_duplicate_and_exemptions(self) -> None:
        # assert-justified: literal HTML fixtures for H1 SEO check
        def _page(body: str, extra_head: str = "") -> str:
            return (
                "<!doctype html><html lang='en'><head>"
                "<title>T</title><meta name='description' content='d'>"
                f"{extra_head}</head><body>{body}</body></html>"
            )

        with tempfile.TemporaryDirectory() as tmp:
            b = Path(tmp)
            (b / "robots.txt").write_text("User-agent: *\nAllow: /\nDisallow: /assets/\n", encoding="utf-8")
            (b / "index.html").write_text(_page("<h1>Home</h1><template><h1>Ignored</h1></template>"), encoding="utf-8")
            (b / "no-h1").mkdir()
            (b / "no-h1" / "index.html").write_text(_page("<p>Missing heading</p>"), encoding="utf-8")
            (b / "dup-h1").mkdir()
            (b / "dup-h1" / "index.html").write_text(_page("<h1>One</h1><h1>Two</h1>"), encoding="utf-8")
            # Exempt pages: 404, search, noindex, redirect stub
            (b / "404.html").write_text(_page("<p>Not found</p>", '<meta name="robots" content="noindex">'), encoding="utf-8")
            (b / "search").mkdir()
            (b / "search" / "index.html").write_text(_page("<p>Search</p>", '<meta name="robots" content="noindex">'), encoding="utf-8")
            (b / "private").mkdir()
            (b / "private" / "index.html").write_text(_page("<p>Noindex</p>", '<meta name="robots" content="noindex">'), encoding="utf-8")
            (b / "redir").mkdir()
            (b / "redir" / "index.html").write_text('<html><head><meta http-equiv="refresh" content="0; url=/"></head></html>', encoding="utf-8")

            findings = seo_geo_gate.audit_build(b)
            h1_findings = [(f.rule_id, f.file) for f in findings if f.rule_id.startswith("seo/h1-")]
            self.assertEqual(
                h1_findings,
                [
                    ("seo/h1-duplicate", "build/dup-h1/index.html"),
                    ("seo/h1-missing", "build/no-h1/index.html"),
                ],
            )

    def test_robots_missing_and_blocks_geo(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            missing = seo_geo_gate.audit_robots(root, "static")
            self.assertEqual([f.rule_id for f in missing], ["seo/robots-missing"])

            (root / "robots.txt").write_text(
                "User-agent: *\nAllow: /\nDisallow: /assets/\n",
                encoding="utf-8",
            )
            self.assertEqual(seo_geo_gate.audit_robots(root, "static"), [])

            (root / "robots.txt").write_text(
                "User-agent: *\nAllow: /\nDisallow: /md/\n\nUser-agent: GPTBot\nDisallow: /llms.txt\nDisallow: /shaft/llms.txt\nDisallow: /chaos/llms.txt\n",
                encoding="utf-8",
            )
            blocked = seo_geo_gate.audit_robots(root, "static")
            self.assertEqual(len(blocked), 6)
            self.assertTrue(all(f.rule_id == "seo/robots-blocks-geo" for f in blocked))

    def test_llms_dead_route_detection(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            b = Path(tmp)
            (b / "md" / "chaos").mkdir(parents=True)
            (b / "md" / "chaos" / "index.md").write_text("# Chaos\n", encoding="utf-8")
            (b / "shaft").mkdir()
            (b / "chaos").mkdir()
            (b / "llms.txt").write_text(
                "# Hub\n"
                "- [Ok](https://docs.automatest.org/md/chaos/index.md)\n"
                "- [Dead](https://docs.automatest.org/md/chaos/missing.md)\n"
                "- [Ext](https://example.com/nope)\n"
                "```md\n- [Fenced](https://docs.automatest.org/md/ignored.md)\n```\n",
                encoding="utf-8",
            )
            (b / "shaft" / "llms.txt").write_text(
                "# SHAFT\n- [DeadShaft](/shaft/nonexistent)\n",
                encoding="utf-8",
            )
            (b / "chaos" / "llms.txt").write_text(
                "# Chaos\n- [Live](/md/chaos/index.md#anchor)\n",
                encoding="utf-8",
            )
            findings = seo_geo_gate.audit_llms_routes(b)
            self.assertEqual(
                [(f.rule_id, f.file) for f in findings],
                [
                    ("seo/llms-dead-route", "build/llms.txt"),
                    ("seo/llms-dead-route", "build/shaft/llms.txt"),
                ],
            )

    def test_redos_resilience_bom_rfc9309_merge_and_hidden_h1(self) -> None:
        # P0-1: linear robots glob & markdown link scan on adversarial inputs
        self.assertFalse(seo_geo_gate._robots_rule_matches("*" * 20 + "z$", "/" + "a" * 200))
        self.assertTrue(seo_geo_gate._robots_rule_matches("/*.md$", "/md/chaos.md"))
        self.assertEqual(seo_geo_gate._extract_llms_internal_paths("[a" * 30000), [])

        # P0-2 + P1-1: UTF-8 BOM, RFC 9309 group merge, byte-length specificity, /llms-full.txt & /*.md$
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            (root / "robots.txt").write_text(
                "\ufeffUser-agent: *\nDisallow: /llms-full.txt\nDisallow: /*.md$\n\n"
                "User-agent: gptbot\nDisallow: /llms.txt\n\n"
                "User-agent: GPTBot\nAllow: /llms.txt\n",
                encoding="utf-8",
            )
            findings = seo_geo_gate.audit_robots(root, "build")
            msgs = [f.message for f in findings]
            self.assertTrue(any("/llms-full.txt" in m for m in msgs))
            self.assertTrue(any("/md/chaos.md" in m for m in msgs))
            self.assertTrue(any("/md/shaft.md" in m for m in msgs))
            # Merged GPTBot group allows /llms.txt (same-length Allow beats Disallow)
            self.assertFalse(any("gptbot" in m.lower() and "/llms.txt" in m for m in msgs))

        # P1-2: strip inline backtick spans; parse titled, <angle>, and bare docs.automatest.org URLs
        md = (
            "`[inline](/missing-inline)` ``https://docs.automatest.org/missing-code``\n"
            '- [Titled](https://docs.automatest.org/md/chaos.md "Chaos")\n'
            "- [Angle](<https://docs.automatest.org/md/shaft.md> 'SHAFT')\n"
            "Bare link: https://docs.automatest.org/bare-route.\n"
        )
        self.assertEqual(
            seo_geo_gate._extract_llms_internal_paths(md),
            ["/md/chaos.md", "/md/shaft.md", "/bare-route"],
        )

        # P1-3: ignore hidden, display:none, empty, and <noscript> <h1>
        # assert-justified: literal HTML fixture for hidden/empty/noscript H1 rules
        with tempfile.TemporaryDirectory() as tmp:
            b = Path(tmp)
            (b / "robots.txt").write_text("User-agent: *\nAllow: /\n", encoding="utf-8")
            bad_h1_html = (
                "<!doctype html><html lang='en'><head><title>T</title>"
                "<meta name='description' content='d'></head><body>"
                "<noscript><h1>NoScript</h1></noscript>"
                "<h1 hidden>Hidden</h1>"
                "<h1 style='display: none'>DisplayNone</h1>"
                "<div hidden><h1>AncestorHidden</h1></div>"
                "<h1>   </h1>"
                "</body></html>"
            )
            (b / "index.html").write_text(bad_h1_html, encoding="utf-8")
            ids = [f.rule_id for f in seo_geo_gate.audit_build(b) if f.rule_id.startswith("seo/h1-")]
            self.assertEqual(ids, ["seo/h1-missing"])

    def test_nested_hidden_h1_and_strict_linear_scanner_timing(self) -> None:
        # assert-justified: literal HTML fixtures for nested/unclosed hidden ancestor H1 edge cases
        def _wrap(body: str) -> str:
            return (
                "<!doctype html><html lang='en'><head><title>T</title>"
                f"<meta name='description' content='d'></head><body>{body}</body></html>"
            )

        with tempfile.TemporaryDirectory() as tmp:
            b = Path(tmp)
            (b / "robots.txt").write_text("User-agent: *\nAllow: /\n", encoding="utf-8")
            # Nested non-hidden <div> inside <div hidden> must NOT clear ancestor hidden state
            (b / "nested-div").mkdir()
            (b / "nested-div" / "index.html").write_text(
                _wrap("<div hidden><div></div><h1>StillHidden</h1></div>"), encoding="utf-8"
            )
            # Nested hidden <span> inside <h1> leaves zero visible text
            (b / "nested-span").mkdir()
            (b / "nested-span" / "index.html").write_text(
                _wrap("<h1><span hidden>OnlyHidden</span></h1>"), encoding="utf-8"
            )
            # Unclosed <p hidden> inside <div hidden> must clear when </div> closes, leaving next <h1> visible
            (b / "unclosed-p").mkdir()
            (b / "unclosed-p" / "index.html").write_text(
                _wrap("<div hidden><p hidden>Unclosed</div><h1>Visible</h1>"), encoding="utf-8"
            )
            h1_issues = sorted((f.rule_id, f.file) for f in seo_geo_gate.audit_build(b) if f.rule_id.startswith("seo/h1-"))
            self.assertEqual(
                h1_issues,
                [
                    ("seo/h1-missing", "build/nested-div/index.html"),
                    ("seo/h1-missing", "build/nested-span/index.html"),
                ],
            )

        # P1-B: strict O(n) timing assertions (< 0.2s each)
        t0 = time.perf_counter()
        self.assertEqual(
            seo_geo_gate._extract_llms_internal_paths("[a](https://docs.automatest.org/x) " * 10000),
            ["/x"],
        )
        self.assertLess(time.perf_counter() - t0, 0.2)

        t1 = time.perf_counter()
        self.assertEqual(
            seo_geo_gate._extract_llms_internal_paths(" ".join("`" * k for k in range(1, 450))),
            [],
        )
        self.assertLess(time.perf_counter() - t1, 0.2)

        t2 = time.perf_counter()
        self.assertEqual(seo_geo_gate._extract_llms_internal_paths("[a](x " * 40000), [])
        self.assertLess(time.perf_counter() - t2, 0.2)


if __name__ == "__main__":
    unittest.main()
