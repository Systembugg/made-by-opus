/* Furniture and festive dressing shared by the city's buildings and the new coaches.
   Same materials, warm sconce light, paper lanterns and shoji as Lantern Street, so everything reads as one world. */
import * as THREE from 'three';
import { Room, rng } from '../int/kit.js';
import { V, glow, canvasTex, roomLit, fireMaterial, PROBE } from '../int/kit.js';
import { flame } from '../int/coaches/common.js';

export const NS = { solid: false, shadow: false };
export const PI = Math.PI;

export const col = (R, hex, rough = .78, metal = 0) => R.M['c' + hex + '_' + rough + '_' + metal] ??= roomLit(new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: metal }));

export function lantern(R, x, y, z, c = 0xffb050, s = 1, hang = .6) {
  R.geo(glow(c, 1.9), new THREE.SphereGeometry(.19 * s, 16, 12), x, y, z, 0, 0, 0, V(1, 1.2, 1));
  for (const k of [-1, 1]) R.cyl('ebony', .09 * s, .05, x, y + k * .22 * s - .025, z, { seg: 12 });
  if (hang) R.cyl('black', .006, hang, x, y + .24 * s, z, { seg: 5 });
}

const bulbGeo = new THREE.SphereGeometry(1, 8, 6);
const XMAS = [0xff3b30, 0x35d06a, 0xffc040, 0x4aa8ff, 0xff7ad0, 0xfff1c8], WARM = [0xffc070, 0xff9a50, 0xffe0b0];
/** Strings of coloured bulbs: give it a list of [ax,ay,az,bx,by,bz] spans. Twinkles. */
export function fairy(R, spans, { sag = .28, step = .32, size = .028, k = 2.6 } = {}) {
  const pts = [], pal = FEST.xmas || k === 2.7 ? XMAS : WARM;
  for (const [ax, ay, az, bx, by, bz] of spans) {
    const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(2, Math.round(L / step));
    for (let i = 0; i <= n; i++) { const t = i / n, f = (t * L / 2.4) % 1; pts.push([ax + (bx - ax) * t, ay + (by - ay) * t - Math.sin(f * PI) * sag, az + (bz - az) * t]); }
    const N = Math.max(8, Math.round(L * 3)), curve = [];
    for (let i = 0; i <= N; i++) { const t = i / N; curve.push(V(ax + (bx - ax) * t, ay + (by - ay) * t - Math.sin((t * L / 2.4) % 1 * PI) * sag + .03, az + (bz - az) * t)); }
    R.geo(col(R, 0x14321f), new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve), N, .018, 4));
  }
  const im = new THREE.InstancedMesh(bulbGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }), pts.length), m = new THREE.Matrix4(), c = new THREE.Color();
  pts.forEach((p, i) => { im.setMatrixAt(i, m.makeScale(size, size * 1.5, size).setPosition(...p)); im.setColorAt(i, c.set(pal[i % pal.length]).multiplyScalar(k)); });
  im.computeBoundingSphere(); R.add(im);
  let acc = 0, ph = 0;
  R.tick(dt => { acc += dt; if (acc < .45) return; acc = 0; ph++; for (let i = 0; i < pts.length; i++) im.setColorAt(i, c.set(pal[i % pal.length]).multiplyScalar((i + ph) % 3 ? k : k * .3)); im.instanceColor.needsUpdate = true; });
}

