import { T, mat, rr, moved, slab, mesh, put, group, cross, asterisk, phone, laptop, pageSlab, capsule, pill, plane, soft, glowing, cyc, skyTex } from "./kit.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const floor = (c, r = .6, s = 400) => put(mesh(new T.PlaneGeometry(s,s), mat(c,r)), [0,0,0], [-90,0,0]);
const cam = (p, at, fov) => ({ p, at, fov });
const env = (top, bottom) => ({ top, bottom });

// ── FlyUp Line: window seat ────────────────────────────────────────────────
const O = 0xff7420;
const cabin = (xs, { w = 11.5, h = 17, y = 14, W = 170, H = 90, z = -14, d = 3 } = {}) => { // orange wall with aeroplane windows, light behind
  const s = rr(W,H,.1), ap = rr(w,h,w*.46); xs.forEach(x => s.holes.push(moved(ap, x, y-H/2+6)));
  const g = group(put(mesh(slab(s,d,.35), mat(O,.6)), [0,H/2-6,z]));
  xs.forEach(x => { const ring = rr(w+2.2,h+2.2,(w+2.2)*.46); ring.holes.push(moved(rr(w-.1,h-.1,(w-.1)*.46),0,0)); g.add(put(mesh(slab(ring,.9,.35), mat(0xff8534,.35,{clearcoat:.6})), [x,y,z+d/2+.35])); });
  return g; };
const trail = (pts, n, c = 0xffffff, r = .2) => { const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = new T.Group(); for (let i = 0; i < n; i++) { const p = cv.getPointAt(i/n*.96), t = cv.getTangentAt(i/n*.96), m = mesh(new T.CapsuleGeometry(r,.75,6,14), mat(c,.3)); m.position.copy(p); m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), t); g.add(m); } return g; };
const sky = (z, i = 1, y = 17) => put(mesh(new T.PlaneGeometry(150,75), new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: skyTex(), emissiveIntensity: i })), [0,y,z]);

