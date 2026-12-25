/* Interiors of Snowlight City. Every building is far bigger inside than out: a galleried hall is raised
   on demand from the building's kind and seed, so no two homes are alike. Each one is an ordinary Room, so
   walking, seats, lamps, reflections and the lit-wood look are the same as aboard the train. */
import * as THREE from 'three';
import { Room, rng, glow, roomLit, V, canvasTex } from '../int/kit.js';
import { steam, flushFlames } from '../int/coaches/common.js';
import { col, lantern, fairy, xmasTree, gift, hearthAt, bed, table, chair, sofa, shelf, teddy, windowPane, shoji, candle, wreath, NS, PI } from './kitbash.js';
import { populate } from './people.js';
import { KINDS } from './layout.js';
import { house as japaneseHouse, JKINDS, HOUSE_NEED } from './washitsu.js';

const DIM = { house: [15, 27, 5.6], apartments: [22, 46, 9.2], inn: [20, 44, 9.2], mall: [34, 56, 11.5], toys: [18, 26, 8.6], bakery: [15, 22, 6.4], teahouse: [16, 26, 6.6], books: [17, 26, 9.6], boutique: [16, 24, 6.4], school: [18, 28, 6.8], clinic: [16, 30, 6.2], chapel: [18, 32, 11], workshop: [24, 34, 9], hall: [22, 34, 9.5], wonder: [40, 56, 18], bath: [16, 27, 6], izakaya: [14, 24, 5.2], shrine: [14, 27, 5.8] };
const BASE = ['potted_plant_01', 'potted_plant_04', 'wooden_lantern_01', 'brass_vase_01', 'antique_ceramic_vase_01', 'mantel_clock_01'];
const NEED = {
  house: ['ArmChair_01', 'Rockingchair_01', 'round_wooden_table_01', 'dining_chair_02', 'carrot_cake', 'tea_set_01', 'vintage_grandfather_clock_01', 'fancy_picture_frame_01'],
  apartments: ['Sofa_01', 'television_02', 'ClassicNightstand_01'], inn: ['tea_set_01', 'ClassicNightstand_01'],
  mall: ['wooden_display_shelves_01', 'strawberry_chocolate_cake', 'croissant', 'wine_barrel_01', 'street_lamp_01'],
  toys: ['rubber_duck_toy', 'horse_statue_01', 'dutch_ship_medium'], bakery: ['croissant', 'carrot_cake', 'strawberry_chocolate_cake', 'wooden_stool_01', 'wooden_barrels_01'],
  teahouse: ['tea_set_01', 'pot_enamel_01', 'wooden_stool_01'], books: ['ArmChair_01', 'book_encyclopedia_set_01', 'desk_lamp_arm_01', 'vintage_grandfather_clock_01'],
  boutique: ['ornate_mirror_01', 'Ottoman_01'], school: ['book_encyclopedia_set_01'], clinic: ['ClassicNightstand_01'], chapel: ['brass_candleholders'],
  wonder: ['wooden_stool_01', 'wooden_crate_01'], workshop: ['wooden_crate_01', 'wooden_barrels_01', 'tool_cart'], hall: ['Ukulele_01', 'chess_set'],
};
const PALETTE = [['walnut', 'rosewood', 'parquet', 0x9c2a2a], ['wallpaper', 'walnut', 'parquet', 0x1f5a3c], ['wallpaperNavy', 'cherry', 'hinoki', 0xc88a2a], ['plaster', 'walnut', 'hinoki', 0x23407a], ['hinoki', 'walnut', 'parquet', 0x7a2f66]];

