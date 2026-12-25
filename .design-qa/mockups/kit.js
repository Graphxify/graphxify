import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
const L = new T.TextureLoader(), cache = {};
export const tex = async (n) => cache[n] ??= await L.loadAsync(`/shots/${n}.png`).then(t => (t.colorSpace = T.SRGBColorSpace, t));
export const mat = (color, roughness = .55, o = {}) => new T.MeshPhysicalMaterial({ color, roughness, metalness: 0, ...o });
export const rr = (w, h, r, C = T.Shape) => { const s = new C(), x = -w/2, y = -h/2; s.moveTo(x+r,y); s.lineTo(x+w-r,y); s.absarc(x+w-r,y+r,r,-Math.PI/2,0); s.lineTo(x+w,y+h-r); s.absarc(x+w-r,y+h-r,r,0,Math.PI/2); s.lineTo(x+r,y+h); s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI); s.lineTo(x,y+r); s.absarc(x+r,y+r,r,Math.PI,1.5*Math.PI); return s; };
export const moved = (s, dx, dy, C = T.Path) => new C(s.getPoints(24).map(p => new T.Vector2(p.x+dx, p.y+dy)).filter((p,i,a) => p.distanceTo(a[(i+1)%a.length]) > 1e-4));
/** Extrude a shape, centred on z, with a soft bevel kept inside the outline. */
// Near-duplicate points make ExtrudeGeometry tear its bevels, so drop them first.
const clean = (pts) => { const o = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i-1]) > 1e-3); if (o[0].distanceTo(o.at(-1)) < 1e-3) o.pop(); return o; };
export const slab = (raw, d, bevel = .08, seg = 5) => { const shape = new T.Shape(clean(raw.getPoints(28))); shape.holes = raw.holes.map(h => new T.Path(clean(h.getPoints(28)))); const g = new T.ExtrudeGeometry(shape, { depth: Math.max(d-2*bevel,.001), bevelEnabled: bevel > 0, bevelSize: bevel, bevelOffset: -bevel, bevelThickness: bevel, bevelSegments: seg, curveSegments: 28 }); g.translate(0,0,-Math.max(d-2*bevel,.001)/2);
  // Flat caps get exact normals: thin triangles otherwise shade as hairline cracks.
  const p = g.attributes.position, n = g.attributes.normal; let hi = -1e9, lo = 1e9; for (let i = 0; i < p.count; i++) { hi = Math.max(hi,p.getZ(i)); lo = Math.min(lo,p.getZ(i)); }
  for (let i = 0; i < p.count; i += 3) { const z = [0,1,2].map(j => p.getZ(i+j)), s = z.every(v => Math.abs(v-hi) < 1e-5) ? 1 : z.every(v => Math.abs(v-lo) < 1e-5) ? -1 : 0; if (s) for (let j = 0; j < 3; j++) n.setXYZ(i+j,0,0,s); }
  return g; };
export const mesh = (g, m) => new T.Mesh(g, m);
export const put = (o, p = [0,0,0], r = [0,0,0], s = 1) => { o.position.set(...p); o.rotation.set(...r.map(a => a*Math.PI/180)); o.scale.setScalar(s); return o; };
export const group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
export const cross = (a, t, r = .6) => { const s = new T.Shape(), q = [[t,a],[-t,a],[-t,t],[-a,t],[-a,-t],[-t,-t],[-t,-a],[t,-a],[t,-t],[a,-t],[a,t],[t,t]]; // rounded outer corners
  const n = q.length; q.forEach((p,i) => { const A = q[(i+n-1)%n], B = q[(i+1)%n], u = (P) => { const l = Math.hypot(P[0]-p[0],P[1]-p[1]); return [p[0]+(P[0]-p[0])*r/l, p[1]+(P[1]-p[1])*r/l]; }, a1 = u(A), b1 = u(B); s[i ? "lineTo" : "moveTo"](...a1); s.quadraticCurveTo(...p, ...b1); }); s.closePath(); return s; };
/** B.O.S.S.'s own rounded asterisk: three crossing capsules. */
export const asterisk = (R, t, d, m, bevel = .5) => group(...[0,60,120].map((a, i) => put(mesh(slab(rr(2*R,2*t,t*.94), d+i*.02, bevel), m), [0,0,0], [0,0,a+30])));
export const lobes = (R, k = 6, depth = .2) => { const s = new T.Shape(); for (let i = 0; i <= 240; i++) { const a = i/240*Math.PI*2, r = R*(1-depth+depth*Math.cos(k*a)); s[i ? "lineTo" : "moveTo"](r*Math.cos(a), r*Math.sin(a)); } return s; };

