// Patch a copy of the actual public Worker release, including its estate and post assets.
// node scripts/apply-public-brand.mjs <unpacked-public-release> <new-directory>
import assert from "node:assert/strict";
import { cpSync, existsSync, lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve, sep } from "node:path";

const [, , source, destination, ...extra] = process.argv;
assert(source && destination && !extra.length, "Supply the existing public release and a new output directory.");
const src = resolve(source), dst = resolve(destination);
assert(!existsSync(dst) && !dst.startsWith(src + sep), "Choose a new directory outside the source.");
const list = readdirSync(src, { recursive: true });
for (const file of list) {
  const entry = lstatSync(join(src, file));
  assert(entry.isDirectory() || entry.isFile(), "Unexpected entry " + file);
}
const template = readFileSync(new URL("../public/zola-tarot/page-home.html", import.meta.url), "utf8");
const style = template.match(/<style id="home-f20-crest">[^]*?<\/style>/)?.[0];
assert(style, "Missing homepage crest style");
const logo = "zolacoco-f20-180.png";
assert(readFileSync(join(src, "zola-tarot", logo)).equals(
  readFileSync(new URL("../public/icons/" + logo, import.meta.url))), "Check the F20 artwork");
const old = '<span class="crest"><img src="/zola-tarot/zolacoco-cat04-180.png?v=cat04"';
const current = '<span class="crest"><img src="/zola-tarot/zolacoco-f20-180.png?v=f20"';
const changes = new Map();
assert(list.includes("index.html"), "Missing public homepage");
for (const file of list.filter(name => name.endsWith(".html"))) {
  const html = readFileSync(join(src, file), "utf8");
  let updated = html.replaceAll(old, current);
  if (file === "index.html") {
    assert(updated.includes(current) && updated.includes("</head>"), "Unrecognized homepage header");
    updated = updated.includes('<style id="home-f20-crest">')
      ? updated.replace(/<style id="home-f20-crest">[^]*?<\/style>/, style)
      : updated.replace("</head>", style + "\n</head>");
  }
  if (html !== updated) changes.set(file, updated);
}
cpSync(src, dst, { recursive: true, force: false, errorOnExist: true });
for (const [file, html] of changes) writeFileSync(join(dst, file), html);
console.log("Public copy ready. Files with brand changes:", changes.size);
