import { cases as reports } from "./cases.js";
import { allRecords, currentCount, formatCount, recordById } from "./memorial.js";
import { mountTerrain } from "./terrain.js";
import { keepLanguage, language, localizePage, t } from "./locale.js";
import { mountMournerCount } from "./mourners.js";
import { connectRitual, flowerArrival, hasFlower, leaveFlower } from "./ritual.js";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const historic = params.get("view") === "reports";
const page = document.body.dataset.page;
localizePage();
for (const anchor of document.querySelectorAll('a[href^="./"]')) {
  anchor.href = keepLanguage(anchor.getAttribute("href"));
}

function localized(item) {
  return language === "en" ? { ...item, ...item.en } : item;
}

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
  return keepLanguage("./case.html?id=" + encodeURIComponent(item.id));
}

function findRecord(id) {
  const item = recordById(id) || reports.find((entry) => entry.id === id);
  return item ? localized(item) : undefined;
}

function portrait(item) {
  const image = element("span", "portrait");
  image.style.setProperty("--portrait-x", (item.portrait % 10) / 9 * 100 + "%");
  image.style.setProperty("--portrait-y", Math.floor(item.portrait / 10) / 9 * 100 + "%");
  image.setAttribute("aria-hidden", "true");
  return image;
}

function offering(item, newlyOffered) {
  const note = element("p", "flower-note");
  const button = element("button", "button secondary", t("flower"));
  button.type = "button";
  button.addEventListener("click", () => {
    leaveFlower(item.id);
    renderOffer(true);
    note.querySelector(".flower-receipt").focus();
  });

  function renderOffer(offered) {
    if (offered) {
      const receipt = element("span", "flower-receipt", t("offeringNote"));
      receipt.tabIndex = -1;
      note.replaceChildren(element("span", "flower-symbol", "✳"), receipt);
    } else {
      note.replaceChildren(button);
    }
  }

  renderOffer(newlyOffered || hasFlower(item.id));
  return note;
}

function recordBody(item, newlyOffered) {
  const result = document.createDocumentFragment();
  const isReport = Boolean(item.url);
  result.append(element("p", "edition", isReport ? t("earlyReport") + " / " + item.platform : item.name + " / " + item.outcome));
  const title = element("h1", "", item.title);
  const summary = element("p", "record-summary", item.summary);
  if (isReport && language === "en") {
    title.lang = "zh-CN";
    summary.lang = "zh-CN";
  }
  result.append(title, summary);
  if (isReport) {
    const links = element("div", "record-links");
    links.append(link(t("original") + " ↗", item.url, "text-link"));
    if (item.followUp) links.append(link(t("followUp") + " ↗", item.followUp, "text-link"));
    result.append(links);
  } else {
    result.append(offering(item, newlyOffered));
  }
  return result;
}

function mountWall() {
  mountMournerCount();
  const wall = $("#wall");
  const more = $("#more");
  let records = allRecords().map(localized);
  let displayed = 0;

  function addRecords(limit) {
    const batch = records.slice(displayed, limit);
    for (const [index, item] of batch.entries()) {
      const tile = link("", recordURL(item), "plate");
      tile.style.setProperty("--delay", Math.min(index, 32) * 13 + "ms");
      tile.setAttribute("aria-label", t("profile", { item: item.name }));
      tile.append(portrait(item), element("span", "serial", item.serial), element("span", "plate-signal"));
      connectRitual(tile, item, t("received"));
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
    const updated = allRecords().map(localized);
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
  if (oldLink) location.replace(recordURL(oldLink));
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
  let records = historic ? [...reports].sort((a, b) => b.date.localeCompare(a.date)) : allRecords().map(localized);
  let view = "timeline";
  let limit = 24;
  let cause = "";

  if (historic) {
    $("#edition-label").textContent = t("earlyReport");
    $("#archive-title").textContent = t("earlyReports");
  }
  filters.elements.type.append(...[...new Set(records.map((item) => item.outcome))].sort().map((value) => new Option(value, value)));

  function render() {
    const terms = filters.elements.q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const status = filters.elements.type.value;
    const matching = records.filter((item) => (!status || item.outcome === status) &&
      terms.every((term) => [item.title, item.summary, item.name, item.outcome]
        .join(" ").toLowerCase().includes(term)));
    $("#result-count").textContent = t(historic ? "reports" : "stones", { count: matching.length });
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
        toggle.append(element("span", "", label), element("strong", "", t(historic ? "reports" : "stones", { count: items.length })), element("span", "arrow", cause === label ? "−" : "+"));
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
      content.append(element("p", "empty", t("vacant")));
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
    const updated = allRecords().map(localized);
    if (updated[0].id === records[0].id) return;
    records = updated;
    render();
  }, 15_000);
}

function mountCase() {
  const item = findRecord(params.get("id"));
  const container = $("#case");
  const back = item?.url ? "./archive.html?view=reports" : "./";
  container.append(link(t(item?.url ? "backArchive" : "back"), keepLanguage(back), "back"));
  if (!item) {
    container.append(element("h1", "", t("missing")));
    return;
  }
  document.title = item.title + " · FuckClaude";
  const arrived = flowerArrival(item.id);
  if (arrived) container.classList.add("arriving");
  container.append(recordBody(item, arrived));
}

if (page === "wall") mountWall();
if (page === "archive") mountArchive();
if (page === "case") mountCase();
