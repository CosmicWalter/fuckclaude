import { seededRandom, shuffledIndices } from "./seed.js";

const cellSize = 48;
const palette = [
  ["#162d35", "#79dfbb", "#d2fff5"],
  ["#30223f", "#cbb1ff", "#f7ddeb"],
  ["#342319", "#faa96e", "#ffe2ae"],
  ["#233152", "#80aeff", "#ebf0ff"],
  ["#35232c", "#f595af", "#ffdbe7"],
  ["#12352c", "#95d06f", "#dcfbbf"],
  ["#3c3020", "#f7ce72", "#fff0c3"],
  ["#273136", "#b1c5c5", "#e8eeed"],
  ["#252140", "#a2a1f3", "#f2deff"],
];

export const presetAvatarCount = 250;
const batchSize = 50;
const photosPerBatch = 16;
const photoBatches = new Map();
const photoOrders = new Map();
const newPhotoOrder = shuffledIndices(50, 21887);

export function avatarAt(position) {
  if (position < 0) {
    const added = -position - 1;
    const offset = added % 5;
    if (offset === 1 || offset === 3) {
      const rank = Math.floor(added / 5) * 2 + (offset === 3 ? 1 : 0);
      return { kind: "photo", index: newPhotoOrder[rank % newPhotoOrder.length] };
    }
    return { kind: "developer", seed: added + 113701, style: added % badges.length };
  }
  if (position >= presetAvatarCount) {
    const extra = position - presetAvatarCount;
    const batch = Math.floor(extra / batchSize);
    if (!photoBatches.has(batch)) {
      const slots = shuffledIndices(batchSize, batch + 80917).slice(0, photosPerBatch);
      slots.sort((first, second) => first - second);
      photoBatches.set(batch, new Map(slots.map((slot, rank) => [slot, rank])));
    }
    const rank = photoBatches.get(batch).get(extra % batchSize);
    if (rank !== undefined) {
      const sequence = batch * photosPerBatch + rank;
      const cycle = Math.floor(sequence / 100);
      if (!photoOrders.has(cycle)) photoOrders.set(cycle, shuffledIndices(100, cycle + 402891));
      return { kind: "photo", index: photoOrders.get(cycle)[sequence % 100] };
    }
    return { kind: "seeded", seed: Math.imul(position + 1, 2654435761) >>> 0 };
  }
  const group = Math.floor(position / 5);
  const offset = position % 5;
  if (offset === 1 || offset === 3) {
    const index = group * 2 + (offset === 3 ? 1 : 0);
    return { kind: "photo", index };
  }
  const index = group * 3 + offset / 2;
  return { kind: "developer", seed: index + 7_137, style: index % badges.length };
}

function identicon(ctx, random, ink, highlight) {
  for (let row = 0; row < 5; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      if (random() < .46 && (row !== 2 || col !== 2)) continue;
      ctx.fillStyle = random() < .16 ? highlight : ink;
      ctx.fillRect(9 + col * 6, 9 + row * 6, 5, 5);
      ctx.fillRect(9 + (4 - col) * 6, 9 + row * 6, 5, 5);
    }
  }
}

function terminal(ctx, random, ink, highlight) {
  ctx.fillStyle = "#0c1218";
  ctx.fillRect(5, 8, 38, 32);
  ctx.strokeStyle = ink;
  ctx.strokeRect(5.5, 8.5, 37, 31);
  ctx.fillStyle = ink;
  for (let dot = 0; dot < 3; dot += 1) ctx.fillRect(9 + dot * 4, 12, 2, 2);
  ctx.strokeStyle = highlight;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(13, 21);
  ctx.lineTo(21, 27);
  ctx.lineTo(13, 33);
  ctx.stroke();
  ctx.fillStyle = highlight;
  ctx.fillRect(25, 31, random() < .5 ? 7 : 10, 2);
}

