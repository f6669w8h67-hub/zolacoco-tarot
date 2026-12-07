// The 全部功能 menu (app/site-header.tsx): what is in it, and who is looking. Pure, so node:test can check it.
//
// Zola, 2026-12-07: 「選單再幫我整理一下，不要有意義不明，或是跳轉出來的東西並不是用戶所要使用的」. So:
//   - every item says what it does, in words a visitor knows;
//   - items that need membership carry a 會員 tag for anyone who is not a member yet, so the screen asking
//     them to log in or apply is expected rather than a surprise;
//   - nothing for Zola only (her 會員後台) shows unless the account is hers, and the device-archive page
//     (/admin) is called 我的占卜紀錄 and offered to members only;
//   - the panel at the bottom follows the visitor: register, apply, or see the membership.
import { accountStage, formatTaipeiDate } from "./account-state";
import type { ClientMember } from "./member-client";
import { TRIAL_LIMIT, trialRemaining } from "./visitor-trial";

export type MenuItem = { href: string; title: string; note: string; membersOnly?: boolean };
export type MenuGroup = { label: string; items: MenuItem[] };

export const MENU_GROUPS: readonly MenuGroup[] = [
  {
    label: "占卜工具",
    items: [
      { href: "/#draw", title: "塔羅抽牌", note: "選一個主題，抽一張或三張牌" },
      { href: "/pendulum", title: "靈擺問答", note: "把問題變成是非題，看靈擺怎麼回答" },
      { href: "/astro-dice", title: "星骰指引", note: "擲出行星、星座與宮位，看此刻的能量" },
    ],
  },
  {
    label: "內在探索",
    items: [
      { href: "/quizzes", title: "心理測驗", note: "新測驗上架 24 小時內免費看" },
      { href: "/awareness", title: "Zolacoco 覺察卡", note: "抽一張卡，回答一個問自己的問題" },
      { href: "/?tool=intuition#explore", title: "牌面直覺練習", note: "不背牌義，練習自己讀牌", membersOnly: true },
      { href: "/?tool=journal#explore", title: "七日塔羅筆記", note: "每天一個提問，寫下內在筆記", membersOnly: true },
    ],
  },
  {
    label: "療癒與諮詢",
    items: [
      { href: "/healing-room", title: "療癒小房間", note: "情緒、關係與睡前的小練習", membersOnly: true },
      { href: "/astrology-exploration", title: "探索妳的星盤", note: "輸入生日，看懂自己的內在需求", membersOnly: true },
      { href: "/#consult", title: "預約 Zola 一對一", note: "感情、工作與人生選擇的完整解讀" },
    ],
  },
];

/** Who is looking, as far as the menu needs to know. */
export type MenuViewer =
  | { kind: "unknown" }
  | { kind: "signed-out" }
  | { kind: "trial"; remaining: number }
  | { kind: "member"; until: string | null }
  | { kind: "lapsed" }
  | { kind: "admin" };

/** From /api/membership/me's member (anything unreadable counts as not known, never as more access). */
export function menuViewerFrom(member: Partial<ClientMember> | null | undefined, now: number): MenuViewer {
  if (!member || typeof member !== "object" || !member.role || !member.effective_status) return { kind: "unknown" };
  const stage = accountStage(member as ClientMember, now);
  switch (stage) {
    case "admin": return { kind: "admin" };
    case "active":
    case "expiring": return { kind: "member", until: formatTaipeiDate(member.access_expires_at) };
    case "expired":
    case "suspended": return { kind: "lapsed" };
    default: return { kind: "trial", remaining: trialRemaining(member.trial_used ?? 0) };
  }
}

/** The 會員 tag, for those who would meet a login or apply screen. Not while a signed-in status is unknown. */
export function showsMemberTag(viewer: MenuViewer) {
  return viewer.kind === "signed-out" || viewer.kind === "trial" || viewer.kind === "lapsed";
}

export type PanelLink = { href: string; label: string };
export type MenuPanel = { title: string; note: string; links: PanelLink[] };

/** The box under the menu items. `here` is the page she is on, for coming back after signing in. */
export function menuPanel(viewer: MenuViewer, here: string): MenuPanel {
  const back = encodeURIComponent(!here || /^\/sign-(in|up)(\/|$)/.test(here) ? "/account" : here);
  switch (viewer.kind) {
    case "unknown":
      return { title: "會員中心", note: "查看妳的體驗次數與會員期限。", links: [{ href: "/account", label: "會員中心 →" }] };
    case "signed-out":
      return {
        title: "還沒有帳號嗎？",
        note: `免費註冊就能先體驗 ${TRIAL_LIMIT} 次塔羅抽牌、靈擺或星骰。`,
        links: [{ href: "/sign-up", label: "免費註冊 →" }, { href: `/sign-in?redirect_url=${back}`, label: "登入" }],
      };
    case "trial":
      return {
        title: viewer.remaining > 0 ? `免費體驗還剩 ${viewer.remaining} 次` : `${TRIAL_LIMIT} 次免費體驗已用完`,
        note: "成為會員後，全部功能不限次數，也能保存紀錄。",
        links: [{ href: "/account#apply", label: "申請成為會員 →" }],
      };
    case "member":
      return {
        title: "會員使用中",
        note: viewer.until ? `使用期限到 ${viewer.until}` : "會員功能已開放",
        links: [{ href: "/account", label: "會員中心 →" }, { href: "/admin", label: "我的占卜紀錄" }],
      };
    case "lapsed":
      return { title: "會員期限已結束", note: "到會員中心就能聯絡 Zola 續約。", links: [{ href: "/account", label: "會員中心 →" }] };
    case "admin":
      return { title: "管理員", note: "Zola 的帳號，全部功能都開放。", links: [{ href: "/zola-admin", label: "Zola 會員後台 →" }, { href: "/account", label: "會員中心" }] };
  }
}
