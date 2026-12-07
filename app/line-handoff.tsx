"use client";

// The LINE button for anything a member sends Zola from the site (申請會員、續約、協助).
// 2026-12-07, after a friend's test run: the jump to LINE was not smooth. What each place does:
//   phone       the button is a plain line.me link in the same tab, so the LINE app opens with the
//               message typed in and the site is still there when she comes back (no empty tab).
//   IG / FB     the same link, plus a note: these browsers often keep line.me as a web page.
//   computer    line.me chat links only lead to LINE's homepage there, so the button opens Zola's
//               add-friend page instead (it shows a QR code, or opens LINE for PC).
// Pressing the button also copies the message, so wherever LINE opens without it, she can paste it.

import { useEffect, useState } from "react";

import { ZOLA_LINE_ID, ZOLA_LINE_URL, type LineBrowser, lineBrowser, lineMessageUrl } from "@/lib/contact";

type CopyState = "idle" | "done" | "failed";

function detect(): LineBrowser {
  const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 1;
  return lineBrowser(typeof navigator !== "undefined" ? navigator.userAgent : "", touch);
}

export default function LineHandoff({ label, message, primaryRef }: {
  label: string;
  message: string;
  primaryRef?: React.Ref<HTMLAnchorElement>;
}) {
  // Read after mounting: the server cannot know. Until then it is the phone version, which is
  // what most of Zola's visitors use.
  const [browser, setBrowser] = useState<LineBrowser>("mobile");
  const [copy, setCopy] = useState<CopyState>("idle");
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setBrowser(detect()));
    return () => cancelAnimationFrame(frame);
  }, []);

  function copyMessage() {
    // Started inside the click itself, before the page hands over to LINE.
    try {
      void navigator.clipboard.writeText(message).then(() => setCopy("done"), () => setCopy("failed"));
    } catch {
      setCopy("failed");
    }
  }

  const desktop = browser === "desktop";
  const href = desktop ? ZOLA_LINE_URL : lineMessageUrl(message);

  let hint: React.ReactNode;
  if (copy === "failed") hint = "這個瀏覽器無法自動複製，請展開下方訊息後手動選取。";
  else if (desktop) hint = <>電腦上會打開 Zola 的 LINE 加好友頁：用電腦版 LINE 開啟後，貼上剛剛複製的訊息送出；或用手機掃描頁面上的 QR code 加好友，再把下方訊息傳給 Zola。</>;
  else if (opened) hint = <>訊息也已經複製好了。如果 LINE 沒有打開，或打開後沒有帶入訊息，請在 LINE 搜尋 ID <b>{ZOLA_LINE_ID}</b>，貼上後送出。</>;
  else hint = "會打開 LINE，訊息已經幫妳寫好，確認後按送出就完成；也會同時複製一份，萬一沒有自動帶入，直接貼上即可。";

  return <div className="account-line-request" data-line-browser={browser}>
    {browser === "in-app"
      ? <p className="line-handoff-tip" role="note">妳現在是在 IG 或 FB 裡開啟網站，這裡有時打不開 LINE。按下按鈕後如果沒有跳到 LINE，請自己打開 LINE，搜尋 ID <b>{ZOLA_LINE_ID}</b>，貼上已經複製好的訊息送出。</p>
      : null}
    <div className="account-actions">
      <a
        ref={primaryRef}
        className="account-primary"
        href={href}
        {...(desktop ? { target: "_blank", rel: "noreferrer" } : {})}
        onClick={() => { copyMessage(); setOpened(true); }}
      >{label}</a>
      <button className="account-secondary" type="button" onClick={copyMessage}>{copy === "done" ? "已複製訊息" : "複製訊息"}</button>
    </div>
    <p className="account-line-hint" aria-live="polite">{hint}</p>
    <details className="account-message-preview" open={copy === "failed" || desktop || undefined}>
      <summary>查看要傳給 Zola 的訊息</summary>
      <pre>{message}</pre>
    </details>
  </div>;
}
