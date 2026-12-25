// Full pages of the live client sites for the mockups: node .design-qa/mockups/capture.mjs <captureDir> [client]
import path from "node:path";
import fs from "node:fs";
import { chromium } from "playwright";
import sharp from "sharp";

const [out, client] = process.argv.slice(2);
if (!out) throw new Error("usage: capture.mjs <captureDir> [fly|pok|boss|king]");
fs.mkdirSync(out, { recursive: true });
const file = (name) => path.join(out, `${name}.png`);

const browser = await chromium.launch({ channel: "chrome" });
const open = async (url, { phone = false, height = 900, scale = 2, settle = 3500 } = {}) => {
  const context = await browser.newContext({ viewport: { width: phone ? 390 : 1440, height }, deviceScaleFactor: scale, isMobile: phone, hasTouch: phone });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(settle);
  return page;
};
const jump = (page, top) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
const pageHeight = (page) => page.evaluate(() => document.documentElement.scrollHeight);

/** Whole page in one capture, after scrolling through it so lazy images and scroll reveals have run. */
async function full(name, url, phone = false) {
  const page = await open(url, { phone, height: phone ? 844 : 900 });
  const first = await page.screenshot();
  for (let y = 0, h = await pageHeight(page); y < h; y += 450) {
    await page.mouse.wheel(0, 450);
    await page.waitForTimeout(600);
  }
  await jump(page, 0);
  await page.waitForTimeout(900);
  const whole = await page.screenshot({ fullPage: true });
  await fs.promises.writeFile(file(name), whole);
  // The FlyUp first screen loses its picture after a scroll, so it is put back as it first appeared.
  if (name === "fly-d-home") await sharp(whole).composite([{ input: first, left: 0, top: 0 }]).toFile(file("fly-d-top"));
  await page.context().close();
}

/** For sites that hide sections again off screen: photograph screen by screen and join the middle of each screen. */
async function stitch(name, url, phone = false) {
  const page = await open(url, { phone, settle: 9000 });
  const end = (await pageHeight(page)) - 900;
  const shots = [];
  for (let y = 0; y < end + 450; y += 450) {
    const top = Math.min(y, end);
    await jump(page, top);
    await page.waitForTimeout(y === 900 ? 2600 : 950); // a counter runs on the second screen
    shots.push([await page.screenshot(), top]);
  }
  const width = phone ? 780 : 2880;
  const layers = await Promise.all(shots.map(async ([shot, top], i) => ({ input: i ? await sharp(shot).extract({ left: 0, top: 400, width, height: 1400 }).toBuffer() : shot, left: 0, top: top * 2 + (i ? 400 : 0) })));
  // The reviews on the clinic home page never stop sliding: take that band from one screen.
  const reviews = name === "boss-d-home" && shots.find(([, top]) => top === 3150);
  if (reviews) layers.push({ input: await sharp(reviews[0]).extract({ left: 0, top: 900, width, height: 860 }).toBuffer(), left: 0, top: 7200 });
  await sharp({ create: { width, height: (end + 900) * 2, channels: 3, background: "#fff" } }).composite(layers).png().toFile(file(name));
  await page.context().close();
}

/** King Medical: the first slide of the hero, then the page scrolled to the "about" section. */
async function king(url) {
  const top = await open(url, { height: 740 });
  await top.waitForFunction(() => /king\s+medical\s+arts\s+pharmacy\s*&/i.test([...document.querySelectorAll(".swiper-slide-active,.slick-active,.owl-item.active")].map((e) => e.innerText).join(" ")), null, { timeout: 40000 });
  await top.waitForTimeout(1800);
  await top.screenshot({ path: file("king-top"), fullPage: true, clip: { x: 0, y: 0, width: 1440, height: 1300 } });
  await top.context().close();
  const about = await open(url, { height: 1160 });
  for (let i = 0; i < 2; i++) {
    await about.evaluate(() => {
      const heading = [...document.querySelectorAll("h1,h2")].find((e) => e.offsetHeight && /^king medical arts pharmacy and/i.test(e.textContent.replace(/\s+/g, " ").trim()));
      scrollTo({ top: heading.getBoundingClientRect().top + scrollY - 575, behavior: "instant" });
    });
    await about.waitForTimeout(2500);
  }
  await about.screenshot({ path: file("king-about") });
  await about.context().close();
}

