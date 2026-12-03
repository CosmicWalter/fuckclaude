import { cases as reports } from "./cases.js";
import { allRecords, currentCount, formatCount, recordById } from "./memorial.js";
import { mountTerrain } from "./terrain.js";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const historic = params.get("view") === "reports";
const archiveURL = "./archive.html" + (historic ? "?view=reports" : "");
const page = document.body.dataset.page;

function element(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined) result.textContent = text;
  return result;
}

function link(text, href, className = "") {
  const anchor = element("a", className, text);
  anchor.href = href;
  return anchor;
}

function recordURL(item) {
  return "./case.html?id=" + encodeURIComponent(item.id);
}

function findRecord(id) {
  return recordById(id) || reports.find((item) => item.id === id);
}

function mark(item) {
  const glyph = element("span", "glyph");
  glyph.setAttribute("aria-hidden", "true");
  const code = item.code ?? 2415;
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      const bit = row * 3 + Math.min(col, 4 - col);
      glyph.append(element("i", (code >>> bit) & 1 ? "lit" : ""));
    }
  }
  return glyph;
}

function field(label, value) {
  const field = element("div");
  field.append(element("dt", "", label), element("dd", "", value || "—"));
  return field;
}

function recordBody(item, compact) {
  const result = document.createDocumentFragment();
  const isReport = Boolean(item.url);
  result.append(element("p", "edition", isReport ? "公开自述 / " + item.platform : "平行世界 / " + item.name));
  const title = element(compact ? "h2" : "h1", "", item.title);
  if (compact) title.id = "peek-title";
  const facts = element("dl", "record-facts");
  facts.append(field("日期", item.date), field("状态", item.outcome), field("地区", item.city || item.region));
  if (!compact) facts.append(field("产品", item.product));
  result.append(title, element("p", "record-summary", item.summary), facts);
  const links = element("div", "record-links");
  if (compact) {
    links.append(link("查看完整档案 ↗", recordURL(item), "button"));
  } else if (isReport) {
    links.append(link("阅读原帖 ↗", item.url, "button"));
    if (item.followUp) links.append(link("查看后续 ↗", item.followUp, "button secondary"));
  }
  result.append(links);
  return result;
}

function mountWall() {
  const wall = $("#wall");
  const dialog = $("#peek");
  const more = $("#more");
  let records = allRecords();
  let displayed = 0;

  function peek(item) {
    $("#peek-content").replaceChildren(recordBody(item, true));
    dialog.showModal();
  }

  function addRecords(limit) {
    const batch = records.slice(displayed, limit);
    for (const [index, item] of batch.entries()) {
      const tile = element("button", "plate");
      tile.type = "button";
      tile.style.setProperty("--delay", Math.min(index, 32) * 13 + "ms");
      tile.style.setProperty("--shade", (item.code % 8) * 3 + 12 + "%");
      tile.setAttribute("aria-label", item.name + "，" + item.outcome);
      tile.append(mark(item), element("span", "serial", item.serial));
      tile.addEventListener("click", () => peek(item));
      wall.append(tile);
    }
    displayed = Math.min(limit, records.length);
    more.hidden = displayed >= records.length;
  }

  function tick() {
    const counter = $("#counter");
    const value = formatCount.format(currentCount());
    if (counter.textContent !== value) {
      counter.textContent = value;
      if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        counter.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 680, easing: "ease-out" });
      }
    }
    const updated = allRecords();
    if (updated[0].id !== records[0].id) {
      records = updated;
      const count = displayed;
      displayed = 0;
      wall.replaceChildren();
      addRecords(count);
    }
  }

  const compact = matchMedia("(max-width: 620px)").matches;
  addRecords(compact ? 70 : 108);
  more.addEventListener("click", () => {
    const firstNew = displayed;
    addRecords(displayed + 48);
    wall.children[firstNew]?.focus();
  });
  mountTerrain($("#terrain"));
  tick();
  setInterval(tick, 15_000);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  const oldLink = findRecord(params.get("case"));
  if (oldLink) peek(oldLink);
}

