import * as T from "three";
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
export const capsule = (c1, c2, r = 1, len = 2.6) => { const half = (sgn, c) => { const pts = [new T.Vector2(0,len/2+r)]; for (let i = 1; i <= 14; i++) { const a = i/14*Math.PI/2; pts.push(new T.Vector2(r*Math.sin(a), len/2+r*Math.cos(a))); } pts.push(new T.Vector2(r,0)); const g = new T.LatheGeometry(pts.reverse().map(p => new T.Vector2(p.x*(sgn>0?1.03:1),p.y)), 40); if (sgn < 0) g.rotateX(Math.PI); return mesh(g, mat(c,.22,{clearcoat:1,clearcoatRoughness:.08,side:T.DoubleSide})); }; return group(half(1,c1), half(-1,c2)); };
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