/** The shell: floor, four walls with snowy windows, beamed ceiling, the street door at -z, optional upper gallery. */
function shell(R, b, { wall = 'walnut', trim = 'rosewood', floor = 'parquet', ceil = 'ebony', gallery = 0, winY = 1.2, windows = true } = {}) {
  const { W, L, H } = R, hw = W / 2, hl = L / 2;
  R.box(floor, W, .2, L, 0, -.2, 0);
  for (const s of [-1, 1]) {
    R.box(wall, .3, H, L, s * (hw + .15), 0, 0); R.solid(s * (hw + .5), 0, 1, L, -1, H);
    R.box(wall, W, H, .3, 0, 0, s * (hl + .15)); R.solid(0, s * (hl + .5), W, 1, -1, H);
    R.box(trim, .12, 1, L, s * (hw - .06), 0, 0); R.box('brass', .14, .04, L, s * (hw - .07), 1, 0);
    R.box(trim, W, 1, .12, 0, 0, s * (hl - .06)); R.box('brass', W, .04, .14, 0, 1, s * (hl - .07));
  }
  R.box(ceil, W, .2, L, 0, H, 0);
  for (let z = -hl + 3; z < hl; z += 5) { R.box(trim, W, .35, .3, 0, H - .35, z); }
  for (const s of [-1, 1]) R.box(trim, .5, .45, L, s * (hw - .25), H - .45, 0);
  if (windows) {
    const rows = gallery ? [winY, gallery + 1.1] : [winY];
    rows.forEach((y, j) => { for (let z = -hl + 4, i = 0; z <= hl - 3.5; z += 5, i++) for (const s of [-1, 1]) windowPane(R, s * (hw - .06), y + 1.1, z, -s * PI / 2, 1.7, 2.1, b.seed + i + j + (s > 0 ? 1 : 0)); });
  }
  // the street door
  R.box('brass', 2.5, 3.1, .06, 0, 0, -hl + .03); for (const k of [-1, 1]) { R.box('cherry', 1.05, 2.9, .1, k * .56, 0, -hl + .07); R.sph('brass', .06, k * .14, 1.25, -hl + .17); }
  wreath(R, -.56, 2.05, -hl + .16, 0, .3); wreath(R, .56, 2.05, -hl + .16, 0, .3);
  R.plaque(b.name, 3.6, .55, 0, 3.55, -hl + .12, 0, { size: .5, k: 1.3 });
  R.act('Step outside', 0, 1.3, -hl + .7, () => R.ctx.game.leaveVenue(), { sub: 'Snowlight City', r: 2.2 });
  R.floor(-hw, hw, -hl, hl, 0);
  // garlands of light under the ceiling
  const spans = []; for (const s of [-1, 1]) spans.push([s * (hw - .55), H - .55, -hl + .3, s * (hw - .55), H - .55, hl - .3]); spans.push([-hw + .5, H - .6, hl - .2, hw - .5, H - .6, hl - .2]); fairy(R, spans, { step: .45 });
  if (gallery) upper(R, gallery, trim, floor);
  else decorate(R, b, windows);
  for (const [x, z] of [[-hw + .7, hl - .7], [hw - .7, hl - .7], [-hw + .7, -hl + .7], [hw - .7, -hl + .7]]) R.put(x * z > 0 ? 'potted_plant_01' : 'potted_plant_04', x, 0, z, x, x * z > 0 ? 1.3 : 1.6);
}
/* Framed pictures of the line between the windows, and across the far wall. */
let ART;
function art(v) {
  ART ??= [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshBasicMaterial({ color: 0xb8b0a4, map: canvasTex(192, 144, (g, w, h) => {
    const r = rng(i * 77 + 3), skies = [['#1a2458', '#c87a6a'], ['#0e3a4a', '#9ad8c0'], ['#3a1a4a', '#f0a878'], ['#10142c', '#4a5a9a'], ['#5a2030', '#ffd090'], ['#0a2a3a', '#d8e8f8']][i];
    const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, skies[0]); q.addColorStop(1, skies[1]); g.fillStyle = q; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff4d8'; g.beginPath(); g.arc(30 + r() * 130, 26 + r() * 24, 9 + r() * 9, 0, 7); g.fill(); for (let k = 0; k < 40; k++) g.fillRect(r() * w, r() * h * .6, 1.4, 1.4);
    for (let l = 0; l < 3; l++) { g.fillStyle = ['#8aa0c8', '#c0d0ea', '#f2f6ff'][l]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 32) g.lineTo(x, 82 + l * 18 + r() * 22); g.lineTo(w, h); g.fill(); }
    if (i % 2) { g.fillStyle = '#1a1420'; for (let k = 0; k < 6; k++) g.fillRect(20 + k * 24, 96 - k * 3, 20, 11); g.fillStyle = '#ffd070'; for (let k = 0; k < 6; k++) g.fillRect(25 + k * 24, 99 - k * 3, 8, 4); }
    else for (let k = 0; k < 7; k++) { const x = r() * w, y = 95 + r() * 30; g.fillStyle = '#184030'; g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x - 10, y); g.lineTo(x + 10, y); g.fill(); }
  }) }));
  return ART[v % 6];
}
function picture(R, x, y, z, ry, v, w = 1.3) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .75), art(v)); m.position.set(x, y, z); m.rotation.y = ry; R.add(m);
  const c = Math.cos(ry), s = Math.sin(ry); for (const [dx, dy, bw, bh] of [[0, w * .375, w + .14, .07], [0, -w * .375, w + .14, .07], [-w / 2, 0, .07, w * .75], [w / 2, 0, .07, w * .75]]) R.box('brass', bw, bh, .06, x + c * dx, y + dy - bh / 2, z - s * dx, { ry });
}
function decorate(R, b, windows) {
  const hw = R.W / 2, hl = R.L / 2; let v = b.seed;
  if (windows) for (let z = -hl + 6.5; z < hl - 4; z += 5) for (const s of [-1, 1]) picture(R, s * (hw - .1), 2.55, z, -s * PI / 2, v++);
  for (const x of [-hw * .55, hw * .55]) picture(R, x, 2.7, hl - .14, PI, v++, 2.2);
}
/** Upper floor: side galleries and a far bridge, reached by a stair climbing the left wall from the door end. */
function upper(R, y, trim, floor) {
  const hw = R.W / 2, hl = R.L / 2, d = Math.min(6, R.W * .25), z0 = -hl + 4, z1 = z0 + y * 1.7;
  // stair
  const sx0 = -hw + d, sx1 = sx0 + 2.2, steps = 20;
  for (let i = 0; i < steps; i++) { const h = y * (i + 1) / steps; R.box(trim, 2.2, h, (z1 - z0) / steps + .02, (sx0 + sx1) / 2, 0, z0 + (z1 - z0) * (i + .5) / steps); R.box('brass', 2.2, .03, .06, (sx0 + sx1) / 2, h, z0 + (z1 - z0) * i / steps + .03); }
  R.floor(sx0 - .1, sx1, z0, z1, (x, z) => y * Math.min(1, Math.max(0, (z - z0) / (z1 - z0))));
  R.floor(sx0 - .1, sx1, z1, z1 + 2, y); R.box(floor, 2.2, .25, 2, (sx0 + sx1) / 2, y - .25, z1 + 1);
  for (let i = 2; i < 10; i++) { const za = z0 + (z1 - z0) * i / 10, zb = z0 + (z1 - z0) * (i + 1) / 10; R.col.push({ x0: sx1, x1: sx1 + .15, z0: za, z1: zb, y0: 0, y1: y * (i + 1) / 10 + 1 }); R.box('brass', .05, 1, .05, sx1, y * (i + .5) / 10, (za + zb) / 2); }
  R.pipe('brass', [[sx1, 1, z0], [sx1, y + 1, z1], [sx1, y + 1, z1 + 2]], .05, 30); R.solid(sx1 + .08, z1 + 1, .15, 2, y, y + 1.2); R.solid((sx0 + sx1) / 2, z1 + 2.08, 2.2, .15, y, y + 1.2);
  const rail = (x0, a, b) => { R.box('brass', .09, .07, b - a, x0, y + 1, (a + b) / 2); for (let z = a; z <= b; z += .7) R.box('brassDark', .04, 1, .04, x0, y, z); R.solid(x0, (a + b) / 2, .15, b - a, y, y + 1.3); };
  for (const s of [-1, 1]) {
    const x = s * (hw - d / 2); R.box(floor, d, .25, R.L, x, y - .25, 0); R.box(trim, .2, .5, R.L, s * (hw - d), y - .5, 0); R.floor(s > 0 ? hw - d : -hw, s > 0 ? hw : -hw + d, -hl, hl, y);
    for (let z = -hl + 6; z < hl - 2; z += 7.4) { if (s < 0 && z > z0 - 1 && z < z1 + 3) continue; R.cyl(trim, .16, y - .25, s * (hw - d), 0, z, { seg: 14, solid: true }); }
  }
  rail(hw - d, -hl, hl - 4); rail(-hw + d, -hl, z1); rail(-hw + d, z1 + 2, hl - 4);
  R.box(floor, R.W - 2 * d, .25, 4, 0, y - .25, hl - 2); R.box(trim, R.W - 2 * d, .5, .2, 0, y - .5, hl - 4); R.floor(-hw + d - .1, hw - d + .1, hl - 4, hl, y);
  R.box('brass', R.W - 2 * d, .07, .09, 0, y + 1, hl - 4); for (let x = -hw + d; x <= hw - d; x += .7) R.box('brassDark', .04, 1, .04, x, y, hl - 4); R.solid(0, hl - 4, R.W - 2 * d, .15, y, y + 1.3);
  const spans = []; for (const s of [-1, 1]) spans.push([s * (hw - d - .12), y - .55, -hl + .3, s * (hw - d - .12), y - .55, hl - 4]); fairy(R, spans, { step: .4 });
  R.stairs = { d, y, z0, z1 };
}
const lamps = (R, pts, c = 0xffc27a, i = 14, d = 13) => pts.forEach(([x, y, z]) => { lantern(R, x, y, z, c, 1.3, Math.max(0, R.H - y - .5)); R.light(x, y - .4, z, c, i, d); });
const rug = (R, x, z, w, d, m = 'carpetRed', y = 0) => { R.box(m, w, .02, d, x, y, z); for (const k of [-1, 1]) { R.box('brass', w, .022, .05, x, y, z + k * d / 2); R.box('brass', .05, .022, d, x + k * w / 2, y, z); } };
const say = (R, label, x, y, z, lines, sub = '', sfx = 'chime', r = 2) => R.act(label, x, y, z, () => { R.ctx.audio.sfx(sfx); R.ctx.ui.toast(lines[Math.random() * lines.length | 0]); }, { sub, r });
const counter = (R, x, z, w, d = .8, h = 1.05) => { R.box('walnut', w, h, d, x, 0, z, { solid: true }); R.box('marbleDark', w + .12, .07, d + .14, x, h, z); R.box('brass', w, .04, .03, x, h - .15, z + d / 2 + .01); };

