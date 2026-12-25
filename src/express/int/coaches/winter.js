/* Four coaches added for the Christmas service: two more sleeping cars, a playroom and a feast hall.
   Also the festive dressing and passengers given to every coach after it is built. */
import * as THREE from 'three';
import { Room } from '../kit.js';
import { WINS } from './common.js';
import { flushFlames, steam } from './common.js';
import { col, lantern, fairy, xmasTree, gift, hearthAt, bed, table, chair, sofa, shelf, teddy, shoji, candle, wreath, NS, PI } from '../../city/kitbash.js';
import { crew } from '../../city/roles.js';

const idx = (ctx, id) => ctx.carIndex(id);
const COL = [0x9c2a2a, 0x1f5a3c, 0x23407a, 0xc88a2a, 0x7a2f66, 0x17505a];
function car(ctx, id, o, shell) {
  const R = new Room(ctx, idx(ctx, id), o);
  R.shell({ wall: 'walnut', panel: 'rosewood', floor: 'parquet', ceil: 'ceilWhite', windows: WINS(), curtain: 'velvetRed', sconces: false, ...shell });
  R.endWall(1, {}); R.endWall(-1, {});
  return R;
}
const done = R => { flushFlames(R); R.finish(); return R; };

export const ryokan = { need: ['tea_set_01'], build(ctx) {
  const R = car(ctx, 'ryokan', { W: 10.4, H: 5.4 }, { wall: 'hinoki', panel: 'walnut', floor: 'hinoki', curtain: 'velvetNavy', runner: { w: 2, mat: 'carpetGreen' } });
  let room = 1;
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const z = -16.2 + i * 6.3, x = s * 4.15, ry = s > 0 ? PI : 0, c = COL[(i + (s > 0 ? 3 : 0)) % 6];
    bed(R, x, 0, z, ry, c, { w: 1.2, sub: `Capsule ${room} · lower` });
    R.box('walnut', 1.34, .12, 2.35, x, 1.62, z); bed(R, x, 1.72, z, ry, COL[(i + 1) % 6], { w: 1.2, seat: false });
    for (const k of [-1, 1]) R.box('ebony', .09, 2.9, .09, x - s * .66, 0, z + k * 1.16);
    for (let j = 0; j < 4; j++) R.box('brass', .04, .03, .4, x - s * .68, .5 + j * .36, z + .7);
    R.box('walnut', 2.1, 3.1, .12, s * 4.15, 0, z + 1.5 * (s > 0 ? 1 : 1) + .1); R.solid(s * 4.15, z + 1.6, 2.1, .14, 0, 3.1);
    shoji(R, s * 3.1, 0, z + 1.6, PI, .1, 2.9);
    lantern(R, s * 3.2, 2.85, z - 1.2, 0xffb060, .75, .5);
    R.plaque(String(room++), .42, .3, s * 3.45, 2.6, z + 1.52, PI, { size: .7 });
  }
  R.put('tea_set_01', 0, .42, 20, 0, .8, NS); R.box('ebony', 1.2, .42, .9, 0, 0, 20, { solid: true });
  for (let i = 0; i < 7; i++) R.light(0, 3.9, -18 + i * 6, 0xffb470, 9, 9);
  for (let i = 0; i < 6; i++) lantern(R, 0, 4.2, -15 + i * 6, 0xff8a4a, 1, .9);
  R.act('Hush the car for the night', 1.4, 1.3, 19, () => { R.dim = R.dim > .5 ? .2 : 1; ctx.audio.sfx('switch'); }, { sub: 'Night porter', r: 2.4 });
  return done(R);
} };

export const family = { need: ['ClassicNightstand_01'], build(ctx) {
  const R = car(ctx, 'family', { W: 10.4, H: 5.4 }, { wall: 'wallpaperNavy', panel: 'cherry', curtain: 'velvetGreen', runner: { w: 2, mat: 'carpetRed' } });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const z = -14.5 + i * 9.4, c = COL[(i * 2 + (s > 0 ? 1 : 0)) % 6], n = i * 2 + (s > 0 ? 2 : 1);
    bed(R, s * 3.9, 0, z - .6, s > 0 ? PI : 0, c, { w: 1.7, sub: `Family room ${n}` });
    bed(R, s * 3.0, 0, z + 2.9, -s * PI / 2, COL[(i + 4) % 6], { w: .9, seat: false });
    R.put('ClassicNightstand_01', s * 4.8, 0, z - 2.1, -s * PI / 2, .9, NS); candle(R, s * 4.8, .75, z - 2.1, .14);
    teddy(R, s * 2.2, 0, z + 1.6, .55, -s * PI / 2); gift(R, s * 4.6, 0, z + 1.5, .35, i, i + n);
    R.box('wallpaper', 2.2, 3.2, .14, s * 4.1, 0, z + 4.4, { solid: true }); R.box('brass', 2.25, .06, .18, s * 4.1, 3.2, z + 4.4); wreath(R, s * 4.1, 2.2, z + 4.3, PI, .38);
    R.light(s * 2.6, 3.6, z, 0xffc588, 8, 8); lantern(R, s * 2.3, 3.8, z, 0xffc070, .8, 1.2);
  }
  xmasTree(R, -3.6, 0, 20, 2.8, { presents: 4 });
  return done(R);
} };

