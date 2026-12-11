import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import * as jsx from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTypescript } from "./helpers/load-typescript.mjs";

const origin = "https://zolacoco.com";
const sample = { area: "test", source: "google", event: "visit" };
const req = (body = JSON.stringify(sample), headers = {}) => new Request("https://example.test/api/quizzes/traffic", {
  method: "POST", headers: { origin, "content-type": "text/plain;charset=UTF-8", ...headers }, body,
});

test("only the exact public event endpoint is exempt from the membership filter", async () => {
  const { isMembershipServiceRoute } = await loadTypescript("lib/membership-access.ts");
  assert.equal(isMembershipServiceRoute("/api/quizzes/traffic"), true);
  for (const path of ["/api/quizzes/traffic/admin", "/api/quizzes/traffics", "/zola-admin/traffic"]) {
    assert.equal(isMembershipServiceRoute(path), false);
  }
});

test("events reject off-site, credentialed, oversized, malformed and non-enum input before SQL", async () => {
  let requests = 0;
  let limited = false;
  let fail = false;
  const { POST, OPTIONS } = await loadTypescript("app/api/quizzes/traffic/route.ts", { mocks: {
    "node:crypto": { createHmac },
    "@/lib/membership": {
      getSql() {
        if (fail) throw new Error("no db");
        requests++;
        const sql = (parts, ...args) => {
          const statement = parts.join("?");
          assert.equal(args.includes("192.0.2.5"), false);
          if (statement.includes("RETURNING slot::text")) return [{ slot: "33", salt: "random" }];
          if (statement.includes("WITH admitted AS")) {
            assert.match(statement, /'Asia\/Taipei'/);
            assert.match(statement, /WHERE public_traffic_limits.n < 120/);
            assert.match(args[1], /^[a-f0-9]{64}$/);
            assert.deepEqual(args.slice(2), ["test", "google", "visit"]);
            return limited ? [] : [{}];
          }
          return [];
        };
        sql.transaction = async () => [];
        return sql;
      },
    },
  } });
  for (const headers of [{ origin: "" }, { origin: origin + ".evil" }, { authorization: "foo" }, { cookie: "foo" }]) {
    const res = await POST(req(undefined, headers));
    assert.equal(res.status, 403);
    assert.equal(res.headers.has("access-control-allow-origin"), false);
  }
  assert.equal((await POST(req(undefined, { "content-type": "application/json" }))).status, 415);
  assert.equal((await POST(req(undefined, { "content-length": "193" }))).status, 413);
  for (const body of ["", "x", " ".repeat(193), "[]", "null", "{}", ...[
    { ...sample, event: "line_click" }, { ...sample, area: "constructor" }, { ...sample, source: "__proto__" },
    { ...sample, visitor: "personal" }, { ...sample, event: ["line"] },
  ].map(item => JSON.stringify(item))]) assert.equal((await POST(req(body))).status, 400);
  assert.equal(requests, 0);
  assert.equal(OPTIONS(req(undefined, { "access-control-request-method": "POST" })).status, 204);
  assert.equal(OPTIONS(req(undefined, { "access-control-request-method": "GET" })).status, 403);
  const success = await POST(req(undefined, { "x-real-ip": "192.0.2.5" }));
  assert.equal(success.status, 204);
  assert.equal(success.headers.get("access-control-allow-origin"), origin);
  assert.equal(success.headers.has("access-control-allow-credentials"), false);
  limited = true;
  assert.equal((await POST(req())).status, 429);
  fail = true;
  assert.equal((await POST(req())).status, 503);
});

test("admin report is private and distinguishes zero rows from an outage", async () => {
  let admin = false, reads = 0, unavailable = false;
  let data = [];
  const { default: page } = await loadTypescript("app/zola-admin/traffic/page.tsx", { mocks: {
    "react/jsx-runtime": jsx,
    "next/link": { default: "a" },
    "../../styles/pearl-page.css": {}, "../zola-admin-pearl.css": {}, "./traffic.css": {},
    "node:crypto": { createHmac },
    "@/lib/membership": {
      requireAdmin: async () => { if (!admin) throw new Error("forbidden"); },
      getSql() {
        reads++;
        const sql = parts => {
          if (parts.join("").includes("sum(n)")) {
            if (unavailable) throw new Error("offline");
            return data;
          }
          return [];
        };
        sql.transaction = async () => [];
        return sql;
      },
    },
  } });
  assert.match(renderToStaticMarkup(await page()), /管理員帳號/);
  assert.equal(reads, 0);
  admin = true;
  assert.match(renderToStaticMarkup(await page()), /還沒收到/);
  data = [{ ...sample, n: "3" }, { ...sample, source: "other", n: "7" }];
  const markup = renderToStaticMarkup(await page());
  assert.match(markup, /<td>10<\/td>/);
  assert.match(markup, /<td>3<\/td>/);
  unavailable = true;
  assert.match(renderToStaticMarkup(await page()), /暫時讀不到/);
});
