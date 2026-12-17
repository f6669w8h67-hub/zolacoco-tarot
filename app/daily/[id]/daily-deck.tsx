"use client";

// The IG pictures side by side: swipe, arrows or dots.
import { useRef, useState } from "react";

export default function DailyDeck({ slides, title, video, igUrl }: { slides: string[]; title: string; video: boolean; igUrl: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const many = slides.length > 1;

  function go(next: number) {
    const el = track.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(slides.length - 1, next));
    el.scrollTo({ left: clamped * el.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return <section className="dp-deck" aria-roledescription="輪播" aria-label={many ? "貼文圖片，左右滑動翻閱" : "貼文圖片"}>
    <div className="dp-track" ref={track} tabIndex={many ? 0 : undefined}
      onScroll={() => { const el = track.current; if (el?.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth)); }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
      }}>
      {slides.map((src, i) => <figure className="dp-slide" key={src} aria-label={`第 ${i + 1} 張，共 ${slides.length} 張`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={i === 0 ? title : ""} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
        {video && i === 0 ? <a className="dp-play" href={igUrl} target="_blank" rel="noopener noreferrer">▶ 到 IG 看影片</a> : null}
      </figure>)}
    </div>
    {many ? <div className="dp-deck-ctl">
      <button type="button" className="dp-arrow" aria-label="上一張" disabled={index === 0} onClick={() => go(index - 1)}>‹</button>
      <div className="dp-dots">{slides.map((_, i) => <button type="button" key={i} aria-label={`第 ${i + 1} 張`} aria-current={i === index ? "true" : undefined} onClick={() => go(i)} />)}</div>
      <button type="button" className="dp-arrow" aria-label="下一張" disabled={index === slides.length - 1} onClick={() => go(index + 1)}>›</button>
    </div> : null}
  </section>;
}
