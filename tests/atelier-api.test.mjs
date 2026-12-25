import test from "node:test";
import assert from "node:assert/strict";
import { loadTypescript } from "./helpers/load-typescript.mjs";

const origin = "https://members.test";
const a = "00000000-0000-4000-8000-000000000001";
const b = "00000000-0000-4000-8000-000000000002";
const question = "00000000-0000-4000-8000-000000000003";
const share = { action: "share", memberId: a, explicit: true, q: "今天從哪裡開始？", feature: "tarot" };

async function setup(role = "member", active = true) {
  const queries = [];
  let migrations = 0;
  function sql(parts, ...values) {
    queries.push({ text: parts.join("?"), values });
    return [{ id: question }];
  }
  sql.transaction = async list => list;
  class MembershipError extends Error {
    constructor(message, status) {
      super(message);
      this.status = status;
    }
  }
  const signedIn = async () => {
    if (!role) throw new MembershipError("UNAUTHENTICATED", 401);
    return { id: a, role, status: active ? "active" : "expired", access_expires_at: "2099-01-01" };
  };
  const requireAccess = permitted => async () => {
    const member = await signedIn();
    if (!permitted) throw new MembershipError("FORBIDDEN", 403);
    return member;
  };
  const mocks = {
    "@/lib/membership": {
      MembershipError, getSql: () => sql, syncCurrentMember: signedIn,
      requireAdmin: requireAccess(role === "admin"), requireActiveMember: requireAccess(active),
    },
    "@/lib/atelier-schema": { ensureAtelier: async () => { migrations++; } },
  };
  const http = await loadTypescript("lib/atelier-http.ts", { mocks });
  mocks["@/lib/atelier-http"] = mocks["./atelier-http"] = http;
  const admin = await loadTypescript("app/api/atelier/admin/route.ts", { mocks });
  const me = await loadTypescript("app/api/atelier/me/route.ts", { mocks });
  async function request(route, body, status, options = {}) {
    const method = body ? "POST" : "GET";
    const res = await route[method](new Request(origin + "/api/atelier/" + (route === me ? "me" : "admin"), {
      method, headers: { "content-type": "application/json", origin, ...options }, body: JSON.stringify(body),
    }));
    assert.equal(res.status, status);
    assert.match(res.headers.get("cache-control"), /private, no-store/);
    return res.json();
  }
  return { me, admin, request, queries, migrations: () => migrations };
}

test("only the two exact atelier routes bypass the general VIP gate, each enforcing its own identity check", async () => {
  const { isMembershipServiceRoute } = await loadTypescript("lib/membership-access.ts");
  for (const part of ["admin", "me"]) {
    const path = "/api/atelier/" + part;
    assert(isMembershipServiceRoute(path));
    assert(isMembershipServiceRoute(path + "/"));
    assert(!isMembershipServiceRoute(path + "/anything"));
    assert(!isMembershipServiceRoute(path + "-open"));
  }
  const out = await setup(null);
  await out.request(out.me, undefined, 401);
  await out.request(out.me, share, 401);
  await out.request(out.admin, undefined, 401);
  const member = await setup();
  await member.request(member.admin, undefined, 403);
  await member.request(member.admin, { action: "selfTest" }, 403);
  assert.equal(out.migrations() + member.migrations(), 0);
  assert.equal(out.queries.length + member.queries.length, 0);
});

test("stale accounts, cross-origin requests, unapproved content and invalid submissions never write", async () => {
  const { me, request, queries } = await setup();
  await request(me, { ...share, memberId: b }, 409);
  await request(me, share, 403, { origin: "https://different.test" });
  await request(me, share, 400, { "content-type": "text/plain" });
  await request(me, { ...share, q: "X".repeat(25000) }, 413);
  for (const invalid of [{ explicit: false }, { feature: "unknown" }, { q: "" }, { consent: true }, { q: "X".repeat(1001) }]) {
    await request(me, { ...share, ...invalid }, 400);
  }
  await request(me, { ...share, action: "topic", topic: "生活" }, 400);
  await request(me, { ...share, action: "favorite", room: "私人書房", favorite: true, title: "私人筆記" }, 400);
  assert.equal(queries.length, 0);
  await request(me, { memberId: a, action: "topic", explicit: true, topic: "生活" }, 200);
  assert.deepEqual(queries[0].values, ["生活"]);
  await request(me, share, 200);
  assert(queries[1].values.includes(a) && queries[1].values.includes(share.q));
  assert(!queries[1].text.includes(share.q));
});

test("expiry blocks new submissions but owners can revoke consent and remove their own data", async () => {
  const { me, request, queries } = await setup("member", false);
  await request(me, share, 403);
  await request(me, { action: "roomConsent", memberId: a, roomConsent: true }, 403);
  assert.equal(queries.length, 0);
  for (const action of ["withdraw", "optOut"]) {
    await request(me, { action, memberId: a, id: question }, 200);
    assert.deepEqual(queries.at(-1).values, [question, a]);
  }
  await request(me, { action: "roomConsent", memberId: a, roomConsent: false }, 200);
  assert.deepEqual(queries.at(-1).values, [a]);
});

test("admin self-test cleanup is restricted to own sample rows, and cannot withdraw member questions", async () => {
  const { admin, request, queries } = await setup("admin");
  await request(admin, { action: "withdraw", id: question }, 400);
  await request(admin, { action: "optOut", id: question }, 400);
  assert.equal(queries.length, 0);
  await request(admin, { action: "clearTest" }, 200);
  assert.equal(queries.length, 2);
  assert.match(queries[0].text, /is_test AND is_probe/);
  assert.match(queries[1].text, /atelier_test_events/);
  for (const q of queries) assert.deepEqual(q.values, [a]);
});