function robot(ctx, random, ink, highlight) {
  ctx.fillStyle = ink;
  ctx.fillRect(22, 8, 4, 11);
  ctx.fillRect(20, 7, 8, 3);
  ctx.fillRect(9, 17, 30, 19);
  ctx.fillRect(6, 22, 5, 10);
  ctx.fillRect(37, 22, 5, 10);
  ctx.fillRect(15, 37, 18, 3);
  ctx.fillStyle = "#101419";
  ctx.fillRect(12, 20, 24, 11);
  ctx.fillStyle = highlight;
  const eyeY = random() < .5 ? 23 : 24;
  ctx.fillRect(15, eyeY, 5, 3);
  ctx.fillRect(28, eyeY, 5, 3);
  if (random() > .5) ctx.fillRect(21, 33, 6, 2);
}

function pixelCat(ctx, random, ink, highlight) {
  ctx.fillStyle = ink;
  for (const [x, y, width, height] of [[10, 10, 5, 12], [33, 10, 5, 12], [15, 15, 18, 4], [9, 19, 30, 13], [12, 32, 24, 5], [17, 37, 14, 3]]) {
    ctx.fillRect(x, y, width, height);
  }
  ctx.fillStyle = "#131119";
  ctx.fillRect(15, 23, 5, 4);
  ctx.fillRect(28, 23, random() < .6 ? 5 : 7, 4);
  ctx.fillStyle = highlight;
  ctx.fillRect(22, 28, 4, 3);
  ctx.fillRect(8, 30, 7, 2);
  ctx.fillRect(33, 30, 7, 2);
}

