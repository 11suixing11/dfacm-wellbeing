import { build } from "esbuild";
import { createHash } from "node:crypto";
import { copyFile, mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "build", "dfacm-wellbeing");
await mkdir(path.join(output, "public"), { recursive: true });
await mkdir(path.join(output, "templates"), { recursive: true });
for (const file of await readdir(path.join(output, "public"))) {
  if (/^(station\.(js|css)(\.LEGAL\.txt)?|[a-zA-Z0-9_-]+-[A-Z0-9]{8}\.js(\.LEGAL\.txt)?)$/.test(file)) await unlink(path.join(output, "public", file));
}
await build({
  absWorkingDir: root,
  entryPoints: { station: "integrations/hydro/frontend.tsx" },
  outdir: path.join(output, "public"),
  chunkNames: "[name]-[hash]",
  bundle: true, splitting: true, minify: true, sourcemap: false, format: "esm", platform: "browser",
  target: ["es2022"], jsx: "automatic", legalComments: "linked",
  define: { "process.env.NODE_ENV": '"production"' },
});
const sources = {
  // Hydro 5's addon loader looks for index.ts / index.js, regardless of main.
  "integrations/hydro/index.cjs": "index.js",
  "integrations/hydro/package.json": "package.json",
  "integrations/hydro/templates/dfacm_wellbeing.html": "templates/dfacm_wellbeing.html",
  "integrations/hydro/README.md": "README.md",
  "LICENSE": "LICENSE",
};
for (const [source, destination] of Object.entries(sources)) await copyFile(path.join(root, source), path.join(output, destination));
// Remove only the obsolete generated entry from builds made before this fix.
await unlink(path.join(output, "index.cjs")).catch((error) => { if (error.code !== "ENOENT") throw error; });
const assets = (await readdir(path.join(output, "public"))).filter((file) => /\.(js|css)(\.LEGAL\.txt)?$/.test(file)).map((file) => `public/${file}`);
const files = [...Object.values(sources), ...assets];
const manifest = [];
for (const file of files.sort()) {
  const data = await readFile(path.join(output, file));
  manifest.push({ file, bytes: data.byteLength, sha256: createHash("sha256").update(data).digest("hex") });
}
await writeFile(path.join(output, "manifest.json"), `${JSON.stringify({ name: "dfacm-wellbeing", files: manifest }, null, 2)}\n`);
console.log(`Hydro addon: ${output}`);
console.log(`Frontend JS: ${manifest.find((item) => item.file === "public/station.js").bytes} bytes; no Next.js, SQLite or auth service required.`);