export const FEST = { xmas: true, leaf: 0xf0a0b8 };
/** Out of season the tree stands as a potted blossom or maple instead. */
export function xmasTree(R, x, y, z, h = 3, { presents = 6, solid = true, always = false } = {}) {
  if (!FEST.xmas && !always) { const r = rng(Math.round(x * 13 + z * 7) + 5), k = Math.min(h, 4.5), leaf = col(R, FEST.leaf, .95); R.lathe('porcelain', [[0, 0], [k * .1, 0], [k * .13, k * .14], [k * .11, k * .16], [0, k * .14]], x, y, z, 24); R.pipe('walnut', [[x, y + k * .1, z], [x + k * .05, y + k * .35, z], [x - k * .06, y + k * .6, z], [x + k * .05, y + k * .85, z]], k * .022, 18); for (let i = 0; i < 20; i++) { const a = i * 2.4, q = k * (.06 + r() * .24); R.geo(leaf, new THREE.IcosahedronGeometry(k * (.07 + r() * .05), 1).scale(1.3, .65, 1.3), x + Math.cos(a) * q, y + k * (.55 + r() * .42), z + Math.sin(a) * q); } if (solid) R.solid(x, z, k * .3, k * .3, y, y + k); return; }
  const r = rng(Math.round(x * 13 + z * 7) + 99), green = col(R, 0x1c5232, .9);
  R.cyl('walnut', h * .05, h * .16, x, y, z, { seg: 10 });
  for (let i = 0; i < 4; i++) { const w = h * (.3 - i * .055), hh = h * .34; R.geo(green, new THREE.ConeGeometry(w, hh, 14), x, y + h * .16 + i * h * .17 + hh / 2, z, i * .7); }
  const n = Math.round(h * 14);
  for (let i = 0; i < n; i++) { const t = i / n, a = i * 2.399, rad = h * .3 * (1 - t) + .05, yy = y + h * .2 + t * h * .72; R.geo(glow(XMAS[i % 5], 1.7), new THREE.SphereGeometry(Math.max(.025, h * .014), 8, 6), x + Math.cos(a) * rad * .86, yy, z + Math.sin(a) * rad * .86); }
  R.geo(glow(0xffd66a, 4), new THREE.OctahedronGeometry(h * .06), x, y + h * .97, z);
  for (let i = 0; i < presents; i++) { const a = i / presents * PI * 2 + r(), d = h * .3 + .25 + r() * .2; gift(R, x + Math.cos(a) * d, y, z + Math.sin(a) * d, .2 + r() * .25, r() * 6, i); }
  if (solid) R.solid(x, z, h * .5, h * .5, y, y + h);
}
export function gift(R, x, y, z, s, ry = 0, i = 0) {
  const c = [0xa81c22, 0x1f6a44, 0x26467e, 0xd9a02c, 0x7a2f66][i % 5], ribbon = i % 2 ? 0xf2e8d4 : 0xe0b050;
  R.box(col(R, c, .5), s, s * .8, s, x, y, z, { ry });
  R.box(col(R, ribbon, .35, .4), s * 1.03, s * .82, s * .14, x, y, z, { ry }); R.box(col(R, ribbon, .35, .4), s * .14, s * .82, s * 1.03, x, y, z, { ry });
  R.tor(col(R, ribbon, .35, .4), s * .13, s * .03, x, y + s * .86, z, { ry });
}

export function hearthAt(R, x, y, z, ry = 0) { // free-standing stone fireplace with live flames
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dz) => [x + dx * c + dz * s, z - dx * s + dz * c];
  for (const k of [-1, 1]) { const [a, b] = P(k * 1.05, 0); R.box('stone', .45, 1.45, .7, a, y, b, { ry }); }
  { const [a, b] = P(0, -.28); R.box(col(R, 0x1a100c), 1.7, 1.45, .12, a, y, b, { ry }); }
  R.box('walnut', 2.85, .14, .9, x, y + 1.45, z, { ry }); R.box('stone', 1.8, 2.4, .5, x, y + 1.59, z, { ry }); R.box('marbleDark', 2.8, .08, 1.3, x, y, z, { ry });
  const fm = fireMaterial(); for (let i = 0; i < 2; i++) { const [a, b] = P(0, i * .12 - .02); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.05), fm); m.position.set(a, y + .6, b); m.rotation.y = ry; R.add(m); }
  for (let i = 0; i < 4; i++) { const [a, b] = P(-.45 + i * .3, .06); R.cyl('ebony', .07, .75, a, y + .16, b, { rx: PI / 2 - .25 + i * .15, seg: 8 }); }
  for (let i = 0; i < 3; i++) { const [a, b] = P(-.8 + i * .2, .2); R.box(col(R, [0xb3161c, 0x1f6a44, 0xb3161c][i]), .14, .34, .03, a, y + 1.08, b, { ry }); }
  const [lx, lz] = P(0, .8); const L = R.light(lx, y + .9, lz, 0xff8a3c, 9, 7); R.tick((dt, t) => { L.k = .85 + .15 * Math.sin(t * 11 + x) * Math.sin(t * 7.3); });
  R.solid(x, z, Math.abs(c) * 2.9 + Math.abs(s) * .9, Math.abs(s) * 2.9 + Math.abs(c) * .9, y, y + 3);
}

/** A bed. ry is the way the sleeper faces (head is behind them). */
export function bed(R, x, y, z, ry = 0, c = 0x9c2a2a, { label = 'Lie down', sub = '', seat = true, w = 1.3 } = {}) {
  const cs = Math.cos(ry), sn = Math.sin(ry), P = d => [x + sn * d, z + cs * d];
  R.box('walnut', w + .12, .32, 2.3, x, y, z, { ry, solid: true });
  R.box('linen', w, .2, 2.18, x, y + .32, z, { ry, r: .08 });
  { const [a, b] = P(.32); R.box(col(R, c, .95), w + .06, .13, 1.45, a, y + .46, b, { ry, r: .05 }); }
  { const [a, b] = P(-.8); R.box('cream', w * .66, .15, .42, a, y + .52, b, { ry, r: .07 }); }
  { const [a, b] = P(-1.18); R.box('rosewood', w + .14, 1.0, .1, a, y, b, { ry }); }
  if (seat) { const sx = x + cs * (w / 2 + .6), sz = z - sn * (w / 2 + .6); const [a, b] = P(.5); const s = R.seat(a, y, b, ry, { label, sub, lie: true, eye: 1.02, px: sx, pz: sz, r: 1.6 }); }
}