function orbital(ctx, random, ink, highlight) {
  ctx.save();
  ctx.translate(24, 24);
  ctx.rotate(-.15 - random() * .8);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(17, -1, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function mountains(ctx, random, ink, highlight) {
  const peak = 17 + Math.floor(random() * 11);
  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.arc(9 + random() * 26, 12 + random() * 4, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.moveTo(3, 37);
  ctx.lineTo(peak, 13);
  ctx.lineTo(peak + 9, 25);
  ctx.lineTo(34, 20);
  ctx.lineTo(45, 37);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#111521b0";
  ctx.fillRect(4, 34, 40, 7);
}

function crystal(ctx, random, ink, highlight) {
  const x = 20 + random() * 8;
  const y = 15 + random() * 9;
  const path = (points, fill) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    points.forEach(([px, py], index) => index ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
    ctx.closePath();
    ctx.fill();
  };
  path([[24, 5], [40, y], [24, 45], [8, y]], ink);
  path([[24, 5], [40, y], [x, 28], [8, y]], highlight);
  path([[40, y], [24, 45], [x, 28]], "#19132188");
}

function waveform(ctx, random, ink, highlight) {
  const height = 8 + random() * 22;
  for (let i = 0; i < 9; i += 1) {
    const bar = 3 + Math.round(random() * height);
    ctx.fillStyle = i % 3 === 0 ? highlight : ink;
    ctx.fillRect(7 + i * 4, 23 - Math.floor(bar / 2), 2, bar);
  }
  ctx.fillStyle = highlight;
  ctx.fillRect(8, 40, 11 + random() * 18, 2);
}

function circuit(ctx, random, ink, highlight) {
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 9 + row * 8;
    const end = 26 + random() * 13;
    const bend = 13 + random() * 12;
    const gap = random() < .5 ? 5 : -5;
    ctx.beginPath();
    ctx.moveTo(7, y);
    ctx.lineTo(bend, y);
    ctx.lineTo(bend + 4, y + gap);
    ctx.lineTo(end, y + gap);
    ctx.stroke();
    ctx.fillStyle = highlight;
    ctx.fillRect(end - 2, y + gap - 2, 4, 4);
  }
}

function moon(ctx, random, ink, highlight) {
  const radius = 12 + random() * 5;
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.arc(24, 24, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#12172485";
  for (let i = 0; i < 5; i += 1) {
    const angle = random() * Math.PI * 2;
    const distance = radius * .65 * random();
    ctx.beginPath();
    ctx.arc(24 + Math.cos(angle) * distance, 24 + Math.sin(angle) * distance, 1 + random() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = highlight;
  ctx.fillRect(37, 8, 2, 2);
  ctx.fillRect(8, 37, 2, 2);
}

function signal(ctx, random, ink, highlight) {
  ctx.translate(24, 24);
  ctx.rotate(random() * Math.PI * 2);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 3; i += 1) {
    const turn = i * .65 + random() * .3;
    ctx.beginPath();
    ctx.arc(0, 0, 6 + i * 5, turn, turn + Math.PI * (1 + random() * .7));
    ctx.stroke();
  }
  ctx.fillStyle = highlight;
  ctx.fillRect(-2, -2, 4, 4);
}

function tilework(ctx, random, ink, highlight) {
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const color = random();
      if (color < .28) continue;
      const x = 5 + col * 10;
      const y = 5 + row * 10;
      ctx.fillStyle = color < .65 ? ink : highlight;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 9, y + (random() < .5 ? 0 : 9));
      ctx.lineTo(x + (random() < .5 ? 0 : 9), y + 9);
      ctx.fill();
    }
  }
}

const badges = [identicon, terminal, robot, pixelCat, orbital, mountains, crystal, waveform, circuit, moon, signal, tilework];

function paint(canvas, avatar) {
  const random = seededRandom(avatar.seed);
  const fallback = palette[Math.floor(random() * palette.length)];
  const hue = Math.floor(random() * 360);
  const [background, ink, highlight] = avatar.kind === "seeded"
    ? [`hsl(${hue} 28% 17%)`, `hsl(${(hue + 28) % 360} 67% 63%)`, `hsl(${(hue + 78) % 360} 78% 82%)`]
    : fallback;
  const style = avatar.style ?? Math.floor(random() * badges.length);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, cellSize, cellSize);
  ctx.fillStyle = "#fff1";
  for (let i = 0; i < 30; i += 1) {
    ctx.fillRect(Math.floor(random() * cellSize), Math.floor(random() * cellSize), 1, 1);
  }
  ctx.save();
  if (avatar.kind === "seeded") {
    const angle = (random() - .5) * .48;
    ctx.translate(24, 24);
    ctx.rotate(angle);
    ctx.translate(-24, -24);
  }
  badges[style](ctx, random, ink, highlight);
  ctx.restore();
  ctx.strokeStyle = "#ffffff22";
  ctx.strokeRect(.5, .5, cellSize - 1, cellSize - 1);
}

const visibleAvatars = new WeakMap();
let observer;

export function mountAvatar(element, avatar) {
  if (avatar.kind === "photo") {
    const index = avatar.index % 50;
    element.style.setProperty("--portrait-x", (index % 10) / 9 * 100 + "%");
    element.style.setProperty("--portrait-y", Math.floor(index / 10) * 25 + "%");
    element.classList.add("portrait-photo", avatar.index < 50 ? "portrait-first" : "portrait-later");
    return;
  }

  const canvas = document.createElement("canvas");
  const render = () => {
    canvas.width = cellSize;
    canvas.height = cellSize;
    paint(canvas, avatar);
    element.append(canvas);
  };
  if (!("IntersectionObserver" in window)) {
    render();
    return;
  }

  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const avatarNode = visibleAvatars.get(entry.target);
      if (entry.isIntersecting && !entry.target.firstElementChild) avatarNode.render();
      if (!entry.isIntersecting && entry.target.firstElementChild) {
        avatarNode.canvas.width = 0;
        avatarNode.canvas.height = 0;
        avatarNode.canvas.remove();
      }
    }
  }, { rootMargin: "550px" });
  visibleAvatars.set(element, { canvas, render });
  observer.observe(element);
}
