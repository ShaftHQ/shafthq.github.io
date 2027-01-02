import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const mdxPath = path.join(root, "docs-chaos/agents/voicestudio-hybrid-mesh-and-three-pillar-studio.mdx");
const darkSvgPath = path.join(root, "static/img/chaos/voicestudio-hybrid-mesh-architecture-dark.svg");
const lightSvgPath = path.join(root, "static/img/chaos/voicestudio-hybrid-mesh-architecture-light.svg");

test("MDX and dual-theme SVGs honor zero-CLS, byte-cap, and typography rules", () => {
  const mdx = fs.readFileSync(mdxPath, "utf8");
  assert.ok(!mdx.includes("\u2014"), "em-dash U+2014 forbidden");
  assert.ok(!mdx.toLowerCase().includes("#" + "005596"), "legacy hex forbidden");
  assert.ok(mdx.includes('width="780"') && mdx.includes('height="272"'), "explicit dimensions required");

  for (const svgFile of [darkSvgPath, lightSvgPath]) {
    const raw = fs.readFileSync(svgFile);
    assert.ok(raw.byteLength <= 3584, `SVG exceeds 3584 B: ${raw.byteLength}`);
    const txt = raw.toString("utf8");
    assert.ok(txt.includes('viewBox="0 0 780 272"'), "viewBox required");
    assert.ok(!txt.toLowerCase().includes("#" + "005596"), "legacy hex forbidden in SVG");
    assert.ok(!txt.includes("\u2014"), "em-dash forbidden in SVG");
  }
});
