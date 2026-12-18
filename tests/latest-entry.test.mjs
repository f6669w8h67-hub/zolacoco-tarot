import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLatestEntry, latestQuizCode, DEFAULT_LATEST_ENTRY } from "../lib/latest-entry.ts";
import { isMembershipServiceRoute } from "../lib/membership-access.ts";
test("allows only safe canonical article URLs", () => {
  assert.equal(parseLatestEntry(DEFAULT_LATEST_ENTRY), DEFAULT_LATEST_ENTRY);
  assert.equal(parseLatestEntry("https://zolacoco.com/daily/20261218#reading"), "/daily/20261218#reading");
  assert.equal(parseLatestEntry("/quizzes"), "/quizzes");
  assert.equal(parseLatestEntry("/quizzes/posts/DhFRk-7jPSQ"), "/quizzes/posts/DhFRk-7jPSQ");
  assert.equal(parseLatestEntry("https://zolacoco.com/quizzes"), "/quizzes");
  assert.equal(parseLatestEntry("/quizzes/F2026121801"), "/quizzes/F2026121801");
  for (const value of ["javascript:alert(1)","//evil.test","/\\evil.test","https://evil.test/daily/x","https://zolacoco.com.evil.test/daily/x","/api/quizzes/latest-entry","/admin","/tarot-test/../../account","/daily/x?redirect=https://evil.test","/quizzes/123","/tarot-test/%2f%2fevil.test",null]) assert.equal(parseLatestEntry(value),null,String(value));
  assert.equal(latestQuizCode("/quizzes/F2026121801#result"),"F2026121801");
  assert.equal(latestQuizCode("/tarot-test/feelings"), null);
});
test("proxy allows exact self-authorizing settings route, not arbitrary subpaths", () => {
  assert.equal(isMembershipServiceRoute("/api/quizzes/latest-entry"),true);
  assert.equal(isMembershipServiceRoute("/api/quizzes/posts"),true);
  assert.equal(isMembershipServiceRoute("/api/quizzes/latest-entry/anything"),false);
});
