import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const posts=JSON.parse(await readFile(new URL("../lib/public-ig-posts.json",import.meta.url),"utf8"));
test("manifest has only distinct public posts with direct permalink and original reading",()=>{
 const ids=new Set();
 for(const p of posts){
  assert.match(p.id,/^[A-Za-z0-9_-]{5,32}$/);
  assert.ok(!ids.has(p.id));ids.add(p.id);
  assert.ok(["main","teacher","relationship"].includes(p.account));
  const u=new URL(p.url);
  assert.equal(u.hostname,"www.instagram.com");
  assert.equal(u.pathname.split("/").filter(Boolean).at(-1),p.id);
  assert.ok(Number.isFinite(Date.parse(p.publishedAt)));
  assert.ok(p.title&&p.caption);
  if(p.complete)assert.ok(p.reading.length>0);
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
