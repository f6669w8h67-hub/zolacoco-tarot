// Published art catalog from /zola-tarot/estate/. The member bridge uses only
// the public post ID, never free text, draft messages or local journal data.
// Unknown IDs fail closed until the public catalog and this list are updated.
const estatePosts: Record<string, string> = {
  "DhDPEpWjl39": "三張牌選一張，看他因為妳養成的小習慣",
  "DhDBVcpDDVA": "滑到這篇代表，有人開始存錢想帶妳去旅行",
  "DhFmISyFNDt": "滑到這篇代表，妳默默做的努力快要被看見了",
  "DhIYqHLiWKj": "直覺選一張，看今年最值得妳記住的瞬間",
  "DhIK7PUoaB0": "這個週末，有人會想辦法跟妳多待一下",
  "DhNUhRigZwZ": "直覺選一張，看明年妳該怎麼投資自己",
  "DhHa4DSAmFM": "直覺選一張，看他在妳面前硬撐的那件事",
  "DhNiQJLmUQW": "聖誕節前，有人會偷偷試探妳的心意",
  "DhMkduqDcHa": "三張牌選一張，看他心裡早就有答案的那件事",
  "DhQAOHNn7xm": "交換禮物，你會先挑哪一份？🎁",
  "DhPJVxtmkID": "命運之輪牌裡藏了 6 個秘密，妳看到幾個？🎡",
  "DhNiQTcGgX_": "洗牌、切牌、抽牌，4 個方法一次學會 🃏",
  "DhNGz5nGkJC": "選一張塔羅牌，看妳適合怎麼記牌義 🗝",
  "DhMkgQAms25": "節制牌裡藏了 6 個秘密，妳看到幾個？🏺",
  "DhMJAECj4yX": "她說「不用來接我」，你還要去嗎？",
  "DhMCH4CjYsQ": "跨年前，有人想把今年最後的心動留給妳",
  "DhK9c6rFBVm": "直覺選一張，看他覺得跟妳最合的地方",
  "DhK9iT6GgK2": "12.22冬至 一年最長的夜",
  "DhK2nfgn_xi": "好的感情，兩個人都不用演",
  "DhKvu9YAls4": "跨年倒數那一刻，有人想第一個傳訊息給妳",
  "DhKiFveGlMV": "一年最長的夜 6張牌陪妳",
  "DhJ_qBvjBz5": "直覺選一張，看他說「隨便」時真正在意的事",
  "DhJ_qicGlHk": "月亮牌裡藏了 6 個秘密，妳看到幾個？🌙",
  "DhJdVNlDUlJ": "聖誕節前，有人在偷偷研究妳會喜歡什麼",
  "DhIYrbKmp2r": "聖誕交換禮物，抽一張牌來挑 🎁",
  "DhH9O5smsGc": "選一張塔羅牌，看妳最容易被哪張牌說中 🔮",
  "DhHa7AxGqiO": "戀人牌裡藏了 6 個秘密，妳看到幾個？💞",
  "DhG_bUEHy7x": "節日最怕的不是忘記，是沒問清楚",
  "DhG4ifMDe6m": "滑到這篇代表，有人很想妳，卻怕自己打擾到妳",
  "DhFz3dpEaft": "直覺選一張，看他在妳面前最怕的一件事",
  "DhFz7tqGsCp": "抽到逆位別慌，逆位有 3 種看法 🙃",
  "DhFtEqon3Bu": "天冷要出門，你會先幫她準備哪一樣？🧣",
  "DhFYecamsQ8": "抽到「壞牌」別慌，6 張牌的另一面 🌙",
  "DhE2FZuCMuh": "三張牌選一張，看男生眼中妳最特別的地方",
  "DhE2IgTGt4S": "教皇牌裡藏了 6 個秘密，妳看到幾個？📜",
  "DhETvpOiAmy": "這週有人想對妳好，卻不知道從哪裡開始",
  "DhDPFx1GpK6": "塔羅筆記這樣寫，3 個月就看得懂牌 📝",
  "DhDIReln53Y": "成熟的男人，讓她不用猜",
  "DhCzpVRmmBQ": "冬天學塔羅，妳最需要哪一盞燈？🕯",
  "DhCRSAhDbLt": "直覺選一張，看他最不敢讓妳知道的心事",
  "DhCRVIsGoIh": "隱士牌裡藏了 6 個秘密，妳看到幾個？🏮",
  "DhBu8wsFmJJ": "滑到這篇代表，有人怕妳被搶走，開始緊張了",
  "DhSJiKDDY9T": "今年結束前他會聯絡妳嗎？🥂",
  "DhR7zg7CO2y": "他對妳的耐心還剩多少？⏳",
  "DhRzyDRCavj": "他現在心裡有妳嗎？🌙",
  "DhP5UfTnLey": "滑到這篇代表，明年有一段關係需要妳做出選擇",
  "DhPkwqwlYH6": "他會為了妳改變嗎？🦋",
  "DhPXC3MmSww": "你們現在誰比較放不下？⚓",
  "DhM_-KnkT26": "他有多在意妳跟別人聊天？🫖",
  "DhMyPwqnBZJ": "他有沒有想過跟妳告白？💐",
  "DhKbLW1CAx4": "他心裡的第一順位是妳嗎？🏆",
  "DhKNZmPiI6T": "妳身上最吸引他的是什麼？🪞",
  "DhH2XMMj_H5": "他是真忙還是在躲妳？🎭",
  "DhHonw2mchN": "他在等妳先開口嗎？☎️",
  "DhFRk-7jPSQ": "他現在有多想妳？🌙",
  "DhFD6p-j561": "他對妳是認真的嗎？💍",
  "DhCRSckh2aT": "妳的下一個轉機藏在哪裡？",
  "DhUS3VFDsbe": "他現在心裡有妳嗎？🍰",
  "DhSeHlEjNqQ": "三張牌選一張，看你們這段關係卡在哪裡",
  "DhUglVDgWIy": "他敢不敢承認喜歡妳？🦁"
};
const titles = new Set(Object.values(estatePosts));

export function isEstateTitle(title: string): boolean {
  return titles.has(title);
}

export function estateTitle(postId: string): string | null {
  return Object.hasOwn(estatePosts, postId) ? estatePosts[postId] : null;
}
