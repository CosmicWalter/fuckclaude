// A deterministic landscape so the monument can extend without loading imagery.
export function mountTerrain(canvas) {
  const context = canvas.getContext("2d");
  if (!context) return;

  function draw() {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(devicePixelRatio, 1.5);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width === pixelWidth && canvas.height === pixelHeight && drawn) return;
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
    drawn = true;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const horizon = Math.min(height * .62, 355);
    let seed = 3172;
    const random = () => {
      seed = Math.imul(1664525, seed) + 1013904223 | 0;
      return (seed >>> 0) / 4294967296;
    };

    const sky = context.createLinearGradient(0, 0, 0, horizon + 60);
    sky.addColorStop(0, "#101012");
    sky.addColorStop(.32, "#1b191d");
    sky.addColorStop(.73, "#5d403c");
    sky.addColorStop(.98, "#ae7355");
    sky.addColorStop(1, "#9a624a");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * .24, horizon - 8, 6, width * .24, horizon, width * .43);
    glow.addColorStop(0, "#ed9b62a0");
    glow.addColorStop(.33, "#9e523c46");
    glow.addColorStop(1, "#1e171a00");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, horizon + 40);

    for (let i = 0; i < 240; i += 1) {
      const x = random() * width;
      const y = random() * horizon * .76;
      context.fillStyle = "rgba(235,213,199," + ((1 - y / horizon) * random() * .57) + ")";
      context.fillRect(x, y, random() > .96 ? 1.5 : .7, .75);
    }

    // Occlude the upper half of the sun with a ridge, keeping the light low.
    const sun = Math.max(6, Math.min(22, width / 53));
    context.fillStyle = "#eeb17c";
    context.beginPath();
    context.arc(width * .23, horizon - sun * .35, sun, 0, Math.PI * 2);
    context.fill();

    function ridge(baseY, color, stepSize, relief, offset) {
      context.beginPath();
      context.moveTo(0, height);
      for (let x = 0; x <= width + stepSize; x += stepSize) {
        const wave = Math.sin((x / width + offset) * 11) * .45 + Math.sin((x / width + offset) * 27) * .17;
        const y = baseY - (wave + random() * .45) * relief;
        context.lineTo(x, y);
      }
      context.lineTo(width, height);
      context.closePath();
      context.fillStyle = color;
      context.fill();
    }

    ridge(horizon + 5, "#704c42", 17, 58, .07);
    ridge(horizon + 19, "#4e3735", 22, 48, .34);
    ridge(horizon + 43, "#38292b", 26, 67, .55);
    ridge(horizon + 65, "#282126", 30, 61, .85);

    const foreground = context.createLinearGradient(0, horizon + 45, 0, height);
    foreground.addColorStop(0, "#19151700");
    foreground.addColorStop(1, "#0c0b0d");
    context.fillStyle = foreground;
    context.fillRect(0, horizon + 42, width, height - horizon - 42);

    for (let i = 0; i < 1700; i += 1) {
      const x = random() * width;
      const y = horizon + 25 + random() * Math.max(1, height - horizon - 25);
      const spread = (y - horizon) / height;
      context.fillStyle = i % 3 ? "#b9907316" : "#07060846";
      context.fillRect(x, y, 1 + random() * 9 * spread, .6 + spread);
    }
  }

  let drawn = false;
  let queued = false;
  const observer = new ResizeObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  });
  observer.observe(canvas);
}
