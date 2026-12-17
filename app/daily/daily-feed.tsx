"use client";

// 每日貼文列表 (ChatGPT design, 2026-12-17): account chips, search, 我的收藏, today's posts on top (a swipe strip
// on phones), then one group per earlier day. Every post here is already public; the page only filters.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DailyAccount } from "@/lib/daily-post";
import { ACCOUNT_CLASS, ACCOUNT_NAME, AccountMeta, Icon, dayName, handleOf, weekday } from "./daily-ui";
import { useSaved } from "./daily-saved";
import SaveButton from "./save-button";

export type FeedPost = {
  id: string; account: DailyAccount; kind: string; title: string; publishAt: string; ymd: string; time: string;
  cover: string; many: boolean; video: boolean; search: string;
};

const ACCOUNTS: DailyAccount[] = ["main", "tarotse", "teacher"];

function Card({ post, today }: { post: FeedPost; today: boolean }) {
  return <li className={`dp-card ${ACCOUNT_CLASS[post.account]}`}>
    <Link href={`/daily/${post.id}`}>
      <div className="dp-repro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={post.cover} width={1080} height={1350} alt={post.title} loading={today ? "eager" : "lazy"} decoding="async" />
        {post.video || post.many ? <span className="dp-format"><Icon name={post.video ? "reel" : "carousel"} /></span> : null}
      </div>
      <div className="dp-card-info">
        <AccountMeta account={post.account} time={post.time} datetime={post.publishAt} />
        <h3>{post.title}</h3>
        <div className="dp-tags"><span className="dp-kind">{post.kind}</span><span className="dp-read"><span>看解析</span><Icon name="arrow" /></span></div>
      </div>
    </Link>
    <SaveButton id={post.id} title={post.title} />
  </li>;
}

