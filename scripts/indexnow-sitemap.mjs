// Writes the sitemap of the checked-out commit, built from src/app/sitemap.ts, to the path given.
// The IndexNow workflow reads this instead of the live sitemap, which Bot Fight Mode answers with 403 on GitHub's runners.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { renderSitemap } from "./indexnow-lib.mjs";

const [outfile] = process.argv.slice(2);
if (!outfile) {
  console.error("Usage: node scripts/indexnow-sitemap.mjs <output.xml>");
  process.exit(1);
}

const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(new URL("..", import.meta.url)),
  entryPoints: ["src/app/sitemap.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
  logLevel: "warning",
});
const { default: sitemap } = await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].contents).toString("base64")}`);
const entries = (await sitemap()).map(({ url, lastModified }) => ({
  url,
  lastmod: lastModified instanceof Date ? lastModified.toISOString() : lastModified,
}));
await mkdir(dirname(outfile), { recursive: true });
await writeFile(outfile, renderSitemap(entries));
console.log(`Wrote ${entries.length} URLs to ${outfile}.`);