const screenMat = (map, glow) => new T.MeshPhysicalMaterial({ color: 0, roughness: .12, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow, specularIntensity: .3 });
const screen = (w, h, r, map, glow) => { const g = new T.ShapeGeometry(rr(w,h,r), 24), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i)/w+.5, p.getY(i)/h+.5); const m = mesh(g, screenMat(map, glow)); m.userData.screen = true; return m; };
const metal = (c, r = .3) => new T.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r });

/** Phone facing +Z, 7.2 x 15 cm. */
export async function phone(name, { body = 0x3b3b40, glow = 1 } = {}) {
  const w = 7.16, h = 15, d = .84, sh = 14.62, sw = sh*390/844, m = metal(body, .28), g = group(
    mesh(slab(rr(w,h,1.28), d, .16), m),
    put(mesh(slab(rr(w-.2,h-.2,1.2), .06, .025), mat(0x050506,.15)), [0,0,d/2]),
    put(screen(sw,sh,1.1,await tex(name),glow), [0,0,d/2+.034]),
    put(mesh(new T.ShapeGeometry(rr(2.14,.62,.31),16), mat(0x000000,.2)), [0, sh/2-.53, d/2+.038]));
  for (const [x,y,l] of [[w/2,1.8,1.9],[-w/2,3.4,.6],[-w/2,2.2,1.05],[-w/2,.9,1.05]]) g.add(put(mesh(slab(rr(.3,l,.1),.26,.05), m), [x*1.004,y,0], [0,0,0]));
  return g;
}
/** Laptop: base rests on y=0, front edge toward +Z. `open` = lid angle from the keyboard. */
export async function laptop(name, { open = 108, body = 0xe3e4e8, glow = 1 } = {}) {
  const W = 31.4, D = 22, H = 1, m = new T.MeshPhysicalMaterial({ color: body, metalness: .45, roughness: .42 }), dark = mat(0x0b0b0d,.5), lie = [-90,0,0];
  const g = group(put(mesh(slab(rr(W,D,1.1), H, .16), m), [0,H/2,0], lie), put(mesh(slab(rr(27.6,11.2,.5),.04,.01), dark), [0,H+.005,-3.6], lie), put(mesh(slab(rr(13,8,.45),.04,.012), metal(0xb9babf,.3)), [0,H+.003,6.2], lie));
  const keys = [], rows = [[14,1.7],[14,1.7],[14,1.7],[13,1.83],[12,1.98]];
  rows.forEach(([n,kw],r) => { for (let i = 0; i < n; i++) { const k = slab(rr(kw,1.75,.22),.16,.05,2); k.rotateX(-Math.PI/2); k.translate((i-(n-1)/2)*(kw+.24), H+.09, -7.9+r*2.0); keys.push(k); } });
  const bottom = [[-10.9,3.3],[-7.2,3.3],[0,10.4],[7.2,3.3],[10.9,3.3]];
  bottom.forEach(([x,kw]) => { const k = slab(rr(kw,1.2,.22),.16,.05,2); k.rotateX(-Math.PI/2); k.translate(x, H+.09, 1.75-.05); keys.push(k); });
  g.add(mesh(mergeGeometries(keys), mat(0x18181b,.55)));
  const lh = 20.9, sw = 29.9, s = sw*10/16, lid = group(put(mesh(slab(rr(W,lh,1.1),.5,.12), m), [0,lh/2,-.25]), put(mesh(slab(rr(W-.3,lh-.3,1),.05,.02), mat(0x060607,.18)), [0,lh/2,.0]), put(screen(sw,s,.45,await tex(name),glow), [0,lh/2+.45,.03]));
  g.add(put(lid, [0,H-.1,-D/2+.35], [90-open,0,0])); return g;
}
/** Floating page: a thin glass-edged slab showing a desktop screen, 16:10. */
export async function pageSlab(name, { w = 30, glow = 1, edge = 0xffffff } = {}) { const h = w*10/16; return group(mesh(slab(rr(w+.5,h+.5,1.15),.7,.18), mat(edge,.25,{clearcoat:1})), put(screen(w,h,.95,await tex(name),glow), [0,0,.36])); }

