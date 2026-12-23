// Exercise the packaged Cloudflare Worker, not a Next dev server.
// The Worker has no real credentials, production bindings or external network access.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";
import { Miniflare } from "miniflare";

const read = path => JSON.parse(readFileSync(path, "utf8"));
const dir = resolve("dist/server");
const config = read(resolve(dir, "wrangler.json"));
const posts = read("lib/public-ig-posts.json").filter(p => Date.parse(p.publishedAt) <= Date.now())
  .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
const handles = { main: "zolacoco_tarot", relationship: "zolacoco_tarotse", teacher: "zolacoco_teacher" };
const origin = "https://zolacoco.com";

test("Wrangler points to the built app and keeps the existing domain, variables and daily trigger", () => {
  const manifest = read(".wrangler/deploy/config.json");
  assert.equal(resolve(".wrangler/deploy", manifest.configPath), resolve(dir, "wrangler.json"));
  assert.equal(config.name, "zolacoco-tarot");
  assert.deepEqual(config.routes, [{ pattern: "zolacoco.com", custom_domain: true }]);
  assert.equal(config.main, "index.js");
  assert.ok(config.compatibility_flags.includes("nodejs_compat"));
  assert.equal(config.keep_vars, true);
  assert.deepEqual(config.vars, {});
  assert.deepEqual(config.triggers.crons, ["0 1 * * *"]);
  assert.equal(config.d1_databases.length, 0);
  assert.equal(config.workers_dev, false);
  assert.equal(config.preview_urls, false);
  assert.equal(config.assets.binding, "ASSETS");
  assert.equal(config.assets.html_handling, "none");
});

const abc = {
  code: "2026112703", title: "Offline ABC", kind: "abc", tone: "blue",
  data: { cards: ["/a", "/b", "/c", "/d", "/e"], choices: [null, null, null],
    analysis: { A: "AA", B: "BB", C: "CC" }, hook: "", caption: "", lineUrl: "https://example.invalid/" },
};
const first = {
  code: "F2026112701", title: "Offline objects", kind: "first-sight", tone: "letter",
  data: { painting: "/painting", ratio: 1.25, blur: null, paper: null, subtitle: "sample",
    objects: [1, 2, 3, 4].map(n => ({ name: "item" + n, x: 10*n, y: 12*n, s: 5, hint: "", text: "test", line: "" })),
    hook: "", caption: "", lineUrl: "https://example.invalid/" },
};

// A local Neon HTTP fixture. Reject unexpected requests, including real mail and Clerk traffic.
function start(t, configured, development = false) {
  const errors = [];
  const modules = readdirSync(dir, { recursive: true }).filter(p => p.endsWith(".js") && p !== config.main);
  const mf = new Miniflare({
    host: "127.0.0.1", port: 0, modulesRoot: dir,
    modules: [config.main, ...modules].map(path => ({ type: "ESModule", path: resolve(dir, path) })),
    compatibilityDate: config.compatibility_date, compatibilityFlags: config.compatibility_flags,
    assets: { binding: config.assets.binding, directory: resolve(dir, config.assets.directory),
      assetConfig: { html_handling: config.assets.html_handling }, routerConfig: { has_user_worker: true } },
    bindings: { VERCEL_ENV: "production", CLERK_TELEMETRY_DISABLED: "1",
      DATABASE_URL: "postgresql://fixture:fixture@ep-test.local.invalid/fixture",
      ...(configured ? {
        NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: development
          ? "pk_test_" + Buffer.from("fixture.clerk.accounts.dev$").toString("base64")
          : "pk_live_" + Buffer.from("clerk.example.invalid$").toString("base64"),
        CLERK_SECRET_KEY: "offline-fixture-only",
      } : {}),
    },
    outboundService: async req => {
      if (req.url === "https://api.local.invalid/sql" && req.method === "POST") {
        const { query, params } = await req.json();
        if (/^\s*(CREATE (TABLE|INDEX) IF NOT EXISTS|DELETE FROM quiz_count_)/.test(query)) {
          return Response.json({ fields: [], rows: [] });
        }
        if (query.includes("FROM quizzes") && query.includes("status = 'scheduled' AND publish_at <= now()")) {
          const fields = ["code", "kind", "title", "tone", "publish_at", "status", "data"]
            .map(name => ({ name, dataTypeID: name === "data" ? 3802 : 25 }));
          const rows = [abc, first].filter(q => !query.includes("WHERE code = $1") || q.code === params[0])
            .map(q => [q.code, q.kind, q.title, q.tone, "2026-11-27T08:00:00Z", "scheduled", JSON.stringify(q.data)]);
          return Response.json({ fields, rows });
        }
      }
      errors.push(new URL(req.url).hostname);
      return new Response("Unexpected offline request", { status: 403 });
    },
  });
  t.after(async () => { await mf.dispose(); assert.deepEqual(errors, []); });
  return async (path, status = 200, method = "GET") => {
    const accept = path.startsWith("/api/") ? "application/json" : "text/html";
    const r = await mf.dispatchFetch(origin + path, { redirect: "manual", method, headers: { accept } });
    const body = await r.text();
    assert.equal(r.status, status, method + " " + path);
    return body;
  };
}