const BUILD = {
  house(R, b, p, r) {
    const [wall, trim, floor, accent] = p; shell(R, b, { wall, trim, floor });
    // living room by the door
    rug(R, -4, -6, 5.4, 5.4, r() < .5 ? 'carpetRed' : 'carpetGreen'); hearthAt(R, -6.9, 0, -6, PI / 2); sofa(R, -2.4, 0, -6, -PI / 2, accent, 2.8); R.put('ArmChair_01', -5.2, 0, -2.6, PI * .85, 1);
    table(R, -4.4, 0, -6, { w: .8, d: 1.3, h: .45 }); R.put('tea_set_01', -4.4, .45, -6, 1, .7, NS);
    xmasTree(R, 4.8, 0, -7.6, 4.2, { presents: 10 }); R.put('Rockingchair_01', 3, 0, -4.2, -PI * .6, 1); R.put('vintage_grandfather_clock_01', 7, 0, -2.5, -PI / 2, 1);
    say(R, 'Open a present', 4.8, 1, -5.6, ['A wind-up comet that really flies, a little', 'Woollen socks with tiny trains on them', 'A snow globe with this very city inside', 'A telescope small enough for a pocket'], 'Under the tree', 'coin');
    R.box('walnut', 5, .06, .45, -7.2, 2.5, -6); for (let i = 0; i < 4; i++) { R.box(col(R, i % 2 ? 0x1f6a44 : 0xb3161c, 1), .16, .42, .08, -6.98, 1.05, -6.9 + i * .6); candle(R, -7.2, 2.56, -7.5 + i); }
    shelf(R, -7.15, 0, -10.6, 1, 2.8, 'books', b.seed); shelf(R, -7.15, 0, -1.4, 1, 2.8, 'jars', b.seed + 2); shelf(R, 7.15, 0, -9.8, -1, 3.2, 'toys', b.seed + 4);
    rug(R, 3.8, -6.6, 5, 5, 'carpetPlum'); for (let i = 0; i < 5; i++) R.box(col(R, [0xb3161c, 0x23407a, 0xd9a02c, 0x1f6a44, 0x7a2f66][i]), .28, .28, .28, 2 + i * .42, 0, -5 + (i % 2) * .5, { ry: i });
    rug(R, 0, -.5, 2.4, 14, 'carpetRed');
    // kitchen cupboards
    for (let i = 0; i < 5; i++) { R.box('cherry', .5, 1.1, 1.05, 7.2, 2.1, .1 + i * 1.12); R.sph('brass', .035, 6.92, 2.3, .5 + i * 1.12); }
    // dining and kitchen
    rug(R, -3.5, 2, 5, 3.6, 'carpetNavy'); table(R, -3.5, 0, 2, { w: 3.2, d: 1.4 }); for (const k of [-1, 0, 1]) { chair(R, -3.5 + k, 0, 3.1, PI, accent); chair(R, -3.5 + k, 0, .9, 0, accent, { seat: false }); }
    R.put('carrot_cake', -3.5, .76, 2, 0, 1, NS); for (const k of [-1, 1]) candle(R, -3.5 + k * .9, .76, 2);
    counter(R, 6.9, 2.5, 1.2, 6); for (let i = 0; i < 5; i++) R.cyl(col(R, [0xc8843a, 0xa83a2a, 0xe8d8b0][i % 3], .3), .13, .3, 6.9, 1.12, .4 + i * .5, { seg: 14 });
    R.box('steel', 1, 1.05, 1.2, 7, 0, 6.3, { solid: true }); R.lathe('steel', [[0, 0], [.3, 0], [.32, .4], [.28, .4]], 7, 1.05, 6.3); steam(R, 7, 1.5, 6.3, 7, .15, .15, 1.2, .14);
    say(R, 'Taste the stew', 6, 1.2, 6.3, ['Rich and warm. Someone has been at it all day', 'Needs a pinch of stardust', 'Exactly like home'], 'Kitchen', 'sip');
    // bedrooms behind a partition with two openings
    for (const [x, w] of [[-6, 3], [0, 4.8], [6, 3]]) { R.box(wall, w, 3.4, .2, x, 0, 6.9, { solid: true }); R.box(trim, w, .14, .3, x, 3.4, 6.9); }
    shoji(R, 0, 0, 6.77, PI, 3.6, 2.4); for (const x of [-6, 6]) wreath(R, x, 2.2, 6.75, PI, .42);
    bed(R, -5.3, 0, 11.2, PI, accent, { w: 2, sub: 'The big bedroom' }); bed(R, 2.6, 0, 11.4, PI, 0x23407a, { sub: 'The children’s room' }); bed(R, 5.2, 0, 11.4, PI, 0x1f5a3c, { sub: 'The children’s room' });
    for (let i = 0; i < 4; i++) teddy(R, 3.9 + (i % 2) * .5, 0, 10 + i * .45, .45 + r() * .3, -PI / 2);
    R.box('walnut', .2, 3.4, 4.6, -.6, 0, 10.7, { solid: true });
    R.box('walnut', 1.8, 2.6, .7, -2, 0, 12.5, { solid: true }); R.box('walnut', 1.8, 2.6, .7, 1.1, 0, 12.5, { solid: true }); rug(R, -4, 9.4, 5, 3, 'carpetPlum'); rug(R, 4, 9.4, 5, 3, 'carpetGreen'); xmasTree(R, -7, 0, 12.2, 1.6, { presents: 2 }); picture(R, -5.8, 2.4, 12.86, PI, b.seed + 2); picture(R, 4.1, 2.4, 12.86, PI, b.seed + 3);
    lamps(R, [[-4, 4.4, -6], [3, 4.4, -7], [-3.5, 3.6, 2], [4, 4, 3], [-4, 4, 10], [4, 4, 10]]);
    
    populate(R, 3 + (b.seed % 3), { kids: .45, seed: b.seed, sleepers: 1, zones: [{ x0: -6.5, x1: 6, z0: -10, z1: 5.5, y: 0 }] });
  },
  apartments(R, b, p, r) {
    const [wall, trim, floor, accent] = p, Y = 4.4; shell(R, b, { wall, trim, floor, gallery: Y });
    const hw = R.W / 2, d = R.stairs.d;
    // flats on both floors, both sides
    for (const y of [0, Y]) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const z = -17 + i * 8.6, x = s * (hw - d / 2); if (s < 0 && y === 0 && z > R.stairs.z0 - 3 && z < R.stairs.z1 + 3) continue;
      if (y === 0) { R.box(wall, d - 1.2, 3.6, .15, s * (hw - (d - 1.2) / 2), y, z + 4.2, { solid: true }); } else { R.box(wall, d - 1.6, 3, .15, s * (hw - (d - 1.6) / 2), y, z + 4.2); R.solid(s * (hw - (d - 1.6) / 2), z + 4.2, d - 1.6, .2, y, y + 3); }
      const c = [0x9c2a2a, 0x1f5a3c, 0x23407a, 0xc88a2a, 0x7a2f66][(i + (s > 0 ? 2 : 0) + (y ? 1 : 0)) % 5];
      bed(R, x + s * 1.1, y, z + 1.4, -s * PI / 2, c, { w: 1.2, sub: `Flat ${(y ? 200 : 100) + i * 2 + (s > 0 ? 2 : 1)}` });
      table(R, x + s * 1.9, y, z - 1.8, { w: .9, d: .9 }); chair(R, x + s * .6, y, z - 1.8, s * PI / 2, c); candle(R, x + s * 1.9, y + .76, z - 1.8);
      rug(R, x, z - .2, 2.6, 3, i % 2 ? 'carpetPlum' : 'carpetGreen', y); xmasTree(R, s * (hw - .8), y, z - 3.3, 1.4, { presents: 2 });
      R.box('walnut', 1.5, 2.5, .6, s * (hw - 2.6), y, z + 3.7, { ry: 0 }); R.box('brass', .03, .6, .03, s * (hw - 2.6), y + 1, z + 3.38); picture(R, s * (hw - .1), y + 2, z + 1.4, -s * PI / 2, i + b.seed + y, 1.1); shelf(R, s * (hw - .45), y, z + 3, -s, 1.2, i % 2 ? 'books' : 'toys', i + b.seed);
      R.geo(glow(0xffd9a0, 1.6), new THREE.CylinderGeometry(.16, .24, .28, 14), s * (hw - 1.5), y + 1.15, z - 1.8);
      R.plaque(`${(y ? 200 : 100) + i * 2 + (s > 0 ? 2 : 1)}`, .7, .3, s * (hw - .1), y + 2.8, z - 1.8, -s * PI / 2, { size: .7 });
    }
    // shared lounge down the middle
    rug(R, 1, 2, 3, 36);
    for (const z of [-4, 12]) { rug(R, 1, z, 5, 5); sofa(R, 1, 0, z - 2, 0, accent, 3); sofa(R, 1, 0, z + 2, PI, accent, 3); table(R, 1, 0, z, { w: 1.4, d: .8, h: .45 }); }
    xmasTree(R, 1, 0, 4, 6, { presents: 14 }); R.put('television_02', 1, .45, -4, 0, 1, NS);
    counter(R, 1, R.L / 2 - 1.4, 5); say(R, 'Ring the concierge', 1, 1.3, R.L / 2 - 2.3, ['“Your parcels arrived with the last train.”', '“Flat 204 is baking again. Follow your nose.”', '“Lights out whenever you like. We never do.”'], 'Front desk', 'bell');
    lamps(R, [[0, 7.6, -14], [0, 7.6, -4], [0, 7.6, 12], [-9, 3.4, 6], [9, 3.4, -6], [9, 3.4, 12], [-9, 7.6, 12], [9, 7.6, -2]], 0xffc27a, 15, 14);
    populate(R, 12, { seed: b.seed, sleepers: 5, zones: [{ x0: -5, x1: 6, z0: -17, z1: 17, y: 0 }, { x0: hw - d + .4, x1: hw - d + 1.3, z0: -18, z1: 17, y: Y }] });
  },
  inn(R, b, p, r) {
    const Y = 4.4; shell(R, b, { wall: 'hinoki', trim: 'walnut', floor: 'hinoki', gallery: Y });
    const hw = R.W / 2, d = R.stairs.d;
    for (const y of [0, Y]) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const z = -17.5 + i * 6.6; if (s < 0 && y === 0 && z > R.stairs.z0 - 3 && z < R.stairs.z1 + 3) continue;
      // a capsule room: tatami, futon, shoji back and wooden screen
      R.box('carpetGreen', d - 1.6, .03, 4.6, s * (hw - (d - 1.6) / 2 - .1), y, z);
      bed(R, s * (hw - 1.55), y, z + .5, -s * PI / 2, i % 2 ? 0x23407a : 0x9c2a2a, { w: 1.3, sub: `Room ${(y ? 20 : 10) + i}${s > 0 ? 'E' : 'W'}` });
      shoji(R, s * (hw - .14), y, z - 1.5, -s * PI / 2, 2, 2.4);
      R.box('walnut', d - 1.8, 2.8, .12, s * (hw - (d - 1.8) / 2), y, z + 3); R.solid(s * (hw - (d - 1.8) / 2), z + 3, d - 1.8, .2, y, y + 2.8);
      lantern(R, s * (hw - d + .9), y + 3, z, 0xff8a4a, .9, .4); R.box('ebony', .7, .4, .7, s * (hw - 1), y, z + 2.1); candle(R, s * (hw - 1), y + .4, z + 2.1, .18);
    }
    for (const z of [-8, 2, 12]) { R.box('ebony', 1.6, .3, 1.6, 0, 0, z, { solid: true }); R.put('tea_set_01', 0, .3, z, z, .9, NS); for (const [a, c] of [[-1.3, 0], [1.3, 0], [0, -1.3], [0, 1.3]]) { R.box('velvetRed', .65, .12, .65, a, 0, z + c, { r: .05 }); R.seat(a, -.28, z + c, Math.atan2(-a, -c), { label: 'Kneel for tea', r: 1.1, px: a * 1.5, pz: z + c * 1.5 }); } }
    xmasTree(R, 0, 0, 18, 4.5); rug(R, 0, 1, 4, 34, 'carpetRed'); for (let z = -12; z <= 14; z += 6.5) lantern(R, (z % 2 ? 1 : -1) * 2.6, 4.6, z, 0xff5a2a, 1.3, 4.4); shoji(R, -3, 0, R.L / 2 - .15, PI, 3, 3.6); shoji(R, 3, 0, R.L / 2 - .15, PI, 3, 3.6);
    lamps(R, [[0, 7.4, -12], [0, 7.4, 0], [0, 7.4, 12], [-8, 3.4, 8], [8, 3.4, -8], [8, 3.4, 8], [-8, 7.6, 0], [8, 7.6, 0]], 0xffb470, 14, 13);
    say(R, 'Sound the sleeping bell', 2.4, 1.4, -R.L / 2 + 1.2, ['The lanterns dim a shade. Quiet hours', 'Somewhere upstairs someone says goodnight'], 'Innkeeper', 'bell');
    populate(R, 8, { seed: b.seed, sleepers: 10, zones: [{ x0: -4, x1: 4, z0: -16, z1: 15, y: 0 }, { x0: hw - d + .4, x1: hw - d + 1.3, z0: -18, z1: 17, y: Y }] });
  },
  mall(R, b, p, r) {
    const Y = 5.2; shell(R, b, { wall: 'plaster', trim: 'walnut', floor: 'terrazzo', ceil: 'navy', gallery: Y, windows: false });
    const hw = R.W / 2, d = R.stairs.d;
    const NAMES = ['Toys', 'Sweets', 'Knitwear', 'Lamps', 'Books', 'Teas', 'Ornaments', 'Boots', 'Music', 'Gifts', 'Flowers', 'Candles'];
    let k = 0;
    for (const y of [0, Y]) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const z = -20 + i * 8.6; if (s < 0 && y === 0 && z > R.stairs.z0 - 4 && z < R.stairs.z1 + 4) continue;
      const nm = NAMES[k++ % NAMES.length], x = s * (hw - 1.1), kind = ['toys', 'jars', 'books'][k % 3];
      shelf(R, x, y, z - 1.7, -s, 2.6, kind, b.seed + k); shelf(R, x, y, z + 1.7, -s, 2.6, ['jars', 'toys', 'toys'][k % 3], b.seed + k + 5);
      R.box('walnut', 1, 1, 3, s * (hw - 3.6), y, z); R.solid(s * (hw - 3.6), z, 1, 3, y, y + 1.1); R.box('marble', 1.1, .06, 3.1, s * (hw - 3.6), y + 1, z);
      for (let j = 0; j < 5; j++) gift(R, s * (hw - 3.6), y + 1.06, z - 1.2 + j * .6, .25 + r() * .15, r(), j + k);
      R.box('walnut', .15, 3.4, .15, s * (hw - d + .5), y, z - 4.1);
      R.plaque(nm, 3.2, .6, x + s * .7, y + 3.3, z, -s * PI / 2, { size: .55, k: 1.5, bg: ['#5a1014', '#0f3a26', '#14224a'][k % 3] });
      R.box(col(R, [0xb3161c, 0x1f6a44][k % 2], .8), 1.1, .08, 4.4, s * (hw - d + 1.6), y + 3.7, z);
      say(R, `Shop for ${nm.toLowerCase()}`, s * (hw - 4.4), y + 1.2, z, [`Wrapped with a ribbon: something from ${nm}`, 'The shopkeeper adds a candy cane for free', 'Paid in stardust. Change given in stardust'], nm, 'coin', 1.9);
    }
    // atrium
    xmasTree(R, 1.5, 0, 6, 10, { presents: 24 });
    for (const z of [-14, -4, 18]) { rug(R, 1.5, z, 5, 4, 'carpetNavy'); for (const s of [-1, 1]) { R.box('walnut', 2.6, .12, .8, 1.5 + s * 3.4, .4, z); R.box('walnut', 2.6, .6, .1, 1.5 + s * 3.4, .5, z + .4); R.solid(1.5 + s * 3.4, z, 2.6, .9, 0, 1); R.seat(1.5 + s * 3.4, 0, z, PI, { label: 'Rest your feet', r: 1.6, px: 1.5 + s * 3.4, pz: z - 1.2 }); } R.put('potted_plant_01', 1.5, 0, z + 2.6, z, 1.5); }
    counter(R, 1.5, -9, 3.4, 1.4); R.put('strawberry_chocolate_cake', .6, 1.12, -9, 0, 1, NS); R.put('croissant', 2.2, 1.12, -9, 1, 1.4, NS); steam(R, 2.6, 1.3, -9, 6, .1, .1, .8, .14);
    R.box(col(R, 0xb3161c, .7), 4.2, .1, 2.2, 1.5, 3, -9); for (const s of [-1, 1]) R.cyl('brass', .04, 3, 1.5 + s * 2, 0, -9.9, { seg: 8 }); R.plaque('HOT COCOA', 2.6, .5, 1.5, 2.6, -10.12, PI, { size: .6, k: 1.6 });
    say(R, 'Order hot cocoa', 1.5, 1.2, -10.4, ['Two marshmallows bob like little moons', 'Cinnamon, cream, and a warm feeling'], 'Kiosk', 'pour', 2.2);
    lamps(R, [[-4, 9, -18], [6, 9, -8], [-4, 9, 4], [7, 9, 14], [-12, 4, 10], [13, 4, -10], [13, 4, 12], [-12, 9, -6], [12, 9, 4], [1, 4, -16]], 0xffd2a0, 22, 18);
    fairy(R, Array.from({ length: 7 }, (_, i) => [-hw + d, 10.4, -20 + i * 7, hw - d, 10.4, -16 + i * 7]), { sag: 1.1, step: .5, size: .045 });
    R.plaque(b.name.toUpperCase(), 9, 1.1, 0, Y + 4.4, R.L / 2 - .1, PI, { size: .6, k: 1.6 });
    populate(R, 34, { seed: b.seed, zones: [{ x0: -9, x1: 11, z0: -24, z1: 24, y: 0 }, { x0: -5, x1: 8, z0: -20, z1: 20, y: 0 }, { x0: hw - d + .4, x1: hw - 5, z0: -24, z1: 22, y: Y }] });
  },
  toys(R, b, p, r) {
    shell(R, b, { wall: 'wallpaperNavy', trim: 'cherry', floor: 'parquet' });
    for (const s of [-1, 1]) for (const z of [-7, -3, 1, 5, 9]) shelf(R, s * 8.4, 0, z, -s, 3.4, 'toys', b.seed + z + s * 3);
    // a toy railway running all day
    const cx = 0, cz = 3; table(R, cx, 0, cz, { w: 6.4, d: 6.4, h: .6, mat: 'hinoki' }); R.box('carpetGreen', 6.2, .02, 6.2, cx, .6, cz);
    for (const rr of [2.2, 2.55]) R.tor('steel', rr, .025, cx, .64, cz, { rx: PI / 2, seg: 90 });
    xmasTree(R, cx, .62, cz, 1.8, { presents: 5, solid: false });
    const cars = [0xb3161c, 0x1f6a44, 0x23407a, 0xd9a02c, 0x7a2f66].map((c, i) => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(.3, .26, .55), col(R, c, .4)); body.position.y = .17; g.add(body); if (!i) { const ch = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, .18, 10), R.M.brass); ch.position.set(0, .39, .15); g.add(ch); } R.add(g); return g; });
    R.tick((dt, t) => cars.forEach((g, i) => { const a = t * .55 - i * .27; g.position.set(cx + Math.cos(a) * 2.37, .62, cz + Math.sin(a) * 2.37); g.rotation.y = -a; }));
    say(R, 'Blow the tiny whistle', 0, 1, -.8, ['Peep! The little engine takes a bow', 'Peep peep! Every child turns to look'], 'Toy railway', 'whistle');
    counter(R, 0, 11, 4); R.put('horse_statue_01', -1.2, 1.12, 11, 0, .8, NS); R.put('dutch_ship_medium', 1.1, 1.12, 11, PI / 2, .1, NS);
    for (let i = 0; i < 12; i++) teddy(R, -6 + r() * 3, 0, -10 + r() * 2.4, .5 + r() * .9, r() - .5);
    for (let i = 0; i < 14; i++) gift(R, 4 + r() * 3, 0, -10 + r() * 3, .25 + r() * .4, r() * 6, i);
    say(R, 'Hug the biggest bear', -4.6, 1, -8.4, ['Very soft. You needed that', 'He has been waiting all year'], 'Bear corner', 'cloth');
    lamps(R, [[-4, 5, -6], [4, 5, -2], [-4, 5, 6], [4, 5, 9], [0, 6, 2]], 0xffd090, 15, 13);
    populate(R, 9, { seed: b.seed, kids: .7, zones: [{ x0: -6.5, x1: 6.5, z0: -8, z1: 9.5, y: 0 }] });
  },
  bakery(R, b, p, r) {
    shell(R, b, { wall: 'tiles', trim: 'walnut', floor: 'terrazzo', ceil: 'hinoki' });
    counter(R, -1, 4.6, 9, 1); for (let i = 0; i < 8; i++) R.put(['croissant', 'carrot_cake', 'croissant', 'strawberry_chocolate_cake'][i % 4], -4.8 + i * 1.08, 1.12, 4.6, i, i % 2 ? .9 : 1.3, NS);
    R.box('stone', 4.4, 3.4, 1.4, 1, 0, 10, { solid: true }); R.geo(glow(0xff7a20, 2.2), new THREE.PlaneGeometry(1.8, .9), 1, 1.3, 9.29, PI); R.light(1, 1.4, 8.4, 0xff8030, 13, 8); R.tor('brass', .95, .06, 1, 1.35, 9.27, { arc: PI, seg: 30 });
    for (const s of [-1, 1]) shelf(R, s * 6.9, 0, 8, -s, 3.6, 'jars', b.seed + s);
    for (const [x, z] of [[-4.6, -6], [4.6, -6], [-4.6, -1], [4.6, -1], [0, -3]]) { R.put('wooden_stool_01', x - .85, 0, z, 0, 1.1); R.put('wooden_stool_01', x + .85, 0, z, 1, 1.1); R.cyl('walnut', .55, .06, x, .74, z); R.cyl('brass', .05, .74, x, 0, z, { seg: 10 }); R.solid(x, z, .9, .9, 0, .8); candle(R, x, .8, z, .14); R.seat(x - .85, -.05, z, PI / 2, { label: 'Sit with a bun', r: 1, px: x - 1.4, pz: z }); R.seat(x + .85, -.05, z, -PI / 2, { label: 'Sit down', r: 1, px: x + 1.4, pz: z }); }
    R.put('wooden_barrels_01', -5.8, 0, 2, 0, .8); xmasTree(R, 5.9, 0, 2.4, 2.8);
    say(R, 'Buy gingerbread', -1, 1.3, 3.6, ['Still warm, with icing windows', 'The gingerbread train has thirteen coaches, plus four', 'Spiced, snappy and gone in a moment'], 'Counter', 'bite');
    steam(R, -3, 1.3, 4.6, 6, .2, .2, .8, .1); lamps(R, [[-4, 3.8, -6], [4, 3.8, -4], [-3, 3.8, 3], [3, 3.8, 6], [0, 4, -1]], 0xffc888, 12, 11);
    populate(R, 8, { seed: b.seed, zones: [{ x0: -5.5, x1: 5.5, z0: -8.5, z1: 3.2, y: 0 }] });
  },
  teahouse(R, b, p, r) {
    shell(R, b, { wall: 'hinoki', trim: 'walnut', floor: 'hinoki', windows: false });
    for (const s of [-1, 1]) for (let z = -10; z <= 10; z += 4) shoji(R, s * 7.93, .2, z, -s * PI / 2, 2.8, 3.2);
    for (const [x, z] of [[-4.6, -7], [4.6, -7], [-4.6, -1], [4.6, -1], [-4.6, 5]]) { R.box('ebony', 2, .34, 1.4, x, 0, z, { solid: true }); R.box(col(R, 0x9c2a2a, .95), 2.3, .2, 1.7, x, .08, z, { r: .06 }); R.put('tea_set_01', x, .34, z, x, .8, NS); for (const k of [-1, 1]) { R.box('velvetRed', .6, .12, .6, x, 0, z + k * 1.3, { r: .05 }); R.seat(x, -.3, z + k * 1.3, k > 0 ? PI : 0, { label: 'Warm your knees at the kotatsu', r: 1.1, px: x, pz: z + k * 2 }); } }
    counter(R, 4.6, 7.5, 5); for (let i = 0; i < 4; i++) { R.lathe('porcelain', [[0, .01], [.11, .07], [.13, .11], [.1, .1], [0, .05]], 2.8 + i * 1.2, 1.12, 7.5); R.put('wooden_stool_01', 2.8 + i * 1.2, 0, 6.3, i, 1.2); R.seat(2.8 + i * 1.2, -.05, 6.3, 0, { label: 'Sit at the counter', r: 1, px: 2.8 + i * 1.2, pz: 5.5 }); }
    R.box('steel', 1, 1, 1, 4.6, 0, 10); steam(R, 4.6, 1.2, 10, 9, .2, .2, 1.4, .16); R.put('pot_enamel_01', 4.6, 1, 10, 0, 1.6, NS);
    say(R, 'Order a bowl', 4.6, 1.3, 6.9, ['Miso of slow stars, extra egg', 'Udon as thick as mooring rope', 'Red bean soup for the season'], 'The master nods', 'bell', 2.4);
    for (let i = 0; i < 14; i++) lantern(R, -6 + (i % 7) * 2, 4.9 + (i % 2) * .3, i < 7 ? -4 : 6, [0xff5a2a, 0xffc060, 0xff8a4a][i % 3], 1, 1.4);
    R.put('potted_plant_04', -6.8, 0, 11, 0, 1.6); xmasTree(R, -4.6, 0, 10, 2.6);
    lamps(R, [[-4, 3.8, -7], [4, 3.8, -5], [-4, 3.8, 2], [4, 3.8, 7], [0, 4, -1]], 0xffa860, 11, 11);
    populate(R, 8, { seed: b.seed, zones: [{ x0: -2.6, x1: 2.6, z0: -10, z1: 10, y: 0 }] });
  },
  books(R, b, p, r) {
    const Y = 4.4; shell(R, b, { wall: 'panel', trim: 'walnut', floor: 'parquet', gallery: Y, windows: false });
    for (const y of [0, Y]) for (const s of [-1, 1]) for (let z = -10; z <= 10; z += 3.8) { if (s < 0 && y === 0 && z > R.stairs.z0 - 2 && z < R.stairs.z1 + 3) continue; shelf(R, s * 8.1, y, z, -s, 3.5, 'books', b.seed + z + y); }
    rug(R, 0, 0, 5.6, 9); for (const [x, z, a] of [[-1.6, -2, .6], [1.6, -2, -.6], [-1.6, 3, 2.4], [1.6, 3, -2.4]]) { R.put('ArmChair_01', x, 0, z, a, 1); R.seat(x, -.02, z, a, { label: 'Curl up and read', r: 1.3 }); }
    table(R, 0, 0, .5, { w: 1.6, d: 1.6 }); R.put('book_encyclopedia_set_01', 0, .76, .5, 0, 1, NS); R.put('desk_lamp_arm_01', .5, .76, 1, 2, 1, NS);
    say(R, 'Take down a story', 0, 1.2, -.6, ['“The Lamplighter Who Rode the Last Comet”', '“A Field Guide to Snow on Other Worlds”', '“The House That Was Larger on Tuesdays”', '“Nine Carols for a Quiet Engine”'], 'Reading table', 'page');
    hearthAt(R, 0, 0, 12.2, PI); R.put('vintage_grandfather_clock_01', 3.6, 0, 12.3, PI, 1); xmasTree(R, -3.6, 0, 10.8, 3.2);
    lamps(R, [[0, 6.8, -6], [0, 6.8, 2], [0, 6.8, 9], [-6, 3.4, 4], [6, 3.4, -5], [6, 7.6, 5]], 0xffc27a, 13, 12);
    populate(R, 7, { seed: b.seed, zones: [{ x0: -2, x1: 5.5, z0: -9, z1: 9, y: 0 }, { x0: 8.5 - R.stairs.d + .6, x1: 8.5 - R.stairs.d + 1.4, z0: -11, z1: 8, y: Y }] });
  },
  boutique(R, b, p, r) {
    shell(R, b, { wall: 'wallpaper', trim: 'rosewood', floor: 'marble', ceil: 'ceilWhite' });
    const coats = [0x9c2a2a, 0x1f5a3c, 0x23407a, 0xc88a2a, 0x7a2f66, 0xd9cdb4, 0x17505a];
    for (const s of [-1, 1]) for (const z of [-6, -1, 4]) { const x = s * 5.6; R.cyl('brass', .025, 3.4, x, 1.75, z, { rx: PI / 2, seg: 8 }); for (const k of [-1, 1]) R.cyl('brass', .025, 1.75, x, 0, z + k * 1.7, { seg: 8 }); for (let i = 0; i < 9; i++) { R.box(col(R, coats[(i + z + 14) % 7], 1), .62, .95, .2, x, .65, z - 1.5 + i * .37, { r: .08 }); R.sph('brass', .025, x, 1.72, z - 1.5 + i * .37); } R.solid(x, z, .8, 3.5, 0, 1.8); }
    for (let i = 0; i < 4; i++) { const x = -3 + i * 2, z = 9; R.cyl('ebony', .5, .25, x, 0, z, { solid: true }); R.lathe(col(R, coats[i + 2], 1), [[.001, .3], [.34, .32], [.2, 1.1], [.26, 1.6], [.08, 1.75], [.001, 1.76]], x, 0, z); R.sph('porcelain', .14, x, 1.95, z); R.tor(col(R, coats[i], 1), .12, .05, x, 1.76, z, { rx: PI / 2 }); R.cyl(col(R, 0xb3161c, 1), .14, .3, x, 2.02, z, { r2: .02, seg: 14 }); }
    R.put('ornate_mirror_01', -6.6, 1.4, 10.9, PI, 1.6, NS); R.put('Ottoman_01', 0, 0, 0, 0, 1.3); R.seat(0, -.05, 0, PI, { label: 'Try on boots', r: 1.6 });
    say(R, 'Try on a scarf', -4.3, 1.2, -1, ['It suits you immensely', 'Long enough for two travellers', 'The red one. Definitely the red one'], 'Fitting rail', 'cloth');
    counter(R, 0, -7.5 + 14, 3); xmasTree(R, 5.6, 0, 9.4, 3);
    lamps(R, [[-3, 4, -6], [3, 4, -2], [-3, 4, 3], [3, 4, 8], [0, 4.2, 1]], 0xffe0c0, 13, 11);
    populate(R, 7, { seed: b.seed, zones: [{ x0: -4, x1: 4, z0: -9, z1: 5, y: 0 }] });
  },
  school(R, b, p, r) {
    shell(R, b, { wall: 'plaster', trim: 'walnut', floor: 'parquet', ceil: 'ceilWhite' });
    R.box(col(R, 0x1f3f30, .9), 9, 2.4, .08, 0, 1.3, 13.9); R.box('walnut', 9.3, .12, .16, 0, 1.2, 13.85);
    R.plaque('Today: why snow falls\ninside a glass sky', 6, 1.6, 0, 2.6, 13.8, PI, { fg: '#e8f4e8', bg: '#1f3f30', size: .26, font: 'Jost, sans-serif' });
    table(R, -4.6, 0, 11, { w: 2.2, d: 1 }); R.put('book_encyclopedia_set_01', -4.6, .76, 11, 2, 1, NS);
    for (let row = 0; row < 4; row++) for (const x of [-5, -1.7, 1.7, 5]) { const z = -6 + row * 3.6; table(R, x, 0, z + .7, { w: 1.3, d: .7, h: .68, mat: 'hinoki' }); chair(R, x, 0, z - .1, 0, [0xb3161c, 0x1f6a44, 0x23407a][row % 3]); R.box('cream', .34, .02, .26, x, .69, z + .7, { ry: r() }); }
    xmasTree(R, 6.8, 0, 11.5, 3.6); for (let i = 0; i < 6; i++) R.plaque(['★', '❄', '♪', '☾', '✿', '☆'][i], .9, .9, -8.8, 2.9, -8 + i * 3, PI / 2, { fg: '#fff', bg: ['#9c2a2a', '#1f5a3c', '#23407a'][i % 3], size: .6 });
    say(R, 'Ring the school bell', 3.5, 1.5, 12, ['Class dismissed! Nobody leaves. They like it here', 'A small cheer goes up'], 'Teacher’s desk', 'bell', 3);
    lamps(R, [[-4, 4.4, -6], [4, 4.4, -6], [-4, 4.4, 3], [4, 4.4, 3], [0, 4.4, 11]], 0xffe2bc, 14, 12);
    populate(R, 16, { seed: b.seed, kids: .95, zones: [{ x0: -.4, x1: .4, z0: -10, z1: 9, y: 0 }, { x0: -7, x1: 7, z0: -11, z1: -8, y: 0 }] });
  },
  clinic(R, b, p, r) {
    shell(R, b, { wall: 'plaster', trim: 'hinoki', floor: 'tiles', ceil: 'ceilWhite' });
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = -5 + i * 5.2; bed(R, s * 6.4, 0, z, -s * PI / 2, 0xa8cfd8, { w: 1.1, sub: 'A quiet ward' }); R.box(col(R, 0x8fbfc8, 1), 3, 2.2, .07, s * 6.4, .3, z + 2.3); R.solid(s * 6.4, z + 2.3, 3, .2, 0, 2.5); R.put('ClassicNightstand_01', s * 7.4, 0, z - 1.3, -s * PI / 2, 1); }
    counter(R, -4, -10, 3.4); for (let i = 0; i < 3; i++) chair(R, 4 + i * .8, 0, -11.5, 0, 0x23407a);
    say(R, 'Ask the doctor', -4, 1.3, -10.9, ['“Prescription: one hot cocoa and an early night.”', '“Perfectly healthy. Slightly starstruck.”', '“Wear a scarf on the platform.”'], 'Reception', 'beep', 2.4);
    xmasTree(R, 0, 0, 12.6, 3.2); R.plaque('✚  FROST HARBOUR CLINIC', 5, .6, 0, 4.6, 14.9, PI, { size: .5, k: 1.4 });
    lamps(R, [[0, 4.2, -9], [0, 4.2, -2], [0, 4.2, 5], [0, 4.2, 11], [-6, 4, 3]], 0xfff0dc, 13, 12);
    populate(R, 5, { seed: b.seed, sleepers: 3, zones: [{ x0: -2.5, x1: 2.5, z0: -12, z1: 11, y: 0 }] });
  },
  chapel(R, b, p, r) {
    shell(R, b, { wall: 'stone', trim: 'walnut', floor: 'marble', ceil: 'navy', windows: false });
    const glassC = [0xff4a4a, 0x4aa0ff, 0xffc040, 0x40d080, 0xc060ff];
    for (const s of [-1, 1]) for (let z = -10; z <= 10; z += 5) { for (let j = 0; j < 4; j++) for (let k = 0; k < 2; k++) R.geo(glow(glassC[(j * 2 + k + z + 20) % 5], 1.1), new THREE.PlaneGeometry(.6, 1.1), s * 8.94, 2.4 + j * 1.2, z - .32 + k * .64, -s * PI / 2); R.tor('brass', .66, .07, s * 8.9, 6.55, z, { ry: PI / 2, arc: PI }); R.light(s * 7.6, 4, z, glassC[(z + 20) % 5], 6, 8); }
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -10 + i * 2.6; R.box('walnut', 5, .12, .6, s * 4, .45, z); R.box('walnut', 5, .65, .1, s * 4, .5, z - .34); for (const k of [-1, 1]) R.box('ebony', .12, 1.1, .75, s * 4 + k * 2.5, 0, z); R.solid(s * 4, z, 5, .7, 0, 1.1); for (const x of [2.4, 4, 5.6]) R.seat(s * x, .03, z, 0, { label: 'Sit in the quiet', r: .9, px: s * 1.1, pz: z }); }
    rug(R, 0, 1, 1.8, 24);
    R.box('marble', 10, .3, 4, 0, 0, 13.8, { solid: true }); R.box('marbleDark', 3, 1.1, 1.1, 0, .3, 13.6); for (let i = -4; i <= 4; i++) candle(R, i * .3, 1.4, 13.6, .3 - Math.abs(i) * .03);
    R.geo(glow(0xffe29a, 4), new THREE.OctahedronGeometry(1), 0, 7.4, 15.6, 0, 0, 0, V(1, 1.5, .2)); R.tor('brass', 1.9, .08, 0, 7.4, 15.8);
    for (let i = 0; i < 13; i++) R.cyl('brass', .11 + (6 - Math.abs(i - 6)) * .005, 2 + (6 - Math.abs(i - 6)) * .4, -6.6 + i * .34, 1.2, 15.4, { seg: 12 });
    R.act('Play the organ', -4.6, 1.3, 12.2, () => R.ctx.audio.carol?.('silent', true), { sub: 'Silent Night', r: 2.6 });
    for (const s of [-1, 1]) { xmasTree(R, s * 6.6, .3, 13.4, 4.5, { presents: 0 }); R.put('brass_candleholders', s * 2.2, .3, 12.4, 0, 1, NS); }
    lamps(R, [[0, 7.4, -8], [0, 7.4, 1], [0, 7.4, 9]], 0xffc888, 16, 14);
    populate(R, 10, { seed: b.seed, zones: [{ x0: -.7, x1: .7, z0: -13, z1: 11, y: 0 }] });
  },
  workshop(R, b, p, r) {
    shell(R, b, { wall: 'cherry', trim: 'walnut', floor: 'parquet', ceil: 'hinoki' });
    // conveyor of presents
    R.box('gun', 2, .8, 22, 0, 0, 1, { solid: true }); R.box('rubber', 1.7, .06, 22, 0, .8, 1); for (const k of [-1, 1]) R.box('brass', .08, .14, 22, k * .9, .82, 1);
    const colors = [0xa81c22, 0x1f6a44, 0x26467e, 0xd9a02c, 0x7a2f66], boxes = Array.from({ length: 14 }, (_, i) => { const g = new THREE.Group(); const s = .4 + (i % 3) * .14; const a = new THREE.Mesh(new THREE.BoxGeometry(s, s * .8, s), col(R, colors[i % 5], .5)), c = new THREE.Mesh(new THREE.BoxGeometry(s * 1.03, s * .82, s * .15), col(R, 0xf2e8d4, .4)), d = new THREE.Mesh(new THREE.BoxGeometry(s * .15, s * .82, s * 1.03), c.material); for (const m of [a, c, d]) { m.position.y = s * .4; g.add(m); } R.add(g); return g; });
    R.tick((dt, t) => boxes.forEach((g, i) => g.position.set(0, .86, -10 + ((t * .8 + i * 1.57) % 22))));
    for (const s of [-1, 1]) for (const z of [-8, -2, 4, 10]) { table(R, s * 6, 0, z, { w: 3, d: 1.4, h: .7, mat: 'hinoki' }); for (let i = 0; i < 4; i++) { R.box(col(R, colors[(i + z + 10) % 5], .4), .25, .2, .25, s * 6 - 1 + i * .65, .7, z, { ry: r() * 3 }); } teddy(R, s * 6 + .9, .7, z - .35, .5, -s * PI / 2); shelf(R, s * 11.5, 0, z, -s, 4.6, 'toys', b.seed + z * 3 + s); }
    R.put('tool_cart', 8.5, 0, -12, 0, 1); R.put('wooden_barrels_01', -9, 0, -14, 0, 1); for (let i = 0; i < 6; i++) R.put('wooden_crate_01', -7 + (i % 3) * 1.1, (i / 3 | 0) * .55, 14.6, i, 1);
    // the great sack and the sleigh-maker's chair
    R.sph(col(R, 0x8a1a1c, 1), 1.5, 5, 1.2, 14, V(1, .9, 1)); R.solid(5, 14, 2.8, 2.8, 0, 2.6); for (let i = 0; i < 7; i++) gift(R, 4.2 + r() * 1.6, 2.3 + r() * .3, 13.4 + r() * 1.2, .35, r() * 6, i);
    R.box('velvetRed', 1.8, .6, 1.4, 0, 0, 15, { r: .15 }); R.box('velvetRed', 1.8, 2.2, .35, 0, .4, 15.8, { r: .15 }); R.seat(0, .1, 15, PI, { label: 'Sit in Santa’s chair', r: 2 });
    say(R, 'Check the list', 2.2, 1.3, 13.4, ['Your name is there. Nice column, mostly', 'Two billion stops tonight. The sleigh is fuelled', 'An elf whispers: “He is just out on the roof.”'], 'The Great List', 'page', 2.4);
    xmasTree(R, -5, 0, 14.4, 4.6);
    lamps(R, [[-5, 6, -10], [5, 6, -5], [-5, 6, 2], [5, 6, 8], [0, 6.4, 13], [0, 6, -13]], 0xffc070, 17, 14);
    populate(R, 18, { seed: b.seed, kids: .8, zones: [{ x0: 1.8, x1: 4, z0: -12, z1: 11, y: 0 }, { x0: -4, x1: -1.8, z0: -12, z1: 11, y: 0 }] });
  },
  wonder(R, b, p, r) {
    const { W, L, H } = R, hw = W / 2, hl = L / 2;
    // no walls to speak of: a painted night that runs all the way round, a moon, and ground under snow
    const sky = canvasTex(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#040818'); q.addColorStop(.6, '#152248'); q.addColorStop(1, '#4a4a80'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { g.globalAlpha = .3 + r() * .7; g.fillStyle = '#fff'; g.fillRect(r() * w, r() * h * .8, 1.6, 1.6); } g.globalAlpha = 1; for (let l = 0; l < 2; l++) { g.fillStyle = ['#2a3868', '#121c3c'][l]; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 40) g.lineTo(x, h * (.64 + l * .12) - r() * 60); g.lineTo(w, h); g.fill(); } });
    const skyM = new THREE.MeshBasicMaterial({ map: sky });
    for (const [w, x, z, ry] of [[W, 0, hl, PI], [W, 0, -hl, 0], [L, -hw, 0, PI / 2], [L, hw, 0, -PI / 2]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, H), skyM); m.position.set(x, H / 2, z); m.rotation.y = ry; R.add(m); }
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, L), new THREE.MeshBasicMaterial({ color: 0x0a1230 })); m.rotation.x = PI / 2; m.position.y = H; R.add(m); }
    R.geo(glow(0xfff0c8, 1.5), new THREE.SphereGeometry(2, 32, 20), -10, 13, hl - 3);
    R.box(col(R, 0xdfe8f8, .9), W, .2, L, 0, -.2, 0); R.floor(-hw, hw, -hl, hl, 0);
    for (const s of [-1, 1]) { R.solid(s * (hw + .4), 0, 1, L, -1, H); R.solid(0, s * (hl + .4), W, 1, -1, H); }
    // the forest
    const green = col(R, 0x1c4a3a, .95), snow = col(R, 0xeef4ff, .9);
    for (let i = 0; i < 90; i++) { const x = (r() < .5 ? -1 : 1) * (6 + r() * 12.5), z = -25 + r() * 50, h = 3 + r() * 5; if (Math.hypot(x - 10, z - 8) < 7) continue; R.cyl('walnut', .18, h * .2, x, 0, z, { seg: 8 }); for (let k = 0; k < 3; k++) { R.geo(green, new THREE.ConeGeometry(h * (.27 - k * .06), h * .42, 10), x, h * (.32 + k * .23), z); R.geo(snow, new THREE.ConeGeometry(h * (.1 - k * .02), h * .14, 10), x, h * (.47 + k * .23), z); } R.solid(x, z, .7, .7, 0, h); }
    // a skating pond, a campfire ringed with stools, and a bed under the sky
    R.geo(col(R, 0x8fc4ea, .05, .4), new THREE.CircleGeometry(6, 48).rotateX(-PI / 2), 10, .02, 8);
    hearthAt(R, 0, 0, 16, PI); for (let i = 0; i < 6; i++) { const a = -1.3 + i * .52, x = Math.sin(a) * 3.4, z = 14 - Math.cos(a) * 3.4; R.put('wooden_stool_01', x, 0, z, i, 1.15); R.seat(x, -.05, z, Math.atan2(-x, 14 - z), { label: 'Warm your hands', r: 1.1 }); }
    xmasTree(R, 0, 0, -2, 7, { presents: 18 });
    bed(R, -4.2, 0, 8, 0, 0x23407a, { w: 2, sub: 'Sleep under the indoor sky' }); lantern(R, -5.8, 1.6, 7, 0xffb060, 1, 0); R.box('walnut', .12, 1.4, .12, -5.8, 0, 7);
    // the doorway you came through, still cabin-sized
    for (const s of [-1, 1]) for (let j = 0; j < 9; j++) R.cyl('walnut', .2, 3, s * 2.9, .2 + j * .4, -hl + .4, { rz: PI / 2, seg: 10 });
    // a little railway that circles the whole wood
    const rx = 16.5, rz = 23;
    for (const k of [-.35, .35]) R.pipe('steel', Array.from({ length: 49 }, (_, i) => { const a = i / 48 * PI * 2; return [Math.cos(a) * (rx + k), .08, Math.sin(a) * (rz + k)]; }), .05, 200);
    const cars = [0, 1, 2, 3, 4, 5].map(i => { const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.BoxGeometry(.9, .8, 1.7), col(R, i ? [0xb3161c, 0x1f6a44, 0x23407a][i % 3] : 0x15161c, .4)); body.position.y = .6; g.add(body); const win = new THREE.Mesh(new THREE.BoxGeometry(.92, .25, 1.3), glow(0xffc870, 2)); win.position.y = .75; g.add(win); R.add(g); return g; });
    R.tick((dt, t) => cars.forEach((g, i) => { const a = t * .16 - i * .1; g.position.set(Math.cos(a) * rx, 0, Math.sin(a) * rz); g.rotation.y = Math.atan2(-Math.sin(a) * rx, Math.cos(a) * rz); }));
    // snow, indoors
    { const n = 1600, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(r() - .5) * W, r() * H, (r() - .5) * L], i * 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .85, depthWrite: false })); R.add(pts); R.tick(dt => { const a = g.attributes.position; for (let i = 0; i < n; i++) { let y = a.getY(i) - dt * (.6 + (i % 5) * .12); if (y < 0) y += H - 1; a.setY(i, y); } a.needsUpdate = true; }); }
    for (const [x, y, z, c, i] of [[0, 8, -10, 0x9ab8ff, 26], [-9, 8, 6, 0x9ab8ff, 22], [10, 7, 8, 0xaed8ff, 22], [0, 5, -2, 0xffd090, 16], [-4, 3, 8, 0xffb060, 8], [0, 9, 20, 0xffa060, 16]]) R.light(x, y, z, c, i, 22);
    R.act('Make a wish to the moon', -3, 1.2, -6, () => { R.ctx.audio.sfx('chime'); R.ctx.ui.toast(['The moon blinks. Granted', 'Snow falls a little thicker, just for you', 'Somewhere a sleigh bell answers'][Math.random() * 3 | 0]); }, { sub: 'By the tree', r: 3 });
    populate(R, 9, { seed: b.seed, kids: .7, zones: [{ x0: -5, x1: 5, z0: -18, z1: 6, y: 0 }, { x0: 7, x1: 13, z0: 4, z1: 12, y: 0 }] });
  },
  hall(R, b, p, r) {
    shell(R, b, { wall: 'panel', trim: 'walnut', floor: 'parquet', ceil: 'navy', windows: false });
    R.box('walnut', 16, .5, 7, 0, 0, 13.5, { solid: true }); R.box('brass', 16, .06, .06, 0, .5, 10); for (const s of [-1, 1]) { R.box('velvetRed', 3, 8, .7, s * 8.6, 0, 12, { r: .25 }); }
    R.box('velvetRed', 20, 1.2, .5, 0, 7.6, 11, { r: .2 }); R.box('black', 2.6, 1, 1.6, -4.5, .5, 14, { r: .1 }); R.box('porcelain', 2.3, .08, .34, -4.5, 1.52, 13.3);
    R.put('Ukulele_01', 4, 1.3, 15.6, PI, 1.4, NS); for (const x of [-1.4, 0, 1.4]) { R.cyl('brass', .025, 1.4, x, .5, 12, { seg: 8 }); R.sph('gun', .09, x, 1.95, 12); }
    for (let row = 0; row < 6; row++) for (let i = -4; i <= 4; i++) if (i) chair(R, i * 1.7, 0, -9 + row * 2.6, 0, 0x9c2a2a, { label: 'Take a seat' });
    for (const [nm, key, x] of [['Jingle Bells', 'jingle', -3], ['We Wish You a Merry Christmas', 'wish', 0], ['Silent Night', 'silent', 3]]) R.act(`Request: ${nm}`, x, 1.4, 9.4, () => { R.ctx.audio.carol?.(key, true); R.ctx.ui.toast(`The choir begins ${nm}`); }, { sub: 'Front of the stage', r: 2.2 });
    R.plaque('CHRISTMAS EVE CONCERT', 8, .8, 0, 6.2, 16.9, PI, { size: .55, k: 1.6 }); for (const s of [-1, 1]) xmasTree(R, s * 6.4, .5, 14.4, 4.6, { presents: 3, solid: false });
    lamps(R, [[-5, 6.4, -7], [5, 6.4, -1], [-5, 6.4, 5], [-3, 6, 12], [3, 6, 12]], 0xffc888, 17, 14);
    const c = populate(R, 14, { seed: b.seed, zones: [{ x0: -.6, x1: .6, z0: -13, z1: 8, y: 0 }, { x0: -10, x1: -8.4, z0: -13, z1: 8, y: 0 }] });
    for (let i = 0; i < 7; i++) { const q = c.add({ kid: i % 2 === 0 }); if (q) { q.x = -3 + i; q.y = .5; q.z = 13 - (i % 2) * .3; q.yaw = PI; q.zone = { x0: q.x, x1: q.x, z0: q.z, z1: q.z, y: .5 }; q.seated = true; q.singer = true; } }
    R.tick(() => { for (const q of c.list) if (q.singer) q.pose = 'chat'; });
  },
};

