import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "build", "dfacm-wellbeing");
const nativeRequire = createRequire(import.meta.url);

test("packaged Hydro addon registers its page, fixed assets, navigation and translations", async () => {
  class Handler {
    response = { headers: {}, addHeader(key, value) { this.headers[key] = value; } };
  }
  const exported = {};
  const packageJson = JSON.parse(readFileSync(path.join(output, "package.json"), "utf8"));
  assert.equal(packageJson.main, "index.js", "Hydro 5 discovers index.ts / index.js rather than arbitrary package entry names");
  runInNewContext(readFileSync(path.join(output, "index.js"), "utf8"), {
    exports: exported, __dirname: output,
    require: (name) => name === "hydrooj" ? { Handler } : nativeRequire(name),
  });
  const routes = new Map();
  const navigation = [];
  const translations = new Map();
  exported.apply({ Route: (name, route, handler) => routes.set(route, { name, handler }),
    injectUI: (...args) => navigation.push(args), i18n: { load: (lang, content) => translations.set(lang, content) } });
  const assets = readdirSync(path.join(output, "public")).filter((file) => /^[a-zA-Z0-9_-]+\.(js|css)$/.test(file));
  assert.equal(routes.size, assets.length + 1, "only the page and packaged assets are registered");
  assert.ok(navigation.some((item) => item[0] === "Nav" && item[1] === routes.get("/wellbeing").name));
  assert.equal(translations.get("zh").dfacm_wellbeing, "选手休息站");
  const page = new (routes.get("/wellbeing").handler)();
  await page.get();
  assert.equal(page.noCheckPermView, true);
  assert.equal(page.response.template, "dfacm_wellbeing.html");
  assert.equal(page.response.headers["Cache-Control"], "no-store");
  for (const [route, file, type] of [
    ["/wellbeing/assets/station.js", "station.js", "application/javascript"],
    ["/wellbeing/assets/station.css", "station.css", "text/css"],
  ]) {
    const asset = new (routes.get(route).handler)();
    await asset.get();
    assert.ok(asset.response.type.startsWith(type));
    assert.equal(asset.response.headers["X-Content-Type-Options"], "nosniff");
    assert.equal(asset.response.body, readFileSync(path.join(output, "public", file), "utf8"));
  }
  for (const file of assets) {
    const asset = new (routes.get(`/wellbeing/assets/${file}`).handler)();
    await asset.get();
    assert.equal(asset.response.body, readFileSync(path.join(output, "public", file), "utf8"));
    assert.equal(asset.response.headers["Cache-Control"], file.startsWith("station.") ? "no-cache" : "public, max-age=31536000, immutable");
  }
});

test("release manifest matches every shipped file and template points at registered assets", () => {
  const manifest = JSON.parse(readFileSync(path.join(output, "manifest.json"), "utf8"));
  for (const entry of manifest.files) {
    const data = readFileSync(path.join(output, entry.file));
    assert.equal(data.byteLength, entry.bytes);
    assert.equal(createHash("sha256").update(data).digest("hex"), entry.sha256);
  }
  const template = readFileSync(path.join(output, "templates", "dfacm_wellbeing.html"), "utf8");
  assert.ok(template.includes('extends "layout/basic.html"'));
  assert.ok(template.includes('id="dfacm-wellbeing-root"'));
  assert.ok(template.includes('href="/wellbeing/assets/station.css"'));
  assert.ok(template.includes('src="/wellbeing/assets/station.js"'));
  assert.ok(template.includes('type="module"'));
  const bundle = readFileSync(path.join(output, "public", "station.js"), "utf8");
  assert.ok(!bundle.includes("/api/auth/"));
  assert.ok(!bundle.includes("knowyourself.cc.cd"));
  const files = new Set(manifest.files.map((entry) => entry.file));
  const actualFiles = readdirSync(output, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(output, path.join(entry.parentPath, entry.name)).split(path.sep).join("/"));
  assert.deepEqual(actualFiles.sort(), [...files, "manifest.json"].sort(), "Package must not retain obsolete questionnaire chunks");
  for (const entry of manifest.files.filter((entry) => entry.file.endsWith(".js"))) {
    const script = readFileSync(path.join(output, entry.file), "utf8");
    for (const match of script.matchAll(/["']\.\/([a-zA-Z0-9_-]+\.js)["']/g)) assert.ok(files.has(`public/${match[1]}`), `Missing chunk ${match[1]}`);
    assert.ok(!script.includes("/api/"), `Unexpected API request in ${entry.file}`);
  }
});
