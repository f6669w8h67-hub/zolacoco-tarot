// Only the member route attaches these listeners. The original gallery still works
// without an account and keeps its local journal, choices and drafts to itself.
const landmarks = new Map([
  ["迎賓廳", "宮廷畫廊"], ["玫瑰畫室", "宮廷畫廊"], ["鼠尾草畫室", "宮廷畫廊"], ["霧藍藝廊", "宮廷畫廊"],
  ["玻璃花園廳", "玻璃花園廳"], ["玫瑰拱廊", "玫瑰拱廊"], ["睡蓮池", "睡蓮水榭"], ["睡蓮水榭", "睡蓮水榭"],
  ["紫藤茶座", "紫藤茶座"], ["私人書房", "私人書房"], ["占卜師會客室", "占卜師會客室"],
]);

export type EstateEvent =
  | { action: "room"; room: string }
  | { action: "favorite"; title: string; room: string; favorite: boolean };

export function observeEstate(
  doc: Document,
  titleById: (id: string) => string | null,
  send: (event: EstateEvent) => void,
  unsupported: () => void,
) {
  const place = doc.getElementById("place");
  const star = doc.getElementById("star");
  if (!place || !star) return null;
  let lastRoom: string | null = null;
  const currentRoom = () => landmarks.get(place.textContent?.trim() ?? "");
  function update() {
    const mode = doc.body.dataset.state;
    if (mode === "entry") lastRoom = null;
    if (mode !== "walking") return;
    const room = currentRoom();
    if (!room || lastRoom === room) return;
    lastRoom = room;
    send({ action: "room", room });
  }
  function collect() {
    // Read only the original button's post-click state and the public post ID.
    if (doc.body.dataset.state !== "quiz") return;
    const title = titleById(doc.body.dataset.post ?? "");
    const room = currentRoom();
    const pressed = star?.getAttribute("aria-pressed");
    if (!title || !room || (pressed !== "false" && pressed !== "true")) return unsupported();
    send({ action: "favorite", room, title, favorite: pressed === "true" });
  }
  const observer = new MutationObserver(update);
  observer.observe(place, { childList: true, characterData: true, subtree: true });
  observer.observe(doc.body, { attributes: true, attributeFilter: ["data-state"] });
  // The gallery sets star.onclick after each post opens. A bubbling listener sees
  // the updated state, never a title from merely opening a previously saved post.
  function clicked(event: MouseEvent) {
    if (event.target === star) collect();
  }
  doc.addEventListener("click", clicked);
  update();
  return () => {
    observer.disconnect();
    doc.removeEventListener("click", clicked);
  };
}
