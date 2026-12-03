import { translate } from "./locale-copy.js";

function preferredLanguage() {
  const requested = new URLSearchParams(location.search).get("lang");
  const fixed = document.documentElement.dataset.contentLanguage;
  if (fixed === "zh" || fixed === "en") return fixed;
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
export const t = (key, values) => translate(key, language, values);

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
  const alternate = document.documentElement.dataset.alternate;
  if (alternate) {
    const localized = new URL(alternate, document.baseURI);
    for (const [key, value] of target.searchParams) {
      if (key !== "lang") localized.searchParams.append(key, value);
    }
    localized.hash = target.hash;
    target.href = localized.href;
  } else {
    target.searchParams.set("lang", next);
  }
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

  const pageTitle = { wall: "homeTitle", archive: "epitaphs", case: "epitaphs", about: "about", guide: "guide" }[document.body.dataset.page];
  document.title = t(pageTitle);
}

export function keepLanguage(path) {
  const explicit = document.documentElement.dataset.contentLanguage || new URLSearchParams(location.search).get("lang");
  if (explicit !== "en" && explicit !== "zh") return path;
  const target = new URL(path, document.baseURI);
  if (document.documentElement.dataset.contentLanguage &&
      target.pathname.startsWith(new URL("./" + explicit + "/", document.baseURI).pathname)) return path;
  target.searchParams.set("lang", explicit);
  return target.href;
}
