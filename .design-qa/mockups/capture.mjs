// Screens of the live client sites for the mockups: node .design-qa/mockups/capture.mjs <shotsDir>
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const out = process.argv[2];
if (!out) throw new Error("usage: capture.mjs <shotsDir>");
fs.mkdirSync(out, { recursive: true });

// file suffix: [exact heading to scroll to, px between the top of the page area and that heading]
const sites = {
  "flyup-line": ["https://flyupline.com/", { d0: null, m0: null, m1: ["Your flight options", 165], m3: ["Where will you fly next?", 126], m4: ["Let’s find your next flight", 110] }],
  "boss-medical-clinic": ["https://www.bossmedclinic.com/", { d0: null, m0: null, m1: ["Rapid Access Addiction Medicine", 552], m2: ["What Makes Us Different", 150], m3: ["Additional resources offered", 110], m4: ["Locations", 150] }],
  "pharmacy-on-king": ["https://pharmacyonking.ca/", { d0: null, d1: ["Welcome to Pharmacy On King", 190], m0: null, m1: ["Open Hours", 150], m3: ["Blister Packs", 352], m4: ["Prescriptions", 150] }],
  "king-medical-art-pharmacy": ["https://kingmedicalartspharmacy.ca/", { d0: null, m0: null, m1: ["KING MEDICAL ARTS PHARMACY AND HOME HEALTHCARE", 110], m2: ["Best Medical Services", 150], m3: ["Compliance Packaging", 345], m4: ["CoaguChek", 455] }]
};

// Phones: 785px of page under a 59px status bar, so the camera cut-out never covers a client logo.
const bar = `<div style="position:absolute;inset:0 0 auto;height:59px;font:600 17px -apple-system,system-ui;color:#000"><span style="position:absolute;left:52px;top:21px">9:41</span><svg style="position:absolute;right:30px;top:24px" width="78" height="14"><rect y="8" width="3" height="5" rx="1"/><rect x="5" y="6" width="3" height="7" rx="1"/><rect x="10" y="3" width="3" height="10" rx="1"/><rect x="15" width="3" height="13" rx="1"/><path d="M34 3.200c2.600 0 5 1 6.800 2.700l1.300-1.400A11.600 11.600 0 0 0 34 1.300c-3.100 0-6 1.200-8.100 3.200l1.300 1.400A9.800 9.800 0 0 1 34 3.200zm0 4.300c1.500 0 2.800.600 3.800 1.500l1.300-1.400A7.500 7.500 0 0 0 34 5.600c-2 0-3.800.800-5.100 2l1.300 1.400c1-.900 2.300-1.500 3.800-1.500zM34 10l-2.200 1.800L34 14l2.200-2.200z"/><rect x="50.500" y=".5" width="23" height="12" rx="3.500" fill="none" stroke="#000" opacity=".4"/><rect x="52" y="2" width="20" height="9" rx="2.200"/></svg></div>`;

const scrollToHeading = ([text, offset]) => {
  const norm = (s) => s.replace(/[’']/g, "'").replace(/\s+/g, " ").trim().toLowerCase();
  // Real headings first: menus and labels can repeat the same words.
  const el = ["h1,h2,h3,h4,h5,h6", "p,a,span,div"].flatMap((q) => [...document.querySelectorAll(q)]).find((e) => e.offsetHeight && norm(e.textContent) === norm(text));
  if (!el) return false;
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - offset, behavior: "instant" });
  return true;
};

const b = await chromium.launch();
await Promise.all(Object.entries(sites).flatMap(([slug, [url, shots]]) => ["d", "m"].map(async (kind) => {
  const phone = kind === "m";
  const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 785 } : { width: 1440, height: 900 }, deviceScaleFactor: phone ? 3 : 2, isMobile: phone, hasTouch: phone });
  const page = await ctx.newPage();
  const frame = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 })).newPage();
  await page.goto(url, { waitUntil: "load", timeout: 45000 });
  await page.waitForTimeout(3500);
  for (const [name, target] of Object.entries(shots).filter(([n]) => n[0] === kind)) {
    const file = path.join(out, `${slug}-${name}.png`);
    // Twice: lazy sections above the target change the page height after the first jump.
    let found = true;
    for (let i = 0; target && found && i < 2; i++) {
      found = await page.evaluate(scrollToHeading, target);
      await page.waitForTimeout(2500);
    }
    if (!found) { console.log("MISSING heading, not captured:", slug, name, target[0]); process.exitCode = 1; continue; }
    const shot = await page.screenshot();
    if (!phone) { fs.writeFileSync(file, shot); continue; }
    const top = await frame.evaluate(async (src) => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement("canvas"); c.width = c.height = 1; const x = c.getContext("2d"); x.drawImage(i, i.width / 2, 2, 1, 1, 0, 0, 1, 1); return `rgb(${[...x.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; }, `data:image/png;base64,${shot.toString("base64")}`);
    await frame.setContent(`<body style="margin:0;padding-top:59px;position:relative;background:${top}">${bar}<img style="display:block;width:390px" src="data:image/png;base64,${shot.toString("base64")}"></body>`);
    await frame.screenshot({ path: file });
  }
  await ctx.close();
  await frame.context().close();
})));
await b.close();
console.log("captured", fs.readdirSync(out).filter((f) => f.endsWith(".png")).length, "screens in", out);
