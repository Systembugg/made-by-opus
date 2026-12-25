/* The plan of the station city, in station-local coordinates (+z is the direction of travel, the gold train on x = 0).
   Across: gold train hall · concourse · two train halls with island platforms · the town · its promenade.
   Below: the undercity, inside the hull. Above: two skybridges joining everything. */
export const DECK = -2.4, CITY_X0 = 77, CITY_X1 = 135, CITY_Z0 = -330, CITY_Z1 = -30, PLAZA_Z = -178, UNDER = -18;
export const BRIDGES = [-90, -258], BRIDGE_Y = 8.6, BRIDGE_W = 2.4, ISLAND = { x0: 50.5, x1: 65.5, z0: -272, z1: -44, y: 1 };
export const VB = 100, RIDE = 950;

export const KINDS = {
  house: 'A family home', apartments: 'Residences', inn: 'Ryokan', mall: 'Shopping arcade', toys: 'Toy shop', bakery: 'Bakery', teahouse: 'Tea and noodles', books: 'Bookshop', boutique: 'Kimono and winter wear', school: 'School', clinic: 'Clinic', chapel: 'Chapel', workshop: 'Toy workshop', hall: 'Music hall', wonder: 'A very small cabin', shrine: 'Shrine hall', bath: 'Public bath', izakaya: 'Izakaya',
};
export const JP = { house: '家', apartments: '団地', inn: '旅館', mall: '百貨店', toys: '玩具', bakery: '餅菓子', teahouse: 'そば', books: '本', boutique: '呉服', school: '学校', clinic: '医院', chapel: '礼拝堂', workshop: '工房', hall: '音楽堂', wonder: '小屋', shrine: '神社', bath: '湯', izakaya: '酒場' };
const SURNAMES = ['Aoki', 'Bellweather', 'Chiba', 'Daimon', 'Ebisu', 'Fujita', 'Goto', 'Hayashi', 'Ito', 'Juniper', 'Kurosawa', 'Larkin', 'Mori', 'Nakano', 'Okada', 'Pine', 'Shiraishi', 'Rowan', 'Sato', 'Tachibana', 'Ueda', 'Vale', 'Watanabe', 'Yamada'];
const SHOPS = {
  '1': [['bakery', 'Gingerbread & Mochi'], ['toys', 'The Tin Comet'], ['teahouse', 'Kotatsu Teahouse'], ['books', 'Lamplit Books'], ['boutique', 'Koromo Kimono'], ['izakaya', 'The Red Lantern'], ['teahouse', 'Comet Ramen'], ['bath', 'Hoshi no Yu']],
  '-1': [['teahouse', 'Yuki Soba'], ['boutique', 'Mitten Market'], ['books', 'The Paper Crane'], ['toys', 'Little Orbit'], ['bakery', 'Morning Bun'], ['izakaya', 'Three Owls'], ['bath', 'Harbour Bath'], ['teahouse', 'Cocoa Corner']],
};
const CIVIC = {
  '1': [['mall', 'Starlight Depachika'], ['chapel', 'Evening Star Chapel'], ['workshop', 'Santa’s Workshop'], ['inn', 'Snowbell Ryokan'], ['school', 'Evergreen School']],
  '-1': [['mall', 'Aurora Arcade'], ['inn', 'Harbour Ryokan'], ['hall', 'Enka Music Hall'], ['clinic', 'Harbour Clinic'], ['shrine', 'Inari Shrine']],
};
export const BUILDINGS = [];
let home = 0;
const add = (s, x0, x1, z, face, kind, name, o = {}) => { const i = BUILDINGS.length; BUILDINGS.push({ i, id: VB + i, s, kind, name, x0: s > 0 ? x0 : -x1, x1: s > 0 ? x1 : -x0, z, w: o.w || 14, h: o.h || 7, y: o.y ?? DECK, face: face * s, door: s * (face > 0 ? x1 : x0), under: !!o.under, seed: 11 + i * 7 }); };
const nearBridge = z => BRIDGES.some(b => Math.abs(z - b) < 11.5);
for (const s of [1, -1]) {
  let shop = 0, civic = 0;
  for (let k = 0; k < 16; k++) {
    const z = -315 + k * 17.6;
    if (Math.abs(z - PLAZA_Z) > 12 && !nearBridge(z)) { const q = SHOPS[s][shop++ % 8]; add(s, 80.5, 90.5, z, 1, q[0], shop > 8 ? q[1] + ' II' : q[1], { h: 6.4 + (k % 2) * .8 }); }
    if (Math.abs(z - PLAZA_Z) > 30) {
      if (k % 2 && civic < 5) { const q = CIVIC[s][civic++]; add(s, 102.5, 113.5, z, -1, q[0], q[1], { h: q[0] === 'mall' ? 15 : 9.4 }); }
      else add(s, 102.5, 113.5, z, -1, 'house', `${SURNAMES[home++ % 24]} Family`, { h: 6.4 });
      if (k % 4 === 2) add(s, 115.5, 124.5, z, 1, 'apartments', `${SURNAMES[(home + 7) % 24]} Heights`, { h: 17 + (k % 3) * 3 }); else add(s, 115.5, 124.5, z, 1, 'house', `${SURNAMES[home++ % 24]} House`, { h: 6.2 });
    }
  }
  // the undercity: two terraces of shops inside the hull
  const U = [['izakaya', 'Moonshine Alley'], ['bath', 'Steam Dragon Bath'], ['teahouse', 'Eel & Ember'], ['books', 'Secondhand Stars'], ['toys', 'Capsule Paradise'], ['inn', 'Drawer Hotel'], ['teahouse', 'Midnight Udon'], ['boutique', 'Second Skin'], ['bakery', 'Taiyaki Forge'], ['izakaya', 'The Low Beam'], ['apartments', 'Canal Flats']];
  for (let k = 0; k < 10; k++) { const q = U[(k + (s > 0 ? 0 : 5)) % 11]; add(s, 29.5, 39.5, -76 - k * 22.5, -1, q[0], q[1] + (s > 0 ? '' : ' West'), { y: UNDER, under: true, w: 16, h: 7.4 }); }
}
BUILDINGS.push({ i: BUILDINGS.length, id: VB + BUILDINGS.length, s: 1, kind: 'wonder', name: 'The Little Cabin', x0: 111, x1: 116, z: -151, w: 5, h: 3, y: DECK, face: -1, door: 111, seed: 777 });

