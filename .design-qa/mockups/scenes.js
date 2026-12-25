import { T, mat, rr, moved, slab, mesh, put, group, cross, asterisk, phone, laptop, capsule, pill, soft, glowing, cyc, skyTex, planeShadow } from "./kit.js";
// One idea per image: one device, at most one prop, the rest is empty space.
const cam = (p, at, fov) => ({ p, at, fov });
const env = (top, bottom) => ({ top, bottom });

// ── FlyUp Line: the window seat ──
const O = 0xff7420, warm = { env: env(0xfff0e2,0xff9a55), envI: .6 };
const cabin = ({ w, h, y, z }) => { // orange wall with one aeroplane window, light behind
  const s = rr(260,150,.1), ring = rr(w+4,h+4,(w+4)*.46); s.holes.push(moved(rr(w,h,w*.46),0,y-60)); ring.holes.push(moved(rr(w-.1,h-.1,(w-.1)*.46),0,0));
  return group(put(mesh(slab(s,3,.35), mat(O,.6)), [0,60,z]), put(mesh(slab(ring,1.4,.5), mat(0xff8534,.35,{clearcoat:.6})), [0,y,z+2])); };
const sky = (z, y, k = 1) => put(mesh(new T.PlaneGeometry(150*k,75*k), new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: skyTex(), emissiveIntensity: 1.05 })), [0,y,z]);
const floor = (m) => put(mesh(new T.PlaneGeometry(400,400), m), [0,0,0], [-90,0,0]);

// ── Pharmacy On King: the cross ──
const R = 0xa30d14, white = () => mat(0xf7f2f0,.4,{clearcoat:.5}), red = { env: env(0xffffff,0xd8a0a0), envI: .7 };

// ── B.O.S.S.: one calm ring. No pills: this is an addiction clinic ──
const blue = { env: env(0x4f97d6,0x06182c), envI: .42 }, night = () => mat(0x0a2442,.6);
const ring = (r, y, z) => put(mesh(new T.TorusGeometry(r,r*.022,24,160), glowing(0x4aaeff,5.5)), [0,y,z]);

// ── King Medical Arts: one oversized dose ──
const N = 0x173b6b, navy = { env: env(0xbfe0ff,0x0c1b33), envI: .6 };

