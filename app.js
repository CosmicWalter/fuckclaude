import { allRecords, currentCount, formatCount, randomEpitaph, recordById, wallRecordAt } from "./memorial.js";
import { avatarAt, mountAvatar } from "./avatars.js";
import { mountTerrain } from "./terrain.js";
import { keepLanguage, language, localizePage, t } from "./locale.js";
import { mountMournerCount } from "./mourners.js";
import { connectRitual, flowerArrival, hasFlower, leaveFlower } from "./ritual.js";

const $ = (selector) => document.querySelector(selector);
const params = new URLSearchParams(location.search);
const historic = params.get("view") === "reports";
const page = document.body.dataset.page;
let activeShift;
localizePage();
for (const anchor of document.querySelectorAll('a[href^="./"]')) {
  anchor.href = keepLanguage(anchor.getAttribute("href"));
}

function maybeShift(chance) {
  if (activeShift || Math.random() >= chance) return undefined;
  activeShift = import("./shift-game.js")
    .then(({ playShift }) => playShift(language))
    .catch(() => {})
    .finally(() => { activeShift = undefined; });
  return activeShift;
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

async function findRecord(id) {
  if (!id) return undefined;
  let item = recordById(id);
  if (!item && /^(v2ex|github|reddit|x)-/.test(id)) {
    const { cases } = await import("./cases.js");
    item = cases.find((entry) => entry.id === id);
  }
  return item ? localized(item) : undefined;
}

function portrait(position) {
  const avatar = avatarAt(position);
  const image = element("span", "portrait");
  image.dataset.avatarKind = avatar.kind;
  image.setAttribute("aria-hidden", "true");
  mountAvatar(image, avatar);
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
    result.append(offering(item, newlyOffered), link(t("randomEpitaph") + " ↗", recordURL(randomEpitaph(item.id)), "text-link"));
  }
  return result;
}

function mountWall() {
  const wall = $("#wall");
  const more = $("#more");
  const arcade = $("#shift-arcade");
  const openedAt = Date.now();
  let displayed = 0;

  function addRecords(limit, reveal = false) {
    if (limit <= displayed) return;
    const batch = document.createDocumentFragment();
    for (let position = displayed; position < limit; position += 1) {
      const item = localized(wallRecordAt(position, openedAt));
      const tile = link("", recordURL(item), "plate");
      if (reveal) tile.classList.add("plate-reveal");
      tile.setAttribute("aria-label", t("profile", { item: item.name }));
      tile.append(portrait(item.avatarSlot), element("span", "serial", item.serial), element("span", "plate-signal"));
      connectRitual(tile, item, t("received"), () => maybeShift(.09));
      batch.append(tile);
    }
    wall.append(batch);
    displayed = limit;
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
  }

  const compact = matchMedia("(max-width: 620px)").matches;
  addRecords(compact ? 42 : 54);
  requestAnimationFrame(() => setTimeout(() => {
    addRecords(compact ? 70 : 108);
    mountMournerCount();
  }, 0));
  more.addEventListener("click", async () => {
    const shift = maybeShift(.16);
    if (shift) {
      more.disabled = true;
      await shift;
      more.disabled = false;
    }
    const firstNew = displayed;
    addRecords(displayed + 48, true);
    wall.children[firstNew]?.focus();
  });
  arcade.addEventListener("click", async () => {
    const shift = maybeShift(1);
    if (!shift) return;
    arcade.disabled = true;
    await shift;
    arcade.disabled = false;
    arcade.focus();
  });
  mountTerrain($("#terrain"));
  tick();
  setInterval(tick, 500);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) tick();
  });
  if (params.has("case")) {
    findRecord(params.get("case")).then((oldLink) => {
      if (oldLink) location.replace(recordURL(oldLink));
    });
  }
}

function row(item) {
  const byline = element("span", "archive-byline", item.name || item.platform);
  const title = element("div", "row-title");
  title.append(element("strong", "", item.title), element("small", "", item.summary));
  const itemLink = link("", recordURL(item), "archive-row");
  itemLink.append(byline, title, element("span", "status", item.outcome), element("span", "arrow", "↗"));
  return itemLink;
}

async function mountArchive() {
  const results = $("#results");
  const filters = $("#filters");
  const more = $("#archive-more");
  const randomLink = $("#random-epitaph");
  randomLink.hidden = historic;
  randomLink.href = recordURL(randomEpitaph());
  let records = allRecords().map(localized);
  if (historic) {
    const { cases } = await import("./cases.js");
    records = [...cases].sort((a, b) => b.date.localeCompare(a.date));
  }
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

async function mountCase() {
  const item = await findRecord(params.get("id"));
  const container = $("#case");
  const back = item?.url ? "./archive.html?view=reports" : "./";
  container.append(link(t(item?.url ? "backArchive" : "back"), keepLanguage(back), "back"));
  if (!item) {
    container.append(element("h1", "", t("missing")));
    return;
  }
  document.title = item.title;
  const arrived = flowerArrival(item.id);
  if (arrived) container.classList.add("arriving");
  container.append(recordBody(item, arrived));
}

if (page === "wall") mountWall();
if (page === "archive") mountArchive();
if (page === "case") mountCase();