const S = {
  "flyup-line-devices": async () => ({ env: env(0xfff0e2,0xff9a55), envI: .55, o: [floor(O,.5), cabin([-26,0,26],{y:23,w:15,h:23,z:-24,W:240,H:120}), sky(-46,1.05,28),
      put(await laptop("flyup-line-d0",{open:106}), [-4.5,0,4], [0,13,0]), put(await phone("flyup-line-m0"), [17.2,7.55,10.5], [-7,-15,0]),
      trail([[-27,3,12],[-25,17,4],[-14,28.6,-4],[0,31.6,-6],[8.6,31.2,-6]], 27), put(plane(), [15.4,30.6,-6], [24,-24,-6], 1.25)],
      l: [soft(0xfff1e4,9,30,30,[-34,46,34],[0,8,0]), soft(0xffffff,3,20,30,[46,24,30],[0,8,0])], c: { "3x2": cam([3,18,76],[.6,15.2,0],33), "4x3": cam([4,18,74],[1.2,15,0],33.5) } }),
  "flyup-line-phones": async () => ({ env: env(0xfff0e2,0xff9a55), envI: .6, o: [cabin([-17,0,17],{y:15,w:12.4,h:19.6}), sky(-30,1.05,14),
      put(await phone("flyup-line-m3"), [-17,14.6,-9.4], [-4,14,3]), put(await phone("flyup-line-m0"), [0,15.6,-7.6], [-3,-6,-2],1.06), put(await phone("flyup-line-m4"), [17,14.6,-9.4], [-4,-16,-3])],
      l: [soft(0xfff1e4,10,26,26,[-30,46,34],[0,14,-10]), soft(0xffffff,3,20,30,[40,14,30],[0,14,-10])], c: { "3x2": cam([0,16,69],[0,15,-10],25.5) } }),
  "flyup-line-detail": async () => ({ env: env(0xfff0e2,0xff9a55), envI: .6, o: [floor(O,.45), put(mesh(slab(rr(15,60,7.4),1.2,.4), mat(0xff8534,.4)), [0,.6,-8], [-90,0,0]),
      put(await phone("flyup-line-m1"), [0,1.75,0], [-90,0,0],1.0), trail([[0,2.3,-8.6],[0.2,2.9,-11],[1.6,4.4,-13.6],[4.2,6.4,-15.2]], 8, 0xffffff,.16), put(plane(), [8.6,8.8,-16.2], [10,24,24], 1.05)],
      l: [soft(0xfff1e4,11,24,24,[-26,36,10],[0,0,-4]), soft(0xffffff,3,20,20,[30,20,16],[0,0,0])], c: { "3x2": cam([-9,25,25],[1.9,2.9,-5.8],41) } }),

  // ── Pharmacy On King: the cross ──
  "pharmacy-on-king-devices": async () => { const R = 0xa30d14; return { env: env(0xffe6e6,0xa01018), envI: .6, o: [cyc(mat(R,.55),-34),
      put(mesh(slab(cross(26,10.5,2),5,.5), mat(0xb8141b,.42,{clearcoat:.4})), [0,2.5,0], [-90,0,0]), put(mesh(slab(cross(19.5,8,1.6),2.2,.4), mat(0xf7f2f0,.4,{clearcoat:.5})), [0,6.1,0], [-90,0,0]),
      put(await laptop("pharmacy-on-king-d1",{open:107}), [-1,7.2,-.5], [0,16,0]), put(await phone("pharmacy-on-king-m1"), [18.6,12.35,10.6], [-9,-14,0]),
      put(capsule(0xd21f28,0xffffff,1.5,3.6), [-21.5,6.5,9], [0,30,90]), put(capsule(0xffffff,0xd21f28,1.5,3.6), [-23.5,1.5,21], [0,-32,90]), put(capsule(0xffffff,0xd21f28,1.5,3.6), [27,1.5,24], [0,42,90]), put(pill(0xffffff,1.9,1.1), [-16.5,.55,25.5]), put(pill(0xffffff,1.9,1.1), [22.4,5.55,-5.2])],
      l: [soft(0xffffff,15,34,34,[-36,52,34],[0,6,0]), soft(0xffd9d9,3.5,20,34,[48,26,24],[0,8,0])], c: { "3x2": cam([7,31,74],[1.4,12.6,0],30.5) } }; },
  "pharmacy-on-king-phones": async () => { const R = 0xa30d14, hole = rr(150,90,.1); hole.holes.push(moved(cross(17,8.8,1.8),0,0)); return { env: env(0xffe6e6,0xa01018), envI: .65, o: [
      put(mesh(slab(hole,4,.5), mat(R,.5)), [0,0,-4]), backing(hole,-4), put(mesh(new T.PlaneGeometry(200,120), glowing(0xfff1ec,.86)), [0,0,-8]),
      put(await phone("pharmacy-on-king-m1"), [-12,-.2,.6], [0,13,3]), put(await phone("pharmacy-on-king-m0"), [0,.6,3.4], [-2,-5,-2],1.08), put(await phone("pharmacy-on-king-m3"), [12,-.2,.6], [0,-15,-3])],
      l: [soft(0xffffff,15,28,28,[-34,40,34],[0,0,-4]), soft(0xffe0e0,3,20,30,[40,4,34],[0,0,-4])], c: { "3x2": cam([0,0,80],[0,.1,0],25.5), "3x4": cam([0,1,80],[0,0,0],25) } }; },
  "pharmacy-on-king-detail": async () => { const R = 0xa30d14; return { env: env(0xffe6e6,0xa01018), envI: .6, o: [floor(R,.5), put(mesh(slab(cross(16,6.4,1.6),3,.5), mat(0xf7f2f0,.38,{clearcoat:.5})), [0,1.5,0], [-90,0,0]),
      put(await phone("pharmacy-on-king-m4"), [0,3.44,0], [-90,0,0]), put(capsule(0xd21f28,0xffffff,1.35,3.2), [-10.6,4.35,.6], [0,24,90]), put(pill(0xffffff,1.7,1), [10.4,3.5,-2.6]), put(pill(0xd21f28,1.7,1), [11.6,3.5,2.2]), put(capsule(0xffffff,0xd21f28,1.35,3.2), [-13,1.35,-13], [0,-40,90]), put(capsule(0xd21f28,0xffffff,1.35,3.2), [13.5,1.35,12.4], [0,58,90])],
      l: [soft(0xffffff,16,24,24,[-26,40,-4],[0,0,0]), soft(0xffe0e0,3,20,20,[30,22,20],[0,0,0])], c: { "3x2": cam([12,31,22],[.4,2,.6],33) } }; },

  // ── B.O.S.S.: calm halo, soft asterisk from their site ──
  "boss-medical-clinic-devices": async () => { return { env: env(0x4f97d6,0x06182c), envI: .42, o: [cyc(mat(0x0a2442,.6),-30), soft(0x3a9bff,16,26,26,[0,18,-20],[0,18,-40]),
      put(mesh(new T.TorusGeometry(21,.42,24,160), glowing(0x4aaeff,5.5)), [0,18,-24]),
      put(asterisk(29,8.6,4.2,mat(0x1b5a94,.42)), [0,2.1,0], [-90,0,0]),
      put(await laptop("boss-medical-clinic-d0",{open:107,body:0xdfe6ee}), [-1,4.4,1], [0,14,0]), put(await phone("boss-medical-clinic-m2"), [18.4,11.7,9.2], [-8,-15,0])],
      l: [soft(0xdcefff,8,32,32,[-36,48,34],[0,6,0]), soft(0x3a9bff,6,14,36,[46,22,6],[0,8,0])], c: { "3x2": cam([5,23,74],[1,14.6,0],31) } }; },
  "boss-medical-clinic-phones": async () => ({ env: env(0x4f97d6,0x06182c), envI: .42, o: [cyc(mat(0x0a2442,.6),-22), soft(0x3a9bff,20,14,14,[0,13,-13],[0,13,-40]), put(mesh(new T.TorusGeometry(12.2,.34,24,160), glowing(0x4aaeff,5.5)), [0,12.4,-13]),
      put(await phone("boss-medical-clinic-m4"), [-11.6,9.4,-1], [-3,17,0]), put(await phone("boss-medical-clinic-m0"), [0,10.4,3.4], [-3,-4,0],1.08), put(await phone("boss-medical-clinic-m2"), [11.6,9.4,-1], [-3,-19,0])],
      l: [soft(0xdcefff,9,28,28,[-32,40,36],[0,8,0]), soft(0x3a9bff,6,14,30,[38,16,4],[0,8,0])], c: { "3x2": cam([0,12.6,60],[0,10.4,0],25.5), "3x4": cam([0,12.6,72],[0,11.6,0],25.5) } }),
  "boss-medical-clinic-detail": async () => ({ env: env(0x4f97d6,0x06182c), envI: .42, o: [floor(0x0a2340,.35), put(asterisk(14.6,4.7,2,mat(0x1b5a94,.42)), [0,1,0], [-90,0,0]), put(mesh(new T.TorusGeometry(17,.22,20,160), glowing(0x4aaeff,5.5)), [0,.25,0], [90,0,0]),
      put(await phone("boss-medical-clinic-m1"), [0,2.44,0], [-90,0,0])], l: [soft(0xdcefff,14,24,24,[-26,40,-6],[0,0,0]), soft(0x3a9bff,6,16,24,[34,18,-6],[0,0,0])], c: { "3x2": cam([-13,31,21],[.2,1.6,.3],33) } }),

  // ── King Medical Arts: packed like a blister tray ──
  "king-medical-art-pharmacy-devices": async () => ({ env: env(0xbfe0ff,0x0c1b33), envI: .6, ...(await tray({ W: 74, H: 47, big: [["page","king-medical-art-pharmacy-d0",-9.5,3.2,34,22.25],["phone","king-medical-art-pharmacy-m0",18.6,3.2,8.6,16.4]] })),
      l: [soft(0xffffff,20,44,26,[-14,82,42],[0,0,0]), soft(0x9fd2ff,9,20,36,[-84,-6,38],[0,0,0])], c: { "3x2": cam([15,-31,72],[0,-.6,0],28) } }),
  "king-medical-art-pharmacy-phones": async () => ({ env: env(0xbfe0ff,0x0c1b33), envI: .6, ...(await tray({ W: 64, H: 40, big: [["phone","king-medical-art-pharmacy-m2",-13.6,0,8.6,16.4],["phone","king-medical-art-pharmacy-m0",0,0,8.6,16.4],["phone","king-medical-art-pharmacy-m4",13.6,0,8.6,16.4]] })),
      l: [soft(0xffffff,20,40,24,[10,68,34],[0,0,0]), soft(0x9fd2ff,9,18,30,[70,-6,32],[0,0,0])], c: { "3x2": cam([-9,-20,54],[0,-.3,0],27) } }),
  "king-medical-art-pharmacy-detail": async () => ({ env: env(0xbfe0ff,0x0c1b33), envI: .6, ...(await tray({ W: 64, H: 48, big: [["phone","king-medical-art-pharmacy-m3",0,0,8.6,16.4]] })),
      l: [soft(0xffffff,20,30,20,[4,56,20],[0,0,0]), soft(0x9fd2ff,9,16,26,[-54,-4,24],[0,0,0])], c: { "3x2": cam([13,-23,27],[.4,-.6,0],33) } }),

  // ── Home hero, side cards ──
  "hero-left": async () => { const hole = rr(150,120,.1); hole.holes.push(moved(cross(19,8.4,1.8),0,0)); return { env: env(0xffe6e6,0xa01018), envI: .65, o: [put(mesh(slab(hole,4,.5), mat(0xa30d14,.5)), [0,0,-6]), backing(hole,-6), put(mesh(new T.PlaneGeometry(200,140), glowing(0xfff1ec,.86)), [0,0,-10]),
      put(await phone("pharmacy-on-king-m3"), [-5.6,2.2,-.6], [0,14,6]), put(await phone("pharmacy-on-king-m0"), [3.4,-2.2,4.2], [-2,-10,-5],1.12)], l: [soft(0xffffff,15,28,28,[-34,40,34],[0,0,-4]), soft(0xffe0e0,3,20,30,[40,4,34],[0,0,-4])], c: { "3x4": cam([0,0,80],[0,0,0],26) } }; },
  "hero-right": async () => ({ env: env(0x4f97d6,0x06182c), envI: .42, o: [cyc(mat(0x0a2442,.6),-22), soft(0x3a9bff,20,14,14,[0,13,-13],[0,13,-40]), put(mesh(new T.TorusGeometry(11.4,.36,24,160), glowing(0x4aaeff,5.5)), [0,14.6,-12]), put(asterisk(13,4,3,mat(0x1b5a94,.42)), [0,1.5,0], [-90,0,0]),
      put(await phone("boss-medical-clinic-m0"), [0,13,2], [-5,-13,4],1.25)], l: [soft(0xdcefff,10,28,28,[-32,40,36],[0,8,0]), soft(0x3a9bff,6,14,30,[38,16,4],[0,8,0])], c: { "3x4": cam([0,15.5,74],[0,12.4,0],26) } })
};
async function tray({ W, H, big }) { // navy card, device wells + pill wells on a 5.4 cm pitch wherever nothing else sits
  const P = 5.4, D = 1.6, B = .28, R = 1.95, o = [], navy = mat(0x1a4478,.55,{}), under = mat(0x0b2549,.5), wells = [], cells = [], parts = [];
  // One shape with 60 holes tears when triangulated, so the card is tiled: a one-hole slab per well, flat strips between.
  // Each slab is B oversize: its outer bevel tucks under the neighbours and the flat tops meet exactly.
  const cell = (x, y, w, h, hole) => { const s = rr(w+2*B,h+2*B,.001); s.holes.push(moved(hole,0,0)); parts.push(slab(s,D,B).translate(x,y,0)); cells.push([x-w/2,y-h/2,x+w/2,y+h/2]); };
  for (const [,,x,y,w,h] of big) cell(x, y, w+2*(B+.05), h+2*(B+.05), rr(w,h,1.9));
  const q = 2*(R+B+.04);
  for (let j = -6; j <= 6; j++) for (let i = -9; i <= 9; i++) { const x = i*P, y = j*P; if (Math.abs(x) > W/2-3.79 || Math.abs(y) > H/2-3.79) continue; if (big.some(([,,bx,by,w,h]) => Math.abs(x-bx) < w/2+2.59 && Math.abs(y-by) < h/2+2.59)) continue; wells.push([x,y,i,j]); cell(x, y, q, q, rr(2*R,2*R,R-.01)); }
  const X = W/2-1.4, Y = H/2-1.4, cuts = (k, m) => [...new Set([-m, m, ...cells.flatMap(c => [c[k], c[k+2]])])].sort((a,b) => a-b), xs = cuts(0,X), ys = cuts(1,Y); let area = 0;
  for (let j = 0; j < ys.length-1; j++) for (let i = 0; i < xs.length-1; i++) { const w = xs[i+1]-xs[i], h = ys[j+1]-ys[j], x = xs[i]+w/2, y = ys[j]+h/2; if (w < 1e-9 || h < 1e-9 || cells.some(c => x > c[0] && x < c[2] && y > c[1] && y < c[3])) continue; area += w*h; parts.push(new T.PlaneGeometry(w+.012,h+.012).toNonIndexed().translate(x,y,D/2+.002)); } // a hair wider and higher, so no seam shows
  const gap = 4*X*Y - area - cells.reduce((s,c) => s+(c[2]-c[0])*(c[3]-c[1]), 0); if (Math.abs(gap) > 1e-6) throw new Error(`tray tiles leave a gap or overlap: ${gap}`);
  const frame = rr(W,H,3); frame.holes.push(moved(rr(2*(X-B),2*(Y-B),.001),0,0)); parts.push(slab(frame,D,B));
  o.push(mesh(mergeGeometries(parts), navy), put(mesh(slab(rr(W,H,3),.5,.15), under), [0,0,-1.05]), put(mesh(new T.PlaneGeometry(500,500), mat(0x0c2147,.55)), [0,0,-1.3]));
  const kinds = [() => put(capsule(0x1b9ad6,0xffffff,.78,1.5), [0,0,0], [0,0,38]), () => pillUp(0xffffff), () => pillUp(0x7fcbee), () => put(capsule(0xffffff,0x0e6fa8,.78,1.5), [0,0,0], [0,0,-40])];
  wells.forEach(([x,y,i,j]) => { const k = ((i*7+j*3)%4+4)%4, m = kinds[k](); m.position.set(x,y,-.1); o.push(m); });
  for (const [t,n,x,y] of big) o.push(put(t === "page" ? await pageSlab(n,{w:32.4}) : await phone(n), [x,y,t === "page" ? 1.1 : 1], [0,0,0]));
  return { o };
}
// Red wall behind the red wall, cut differently, so the light behind never leaks through a seam.
const backing = (hole, z) => { const s = rr(156,126,.1); s.holes.push(...hole.holes); return put(mesh(slab(s,3.6,.5), mat(0xa30d14,.5)), [0,0,z-.02]); };
const pillUp = (c) => put(pill(c,1.35,.8), [0,0,0], [90,0,0]);
export default S;
