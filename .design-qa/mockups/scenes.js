import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { T, tex, mat, rr, moved, slab, mesh, put, group, capsule, plane, soft, glowing, cyc, skyTex } from "./kit.js";
// Each website becomes an object from the client's own world. The prints are untouched captures of the live site.
const cam = (p, at, fov) => ({ p, at, fov }), env = (top, bottom) => ({ top, bottom });
const BAR = 47/844; // the captures start with a phone status bar: leave it off printed things
const dusk = () => { const c = document.createElement("canvas"); c.width = 64; c.height = 1024; const x = c.getContext("2d"), g = x.createLinearGradient(0,0,0,1024); [[0,"#f25a00"],[.16,"#f25a00"],[.47,"#ff7a26"],[.7,"#ffa362"],[.86,"#ffd0a6"],[1,"#ffd0a6"]].forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0,0,64,1024); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
const print = async (name, lift = .25, crop = 0) => { const t = await tex(name); const m = new T.MeshPhysicalMaterial({ map: t, roughness: .55, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: lift, side: T.DoubleSide }); m.userData.crop = crop; return m; };
const printed = (g, m) => { const uv = g.attributes.uv, c = m.userData.crop; if (c) for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i)*(1-c)); const o = mesh(g, m); o.userData.screen = true; return o; };
const rod = (a, b, r, m) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), o = mesh(new T.CylinderGeometry(r,r,A.distanceTo(B),12), m); o.position.copy(A).lerp(B,.5); o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0), B.sub(A).normalize()); return o; };

const wall = (c, z = 0) => put(mesh(new T.PlaneGeometry(500,400), mat(c,.55)), [0,0,z]);
const floor = (c, r = .55) => put(mesh(new T.PlaneGeometry(500,500), mat(c,r)), [0,0,0], [-90,0,0]);
const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, ...f(p.getX(i), p.getY(i), p.getZ(i))); g.computeVertexNormals(); return g; };
const RATIO = 797/390; // phone capture without its status bar

