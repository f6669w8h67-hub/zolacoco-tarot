import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DAILY_KINDS, captionLead, isDailyId, paragraphs, taipeiDay, timeLabel } from "@/lib/daily-post";
import { getPublishedDailyPost, neighbours } from "@/lib/daily-post-store";
import { ZOLA_LINE_URL } from "@/lib/quiz";
import { ACCOUNT_CLASS, AccountMeta, Icon, dayName, pad2 } from "../daily-ui";
import SaveButton from "../save-button";
import DailyGallery from "./daily-gallery";

// One post (ChatGPT design, 2026-12-17): its IG pictures, the IG text, and the whole reading, open to everyone.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!isDailyId(id)) return null;
  try {
    return await getPublishedDailyPost(id);
  } catch (error) {
    console.error("daily_read_failed", error);
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await load((await params).id);
  if (!post) return { title: "每日貼文解析｜Zolacoco Tarot" };
  return {
    title: `${post.title}｜每日貼文解析｜Zolacoco Tarot`,
    description: captionLead(post.data.caption) || post.title,
    openGraph: { title: post.title, images: post.data.slides[0] ? [post.data.slides[0]] : [] },
  };
}

function Heading({ icon, title, en }: { icon: "spark" | "gift"; title: string; en: string }) {
  return <h2 className="dp-titleline"><Icon name={icon} />{title} <em lang="en">{en}</em></h2>;
}

export default async function DailyPostPage({ params }: Props) {
  const post = await load((await params).id);
  if (!post) notFound();
  const near = await neighbours(post).catch(() => ({ older: null, newer: null }));
  const { data } = post;
  const ymd = taipeiDay(post.publishAt);
  const today = taipeiDay(new Date());
  const back = <Link href="/daily" className="dp-back"><Icon name="back" />回到每日貼文</Link>;

  return <main className="dp-site">
    <div className="dp-wrap dp-reading">
      {back}
      <article className={`dp-article ${ACCOUNT_CLASS[post.account]}`}>
        <DailyGallery slides={data.slides} title={post.title} video={data.video} igUrl={data.igUrl} />
        <div className="dp-content">
          <div className="dp-byline">
            <AccountMeta account={post.account} time={timeLabel(post.publishAt)} datetime={post.publishAt} day={ymd === today ? "今天" : dayName(ymd, today)} kind={DAILY_KINDS[post.kind]} />
            <SaveButton id={post.id} title={post.title} />
          </div>
          <h1 className="dp-post-title">{post.title}</h1>

          {data.caption ? <details className="dp-caption">
            <summary><Icon name="instagram" />IG 文案 <span className="dp-angle"><Icon name="down" /></span></summary>
            <p>{data.caption}</p>
          </details> : null}

          {data.sections.length ? <>
            <Heading icon="spark" title="完整解析" en="Full Reading" />
            {data.sections.map((section, i) => <section className="dp-answer" key={i} id={section.label ? `part-${section.label}` : undefined}>
              <h3><span className="dp-code">{section.label || pad2(i + 1)}</span><span>{section.title || (section.label ? `選 ${section.label} 的妳` : `第 ${i + 1} 段`)}</span></h3>
              {paragraphs(section.text).map((p, j) => <p key={j}>{p}</p>)}
            </section>)}
          </> : null}

          {data.gift ? <section className="dp-gift">
            <Heading icon="gift" title="隨文贈品" en="A Little Gift" />
            <div className={`dp-gift-layout${data.gift.image ? "" : " dp-gift-plain"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {data.gift.image ? <figure><img src={data.gift.image} alt={data.gift.title} loading="lazy" decoding="async" /></figure> : null}
              <div className="dp-gift-text"><h3>{data.gift.title}</h3>{paragraphs(data.gift.text).map((p, i) => <p key={i}>{p}</p>)}</div>
            </div>
          </section> : null}

          <div className="dp-end">
            {data.hook ? <p className="dp-hook">{data.hook}</p> : null}
            <a href={ZOLA_LINE_URL} target="_blank" rel="noopener noreferrer" className="dp-ig-cta"><Icon name="chat" />想聊聊妳的狀況？加官方 LINE</a>
            <a href={data.igUrl} target="_blank" rel="noopener noreferrer" className="dp-action"><Icon name="instagram" />在 Instagram 看原文</a>
            {back}
          </div>

          {near.newer || near.older ? <nav className="dp-older" aria-label="其他貼文">
            {near.newer ? <Link href={`/daily/${near.newer.id}`} rel="prev"><small>較新的一篇</small>{near.newer.title}</Link> : <span />}
            {near.older ? <Link href={`/daily/${near.older.id}`} rel="next"><small>較早的一篇</small>{near.older.title}</Link> : <span />}
          </nav> : null}
        </div>
      </article>
    </div>
  </main>;
}
