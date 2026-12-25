// From the repository root: node scripts/export-public-tarot.mjs <new-directory>
// Upload the directory contents to zolacoco-public-tarot. Keep the Next.js files untouched.
import assert from 'node:assert/strict';
import { lstatSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const [, , dest, ...extra] = process.argv;
assert(dest && !extra.length, 'Usage: node scripts/export-public-tarot.mjs <new-directory>');
const output = resolve(dest);
const origin = 'https://zolacoco.com';
const folder = 'zola-tarot';
// Published in the head of the Cloudflare production homepage to retain Search Console ownership.
const verification = '<meta name="google-site-verification" content="ilfEC72fwp6-QnZf9KvCP0IP5vFXcMYarUfvN5XoD5U">';
const files = new Map();
for (const dir of ['public', 'public/icons', 'public/zola-tarot']) assert(lstatSync(dir).isDirectory(), dir);
function read(name, encoding) {
  const path = join('public', name);
  assert(lstatSync(path).isFile(), name);
  return readFileSync(path, encoding);
}
const sitemap = read('sitemap.xml', 'utf8');
const urls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]));
assert(urls.has(origin + '/'), 'Missing canonical homepage in sitemap');
files.set('sitemap.xml', sitemap);
files.set('robots.txt', read('robots.txt'));
for (const name of readdirSync('public/icons')) {
  if (/^zolacoco-(?:f20|cat04|key)-[\w-]+\.png$/.test(name)) files.set(folder + '/' + name, read('icons/' + name));
}
for (const name of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) files.set(name, read(name));
const manifest = JSON.parse(read('site.webmanifest', 'utf8'));
for (const icon of manifest.icons) {
  icon.src = icon.src.replace(/^\/icons\//, '/zola-tarot/');
  assert(files.has(icon.src.slice(1)), icon.src);
}
// Match the existing manifest's separator spacing without changing quoted text.
files.set(folder + '/site.webmanifest', JSON.stringify(manifest).replace(/"(?:[^"\\]|\\.)*"|[:,]/g, part => part.length === 1 ? part + ' ' : part));
for (const name of readdirSync('public/zola-tarot')) {
  const source = folder + '/' + name;
  if (/^(?:site\.(?:js|css)|OFL\.txt|[\w-]+\.(?:woff2?|webp|jpe?g|png|avif))$/.test(name)) files.set(source, read(source));
  if (!/^page-[\w-]+\.html$/.test(name)) continue;
  let html = read(source, 'utf8').replaceAll('/icons/zolacoco-', '/zola-tarot/zolacoco-')
    .replaceAll('href="/site.webmanifest', 'href="/zola-tarot/site.webmanifest');
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)];
  assert(canon.length === 1 && urls.delete(canon[0][1]), 'Missing, unlisted or duplicate canonical in ' + name);
  const url = new URL(canon[0][1]);
  assert(url.origin === origin && url.origin + url.pathname === canon[0][1], 'Unexpected origin or URL in ' + name);
  assert(/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(url.pathname), 'Unsafe path in ' + name);
  assert(!/google-site-verification/i.test(html) && html.includes('</head>'), 'Check source head in ' + name);
  const root = url.pathname === '/';
  const path = root ? 'index.html' : url.pathname.slice(1) + '.html';
  assert(!files.has(path), 'Duplicate file ' + path);
  files.set(path, root ? html.replace('</head>', verification + '</head>') : html);
}
assert.equal(urls.size, 0, 'Sitemap pages missing from public/zola-tarot');
for (const [path, data] of files) {
  if (!/\.(?:html|css)$/.test(path)) continue;
  for (const m of String(data).matchAll(/(?:href="|src="|url\()\/(zola-tarot\/[\w.-]+)/g)) assert(files.has(m[1]), path + ' needs ' + m[1]);
}
mkdirSync(output); // Fails if a file, directory or symlink already exists.
for (const [path, data] of files) {
  const filename = join(output, path);
  mkdirSync(dirname(filename), { recursive: true });
  writeFileSync(filename, data, { flag: 'wx' });
}
console.log('Cloudflare export ready.', files.size, 'files in', output);
