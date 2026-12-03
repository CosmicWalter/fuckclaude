import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parse, parseFragment, serialize } from "parse5";
import { translate } from "../locale-copy.js";

const site = new URL("https://cosmicwalter.github.io/fuckclaude/");
const preview = new URL("social.jpg", site).href;
const languages = ["zh", "en"];
const localeTags = { zh: "zh-CN", en: "en" };
const pages = {
  "index.html": {
    title: "homeTitle",
    social: ["账号已超度｜Claude 封号哀悼墙", "Account Laid to Rest | A Claude Memorial Wall"],
    description: [
      "一座调侃 Anthropic Claude 账号封号与停用的黑碑。献花、看双语墓志铭、玩「达里奥返岗计划」，也可查看公开的 Claude 封号与申诉记录。",
      "An independent parody about Anthropic Claude account suspensions. Leave a flower, read fictional epitaphs, play Back to Baidu, or browse public Claude account hold and appeal reports.",
    ],
  },
  "archive.html": {
    title: "epitaphs",
    social: ["Claude 封号墓志铭｜账号已超度", "Claude Account Epitaphs | Account Laid to Rest"],
    description: [
      "浏览关于 Anthropic Claude 账号封号的双语戏仿墓志铭，按退场时间或死因翻阅，也可以随机抽一块碑。",
      "Browse a bilingual collection of satirical epitaphs about Anthropic Claude account holds. Sort by cause, read the latest, or draw a random epitaph.",
    ],
  },
  "about.html": {
    title: "about",
    social: ["关于 Claude 封号哀悼墙", "About the Claude Account Memorial Wall"],
    description: [
      "「账号已超度」是一个围绕 Anthropic Claude 封号、申诉和客服体验的独立戏仿项目。这里有项目说明、素材来源和官方申诉链接。",
      "About Account Laid to Rest, an independent parody about Claude bans, appeals and customer support. Includes asset credits and Anthropic’s official appeal guidance.",
    ],
  },
  "claude-account-suspension.html": {
    title: "guide",
    social: ["Claude 封号与申诉记录｜Anthropic 账号限制", "Claude Account Suspensions and Appeals | Public Reports"],
    description: [
      "Claude 账号被封或显示 Account on Hold？查阅公开案例、Anthropic 官方申诉入口、数据导出和支持地区政策。包含身份核验、退款和二次暂停案例。",
      "What to check when Claude says Account on Hold. Read first-hand suspension and refund reports, and find official Anthropic appeal, data export and supported regions information.",
    ],
  },
};

function url(file, language) {
  return new URL(language + "/" + (file === "index.html" ? "" : file), site).href;
}

function counterpart(file, language) {
  return "./" + language + "/" + (file === "index.html" ? "" : file);
}

function attribute(node, name) {
  return node.attrs?.find((attr) => attr.name === name)?.value;
}

function setAttribute(node, name, value) {
  const attr = node.attrs.find((item) => item.name === name);
  if (attr) attr.value = value;
  else node.attrs.push({ name, value });
}

function text(node, value) {
  node.childNodes = [{ nodeName: "#text", value, parentNode: node }];
}

function append(parent, markup) {
  for (const node of parseFragment(markup).childNodes) {
    node.parentNode = parent;
    parent.childNodes.push(node);
  }
}

function walk(node, visit) {
  visit(node);
  for (const child of node.childNodes ?? []) walk(child, visit);
}

function escape(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function pageMarkup(html, file, language, fixed) {
  const document = parse(html);
  const root = document.childNodes.find((node) => node.tagName === "html");
  const head = root.childNodes.find((node) => node.tagName === "head");
  const other = language === "zh" ? "en" : "zh";
  setAttribute(root, "lang", localeTags[language]);
  if (fixed) {
    setAttribute(root, "data-content-language", language);
    setAttribute(root, "data-alternate", counterpart(file, other));
    const base = parseFragment('<base href="../">').childNodes[0];
    base.parentNode = head;
    const charset = head.childNodes.findIndex((node) => node.tagName === "meta" && attribute(node, "charset"));
    head.childNodes.splice(charset + 1, 0, base);
  }

  const meta = pages[file];
  const title = translate(meta.title, language);
  const index = Number(language === "en");
  const description = meta.description[index];
  const canonical = url(file, language);

  walk(root, (node) => {
    if (node.tagName === "title") text(node, title);
    if (node.tagName === "meta" && attribute(node, "name") === "description") {
      setAttribute(node, "content", description);
    }
    for (const [from, to] of [["data-label", "aria-label"], ["data-placeholder", "placeholder"]]) {
      const key = attribute(node, from);
      if (key) setAttribute(node, to, translate(key, language));
    }
    const key = attribute(node, "data-copy");
    if (key) text(node, translate(key, language));

    if (node.tagName !== "a") return;
    const href = attribute(node, "href") || "";
    if (attribute(node, "id") === "locale-toggle") {
      text(node, other === "en" ? "EN" : "中文");
      setAttribute(node, "href", counterpart(file, other));
      setAttribute(node, "lang", localeTags[other]);
      setAttribute(node, "hreflang", localeTags[other]);
      return;
    }
    if (!fixed || !href.startsWith("./")) return;
    const relevant = href.slice(2).split(/[?#]/)[0];
    if (!relevant || pages[relevant]) setAttribute(node, "href", "./" + language + "/" + href.slice(2));
  });

  if (!head.childNodes.some((node) => attribute(node, "name") === "description")) {
    append(head, `<meta name="description" content="${escape(description)}">`);
  }
  if (fixed && language === "en") {
    append(head, '<link rel="preload" href="./fonts/instrument-serif.woff2" as="font" type="font/woff2" crossorigin>');
  }
  const graph = [
    ["og:type", "website"], ["og:site_name", "账号已超度 / Account Laid to Rest"],
    ["og:title", meta.social[index]], ["og:description", description], ["og:url", canonical],
    ["og:locale", language === "zh" ? "zh_CN" : "en_US"], ["og:image", preview],
    ["og:image:width", "1200"], ["og:image:height", "630"],
    ["og:image:alt", language === "zh" ? "Claude 账号哀悼墙的黑色巨碑" : "The black monolith on the Claude account memorial wall"],
  ];
  append(head, `<link rel="canonical" href="${canonical}">
    ${languages.map((code) => `<link rel="alternate" hreflang="${localeTags[code]}" href="${url(file, code)}">`).join("\n")}
    <link rel="alternate" hreflang="x-default" href="${url(file, "zh")}">
    ${graph.map(([property, value]) => `<meta property="${property}" content="${escape(value)}">`).join("\n")}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="robots" content="index, follow, max-image-preview:large">`);

  return serialize(document);
}

export async function writeLocalizedPages(output, render) {
  await Promise.all(languages.map((code) => mkdir(resolve(output, code), { recursive: true })));
  await Promise.all(Object.keys(pages).map(async (file) => {
    const html = await render(file);
    await Promise.all([
      writeFile(resolve(output, file), pageMarkup(html, file, "zh", false)),
      ...languages.map((code) =>
        writeFile(resolve(output, code, file), pageMarkup(html, file, code, true))),
    ]);
  }));
  const rows = Object.keys(pages).flatMap((file) => languages.map((language) => `  <url>
    <loc>${url(file, language)}</loc>
    ${languages.map((code) => `<xhtml:link rel="alternate" hreflang="${localeTags[code]}" href="${url(file, code)}"/>`).join("\n    ")}
    <xhtml:link rel="alternate" hreflang="x-default" href="${url(file, "zh")}"/>
  </url>`));
  await writeFile(resolve(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${rows.join("\n")}
</urlset>
`);
}
