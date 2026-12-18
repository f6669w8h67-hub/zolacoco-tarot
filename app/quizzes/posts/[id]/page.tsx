import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POST_ACCOUNTS, publishedPost, publishedPosts } from "@/lib/public-ig-posts";
export const dynamic = "force-dynamic";
type Props = {params:Promise<{id:string}>};
export async function generateMetadata({params}: Props): Promise<Metadata> {
  const post=publishedPost((await params).id);
  return {title:post?`${post.title}｜Zolacoco Tarot`:"每日貼文｜Zolacoco Tarot"};
}
export default async function PostPage({params}:Props) {
  const post=publishedPost((await params).id);
  if (!post) notFound();
  const account=POST_ACCOUNTS[post.account];
  const related=publishedPosts().filter(p=>p.id!==post.id&&p.account===post.account).slice(0,3);
  const url=new URL(post.url);
  const media=url.pathname.includes("/reel/")?"reel":"p";
  const embed=`https://www.instagram.com/${media}/${post.id}/embed/`;
  return <main className="quiz-page qz-public-article">
    <article>
      <Link className="qz-back-link" href={`/quizzes?account=${post.account}#latest-posts`}>← 回到{account.label}</Link>
      <header className="qz-head"><p className="qz-kicker">{account.handle}</p><h1>{post.title}</h1>
        <p className="qz-lead">{new Date(post.publishedAt).toLocaleDateString("zh-TW",{timeZone:"Asia/Taipei"})} · 免費閱讀</p></header>
      <div className="qz-post-media"><iframe title={post.title} src={embed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
        <a href={post.url} target="_blank" rel="noopener noreferrer">在 Instagram 查看原始圖片／影片 ↗</a></div>
      {post.reading.length ? <section className="qz-full-reading"><h2>完整解析</h2>{post.reading.map((part,i)=><p key={i}>{part}</p>)}</section> :
        <section className="qz-full-reading"><h2>貼文內容</h2><p>{post.caption}</p><p className="qz-post-meta">延伸解析尚待同步原稿。</p></section>}
      {post.reading.length ? <details className="qz-original"><summary>IG 原貼文文案</summary><p>{post.caption}</p></details> : null}
      <aside className="qz-post-cta"><h2>想更深入了解自己的狀況嗎？</h2><p>大眾解析可以提供方向。如果妳想針對自己的經歷與問題深入聊聊，可以看看個人解讀方案，或先透過 LINE 諮詢。</p><div><a href="/services">查看個人解讀與方案</a><a href="https://lin.ee/tchILJk" target="_blank" rel="noopener noreferrer">加入官方 LINE 諮詢</a></div></aside>
      {related.length>0?<section className="qz-post-related"><h2>延伸閱讀</h2>{related.map(p=><Link key={p.id} href={`/quizzes/posts/${p.id}`}>{p.title} →</Link>)}</section>:null}
    </article>
  </main>;
}
