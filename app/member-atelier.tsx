"use client";

import { type FormEvent, useEffect, useState } from "react";
import { SUBJECTS, type Draft, type MyShares, type Removal, changeShares, fetchShares, prepareSubmission } from "@/lib/atelier-client";
import { loadMemberProfile } from "@/lib/member-client";
import { USAGE_FEATURES, type UsageFeature, usageLabel } from "@/lib/member-usage";
import { useIdentityKey } from "./auth-identity";
import "./styles/member-atelier.css";

type Owner = { memberId: string; isAdmin: boolean };
type Source = { feature: UsageFeature; question?: string; result?: string; thought?: string };
type ComposeProps = Owner & { source?: Source; cancel: () => void; success: (message: string) => void };

function message(error: unknown) {
  return error instanceof Error ? error.message : "暫時無法讀取，請稍後再試。";
}

function Compose({ memberId, isAdmin, source, cancel, success }: ComposeProps) {
  // The tarot-specific button opens a local preview of just this draw.
  // Never import notes, prior readings or prior consent.
  const cards = source?.feature === "tarot" ? source.result?.slice(0, 500) : undefined;
  const [draft, setDraft] = useState<Draft>(() => ({
    feature: source?.feature ?? "tarot", q: source?.question?.trim().slice(0, 1000) ?? "",
    draw: cards ?? "", topic: "", reflection: "", share: false, statistics: false,
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const op = prepareSubmission(draft);
  const anonymous = draft.statistics && !draft.share;
  function edit(patch: Partial<Draft>) {
    setDraft((old) => ({ ...old, ...patch }));
    setError("");
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!op || busy) return;
    setBusy(true);
    try {
      await changeShares(memberId, op);
      success(anonymous ? "已匿名計入主題，沒有分享其他內容。" : isAdmin ? "已送到管理員測試區。" : "已分享給 Zola，可在會員中心查看回覆或撤回。");
    } catch (err) {
      setError(message(err));
      setBusy(false);
    }
  }
  return <form className="za-compose" onSubmit={submit} autoComplete="off" aria-label="主動分享提問">
    <fieldset disabled={busy}>
      <div className="za-pair">
        {source ? <div className="za-source">使用工具<b>{usageLabel(source.feature)}</b></div> :
          <label>使用工具<select value={draft.feature} onChange={(event) => edit({ feature: event.target.value as UsageFeature })}>
            {USAGE_FEATURES.map((feature) => <option key={feature.id} value={feature.id}>{feature.label}</option>)}
          </select></label>}
        <label>{cards ? "提問分類" : "主題"}{draft.statistics ? "（必選）" : "（選填）"}
          <select value={draft.topic} onChange={(event) => edit({ topic: event.target.value })}>
            <option value="">請選擇</option>{SUBJECTS.map((subject) => <option key={subject}>{subject}</option>)}
          </select>
        </label>
      </div>
      <label>我的提問{cards && !anonymous ? "（分享給 Zola 時必填）" : ""}<textarea rows={2} maxLength={1000} value={draft.q} onChange={(event) => edit({ q: event.target.value })}
        placeholder="想跟 Zola 討論什麼？只留下妳想分享的部分。" /></label>
      <div>
        <label>{cards ? "這次的牌面（可修改或移除）" : "抽到的牌或結果（選填）"}
          <textarea rows={cards ? cards.split("\n").length : 2} maxLength={500} value={draft.draw} onChange={(event) => edit({ draw: event.target.value })} />
        </label>
        {cards ? <button className="za-link" type="button" onClick={() => edit({ draw: draft.draw.trim() ? "" : cards })}>
          {draft.draw.trim() ? "不分享牌面" : "帶回這次牌面"}
        </button> : source?.result && !draft.draw && <button className="za-link" type="button" onClick={() => edit({ draw: source.result!.slice(0, 500) })}>＋ 帶入這次結果</button>}
      </div>
      <div>
        <label>想跟 Zola 說的話（選填）<textarea rows={2} maxLength={1500} value={draft.reflection} onChange={(event) => edit({ reflection: event.target.value })} /></label>
        {source?.thought?.trim() && !draft.reflection && <button className="za-link" type="button" onClick={() => edit({ reflection: source.thought!.slice(0, 1500) })}>＋ 帶入這次寫下的感受</button>}
      </div>
      <label className="za-check"><input type="checkbox" checked={draft.share} onChange={(event) => edit({ share: event.target.checked })} />
        {cards ? `我同意讓 Zola 在會員檔案中看到這次的提問${draft.draw.trim() ? "、牌面" : ""}和上方填寫的內容。` :
          "我願意讓 Zola 在我的會員檔案中看到這次的工具、提問和上方填寫的內容。"}</label>
      {!isAdmin && <label className="za-check"><input type="checkbox" checked={draft.statistics} onChange={(event) => edit({ statistics: event.target.checked })} />
        我另同意將主題計入匿名統計。</label>}
      <div className="za-muted">{cards && draft.share && !draft.q.trim() ? "請先寫下想讓 Zola 看到的問題。" :
        isAdmin ? "管理員的分享只會進入測試區。" :
        anonymous ? "驗證會籍後只計入主題，不傳送提問、結果和感受。匿名計數無法個別撤回。" :
        draft.share ? "送出後可在會員中心撤回分享，或單獨取消這一題的主題統計。" :
        "請勾選妳同意的項目。未分享也可以照常使用工具。"}</div>
      {error && <div role="alert">{error}</div>}
      <div className="za-buttons">
        <button className="za-main" type="submit" disabled={!op || busy}>{busy ? "送出中…" : anonymous ? "只送出匿名主題" : "確認分享給 Zola"}</button>
        <button type="button" onClick={cancel}>取消</button>
      </div>
    </fieldset>
  </form>;
}

// Result pages keep private, per-device saves and the existing LINE handoff.
// Opening this panel does not read prior shares, log usage or transmit input.
export function ShareResult(props: Source) {
  const identity = useIdentityKey();
  if (!identity || identity === "unknown" || identity === "signed-out") return null;
  return <ResultPanel key={identity} {...props} />;
}

function ResultPanel(source: Source) {
  const tarot = source.feature === "tarot" && !!source.result;
  const [owner, setOwner] = useState<Owner | null>(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  async function open() {
    setLoading(true);
    setStatus("");
    const profile = await loadMemberProfile();
    setLoading(false);
    if (!profile.ok || !profile.member.id) return setStatus("請在會員中心確認登入狀態。");
    const isAdmin = profile.member.role === "admin";
    if (!isAdmin && profile.member.effective_status !== "active") return setStatus("會籍有效期間可以主動分享。");
    setOwner({ memberId: String(profile.member.id), isAdmin });
  }
  return <div className="za-panel za-result">
    {owner ? <Compose {...owner} source={source} cancel={() => setOwner(null)} success={(text) => {
      setOwner(null); setDone(true); setStatus(text);
    }} /> : <>
      {!done && <div className="za-buttons">
        <button type="button" className={tarot ? "za-main" : undefined} disabled={loading} onClick={() => void open()}>
          {loading ? "確認會籍中…" : tarot ? "分享這次的牌面與提問給 Zola" : "選擇要分享給 Zola 的內容"}
        </button>
        <div className="za-muted">{tarot ? "先預覽，勾選並確認後才送出。妳可以只分享提問。" : "只分享妳勾選確認的這一題。"}</div>
      </div>}
      {status && <div role="status">{status} <a href="/account#my-shares">前往會員中心 →</a></div>}
    </>}
  </div>;
}

const clock = new Intl.DateTimeFormat("zh-TW", { timeZone: "Asia/Taipei", year: "numeric", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

function date(at: string) {
  return Number.isFinite(Date.parse(at)) ? clock.format(new Date(at)) : "";
}

export function MemberSharingCenter({ memberId }: { memberId: string }) {
  const [data, setData] = useState<MyShares | null>(null);
  const [composing, setComposing] = useState(false);
  const [confirm, setConfirm] = useState<Removal | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    void fetchShares(memberId).then((next) => {
      if (current) setData(next);
    }).catch((err) => {
      if (current) { setData(null); setError(message(err)); }
    }).finally(() => {
      if (current) setLoading(false);
    });
    if (revision === 0 && location.hash === "#my-shares") document.getElementById("my-shares")?.scrollIntoView();
    return () => { current = false; };
  }, [memberId, revision]);

  function refresh() {
    setLoading(true);
    setError("");
    setRevision((v) => v + 1);
  }

  function updated(text: string) {
    setComposing(false);
    setConfirm(null);
    setNotice(text);
    refresh();
  }

  async function remove(operation: Removal) {
    if (loading) return;
    setLoading(true);
    setNotice("");
    setError("");
    try {
      await changeShares(memberId, operation);
      updated(operation.action === "favorite" ? "已移除這筆同步收藏。" : operation.action === "withdraw" ? "已撤回這一則分享與回覆。" : "已取消這一題的主題統計。");
    } catch (err) {
      setError(message(err));
      setLoading(false);
    }
  }

  function confirmation() {
    if (!confirm) return null;
    return <div className="za-warning">
      {confirm.action === "favorite" ? "移除會員中心的收藏？這台裝置上的收藏會保留。" :
        confirm.action === "withdraw" ? "這則分享、回覆和關聯的主題統計都會移除，無法還原。工具使用次數會保留，已讀過的內容無法收回。" :
        "這一題會從統計移除，Zola 仍然能看到妳分享的內容。"}
      <div className="za-buttons">
        <button className="za-main" type="button" disabled={loading} onClick={() => void remove(confirm)}>確認{confirm.action === "favorite" ? "移除" : confirm.action === "withdraw" ? "撤回" : "取消統計"}</button>
        <button type="button" disabled={loading} onClick={() => setConfirm(null)}>先不要</button>
      </div>
    </div>;
  }

  return <section className="za-panel za-center" id="my-shares" aria-labelledby="za-title">
    <div className="za-buttons">
      <div className="za-heading"><small>PRIVATE LETTERS</small><h2 id="za-title">我分享給 Zola 的提問</h2></div>
      {data?.active && !composing && <button className="za-main" type="button" disabled={loading} onClick={() => {
        setComposing(true); setConfirm(null); setNotice("");
      }}>分享新提問</button>}
      {!composing && <button type="button" disabled={loading} onClick={() => { setConfirm(null); setNotice(""); refresh(); }}>{loading ? "讀取中…" : "更新清單"}</button>}
    </div>
    <div className="za-muted">只有主動送出的提問才會出現在這裡。裝置上的私人紀錄不會自動上傳。陪跑筆記的同步與回覆仍在「七日陪跑筆記」管理。</div>
    {notice && <div role="status">{notice}</div>}
    {error && <div role="alert">{error}</div>}
    {data && (composing ? <Compose memberId={memberId} isAdmin={data.isAdmin} cancel={() => setComposing(false)} success={updated} /> : <>
      {data.shares.length === 0 ? <div className="za-empty">目前沒有分享的提問。</div> :
        <details className="za-list">
          <summary>查看提問與回覆　{data.shares.length} 則提問 · {data.shares.filter((item) => item.reply).length} 則回覆</summary>
          {data.shares.map((item) => <div className="za-entry" key={item.id}>
            <div className="za-muted">{usageLabel(item.feature)}{item.topic ? " · " + item.topic : ""}　{date(item.at)}　{item.consent ? "已計入主題統計" : "僅分享給 Zola"}</div>
            <b className="za-copy">{item.q}</b>
            {item.draw && <div className="za-copy">結果　{item.draw}</div>}
            {item.reflection && <div className="za-copy">{item.reflection}</div>}
            {item.reply ? <div className="za-reply">
              <b>Zola 的回覆　{item.repliedAt && date(item.repliedAt)}</b><div className="za-copy">{item.reply}</div>
            </div> : <div className="za-muted">{item.read ? "Zola 已讀" : "已分享，尚未回覆"}</div>}
            {confirm && "id" in confirm && confirm.id === item.id ? confirmation() : <div className="za-buttons">
              {item.consent && <button type="button" disabled={loading} onClick={() => setConfirm({ action: "optOut", id: item.id })}>取消主題統計</button>}
              <button type="button" disabled={loading} onClick={() => setConfirm({ action: "withdraw", id: item.id })}>撤回分享</button>
            </div>}
          </div>)}
        </details>}
      {(data.active || data.roomConsent) && <div className="za-estate">
        <a href="/account/estate">七境莊園 · {data.active ? "選擇是否分享足跡與收藏" : "管理已分享的足跡與收藏"} →</a>
        {data.active && !!data.favorites.length && <details className="za-list">
          <summary>同步收藏 · {data.favorites.length} 件</summary>
          {data.favorites.map((item) => <div className="za-entry" key={item.title}>
            <div className="za-buttons"><b>{item.title}</b><span>{item.room}　{date(item.at)}</span>
              {confirm?.action === "favorite" && confirm.title === item.title ? confirmation() :
                <button type="button" disabled={loading} onClick={() => setConfirm({ action: "favorite", title: item.title, favorite: false })}>移除同步收藏</button>}
            </div>
          </div>)}
        </details>}
      </div>}
    </>)}
  </section>;
}