export const playroom = { need: ['rubber_duck_toy'], build(ctx) {
  const R = car(ctx, 'playroom', { W: 10.4, H: 5.4 }, { wall: 'cream', panel: 'walnut', floor: 'parquet', curtain: 'velvetRed' });
  for (const s of [-1, 1]) for (const z of [-17, -7, 6, 17]) shelf(R, s * 4.7, 0, z, -s, 3.4, 'toys', 30 + z + s);
  for (const [x, z, m] of [[-2.8, -12, 'carpetNavy'], [2.8, 0, 'carpetGreen'], [-2.8, 12, 'carpetPlum']]) R.box(m, 3.2, .04, 5, x, 0, z);
  // play table with a little railway
  table(R, 2.9, 0, 0, { w: 2.6, d: 2.6, h: .5, mat: 'hinoki' }); R.tor('steel', 1, .022, 2.9, .54, 0, { rx: PI / 2, seg: 60 }); xmasTree(R, 2.9, .5, 0, 1, { presents: 0, solid: false });
  const cars = [0, 1, 2, 3].map(i => { const m = R.mesh(new THREE.BoxGeometry(.18, .16, .3), col(R, COL[i], .4), 3.9, .62, 0); return m; });
  R.tick((dt, t) => cars.forEach((m, i) => { const a = t * .9 - i * .38; m.position.set(2.9 + Math.cos(a), .62, Math.sin(a)); m.rotation.y = -a; }));
  for (let i = 0; i < 26; i++) { const x = (i % 2 ? 1 : -1) * (2.2 + (i * .37 % 1.6)), z = -15 + i * 1.25; if (Math.abs(z) < 2 && x > 0) continue; R.box(col(R, COL[i % 6], .5), .24, .24, .24, x, 0, z, { ry: i }); if (i % 4 === 0) teddy(R, x, 0, z + .5, .6, x > 0 ? -PI / 2 : PI / 2); }
  for (const z of [-3, 9]) sofa(R, -3.6, 0, z, PI / 2, COL[1], 2.4);
  R.put('rubber_duck_toy', -2.8, .04, -12, 1, 2, NS);
  R.act('Start the toy train whistle', 1.4, 1, 0, () => { ctx.audio.sfx('whistle'); ctx.ui.toast('Toot! Everyone to the table'); }, { sub: 'Playroom', r: 2.4 });
  for (let i = 0; i < 6; i++) { R.light(i % 2 ? 2 : -2, 4, -15 + i * 6, 0xffd8a0, 10, 9); lantern(R, i % 2 ? 2.4 : -2.4, 4.1, -15 + i * 6, [0xff6a4a, 0xffc060, 0x6ac8ff][i % 3], 1, .9); }
  return done(R);
} };

export const yule = { need: ['carrot_cake', 'strawberry_chocolate_cake', 'croissant', 'tea_set_01'], build(ctx) {
  const R = car(ctx, 'yule', { W: 10.4, H: 5.4 }, { wall: 'walnut', panel: 'cherry', curtain: 'velvetRed', runner: { w: 1.8, mat: 'carpetRed' } });
  // the feast table down one side
  table(R, -2.9, 0, 3, { w: 1.5, d: 16 }); R.box(col(R, 0xa81c22, 1), .6, .02, 16, -2.9, .76, 3);
  for (let i = 0; i < 11; i++) { const z = -4 + i * 1.4; chair(R, -4.2, 0, z, PI / 2, 0x1f5a3c, { label: 'Join the feast' }); if (i % 2) R.put(['carrot_cake', 'strawberry_chocolate_cake', 'tea_set_01'][i % 3], -2.9, .78, z, i, .9, NS); else { candle(R, -2.9, .78, z); R.put('croissant', -2.55, .78, z + .4, i, 1, NS); } }
  steam(R, -2.9, 1, 4, 8, .3, 5, .7, .08);
  xmasTree(R, 3.2, 0, -9, 4.3, { presents: 14, always: true }); hearthAt(R, 4.5, 0, 2, -PI / 2); sofa(R, 2.4, 0, 2, PI / 2, 0x7a2f66, 2.4); xmasTree(R, 3.5, 0, 17, 3, { presents: 6, always: true });
  for (let i = 0; i < 6; i++) R.box(col(R, i % 2 ? 0xa81c22 : 0xf2e8d4, .8), .14, .36, .06, 4.28, 1.05, 1.25 + i * .3);
  R.act('Pull a cracker', -1.6, 1.1, 3, () => { ctx.audio.sfx('pop'); ctx.ui.toast(['A paper crown! It suits you', '“What do trains eat? Choo food.”', 'A tiny silver bell', 'A fortune: warm beds ahead'][Math.random() * 4 | 0]); }, { sub: 'Christmas Hall', r: 2.3 });
  R.act('Sing a carol together', 1.6, 1.2, -6, () => ctx.audio.carol?.('wish', true), { sub: 'By the great tree', r: 2.6 });
  for (let i = 0; i < 6; i++) { R.light(0, 4.1, -15 + i * 6, 0xffc080, 10, 10); lantern(R, 0, 4.3, -12 + i * 6, 0xff5a3a, 1, .8); }
  return done(R);
} };

/* ── every coach, dressed for the season and peopled ── */
const DRESS = new Set(['yule']);
export function liven(R) {
  const id = R.info.id;
  if (DRESS.has(id)) {
    const keep = [R.inst, R.blobs, R.curtains]; R.inst = new Map(); R.blobs = []; R.curtains = [];
    const x = R.W / 2 - .42, y = R.H1 - .3, hl = R.L / 2 - .4;
    fairy(R, [[-x, y, -hl, -x, y, hl], [x, y, -hl, x, y, hl]], { sag: .24, step: .4, k: 2.7 });
    for (const s of [-1, 1]) { wreath(R, -2.35, 2.95, s * (R.L / 2 - .34), s > 0 ? PI : 0, .34); wreath(R, 2.35, 2.95, s * (R.L / 2 - .34), s > 0 ? PI : 0, .34); }
    R.finish(); [R.inst, R.blobs, R.curtains] = keep;
  }
  crew(R, id);
}
