import { createHash } from "node:crypto";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { build, transform } from "esbuild";
import { writeLocalizedPages } from "./seo.mjs";

const output = resolve(process.argv[2] || "public");
await mkdir(output, { recursive: true });

const [bundled, stylesheet] = await Promise.all([
  build({
    entryPoints: ["app.js"],
    bundle: true,
    splitting: true,
    format: "esm",
    minify: true,
    outdir: resolve(output, "assets"),
    entryNames: "[name]-[hash]",
    chunkNames: "[name]-[hash]",
    metafile: true,
  }),
  readFile("style.css", "utf8").then((css) => transform(css, { loader: "css", minify: true })),
]);

const entry = Object.entries(bundled.metafile.outputs)
  .find(([, metadata]) => metadata.entryPoint === "app.js")?.[0];
if (!entry) throw new Error("The application bundle entry point is missing.");
const app = "./assets/" + basename(entry);
const styleHash = createHash("sha256").update(stylesheet.code).digest("hex").slice(0, 12);
const style = "style-" + styleHash + ".css";

async function renderPage(file) {
  const html = await readFile(file, "utf8");
  return html
    .replace('src="./app.js"', 'src="' + app + '"')
    .replace('href="./style.css"', 'href="./' + style + '"');
}

await Promise.all([
  writeFile(resolve(output, style), stylesheet.code),
  cp("fonts", resolve(output, "fonts"), { recursive: true }),
  cp("docs/social.jpg", resolve(output, "social.jpg")),
  cp("game-art", resolve(output, "game-art"), { recursive: true }).then(async () => {
    const credits = await readFile("game-art/credits.html", "utf8");
    await writeFile(resolve(output, "game-art", "credits.html"), credits.replace('href="../style.css"', 'href="../' + style + '"'));
  }),
  ...["mark.svg", "wall-portraits-first.webp", "wall-portraits-later.webp", "shift-game.css"].map((file) =>
    cp(file, resolve(output, file))),
  renderPage("case.html").then((html) => writeFile(resolve(output, "case.html"), html)),
  writeLocalizedPages(output, renderPage),
]);
