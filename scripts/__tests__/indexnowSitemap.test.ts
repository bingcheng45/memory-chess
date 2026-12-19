/** @jest-environment node */

import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sitemap from "@/app/sitemap";
import { parseSitemap, renderSitemap } from "../indexnow-lib.mjs";

const SCRIPT = join(__dirname, "..", "indexnow-sitemap.mjs");

describe("renderSitemap", () => {
  it("round-trips through parseSitemap, escaping & and keeping a missing lastmod missing", () => {
    const entries = [
      { url: "https://thememorychess.com/a?x=1&y=2", lastmod: "2026-12-17T00:00:00.000Z" },
      { url: "https://thememorychess.com/b", lastmod: undefined },
    ];
    const xml = renderSitemap(entries);
    expect(xml).toContain("<loc>https://thememorychess.com/a?x=1&amp;y=2</loc>");
    expect(parseSitemap(xml)).toEqual(entries);
  });
});

describe("indexnow-sitemap command line", () => {
  it("writes the URLs and lastmod dates of src/app/sitemap.ts", async () => {
    const dir = mkdtempSync(join(tmpdir(), "indexnow-sitemap-"));
    try {
      const out = join(dir, "sitemap.xml");
      const result = spawnSync("node", [SCRIPT, out], { encoding: "utf8", timeout: 60_000 });
      const expected = (await sitemap()).map(({ url, lastModified }) => ({ url, lastmod: new Date(lastModified!).toISOString() }));
      expect(result.stderr).toBe("");
      expect(result.stdout).toBe(`Wrote ${expected.length} URLs to ${out}.\n`);
      const written = parseSitemap(readFileSync(out, "utf8"));
      expect(written).toEqual(expected);
      expect(written.map((entry) => entry.url)).toContain("https://thememorychess.com/game");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("exits 1 without an output path", () => {
    const result = spawnSync("node", [SCRIPT], { encoding: "utf8" });
    expect(result.status).toBe(1);
    expect(result.stderr).toBe("Usage: node scripts/indexnow-sitemap.mjs <output.xml>\n");
  });
});
