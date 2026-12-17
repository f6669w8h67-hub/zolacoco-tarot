import { DAILY_KINDS, type DailyPost, isDailyId, taipeiDay, timeLabel } from "@/lib/daily-post";
import { type DailyCursor, listPublishedDailyPostsFull } from "@/lib/daily-post-store";
import DailyFeed, { type FeedPost } from "./daily-feed";
import { Flank } from "./daily-ui";

// 每日貼文解析 (Zola 2026-12-17): the three IG accounts' posts, newest day first, today's on top. Only posts whose
// IG time has come are read (on the server); every reading is free, no account. Design: ChatGPT, 2026-12-17.
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ before?: string }> };

function cursorFrom(value: string | undefined): DailyCursor | null {
  const [publishAt, id] = (value ?? "").split("_");
  if (!publishAt || !id || !isDailyId(id) || !Number.isFinite(Date.parse(publishAt))) return null;
  return { publishAt: new Date(publishAt).toISOString(), id };
}

function feedPost(post: DailyPost): FeedPost {
  const { data } = post;
  return {
    id: post.id, account: post.account, kind: DAILY_KINDS[post.kind], title: post.title, publishAt: post.publishAt,
    ymd: taipeiDay(post.publishAt), time: timeLabel(post.publishAt), cover: data.slides[0] ?? "", many: data.slides.length > 1, video: data.video,
    // search covers what a reader remembers: the title, the kind, the IG text and the readings' headings
    search: [post.title, DAILY_KINDS[post.kind], data.caption, ...data.sections.map((s) => `${s.label} ${s.title}`), data.gift?.title ?? ""].join(" "),
  };
}

export default async function DailyPage({ searchParams }: Props) {
  const cursor = cursorFrom((await searchParams).before);
  let posts: DailyPost[] = [], more = false, failed = false;
  try {
    ({ posts, more } = await listPublishedDailyPostsFull(cursor));
  } catch (error) {
    console.error("daily_list_failed", error);
    failed = true;
  }
  const last = posts[posts.length - 1];
  const olderHref = more && last ? `/daily?before=${encodeURIComponent(`${last.publishAt}_${last.id}`)}` : null;

  return <main className="dp-site">
    <div className="dp-hero">
      <div className="dp-eyebrow" lang="en"><Flank />Daily Readings<Flank /></div>
      <h1>每日貼文解析</h1>
      <p>完整解析免費看，免註冊、免加 LINE</p>
    </div>
    {failed ? <div className="dp-wrap"><div className="dp-empty"><h2>貼文暫時讀不到</h2><p>請稍後再重新整理一次。</p></div></div>
      : <DailyFeed posts={posts.map(feedPost)} today={taipeiDay(new Date())} olderHref={olderHref} />}
  </main>;
}
