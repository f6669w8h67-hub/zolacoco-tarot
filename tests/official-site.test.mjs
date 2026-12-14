import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { loadTypescript } from "./helpers/load-typescript.mjs";

// zolacoco.com is the site (2026-12-14). The old Vercel address sends page visits there; its APIs stay.
const site = await loadTypescript("lib/official-site.ts");
const go = (href, method = "GET") => site.officialRedirect(new URL(href), method);

test("pages on the old address go to the same page on zolacoco.com", () => {
  assert.equal(go("https://zolacoco-tarot.vercel.app/"), "https://zolacoco.com/");
  assert.equal(go("https://zolacoco-tarot.vercel.app/account"), "https://zolacoco.com/account");
  assert.equal(go("https://zolacoco-tarot.vercel.app/sign-up?redirect_url=%2Fpendulum"), "https://zolacoco.com/sign-up?redirect_url=%2Fpendulum");
  assert.equal(go("https://zolacoco-tarot.vercel.app/quizzes/2026112703"), "https://zolacoco.com/quizzes/2026112703");
  assert.equal(go("https://zolacoco-tarot.vercel.app/?member=1&tool=journal"), "https://zolacoco.com/?member=1&tool=journal");
  assert.equal(go("https://zolacoco-tarot.vercel.app/robots.txt", "HEAD"), "https://zolacoco.com/robots.txt");
});

test("sign-in hand-offs and RSC markers of the old session are left behind", () => {
  assert.equal(go("https://zolacoco-tarot.vercel.app/account?__clerk_handshake=abc&__clerk_db_jwt=x"), "https://zolacoco.com/account");
  assert.equal(go("https://zolacoco-tarot.vercel.app/?_rsc=1a2b&member=1"), "https://zolacoco.com/?member=1");
});

test("the APIs, other methods and every other address stay where they are", () => {
  for (const path of ["/api/cron/membership-reminders", "/api/quizzes/traffic", "/api/membership/me", "/api", "/trpc/x"]) {
    assert.equal(go(`https://zolacoco-tarot.vercel.app${path}`), null, path);
  }
  assert.equal(go("https://zolacoco-tarot.vercel.app/account", "POST"), null);
  assert.equal(go("https://zolacoco.com/account"), null, "never on the site itself");
  assert.equal(go("https://zolacoco-tarot-git-some-branch-zola5.vercel.app/account"), null, "previews stay for checking changes");
  assert.equal(go("http://localhost:3000/account"), null);
  assert.equal(go("https://zolacoco-tarot.vercel.app/apis"), "https://zolacoco.com/apis", "only the /api folder itself stays");
});

test("the proxy moves old-address pages before anything else, with a permanent redirect", async () => {
  const proxy = await readFile(new URL("../proxy.ts", import.meta.url), "utf8");
  assert.match(proxy, /export default function proxy\(request: NextRequest, event: NextFetchEvent\) \{\n\s+\/\/ [^\n]+\n\s+const official = officialRedirect\(new URL\(request\.url\), request\.method\);\n\s+if \(official\) return NextResponse\.redirect\(official, 301\);/);
  const story = await readFile(new URL("../app/story/story-engine.js", import.meta.url), "utf8");
  assert.doesNotMatch(story, /vercel\.app/, "the share image shows zolacoco.com");
  assert.match(story, /g\.fillText\("zolacoco\.com", 540, fy \+ 44\);/);
});
