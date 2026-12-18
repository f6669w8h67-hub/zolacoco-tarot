"use client";
import Link from "next/link";
import { useState } from "react";
import type { PostAccount, PublicPost } from "@/lib/public-ig-posts";
const filters = [
  ["all","全部貼文"],["main","心理測驗"],["relationship","感情專欄"],["teacher","塔羅教學"]
] as const;
const labels: Record<PostAccount,string> = {main:"心理測驗",relationship:"感情專欄",teacher:"塔羅教學"};
type Summary = Pick<PublicPost,"id"|"account"|"title"|"publishedAt"|"complete">;
export default function PublicPosts({posts,initialAccount}: {posts:Summary[]; initialAccount?:string}) {
  const [account,setAccount] = useState(filters.some(([key])=> key===initialAccount) ? initialAccount : "all");
  const [limit,setLimit] = useState(9);
  const visible=posts.filter(p=>account==="all"||p.account===account);
  return <section id="latest-posts" className="qz-posts" aria-labelledby="qz-post-title">
    <header><h2 id="qz-post-title">最新 IG 貼文</h2><p>直接點進妳剛剛在 IG 看到的那一篇。</p></header>
    <nav className="qz-filter" aria-label="貼文分類">{filters.map(([key,label])=><button key={key} aria-pressed={account===key} type="button" onClick={()=>{setAccount(key);setLimit(9)}}>{label}</button>)}</nav>
    <div className="qz-post-grid">{visible.slice(0,limit).map(post=><Link key={post.id} className="qz-post-card" href={`/quizzes/posts/${post.id}`}>
      <span className="qz-post-meta">{labels[post.account]} · {new Date(post.publishedAt).toLocaleDateString("zh-TW",{timeZone:"Asia/Taipei",month:"numeric",day:"numeric"})}</span>
      <h3>{post.title}</h3><span className="qz-post-read">{post.complete?"免費閱讀完整解析":"閱讀貼文"} →</span>
    </Link>)}</div>
    {!visible.length?<p className="qz-empty">目前沒有已公開貼文。</p>:null}
    {visible.length>limit?<button type="button" className="qz-more" onClick={()=>setLimit(n=>n+9)}>載入更多貼文</button>:null}
  </section>;
}
