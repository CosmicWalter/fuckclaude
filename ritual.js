import { registerMourner } from "./mourners.js";

const bouquetPrefix = "fuckclaude:flower:";
const arrivedKey = "fuckclaude:flower-arrival";
let departing = false;

export function hasFlower(id) {
  try {
    return localStorage.getItem(bouquetPrefix + id) === "1";
  } catch {
    return false;
  }
}

export function leaveFlower(id) {
  try {
    localStorage.setItem(bouquetPrefix + id, "1");
  } catch {
    // The arrival receipt still works when persistent storage is unavailable.
  }
  return registerMourner();
}

export function flowerArrival(id) {
  try {
    if (sessionStorage.getItem(arrivedKey) !== id) return false;
    sessionStorage.removeItem(arrivedKey);
    return true;
  } catch {
    return false;
  }
}

export function connectRitual(tile, item, caption, intermission) {
  tile.addEventListener("click", async (event) => {
    if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    if (departing) return;
    departing = true;
    const recorded = leaveFlower(item.id);
    window.addEventListener("pageshow", function restore(event) {
      if (!event.persisted) return;
      departing = false;
      document.querySelector(".petal-portal")?.remove();
      window.removeEventListener("pageshow", restore);
    });
    try {
      sessionStorage.setItem(arrivedKey, item.id);
    } catch {
      // A blocked session store does not prevent following the link.
    }
    const shift = intermission?.();
    if (shift) await shift;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      recorded.then(() => location.assign(tile.href));
      return;
    }

    const bounds = tile.getBoundingClientRect();
    const portal = document.createElement("div");
    portal.className = "petal-portal";
    portal.style.setProperty("--start-x", bounds.left + bounds.width / 2 - innerWidth / 2 + "px");
    portal.style.setProperty("--start-y", bounds.top + bounds.height / 2 - innerHeight / 2 + "px");
    portal.setAttribute("aria-hidden", "true");
    const flower = document.createElement("div");
    flower.className = "portal-flower";
    for (let i = 0; i < 8; i += 1) {
      const petal = document.createElement("i");
      petal.style.setProperty("--angle", i * 45 + "deg");
      flower.append(petal);
    }
    const receipt = document.createElement("div");
    receipt.className = "portal-caption";
    receipt.textContent = caption;
    portal.append(flower, receipt);
    document.body.append(portal);
    const animation = new Promise((resolve) => setTimeout(resolve, 900));
    Promise.all([recorded, animation]).then(() => location.assign(tile.href));
  });
}
