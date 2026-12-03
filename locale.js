function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  if (requested === "zh" || requested === "en") return requested;
  try {
    const saved = localStorage.getItem("fuckclaude:locale");
    if (saved === "zh" || saved === "en") return saved;
  } catch {
    // Follow the browser language when preferences cannot be stored.
  }
  return /^zh(?:-|$)/i.test(navigator.languages?.[0] || navigator.language || "") ? "zh" : "en";
}

export const language = preferredLanguage();
const copy = {
  navigation: ["导航", "Navigation"],
  wall: ["哀悼墙", "Wall"],
  epitaphs: ["墓志铭", "Epitaphs"],
  about: ["关于", "About"],
  homeTitle: ["账号已超度", "Account laid to rest"],
  period: ["。", "."],
  homeLine: ["Claude 负责封号。我们负责刻碑。", "Claude closes accounts. We carve the headstones."],
  wallLabel: ["账号哀悼墙", "Account memorial wall"],
  wallHint: ["挑一块碑，献朵花。", "Pick a plaque. Leave a flower."],
  burials: ["账号已超度", "accounts laid to rest"],
  mourners: ["人已悼念", "mourners"],
  moreWall: ["下一批", "Next batch"],
  read: ["读墓志铭", "Read the epitaphs"],
  randomEpitaph: ["随便挖一块", "Dig up a random one"],
  returnToWork: ["达里奥返岗计划", "Operation: Back to Baidu"],
  arcadeCredits: ["返岗计划素材", "Arcade credits"],
  service: ["关于这场法事", "About this funeral"],
  profile: ["为 {item} 献花，读墓志铭", "Leave a flower for {item} and read the epitaph"],
  flower: ["献一朵花", "Leave a flower"],
  received: ["鲜花已签收", "Flowers received"],
  offeringNote: ["鲜花已签收。账号仍不可用。", "Flowers delivered. Account still unavailable."],
  back: ["← 回哀悼墙", "← Back to the wall"],
  backArchive: ["← 返回档案", "← Back to the archive"],
  missing: ["这块碑没找到。", "This plot is still vacant."],
  archiveView: ["排列方式", "Arrangement"],
  recent: ["最近退场", "Latest"],
  causes: ["按死因", "By cause"],
  search: ["搜名字或遗言", "Search names or last words"],
  searchLabel: ["搜索墓志铭", "Search epitaphs"],
  cause: ["死因", "Cause"],
  allCauses: ["全部死因", "All causes"],
  dig: ["往下挖", "Dig deeper"],
  stones: ["{count} 块碑", "{count} headstones"],
  reports: ["{count} 条记录", "{count} reports"],
  vacant: ["这块地还空着。", "This plot is still vacant."],
  earlyReports: ["早期公开记录", "Early public reports"],
  earlyReport: ["早期公开自述", "Public account"],
  original: ["阅读原帖", "Original post (Chinese)"],
  followUp: ["查看后续", "Follow-up (Chinese)"],
  funeral: ["关于这场法事", "About this funeral"],
  funeralLine: ["我们联系过客服。随后决定买块地。", "We contacted support. Then we bought a plot."],
  parody: ["本站纯属戏仿。墙上肖像是配图，和墓志铭没有对应关系。", "A parody. The portraits illustrate the wall and portray nobody in the epitaphs."],
  feedback: ["给造碑的人提意见", "Talk to the stonemasons"],
  photos: ["肖像素材", "Portrait credits"],
  appeal: ["再试一次官方申诉", "Give the official appeal one more try"],
  independent: ["独立项目，与 Anthropic 无隶属关系", "Independent. Unaffiliated with Anthropic."],
};

export function t(key, values = {}) {
  return copy[key][Number(language === "en")].replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
}

export function localizePage() {
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  for (const node of document.querySelectorAll("[data-copy]")) {
    node.textContent = t(node.dataset.copy);
  }
  for (const node of document.querySelectorAll("[data-label]")) {
    node.setAttribute("aria-label", t(node.dataset.label));
  }
  for (const node of document.querySelectorAll("[data-placeholder]")) {
    node.placeholder = t(node.dataset.placeholder);
  }

  const toggle = document.querySelector("#locale-toggle");
  const next = language === "zh" ? "en" : "zh";
  const target = new URL(location.href);
  target.searchParams.set("lang", next);
  toggle.textContent = next === "en" ? "EN" : "中文";
  toggle.lang = next === "zh" ? "zh-CN" : "en";
  toggle.hreflang = toggle.lang;
  toggle.setAttribute("aria-label", next === "en" ? "Switch to English" : "切换为中文");
  toggle.href = target.href;
  toggle.addEventListener("click", () => {
    try {
      localStorage.setItem("fuckclaude:locale", next);
    } catch {
      // The language in the link still switches the current page.
    }
  });

  const pageTitle = { wall: "homeTitle", archive: "epitaphs", case: "epitaphs", about: "about" }[document.body.dataset.page];
  document.title = t(pageTitle);
}

export function keepLanguage(path) {
  const explicit = new URLSearchParams(location.search).get("lang");
  if (explicit !== "en" && explicit !== "zh") return path;
  const target = new URL(path, location.href);
  target.searchParams.set("lang", explicit);
  return target.href;
}
