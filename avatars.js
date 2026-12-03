import { seededRandom } from "./seed.js";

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

export function avatarAt(position) {
  if (position >= presetAvatarCount) {
    return { kind: "seeded", seed: position + 198_409 };
  }
  const group = Math.floor(position / 5);
  const offset = position % 5;
  if (offset === 1 || offset === 3) {
    const index = group * 2 + (offset === 3 ? 1 : 0);
    return { kind: "photo", index };
  }
  const index = group * 3 + offset / 2;
  return { kind: "developer", seed: index + 7_137, style: index % 5 };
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

const badges = [identicon, terminal, robot, pixelCat, orbital];

function paint(canvas, avatar) {
  const random = seededRandom(avatar.seed);
  const [background, ink, highlight] = palette[Math.floor(random() * palette.length)];
  const style = avatar.style ?? Math.floor(random() * badges.length);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, cellSize, cellSize);
  ctx.fillStyle = "#fff1";
  for (let i = 0; i < 30; i += 1) {
    ctx.fillRect(Math.floor(random() * cellSize), Math.floor(random() * cellSize), 1, 1);
  }
  badges[style](ctx, random, ink, highlight);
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
