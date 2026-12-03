const initialCount = 12_006;
const api = "https://abacus.jasoncameron.dev";
const counter = "cosmicwalter.github.io/fuckclaude-mourners-v1";
const countedKey = "fuckclaude:mourner:v1";
const totalKey = "fuckclaude:mourners-total:v1";
const format = new Intl.NumberFormat("en-US");
let countedHere = false;
let pending;

function stored(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // The count can still be read and updated for this visit.
  }
}

function latestTotal() {
  const saved = Number(stored(totalKey));
  return Number.isSafeInteger(saved) && saved >= initialCount ? saved : initialCount;
}

function showTotal(total) {
  const label = document.querySelector("#mourner-count");
  if (label) label.textContent = format.format(total);
}

async function request(operation) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 1800);
  try {
    const response = await fetch(api + "/" + operation + "/" + counter, {
      cache: "no-store",
      keepalive: operation === "hit",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (operation === "get" && response.status === 404) return 0;
    if (!response.ok) return undefined;
    const { value } = await response.json();
    if (Number.isSafeInteger(value) && value >= 0 && value <= Number.MAX_SAFE_INTEGER - initialCount) {
      return value;
    }
  } catch {
    // A network error leaves the latest confirmed count intact.
  } finally {
    clearTimeout(timeout);
  }
}

function updateTotal(value) {
  if (value === undefined) return;
  const total = Math.max(latestTotal(), initialCount + value);
  save(totalKey, total);
  showTotal(total);
}

async function countFirstFlower() {
  if (countedHere || stored(countedKey) === "1") return;
  const value = await request("hit");
  if (value === undefined) return;
  countedHere = true;
  save(countedKey, "1");
  updateTotal(value);
}

export function registerMourner() {
  if (!pending) {
    const operation = navigator.locks
      ? navigator.locks.request(countedKey, countFirstFlower)
      : countFirstFlower();
    pending = operation.catch(() => {}).finally(() => { pending = undefined; });
  }
  return pending;
}

export function mountMournerCount() {
  showTotal(latestTotal());
  const refresh = async () => {
    if (!document.hidden) updateTotal(await request("get"));
  };
  refresh();
  setInterval(refresh, 60_000);
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("pageshow", (event) => { if (event.persisted) refresh(); });
  window.addEventListener("storage", (event) => {
    if (event.key === totalKey) showTotal(latestTotal());
  });
}
