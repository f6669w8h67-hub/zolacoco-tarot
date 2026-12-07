"use client";

// The LINE button for anything a member sends Zola from the site (申請會員、續約、協助).
// 2026-12-07, after a friend's test run: the jump to LINE was not smooth. What each place does:
//   phone       the button is a plain line.me link in the same tab, so the LINE app opens with the
//               message typed in and the site is still there when she comes back (no empty tab).
//   IG/FB/Threads  the same link, plus a note: these browsers often keep line.me as a web page.
//   computer    line.me chat links only lead to LINE's homepage there, so the button opens Zola's
//               add-friend page instead (it shows a QR code, or opens LINE for PC).
// Pressing the button also starts a copy of the message; lib/line-handoff.ts keeps the order (the link is
// never held back, and nothing says "copied" before the clipboard confirms it).

import { useEffect, useState } from "react";

import { ZOLA_LINE_URL, type LineBrowser, lineBrowser, lineMessageUrl } from "@/lib/contact";
import { type CopyState, IN_APP_TIP, handoffHint, pressLineButton, startCopy } from "@/lib/line-handoff";

function detect(): LineBrowser {
  const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 1;
  return lineBrowser(typeof navigator !== "undefined" ? navigator.userAgent : "", touch);
}

function clipboard() {
  return typeof navigator !== "undefined" ? navigator.clipboard : undefined;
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

  const desktop = browser === "desktop";
  const href = desktop ? ZOLA_LINE_URL : lineMessageUrl(message);

  return <div className="account-line-request" data-line-browser={browser}>
    {browser === "in-app" ? <p className="line-handoff-tip" role="note">{IN_APP_TIP}</p> : null}
    <div className="account-actions">
      <a
        ref={primaryRef}
        className="account-primary"
        href={href}
        {...(desktop ? { target: "_blank", rel: "noreferrer" } : {})}
        onClick={(event) => pressLineButton(event, clipboard(), message, setCopy, () => setOpened(true))}
      >{label}</a>
      <button className="account-secondary" type="button" onClick={() => startCopy(clipboard(), message, setCopy)}>{copy === "done" ? "已複製訊息" : "複製訊息"}</button>
    </div>
    <p className="account-line-hint" aria-live="polite">{handoffHint(browser, copy, opened)}</p>
    <details className="account-message-preview" open={copy === "failed" || desktop || undefined}>
      <summary>查看要傳給 Zola 的訊息</summary>
      <pre>{message}</pre>
    </details>
  </div>;
}
