import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { tarotCards } from "../app/tarot-data.ts";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const source = read("public/atelier/dashboard.js");
const ui = runInNewContext(source.slice(0, source.indexOf("$('#modal').addEventListener")) +
  "\n({ readSpread, drawPreview, drawDetail })", {});
const share = draw => ({ tool: "塔羅抽牌", draw });

test("the dashboard matches each shared name to the member's exact artwork, including older shares", () => {
  for (const card of tarotCards) {
    const row = "此刻的療癒訊息 · " + card.name;
    for (const text of [row, "【塔羅｜今日指引｜單張療癒牌】\n1. " + row]) {
      const item = share(text);
      assert.equal(ui.readSpread(item).cards[0].id, card.id);
      assert.ok(ui.drawDetail(item).includes('src="' + card.art + '"'));
      assert.ok(ui.drawPreview(item).includes(card.name));
    }
  }
});

test("three-card positions stay in order. Incomplete, edited and other results never produce misleading images", () => {
  const header = "【塔羅｜感情｜關係探索牌陣】\n";
  const rows = ["我的狀態 · 月亮", "對方的狀態 · 太陽", "關係課題 · 世界"];
  const numbered = rows.map((line,i) => (i+1) + ". " + line).join("\n");
  for (const draw of [header + numbered, rows.join("、")]) {
    assert.equal(ui.readSpread(share(draw)).cards.map(c => c.position + " · " + c.name).join("、"), rows.join("、"));
  }
  for (const draw of [null, "", "<img src=x onerror=alert()>", header + numbered.replace("2.", "3."), "甲 · 世界、乙 · 月亮", "甲 · 其他"]) {
    const item = share(draw);
    assert.equal(ui.readSpread(item), null);
    assert.doesNotMatch(ui.drawDetail(item) + ui.drawPreview(item), /<img/);
  }
  const edited = share(header + numbered.replace("我的狀態", "<script>"));
  assert.doesNotMatch(ui.drawDetail(edited), /<script>/);
  assert.match(ui.drawDetail(edited), /&lt;script&gt;/);
  assert.equal(ui.readSpread({ tool: "星骰", draw: rows[0] }), null);
  assert.doesNotMatch(ui.drawDetail(share(null)), /世界|月亮/);
});

test("member metadata, mobile shortcuts, public templates and the dashboard all select F20", () => {
  const templates = readdirSync(new URL("../public/zola-tarot/", import.meta.url)).filter(x => x.endsWith(".html"));
  for (const file of ["app/layout.tsx", "public/atelier/index.html", ...templates.map(x=>"public/zola-tarot/"+x)]) {
    const html = read(file);
    assert.doesNotMatch(html, /zolacoco-cat04|zolacoco-key/);
    for (const size of [16,32,180,192]) assert.ok(html.includes("/icons/zolacoco-f20-"+size+".png"), file);
  }
  for (const icon of JSON.parse(read("public/site.webmanifest")).icons) {
    assert.match(icon.src, /^\/icons\/zolacoco-f20-/);
    assert.ok(read("public"+icon.src).length > 0);
  }
});

