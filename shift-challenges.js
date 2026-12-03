export function node(tag, className = "", text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export const directions = [
  { key: "ArrowUp", symbol: "↑", x: 0, y: -1, wall: 1 },
  { key: "ArrowRight", symbol: "→", x: 1, y: 0, wall: 2 },
  { key: "ArrowDown", symbol: "↓", x: 0, y: 1, wall: 4 },
  { key: "ArrowLeft", symbol: "←", x: -1, y: 0, wall: 8 },
];

export function makeMaze(size, random) {
  const walls = new Array(size ** 2).fill(15);
  const visited = new Set([0]);
  const stack = [0];
  while (stack.length) {
    const cell = stack.at(-1);
    const choices = directions.flatMap((direction, index) => {
      const x = cell % size + direction.x;
      const y = Math.floor(cell / size) + direction.y;
      const target = y * size + x;
      return x >= 0 && x < size && y >= 0 && y < size && !visited.has(target)
        ? [{ index, target }] : [];
    });
    if (!choices.length) {
      stack.pop();
      continue;
    }
    const { index, target } = choices[Math.floor(random() * choices.length)];
    walls[cell] &= ~directions[index].wall;
    walls[target] &= ~directions[(index + 2) % 4].wall;
    visited.add(target);
    stack.push(target);
  }
  return walls;
}

function frameLoop(signal, callback) {
  let frame;
  const next = (time) => {
    if (signal.aborted) return;
    callback(time);
    if (!signal.aborted) frame = requestAnimationFrame(next);
  };
  frame = requestAnimationFrame(next);
  signal.addEventListener("abort", () => cancelAnimationFrame(frame), { once: true });
}

const arrowLabels = [["上", "Up"], ["右", "Right"], ["下", "Down"], ["左", "Left"]];

function keyHandler(dialog, signal, handler) {
  dialog.addEventListener("keydown", (event) => {
    if (!event.altKey && !event.ctrlKey && !event.metaKey && !event.repeat && handler(event.key)) event.preventDefault();
  }, { signal });
}

function clock({ board, controls, status, random, finish, signal, button, dialog, tr }) {
  const track = node("div", "shift-track");
  track.append(node("div", "shift-target"), node("div", "shift-needle"));
  board.append(track);
  const tap = button(tr("打卡", "Punch in"), stamp, "clock-tap");
  controls.append(tap);
  let position = 0;
  let zone = 0;
  let width = 0;
  let start;
  let speed;
  let hits = 0;
  let attempts = 0;

  function round() {
    width = .22 - hits * .025;
    zone = .12 + random() * .55;
    speed = 1300 - hits * 120 + random() * 400;
    start = undefined;
    position = 0;
    track.style.setProperty("--zone", zone * 100 + "%");
    track.style.setProperty("--zone-width", width * 100 + "%");
    status.textContent = tr(`准时 ${hits}/3 · 剩 ${6 - attempts} 次`, `On time ${hits}/3 · ${6 - attempts} tries left`);
  }

  function stamp() {
    if (signal.aborted) return;
    if (position >= zone && position <= zone + width) hits += 1;
    attempts += 1;
    if (hits === 3 || attempts === 6) finish(hits === 3);
    else round();
  }

  round();
  frameLoop(signal, (time) => {
    start ??= time;
    position = 1 - Math.abs(((time - start) / speed) % 2 - 1);
    track.style.setProperty("--needle", position * 100 + "%");
  });
  keyHandler(dialog, signal, (key) => {
    if (key !== " " || document.activeElement !== tap) return false;
    stamp();
    return true;
  });
  return tap;
}

function maze({ board, controls, status, random, finish, signal, button, dialog, tr, figure, logo }) {
  const size = 5;
  const grid = node("div", "shift-maze");
  const walls = makeMaze(size, random);
  const tiles = walls.map((wall) => {
    const tile = node("div", "shift-cell");
    for (const [index, side] of ["n", "e", "s", "w"].entries()) {
      if (wall & directions[index].wall) tile.classList.add("wall-" + side);
    }
    grid.append(tile);
    return tile;
  });
  const player = figure();
  let cell = 0;
  let steps = 0;
  tiles[0].append(player);
  tiles.at(-1).append(logo());
  board.append(grid);
  status.textContent = tr("去有 Logo 的门。", "Find the door with the logo.");

  function move(direction) {
    if (signal.aborted || walls[cell] & direction.wall) return;
    cell += direction.x + direction.y * size;
    tiles[cell].append(player);
    steps += 1;
    status.textContent = tr(`已绕行 ${steps} 格`, `${steps} steps through admin`);
    if (cell === walls.length - 1) finish(true);
  }

  const keys = directions.map((direction, index) => {
    const key = button(direction.symbol, () => move(direction), "direction-" + index);
    key.setAttribute("aria-label", tr(...arrowLabels[index]));
    controls.append(key);
    return key;
  });
  keyHandler(dialog, signal, (key) => {
    const direction = directions.find((entry) => entry.key === key);
    if (!direction) return false;
    move(direction);
    return true;
  });
  return keys[0];
}

function catchCards({ board, controls, status, random, finish, signal, button, dialog, tr, figure }) {
  const laneBoard = node("div", "shift-lanes");
  const player = figure();
  const card = node("span", "shift-card", "ID");
  laneBoard.append(player, card);
  board.append(laneBoard);
  let playerLane = 1;
  let cardLane;
  let delivered = 0;
  let caught = 0;
  let start;
  function select(lane) {
    playerLane = lane;
    laneBoard.style.setProperty("--player-lane", (lane + .5) * 100 / 3 + "%");
  }

  function drop() {
    cardLane = Math.floor(random() * 3);
    laneBoard.style.setProperty("--card-lane", (cardLane + .5) * 100 / 3 + "%");
    start = undefined;
    status.textContent = tr(`已接 ${caught}/4 · 投递 ${delivered}/7`, `Caught ${caught}/4 · delivered ${delivered}/7`);
  }

  const keys = ["←", "•", "→"].map((symbol, index) => {
    const key = button(symbol, () => select(index), "lane-" + index);
    key.setAttribute("aria-label", tr(["左通道", "中间通道", "右通道"][index], ["Left lane", "Center lane", "Right lane"][index]));
    controls.append(key);
    return key;
  });
  keyHandler(dialog, signal, (key) => {
    if (key !== "ArrowLeft" && key !== "ArrowRight") return false;
    select(Math.max(0, Math.min(2, playerLane + (key === "ArrowLeft" ? -1 : 1))));
    return true;
  });

  select(1);
  drop();
  frameLoop(signal, (time) => {
    start ??= time;
    const progress = Math.min(1, (time - start) / (1570 - delivered * 90));
    laneBoard.style.setProperty("--card-y", progress * 75 + "%");
    if (progress < 1) return;
    delivered += 1;
    if (cardLane === playerLane) caught += 1;
    if (caught === 4 || delivered === 7) finish(caught === 4);
    else drop();
  });
  return keys[1];
}

function memory({ board, controls, status, random, finish, signal, button, dialog, tr }) {
  const sequence = [];
  const screen = node("div", "shift-training", "—");
  screen.setAttribute("aria-live", "polite");
  board.append(screen);
  let entered = 0;
  let ready = false;
  let timer;

  function round() {
    sequence.push(Math.floor(random() * 4));
    ready = false;
    entered = 0;
    let shown = 0;
    status.textContent = tr("记住工单号。", "Memorize the ticket number.");
    const cue = () => {
      if (shown === sequence.length) {
        screen.textContent = "—";
        status.textContent = tr("按原顺序输入。", "Enter the digits in order.");
        ready = true;
        return;
      }
      screen.textContent = String(sequence[shown] + 1);
      shown += 1;
      timer = setTimeout(() => {
        screen.textContent = "·";
        timer = setTimeout(cue, 250);
      }, 590);
    };
    cue();
  }

  function enter(number) {
    if (!ready || signal.aborted) return;
    if (number !== sequence[entered]) {
      finish(false);
      return;
    }
    entered += 1;
    screen.textContent = "•".repeat(entered);
    if (entered !== sequence.length) return;
    ready = false;
    if (sequence.length === 4) finish(true);
    else timer = setTimeout(round, 430);
  }

  const keys = [0, 1, 2, 3].map((index) => {
    const key = button(String(index + 1), () => enter(index), "training-" + index);
    controls.append(key);
    return key;
  });
  keyHandler(dialog, signal, (key) => {
    if (!/^[1-4]$/.test(key)) return false;
    enter(Number(key) - 1);
    return true;
  });
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
  sequence.push(Math.floor(random() * 4));
  round();
  return keys[0];
}

export const challenges = [
  { id: "clock", title: ["卡点打卡", "Punch In on Time"], hint: ["等指针进绿区，打卡成功 3 次。", "Punch when the needle enters the green zone. Land three."], play: clock },
  { id: "maze", title: ["报销迷宫", "Reimbursement Maze"], hint: ["用方向键或下方按钮，把达里奥送到百度门口。", "Use the arrow keys or buttons to reach the Baidu door."], play: maze },
  { id: "cards", title: ["工牌补发", "Catch the Badges"], hint: ["切换左、中、右通道，接住 4 张工牌。", "Switch lanes with the arrows or buttons. Catch four badges."], play: catchCards },
  { id: "memory", title: ["强制培训", "Mandatory Training"], hint: ["记住屏幕上的数字，按顺序输入。培训会重复得越来越长。", "Repeat the digits in order. Training gets longer every round."], play: memory },
];
