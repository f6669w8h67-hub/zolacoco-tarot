import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import { loadTypescript } from "./helpers/load-typescript.mjs";
const posts=JSON.parse(await readFile(new URL("../lib/public-ig-posts.json",import.meta.url),"utf8"));
test("manifest has only distinct public posts with direct permalink and original reading",()=>{
 const ids=new Set();
 for(const p of posts){
  assert.match(p.id,/^[A-Za-z0-9_-]{5,32}$/);
  assert.ok(!ids.has(p.id));ids.add(p.id);
  assert.ok(["main","teacher","relationship"].includes(p.account));
  const u=new URL(p.url);
  assert.equal(u.hostname,"www.instagram.com");
  const handle = {main:"zolacoco_tarot",relationship:"zolacoco_tarotse",teacher:"zolacoco_teacher"}[p.account];
  assert.equal(u.protocol, "https:");
  assert.ok(["p", "reel"].some(kind => u.pathname === "/" + handle + "/" + kind + "/" + p.id + "/"), p.id);
  assert.equal(u.search + u.hash, "");
  assert.match(p.publishedAt, /[+]08:00$/);
  assert.equal(typeof p.complete, "boolean");
  assert.ok(Array.isArray(p.reading));
  assert.ok(Number.isFinite(Date.parse(p.publishedAt)));
  assert.ok(p.title&&p.caption);
  assert.equal(p.complete, p.reading.length > 0);
  assert.deepEqual(Object.keys(p).sort(),["id","account","title","publishedAt","url","caption","reading","code","complete"].sort());
 }
 for(const a of ["main","teacher","relationship"])assert.ok(posts.some(p=>p.account===a));
});
test("published quiz detail has no session requirement and scheduled guard remains",async()=>{
 const page=await readFile(new URL("../app/quizzes/[code]/page.tsx",import.meta.url),"utf8");
 assert.doesNotMatch(page,/QuizLocked|isSignedIn/);
 const store=await readFile(new URL("../lib/quiz-store.ts",import.meta.url),"utf8");
 assert.match(store,/WHERE code = \$\{code\} AND status = 'scheduled' AND publish_at <= now\(\)/);
});

test("adding a later post leaves all existing IDs intact and hides it until publication", async () => {
  const time = Date.parse("2099-01-01T08:00:00+08:00");
  const later = { ...posts[0], id: "offline_only", publishedAt: new Date(time).toISOString() };
  const mock = { "./public-ig-posts.json": { default: [...posts, later] } };
  const mod = await loadTypescript("lib/public-ig-posts.ts", { mocks: mock });
  const before = Array.from(mod.publishedPosts(new Date(time - 1)), p => p.id);
  assert.deepEqual(new Set(before), new Set(posts.map(p => p.id)));
  assert.deepEqual(Array.from(mod.publishedPosts(new Date(time)), p => p.id), [later.id, ...before]);
  assert.equal(mod.publishedPost(later.id), undefined);
  const api = await loadTypescript("app/api/quizzes/posts/route.ts", { mocks: mock });
  assert.equal((await (await api.GET()).json()).posts.some(row => row.id === later.id), false);
});
