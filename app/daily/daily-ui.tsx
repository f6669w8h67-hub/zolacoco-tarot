// 每日貼文解析: the small shared pieces of the ChatGPT design (icons, account names, dates). Server-safe.
import { DAILY_ACCOUNTS, type DailyAccount } from "@/lib/daily-post";

const SYMBOLS = {
  spark: '<path d="M10 3q.8 8 7 9-6.2 1-7 9-.8-8-7-9 6.2-1 7-9ZM18.6 1q.4 4 3.5 4.5Q19 6 18.6 10q-.4-4-3.5-4.5Q18.2 5 18.6 1Z" fill="currentColor" stroke="none"/>',
  star: '<path fill="currentColor" stroke="none" d="M12 0q1.5 10.5 10 12Q13.5 13.5 12 24 10.5 13.5 2 12 10.5 10.5 12 0"/>',
  search: '<circle cx="10.5" cy="10.5" r="7.4"/><path d="m16 16 5.1 5.1"/>',
  bookmark: '<path d="M5.5 5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v16L12 16.6 5.5 21Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  arrow: '<path d="M2 12h19m-6-6 6 6-6 6"/>',
  back: '<path d="M22 12H3m6-6-6 6 6 6"/>',
  left: '<path d="m15 5-7 7 7 7"/>',
  right: '<path d="m9 5 7 7-7 7"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  carousel: '<rect x="6.5" y="2" width="15.5" height="15.5" rx="3.7" fill="currentColor" stroke="none"/><path d="M17 20.7H6.2a3 3 0 0 1-3-3V7" stroke-width="2.2"/>',
  reel: '<rect x="2.5" y="3" width="19" height="18" rx="4" fill="none" stroke-width="2"/><path d="M3 8.6h18M7.5 3l3.2 5.6M14 3l3.2 5.6M10 12l5 2.7-5 2.8Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7.5 3v4m9-4v4M7 14h1m3.5 0h1m3.5 0h1M7 17.5h1m3.5 0h1"/>',
  sun: '<g stroke-width="1.05"><circle cx="12" cy="12" r="5.7"/><circle cx="12" cy="12" r="4.15" stroke-width=".55"/>' +
    Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 12 12)" d="M12 4.5V${i % 3 === 0 ? 0.5 : i % 2 ? 2.8 : 1.8}"/>`).join("") + "</g>",
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.7" r=".7" fill="currentColor"/>',
  gift: '<rect x="2" y="8" width="20" height="4" rx="1"/><path d="M4 12v9h16v-9M12 8v13m0-13C-2 8 7-5 12 8c5-13 14 0 0 0Z"/>',
  chat: '<path d="M12 3c-5.5 0-10 3.7-10 8.3 0 4 3.4 7.2 8 8l-.4 2.5c4.9-1.5 12.4-5.3 12.4-10.5C22 6.7 17.5 3 12 3Z"/><path d="M8 11.5h.2m3.7 0h.2m3.7 0h.2" stroke-width="2.2"/>',
} as const;
export type IconName = keyof typeof SYMBOLS;

export function Icon({ name }: { name: IconName }) {
  return <svg className="dp-icon" aria-hidden="true" viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: SYMBOLS[name] }} />;
}

export function Flank() {
  return <span className="dp-flank"><Icon name="star" /></span>;
}

/** The design's class per account: 主帳號 rose, tarotse porcelain blue, teacher champagne gold. */
export const ACCOUNT_CLASS: Record<DailyAccount, string> = { main: "dp-tarot", tarotse: "dp-tarotse", teacher: "dp-teacher" };
export const ACCOUNT_NAME: Record<DailyAccount, { name: string; alias: string }> = {
  main: { name: "主帳號", alias: "" },
  tarotse: { name: "情感", alias: "tarotse" },
  teacher: { name: "教學", alias: "teacher" },
};
export const handleOf = (account: DailyAccount) => `@${DAILY_ACCOUNTS[account].handle}`;

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
/** 「12 月 17 日」 (with the year when it is not this year). */
export function dayName(ymd: string, today: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${String(y) !== today.slice(0, 4) ? `${y} 年 ` : ""}${m} 月 ${d} 日`;
}
export const weekday = (ymd: string) => `星期${WEEKDAYS[new Date(`${ymd}T12:00:00Z`).getUTCDay()]}`;
export const pad2 = (n: number) => String(n).padStart(2, "0");

export function AccountMeta({ account, time, datetime, day, kind }: { account: DailyAccount; time: string; datetime: string; day?: string; kind?: string }) {
  const { name, alias } = ACCOUNT_NAME[account];
  return <div className="dp-meta">
    <span className="dp-account" title={handleOf(account)}><span className="dp-dot" aria-hidden="true" />{name}{alias ? <span className="dp-account-en">{alias}</span> : null}</span>
    <span className="dp-mid" />
    <time dateTime={datetime}>{day ? `${day}　` : ""}{time}</time>
    {kind ? <span className="dp-kind">{kind}</span> : null}
  </div>;
}
