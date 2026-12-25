// The mockups: one browser scene per picture. Every screen is an untouched crop of a live client site.
//   -site      the real page in a browser window with its phone version (leads the card and the case study)
//   -features  real parts of the site, large enough to read
//   -layout    whole pages side by side
// Crops are [x, y, width, height] in page px.
let crop;
const page = (css, bg, body) =>
  `<!doctype html><meta charset=utf8><style>*{box-sizing:border-box;margin:0}body{width:100vw;height:100vh;overflow:hidden;position:relative;background:${bg}}img{display:block;width:100%}.a{position:absolute}${css}</style>${body}`;
// tint = shadow color from the background, never pure black
const sh = (t, y = 30, b = 70, o = 0.34) => `box-shadow:0 ${y}px ${b}px -12px rgb(${t}/${o}),0 4px 14px rgb(${t}/${o * 0.45})`;
const cut = (f, [x, y, w, h], left, top, to, t, r = 28, extra = "") =>
  `<div class=a style="left:${left}px;top:${top}px;width:${to}px;border-radius:${(r * to) / w}px;overflow:hidden;${sh(t)};${extra}"><img src="${crop(f, x, y, w, h)}"></div>`;
const browser = (url, f, [x, y, w, h], left, top, to, t) =>
  `<div class=a style="left:${left}px;top:${top}px;width:${to}px;border-radius:18px;overflow:hidden;background:#fff;${sh(t, 40, 90, 0.42)}"><div style="height:46px;display:flex;align-items:center;gap:8px;padding:0 18px;background:#f4f4f5;font:500 15px -apple-system,system-ui;color:#52525b"><i style="width:11px;height:11px;border-radius:9px;background:#d4d4d8"></i><i style="width:11px;height:11px;border-radius:9px;background:#d4d4d8"></i><i style="width:11px;height:11px;border-radius:9px;background:#d4d4d8"></i><span style="margin:0 auto;background:#fff;border-radius:8px;padding:5px 70px;transform:translateX(-24px)">${url}</span></div><img src="${crop(f, x, y, w, h)}"></div>`;
const phone = (f, left, top, w, t, box = [0, 0, 390, 844]) =>
  `<div class=a style="left:${left}px;top:${top}px;width:${w}px;border-radius:${w * 0.15}px;padding:${w * 0.028}px;background:#18181b;${sh(t, 36, 80, 0.5)}"><div style="border-radius:${w * 0.125}px;overflow:hidden"><img src="${crop(f, ...box)}"></div></div>`;
const wall = (t, deg, cols) =>
  `<div class=a style="left:50%;top:50%;transform:translate(-50%,-50%) rotate(${deg}deg);display:flex;gap:34px;align-items:flex-start">${cols.map(([w, dy, items]) => `<div style="width:${w}px;transform:translateY(${dy}px);display:flex;flex-direction:column;gap:34px">${items.map(([f, b]) => `<div style="border-radius:${w > 330 ? 16 : 26}px;overflow:hidden;${sh(t, 24, 50, 0.36)}"><img src="${crop(f, ...b)}"></div>`).join("")}</div>`).join("")}</div>`;
