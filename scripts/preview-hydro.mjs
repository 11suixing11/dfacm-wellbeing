import { createServer } from "node:http";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// A local asset/DOM fixture. This does not pretend to run Hydro itself.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "build", "dfacm-wellbeing");
const template = readFileSync(path.join(root, "templates", "dfacm_wellbeing.html"), "utf8");
const content = template.split("{% block content %}")[1]?.split("{% endblock %}")[0];
if (!content) throw new Error("Missing Hydro content block");
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>选手休息站 | d&f算法网</title><style>body{margin:0;background:#f8fafb}.fixture-header{padding:14px 24px;border-bottom:1px solid #dfe6e9;font:13px system-ui;background:#fff;color:#315b68}.fixture-header a{color:inherit;text-decoration:none;margin-right:20px}.fixture-header small{float:right;color:#61717f}.theme--dark body{background:#172126}.theme--dark .fixture-header{background:#1f2c32;color:#e2eaed;border-color:#3b4b52}</style><script>function apply(){document.documentElement.classList.toggle('theme--dark',matchMedia('(prefers-color-scheme:dark)').matches)}apply();matchMedia('(prefers-color-scheme:dark)').addEventListener('change',apply);</script></head><body><nav class="fixture-header" aria-label="本地预览导航"><a href="https://dfacm.xyz/">d&f算法网</a><a href="/wellbeing">选手休息站</a><small>本地插件预览</small></nav><main id="dfacm-main">${content}</main></body></html>`;
const assets = new Map(readdirSync(path.join(root, "public")).filter((file) => /^[a-zA-Z0-9_-]+\.(js|css)$/.test(file))
  .map((file) => [`/wellbeing/assets/${file}`, { type: file.endsWith(".css") ? "text/css; charset=utf-8" : "application/javascript; charset=utf-8", body: readFileSync(path.join(root, "public", file)) }]));
const server = createServer((request, response) => {
  const pathname = new URL(request.url, "http://127.0.0.1").pathname;
  const asset = assets.get(pathname);
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("Cache-Control", "no-store");
  if (asset) { response.writeHead(200, { "Content-Type": asset.type }); response.end(asset.body); }
  else if (["/", "/wellbeing", "/wellbeing/"].includes(pathname)) { response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }); response.end(html); }
  else { response.writeHead(404); response.end("Not found"); }
});
const port = Number(process.env.DFACM_WELLBEING_PREVIEW_PORT || 3334);
server.listen(port, "127.0.0.1", () => console.log(`Hydro asset fixture: http://127.0.0.1:${port}/wellbeing (local preview, not a Hydro server)`));
