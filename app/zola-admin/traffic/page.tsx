import Link from "next/link";
import { requireAdmin } from "@/lib/membership";
import { AREAS, EVENTS, SOURCES, publicTrafficReport } from "@/lib/public-traffic";
import "../../styles/pearl-page.css";
import "../zola-admin-pearl.css";
import "./traffic.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "官網流量｜Zolacoco", robots: { index: false, follow: false } };
type Rows = Awaited<ReturnType<typeof publicTrafficReport>>;

function Numbers({ rows, title, group }: { rows: Rows; title: string; group: "area" | "source" }) {
  const labels = group === "area" ? AREAS : SOURCES;
  function cells(matches: Rows) {
    return Object.keys(EVENTS).map(event => <td key={event}>
      {matches.reduce((total, row) => total + (row.event === event ? row.n : 0), 0).toLocaleString("zh-TW")}
    </td>);
  }
  return <table>
    <caption>{title}</caption>
    <thead><tr><th scope="col">{group === "area" ? "頁面" : "來源"}</th>
      {Object.entries(EVENTS).map(([id, label]) => <th key={id} scope="col">{label}</th>)}
    </tr></thead>
    <tbody>{Object.entries(labels).map(([id, label]) => <tr key={id}>
      <th scope="row">{label}</th>{cells(rows.filter(row => row[group] === id))}
    </tr>)}</tbody>
    <tfoot><tr><th scope="row">合計</th>{cells(rows)}</tr></tfoot>
  </table>;
}

export default async function TrafficPage() {
  const allowed = await requireAdmin().then(() => true, () => false);
  if (!allowed) return <main className="zola-admin-page pearl-page">
    <header><div><h1>官網流量</h1><p>請使用管理員帳號登入後再查看。</p></div>
      <nav className="zola-admin-links"><Link href="/account">會員中心</Link></nav>
    </header>
  </main>;

  const rows = await publicTrafficReport().catch(() => null);
  return <main className="zola-admin-page pearl-page">
    <header>
      <div><p className="eyebrow">Zolacoco Tarot</p><h1>官網流量</h1><p>含今天在內的近 28 天，依台灣時間統計。</p></div>
      <nav className="zola-admin-links"><Link href="/zola-admin">返回會員後台</Link></nav>
    </header>
    <section className="zola-traffic" aria-label="公開頁面成效">
      {!rows ? <p role="alert">暫時讀不到統計資料，請稍後重新整理。</p> : <>
        {rows.length === 0 && <p role="status">這段期間還沒收到公開頁面的紀錄。</p>}
        <Numbers rows={rows} title="訪客從哪裡來？" group="source" />
        <Numbers rows={rows} title="哪些頁面有人使用？" group="area" />
        <Numbers rows={rows.filter(row => row.source === "google")} title="來自 Google 的流量" group="area" />
        <p>這裡計算操作次數。同一人重複瀏覽或點擊會分別計入，點 LINE 只代表按下連結，無法確認對方是否已傳訊或預約。</p>
        <p>Google 來源依瀏覽器提供的資訊判斷，可能包含廣告。無法辨識的來源併入「其他或不明」。搜尋字詞和曝光次數請到 Search Console 查看。</p>
      </>}
    </section>
  </main>;
}
