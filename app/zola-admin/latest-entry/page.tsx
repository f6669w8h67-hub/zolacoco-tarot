"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DEFAULT_LATEST_ENTRY, parseLatestEntry } from "@/lib/latest-entry";
import "../../styles/pearl-page.css";
import "../zola-admin-pearl.css";

const api = "/api/quizzes/latest-entry";
export default function LatestEntryAdmin() {
  const [href, setHref] = useState("");
  const [live, setLive] = useState("");
  const [saved, setSaved] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("讀取設定中…");
  useEffect(() => {
    let current = true;
    fetch(api + "?view=admin", { cache: "no-store" })
      .then(async res => {
        if (!res.ok) throw new Error("無法讀取設定，請確認已登入管理員帳號。");
        return res.json();
      })
      .then(data => { if (current) { setHref(data.configured); setSaved(data.configured); setLive(data.href); setReady(true); setNotice(""); } })
      .catch(error => { if (current) setNotice(error.message || "設定讀取失敗。"); });
    return () => { current = false; };
  }, []);

  const valid = parseLatestEntry(href);
  async function save(event: import("react").FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || busy || !valid) return;
    setBusy(true); setNotice("");
    try {
      const res = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ href: valid }) });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.error === "string" ? data.error : "儲存失敗。");
      setHref(data.configured); setSaved(data.configured); setLive(data.href);
      setNotice("已更新首頁最新入口。訪客重新開啟首頁即可看到最新連結。");
    } catch (error) { setNotice(error instanceof Error ? error.message : "儲存失敗，請再試一次。"); }
    finally { setBusy(false); }
  }

  return <main className="zola-admin-page pearl-page">
    <header><div><h1>首頁最新入口</h1><p>每次發新的大眾占卜時，只需把官網文章網址貼上並儲存。</p></div>
      <nav className="zola-admin-links"><Link href="/zola-admin">返回管理後台</Link><a href="/" target="_blank" rel="noreferrer">查看官網首頁</a></nav></header>
    <section style={{border:"1px solid #dbc8d4",borderRadius:20,padding:"clamp(16px,4vw,32px)",background:"#fffdfd",maxWidth:760}}>
      <form onSubmit={save} style={{display:"grid",gap:16}}>
        <label htmlFor="latest-entry-url" style={{fontWeight:600}}>最新文章網址</label>
        <input id="latest-entry-url" type="text" value={href} onChange={e=>setHref(e.target.value)} disabled={!ready||busy} required maxLength={500} placeholder="https://zolacoco.com/tarot-test/feelings" style={{minHeight:48,padding:"10px 12px",width:"100%",border:"1px solid #bdb2c4",borderRadius:10,fontSize:"1rem"}}/>
        <p style={{margin:0}}>請先確認文章公開、讀者不需要登入。心理測驗若超過免登入期限，首頁會自動回到預設免費解析。</p>
        {ready && live ? <p style={{margin:0}}>目前生效：<a href={live} target="_blank" rel="noreferrer" style={{textDecoration:"underline"}}>{live}</a>{live !== saved ? "（原設定已不再免費）" : ""}</p> : null}
        <div style={{display:"flex",gap:10,flexWrap:"wrap",alignItems:"center"}}>
          <button type="submit" disabled={!ready||busy||!valid||valid===saved} style={{border:0,borderRadius:24,background:"#8f4c69",color:"#fff",padding:"12px 22px",fontSize:"1rem",opacity:!ready||busy||!valid||valid===saved?0.6:1}}>{busy?"儲存中…":"儲存最新連結"}</button>
          <button type="button" disabled={!ready||busy} onClick={()=>setHref(DEFAULT_LATEST_ENTRY)} style={{border:"1px solid #bdb2c4",borderRadius:24,background:"white",padding:"12px 18px",fontSize:"1rem"}}>恢復預設連結</button>
          {ready && valid ? <a href={valid} target="_blank" rel="noreferrer" style={{textDecoration:"underline"}}>預覽文章</a> : null}
        </div>
      </form><p role="status" aria-live="polite">{notice}</p>
    </section>
  </main>;
}