export default {
  "flyup-line-laptop": async () => ({ ...warm, o: [floor(mat(O,.5)), cabin({w:40,h:49,y:25.5,z:-26}), sky(-52,31,1.4), put(await laptop("flyup-line-d0",{open:106}), [0,0,4], [0,12,0])],
      l: [soft(0xfff1e4,9,30,30,[-34,46,34],[0,8,0]), soft(0xffffff,3,20,30,[46,24,30],[0,8,0])], c: { "3x2": cam([4,18,92],[0,18.5,0],33), "4x3": cam([4,18,88],[0,17.5,0],36) } }),
  "flyup-line-phone": async () => ({ ...warm, o: [cabin({w:15,h:22,y:15,z:-14}), sky(-30,14), put(await phone("flyup-line-m0"), [0,15,-6], [-3,-14,-3], 1.08)],
      l: [soft(0xfff1e4,10,26,26,[-30,46,34],[0,14,-10]), soft(0xffffff,3,20,30,[40,14,30],[0,14,-10])], c: { "3x2": cam([0,16,69],[0,15,-10],21.5) } }),
  "flyup-line-closeup": async () => ({ ...warm, o: [floor(planeShadow(O)), put(await phone("flyup-line-m1"), [-3.4,6,-1.6], [-90,0,0])],
      l: [soft(0xfff1e4,7,40,40,[-30,50,-6],[0,0,0]), soft(0xffffff,3,20,20,[30,20,16],[0,0,0])], c: { "3x2": cam([-5,54,22],[1.2,0,.4],33) } }),

  "pharmacy-on-king-laptop": async () => ({ ...red, o: [cyc(mat(R,.55),-40), put(mesh(slab(cross(27,12.5,2.4),4,.6), white()), [0,2,0], [-90,0,0]), put(await laptop("pharmacy-on-king-d1",{open:107}), [0,4,-.5], [0,14,0])],
      l: [soft(0xffffff,17,34,34,[-36,52,34],[0,6,0]), soft(0xffffff,4,20,34,[48,26,24],[0,8,0])], c: { "3x2": cam([7,42,84],[0,7.6,0],34) } }),
  "pharmacy-on-king-phone": async () => ({ ...red, o: [put(mesh(new T.PlaneGeometry(400,300), mat(R,.5)), [0,0,-6]), put(mesh(slab(rr(16.6,7.3,1.3),2.2,.5), white()), [0,0,-1.2]), put(await phone("pharmacy-on-king-m0"), [0,0,.9])],
      l: [soft(0xffffff,16,28,28,[-34,40,34],[0,0,-4]), soft(0xffe0e0,3,20,30,[40,4,34],[0,0,-4])], c: { "3x2": cam([14,7,66],[0,0,0],20.5), "3x4": cam([14,7,66],[0,0,0],24) } }),
  "pharmacy-on-king-closeup": async () => ({ ...red, o: [floor(mat(R,.5)), put(mesh(slab(cross(15,6.2,1.6),3,.5), white()), [0,1.5,0], [-90,0,0]), put(await phone("pharmacy-on-king-m4"), [0,3.44,0], [-90,0,0])],
      l: [soft(0xffffff,16,24,24,[-26,40,-4],[0,0,0]), soft(0xffe0e0,3,20,20,[30,22,20],[0,0,0])], c: { "3x2": cam([12,36,23],[0,2,.3],36) } }),

  "boss-medical-clinic-laptop": async () => ({ ...blue, o: [cyc(night(),-30), soft(0x3a9bff,16,26,26,[0,18,-20],[0,18,-40]), ring(22,20,-24), put(await laptop("boss-medical-clinic-d0",{open:107,body:0xdfe6ee}), [0,0,2], [0,12,0])],
      l: [soft(0xdcefff,8,32,32,[-36,48,34],[0,6,0]), soft(0x3a9bff,6,14,36,[46,22,6],[0,8,0])], c: { "3x2": cam([4,18,86],[0,15.5,0],31) } }),
  "boss-medical-clinic-phone": async () => ({ ...blue, o: [cyc(night(),-22), soft(0x3a9bff,20,14,14,[0,13,-13],[0,13,-40]), ring(12.2,13,-13), put(await phone("boss-medical-clinic-m0"), [0,11.4,3], [-4,-13,3],1.05)],
      l: [soft(0xdcefff,9,28,28,[-32,40,36],[0,8,0]), soft(0x3a9bff,6,14,30,[38,16,4],[0,8,0])], c: { "3x2": cam([0,12.6,66],[0,11.4,0],25.5), "3x4": cam([0,12.6,72],[0,11.6,0],25) } }),
  "boss-medical-clinic-closeup": async () => ({ ...blue, o: [floor(mat(0x0a2340,.8)), put(asterisk(14.6,4.7,2,mat(0x1b5a94,.42)), [0,1,0], [-90,0,0]), put(await phone("boss-medical-clinic-m1"), [0,2.44,0], [-90,0,0])],
      l: [soft(0xdcefff,14,24,24,[-26,40,-6],[0,0,0]), soft(0x3a9bff,6,16,24,[34,18,-6],[0,0,0])], c: { "3x2": cam([-13,37,24],[.2,1.4,.3],35) } }),

  "king-medical-art-pharmacy-laptop": async () => ({ ...navy, o: [cyc(mat(N,.6),-40), put(mesh(slab(rr(50,50,24.99),6,2.4,14), white()), [0,3,0], [-90,0,0]), put(await laptop("king-medical-art-pharmacy-d0",{open:107}), [0,6,0], [0,14,0])],
      l: [soft(0xffffff,14,34,34,[-36,52,34],[0,6,0]), soft(0x9fd2ff,7,20,34,[48,26,20],[0,8,0])], c: { "3x2": cam([5,30,86],[0,12.5,0],31) } }),
  "king-medical-art-pharmacy-phone": async () => ({ ...navy, o: [cyc(mat(N,.6),-26), put(capsule(0x1b9ad6,0xffffff,4,9), [7.2,8.5,-3.4], [0,0,0]), put(await phone("king-medical-art-pharmacy-m0"), [-3.6,7.4,1.2], [-9,12,0])],
      l: [soft(0xffffff,14,28,28,[-32,42,34],[0,7,0]), soft(0x9fd2ff,7,16,30,[40,16,10],[0,7,0])], c: { "3x2": cam([0,12,66],[1.7,8.3,0],22.5) } }),
  "king-medical-art-pharmacy-closeup": async () => ({ ...navy, ...(await blister("king-medical-art-pharmacy-m3")),
      l: [soft(0xffffff,20,30,20,[4,56,20],[0,0,0]), soft(0x9fd2ff,9,16,26,[-54,-4,24],[0,0,0])], c: { "3x2": cam([10,-26,42],[0,-.3,0],32) } })
};
async function blister(shot) { // compliance packaging: a phone and two tablets, each in its own pocket
  // Tiled as one-hole slabs plus flat strips: a single shape with three holes shows hairline cracks. Each slab's outer bevel tucks under its neighbours.
  const D = 1.6, B = .28, m = mat(0x1a4478,.55), Y = 11, o = [];
  const strip = (x0, x1, y0, y1) => o.push(put(mesh(new T.PlaneGeometry(x1-x0+.02,y1-y0+.02), m), [(x0+x1)/2,(y0+y1)/2,D/2+.002]));
  for (const [x, w, hole] of [[-12,12,rr(8,8,3.99)],[0,12,rr(8.6,16.4,1.9)],[12,12,rr(8,8,3.99)]]) { const s = rr(w+2*B,2*Y+2*B,.001); s.holes.push(moved(hole,0,0)); o.push(put(mesh(slab(s,D,B), m), [x,0,0])); }
  strip(-150,-18,-100,100); strip(18,150,-100,100); strip(-18,18,Y,100); strip(-18,18,-100,-Y);
  return { o: [...o, put(mesh(new T.PlaneGeometry(300,300), mat(0x0b2549,.5)), [0,0,-1]), put(await phone(shot), [0,0,1]), ...[-12,12].map(x => put(pill(0xffffff,2.9,1.5), [x,0,.1], [90,0,0]))] };
}
