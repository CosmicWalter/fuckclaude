import { challenges, node } from "./shift-challenges.js";

const appearances = ["shift-badge", "shift-copy", "shift-crt", "shift-terminal"];
const faces = ["dario-a.webp", "dario-b.webp"];
const signs = ["wordmark.webp", "paw.webp", "cloud.webp"];
const assignments = [
  ["人已送达。日报请在今晚 11 点前提交。", "Delivery confirmed. Daily report due at 11 p.m."],
  ["工牌已激活。休假系统仍在建设中。", "Badge activated. The vacation portal is still under construction."],
  ["已分配工位。下一个会议讨论如何减少会议。", "Desk assigned. Next meeting: how to have fewer meetings."],
  ["好消息：报销通过。坏消息：请用原件再走一遍。", "Reimbursement approved. Please repeat the entire process with the originals."],
];
let previous;
let styles;

function loadStyles() {
  if (!styles) styles = new Promise((resolve, reject) => {
    const link = node("link");
    link.rel = "stylesheet";
    link.href = new URL("./shift-game.css", document.baseURI);
    const fail = () => {
      clearTimeout(timeout);
      link.remove();
      styles = undefined;
      reject(new Error("Arcade stylesheet unavailable"));
    };
    const timeout = setTimeout(fail, 3000);
    link.addEventListener("load", () => {
      clearTimeout(timeout);
      resolve();
    }, { once: true });
    link.addEventListener("error", fail, { once: true });
    document.head.append(link);
  });
  return styles;
}

function pick(items, random) {
  return items[Math.floor(random() * items.length)];
}

function picture(file, className, alt) {
  const image = node("img", className);
  image.src = new URL("./game-art/" + file, document.baseURI);
  image.alt = alt;
  image.decoding = "async";
  return image;
}

export async function playShift(language) {
  await loadStyles();
  const tr = (zh, en) => language === "zh" ? zh : en;
  const dialog = node("dialog", "shift-dialog");
  const title = node("h2", "", tr("达里奥返岗计划", "Operation: Back to Baidu"));
  title.id = "shift-title";
  dialog.setAttribute("aria-labelledby", title.id);
  const header = node("div", "shift-heading");
  const stage = node("div", "shift-stage");
  const footer = node("div", "shift-footer");
  const skip = node("button", "shift-skip", tr("跳过", "Skip"));
  skip.type = "button";
  skip.addEventListener("click", () => dialog.close());
  header.append(title, skip);
  footer.append(node("span", "", tr("虚构派遣单", "Fictional assignment")));
  dialog.append(header, stage, footer);
  let running;

  function newRound() {
    running?.abort();
    running = new AbortController();
    const { signal } = running;
    const random = Math.random;
    const candidates = challenges.filter((item) => item.id !== previous);
    const challenge = pick(candidates, random);
    previous = challenge.id;
    dialog.dataset.challenge = challenge.id;

    dialog.dataset.appearance = pick(appearances, random);
    const face = pick(faces, random);
    const sign = pick(signs, random);
    const figure = () => picture(face, "shift-dario", tr("达里奥", "Dario"));
    const logo = () => picture(sign, "shift-logo", tr("百度", "Baidu"));

    function button(text, action, name = "") {
      const element = node("button", "shift-button", text);
      element.type = "button";
      if (name) element.dataset.control = name;
      element.addEventListener("click", action, { signal: running.signal });
      return element;
    }

    function finish(won) {
      running.abort();
      running = new AbortController();
      dialog.dataset.result = won ? "success" : "failure";
      const result = node("div", "shift-result");
      const verdict = won
        ? tr("返岗成功", "Back on the job")
        : tr("返岗申请被退回", "Assignment returned");
      const note = won
        ? tr(...pick(assignments, random))
        : tr("退回理由：请点击重试查看退回理由。", "Reason: select Retry to view the reason for rejection.");
      const actions = node("div", "shift-actions");
      const retry = button(tr("再抽一关", "Draw another"), newRound, "reroll");
      const resume = button(tr("继续", "Continue"), () => dialog.close(), "continue");
      actions.append(retry, resume);
      result.append(node("h3", "", verdict), node("p", "", note), actions);
      stage.replaceChildren(result);
      resume.focus();
    }

    function start() {
      const board = node("div", "shift-board");
      const status = node("p", "shift-status");
      if (challenge.id !== "clock" && challenge.id !== "cards") status.setAttribute("aria-live", "polite");
      const controls = node("div", "shift-controls");
      ticket.classList.add("shift-ticket-small");
      stage.replaceChildren(ticket, node("h3", "", tr(...challenge.title)), board, status, controls);
      const focus = challenge.play({ board, controls, status, random, finish, signal, button, dialog, tr, figure, logo });
      if (!signal.aborted) focus?.focus();
    }

    delete dialog.dataset.result;
    const ticket = node("div", "shift-ticket");
    const arrow = node("span", "shift-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    ticket.append(figure(), arrow, logo());
    const startButton = button(tr("开始返岗", "Start the shift"), start, "start");
    stage.replaceChildren(
      ticket,
      node("h3", "", tr(...challenge.title)),
      node("p", "shift-instructions", tr(...challenge.hint)),
      startButton,
    );
    if (dialog.open) startButton.focus();
  }

  newRound();
  const closed = new Promise((resolve) => {
    dialog.addEventListener("close", () => {
      running?.abort();
      dialog.remove();
      resolve();
    }, { once: true });
  });
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('[data-control="start"]').focus();
  return closed;
}
