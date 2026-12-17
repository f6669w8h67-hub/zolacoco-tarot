import Link from "next/link";
import { ACCOUNT_ORDER, DAILY_ACCOUNTS, type DailyAccount, type DailyPostSummary, groupByDay, isDailyAccount, isDailyId, taipeiDay } from "@/lib/daily-post";
import { type DailyCursor, listPublishedDailyPosts } from "@/lib/daily-post-store";
import DailyCard from "./daily-card";

// 每日貼文解析: today's posts of all three accounts on top, then every earlier day, newest first. Only posts
// whose IG time has come are read (on the server); every reading is free (Zola 2026-12-17).
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ account?: string; before?: string }> };

function cursorFrom(value: string | undefined): DailyCursor | null {
  const [publishAt, id] = (value ?? "").split("_");
  if (!publishAt || !id || !isDailyId(id) || !Number.isFinite(Date.parse(publishAt))) return null;
  return { publishAt: new Date(publishAt).toISOString(), id };
}

function href(account: DailyAccount | null, before?: DailyPostSummary) {
  const query = new URLSearchParams();
  if (account) query.set("account", account);
  if (before) query.set("before", `${before.publishAt}_${before.id}`);
  const text = query.toString();
  return text ? `/daily?${text}` : "/daily";
}

export default async function DailyPage({ searchParams }: Props) {
  const params = await searchParams;
  const account = isDailyAccount(params.account) ? params.account : null;
  const cursor = cursorFrom(params.before);
  let posts: DailyPostSummary[] = [], more = false, failed = false;
  try {
    ({ posts, more } = await listPublishedDailyPosts(account, cursor));
  } catch (error) {
    console.error("daily_list_failed", error);
    failed = true;
  }
  const now = new Date();
  const today = taipeiDay(now);
  const todays = cursor ? [] : posts.filter((post) => taipeiDay(post.publishAt) === today);
  const days = groupByDay(posts.filter((post) => !todays.includes(post)), now);

  return <main className="dp-page">
    <header className="dp-head">
      <p className="dp-kicker">DAILY READINGS</p>
      <h1>每日貼文解析</h1>
      <p className="dp-lead">IG 上今天發的貼文，完整解析都在這裡，免費看。</p>
    </header>

    <nav className="dp-filter" aria-label="選擇帳號">
      <Link href={href(null)} aria-current={account === null ? "page" : undefined}>全部</Link>
      {ACCOUNT_ORDER.map((key) => <Link key={key} className={`dp-acc-${key}`} href={href(key)} aria-current={account === key ? "page" : undefined}>{DAILY_ACCOUNTS[key].label}</Link>)}
    </nav>

    {failed ? <p className="dp-empty">貼文暫時讀不到，請稍後再試。</p> : posts.length === 0 ? <p className="dp-empty">{cursor ? "沒有更早的貼文了。" : "今天的第一篇貼文發出後，就會出現在這裡。"}</p> : <>
      {todays.length ? <section className="dp-today" aria-labelledby="dp-today-title">
        <header className="dp-section-head"><h2 id="dp-today-title">今天</h2><span>{todays.length} 篇・解析全部免費</span></header>
        <div className="dp-today-track">{todays.map((post) => <DailyCard key={post.id} post={post} featured />)}</div>
      </section> : null}
      {days.map((day) => <section className="dp-day" key={day.ymd} aria-labelledby={`dp-day-${day.ymd}`}>
        <header className="dp-section-head"><h2 id={`dp-day-${day.ymd}`}>{day.label}</h2><span>{day.posts.length} 篇</span></header>
        <div className="dp-grid">{day.posts.map((post) => <DailyCard key={post.id} post={post} />)}</div>
      </section>)}
      {more ? <p className="dp-more"><Link href={href(account, posts[posts.length - 1])}>看更早的貼文</Link></p> : null}
    </>}

    <p className="dp-back"><Link href="/">回到首頁</Link></p>
  </main>;
}
