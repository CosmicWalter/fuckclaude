import { cases as reports } from "./cases.js";
import { allRecords, currentCount, formatCount, recordById } from "./memorial.js";
import { mountTerrain } from "./terrain.js";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const historic = params.get("view") === "reports";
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

function portrait(item) {
  const image = element("span", "portrait");
  image.style.setProperty("--portrait-x", (item.portrait % 10) / 9 * 100 + "%");
  image.style.setProperty("--portrait-y", Math.floor(item.portrait / 10) / 9 * 100 + "%");
  image.setAttribute("aria-hidden", "true");
  return image;
}

function offering(item) {
  const button = element("button", "button secondary", "供一枚 Token");
  button.type = "button";
  const key = "fuckclaude:offering:" + item.id;
  let offered = false;
  try {
    offered = localStorage.getItem(key) === "1";
  } catch {
    // In private contexts the offering can still be made in the current dialog.
  }
  function showOffering() {
    button.textContent = "已供奉 · 余额未扣";
    button.disabled = true;
  }
  if (offered) showOffering();
  button.addEventListener("click", () => {
    try {
      localStorage.setItem(key, "1");
    } catch {
      // Storage is optional for this interaction.
    }
    showOffering();
  });
  return button;
}

function recordBody(item, compact) {
  const result = document.createDocumentFragment();
  const isReport = Boolean(item.url);
  result.append(element("p", "edition", isReport ? "早期公开自述 / " + item.platform : item.name + " / " + item.outcome));
  const title = element(compact ? "h2" : "h1", "", item.title);
  if (compact) title.id = "peek-title";
  result.append(title, element("p", "record-summary", item.summary));
  const links = element("div", "record-links");
  if (!isReport) links.append(offering(item));
  if (compact) {
    links.append(link("墓碑链接 ↗", recordURL(item), "text-link"));
  } else if (isReport) {
    links.append(link("阅读原帖 ↗", item.url, "text-link"));
    if (item.followUp) links.append(link("查看后续 ↗", item.followUp, "text-link"));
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
      tile.setAttribute("aria-label", item.name + "，" + item.title);
      tile.append(portrait(item), element("span", "serial", item.serial), element("span", "plate-signal"));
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
  const byline = element("span", "archive-byline", item.name || item.platform);
  const title = element("div", "row-title");
  title.append(element("strong", "", item.title), element("small", "", item.summary));
  const itemLink = link("", recordURL(item), "archive-row");
  itemLink.append(byline, title, element("span", "status", item.outcome), element("span", "arrow", "↗"));
  return itemLink;
}

function mountArchive() {
  const results = $("#results");
  const filters = $("#filters");
  const more = $("#archive-more");
  let records = historic ? [...reports].sort((a, b) => b.date.localeCompare(a.date)) : allRecords();
  let view = "timeline";
  let limit = 24;
  let cause = "";

  if (historic) {
    $("#edition-label").textContent = "早期公开自述";
    $("#archive-title").textContent = "早期公开记录";
  }
  filters.elements.type.append(...[...new Set(records.map((item) => item.outcome))].sort().map((value) => new Option(value, value)));

  function render() {
    const terms = filters.elements.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const status = filters.elements.type.value;
    const matching = records.filter((item) => (!status || item.outcome === status) &&
      terms.every((term) => [item.title, item.summary, item.name, item.outcome]
        .join(" ").toLowerCase().includes(term)));
    $("#result-count").textContent = matching.length + (historic ? " 条记录" : " 块碑");
    const content = document.createDocumentFragment();
    more.hidden = true;
    if (matching.length && view === "causes") {
      const groups = new Map();
      for (const item of matching) {
        const label = item.outcome;
        if (!groups.has(label)) groups.set(label, []);
        groups.get(label).push(item);
      }
      const panel = element("section", "cause-list");
      for (const [label, items] of [...groups].sort((a, b) => b[1].length - a[1].length)) {
        const toggle = element("button", "cause-row");
        toggle.type = "button";
        toggle.setAttribute("aria-expanded", String(cause === label));
        toggle.append(element("span", "", label), element("strong", "", items.length + " 块碑"), element("span", "arrow", cause === label ? "−" : "+"));
        toggle.addEventListener("click", () => {
          cause = cause === label ? "" : label;
          render();
          [...results.querySelectorAll(".cause-row")].find((button) => button.firstChild.textContent === label)?.focus();
        });
        panel.append(toggle);
        if (cause === label) panel.append(...items.map(row));
      }
      content.append(panel);
    } else if (matching.length) {
      content.append(...matching.slice(0, limit).map(row));
      more.hidden = matching.length <= limit;
    } else {
      content.append(element("p", "empty", "这块地还空着。"));
    }
    results.replaceChildren(content);
  }

  filters.addEventListener("submit", (event) => event.preventDefault());
  filters.addEventListener("input", () => {
    limit = 24;
    cause = "";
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
  container.append(link("← 返回碑林", item?.url ? "./archive.html?view=reports" : "./archive.html", "back"));
  if (!item) {
    container.append(element("h1", "", "这块碑没找到。"));
    return;
  }
  document.title = item.title + " · FuckClaude";
  container.append(recordBody(item, false));
}

if (page === "wall") mountWall();
if (page === "archive") mountArchive();
if (page === "case") mountCase();
