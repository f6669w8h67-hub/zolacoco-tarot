// What the LINE button (app/line-handoff.tsx) does when pressed, kept free of React so the order of events
// can be tested with fake clicks and fake clipboards (ChatGPT review of #69, B2).
//
// The order: the link itself opens LINE, never held back for the copy. Safari and the IG/FB browsers open the
// LINE app only from a direct tap on the link; waiting for the clipboard first and then setting
// window.location would lose that tap. The copy starts inside the same tap, runs on its own, and its result is
// reported when it arrives. Nothing says "copied" before the clipboard has said so, and a failed copy never
// stops LINE from opening: the 複製訊息 button and the written-out message stay on the page.
import { type LineBrowser, ZOLA_LINE_ID } from "./contact";

export type CopyState = "idle" | "copying" | "done" | "failed";
export type Clip = { writeText?: (text: string) => Promise<unknown> } | null | undefined;

/** Starts copying `text`; reports copying, then done or failed. Never throws. */
export function startCopy(clipboard: Clip, text: string, report: (state: CopyState) => void) {
  if (!clipboard || typeof clipboard.writeText !== "function") { report("failed"); return; }
  report("copying");
  try {
    Promise.resolve(clipboard.writeText(text)).then(() => report("done"), () => report("failed"));
  } catch {
    report("failed");
  }
}

/** The main button: let the link go to LINE, and copy alongside. The event is left alone on purpose. */
export function pressLineButton(_event: { preventDefault: () => void }, clipboard: Clip, text: string, report: (state: CopyState) => void, opened: () => void) {
  opened();
  startCopy(clipboard, text, report);
}

/** The line under the buttons. Says the message was copied only once the clipboard confirmed it. */
export function handoffHint(browser: LineBrowser, copy: CopyState, opened: boolean) {
  if (copy === "failed") return "這個瀏覽器沒辦法自動複製，請展開下方的訊息，手動選取後複製。";
  if (browser === "desktop") {
    return copy === "done"
      ? "訊息已經複製好了。電腦上會打開 Zola 的 LINE 加好友頁：用電腦版 LINE 開啟後貼上送出；或用手機掃描頁面上的 QR code 加好友，再把下方訊息傳給 Zola。"
      : "電腦上會打開 Zola 的 LINE 加好友頁：用電腦版 LINE 開啟後，貼上下方訊息送出；或用手機掃描頁面上的 QR code 加好友，再把訊息傳給 Zola。";
  }
  if (!opened) return "會打開 LINE，訊息已經幫妳寫好，確認後按送出就完成；如果沒有自動帶入，按「複製訊息」再貼上就好。";
  return copy === "done"
    ? `訊息也已經複製好了。如果 LINE 沒有打開，或打開後沒有帶入訊息，請在 LINE 搜尋 ID ${ZOLA_LINE_ID}，貼上後送出。`
    : `如果 LINE 沒有打開，或打開後沒有帶入訊息：按「複製訊息」，再到 LINE 搜尋 ID ${ZOLA_LINE_ID}，貼上後送出。`;
}

/** IG, FB and Threads browsers often keep line.me as a web page. */
export const IN_APP_TIP = `妳現在是在 IG、FB 或 Threads 裡開啟網站，這裡有時打不開 LINE。按下按鈕後如果沒有跳到 LINE，請按「複製訊息」，再自己打開 LINE 搜尋 ID ${ZOLA_LINE_ID}，貼上後送出。`;
