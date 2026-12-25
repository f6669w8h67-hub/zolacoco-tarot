import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { loadTypescript } from "./helpers/load-typescript.mjs";

const { changeShares, fetchShares, prepareSubmission } = await loadTypescript("lib/atelier-client.ts");
const draft = {
  feature: "tarot", topic: "人際", q: " 私人提問 ", draw: "私人結果", reflection: "私人想法", share: false, statistics: false,
  other: "任意欄位",
};
const plain = (value) => JSON.parse(JSON.stringify(value));

test("no submission by default, anonymous-only contains no text, tool or result", async () => {
  assert.equal(prepareSubmission(draft), null);
  assert.equal(prepareSubmission({ ...draft, statistics: true, topic: "" }), null);
  assert.equal(prepareSubmission({ ...draft, share: true, q: "  " }), null);
  const anonymous = prepareSubmission({ ...draft, statistics: true });
  await changeShares("m1", anonymous, async (path, init) => {
    assert.equal(path, "/api/atelier/me");
    assert.equal(init.method, "POST");
    assert.equal(init.credentials, "same-origin");
    assert.deepEqual(JSON.parse(init.body), { memberId: "m1", action: "topic", topic: "人際", explicit: true });
    return Response.json({ ok: true });
  });
});

test("one shared question does not imply permission to count its subject", () => {
  assert.deepEqual(plain(prepareSubmission({ ...draft, share: true })), {
    action: "share", explicit: true, consent: false, feature: "tarot", q: "私人提問",
    draw: "私人結果", reflection: "私人想法", topic: "人際",
  });
  assert.equal(prepareSubmission({ ...draft, share: true, statistics: true }).consent, true);
  assert.equal(prepareSubmission({ ...draft, share: true, statistics: true, topic: "" }), null);
  assert.ok(prepareSubmission({ ...draft, share: true, topic: "" }));
});

test("member changes fail closed, no false confirmation on invalid response", async () => {
  const body = { memberId: "m2", active: true, shares: [{ q: "private" }], favorites: [] };
  await assert.rejects(fetchShares("m1", async () => Response.json(body)), /帳號/);
  assert.deepEqual(plain(await fetchShares("m2", async () => Response.json(body))), body);
  for (const action of ["optOut", "withdraw"]) {
    await assert.rejects(changeShares("m1", { action, id: "s1" }, async () => new Response("not-json")), /確認/);
    await assert.rejects(changeShares("m1", { action, id: "s1" }, async () => Response.json({}, { status: 403 })), /權限/);
    await changeShares("m1", { action, id: "s1" }, async (_path, init) => {
      assert.deepEqual(JSON.parse(init.body), { action, id: "s1", memberId: "m1" });
      return Response.json({ ok: true });
    });
  }
});

test("results offer explicit sharing alongside each of the nine independent usage counters", async () => {
  for (const [file, feature] of [
    ["page.tsx", "tarot"], ["page.tsx", "intuition"], ["pendulum/page.tsx", "pendulum"],
    ["astro-dice/page.tsx", "astro-dice"], ["awareness/page.tsx", "awareness"],
    ["journal/journal-tool.tsx", "journal"], ["astrology-exploration/page.tsx", "astrology"],
    ["healing-room/page.tsx", "healing"], ["quizzes/[code]/first-sight-quiz.tsx", "quizzes"],
    ["quizzes/[code]/abc-quiz.tsx", "quizzes"],
  ]) {
    const source = await readFile(new URL("../app/" + file, import.meta.url), "utf8");
    assert.match(source, new RegExp('<ShareResult [^>]*feature="' + feature + '"'));
    assert.ok(source.includes('recordUse("' + feature + '")'));
  }
});
