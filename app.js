import { cases } from "./cases.js";

const $ = (selector) => document.querySelector(selector);
const archive = [...cases].sort((a, b) => b.date.localeCompare(a.date));
const filters = $("#filters");
const results = $("#results");
const dialog = $("#case-dialog");
const unknownRegion = "所在地未知";
let view = "timeline";
let selectedRegion = "";

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function sourceLink(item, followUp = false) {
  const label = followUp ? "阅读后续" : "阅读原帖";
  const link = node("a", "source", label + " ↗");
  link.href = followUp ? item.followUp : item.url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.setAttribute("aria-label", label + "（" + item.platform + "，新窗口）");
  return link;
}

function metadata(item, includeDate = false) {
  const container = node("div", "meta");
  const tone = item.type === "账号暂停" ? " alert" : item.type === "申诉进展" ? " progress" : "";
  container.append(
    node("span", "pill" + tone, item.type),
    node("span", "", item.platform),
    node("span", "", item.product),
  );
  if (includeDate) container.append(node("span", "", item.date));
  return container;
}

function caseRow(item) {
  const row = node("article", "case-row");
  const date = node("time");
  date.append(node("span", "date-year", item.date.slice(0, 5)), item.date.slice(5));
  date.dateTime = item.date;
  date.setAttribute("aria-label", item.date);
  const content = node("div", "case-content");
  const actions = node("div", "case-actions");
  const details = node("button", "detail-link", item.outcome);
  details.type = "button";
  details.addEventListener("click", () => showCase(item));
  actions.append(sourceLink(item), details);
  if (item.followUp) actions.append(sourceLink(item, true));
  content.append(metadata(item), node("h3", "", item.title), node("p", "", item.summary), actions);
  row.append(date, content);
  return row;
}

function showCase(item) {
  const title = node("h2", "", item.title);
  title.id = "case-title";
  const links = node("div", "case-actions");
  links.append(sourceLink(item));
  if (item.followUp) links.append(sourceLink(item, true));
  const permalink = node("a", "detail-link", "案例直达链接");
  permalink.href = "?case=" + encodeURIComponent(item.id);
  links.append(permalink);
  $("#case-detail").replaceChildren(
    title, metadata(item, true), node("p", "", item.summary),
    node("p", "", "公开后续 · " + item.outcome),
    node("p", "", "当事人所在地 · " + (item.region || "未知")),
    links,
  );
  dialog.showModal();
}

function regionPanel(items) {
  const totalByRegion = new Map();
  for (const item of items) {
    const label = item.region || unknownRegion;
    totalByRegion.set(label, (totalByRegion.get(label) || 0) + 1);
  }
  const rows = [...totalByRegion].sort(([a], [b]) => Number(a === unknownRegion) - Number(b === unknownRegion) || a.localeCompare(b, "zh-CN"));
  const panel = node("section", "region-panel");
  panel.append(node("p", "", "按当事人公开自述的实际所在地统计。点选地区可展开对应案例。"));
  for (const [label, count] of rows) {
    const row = node("div", "region-row");
    const toggle = node("button", "region-link", label);
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", String(selectedRegion === label));
    toggle.addEventListener("click", () => {
      selectedRegion = selectedRegion === label ? "" : label;
      render();
      [...results.querySelectorAll(".region-link")].find((button) => button.textContent === label)?.focus();
    });
    const bar = node("div", "region-bar");
    bar.setAttribute("aria-hidden", "true");
    const fill = node("span");
    fill.style.width = (100 * count / items.length) + "%";
    bar.append(fill);
    row.append(toggle, bar, node("strong", "", count));
    panel.append(row);
  }
  if (selectedRegion && totalByRegion.has(selectedRegion)) {
    const list = node("div", "region-cases");
    list.append(...items.filter((item) => (item.region || unknownRegion) === selectedRegion).map(caseRow));
    panel.append(list);
  }
  return panel;
}

function render() {
  const form = new FormData(filters);
  const terms = form.get("q").trim().toLowerCase().split(/\s+/).filter(Boolean);
  const items = archive.filter((item) =>
    (!form.get("platform") || item.platform === form.get("platform")) &&
    (!form.get("type") || item.type === form.get("type")) &&
    terms.every((term) => [item.title, item.summary, item.product, item.outcome, item.region]
      .join(" ").toLowerCase().includes(term)),
  );
  $("#result-count").textContent = items.length + " 条案例 / 共 " + archive.length + " 条收录";
  if (!items.length) {
    results.replaceChildren(node("div", "empty", "没有符合条件的案例。可以清除筛选或换一个关键词。"));
    return;
  }
  results.replaceChildren(...(view === "regions" ? [regionPanel(items)] : items.map(caseRow)));
}

function memorialTile(item, ordinal) {
  const tile = node("button", "token");
  tile.type = "button";
  tile.setAttribute("aria-label", item.title);
  const glyph = node("span", "glyph");
  glyph.setAttribute("aria-hidden", "true");
  const hash = [...item.id].reduce((value, character) => Math.imul(value, 31) + character.charCodeAt(0), 7);
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const bit = row * 3 + Math.min(col, 4 - col);
      glyph.append(node("i", (hash >>> bit) & 1 ? "active" : ""));
    }
  }
  tile.append(glyph, node("span", "", String(ordinal + 1).padStart(2, "0")));
  tile.addEventListener("click", () => showCase(item));
  return tile;
}

const platforms = [...new Set(archive.map((item) => item.platform))].sort();
const types = [...new Set(archive.map((item) => item.type))];
for (const [name, values] of [["platform", platforms], ["type", types]]) {
  filters.elements.namedItem(name).append(...values.map((label) => new Option(label, label)));
}
for (const [value, label] of [
  [archive.length, "公开案例"], [platforms.length, "来源平台"],
  [archive.filter((item) => item.outcome === "发帖时已恢复").length, "报告已恢复"],
]) {
  const stat = node("div", "stat");
  stat.append(node("strong", "", value), node("span", "", label));
  $("#stats").append(stat);
}
$("#wall-cases").append(...archive.filter((item) => item.type !== "身份验证" && item.outcome !== "发帖时已恢复").map(memorialTile));

filters.addEventListener("submit", (event) => event.preventDefault());
filters.addEventListener("input", () => {
  selectedRegion = "";
  render();
});
filters.addEventListener("reset", () => {
  selectedRegion = "";
  queueMicrotask(render);
});
for (const toggle of document.querySelectorAll("[data-view]")) {
  toggle.addEventListener("click", () => {
    view = toggle.dataset.view;
    document.querySelectorAll("[data-view]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button === toggle));
    });
    render();
  });
}

$("#open-submission").addEventListener("click", () => $("#submission").showModal());
$("#draft-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  $("#draft-text").value = [
    "FuckClaude · 线索 / 更正",
    "原帖：" + form.get("source").trim(),
    "事件日期：" + (form.get("date") || "未知"),
    "经过与最新状态：" + form.get("summary").trim(),
  ].join("\n");
  $("#draft-output").hidden = false;
  $("#draft-text").focus();
  $("#draft-text").select();
});

render();
const linkedCase = archive.find((item) => item.id === new URLSearchParams(location.search).get("case"));
if (linkedCase) showCase(linkedCase);
