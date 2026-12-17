import Link from "next/link";
import { DAILY_ACCOUNTS, DAILY_KINDS, type DailyPostSummary, timeLabel } from "@/lib/daily-post";

/** One post in the list: its IG cover, whose it is, when, and its title. */
export default function DailyCard({ post, featured = false }: { post: DailyPostSummary; featured?: boolean }) {
  const account = DAILY_ACCOUNTS[post.account];
  return <Link className={`dp-card dp-acc-${post.account}${featured ? " dp-card-featured" : ""}`} href={`/daily/${post.id}`} aria-label={`${account.label}・${DAILY_KINDS[post.kind]}：${post.title}`}>
    <span className="dp-card-art">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={post.cover} alt="" width={540} height={675} loading={featured ? "eager" : "lazy"} decoding="async" />
      <span className="dp-kind">{DAILY_KINDS[post.kind]}</span>
    </span>
    <span className="dp-card-body">
      <span className="dp-card-meta"><span className="dp-account">{account.short}</span><time dateTime={post.publishAt}>{timeLabel(post.publishAt)}</time></span>
      <span className="dp-card-title">{post.title}</span>
    </span>
  </Link>;
}