const bar = `<div style="position:absolute;inset:0 0 auto;height:59px;font:600 17px -apple-system,system-ui;color:#000"><span style="position:absolute;left:52px;top:21px">9:41</span><svg style="position:absolute;right:30px;top:24px" width="78" height="14"><rect y="8" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" width="3" height="13" rx="1"/><path d="M34 3.200c2.600 0 5 1 6.800 2.700l1.300-1.400A11.600 11.600 0 0 0 34 1.300c-3.100 0-6 1.200-8.100 3.200l1.300 1.400A9.800 9.800 0 0 1 34 3.200zm0 4.300c1.500 0 2.800.600 3.800 1.500l1.300-1.400A7.500 7.500 0 0 0 34 5.600c-2 0-3.800.800-5.100 2l1.300 1.400c1-.900 2.300-1.500 3.800-1.500zM34 10l-2.200 1.800L34 14l2.200-2.200z"/><rect x="50.500" y=".5" width="23" height="12" rx="3.500" fill="none" stroke="#000" opacity=".4"/><rect x="52" y="2" width="20" height="9" rx="2.200"/></svg></div>`;
/** First phone screen (after the loading screen two sites have) under a status bar, so the camera cut-out never covers a client logo. */
async function phone(name, url) {
  const page = await open(url, { phone: true, height: 785, scale: 3, settle: /boss|king/.test(name) ? 9000 : 3500 });
  const shot = await page.screenshot();
  const { data } = await sharp(shot).extract({ left: 585, top: 2, width: 1, height: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const frame = await (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
  await frame.setContent(`<body style="margin:0;padding-top:59px;position:relative;background:rgb(${[...data]})">${bar}<img style="display:block;width:390px" src="data:image/png;base64,${shot.toString("base64")}"></body>`);
  await frame.screenshot({ path: file(name) });
  await page.context().close();
  await frame.context().close();
}

const FLY = "https://flyupline.com/", POK = "https://pharmacyonking.ca/", BOSS = "https://www.bossmedclinic.com/", KING = "https://kingmedicalartspharmacy.ca/";
const jobs = {
  fly: [() => full("fly-d-home", FLY), () => full("fly-d-flight-booking", `${FLY}flight-booking`), () => full("fly-d-about", `${FLY}about`), () => full("fly-m-home", FLY, true), () => phone("fly-m0", FLY)],
  pok: [() => full("pok-d-home", POK), () => full("pok-d-prescriptions-refill", `${POK}prescriptions-refill`), () => full("pok-d-vaccines", `${POK}vaccines`), () => full("pok-m-home", POK, true), () => phone("pok-m0", POK)],
  boss: [() => stitch("boss-d-home", BOSS), () => stitch("boss-d-service", `${BOSS}service`), () => stitch("boss-d-contact", `${BOSS}contact`), () => stitch("boss-m-home", BOSS, true), () => phone("boss-m0", BOSS)],
  king: [() => full("king-d-home", KING), () => full("king-d-contact", `${KING}contact`), () => full("king-d-compliance-packaging", `${KING}compliance-packaging`), () => full("king-m-home", KING, true), () => king(KING), () => phone("king-m0", KING)]
};
// Clients side by side, pages of one client one after another: gentle on the client's server.
await Promise.all(Object.entries(jobs).filter(([name]) => !client || name === client).map(async ([, list]) => { for (const job of list) await job(); }));
await browser.close();
console.log("captured", fs.readdirSync(out).filter((f) => f.endsWith(".png")).length, "pages in", out);