function Group({ ymd, posts, today }: { ymd: string; posts: FeedPost[]; today: string }) {
  const now = ymd === today;
  const swipe = now && posts.length > 1;
  const strip = useRef<HTMLUListElement>(null);
  const [ends, setEnds] = useState({ start: true, end: false });

  function measure() {
    const el = strip.current;
    if (!el) return;
    setEnds({ start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }
  useEffect(() => {
    if (!swipe) return;
    const frame = requestAnimationFrame(measure);
    addEventListener("resize", measure, { passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", measure); };
  }, [swipe]);

  function step(dir: number) {
    const el = strip.current;
    if (!el) return;
    const kids = [...el.children] as HTMLElement[];
    const points = kids.map((kid) => Math.min(el.scrollWidth - el.offsetWidth, kid.offsetLeft - kids[0].offsetLeft));
    const target = dir > 0 ? points.find((x) => x > el.scrollLeft + 2) : points.reverse().find((x) => x < el.scrollLeft - 2);
    if (target !== undefined) el.scrollTo({ left: target, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <section className={`dp-group${now ? " dp-today" : ""}`}>
    <div className="dp-dayline">
      <Icon name={now ? "sun" : "calendar"} />
      <h2>{now ? "今天" : dayName(ymd, today)}</h2>
      <time dateTime={ymd}>{now ? dayName(ymd, today) : ""}<span className="dp-weekday">{now ? "　" : ""}{weekday(ymd)}</span></time>
      <span className="dp-line" />
      {swipe ? <div className="dp-skipdays">
        <button type="button" className="dp-step" aria-label="上一篇今日貼文" disabled={ends.start} onClick={() => step(-1)}><Icon name="left" /></button>
        <button type="button" className="dp-step" aria-label="下一篇今日貼文" disabled={ends.end} onClick={() => step(1)}><Icon name="right" /></button>
      </div> : null}
      <span className="dp-count">{posts.length} 篇</span>
    </div>
    <ul className={`dp-cards${swipe ? " dp-slider" : ""}`} ref={strip} onScroll={swipe ? measure : undefined}>
      {posts.map((post) => <Card key={post.id} post={post} today={now} />)}
    </ul>
  </section>;
}

export default function DailyFeed({ posts, today, olderHref }: { posts: FeedPost[]; today: string; olderHref: string | null }) {
  const [filter, setFilter] = useState<DailyAccount | "all">("all");
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const saved = useSaved();
  const input = useRef<HTMLInputElement>(null);

  const selected = useMemo(() => posts.filter((post) => {
    if (savedOnly && !saved.has(post.id)) return false;
    if (filter !== "all" && post.account !== filter) return false;
    return !query || post.search.toLowerCase().includes(query.toLowerCase());
  }), [posts, savedOnly, saved, filter, query]);

  const groups = useMemo(() => {
    const map = new Map<string, FeedPost[]>();
    for (const post of selected) map.set(post.ymd, [...(map.get(post.ymd) ?? []), post]);
    return [...map];
  }, [selected]);

  function reset() {
    setSavedOnly(false); setFilter("all"); setSearching(false); setQuery("");
  }
  const emptySaved = savedOnly && !saved.size;

  return <>
    <div className="dp-tabs" role="group" aria-label="依帳號篩選">
      <button type="button" className="dp-chip" aria-pressed={filter === "all"} onClick={() => setFilter("all")}><Icon name="spark" />全部</button>
      {ACCOUNTS.map((key) => <button type="button" key={key} className={`dp-chip ${ACCOUNT_CLASS[key]}`} title={handleOf(key)} aria-pressed={filter === key} onClick={() => setFilter(key)}>
        <span className="dp-dot" aria-hidden="true" />{ACCOUNT_NAME[key].name}{ACCOUNT_NAME[key].alias ? <i lang="en">{ACCOUNT_NAME[key].alias}</i> : null}
      </button>)}
    </div>
    <div className="dp-toolrow">
      <button type="button" className="dp-utility" aria-expanded={searching} aria-controls="dp-searchbar" onClick={() => {
        if (searching) { setSearching(false); setQuery(""); } else { setSearching(true); requestAnimationFrame(() => input.current?.focus({ preventScroll: true })); }
      }}><Icon name="search" /><span>搜尋貼文</span></button>
      <button type="button" className="dp-utility" aria-pressed={savedOnly} onClick={() => setSavedOnly((on) => !on)}><Icon name="bookmark" /><span>我的收藏</span></button>
    </div>
    <div className="dp-wrap">
      <div className="dp-search" role="search" id="dp-searchbar" hidden={!searching}>
        <input ref={input} type="search" placeholder="搜尋標題、類型或解析…" aria-label="搜尋貼文" autoComplete="off" value={query} onChange={(event) => setQuery(event.target.value.trim())} />
        <button type="button" aria-label="關閉並清除搜尋" onClick={() => { setSearching(false); setQuery(""); }}><Icon name="close" /></button>
      </div>
      <div className="dp-filter-context" hidden={!(savedOnly || query)}>
        {savedOnly ? "我的收藏" : "搜尋結果"} · {selected.length} 篇 <button type="button" className="dp-reset" onClick={reset}>清除篩選</button>
      </div>
      <div className="dp-sr" role="status">找到 {selected.length} 篇貼文</div>
      <div className="dp-feed">
        {posts.length === 0 ? <div className="dp-empty"><Icon name="sun" /><h2>今天的貼文還在路上</h2><p>IG 一發出，這裡就會出現，解析免費看。</p></div>
          : selected.length ? groups.map(([ymd, items]) => <Group key={ymd} ymd={ymd} posts={items} today={today} />)
          : <div className="dp-empty"><Icon name={emptySaved ? "bookmark" : "search"} />
            <h2>{emptySaved ? "還沒有收藏的貼文" : "沒有符合的貼文"}</h2>
            <p>{emptySaved ? "點一下貼文旁的書籤，就能在這台裝置上找回它。" : "試試其他帳號或換個關鍵字。"}</p>
            <button type="button" onClick={reset}>查看全部貼文</button></div>}
      </div>
      {olderHref && !savedOnly && !query ? <p className="dp-more"><Link href={olderHref}>看更早的貼文<Icon name="arrow" /></Link></p> : null}
    </div>
  </>;
}
