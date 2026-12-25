// Mockups from the captured pages: node .design-qa/mockups/build.mjs <captureDir> <outDir> [name...]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import sharp from "sharp";
import scenes from "./scenes.mjs";

const [captures, out, ...only] = process.argv.slice(2);
if (!out) throw new Error("usage: build.mjs <captureDir> <outDir> [name...]");
fs.mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ channel: "chrome" });
for (const [name, { size, width, draw }] of Object.entries(scenes)) {
  if (only.length && !only.includes(name)) continue;
  const crops = [];
  // Crops are given in page px; a capture is 2x or 3x that.
  const html = draw((capture, x, y, w, h) => `crop-${crops.push([capture, x, y, w, h]) - 1}`);
  const images = await Promise.all(crops.map(async ([capture, ...box]) => {
    const source = sharp(path.join(captures, `${capture}.png`), { limitInputPixels: false });
    const scale = (await source.metadata()).width / (capture.includes("-m") ? 390 : 1440);
    const [left, top, w, h] = box.map((v) => Math.round(v * scale));
    return `data:image/png;base64,${(await source.extract({ left, top, width: w, height: h }).png().toBuffer()).toString("base64")}`;
  }));
  const context = await browser.newContext({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: 1.4 });
  const page = await context.newPage();
  await page.setContent(html.replace(/crop-(\d+)/g, (_, i) => images[i]), { waitUntil: "load" });
  await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())));
  await sharp(await page.screenshot()).resize({ width }).webp({ quality: 86, effort: 6 }).toFile(path.join(out, `${name}.webp`));
  await context.close();
  console.log(name);
}
await browser.close();
