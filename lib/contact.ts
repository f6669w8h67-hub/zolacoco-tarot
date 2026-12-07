// One place for Zola's LINE contact details, so a changed link is a one-line edit.
// Owner-confirmed values only; see the PR description before changing them.

/** Short link that opens the Zolacoco LINE Official Account (works on phone and desktop). */
export const ZOLA_LINE_URL = "https://lin.ee/tchILJk";

/** LINE ID of the same Official Account, used to open the chat with a message already typed. */
export const ZOLA_LINE_ID = "@903ijdgr";

/**
 * Opens the Official Account chat with `text` already in the input box (LINE URL scheme).
 * The member still has to press send, so nothing is sent on their behalf.
 *
 * The ID goes in as written, with its "@": that is the form LINE documents, and the one the quiz
 * pages already use. Only the message is encoded. (2026-12-07: the encoded "%40" form was one of the
 * suspects when the 申請會員 jump did not go smoothly.)
 */
export function lineMessageUrl(text: string) {
  return `https://line.me/R/oaMessage/${ZOLA_LINE_ID}/?${encodeURIComponent(text)}`;
}

/**
 * Where the page is open, for the LINE button (2026-12-07):
 *   line     LINE's own browser: line.me links open the chat directly.
 *   in-app   Instagram / Facebook / Threads browsers, where a line.me link often stays a web page.
 *   mobile   a phone or tablet browser: the line.me link opens the LINE app.
 *   desktop  a computer: line.me chat links lead to LINE's homepage, so the page offers the
 *            add-friend link (which shows a QR code there) and a copy of the message instead.
 */
export type LineBrowser = "line" | "in-app" | "mobile" | "desktop";

export function lineBrowser(userAgent: string, touch = false): LineBrowser {
  const ua = userAgent || "";
  if (/\bLine\//i.test(ua)) return "line";
  if (/Instagram|FBAN|FBAV|FB_IAB|FBIOS|Threads|Barcelona/i.test(ua)) return "in-app";
  if (/iPhone|iPad|iPod|Android|Mobile/i.test(ua)) return "mobile";
  // iPadOS asks for desktop pages and says "Macintosh"; it is the touch screen that gives it away.
  if (/Macintosh/i.test(ua) && touch) return "mobile";
  return "desktop";
}