export function table(R, x, y, z, { w = 1.4, d = .9, h = .76, mat = 'walnut', solid = true } = {}) {
  R.box(mat, w, .07, d, x, y + h - .07, z, { r: .025 }); for (const a of [-1, 1]) for (const b of [-1, 1]) R.box('ebony', .07, h - .07, .07, x + a * (w / 2 - .1), y, z + b * (d / 2 - .1));
  if (solid) R.solid(x, z, w, d, y, y + h);
}
export function chair(R, x, y, z, ry, c = 0x82282a, { seat = true, label = 'Sit down' } = {}) { // faces +z rotated by ry
  const cs = Math.cos(ry), sn = Math.sin(ry);
  R.box(col(R, c, .9), .5, .1, .48, x, y + .42, z, { ry, r: .04 }); R.box('walnut', .5, .6, .07, x - sn * .23, y + .46, z - cs * .23, { ry });
  for (const a of [-1, 1]) for (const b of [-1, 1]) R.box('walnut', .05, .42, .05, x + cs * a * .2 + sn * b * .19, y, z - sn * a * .2 + cs * b * .19);
  if (seat) R.seat(x, y, z, ry, { label, r: 1.2, px: x + sn * .8, pz: z + cs * .8 });
}
export function sofa(R, x, y, z, ry, c = 0x1d4a3c, w = 2.2) {
  const cs = Math.cos(ry), sn = Math.sin(ry), m = col(R, c, .95);
  R.box(m, w, .34, .9, x, y + .12, z, { ry, r: .1, solid: true }); R.box(m, w, .62, .24, x - sn * .34, y + .34, z - cs * .34, { ry, r: .1 });
  for (const a of [-1, 1]) R.box(m, .24, .3, .9, x + cs * a * (w / 2 - .1), y + .42, z - sn * a * (w / 2 - .1), { ry, r: .1 });
  for (const a of [-1, 1]) { R.box('cream', .42, .36, .14, x + cs * a * w * .27 - sn * .16, y + .5, z - sn * a * w * .27 - cs * .16, { ry, r: .07 }); R.seat(x + cs * a * w * .22, y - .02, z - sn * a * w * .22, ry, { label: 'Sink into the sofa', r: 1.3, px: x + sn * 1.0 + cs * a * w * .22, pz: z + cs * 1.0 - sn * a * w * .22 }); }
}
/** Shelving unit against a wall, stocked with boxes, jars or books. face = direction the shelf front points (±1 on x). */
export function shelf(R, x, y, z, face, len, kind = 'books', seed = 1) {
  const r = rng(seed * 17 + 3), H = 2.5;
  R.box('walnut', .08, H, len, x - face * .22, y, z);
  for (const k of [-1, 1]) R.box('walnut', .5, H, .08, x, y, z + k * len / 2);
  for (let j = 0; j < 5; j++) {
    const yy = y + .1 + j * .52; R.box('rosewood', .48, .05, len, x, yy, z); if (j === 4) break;
    let zz = z - len / 2 + .12;
    while (zz < z + len / 2 - .2) {
      if (kind === 'books') { const w = .05 + r() * .08, h = .28 + r() * .14; R.box(col(R, [0x6a1f1c, 0x1f3a5a, 0x2d5a3a, 0x8a6a2a, 0x4a2a52, 0xc9bda4][r() * 6 | 0], .7), .3, h, w, x + face * .02, yy + .05, zz + w / 2); zz += w + .008; }
      else if (kind === 'toys') { const s = .2 + r() * .14, t = r(); if (t < .4) R.box(col(R, XMAS[r() * 5 | 0], .45), s, s, s, x, yy + .05, zz + s / 2, { ry: r() * .6 }); else if (t < .7) teddy(R, x, yy + .05, zz + s / 2, s * 1.2, face * PI / 2); else R.sph(col(R, XMAS[r() * 5 | 0], .3), s / 2, x, yy + .05 + s / 2, zz + s / 2); zz += s + .12; }
      else { const s = .09 + r() * .06; R.cyl(col(R, [0xc8843a, 0xa83a2a, 0x6a8a4a, 0xe8d8b0, 0x8a5a9a][r() * 5 | 0], .25), s, .2 + r() * .16, x, yy + .05, zz + s, { seg: 12 }); zz += s * 2 + .08; }
    }
  }
  R.solid(x, z, .55, len, y, y + H);
}
export function teddy(R, x, y, z, s, ry = 0) {
  const m = col(R, 0x9a6a38, 1), f = col(R, 0xd8b888, 1), sn = Math.sin(ry), cs = Math.cos(ry);
  R.sph(m, s * .34, x, y + s * .32, z); R.sph(m, s * .25, x, y + s * .78, z); R.sph(f, s * .1, x + sn * s * .22, y + s * .72, z + cs * s * .22);
  for (const k of [-1, 1]) { R.sph(m, s * .09, x + cs * k * s * .19, y + s * .98, z - sn * k * s * .19); R.sph(m, s * .12, x + cs * k * s * .3 + sn * s * .12, y + s * .12, z - sn * k * s * .3 + cs * s * .12); }
}