Object.assign(BUILD, JKINDS, { house: japaneseHouse }); NEED.house = NEED.bath = NEED.shrine = NEED.izakaya = HOUSE_NEED;
export function venueDef(b) {
  return {
    need: [...BASE, ...(NEED[b.kind] || [])],
    build(ctx) {
      const [W, L, H] = DIM[b.kind], r = rng(b.seed);
      const R = new Room(ctx, b.id, { W, L, H, H1: H - 1 }); R.venue = b; R.hideTrain = true; R.sunK = 0; R.exp = 1.08; R.fill = b.kind === 'chapel' ? .7 : 1.15; R.surface = b.kind === 'mall' || b.kind === 'chapel' || b.kind === 'bakery' || b.kind === 'clinic' ? 'stone' : 'wood';
      R.info = { name: b.name, sub: KINDS[b.kind] };
      R.spawn = [0, 0, -L / 2 + 2.2]; R.spawnYaw = 0;
      BUILD[b.kind](R, b, PALETTE[b.seed % PALETTE.length], r);
      if (b.kind === 'wonder') { R.act('Step outside', 0, 1.3, -L / 2 + 1, () => ctx.game.leaveVenue(), { sub: 'Back through the little door', r: 2.4 }); R.box('cherry', 1.3, 2.4, .12, 0, 0, -L / 2 + .2); wreath(R, 0, 1.8, -L / 2 + .32, 0, .34); R.fill = .6; R.surface = 'snow'; }
      const J = ['house', 'bath', 'izakaya', 'shrine'].includes(b.kind); if (J) { R.fill = .55; R.exp = .92; }
      for (const l of R.lights) { l.i *= J ? 1.05 : 1.6; l.dist *= 1.25; }
      flushFlames(R); R.finish(); return R;
    },
  };
}
/** Free the GPU memory of an interior that has not been visited lately. */
export function disposeRoom(R) {
  R.probe?.dispose(); R.group.removeFromParent();
  R.group.traverse(o => { if (!o.isMesh) return; if (o.isInstancedMesh) o.dispose(); else if (!o.material.userData?.shared) o.geometry.dispose(); });
}
