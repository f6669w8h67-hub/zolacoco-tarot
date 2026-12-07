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
  assert.doesNotMatch(html, /line-handoff-tip/, "the IG/FB note only where it applies");
});

test("computers get the add-friend page (line.me chat links only reach LINE's homepage there); IG/FB get a note", async () => {
  const source = await read("app/line-handoff.tsx");
  assert.match(source, /const href = desktop \? ZOLA_LINE_URL : lineMessageUrl\(message\);/);
  assert.match(source, /\{\.\.\.\(desktop \? \{ target: "_blank", rel: "noreferrer" \} : \{\}\)\}/);
  assert.match(source, /onClick=\{\(\) => \{ copyMessage\(\); setOpened\(true\); \}\}/, "pressing it also copies the message");
  assert.match(source, /browser === "in-app"\n\s+\? <p className="line-handoff-tip" role="note">/);
  assert.match(source, /搜尋 ID <b>\{ZOLA_LINE_ID\}<\/b>/);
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