export const capsule = (c1, c2, r = 1, len = 2.6) => { const half = (sgn, c) => { const pts = [new T.Vector2(0,len/2+r)]; for (let i = 1; i <= 14; i++) { const a = i/14*Math.PI/2; pts.push(new T.Vector2(r*Math.sin(a), len/2+r*Math.cos(a))); } pts.push(new T.Vector2(r,0)); const g = new T.LatheGeometry(pts.reverse().map(p => new T.Vector2(p.x*(sgn>0?1.03:1),p.y)), 40); if (sgn < 0) g.rotateX(Math.PI); return mesh(g, mat(c,.22,{clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide})); }; return group(half(1,c1), half(-1,c2)); };
export const pill = (c, r = 1.3, h = .75) => mesh(new T.LatheGeometry([[0,-h/2],[r*.8,-h/2],[r*.95,-h*.36],[r,-h*.15],[r,h*.15],[r*.95,h*.36],[r*.8,h/2],[0,h/2]].map(p => new T.Vector2(...p)), 48), mat(c,.35,{clearcoat:.6}));
/** Toy plane, nose toward +X, about 10 cm long. */
export function plane(c = 0xffffff, accent = 0xff6200) {
  const m = mat(c,.25,{clearcoat:1}), a = mat(accent,.3,{clearcoat:1}), pts = [[0,-5],[.18,-4.8],[.42,-3.6],[.72,-1.8],[.8,0],[.8,2.6],[.68,3.8],[.42,4.6],[.16,4.95],[0,5]].map(p => new T.Vector2(...p));
  const f = mesh(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(50).map(p => new T.Vector2(Math.max(p.x,0),p.y)), 40), m); f.rotation.z = -Math.PI/2;
  const poly = (q,d,b) => slab(new T.Shape(q.map(p => new T.Vector2(...p))),d,b,3);
  const wing = (s) => put(mesh(poly([[1.5,0],[-1,0],[-2.6,5.6*s],[-1.6,5.6*s]].map(p=>p) ,.22,.08), m), [0,-.2,0], [90,0,0]);
  const tail = (s) => put(mesh(poly([[-3.4,0],[-4.6,0],[-5.3,2*s],[-4.6,2*s]],.16,.05), m), [0,.15,0], [90,0,0]);
  const eng = (s) => put(mesh(new T.CapsuleGeometry(.36,.9,8,20), a), [.35,-.62,2*s], [0,0,90]);
  return group(f, wing(1), wing(-1), tail(1), tail(-1), mesh(poly([[-3.2,.3],[-4.8,.3],[-5.6,2.5],[-4.7,2.5]],.18,.06), a), eng(1), eng(-1));
}
export const soft = (color, intensity, w, h, p, at = [0,0,0]) => { const l = new T.RectAreaLight(color, intensity, w, h); l.position.set(...p); l.lookAt(...at); return l; };
export const glowing = (c, i) => new T.MeshStandardMaterial({ color: 0, emissive: c, emissiveIntensity: i });
/** Seamless studio sweep: floor curving up into a back wall at z. */
export const cyc = (m, z = -24, r = 14) => { const p = [[160,0]]; for (let i = 0; i <= 24; i++) { const a = i/24*Math.PI/2; p.push([z+r-r*Math.sin(a), r-r*Math.cos(a)]); } p.push([z,200]); const v = [], n = [], ix = []; p.forEach(([Z,Y],i) => { const a = i === 0 ? 0 : i > 25 ? Math.PI/2 : (i-1)/24*Math.PI/2; for (const x of [-260,260]) { v.push(x,Y,Z); n.push(0,Math.cos(a),Math.sin(a)); } if (i) { const b = i*2; ix.push(b-2,b-1,b, b-1,b+1,b); } }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v,3)); g.setAttribute("normal", new T.Float32BufferAttribute(n,3)); g.setAttribute("uv", new T.Float32BufferAttribute(v.length/3*2,2)); g.setIndex(ix); m.side = T.DoubleSide; return mesh(g, m); };
/** Painted dusk sky seen through the cabin windows. */
export const skyTex = () => { const c = document.createElement("canvas"); c.width = 2048; c.height = 1024; const x = c.getContext("2d"), g = x.createLinearGradient(0,0,0,1024); [[0,"#2f8fe0"],[.42,"#8ecbf3"],[.66,"#ffe1bf"],[1,"#ffb27a"]].forEach(s => g.addColorStop(...s)); x.fillStyle = g; x.fillRect(0,0,2048,1024); let s = 7; const R = () => (s = s*16807%2147483647)/2147483647; x.filter = "blur(16px)"; for (let i = 0; i < 26; i++) { const cx = R()*2048, cy = 430+R()*330; for (let j = 0; j < 9; j++) { x.fillStyle = `rgba(255,255,255,${.18+R()*.3})`; x.beginPath(); x.ellipse(cx+(R()-.5)*230, cy+(R()-.5)*34, 40+R()*75, 14+R()*24, 0, 0, 7); x.fill(); } } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export { T };
