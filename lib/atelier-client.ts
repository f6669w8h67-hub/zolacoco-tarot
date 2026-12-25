// Sharing is intentionally separate from the automatic, tool-only usage counter.
// Only this allow-list may leave the explicit sharing form. Never serialize a saved reading.
import { isUsageFeature, type UsageFeature } from "./member-usage";

export const SUBJECTS = ["感情", "工作", "人際", "自我成長", "生活"] as const;
export type SharedQuestion = {
  id: string; at: string; feature: UsageFeature; topic: string | null; consent: boolean;
  q: string; draw: string | null; reflection: string | null; read: boolean;
  reply: string | null; repliedAt: string | null;
};
export type MyShares = {
  memberId: string; active: boolean; isAdmin: boolean; roomConsent: boolean;
  shares: SharedQuestion[];
  favorites: { at: string; title: string; room: string }[];
};
export type Draft = {
  feature: UsageFeature; topic: string; q: string; draw: string; reflection: string;
  share: boolean; statistics: boolean;
};
type Submission =
  | { action: "topic"; topic: string; explicit: true }
  | { action: "share"; explicit: true; feature: UsageFeature; topic?: string; q: string; draw: string; reflection: string; consent: boolean };
export type Removal = { action: "withdraw" | "optOut"; id: string } | { action: "favorite"; favorite: false; title: string };

export function prepareSubmission(draft: Draft): Submission | null {
  const topic = SUBJECTS.find((subject) => subject === draft.topic);
  if (!draft.share) {
    // Anonymous topic counts never include the question, notes, draw, or tool.
    return draft.statistics && topic ? { action: "topic", topic, explicit: true } : null;
  }
  if (!isUsageFeature(draft.feature) || !draft.q.trim() || (draft.statistics && !topic)) return null;
  return {
    action: "share", explicit: true, feature: draft.feature, q: draft.q.trim(),
    draw: draft.draw.trim(), reflection: draft.reflection.trim(), topic, consent: draft.statistics,
  };
}

function requestError(status: number) {
  if (status === 401 || status === 409) return new Error("登入狀態已變更，請重新整理並確認目前帳號。");
  if (status === 403) return new Error("目前帳號沒有這項權限，請在會員中心確認狀態。");
  if (status === 404) return new Error("找不到這筆分享，請更新清單。");
  if (status === 429) return new Error("操作太頻繁，請稍後再試。");
  if (status === 400) return new Error("請確認欄位與字數，再試一次。");
  return new Error("暫時無法確認結果，請先到會員中心更新清單再試。");
}

export async function fetchShares(memberId: string, send = fetch): Promise<MyShares> {
  const res = await send("/api/atelier/me", { cache: "no-store", credentials: "same-origin" }).catch(() => null);
  if (!res?.ok) throw requestError(res?.status ?? 0);
  const data = await res.json().catch(() => null);
  if (!Array.isArray(data?.shares) || !Array.isArray(data.favorites)) throw requestError(0);
  if (!memberId || data.memberId !== memberId) throw requestError(409);
  return data;
}

export async function changeShares(memberId: string, operation: Submission | Removal, send = fetch) {
  if (!memberId) throw requestError(409);
  const res = await send("/api/atelier/me", {
    method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin",
    cache: "no-store", body: JSON.stringify({ ...operation, memberId }),
  }).catch(() => null);
  if (!res?.ok) throw requestError(res?.status ?? 0);
  if ((await res.json().catch(() => null))?.ok !== true) throw requestError(0);
}