/* ── escalators: every lane carries you, one up and one down side by side ── */
export const LANES = [];
const pair = (o, dir, y0, y1, gap = 1.05) => { // o = middle of the foot; dir = horizontal unit heading of the climb
  const run = (y1 - y0) * 1.78, side = [dir[1], -dir[0]]; for (const k of [-1, 1]) LANES.push({ x: o[0] + side[0] * k * gap, z: o[1] + side[1] * k * gap, dx: dir[0], dz: dir[1], y0, y1, run, up: k > 0, w: .72 });
};
for (const s of [-1, 1]) for (const b of BRIDGES) {
  const e = b + BRIDGE_W, r1 = 7.6 * 1.78, r2 = 11 * 1.78;
  pair([s * 15.3, e + r1], [0, -1], 1, BRIDGE_Y, .86); // main platform
  pair([s * 58, e + r1], [0, -1], 1, BRIDGE_Y); pair([s * 58, b - BRIDGE_W - r1], [0, 1], 1, BRIDGE_Y); // island platforms
  if (b === -90) pair([s * 41.4, b - BRIDGE_W - r2], [0, 1], DECK, BRIDGE_Y); else pair([s * 41.4, e + r2], [0, -1], DECK, BRIDGE_Y); // from the concourse
  pair([s * (78.6 + r2), b], [-s, 0], DECK, BRIDGE_Y); // down into the town
}
for (const s of [-1, 1]) pair([s * 26.4, -146 - 15.8 * 1.78], [0, 1], UNDER, -2.2); // concourse to undercity
export const GATES = [-90 - BRIDGE_W - 11 * 1.78 - 5, -258 + BRIDGE_W + 11 * 1.78 + 5];
