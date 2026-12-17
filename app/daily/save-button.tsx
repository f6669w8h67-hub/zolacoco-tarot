"use client";

import { useState } from "react";
import { Icon } from "./daily-ui";
import { toggleSaved, useSaved } from "./daily-saved";

export default function SaveButton({ id, title }: { id: string; title: string }) {
  const saved = useSaved();
  const [note, setNote] = useState("");
  const on = saved.has(id);
  return <>
    <button type="button" className="dp-saver" aria-label={`收藏《${title}》`} aria-pressed={on} title={on ? "取消收藏" : "收藏貼文"}
      onClick={(event) => {
        event.preventDefault();
        const result = toggleSaved(id);
        setNote(result.on ? (result.stored ? "已加入我的收藏" : "已收藏，僅限本次瀏覽") : "已取消收藏");
        setTimeout(() => setNote(""), 2100);
      }}><Icon name="bookmark" /></button>
    {note ? <div className="dp-toast" role="status" aria-live="polite">{note}</div> : null}
  </>;
}
