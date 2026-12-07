import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import * as React from "react";
import * as jsxRuntime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { loadTypescript } from "./helpers/load-typescript.mjs";

// The LINE button (app/line-handoff.tsx), after the 2026-12-07 test run where the jump to LINE was not smooth.
const contact = await loadTypescript("lib/contact.ts");
const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");

test("the page knows where it is open: LINE, an IG/FB browser, a phone, or a computer", () => {
  const ua = {
    iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    androidChrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36",
    instagram: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 357.0.0.25.101",
    facebook: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/490.0]",
    threads: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Barcelona 360.0",
    line: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/14.20.0",
    macChrome: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  };
  assert.equal(contact.lineBrowser(ua.iphoneSafari), "mobile");
  assert.equal(contact.lineBrowser(ua.androidChrome), "mobile");
  for (const name of ["instagram", "facebook", "threads"]) assert.equal(contact.lineBrowser(ua[name]), "in-app", name);
  assert.equal(contact.lineBrowser(ua.line), "line");
  assert.equal(contact.lineBrowser(ua.macChrome), "desktop");
  assert.equal(contact.lineBrowser(ua.windows), "desktop");
  assert.equal(contact.lineBrowser(ua.macChrome, true), "mobile", "iPadOS reports a Mac; the touch screen tells");
  assert.equal(contact.lineBrowser(""), "desktop");
});

test("on a phone the button opens LINE in the same tab with the message typed in, and copy stays available", async () => {
  const { default: LineHandoff } = await loadTypescript("app/line-handoff.tsx", { mocks: { react: React, "react/jsx-runtime": jsxRuntime } });
  const message = "【申請會員】Zola 好\n註冊 Email：a@example.com";
  const html = renderToStaticMarkup(jsxRuntime.jsx(LineHandoff, { label: "傳 LINE 申請會員", message }));
  const link = html.match(/<a class="account-primary" href="([^"]+)">傳 LINE 申請會員<\/a>/);
  assert.ok(link, "a plain link, no target: no empty tab is left behind when the LINE app takes over");
  const url = new URL(link[1].replaceAll("&amp;", "&"));
  assert.equal(url.pathname, "/R/oaMessage/@903ijdgr/");
  assert.equal(decodeURIComponent(url.search.slice(1)), message);
  assert.match(html, /<button class="account-secondary" type="button">複製訊息<\/button>/);
  assert.match(html, /<details class="account-message-preview"><summary>查看要傳給 Zola 的訊息<\/summary><pre>/);
  assert.doesNotMatch(html, /line-handoff-tip/, "the IG/FB/Threads note only where it applies");
  assert.doesNotMatch(html, /已經複製好|已複製/, "nothing is copied before the button is pressed");
});

// Fake clipboards for the click order (ChatGPT review #69, B2).
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const clipboards = {
  resolves: () => ({ writeText: async () => undefined }),
  rejects: () => ({ writeText: async () => { throw new Error("NotAllowedError"); } }),
  throws: () => ({ writeText: () => { throw new Error("SecurityError"); } }),
  never: () => ({ writeText: () => new Promise(() => {}) }),
  missing: () => undefined,
};

test("pressing the button lets the link open LINE right away and copies alongside, whatever the clipboard does", async () => {
  const handoff = await loadTypescript("lib/line-handoff.ts");
  const expected = { resolves: ["copying", "done"], rejects: ["copying", "failed"], throws: ["copying", "failed"], never: ["copying"], missing: ["failed"] };
  for (const [name, make] of Object.entries(clipboards)) {
    const states = [];
    let prevented = false;
    let opened = 0;
    handoff.pressLineButton({ preventDefault: () => { prevented = true; } }, make(), "訊息", (state) => states.push(state), () => { opened += 1; });
    assert.equal(prevented, false, `${name}: the link is never held back, so a direct tap can still open the LINE app`);
    assert.equal(opened, 1, name);
    assert.ok(!states.includes("done"), `${name}: not "done" before the clipboard answers`);
    await flush();
    assert.deepEqual(JSON.parse(JSON.stringify(states)), expected[name], name);
  }
  // The 複製訊息 button on its own reports the same way.
  const states = [];
  handoff.startCopy(clipboards.rejects(), "訊息", (state) => states.push(state));
  await flush();
  assert.deepEqual(JSON.parse(JSON.stringify(states)), ["copying", "failed"]);
});

test("the hint says the message was copied only after the clipboard confirmed it", async () => {
  const handoff = await loadTypescript("lib/line-handoff.ts");
  for (const browser of ["mobile", "in-app", "line", "desktop"]) {
    for (const copy of ["idle", "copying", "done", "failed"]) {
      for (const opened of [false, true]) {
        const hint = handoff.handoffHint(browser, copy, opened);
        assert.equal(/已經複製好|已複製/.test(hint), copy === "done" && (opened || browser === "desktop"), `${browser} ${copy} ${opened}: ${hint}`);
        if (copy === "failed") assert.match(hint, /手動選取/);
      }
    }
  }
  assert.match(handoff.handoffHint("mobile", "copying", true), /按「複製訊息」，再到 LINE 搜尋 ID @903ijdgr/, "while it is still copying, the way to do it by hand");
  assert.match(handoff.IN_APP_TIP, /IG、FB 或 Threads/);
  assert.doesNotMatch(handoff.IN_APP_TIP, /已經複製好/);
});

test("computers get the add-friend page (line.me chat links only reach LINE's homepage there); IG/FB/Threads get a note", async () => {
  const source = await read("app/line-handoff.tsx");
  assert.match(source, /const href = desktop \? ZOLA_LINE_URL : lineMessageUrl\(message\);/);
  assert.match(source, /\{\.\.\.\(desktop \? \{ target: "_blank", rel: "noreferrer" \} : \{\}\)\}/);
  assert.match(source, /onClick=\{\(event\) => pressLineButton\(event, clipboard\(\), message, setCopy, \(\) => setOpened\(true\)\)\}/);
  assert.match(source, /onClick=\{\(\) => startCopy\(clipboard\(\), message, setCopy\)\}/);
  assert.match(source, /\{handoffHint\(browser, copy, opened\)\}/);
  assert.doesNotMatch(source, /setCopy\("done"\)|preventDefault|window\.location/, "only the clipboard's own answer sets done, and the link is never replaced by a script jump");
  assert.match(source, /browser === "in-app" \? <p className="line-handoff-tip" role="note">\{IN_APP_TIP\}<\/p>/);
  const view = await read("app/account/account-view.tsx");
  assert.match(view, /return <LineHandoff label=\{label\} message=\{message\} primaryRef=\{primaryRef\} \/>;/, "every LINE request in 會員中心 uses it");
});

test("sign-up says the password length up front, and Clerk's errors read like the site", async () => {
  const { clerkLocalization } = await loadTypescript("lib/clerk-localization.ts", { mocks: {
    "@clerk/localizations/zh-TW": { zhTW: { unstable__errors: {} } },
  } });
  assert.equal(clerkLocalization.formFieldInputPlaceholder__signUpPassword, "設定密碼（至少 8 碼）");
  assert.equal(clerkLocalization.unstable__errors.form_password_length_too_short, "密碼至少要 8 碼。");
  assert.match(clerkLocalization.unstable__errors.form_password_pwned, /請換一組比較不好猜的密碼/);
});
