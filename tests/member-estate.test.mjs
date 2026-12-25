import { test } from "node:test";
import assert from "node:assert/strict";
import { observeEstate } from "../lib/estate-bridge.ts";
import { estateTitle, isEstateTitle } from "../lib/estate-posts.ts";

test("only approved gallery IDs resolve to public post titles", () => {
  assert.equal(estateTitle("DhDPEpWjl39"), "三張牌選一張，看他因為妳養成的小習慣");
  assert.equal(estateTitle("__proto__"), null);
  assert.equal(estateTitle("free text"), null);
  assert.equal(isEstateTitle("not a public work"), false);
  assert.equal(isEstateTitle(estateTitle("DhDPEpWjl39")), true);
});

test("estate observes actual movement and explicit favorite clicks, not drafts or restored state", t => {
  const old = globalThis.MutationObserver;
  t.after(() => {
    if (old) globalThis.MutationObserver = old;
    else delete globalThis.MutationObserver;
  });
  let update, click;
  globalThis.MutationObserver = class {
    constructor(cb) { update = cb; }
    observe() {}
    disconnect() { update = null; }
  };
  const dataset = { state: "entry" };
  let pressed = "true";
  const star = { getAttribute: name => name === "aria-pressed" ? pressed : null };
  const place = { textContent: "迎賓廳" };
  const doc = {
    body: { dataset },
    getElementById(id) {
      assert.ok(["place", "star"].includes(id));
      return { place, star }[id];
    },
    addEventListener(type, callback) { assert.equal(type, "click"); click = callback; },
    removeEventListener(type, callback) { assert.equal(click, callback); click = null; },
  };
  const events = [];
  let unsupported = 0;
  const detach = observeEstate(doc, estateTitle, event => events.push(event), () => unsupported++);
  assert.deepEqual(events, []);
  dataset.state = "walking";
  for (const location of ["迎賓廳", "玫瑰畫室", "鼠尾草畫室", "霧藍藝廊", "玻璃花園廳", "玫瑰拱廊",
    "睡蓮池", "睡蓮水榭", "紫藤茶座", "私人書房", "占卜師會客室"]) {
    place.textContent = location;
    update();
  }
  assert.deepEqual(events.map(e => e.room), [
    "宮廷畫廊", "玻璃花園廳", "玫瑰拱廊", "睡蓮水榭", "紫藤茶座", "私人書房", "占卜師會客室",
  ]);
  dataset.state = "quiz";
  dataset.post = "unknown";
  update();
  click({ target: { textContent: "private message" } });
  assert.equal(unsupported, 0);
  click({ target: star });
  assert.equal(unsupported, 1);
  assert.equal(events.length, 7);
  dataset.post = "DhDPEpWjl39";
  update();
  assert.equal(events.length, 7);
  click({ target: star });
  pressed = "false";
  click({ target: star });
  assert.deepEqual(events.slice(7), [true, false].map(favorite => ({
    action: "favorite", title: estateTitle(dataset.post), room: "占卜師會客室", favorite,
  })));
  detach();
  assert.equal(update, null);
  assert.equal(click, null);
});
