"""Unit tests for pure-stdlib SEO/GEO gate and llms.txt mirror verifier."""

from __future__ import annotations

import struct
import sys
import tempfile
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


if __name__ == "__main__":
    unittest.main()