test("Cloudflare serves the public site and the published IG manifest without membership credentials", async t => {
  const fetchPage = start(t, false);
  for (const url of ["/", "/tarot-test", "/services", "/tarot-teacher"]) {
    assert.match(await fetchPage(url), /<html\b/i);
  }
  await fetchPage("/_vinext/image?url=/icons/zolacoco-cat04-192.png&w=96&q=75");
  const data = JSON.parse(await fetchPage("/api/quizzes/posts"));
  assert.deepEqual(data.posts, posts.map(({ id, title, account, publishedAt, complete }) =>
    ({ id, title, account, publishedAt, complete })));
  assert.equal(JSON.parse(await fetchPage("/api/quizzes")).quizzes.length, 2);
  await fetchPage("/api/quizzes/posts", 200, "HEAD");
  await fetchPage("/api/quizzes/posts", 503, "POST");
  for (const path of ["/?member=1", "/healing-room", "/api/membership/me", "/api/membership/admin",
      "/api/quizzes/admin", "/api/quizzes/posts/private", "/api/quizzes/count"]) await fetchPage(path, 503);
  await fetchPage("/quizzes/posts/unpublished_test_id", 404);
  for (const post of posts) {
    const html = await fetchPage("/quizzes/posts/" + post.id);
    const article = html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? "";
    assert.ok(article.includes("@" + handles[post.account] + "</p>"), post.id);
    assert.ok(article.includes('href="' + post.url + '"'), post.id);
    const kind = post.url.includes("/reel/") ? "reel" : "p";
    assert.ok(article.includes("instagram.com/" + kind + "/" + post.id + "/embed/"), post.id);
    assert.ok(article.includes(post.complete ? "<h2>完整解析</h2>" : "<h2>貼文內容</h2>"), post.id);
  }
  t.diagnostic(posts.length + " published posts matched");
});

test("Signed-out visitors get all three feeds and old quizzes, never member or admin data", async t => {
  const fetchPage = start(t, true);
  for (const name of ["all", ...Object.keys(handles)]) {
    const page = await fetchPage(name === "all" ? "/quizzes" : "/quizzes?account=" + name);
    const ids = Array.from(page.matchAll(/href="\/quizzes\/posts\/([^"]+)"/g), m => m[1]);
    assert.deepEqual(ids, posts.filter(p => name === "all" || p.account === name).slice(0, 9).map(p => p.id));
    assert.ok(page.includes(abc.title) && page.includes(first.title));
  }
  assert.match(await fetchPage("/quizzes/" + abc.code), /qz-options/);
  assert.match(await fetchPage("/quizzes/" + first.code), /fs-choices/);
  await fetchPage("/quizzes/2099010101", 404);
  await fetchPage("/quizzes/posts/" + posts[0].id);
  await fetchPage("/account");
  await fetchPage("/healing-room", 307);
  for (const path of ["/api/membership/admin", "/api/membership/me", "/api/quizzes/admin",
      "/api/cron/membership-reminders"]) await fetchPage(path, 401);
});

test("A new visitor can read public HTML without a development Clerk cookie or handshake", async t => {
  const fetchPage = start(t, true, true);
  await fetchPage("/quizzes");
  await fetchPage("/quizzes/" + first.code);
  await fetchPage("/quizzes/" + abc.code);
  await fetchPage("/quizzes/posts/" + posts[0].id);
  await fetchPage("/api/quizzes/admin", 401);
  await fetchPage("/api/membership/admin", 401);
  await fetchPage("/healing-room", 307);
});

test("Only an initialized reminder trigger forwards its private request internally", async t => {
  const { default: worker } = await import("../dist/server/index.js");
  const mocked = t.mock.method(worker, "fetch", async () => new Response("offline"));
  t.mock.method(console, "error", () => {});
  await worker.scheduled({}, {}, {});
  assert.equal(mocked.mock.callCount(), 0);
  await worker.scheduled({}, { CRON_SECRET: "fixture-only" }, {});
  assert.equal(mocked.mock.callCount(), 1);
  const [request] = mocked.mock.calls[0].arguments;
  assert.equal(request.url, origin + "/api/cron/membership-reminders");
  assert.equal(request.headers.get("authorization"), "Bearer fixture-only");
});