export default {
  "flyup-line-tag": async () => { // luggage tag
    const pw = 11.6, ph = pw*RATIO, w = pw+1.8, top = ph/2+5.6, b = -ph/2-.9, s = new T.Shape(); [[-w/2+1,b],[w/2-1,b],[w/2,b+1],[w/2,top-3.4],[w/2-3.2,top],[-w/2+3.2,top],[-w/2,top-3.4],[-w/2,b+1]].forEach((q,i) => s[i ? "lineTo" : "moveTo"](...q)); s.closePath(); s.holes.push(moved(rr(1.7,1.7,.849),0,top-2.6));
    const y = top-2.6, loop = (d) => new T.CatmullRomCurve3([[0,y,-.9],[.1*d,y+.1,.7],[.7*d,y+4,.9],[1.5*d,y+10,.4],[2.2*d,y+22,.2]].map(q => new T.Vector3(...q))), strap = mat(0x17171a,.45);
    return { env: env(0xffffff,0xffd9bd), envI: .6, o: [wall(0xff7420,-3.4), put(group(mesh(slab(s,.42,.1), mat(0xffffff,.5)), put(mesh(new T.TorusGeometry(1.12,.3,16,60), mat(0xff6200,.35,{clearcoat:.5})), [0,y,.24]), put(printed(new T.PlaneGeometry(pw,ph), await print("flyup-line-m0",.12,BAR)), [0,0,.225]), ...[-1,1].map(d => mesh(new T.TubeGeometry(loop(d),80,.3,12), strap))), [0,-3.2,0], [-3,14,-9])],
      l: [soft(0xffffff,9.5,26,26,[-34,34,40],[0,0,0]), soft(0xffffff,2,20,30,[44,0,40],[0,0,0])], c: { "3x2": cam([0,0,80],[0,.4,0],27) } }; },
  "flyup-line-shade": async () => { // aeroplane window, the site on the pull-down shade
    const w = 18, h = 31, r = 7.6, hole = rr(260,200,.1), ring = rr(w+4.4,h+4.4,r+2.2); hole.holes.push(moved(rr(w,h,r),0,0)); ring.holes.push(moved(rr(w-.1,h-.1,r),0,0)); const pw = 11, ph = pw*RATIO, cy = h/2-2.2-ph/2, low = cy-ph/2-1.7;
    return { env: env(0xffffff,0xffd9bd), envI: .6, o: [put(mesh(slab(hole,3,.35), mat(0xff7420,.6)), [0,0,-1.5]), put(mesh(slab(ring,1.6,.6), mat(0xff8a3c,.35,{clearcoat:.6})), [0,0,.5]), put(mesh(new T.PlaneGeometry(90,45), new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: skyTex(), emissiveIntensity: 1.05 })), [0,2,-12]),
      put(mesh(slab(rr(w+3,34,.3),.4,.1), mat(0xfbfaf8,.5)), [0,low+17,-1.5]), put(mesh(slab(rr(w+3,.9,.3),.9,.2), mat(0xf1efec,.4)), [0,low+.1,-1.3]), put(mesh(slab(rr(4.6,.8,.4),1,.25), mat(0xff6200,.35)), [0,low+.1,-.95]), put(printed(new T.PlaneGeometry(pw,ph), await print("flyup-line-m3",.25,BAR)), [0,cy,-1.28])],
      l: [soft(0xffffff,8.5,26,26,[-28,30,44],[0,0,0]), soft(0xffffff,3,20,30,[40,4,40],[0,0,0])], c: { "3x2": cam([9,3,80],[0,0,0],27) } }; },

  "pharmacy-on-king-bag": async () => { // paper pharmacy bag
    const W = 17.5, H = 29, D = 9, f = (x, y, z) => { const v = y/H+.5, k = 1-.86*Math.pow(v,1.25), side = Math.max(0,Math.abs(x)/(W/2)-.97)/.03, n = .1*Math.sin(x*1.3+y*.9)+.08*Math.sin(x*.7-y*1.7)+.05*Math.sin(x*2.9+y*2.3); return [x*(1+.012*Math.sin(y*.8)) - Math.sign(x)*side*(1-Math.abs(z)/(D/2))*2.6*v, y, z*k + Math.sign(z)*n*(.35+.65*v)]; };
    const paper = mat(0xfbf8f4,.75), pw = 11.6, ph = pw*RATIO, print3 = bend(new T.PlaneGeometry(pw,ph,60,100).translate(0,-1.6,D/2), (x,y,z) => { const q = f(x,y,z); return [q[0],q[1],q[2]+.07]; });
    return { env: env(0xffffff,0xd8a0a0), envI: .7, o: [cyc(mat(0xa30d14,.55),-40), put(group(mesh(bend(new T.BoxGeometry(W,H,D,70,110,30), f), paper), printed(print3, await print("pharmacy-on-king-m4",.1,BAR)), put(mesh(slab(rr(W+.1,3.6,.15),.35,.1), paper), [0,H/2-1.5,1.15], [-4,0,0]), put(mesh(slab(rr(1.9,.32,.15),.16,.05), mat(0xc9ccd2,.25,{metalness:1})), [0,H/2-1.5,1.42], [-4,0,0])), [0,H/2+.05,0], [0,-16,0])],
      l: [soft(0xffffff,10.5,30,34,[-40,42,36],[0,12,0]), soft(0xffffff,4,18,34,[44,24,30],[0,12,0])], c: { "3x2": cam([3,20,82],[0,13.8,0],27) } }; },
  "pharmacy-on-king-bandage": async () => { // sticking plaster
    const L = 58, h = 17, r = h/2, z = (x) => 3.4-x*x*.0052, strip = (dz) => bend(new T.PlaneGeometry(L,h,260,40), (x,y) => { const e = Math.max(0,Math.abs(x)-(L/2-r)); return [x, y*Math.sqrt(Math.max(0,1-(e/r)**2)), z(x)+dz]; });
    const tan = mat(0xf0bd96,.6,{side:T.DoubleSide}), dots = []; for (const s of [-1,1]) for (let i = 0; i < 4; i++) for (let j = -2; j <= 2; j++) { const x = s*(16.4+i*2.5), y = j*2.7; if (i === 3 && Math.abs(j) === 2) continue; dots.push(new T.CircleGeometry(.34,24).rotateY(Math.atan(.0104*x)).translate(x,y,z(x)+.03)); }
    const pw = 26.2, ph = pw*10/16, pad = (w, hh, dz) => bend(new T.PlaneGeometry(w,hh,120,10), (x,y) => [x,y,z(x)+dz]);
    return { env: env(0xffffff,0xd8a0a0), envI: .7, o: [wall(0xa30d14), put(group(mesh(strip(0),tan), mesh(strip(-.18),tan), mesh(mergeGeometries(dots), mat(0xb9805a,.7)), mesh(pad(pw+.5,ph+.3,.16), mat(0xffffff,.6,{side:T.DoubleSide})), printed(pad(pw,ph,.22), await print("pharmacy-on-king-d1",.15))), [0,0,0], [0,0,14])],
      l: [soft(0xffffff,12.5,30,30,[-36,40,36],[0,0,0]), soft(0xffffff,3,20,30,[44,-10,40],[0,0,0])], c: { "3x2": cam([0,-9,84],[0,0,0],32) } }; },

  "boss-medical-clinic-mat": async () => { // welcome mat at an open doorway
    const pw = 31, ph = pw*10/16, hole = rr(260,160,.1); hole.holes.push(moved(rr(22,44,.2),0,22-60)); const fr = []; for (const s of [-1,1]) for (let i = 0; i < 62; i++) { const zz = -ph/2-.5+i/61*(ph+1), j = Math.sin(i*12.9)*.5; fr.push(new T.CylinderGeometry(.11,.09,1.7+j*.3,6).rotateZ(Math.PI/2).rotateY(j*.28).translate(s*(pw/2+1.7),.16,zz)); }
    return { env: env(0x3f7fbe,0x06182c), envI: .32, o: [floor(0x0d2c50,.6), put(mesh(slab(hole,2,.12), mat(0x0d2c50,.6)), [0,60,-19]), put(mesh(new T.PlaneGeometry(70,60), glowing(0xeaf5ff,2.4)), [0,24,-34]),
      put(group(put(mesh(slab(rr(pw+1.8,ph+1.8,.5),.7,.2), mat(0x1b5a94,.85)), [0,.36,0], [-90,0,0]), put(printed(new T.PlaneGeometry(pw,ph), Object.assign(await print("boss-medical-clinic-d0",.3), { roughness: 1, specularIntensity: 0 })), [0,.73,0], [-90,0,0]), mesh(mergeGeometries(fr), mat(0x9fc0e0,.9))), [0,0,0], [0,7,0])],
      l: [soft(0xd8edff,13,20,34,[0,20,-28],[0,2,14]), soft(0xeaf4ff,3.2,34,34,[-20,64,34],[0,0,0])], c: { "3x2": cam([-7,46,50],[0,1.5,-3.2],33) } }; },
  "boss-medical-clinic-lantern": async () => { // lantern in the dark
    const pw = 11.4, ph = pw*RATIO, w = pw+1.7, dark = mat(0x0a1626,.35,{metalness:.6}), faces = []; for (const [i, n] of ["m2","m0","m2","m0"].entries()) faces.push(put(group(put(printed(new T.PlaneGeometry(pw,ph), await print(`boss-medical-clinic-${n}`,1.02,BAR)), [0,0,w/2-.2]), put(mesh(new T.PlaneGeometry(w-.2,ph+.6), glowing(0xffffff,1)), [0,0,w/2-.26])), [0,0,0], [0,i*90,0]));
    const post = [[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,z]) => put(mesh(slab(rr(.9,ph+1,.2),.9,.12), dark), [x*(w/2+.12),0,z*(w/2+.12)])), plate = (s, y, hh) => put(mesh(slab(rr(s,s,.5),hh,.18), dark), [0,y,0], [-90,0,0]);
    return { env: env(0x2f6ba6,0x06182c), envI: .28, o: [cyc(mat(0x0d2c50,.5),-30), put(group(...faces, ...post, plate(w+2.4,-ph/2-.8,.9), plate(w+2.4,ph/2+.8,.9), plate(w-1.6,ph/2+1.7,1), put(mesh(new T.TorusGeometry(2.7,.32,16,80), dark), [0,ph/2+4.5,0], [0,45,0])), [0,ph/2+1.3,0], [0,-36,0])],
      l: [soft(0xbfe0ff,14,16,16,[-9,12,13],[-16,0,24]), soft(0xbfe0ff,14,16,16,[12,12,10],[24,0,20]), soft(0x3a9bff,5,24,24,[0,40,-14],[0,14,-40])], c: { "3x2": cam([0,19,84],[0,14.6,0],27) } }; },

  "king-medical-art-pharmacy-box": async () => { // medicine box with a blister pack
    const W = 28, H = W*10/16, D = 6.4, q = .22, card = mat(0xfdfdfd,.5), pack = []; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) pack.push(put(capsule(0x1b9ad6,0xffffff,1,2), [(i-2)*4.6,(j-1)*4.4,.35], [0,0,90]));
    return { env: env(0xbfe0ff,0x0c1b33), envI: .6, o: [cyc(mat(0x173b6b,.6),-34), put(group(put(mesh(slab(rr(W,H,.1),q,.05), card), [0,0,D/2]), put(mesh(slab(rr(W,H,.1),q,.05), card), [0,0,-D/2]), ...[1,-1].map(s => put(mesh(slab(rr(W,D+q,.1),q,.05), card), [0,s*H/2,0], [90,0,0])), put(mesh(slab(rr(D+q,H,.1),q,.05), card), [-W/2,0,0], [0,90,0]), put(mesh(slab(rr(5,H-1,1.6),q,.05), card), [W/2+1.5,0,-D/2-1.9], [0,52,0]),
      put(printed(new T.PlaneGeometry(W-.1,H-.1), await print("king-medical-art-pharmacy-d0",.25)), [0,0,D/2+q/2+.02]), put(group(mesh(slab(rr(25,14.4,1.2),.24,.08), mat(0xdbe4ee,.25,{metalness:.75})), ...pack), [W/2-.6,-.6,.4])), [-3.5,H/2+.15,0], [0,-24,0])],
      l: [soft(0xffffff,14,30,30,[-34,44,44],[0,8,0]), soft(0xffffff,6,20,34,[50,22,30],[0,8,0])], c: { "3x2": cam([4,22,84],[2.2,8.4,0],30) } }; },
  "king-medical-art-pharmacy-house": async () => { // a small house: home health care
    const L = 29, H = 20.6, D = 17, R = 7.6, white = mat(0xf6f9fc,.55), blue = mat(0x1b9ad6,.45), g = new T.Shape(); [[-D/2,0],[D/2,0],[D/2,H],[0,H+R],[-D/2,H]].forEach((q,i) => g[i ? "lineTo" : "moveTo"](...q)); g.closePath(); const body = new T.ExtrudeGeometry(g, { depth: L, bevelEnabled: false }).translate(0,0,-L/2); const a = Math.atan2(R,D/2), sl = Math.hypot(R,D/2)+.9, pw = 28.4, ph = pw*10/16;
    return { env: env(0xbfe0ff,0x0c1b33), envI: .6, o: [cyc(mat(0x173b6b,.6),-40), put(group(put(mesh(body, white), [0,0,0], [0,90,0]), ...[1,-1].map(s => put(mesh(slab(rr(L+2.4,sl,.25),.9,.2).translate(0,-sl/2+.3,.5), blue), [0,H+R,0], [s > 0 ? -(90-a*180/Math.PI) : 90-a*180/Math.PI, s > 0 ? 0 : 180, 0])), put(mesh(slab(rr(2.6,7,.2),2.6,.15), white), [8,H+R-.6,-4]), put(printed(new T.PlaneGeometry(pw,ph), await print("king-medical-art-pharmacy-d1",.12)), [0,ph/2+.3,D/2+.03])), [0,0,0], [0,-28,0])],
      l: [soft(0xffffff,9.5,34,34,[-30,50,46],[0,8,0]), soft(0xffffff,5,20,34,[56,24,24],[0,8,0])], c: { "3x2": cam([2,24,92],[0,13.4,0],32) } }; },

  "flyup-line-banner": async () => { // aerial banner
    const W = 50, H = W*10/16, wave = (u, v) => 3*Math.sqrt(u)*Math.sin(u*9.4+v*1.1) + .5*Math.sin(u*19+1)*u, g = new T.PlaneGeometry(W,H,160,60), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i)/W+.5, v = p.getY(i)/H; p.setZ(i, wave(u,v)); p.setY(i, p.getY(i) - 1.6*u*u + .5*Math.sin(u*7)*u); } g.computeVertexNormals();
    const back = g.clone(); back.translate(0,0,-.12); const w = mat(0xffffff,.4), x = -W/2, hitch = [x-12.6,1.5,.6];
    return { env: env(0xfff0e2,0xffb27a), envI: .5, o: [put(mesh(new T.PlaneGeometry(420,170), new T.MeshStandardMaterial({ color: 0, emissive: 0xffffff, emissiveMap: dusk(), emissiveIntensity: 1 })), [0,0,-70]),
      put(group(printed(g, await print("flyup-line-d0",.4)), mesh(back, mat(0xffffff,.6,{side:T.DoubleSide})), rod([x,-H/2-.5,0],[x,H/2+.5,0],.34,mat(0x1a1a1d,.35)), rod([x,H/2,0],hitch,.07,w), rod([x,-H/2,0],hitch,.07,w)), [9.5,-1.5,0], [0,-12,4]),
      put(plane(0xffffff,0x1a1a1d), [-33.6,-3.4,9.6], [10,166,-6], 1.8)],
      l: [soft(0xffffff,7,50,50,[-50,50,40],[0,0,0]), soft(0xffffff,1.5,40,40,[50,10,50],[0,0,0])], c: { "3x2": cam([0,0,100],[-3,-1,0],39), "4x3": cam([0,0,100],[-2.4,-1,0],40) } }; },

  "pharmacy-on-king-bottle": async () => { // medicine bottle
    const r = 8.4, h = 27, lathe = (q, s = 120) => new T.LatheGeometry(q.map(a => new T.Vector2(...a)), s), arc = (rad, w, hh) => new T.CylinderGeometry(rad,rad,hh,90,1,true,-w/rad/2,w/rad);
    const amber = new T.MeshPhysicalMaterial({ color: 0xf59a3c, transmission: 1, roughness: .06, ior: 1.45, thickness: 1, attenuationColor: new T.Color(0xff8a2a), attenuationDistance: 40 });
    const o = [cyc(mat(0xa30d14,.55),-40), put(mesh(lathe([[.01,.05],[r-1.2,.05],[r-.35,.3],[r,1.1],[r,h-1.4],[r-.4,h-.4],[r-1.3,h]]), amber))];
    const cs = new T.Shape(); for (let i = 0; i < 1440; i++) { const a = i/1440*Math.PI*2, R = 9.3+.13*Math.cos(a*72); cs[i ? "lineTo" : "moveTo"](R*Math.cos(a), R*Math.sin(a)); }
    const cg = new T.ExtrudeGeometry(cs, { depth: 5.4, bevelEnabled: true, bevelSize: .35, bevelThickness: .35, bevelOffset: -.35, bevelSegments: 5 });
    o.push(put(mesh(cg, mat(0xfafafa,.38,{clearcoat:.4})), [0,h-.6,0], [-90,0,0]));
    const lh = 18.6, pw = lh*390/797; o.push(put(mesh(arc(r+.05,r*Math.PI*1.25,lh+.9), mat(0xffffff,.5,{side:T.DoubleSide,emissive:0xffffff,emissiveIntensity:.2})), [0,h-11.6,0]), put(printed(arc(r+.1,pw,lh), await print("pharmacy-on-king-m0",.2,BAR)), [0,h-11.6,0]));
    let s = 11; const R = () => (s = s*16807%2147483647)/2147483647; for (let i = 0; i < 150; i++) { const a = R()*6.28, q = Math.sqrt(R())*(r-1.9); o.push(put(capsule(0xd21f28,0xffffff,.75,1.5), [q*Math.cos(a), 1.5+i*.085, q*Math.sin(a)], [R()*180,R()*180,R()*180])); }
    return { env: env(0xffffff,0xd8a0a0), envI: .7, o: [o[0], put(group(...o.slice(1)), [0,0,0], [0,-1,0])],
      l: [soft(0xffffff,17,30,36,[-38,44,34],[0,12,0]), soft(0xffffff,6,16,40,[44,20,14],[0,14,0])], c: { "3x2": cam([4,20,82],[0,16,0],28) } }; },

  "boss-medical-clinic-door": async () => { // an open door
    const pw = 13.6, ph = pw*797/390, w = pw+2.8, h = ph+2.8, a = 33, wall = rr(260,160,.1); wall.holes.push(moved(rr(w+.5,h+.5,.2),0,h/2-60)); const navy = mat(0x0d2c50,.6);
    const door = group(put(mesh(slab(rr(w,h,.25),.9,.12), mat(0xf4f7fb,.45)), [w/2,h/2,0]), put(printed(new T.PlaneGeometry(pw,ph), await print("boss-medical-clinic-m0",.62,BAR)), [w/2,h/2,.46]), put(mesh(new T.SphereGeometry(.52,40,30), new T.MeshPhysicalMaterial({ color: 0xdfe8f2, metalness: 1, roughness: .2 })), [w-.7,h*.45,1.35]), rod([w-.7,h*.45,.4],[w-.7,h*.45,1.2],.24,mat(0xdfe8f2,.3,{metalness:1})));
    return { env: env(0x3f7fbe,0x06182c), envI: .3, o: [put(mesh(slab(wall,2,.12), navy), [0,60,-1.2]), put(mesh(new T.PlaneGeometry(400,400), mat(0x0d2c50,.5)), [0,0,0], [-90,0,0]), put(mesh(new T.PlaneGeometry(60,60), glowing(0xeaf5ff,2.6)), [0,20,-16]), put(door, [-w/2,.12,.1], [0,-a,0])],
      l: [soft(0xd8edff,34,14,28,[2,16,-10],[8,4,24]), soft(0xeaf4ff,9,30,30,[40,40,54],[0,14,0])], c: { "3x2": cam([24,18,74],[2.4,14.2,0],30), "3x4": cam([24,18,74],[-1.6,14.2,0],33) } }; },

  "king-medical-art-pharmacy-leaflet": async () => { // fold-out leaflet
    const w = 11.6, h = w*797/390, A = 34, dx = w*Math.cos(A*Math.PI/180), P = [0,3,1,4], N = P.length, o = [];
    for (let i = 0; i < N; i++) { const s = i%2 ? 1 : -1, g = group(put(mesh(slab(rr(w,h,.02),.1,0), mat(0xffffff,.6)), [0,0,-.06]), printed(new T.PlaneGeometry(w-.04,h-.04), await print(`king-medical-art-pharmacy-m${P[i]}`,.3,BAR))); o.push(put(g, [(i-(N-1)/2)*dx, h/2+.02, 0], [0,s*-A,0])); }
    return { env: env(0xbfe0ff,0x0c1b33), envI: .6, o: [cyc(mat(0x173b6b,.6),-34), put(group(...o), [-1.5,0,0], [0,-9,0]), put(capsule(0x1b9ad6,0xffffff,1.9,4.4), [22.4,1.9,13], [0,34,90])],
      l: [soft(0xffffff,14,30,30,[-40,44,44],[0,8,0]), soft(0x9fd2ff,6,20,34,[50,22,24],[0,8,0])], c: { "3x2": cam([4,27,82],[2.2,10.4,0],31) } }; }
};
