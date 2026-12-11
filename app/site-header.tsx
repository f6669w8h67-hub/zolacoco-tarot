"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { loadMemberProfile } from "@/lib/member-client";
import { MENU_GROUPS, type MenuViewer, menuPanel, menuViewerFrom, showsMemberTag } from "@/lib/site-menu";
import "./styles/site-menu.css";

type FontTier = "small" | "medium" | "large";

/** `auth`: Clerk is set up (production). Without it the menu is shown as to a signed-out visitor. */
export default function SiteHeader({ auth = false }: { auth?: boolean }) {
  return auth ? <ClerkSiteHeader /> : <HeaderView viewer={{ kind: "signed-out" }} />;
}

/** Reads who is signed in, and asks /api/membership/me only when the menu is opened (not on every page). */
function ClerkSiteHeader() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [known, setKnown] = useState<{ userId: string; viewer: MenuViewer } | null>(null);

  const refresh = useCallback(() => {
    if (!isLoaded || !isSignedIn || !userId) return;
    void loadMemberProfile().then((result) => {
      // A failed read keeps what was known before; it never shows more access than that.
      if (result.ok) setKnown({ userId, viewer: menuViewerFrom(result.member, Date.now()) });
    });
  }, [isLoaded, isSignedIn, userId]);

  const viewer: MenuViewer = !isLoaded
    ? { kind: "unknown" }
    : !isSignedIn
      ? { kind: "signed-out" }
      : known?.userId === userId ? known.viewer : { kind: "unknown" };
  return <HeaderView viewer={viewer} onOpen={refresh} />;
}

function HeaderView({ viewer, onOpen }: { viewer: MenuViewer; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const [fontTier, setFontTier] = useState<FontTier>("medium");
  const headerRef = useRef<HTMLElement>(null);
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const saved = localStorage.getItem("zolacoco-font-tier") as FontTier | null;
      setFontTier(saved === "small" || saved === "large" ? saved : "medium");
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-font-tier", fontTier);
    localStorage.setItem("zolacoco-font-tier", fontTier);
  }, [fontTier]);

  useEffect(() => {
    function closeOnOutside(event: PointerEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", closeOnOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  function toggle() {
    if (!open) onOpen?.();
    setOpen((value) => !value);
  }

  const tagged = showsMemberTag(viewer);
  const panel = menuPanel(viewer, pathname);

  return <header className={`global-site-header ${open ? "menu-is-open" : ""}`} ref={headerRef}>
    <a className="global-brand" href="/" aria-label="回到 Zolacoco Tarot 首頁">ZOLACOCO <span>TAROT</span></a>
    <div className="global-header-actions">
      <button className="global-menu-trigger" type="button" aria-expanded={open} aria-controls="global-function-menu" onClick={toggle}>
        <span>全部功能</span><i aria-hidden="true">⌄</i>
      </button>
      <Link className="global-account-link" href="/account" aria-label="會員中心">
        <svg className="global-account-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="8" r="3.6" /><path d="M5 20c.9-3.9 3.6-6 7-6s6.1 2.1 7 6" /></svg>
        <span className="global-account-full">會員中心</span><span className="global-account-short">會員</span>
      </Link>
    </div>
    <div className="global-function-menu" id="global-function-menu" hidden={!open}>
      <div className="global-menu-heading"><div><small>ZOLACOCO GUIDE</small><h2>今天，想走進哪一個空間？</h2></div><button type="button" onClick={() => setOpen(false)} aria-label="關閉功能選單">×</button></div>
      <div className="global-account-links">
        <a href="/tarot-test">免費塔羅測驗</a>
        <a href="/tarot-test/daily">每日一抽</a>
        <a href="/tarot-test/guide">塔羅百科</a>
        <a href="/tarot-test/notes">戀愛筆記</a>
        <a href="/services">一對一諮詢與陪跑</a>
      </div>
      <div className="global-menu-groups">
        {MENU_GROUPS.map((group) => <section key={group.label}><h3>{group.label}</h3>{group.items.map((item) => <Link href={item.href} key={item.title} onClick={() => setOpen(false)}>
          <span>
            <b>{item.title}{tagged && item.membersOnly ? <em className="global-menu-tag">會員</em> : null}</b>
            <small>{item.note}</small>
          </span>
          <i aria-hidden="true">→</i>
        </Link>)}</section>)}
      </div>
      <div className="font-tier-row" role="group" aria-label="調整網站字級">
        <span><b>閱讀字級</b><small>會記住妳的選擇</small></span>
        {(["small", "medium", "large"] as FontTier[]).map((tier, index) => <button type="button" key={tier} className={fontTier === tier ? "active" : ""} aria-pressed={fontTier === tier} onClick={() => setFontTier(tier)}>{["小", "中", "大"][index]}</button>)}
      </div>
      <div className="global-account-panel" data-viewer={viewer.kind}>
        <span><b>{panel.title}</b><small>{panel.note}</small></span>
        <div className="global-account-links">{panel.links.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>{link.label}</Link>)}</div>
      </div>
    </div>
  </header>;
}
