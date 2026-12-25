// Path-traced mockup sets: node .design-qa/mockups/render.mjs <shotsDir> <outDir> <scale> <samples> name[:view] ...
// Needs Google Chrome with a GPU and `npm i` in this folder. Full command list: docs/image-prompts.md, section 3.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const [shots, out, scale, samples, ...jobs] = process.argv.slice(2);
if (!jobs.length) throw new Error("usage: render.mjs <shotsDir> <outDir> <scale> <samples> name[:view] ...");
const here = path.dirname(fileURLToPath(import.meta.url));
const size = { "3x2": [2400, 1600], "4x3": [2400, 1800], "3x4": [1500, 2000] };
const mime = { ".js": "text/javascript", ".html": "text/html", ".png": "image/png" };

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const file = url.startsWith("/shots/") ? path.join(shots, path.basename(url)) : path.join(here, path.normalize(url));
  fs.readFile(file, (err, body) => { res.writeHead(err ? 404 : 200, { "content-type": mime[path.extname(file)] ?? "application/octet-stream" }); res.end(body); });
}).listen(0, "127.0.0.1");
await new Promise((r) => server.on("listening", r));

fs.mkdirSync(path.join(out, "mask"), { recursive: true });
// The kept profile caches compiled shaders between runs.
const ctx = await chromium.launchPersistentContext(path.join(os.tmpdir(), "graphxify-mockups"), { channel: "chrome", viewport: { width: 800, height: 600 }, args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist", "--disable-gpu-watchdog", "--disable-domain-blocking-for-3d-apis"] });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("page error:", e.message));
const shoot = async (...args) => {
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.waitForFunction("window.ready", null, { timeout: 15000 });
  return page.evaluate((a) => window.shoot(...a), args);
};
const png = (file, dataUrl) => fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));

// Compiles the first scene's shaders at a tiny size; without it the first real render loses the GPU context.
await shoot(jobs[0].split(":")[0], "3x2", 96, 64, 2);
for (const job of jobs) {
  const [name, view = "3x2"] = job.split(":");
  const [w, h] = size[view].map((x) => Math.round(x * scale));
  const file = `${name}${view === "3x2" ? "" : `-${view}`}.png`;
  try {
    const [seconds, image, mask] = await shoot(name, view, w, h, Number(samples));
    png(path.join(out, file), image);
    png(path.join(out, "mask", file), mask);
    console.log(file, `${w}x${h}`, `${seconds}s`);
  } catch (e) {
    console.log("FAILED", job, e.message.slice(0, 160));
    process.exitCode = 1;
    break;
  }
}
await ctx.close();
server.close();