function row(item) {
  const date = element("time", "", item.date);
  date.dateTime = item.date;
  const title = element("div", "row-title");
  title.append(element("strong", "", item.title), element("small", "", [item.name || item.platform, item.product, item.city].filter(Boolean).join(" · ")));
  const itemLink = link("", recordURL(item), "archive-row");
  itemLink.append(date, title, element("span", "status", item.outcome), element("span", "arrow", "↗"));
  return itemLink;
}

function mountArchive() {
  const results = $("#results");
  const filters = $("#filters");
  const more = $("#archive-more");
  let records = historic ? [...reports].sort((a, b) => b.date.localeCompare(a.date)) : allRecords();
  let view = "timeline";
  let limit = 24;
  let region = "";

  if (historic) {
    $("#edition-label").textContent = "公开自述 / REPORTS";
    $("#archive-title").textContent = "早期公开记录";
  }
  filters.elements.type.append(...[...new Set(records.map((item) => item.outcome))].sort().map((value) => new Option(value, value)));

  function render() {
    const terms = filters.elements.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const status = filters.elements.type.value;
    const matching = records.filter((item) => (!status || item.outcome === status) &&
      terms.every((term) => [item.title, item.summary, item.product, item.city, item.region, item.name]
        .join(" ").toLowerCase().includes(term)));
    $("#result-count").textContent = matching.length + " 条记录";
    const content = document.createDocumentFragment();
    more.hidden = true;
    if (matching.length && view === "regions") {
      const groups = new Map();
      for (const item of matching) {
        const label = item.region || "地区未知";
        if (!groups.has(label)) groups.set(label, []);
        groups.get(label).push(item);
      }
      const panel = element("section", "region-list");
      for (const [label, items] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
        const toggle = element("button", "region-row");
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", String(region === label));
        const bar = element("span", "bar");
        const fill = element("i");
        fill.style.width = 100 * items.length / matching.length + "%";
        bar.append(fill);
        toggle.append(element("span", "", label), bar, element("strong", "", items.length));
        toggle.addEventListener("click", () => {
          region = region === label ? "" : label;
          render();
          [...results.querySelectorAll(".region-row")].find((button) => button.firstChild.textContent === label)?.focus();
        });
        panel.append(toggle);
        if (region === label) panel.append(...items.map(row));
      }
      content.append(panel);
    } else if (matching.length) {
      content.append(...matching.slice(0, limit).map(row));
      more.hidden = matching.length <= limit;
    } else {
      content.append(element("p", "empty", "没有符合条件的记录。"));
    }
    results.replaceChildren(content);
  }

  filters.addEventListener("submit", (event) => event.preventDefault());
  filters.addEventListener("input", () => {
    limit = 24;
    region = "";
    render();
  });
  for (const toggle of document.querySelectorAll("[data-view]")) {
    toggle.addEventListener("click", () => {
      view = toggle.dataset.view;
      limit = 24;
      document.querySelectorAll("[data-view]").forEach((button) => button.setAttribute("aria-pressed", String(button === toggle)));
      render();
    });
  }
  more.addEventListener("click", () => {
    const next = limit;
    limit += 24;
    render();
    results.children[next]?.focus();
  });
  render();
  if (!historic) setInterval(() => {
    const updated = allRecords();
    if (updated[0].id === records[0].id) return;
    records = updated;
    render();
  }, 15_000);
}

function mountCase() {
  const item = findRecord(params.get("id"));
  const container = $("#case");
  const back = link("← 返回档案", item?.url ? "./archive.html?view=reports" : archiveURL, "back");
  container.append(back);
  if (!item) {
    container.append(element("h1", "", "找不到这条记录"));
    return;
  }
  document.title = item.title + " · FuckClaude";
  const portrait = element("div", "record-glyph");
  portrait.append(mark(item));
  container.append(portrait, recordBody(item, false));
}

if (page === "wall") mountWall();
if (page === "archive") mountArchive();
if (page === "case") mountCase();