const S = {
  fly: { t: "110 34 0", bg: "linear-gradient(160deg,#ff7a1f,#ff6200 55%,#ea5200)", soft: "#ffe9db", url: "flyupline.com" },
  pok: { t: "70 6 10", bg: "linear-gradient(160deg,#b5222a,#94121a 55%,#780b12)", soft: "#f7e3e3", url: "pharmacyonking.ca" },
  boss: { t: "4 28 60", bg: "linear-gradient(160deg,#1c86c4,#0b5f98 55%,#0a3f6c)", soft: "#e1edf7", url: "bossmedclinic.com" },
  king: { t: "3 30 58", bg: "linear-gradient(160deg,#0b7db4,#04618f 55%,#06426a)", soft: "#dff0f8", url: "kingmedicalartspharmacy.ca" },
};
const lead = (s, f, box, m) => page("", s.bg, browser(s.url, f, box, 112, 124, 1180, s.t) + phone(m, 1118, 330, 268, s.t));
const draw = {
  "flyup-line-site": () => lead(S.fly, "fly-d-top", [0, 0, 1440, 1160], "fly-m0"),
  "flyup-line-features": () => {
    const s = S.fly;
    return page(
      "",
      s.soft,
      cut("fly-d-top", [100, 691, 1240, 288], 60, 60, 1380, s.t) +
        cut("fly-d-home", [100, 1555, 700, 544], 60, 412, 780, s.t) +
        cut("fly-d-home", [822, 1555, 518, 544], 864, 412, 576, s.t),
    );
  },
  "flyup-line-layout": () => {
    const s = S.fly;
    return page(
      "",
      s.bg,
      wall(s.t, -9, [
        [430, -60, [["fly-d-home", [0, 2160, 1440, 3750]]]],
        [540, 40, [["fly-d-top", [0, 0, 1440, 3000]]]],
        [250, -30, [["fly-m-home", [0, 0, 390, 1960]]]],
        [
          430,
          70,
          [
            ["fly-d-flight-booking", [0, 0, 1440, 1640]],
            ["fly-d-about", [0, 0, 1440, 2200]],
          ],
        ],
      ]),
    );
  },
  "pharmacy-on-king-site": () => lead(S.pok, "pok-d-home", [0, 0, 1440, 1160], "pok-m0"),
  "pharmacy-on-king-features": () => {
    const s = S.pok;
    return page(
      "",
      s.soft,
      cut("pok-d-prescriptions-refill", [304, 686, 832, 1246], 60, 60, 664, s.t, 24) +
        cut("pok-d-home", [132, 3749, 376, 381], 752, 60, 332, s.t, 24) +
        cut("pok-d-home", [532, 3749, 376, 381], 1108, 60, 332, s.t, 24) +
        cut("pok-d-home", [932, 2041, 376, 425], 752, 420, 332, s.t, 16) +
        cut("pok-d-home", [532, 2496, 376, 425], 1108, 420, 332, s.t, 16) +
        cut("pok-d-home", [132, 819, 376, 162], 752, 819, 332, s.t, 16) +
        cut("pok-d-home", [532, 819, 376, 162], 1108, 819, 332, s.t, 16),
    );
  },
  "pharmacy-on-king-layout": () => {
    const s = S.pok;
    return page(
      "",
      s.bg,
      wall(s.t, -9, [
        [430, -60, [["pok-d-home", [0, 3560, 1440, 3600]]]],
        [540, 40, [["pok-d-home", [0, 0, 1440, 3000]]]],
        [250, -30, [["pok-m-home", [0, 0, 390, 1960]]]],
        [
          430,
          70,
          [
            ["pok-d-prescriptions-refill", [0, 0, 1440, 2050]],
            ["pok-d-vaccines", [0, 0, 1440, 2200]],
          ],
        ],
      ]),
    );
  },
  "boss-medical-clinic-site": () => lead(S.boss, "boss-d-home", [0, 0, 1440, 1160], "boss-m0"),
  "boss-medical-clinic-features": () => {
    const s = S.boss;
    return page(
      "",
      s.soft,
      cut("boss-d-service", [732, 2849, 626, 633], 60, 60, 668, s.t, 14) +
        cut("boss-d-home", [72, 2401, 636, 388], 756, 60, 684, s.t, 14) +
        cut("boss-d-home", [72, 2818, 636, 388], 756, 505, 684, s.t, 14) +
        [72, 402, 732, 1062]
          .map((x, i) => cut("boss-d-home", [x, 5724, 306, 449], i < 2 ? 60 + i * 342 : 756 + (i - 2) * 350, i < 2 ? 763 : 950, i < 2 ? 326 : 334, s.t, 6))
          .slice(0, 2)
          .join(""),
    );
  },
  "boss-medical-clinic-layout": () => {
    const s = S.boss;
    return page(
      "",
      s.bg,
      wall(s.t, -9, [
        [
          430,
          -40,
          [
            ["boss-d-contact", [0, 430, 1440, 800]],
            ["boss-d-service", [0, 2520, 1440, 1580]],
            ["boss-d-home", [0, 5520, 1440, 600]],
          ],
        ],
        [
          540,
          40,
          [
            ["boss-d-home", [0, 0, 1440, 768]],
            ["boss-d-home", [0, 2010, 1440, 2230]],
          ],
        ],
        [250, -30, [["boss-m-home", [0, 3040, 390, 1960]]]],
        [
          430,
          40,
          [
            ["boss-d-home", [0, 5520, 1440, 1190]],
            ["boss-d-service", [0, 430, 1440, 620]],
            ["boss-d-home", [0, 3300, 1440, 900]],
            ["boss-d-contact", [0, 430, 1440, 800]],
          ],
        ],
      ]),
    );
  },
  "king-medical-art-pharmacy-site": () => lead(S.king, "king-about", [0, 0, 1440, 1160], "king-m0"),
  "king-medical-art-pharmacy-features": () => {
    const s = S.king;
    return page(
      "",
      s.soft,
      cut("king-d-home", [934, 2634, 372, 626], 60, 60, 440, s.t, 6) +
        cut("king-d-home", [533, 2634, 372, 602], 530, 60, 440, s.t, 6) +
        cut("king-d-home", [720, 937 * 0 + 6205, 720, 783], 1000, 60, 440, s.t, 6) +
        cut("king-d-home", [133, 3292, 372, 576], 60, 828, 440, s.t, 6) +
        cut("king-d-home", [934, 3292, 372, 500], 530, 800, 440, s.t, 6) +
        cut("king-d-home", [110, 4270, 600, 700], 1000, 566, 440, s.t, 6),
    );
  },
  "king-medical-art-pharmacy-layout": () => {
    const s = S.king;
    return page(
      "",
      s.bg,
      wall(s.t, -9, [
        [430, -60, [["king-d-home", [0, 5000, 1440, 3030]]]],
        [
          540,
          40,
          [
            ["king-top", [0, 0, 1440, 960]],
            ["king-d-home", [0, 1330, 1440, 2700]],
          ],
        ],
        [250, -30, [["king-m-home", [0, 560, 390, 1960]]]],
        [
          430,
          70,
          [
            ["king-d-contact", [0, 0, 1440, 1690]],
            ["king-d-compliance-packaging", [0, 0, 1440, 2200]],
          ],
        ],
      ]),
    );
  },
  "hero-center-v4": () => lead(S.fly, "fly-d-top", [0, 0, 1440, 1300], "fly-m0"),
  "hero-left-v4": () => page("", S.pok.bg, phone("pok-m0", 110, 96, 530, S.pok.t)),
  "hero-right-v4": () => page("", S.boss.bg, phone("boss-m0", 110, 96, 530, S.boss.t)),
};

// Keep -site inside the middle 1330 x 840: it is cropped to 4:3, 16:11 and 16:9.
const sizes = { "hero-center-v4": [[1500, 1125], 1920], "hero-left-v4": [[750, 1000], 900], "hero-right-v4": [[750, 1000], 900] };
export default Object.fromEntries(
  Object.entries(draw).map(([name, scene]) => {
    const [size, width] = sizes[name] ?? [[1500, 1000], name.endsWith("-site") ? 2100 : 1800];
    return [
      name,
      {
        size,
        width,
        draw: (cut) => {
          crop = cut;
          return scene();
        },
      },
    ];
  }),
);
