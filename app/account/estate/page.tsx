"use client";

import { useEffect, useRef, useState } from "react";
import { useIdentityKey } from "../../auth-identity";
import { observeEstate, type EstateEvent } from "@/lib/estate-bridge";
import { estateTitle } from "@/lib/estate-posts";
import "./estate.css";

const gallery = "/zola-tarot/estate/";
const endpoint = "/api/atelier/me";
type Estate = {
  memberId: string;
  active: boolean;
  roomConsent: boolean;
  rooms: { room: string }[];
  favorites: { title: string }[];
};

async function post(memberId: string, event: EstateEvent | { action: "roomConsent"; roomConsent: boolean }) {
  const response = await fetch(endpoint, {
    method: "POST", headers: { "Content-Type": "application/json" },
    cache: "no-store", credentials: "same-origin", keepalive: true,
    body: JSON.stringify({ memberId, ...event }),
  });
  if (!response.ok || (await response.json()).ok !== true) throw new Error("ESTATE_UNAVAILABLE");
}

export default function EstatePage() {
  const identity = useIdentityKey();
  return <Entry key={identity} identity={identity} />;
}

function Entry({ identity }: { identity: string | null }) {
  const [estate, setEstate] = useState<Estate | null>(null);
  const [opening, setOpening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const signedOut = identity === "signed-out";
  useEffect(() => {
    if (!identity || signedOut) return;
    const request = new AbortController();
    void fetch(endpoint + "?estate=1", { cache: "no-store", signal: request.signal })
      .then(async response => {
        if (!response.ok) throw new Error();
        const value: Estate = await response.json();
        if (!value.memberId || !Array.isArray(value.rooms) || !Array.isArray(value.favorites)) throw new Error();
        if (!request.signal.aborted) setEstate(value);
      }).catch(() => { if (!request.signal.aborted) setError(true); });
    return () => request.abort();
  }, [identity, signedOut]);

  async function choose(allow: boolean) {
    if (!estate || busy) return;
    if (!allow && !window.confirm("關閉分享並永久刪除會員帳號中的莊園足跡與收藏？這個瀏覽器裡的手記與收藏會保留。")) return;
    setBusy(true);
    setMessage("");
    try {
      await post(estate.memberId, { action: "roomConsent", roomConsent: allow });
      setEstate({ ...estate, roomConsent: allow, rooms: allow ? estate.rooms : [], favorites: allow ? estate.favorites : [] });
      if (allow) setOpening(true);
      else setMessage("已關閉分享並清除雲端足跡和收藏。");
    } catch {
      setMessage("未能確認變更，請重新整理後再試。");
    } finally { setBusy(false); }
  }

  if (opening && estate?.active && estate.roomConsent) return <Visit memberId={estate.memberId} />;
  return <main className="estate-entry">
    <section aria-labelledby="estate-title">
      <p className="estate-label">ZOLACOCO　·　JARDIN PRIVÉ</p>
      <h1 id="estate-title">七境莊園</h1>
      <p>從宮廷畫廊出發，沿著玫瑰拱廊，散步到紫藤茶座。</p>
      <div className="estate-note">
        <h2>妳想與 Zola 分享這趟旅程嗎？</h2>
        <p>同意後，Zola 能看見這次進入的空間、時間，以及新收藏的公開作品標題。取消收藏也會同步。</p>
        <p>選牌、私人手記與 LINE 草稿仍留在妳的裝置。過去的紀錄不會補傳。下次來，妳可以重新選擇。</p>
      </div>
      {signedOut ? <p>登入正式會員後即可分享。也可以直接進入莊園。</p>
        : error ? <p role="alert">暫時無法確認分享設定，妳仍可以自由漫步。</p>
        : !estate ? <p role="status">正在讀取會員設定…</p>
        : !estate.active ? <p>會員開通後即可分享。妳仍可以自由漫步。</p> : null}
      {estate?.active && estate.roomConsent && <p>近 120 天已分享 {new Set(estate.rooms.map(r => r.room)).size} 個空間，目前收藏 {estate.favorites.length} 幅作品。</p>}
      <div className="estate-choices">
        <a href={gallery}>這次不分享，直接進入</a>
        {estate?.active && <button type="button" disabled={busy} onClick={() => void choose(true)}>同意分享並進入</button>}
      </div>
      {message && <p role="status">{message}</p>}
      <div className="estate-links">
        <a href="/account">返回會員中心</a>
        {estate?.roomConsent && <button type="button" disabled={busy} onClick={() => void choose(false)}>關閉分享並清除雲端紀錄</button>}
      </div>
    </section>
  </main>;
}

function Visit({ memberId }: { memberId: string }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const detach = useRef<(() => void) | null>(null);
  const pending = useRef(Promise.resolve());
  useEffect(() => () => { detach.current?.(); }, []);

  function connect(frame: HTMLIFrameElement) {
    detach.current?.();
    setLoading(false);
    const doc = frame.contentDocument;
    if (doc && doc.location.pathname === gallery) {
      // Keep original site navigation at the top level, as in direct visits.
      doc.querySelectorAll<HTMLAnchorElement>('a[href="/"]').forEach(link => { link.target = "_top"; });
      detach.current = observeEstate(doc, estateTitle, event => {
        // Preserve action order when someone quickly changes a favorite twice.
        pending.current = pending.current.then(() => post(memberId, event)).catch(() => {
          setError("部分紀錄未同步");
        });
      }, () => setError("這幅作品未同步"));
    } else detach.current = null;
    if (!detach.current) setError("無法連接莊園");
  }

  return <main className="estate-visit">
    <div className="estate-toolbar">
      <a href="/account/estate">‹ 分享設定</a>
      <span role="status">{error || (loading ? "準備莊園中…" : "已開啟足跡分享")}</span>
      <a href={gallery}>改為不分享</a>
    </div>
    <iframe title="七境莊園" src={gallery} onLoad={e => connect(e.currentTarget)} />
  </main>;
}
