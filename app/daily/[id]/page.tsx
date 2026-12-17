import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DAILY_ACCOUNTS, DAILY_KINDS, captionLead, dayLabel, isDailyId, paragraphs, taipeiDay, timeLabel } from "@/lib/daily-post";
import { getPublishedDailyPost, neighbours } from "@/lib/daily-post-store";
import { ZOLA_LINE_URL } from "@/lib/quiz";
import DailyDeck from "./daily-deck";

// One post: its IG pictures, its text, and the whole reading, open to everyone (Zola 2026-12-17).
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

export default async function DailyPostPage({ params }: Props) {
  const post = await load((await params).id);
  if (!post) notFound();
  const near = await neighbours(post).catch(() => ({ older: null, newer: null }));
  const account = DAILY_ACCOUNTS[post.account];
  const { data } = post;
  const lettered = data.sections.length > 1;

  return <main className={`dp-page dp-one dp-acc-${post.account}`}>
    <nav className="dp-crumbs"><Link href="/daily">← 每日貼文</Link><span className="dp-account">{account.label}</span></nav>

    <header className="dp-one-head">
      <p className="dp-one-meta"><span className="dp-kind-chip">{DAILY_KINDS[post.kind]}</span><time dateTime={post.publishAt}>{dayLabel(taipeiDay(post.publishAt))} {timeLabel(post.publishAt)}</time></p>
      <h1>{post.title}</h1>
    </header>

    <DailyDeck slides={data.slides} title={post.title} video={data.video} igUrl={data.igUrl} />

    {data.caption ? <details className="dp-caption">
      <summary>IG 貼文內容</summary>
      <div className="dp-caption-body">{paragraphs(data.caption).map((p, i) => <p key={i}>{p}</p>)}</div>
      <a href={data.igUrl} target="_blank" rel="noopener noreferrer">在 Instagram 看原文 ↗</a>
    </details> : null}

    {data.sections.length ? <section className="dp-reading" aria-labelledby="dp-reading-title">
      <header className="dp-reading-head"><p className="dp-kicker">FULL READING</p><h2 id="dp-reading-title">完整解析</h2><p>{lettered ? "每一個都展開了，選好的那個直接往下讀。" : "不用留言、不用加 LINE，直接看。"}</p></header>
      {data.sections.map((section, i) => <article className="dp-part" key={i} id={section.label ? `part-${section.label}` : undefined}>
        {section.label || section.title ? <header className="dp-part-head">
          {section.label ? <span className="dp-part-label" aria-hidden="true">{section.label}</span> : null}
          <h3>{section.title || `${section.label} 的解析`}</h3>
        </header> : null}
        <div className="dp-part-body">{paragraphs(section.text).map((p, j) => <p key={j}>{p}</p>)}</div>
      </article>)}
    </section> : null}

    {data.gift ? <section className="dp-gift" aria-labelledby="dp-gift-title">
      <p className="dp-kicker">GIFT</p>
      <h2 id="dp-gift-title">{data.gift.title}</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {data.gift.image ? <img src={data.gift.image} alt={data.gift.title} loading="lazy" decoding="async" /> : null}
      {data.gift.text ? <div className="dp-gift-body">{paragraphs(data.gift.text).map((p, i) => <p key={i}>{p}</p>)}</div> : null}
    </section> : null}

    <aside className="dp-cta" aria-labelledby="dp-cta-title">
      <h2 id="dp-cta-title">想聊聊妳的狀況？</h2>
      {data.hook ? <p>{data.hook}</p> : <p>看完還有想問的，歡迎到官方 LINE 告訴 Zola 妳的困擾。</p>}
      <a className="dp-cta-btn" href={ZOLA_LINE_URL} target="_blank" rel="noopener noreferrer">加官方 LINE 聊聊</a>
    </aside>

    <nav className="dp-pager" aria-label="其他貼文">
      {near.newer ? <Link href={`/daily/${near.newer.id}`} rel="prev"><small>較新</small>{near.newer.title}</Link> : <span />}
      {near.older ? <Link href={`/daily/${near.older.id}`} rel="next"><small>較早</small>{near.older.title}</Link> : <span />}
    </nav>
    <p className="dp-back"><Link href="/daily">回到每日貼文</Link></p>
  </main>;
}
