import assert from "node:assert/strict";
import test from "node:test";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTypescript } from "./helpers/load-typescript.mjs";

// 全部功能 menu, after Zola's 2026-12-07 note: nothing unclear, nothing that leads somewhere she did not mean to go.
const menu = await loadTypescript("lib/site-menu.ts");
const now = Date.parse("2026-12-07T18:00:00+08:00");
const day = 86_400_000;
const iso = (time) => new Date(time).toISOString();
// Values made inside the module's own context: compare them as plain data.
const plain = (value) => JSON.parse(JSON.stringify(value));
const items = menu.MENU_GROUPS.flatMap((group) => group.items);

test("every item says what it does, and nothing in the list is Zola's own or a device archive", () => {
  assert.deepEqual(plain(menu.MENU_GROUPS.map((group) => group.label)), ["占卜工具", "內在探索", "療癒與諮詢"]);
  for (const item of items) {
    assert.ok(item.title.trim() && item.note.trim(), item.href);
    assert.doesNotMatch(item.href, /^\/(admin|zola-admin)\b/, item.title);
    assert.doesNotMatch(`${item.title}${item.note}`, /存檔|後台|VIP/, item.title);
  }
  assert.deepEqual(plain(items.filter((item) => item.membersOnly).map((item) => item.href).sort()), [
    "/?tool=intuition#explore", "/?tool=journal#explore", "/astrology-exploration", "/healing-room",
  ].sort(), "the pages that ask non-members to log in or apply");
  assert.ok(items.some((item) => item.href === "/#consult" && item.title.includes("預約")), "booking Zola says so");
});

test("who is looking comes from the member record, and anything unreadable gives no extra access", () => {
  const base = { email: "a@example.com", full_name: null, line_id: null, birthday: null, role: "member", access_expires_at: null };
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, role: "admin", effective_status: "active" }, now)), { kind: "admin" });
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, effective_status: "active", access_expires_at: iso(now + 40 * day) }, now)), { kind: "member", until: "2027年1月16日" });
  assert.equal(menu.menuViewerFrom({ ...base, effective_status: "active", access_expires_at: iso(now + 2 * day) }, now).kind, "member", "expiring is still a member");
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, effective_status: "expired" }, now)), { kind: "lapsed" });
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, effective_status: "suspended" }, now)), { kind: "lapsed" });
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, effective_status: "pending", trial_used: 1 }, now)), { kind: "trial", remaining: 2 });
  assert.deepEqual(plain(menu.menuViewerFrom({ ...base, effective_status: "pending" }, now)), { kind: "trial", remaining: 3 });
  for (const odd of [null, undefined, {}, { role: "member" }]) assert.deepEqual(plain(menu.menuViewerFrom(odd, now)), { kind: "unknown" });
});

test("the 會員 tag is for those who would meet a login or apply screen", () => {
  const tagged = (kind) => menu.showsMemberTag(kind === "trial" ? { kind, remaining: 1 } : kind === "member" ? { kind, until: null } : { kind });
  assert.deepEqual(["signed-out", "trial", "lapsed", "member", "admin", "unknown"].map(tagged), [true, true, true, false, false, false]);
});

test("the panel follows the visitor: register, apply, or see the membership", () => {
  const signedOut = menu.menuPanel({ kind: "signed-out" }, "/pendulum");
  // Both come back to the page the menu was opened on (ChatGPT review #69 B1).
  assert.deepEqual(plain(signedOut.links.map((link) => link.href)), ["/sign-up?redirect_url=%2Fpendulum", "/sign-in?redirect_url=%2Fpendulum"]);
  assert.deepEqual(plain(menu.menuPanel({ kind: "signed-out" }, "/healing-room").links.map((link) => link.href)), ["/sign-up?redirect_url=%2Fhealing-room", "/sign-in?redirect_url=%2Fhealing-room"]);
  assert.equal(menu.menuPanel({ kind: "signed-out" }, "/sign-in").links[1].href, "/sign-in?redirect_url=%2Faccount", "never back to the sign-in page itself");
  const trial = menu.menuPanel({ kind: "trial", remaining: 2 }, "/");
  assert.equal(trial.title, "免費體驗還剩 2 次");
  assert.deepEqual(plain(trial.links), [{ href: "/account#apply", label: "申請成為會員 →" }]);
  assert.equal(menu.menuPanel({ kind: "trial", remaining: 0 }, "/").title, "3 次免費體驗已用完");
  const member = menu.menuPanel({ kind: "member", until: "2027年1月16日" }, "/");
  assert.equal(member.note, "使用期限到 2027年1月16日");
  assert.deepEqual(plain(member.links.map((link) => link.href)), ["/account", "/admin"]);
  assert.equal(member.links[1].label, "我的占卜紀錄", "/admin is named for what it is");
  for (const viewer of [{ kind: "signed-out" }, { kind: "trial", remaining: 1 }, { kind: "member", until: null }, { kind: "lapsed" }, { kind: "unknown" }]) {
    assert.equal(menu.menuPanel(viewer, "/").links.some((link) => link.href.startsWith("/zola-admin")), false, viewer.kind);
  }
  assert.equal(menu.menuPanel({ kind: "admin" }, "/").links[0].href, "/zola-admin", "Zola still finds her console");
});

test("the rendered menu shows tags and the register panel to a signed-out visitor, and no admin links", async () => {
  const header = await loadTypescript("app/site-header.tsx", { mocks: {
    react: React,
    "react/jsx-runtime": jsxRuntime,
    "@clerk/nextjs": { useAuth: () => ({ isLoaded: true, isSignedIn: false, userId: null }) },
    "next/link": { default: ({ href, children, ...rest }) => jsxRuntime.jsx("a", { href, ...rest, children }) },
    "next/navigation": { usePathname: () => "/" },
    "@/lib/member-client": { loadMemberProfile: async () => ({ ok: false, failure: "UNAVAILABLE" }) },
    "./styles/site-menu.css": {},
  } });
  for (const auth of [false, true]) {
    const html = renderToStaticMarkup(jsxRuntime.jsx(header.default, { auth }));
    assert.equal((html.match(/class="global-menu-tag">會員</g) || []).length, 4, `auth=${auth}`);
    assert.match(html, /data-viewer="signed-out"/);
    assert.match(html, /<a href="\/sign-up\?redirect_url=%2F%23trial">免費註冊 →<\/a>/);
    assert.doesNotMatch(html, /zola-admin|完整存檔|VIP/);
  }
});
