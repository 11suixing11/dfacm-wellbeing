import { build } from "esbuild";
import { createServer } from "node:http";
import { readFile, readdir, mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteRoot = path.resolve(process.env.DFACM_SITE_ROOT || path.join(root, "..", "dfacm"));
const siteUi = path.join(siteRoot, "plugin-dfacm-site-ui");
const requireSite = createRequire(path.join(siteUi, "package.json"));
const { loadDevelopmentDependency } = requireSite("./scripts/dependencies.cjs");
const nunjucks = loadDevelopmentDependency("nunjucks");
const previewLoader = new nunjucks.Loader();
previewLoader.getSource = (name) => name === "dfacm/compliance.html" ? { src: "", path: name, noCache: true } : null;
const templates = new nunjucks.Environment([
  previewLoader,
  new nunjucks.FileSystemLoader(path.join(siteUi, "templates")),
], { autoescape: true, noCache: true });
templates.addGlobal("typeof", (value) => typeof value);
const output = path.join(root, "build", "dfacm-wellbeing");
const cacheRoot = path.join(root, ".tmp-browser", "site-shell");
await mkdir(cacheRoot, { recursive: true });

let baseCss;
try {
  const response = await fetch("https://dfacm.xyz/wellbeing", { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Site shell: ${response.status}`);
  const markup = await response.text();
  const stylesheet = markup.match(/href="(\/theme-[^"<>]+\.css(?:\?[^"<>]*)?)"/);
  if (!stylesheet) throw new Error("Hydro stylesheet was not found");
  const cssResponse = await fetch(new URL(stylesheet[1], "https://dfacm.xyz"), { signal: AbortSignal.timeout(15000) });
  if (!cssResponse.ok) throw new Error(`Hydro stylesheet: ${cssResponse.status}`);
  baseCss = await cssResponse.text();
  await writeFile(path.join(cacheRoot, "hydro.css"), baseCss);
} catch (error) {
  baseCss = await readFile(path.join(cacheRoot, "hydro.css"), "utf8").catch(() => { throw error; });
  console.log("Using the previously downloaded public Hydro stylesheet.");
}

const remoteAssets = new Map();
baseCss = baseCss.replace(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g, (rule, value) => {
  if (value.startsWith("data:")) return rule;
  const asset = new URL(value, "https://dfacm.xyz/");
  if (asset.origin !== "https://dfacm.xyz") return rule;
  remoteAssets.set(asset.pathname, asset.href);
  return `url("${asset.pathname}${asset.search}${asset.hash}")`;
});
const brand = await build({ entryPoints: [path.join(siteUi, "features/site/frontend/brand.css")], bundle: true, write: false, minify: true, loader: { ".woff2": "dataurl" } });
const sharedStyles = brand.outputFiles[0].text;
const appearanceStyles = await readFile(path.join(siteUi, "public/dfacm-appearance.css"), "utf8");
const template = await readFile(path.join(output, "templates/dfacm_wellbeing.html"), "utf8");
const stationContent = template.split("{% block content %}")[1]?.split("{% endblock %}")[0];
if (!stationContent) throw new Error("Missing station content block");

const localAssets = new Map([
  ["/preview/hydro.css", { body: baseCss, type: "text/css; charset=utf-8" }],
  ["/preview/site.css", { body: sharedStyles + appearanceStyles, type: "text/css; charset=utf-8" }],
]);
for (const filename of await readdir(path.join(output, "public"))) {
  if (/^[a-zA-Z0-9_-]+\.(js|css)$/.test(filename)) localAssets.set(`/wellbeing/assets/${filename}`, {
    body: await readFile(path.join(output, "public", filename)),
    type: filename.endsWith(".css") ? "text/css; charset=utf-8" : "application/javascript; charset=utf-8",
  });
}
for (const [url, filename, type] of [
  ["/logo.png", "logo.png", "image/png"],
  ["/favicon-tab-v2.svg", "favicon-tab-v2.svg", "image/svg+xml"],
  ["/swpu-display.woff2", "swpu-display.woff2", "font/woff2"],
  ["/swpu-mono.woff2", "swpu-mono.woff2", "font/woff2"],
  ["/appearance/assets/sunrise-v2.webp", "backgrounds/sunrise-v2.webp", "image/webp"],
]) localAssets.set(url, { body: await readFile(path.join(siteUi, "public", filename)), type });

const routes = { homepage: "/", training_main: "/training", dfacm_wellbeing: "/wellbeing", problem_main: "https://dfacm.xyz/p", dfacm_ai_projects: "https://dfacm.xyz/ai/projects", swpu_calendar: "https://dfacm.xyz/calendar", discussion_main: "https://dfacm.xyz/discuss", swpu_workbench: "https://dfacm.xyz/workbench", record_main: "https://dfacm.xyz/record", wiki_about: "https://dfacm.xyz/about", wiki_help: "https://dfacm.xyz/wiki/help", status: "https://dfacm.xyz/status", user_login: "https://dfacm.xyz/reg?tab=pwd", user_register: "https://dfacm.xyz/reg", dfacm_appearance: "https://dfacm.xyz/appearance" };
function url(name, ...values) {
  const options = Object.assign({}, ...values.filter((value) => value && typeof value === "object"));
  const target = new URL(routes[name] || `https://dfacm.xyz/${name}`, "http://127.0.0.1");
  for (const [key, value] of Object.entries(options.query || {})) target.searchParams.set(key, String(value));
  return target.origin === "http://127.0.0.1" ? target.pathname + target.search : target.href;
}
const navigation = [
  ["training_main", "算法训练"], ["dfacm_ai_projects", "AI 项目"], ["swpu_calendar", "赛事日历"], ["discussion_main", "社区"], ["dfacm_wellbeing", "选手休息站"],
].map(([name, displayName]) => ({ name, displayName, args: {}, checker: () => true }));
const translations = { Login: "登录", "Sign Up": "注册", "Judging Queue": "评测队列", "Service Status": "服务状态", "Terms of Service": "服务条款", "Copyright Complaint": "版权申诉", "Legacy mode": "兼容模式", Theme: "主题", Light: "浅色", Dark: "深色" };
const baseContext = {
  _: (value) => translations[value] || value, url, theme: "light", process: { env: {} }, Date,
  global: { Hydro: { version: { hydrooj: "5.0.7" } } },
  ctx: { setting: { get: () => "/logo.png" } },
  handler: { user: { hasPriv: (privilege) => privilege === 2 }, domain: { ui: {} }, session: {}, args: { __start: Date.now() } },
  PRIV: { PRIV_USER_PROFILE: 1, PRIV_REGISTER_USER: 2 },
  model: { system: { get: (key) => key === "server.login" ? true : key === "server.pro" ? false : "" }, setting: { SETTINGS_BY_KEY: { viewLang: { range: { zh: "简体中文" } } } } },
  ui: { getNodes: () => navigation },
};
const previewScript = `
function applyPreviewTheme(theme) {
  document.documentElement.classList.toggle('theme--dark', theme === 'dark');
  document.documentElement.classList.toggle('theme--light', theme !== 'dark');
  document.documentElement.dataset.mantineColorScheme = theme;
}
try { applyPreviewTheme(localStorage.getItem('swpu-theme') || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light')); } catch {}
document.addEventListener('click', event => {
  if (event.target.closest('#preview-theme')) {
    const theme = document.documentElement.classList.contains('theme--dark') ? 'light' : 'dark';
    applyPreviewTheme(theme); try { localStorage.setItem('swpu-theme', theme); } catch {}
  }
  const toggle = event.target.closest('.header__hamburger, .slideout-overlay');
  if (toggle) {
    const open = document.documentElement.classList.toggle('slideout-open');
    document.querySelector('.header__hamburger')?.setAttribute('aria-expanded', String(open));
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  document.documentElement.classList.remove('slideout-open');
  document.querySelector('.header__hamburger')?.setAttribute('aria-expanded', 'false');
});`;

function shell(content, pageName, title) {
  const context = { ...baseContext, page_name: pageName };
  return `<!doctype html><html lang="zh-CN" class="layout--basic theme--light page--${pageName} hasjs" data-mantine-color-scheme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} · d&f算法网 · 本地预览</title><link rel="icon" href="/favicon-tab-v2.svg"><link rel="stylesheet" href="/preview/hydro.css"><link rel="stylesheet" href="/preview/site.css">${templates.render("dfacm/fonts.html", context)}<style>.preview-label{position:fixed;right:12px;bottom:12px;z-index:1000;display:flex;align-items:center;gap:8px;border:1px solid var(--df-line);border-radius:12px;padding:6px 12px;background:var(--df-surface);color:var(--df-muted);font:12px system-ui;box-shadow:0 2px 12px #0001}.preview-label button{min-height:36px;min-width:44px;border:1px solid var(--df-line);border-radius:8px;color:var(--df-text);background:var(--df-soft);cursor:pointer}.preview-demo{padding:24px}.preview-demo p{margin-block:12px}.preview-demo a{display:inline-flex;align-items:center;min-height:44px}.preview-mobile-actions{display:none}@media(max-width:600px){.preview-mobile-actions{display:block;padding:16px}.slideout-open #menu{transform:none;visibility:visible;display:block}.slideout-open .slideout-overlay{display:block;position:fixed;inset:0;background:#0006;z-index:99}.slideout-open #menu{z-index:100}.preview-label{font-size:10px;bottom:6px;right:6px}}</style></head><body><div id="panel" class="slideout-panel" data-dfacm-background="sunrise">${templates.render("partials/header_mobile.html", context)}${templates.render("dfacm/nav.html", context)}<main class="main dfacm-main" id="dfacm-main" tabindex="-1">${content}</main>${templates.render("dfacm/footer.html", context)}</div><div class="slideout-overlay"></div><aside class="preview-label" aria-label="预览说明">本地主站嵌入预览 · 未连接账号与评测<button type="button" id="preview-theme" aria-label="切换预览主题">◐</button></aside><script>${previewScript}</script></body></html>`;
}

async function handleRequest(request, response) {
  const target = new URL(request.url, "http://127.0.0.1");
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "no-store");
  function send(status, type, body) { response.writeHead(status, { "Content-Type": type }); response.end(request.method === "HEAD" ? undefined : body); }
  if (!["GET", "HEAD"].includes(request.method)) return send(405, "text/plain; charset=utf-8", "Read-only local preview");
  const asset = localAssets.get(target.pathname);
  if (asset) return send(200, asset.type, asset.body);
  if (remoteAssets.has(target.pathname)) {
    try {
      const remote = await fetch(remoteAssets.get(target.pathname), { signal: AbortSignal.timeout(15000) });
      if (!remote.ok) return send(502, "text/plain", "Public asset unavailable");
      const cached = { body: Buffer.from(await remote.arrayBuffer()), type: remote.headers.get("content-type") || "application/octet-stream" };
      localAssets.set(target.pathname, cached);
      return send(200, cached.type, cached.body);
    } catch { return send(502, "text/plain", "Public asset unavailable"); }
  }
  if (["/", "/wellbeing", "/wellbeing/"].includes(target.pathname)) return send(200, "text/html; charset=utf-8", shell(stationContent, "dfacm_wellbeing", "选手休息站"));
  if (["/training", "/p/P1001"].includes(target.pathname)) {
    const entry = templates.renderString('{% import "dfacm/wellbeing_entry.html" as wellbeing with context %}{{ wellbeing.render(return_path) }}', { ...baseContext, return_path: target.pathname + target.search + target.hash });
    const heading = target.pathname === "/training" ? "训练路线" : "P1001 · 整数求和";
    const sample = target.pathname === "/training" ? '<p>这里演示训练页面与休息站的衔接，未载入真实账号进度。</p><a href="/p/P1001?training=demo&amp;trainingNode=1#statement">打开一道本地示例题 →</a>' : '<p id="statement">本地固定示例：输入正整数 n，输出 1 到 n 的整数和。此处仅演示页面往返，不提交代码。</p><pre><code>输入：5\n输出：15</code></pre><a href="/training">返回训练路线</a>';
    return send(200, "text/html; charset=utf-8", shell(`<div class="row"><div class="columns"><section class="section preview-demo"><h1>${heading}</h1>${sample}</section>${entry}</div></div>`, target.pathname === "/training" ? "training_main" : "problem_detail", heading));
  }
  return send(404, "text/plain; charset=utf-8", "Not found");
}
shell(stationContent, "dfacm_wellbeing", "选手休息站");
const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error.message);
    if (!response.headersSent) response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Local preview could not render this page.");
  });
});
const port = Number(process.env.DFACM_SITE_PREVIEW_PORT || 3335);
server.listen(port, "127.0.0.1", () => console.log(`Site integration preview: http://127.0.0.1:${port}/wellbeing (shared site templates; local fixture, not a Hydro server)`));
