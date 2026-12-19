#!/usr/bin/env node
/**
 * Builds the CrazyGames upload: the /portal page as a folder of static files with relative paths, the CrazyGames SDK
 * in its head, and a zip of it. Run `npm run build:crazygames`; pass --reuse to package the existing .next build.
 *
 * Output: dist/crazygames/memory-chess/ (open index.html) and dist/crazygames/memory-chess-crazygames.zip.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { CRAZYGAMES_SDK_URL, crazyGamesHeadScript } from "../src/lib/crazyGames.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const NEXT = join(ROOT, ".next");
const DIST = join(ROOT, "dist", "crazygames");
const OUT = join(DIST, "memory-chess");
const ZIP = join(DIST, "memory-chess-crazygames.zip");

// docs.crazygames.com/requirements/technical: 1500 files at most, and an initial download of 50 MB or less, 20 MB to
// be shown on their mobile homepage. The build holds to the 20 MB.
const MAX_FILES = 1500;
const MAX_BYTES = 20 * 1024 * 1024;

/** The public folders the game reads at run time. */
const PUBLIC_DIRS = ["pieces", "sounds"];

/**
 * A root-relative path to something the build carries, written after a quote, a backtick, `(` or `=`. The page's own
 * tags name _next files this way, the game's code names its pieces and sounds, and webpack's runtime sets its public
 * path (`.p="/_next/"`) that the page's lazy chunks load from. Next's other "/_next/" strings are left alone: one of
 * them finds the build's folder from the address of its own script (getAssetPrefix) and must keep matching it.
 */
const PAGE_PATH = /(["'`(=]|\\")\/(_next\/|pieces\/|sounds\/|favicon\.ico)/g;
const CODE_PATH = /(["'`])\/(pieces\/|sounds\/)/g;
const WEBPACK_PUBLIC_PATH = '.p="/_next/"';
const relativize = (text, path = PAGE_PATH) => text.replace(path, "$1./$2");
const relativizeJs = (text) => relativize(text, CODE_PATH).replaceAll(WEBPACK_PUBLIC_PATH, '.p="./_next/"');
/** A stylesheet sits in _next/static/css, and its url() resolves from there. */
const relativizeCss = (text) => text.replaceAll("url(/_next/static/", "url(../");

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name)) : [join(dir, entry.name)]));

function rewriteTree(dir) {
  for (const file of walk(dir)) {
    if (file.endsWith(".js")) writeFileSync(file, relativizeJs(readFileSync(file, "utf8")));
    else if (file.endsWith(".css")) writeFileSync(file, relativizeCss(readFileSync(file, "utf8")));
  }
}

function page() {
  const html = relativize(readFileSync(join(NEXT, "server", "app", "portal.html"), "utf8"));
  const charset = '<meta charSet="utf-8"/>';
  if (!html.includes(charset)) throw new Error("portal.html has no charset meta to put the SDK after");
  return html.replace(charset, `${charset}<script src="${CRAZYGAMES_SDK_URL}"></script><script>${crazyGamesHeadScript()}</script>`);
}

/** Fails the build on anything CrazyGames would reject or that would break at a nested address. */
function check(files) {
  const bytes = files.reduce((sum, file) => sum + statSync(file).size, 0);
  const problems = [];
  if (files.length > MAX_FILES) problems.push(`${files.length} files, over ${MAX_FILES}`);
  if (bytes > MAX_BYTES) problems.push(`${(bytes / 1048576).toFixed(1)} MB, over ${MAX_BYTES / 1048576} MB`);
  for (const file of files.filter((name) => /\.(html|js|css)$/.test(name))) {
    const text = readFileSync(file, "utf8");
    const left = text.match(file.endsWith(".html") ? PAGE_PATH : CODE_PATH) ?? [];
    if (left.length) problems.push(`${relative(OUT, file)} still has root paths: ${left.slice(0, 3).join(", ")}`);
    if (file.endsWith(".css") && text.includes("url(/")) problems.push(`${relative(OUT, file)} has a root url()`);
    if (text.includes(WEBPACK_PUBLIC_PATH)) problems.push(`${relative(OUT, file)} has webpack's root public path`);
  }
  const index = readFileSync(join(OUT, "index.html"), "utf8");
  const loaded = [...index.matchAll(/<(?:script|link)[^>]+(?:src|href)="(https?:\/\/[^"]+)"/g)].map((match) => match[1]);
  const foreign = loaded.filter((url) => url !== CRAZYGAMES_SDK_URL);
  if (foreign.length) problems.push(`index.html loads from other hosts: ${foreign.join(", ")}`);
  if (problems.length) throw new Error(`CrazyGames build failed its checks:\n- ${problems.join("\n- ")}`);
  return bytes;
}

if (!process.argv.includes("--reuse")) execFileSync("npx", ["next", "build", "--webpack"], { cwd: ROOT, stdio: "inherit" });
if (!existsSync(join(NEXT, "server", "app", "portal.html"))) throw new Error("No prerendered /portal in .next; run without --reuse");

rmSync(DIST, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(NEXT, "static"), join(OUT, "_next", "static"), { recursive: true });
rewriteTree(join(OUT, "_next"));
for (const dir of PUBLIC_DIRS) cpSync(join(ROOT, "public", dir), join(OUT, dir), { recursive: true });
cpSync(join(ROOT, "src", "app", "favicon.ico"), join(OUT, "favicon.ico"));
writeFileSync(join(OUT, "index.html"), page());

const files = walk(OUT);
const bytes = check(files);
execFileSync("zip", ["-qr", ZIP, "."], { cwd: OUT });
console.log(`CrazyGames build: ${files.length} files, ${(bytes / 1048576).toFixed(1)} MB unpacked, zip ${(statSync(ZIP).size / 1048576).toFixed(1)} MB`);
console.log(`  ${relative(ROOT, ZIP)}`);
