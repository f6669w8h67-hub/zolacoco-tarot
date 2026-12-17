"use client";

// The IG pictures (ChatGPT design): swipe, arrows, 「1 / 8」 and pips. A Reel shows its cover and a link to the video.
import { useEffect, useRef, useState } from "react";
import { Icon } from "../daily-ui";

export default function DailyGallery({ slides, title, video, igUrl }: { slides: string[]; title: string; video: boolean; igUrl: string }) {
  const track = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);
  const count = slides.length;
  const many = count > 1;

  useEffect(() => {
    const el = track.current;
    if (!el || !many || typeof ResizeObserver === "undefined") return;
    let width = el.clientWidth;
    const observer = new ResizeObserver(() => { if (width !== el.clientWidth) { width = el.clientWidth; el.scrollLeft = index * width; } });
    observer.observe(el);
    return () => observer.disconnect();
  }, [many, index]);

  function moveTo(n: number) {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: el.clientWidth * Math.max(0, Math.min(count - 1, n)), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <section className="dp-gallery" aria-roledescription="輪播" aria-label="IG 貼文圖片">
    <div className="dp-stage">
      <ol className="dp-track" ref={track} tabIndex={0} aria-label={many ? "貼文輪播，可左右滑動或按方向鍵" : "貼文圖片"}
        onScroll={() => { const el = track.current; if (el?.clientWidth) setIndex(Math.max(0, Math.min(count - 1, Math.round(el.scrollLeft / el.clientWidth)))); }}
        onKeyDown={(event) => {
          const keys: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: count - 1 };
          if (event.key in keys) { event.preventDefault(); moveTo(keys[event.key]); }
        }}>
        {slides.map((src, i) => <li key={src} aria-label={`第 ${i + 1} 張，共 ${count} 張`}>
          <div className="dp-repro">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} width={1080} height={video ? 1920 : 1350} alt={i === 0 ? title : `${title}，第 ${i + 1} 張`} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
            {video && i === 0 ? <a className="dp-play" href={igUrl} target="_blank" rel="noopener noreferrer"><Icon name="reel" />到 IG 看影片</a> : null}
          </div>
        </li>)}
      </ol>
      {many ? <>
        <span className="dp-fraction" aria-hidden="true">{index + 1} / {count}</span>
        <button type="button" className="dp-arrow dp-prev" aria-label="上一張" disabled={index === 0} onClick={() => moveTo(index - 1)}><Icon name="left" /></button>
        <button type="button" className="dp-arrow dp-next" aria-label="下一張" disabled={index === count - 1} onClick={() => moveTo(index + 1)}><Icon name="right" /></button>
      </> : null}
    </div>
    {many ? <div className="dp-pager" aria-label="選擇圖片">
      {slides.map((_, i) => <button type="button" key={i} className="dp-pip" aria-label={`看第 ${i + 1} 張`} aria-current={i === index} onClick={() => moveTo(i)} />)}
    </div> : null}
  </section>;
}