/** A painted window onto the snowy city, set on a wall. face: rotation so the pane looks into the room. */
let winTex = [];
function snowView(v) {
  return winTex[v] ??= canvasTex(256, 320, (g, w, h) => {
    const r = rng(v * 41 + 5), q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#0a1230'); q.addColorStop(.7, '#35295a'); q.addColorStop(1, '#8a5a6a'); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; for (let i = 0; i < 50; i++) g.fillRect(r() * w, r() * h * .5, 1.5, 1.5);
    for (let i = 0; i < 7; i++) { const bw = 40 + r() * 60, x = r() * w - 20, bh = 60 + r() * 110, y = h - bh; g.fillStyle = '#141024'; g.fillRect(x, y, bw, bh); g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + bw / 2, y - 26); g.lineTo(x + bw + 6, y); g.fill(); g.fillStyle = '#ffc870'; for (let a = x + 8; a < x + bw - 10; a += 18) for (let b = y + 12; b < h - 30; b += 24) if (r() < .5) g.fillRect(a, b, 8, 11); }
    g.fillStyle = '#dfe8f6'; g.fillRect(0, h - 22, w, 22); g.fillStyle = '#fff'; for (let i = 0; i < 160; i++) { g.globalAlpha = .4 + r() * .6; g.beginPath(); g.arc(r() * w, r() * h, .8 + r() * 1.8, 0, 7); g.fill(); }
  });
}
export function windowPane(R, x, y, z, ry, w = 1.6, h = 2, v = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; R.add(g);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), winMats[v % 4] ??= new THREE.MeshBasicMaterial({ map: snowView(v % 4), color: 0xcfcfd8 })); g.add(m);
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dy, bw, bh) => R.box('walnut', bw, bh, .09, x + c * dx + s * .03, y + dy - bh / 2, z - s * dx + c * .03, { ry });
  P(0, h / 2, w + .2, .1); P(0, -h / 2, w + .34, .12); P(-w / 2, 0, .1, h); P(w / 2, 0, .1, h); P(0, 0, .05, h); P(0, h * .14, w, .05);
  R.box(col(R, 0xf4f8ff, .9), w + .2, .07, .16, x + s * .08, y - h / 2 + .06, z + c * .08, { ry });
}
const winMats = [];

export function shoji(R, x, y, z, ry, w = 1.4, h = 2.3) {
  for (const k of [0, PI]) R.geo(glow(0xe89a50, .62), new THREE.PlaneGeometry(w, h), x, y + h / 2, z, ry + k);
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx, dy, bw, bh) => R.box('ebony', bw, bh, .06, x + c * dx + s * .02, y + dy, z - s * dx + c * .02, { ry });
  for (let i = 0; i <= 3; i++) P(-w / 2 + w * i / 3, 0, i % 3 ? .025 : .08, h); for (let j = 0; j <= 4; j++) P(0, h * j / 4 - (j === 4 ? .08 : 0), w, j % 4 ? .025 : .08);
}

export function candle(R, x, y, z, h = .22) { R.cyl('cream', .028, h, x, y, z, { seg: 10 }); flame(R, x, y + h + .04, z, .04); }
export function wreath(R, x, y, z, ry, s = .5) {
  if (!FEST.xmas) { lantern(R, x + Math.sin(ry) * .2, y, z + Math.cos(ry) * .2, 0xe8501c, .8, .3); return; }
  R.tor(col(R, 0x1c5232, .95), s, s * .22, x, y, z, { ry, seg: 28 });
  const c = Math.cos(ry), sn = Math.sin(ry);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; R.sph(glow(0xd8262c, 1.2), s * .07, x + c * Math.cos(a) * s + sn * s * .2, y + Math.sin(a) * s, z - sn * Math.cos(a) * s + c * s * .2); }
  R.box(col(R, 0xb3161c, .5), s * .55, s * .2, .08, x + sn * s * .26, y - s - .05, z + c * s * .26, { ry });
}
export { Room, rng, glow, canvasTex, V, roomLit, PROBE, THREE };
