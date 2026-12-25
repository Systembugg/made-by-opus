/* The Star Line, as a real railway in one open world.
   Five stations stand at fixed places on a ring. Every line is a physical path between them, every train is one object that
   runs along that path, and the number of trains is worked out from the round trip and the shortest safe headway, so two
   trains can never want the same platform. Station clocks, boards, doors and the trains you see in space all read from here. */
import { V } from '../core/util.js';
import { coachS } from '../core/sim.js';

export const STATIONS = [
  { id: 0, name: 'Meridian Terminus', jp: '子午線', season: 'winter', sub: 'Winter, and the great tree', hue: 0xffc070 },
  { id: 1, name: 'Yukimi Pass', jp: '雪見峠', season: 'deep', sub: 'Blue snow and aurora', hue: 0x8fd0ff },
  { id: 2, name: 'Akane Junction', jp: '茜', season: 'autumn', sub: 'Maples that never finish falling', hue: 0xff8a4a },
  { id: 3, name: 'Sakura Harbour', jp: '桜港', season: 'spring', sub: 'Blossom all year', hue: 0xff9ac8 },
  { id: 4, name: 'Natsunami Bay', jp: '夏波', season: 'summer', sub: 'Fireflies and festival nights', hue: 0x7af0c8 },
];
/** ground, foliage, petals, snow caps shown, winter dressing shown */
export const SEASONS = {
  winter: { ground: 0xdfe8f6, leaf: 0x2c6a44, fall: 0xf2f6ff, caps: true, xmas: true, k: 1, size: 1 },
  deep: { ground: 0xb8d0f0, leaf: 0x8fb8d8, fall: 0xd0e4ff, caps: true, xmas: false, k: 1.5, size: 1.1 },
  autumn: { ground: 0x5c4634, leaf: 0xd8481c, fall: 0xf08030, caps: false, xmas: false, k: .7, size: 1.8 },
  spring: { ground: 0x5a6a4c, leaf: 0xf4a8c4, fall: 0xffc4da, caps: false, xmas: false, k: .8, size: 1.7 },
  summer: { ground: 0x3c5a3c, leaf: 0x3f8a48, fall: 0xd8ff7a, caps: false, xmas: false, k: .35, size: 1.4 },
};

/* ── the map ── */
const RING = 5200, mod = (a, n) => ((a % n) + n) % n, NS = STATIONS.length;
export const KM = 20; // one unit on the chart, in kilometres
export const SITES = STATIONS.map((s, i) => { const a = i / NS * Math.PI * 2, yaw = a + Math.PI / 2; return { p: V(Math.sin(a) * RING, [0, 120, -90, 150, 50][i], Math.cos(a) * RING), yaw, axis: V(Math.sin(yaw), 0, Math.cos(yaw)) }; });
/** World position of a point given in a station's own frame. */
export const local = (k, x, y, z, out = V()) => { const S = SITES[k], c = Math.cos(S.yaw), s = Math.sin(S.yaw); return out.set(S.p.x + x * c + z * s, S.p.y + y, S.p.z - x * s + z * c); };
export const nearestSite = p => { let b = 0, bd = 1e12; SITES.forEach((S, i) => { const d = S.p.distanceToSquared(p); if (d < bd) { bd = d; b = i; } }); return [b, Math.sqrt(bd)]; };

/* ── tracks: 4 and 5 run down the line, 1 and 2 run up it, 3 is the gold train's own ── */
export const TRACKS = [{ no: 1, x: -68, dir: -1 }, { no: 2, x: -48, dir: -1 }, { no: 4, x: 48, dir: 1 }, { no: 5, x: 68, dir: 1 }];
const MIRROR = -291.8; export const STOP_Q = -60; // up trains stand mirror-wise, so every door meets the same marks
export const alongZ = (dir, q) => dir > 0 ? q : MIRROR - q;

/* ── the lines. `form` is the formation, car by car: what the hull holds is what you walk through ── */
const F = (type, name, cls) => ({ type, name, cls });
export const LINES = [
  { id: 'hayate', no: 102, name: 'Hayate', jp: '疾風', kind: 'bullet', dir: 1, body: 0xeef2f6, roof: 0x0e6a58, stripe: 0x1c56b8, metal: 0xc8d0da, route: [0, 2, 3, 4], max: 4, note: 'Superexpress',
    form: [F('cabgran', 'Car 1', 'Gran Class'), F('green', 'Car 2', 'Green Car'), F('cafe', 'Car 3', 'Café Hayate'), F('ordinary', 'Car 4', 'Reserved'), F('ordinary', 'Car 5', 'Reserved'), F('ordinary', 'Car 6', 'Reserved'), F('ordinary', 'Car 7', 'Non-reserved'), F('tail', 'Car 8', 'Non-reserved')] },
  { id: 'komachi', no: 541, name: 'Komachi Local', jp: '小町', kind: 'local', dir: 1, body: 0xb9c2ca, roof: 0x8a939c, stripe: 0x3cae5a, metal: 0xd8dee4, route: [0, 1, 2, 3, 4], max: 6, note: 'All stations',
    form: [F('cablocal', 'Car 1', 'Driver’s car'), F('local', 'Car 2', 'Commuter'), F('local', 'Car 3', 'Commuter'), F('local', 'Car 4', 'Mildly cooled'), F('local', 'Car 5', 'Commuter'), F('local', 'Car 6', 'Commuter'), F('local', 'Car 7', 'Commuter'), F('taillocal', 'Car 8', 'Conductor’s car')] },
  { id: 'crane', no: 7, name: 'Silver Crane', jp: '銀鶴', kind: 'steam', dir: -1, body: 0x59616c, roof: 0x3a4048, stripe: 0xd8dee8, metal: 0xe6ecf4, route: [0, 4, 3, 2], max: 5, note: 'Star steamer',
    form: [F('footplate', 'Engine', 'Footplate'), F('saloon', 'Car 1', 'First class saloon'), F('diner', 'Car 2', 'Dining car'), F('compartment', 'Car 3', 'Second class'), F('box', 'Car 4', 'Third class'), F('box', 'Car 5', 'Third class'), F('lookout', 'Car 6', 'Observation car')] },
  { id: 'sakura', no: 315, name: 'Sakura Limited', jp: '桜', kind: 'bullet', dir: -1, body: 0xf6e6ea, roof: 0xd8a0b0, stripe: 0xd84a78, metal: 0xe8b8a0, route: [0, 3, 1], max: 3, note: 'Limited express',
    form: [F('cabgran', 'Car 1', 'Panorama saloon'), F('green', 'Car 2', 'Green Car'), F('tatami', 'Car 3', 'Zashiki salon'), F('family', 'Car 4', 'Family boxes'), F('ordinary', 'Car 5', 'Reserved'), F('ordinary', 'Car 6', 'Reserved'), F('ordinary', 'Car 7', 'Non-reserved'), F('tail', 'Car 8', 'Non-reserved')] },
  { id: 'heron', no: 88, name: 'Night Heron', jp: '夜鷺', kind: 'steam', dir: -1, body: 0x0d1630, roof: 0x0a1020, stripe: 0x3f6ad0, metal: 0xc87848, route: [1, 4, 2], max: 4, note: 'Sleeper',
    form: [F('footplate', 'Engine', 'Footplate'), F('lounge', 'Car 1', 'Night lounge'), F('diner', 'Car 2', 'Dining car'), F('solo', 'Car 3', 'A-class private berths'), F('bunks', 'Car 4', 'B-class berths'), F('bunks', 'Car 5', 'B-class berths'), F('lookout', 'Car 6', 'Observation car')] },
];
/** Where the middle of each vehicle rides behind the leading one. */
export const carS = (line, c) => c < 7 ? coachS(c) : coachS(6) + 26;
export const nextStop = (line, at) => line.route[(line.route.indexOf(at) + 1) % line.route.length];
export const linesAt = k => { const up = LINES.filter(l => l.dir < 0 && l.route.includes(k)), dn = LINES.filter(l => l.dir > 0 && l.route.includes(k)); return [up[0], up[1], dn[0], dn[1]]; };
export const platform = (line, k) => TRACKS[linesAt(k).indexOf(line)];
/** Which services go to a given station from here, for signs and menus. */
export const calls = (line, at) => { const i = line.route.indexOf(at), n = line.route.length; return Array.from({ length: n - 1 }, (_, k) => STATIONS[line.route[(i + 1 + k) % n]].name); };

/* ── paths ── */
export class Path {
  constructor(pts, step = 12) {
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); const T = this.len = L[L.length - 1], n = this.n = Math.max(2, Math.round(T / step)); this.step = T / n; const P = this.P = new Float64Array((n + 1) * 3), D = this.D = new Float32Array((n + 1) * 3), q = V();
    for (let i = 0, k = 0; i <= n; i++) { const d = Math.min(T, i * this.step); while (k < L.length - 2 && L[k + 1] < d) k++; q.lerpVectors(pts[k], pts[k + 1], (d - L[k]) / Math.max(L[k + 1] - L[k], 1e-6)).toArray(P, i * 3); }
    for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1) * 3, b = Math.min(n, i + 1) * 3; q.set(P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]).normalize().toArray(D, i * 3); }
  }
  /** Position (and heading) at a distance; before the start and past the end the line simply runs on straight. */
  at(s, p, d) { const u = s / this.step, i = Math.max(0, Math.min(this.n - 1, Math.floor(u))), k = u - i, a = i * 3, b = a + 3, P = this.P, D = this.D; p.set(P[a] + (P[b] - P[a]) * k, P[a + 1] + (P[b + 1] - P[a + 1]) * k, P[a + 2] + (P[b + 2] - P[a + 2]) * k); if (d) { const c = Math.max(0, Math.min(1, k)); d.set(D[a] + (D[b] - D[a]) * c, D[a + 1] + (D[b + 1] - D[a + 1]) * c, D[a + 2] + (D[b + 2] - D[a + 2]) * c).normalize(); } return p; }
}
export const hermite = (a, da, b, db, n = 200, lift = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, t2 = t * t, t3 = t2 * t, p = V().addScaledVector(a, 2 * t3 - 3 * t2 + 1).addScaledVector(da, t3 - 2 * t2 + t).addScaledVector(b, -2 * t3 + 3 * t2).addScaledVector(db, t3 - t2); p.y += lift * Math.sin(t * Math.PI) ** 2; return p; });
export function railPath(from, to, xa, xb, dir, q0) {
  const A = local(from, xa, 0, alongZ(dir, q0)), A1 = local(from, xa, 0, alongZ(dir, 430)), B1 = local(to, xb, 0, alongZ(dir, -1060)), B = local(to, xb, 0, alongZ(dir, q0)), hop = mod((to - from) * dir, NS), m = A1.distanceTo(B1) * (hop > 1 ? .85 : 1.04);
  return new Path([A, ...hermite(A1, SITES[from].axis.clone().multiplyScalar(dir * m), B1, SITES[to].axis.clone().multiplyScalar(dir * m), 220, (hop - 1) * 90), B]);
}

/* ── how each kind of train is driven: pull away, brake, top speed, time at the platform ── */
export const KIND = { bullet: { a: 4, b: 3.7, vm: 170, dwell: 46, warp: true }, local: { a: 2.6, b: 3, vm: 120, dwell: 36 }, steam: { a: 2, b: 2.6, vm: 104, dwell: 52 } };
const W1 = 980, W2 = 1120, TAIL = 205, HID = 5, CLEAR = 44; // warp gates stand well clear of the station; CLEAR is the time to empty and refill a platform
class Leg {
  constructor(line, from, to) {
    const K = KIND[line.kind]; this.from = from; this.to = to; this.path = railPath(from, to, platform(line, from).x, platform(line, to).x, line.dir, STOP_Q); const D = this.len = this.path.len; this.K = K; this.warp = !!K.warp;
    if (this.warp) { this.s1 = W1; this.s2 = D - W2; this.tA = Math.sqrt(2 * (W1 + TAIL) / K.a); this.tB = Math.sqrt(2 * W2 / K.b); this.T = this.tA + HID + this.tB; }
    else { let v = K.vm; if (v * v / 2 / K.a + v * v / 2 / K.b > D) v = Math.sqrt(2 * D * K.a * K.b / (K.a + K.b)); this.v = v; this.ta = v / K.a; this.tb = v / K.b; this.sa = v * v / 2 / K.a; this.T = this.ta + this.tb + (D - this.sa - v * v / 2 / K.b) / v; }
  }
  move(t, o) { const K = this.K, r = this.T - t; o.hid = 0; o.part = 0;
    if (this.warp) { if (t < this.tA) { o.s = K.a * t * t / 2; o.v = K.a * t; o.part = 1; } else if (r > this.tB) { o.hid = 1; o.v = K.a * this.tA; o.s = W1 + TAIL + (t - this.tA) * 40; } else { o.s = this.len - K.b * r * r / 2; o.v = K.b * r; o.part = 2; } }
    else if (t < this.ta) { o.s = K.a * t * t / 2; o.v = K.a * t; } else if (r < this.tb) { o.s = this.len - K.b * r * r / 2; o.v = K.b * r; } else { o.s = this.sa + this.v * (t - this.ta); o.v = this.v; } return o; }
}
/** One line in service: its legs, its round trip, and how many trains that round trip will safely carry. */
export class Run {
  constructor(line, seed = 0) {
    this.line = line; const r = line.route, n = r.length; this.K = KIND[line.kind]; this.legs = r.map((a, i) => new Leg(line, a, r[(i + 1) % n])); this.arr = []; let t = 0; for (const g of this.legs) { this.arr.push(t); t += this.K.dwell + g.T; }
    this.T = t; this.minHeadway = this.K.dwell + CLEAR; this.capacity = Math.floor(t / this.minHeadway); this.N = Math.max(1, Math.min(line.max, this.capacity)); this.H = t / this.N; this.clock = seed;
  }
  /** Where train j is this instant. */
  state(j, o = {}) {
    const tau = mod(this.clock - j * this.H, this.T); let i = this.legs.length - 1; while (i > 0 && this.arr[i] > tau) i--; const g = this.legs[i], u = tau - this.arr[i], dw = this.K.dwell; o.leg = g; o.i = i; o.from = g.from; o.to = g.to; o.path = g.path;
    if (u < dw) { o.stop = true; o.s = o.v = o.hid = o.part = 0; o.u = u; o.left = dw - u; o.acc = 0; o.doors = Math.max(0, Math.min(1, (u - .7) / 1.8, (dw - u - 1.4) / 1.8)); }
    else { o.stop = false; o.u = u - dw; o.left = g.T - o.u; o.doors = 0; const v0 = o.v || 0; g.move(o.u, o); o.acc = Math.sign(o.v - v0); } return o;
  }
}
export class Net {
  constructor() { this.runs = LINES.map((l, i) => new Run(l, [22, 6, 71, 58, 40][i])); }
  run(line) { return this.runs.find(r => r.line === line); }
  update(dt) { for (const r of this.runs) r.clock += dt; }
  get trains() { return this.runs.reduce((n, r) => n + r.N, 0); }
}

/* ── one platform face, as passengers see it: a window on to the network ── */
const IN = 17, OUT = 14;
export const PHASE = { away: 0, arriving: 1, open: 2, departing: 3 };
export class Service {
  constructor(run, k) { this.run = run; this.line = run.line; this.station = k; this.i = run.line.route.indexOf(k); this.track = platform(run.line, k); this.dest = nextStop(run.line, k); this.said = {}; this.doors = 0; this.t2 = 0; this.sync(); this.said = this.phase === PHASE.open ? { soon: 1, arrived: 1 } : {}; }
  sync() { const R = this.run, x = R.clock - R.arr[this.i], H = R.H, u = this.u = mod(x, H), dw = R.K.dwell; this.period = H; const tr = Math.floor(x / H); if (tr !== this.trip) { this.trip = tr; this.said = { soon: this.said.soon }; } this.phase = u < dw ? PHASE.open : u < dw + OUT ? PHASE.departing : u > H - IN ? PHASE.arriving : PHASE.away; this.doors = u < dw ? Math.max(0, Math.min(1, (u - .7) / 1.8, (dw - u - 1.4) / 1.8)) : 0; this.t2 = u < dw ? u : 0; }
  /** Number of the train standing here (or the last one to have called). */
  get no() { return mod(this.trip, this.run.N); }
  /** Seconds until the doors close, or until the next one arrives. */
  get due() { return this.phase === PHASE.open ? this.run.K.dwell - this.u : this.phase === PHASE.departing ? 0 : this.run.H - this.u; }
  update(dt, on) {
    const was = this.phase; this.sync(); const once = (k, c) => { if (c && !this.said[k]) { this.said[k] = 1; on(k, this); } };
    once('soon', this.phase === PHASE.away && this.due < 26); if (this.phase === PHASE.open) { once('arrived', true); once('closing', this.due < 8); } if (this.phase === PHASE.departing && was === PHASE.open) { this.said.soon = 0; on('away', this); } return was !== this.phase;
  }
  get status() { const d = Math.max(0, Math.round(this.due)); return this.phase === PHASE.open ? (d < 9 ? 'Doors closing' : `Boarding · ${d} s`) : this.phase === PHASE.departing ? 'Departed' : this.phase === PHASE.arriving ? 'Arriving' : `In ${d} s`; }
  get statusJp() { return this.phase === PHASE.open ? '乗車中' : this.phase === PHASE.departing ? '発車' : this.phase === PHASE.arriving ? 'まもなく' : '定刻'; }
  get time() { const d = this.phase === PHASE.open ? this.due : this.phase === PHASE.departing ? this.run.H - this.u + this.run.K.dwell : this.due + this.run.K.dwell; return new Date(Date.now() + d * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); }
}

/** Spoken announcements: a chime, then Japanese, then English, through the browser's own voices when it has them. */
export class Announcer {
  constructor(ctx) { this.ctx = ctx; this.queue = []; this.busy = 0; this.on = true; }
  say(en, jp, { chime = 'pa', show = true } = {}) { if (this.queue.length > 2) this.queue.shift(); this.queue.push({ en, jp, chime, show }); }
  update(dt) {
    this.busy -= dt; if (this.busy > 0 || !this.queue.length) return; const q = this.queue.shift(); this.busy = 9;
    this.ctx.audio.sfx(q.chime); if (q.show) this.ctx.ui.announce?.(q.en, q.jp);
    const S = window.speechSynthesis; if (!S || !this.on || this.ctx.audio.muted || !window.SpeechSynthesisUtterance) return;
    const V = S.getVoices(), ja = V.find(v => v.lang.startsWith('ja')), en = V.find(v => /en-(GB|US)/.test(v.lang)), vol = Math.min(1, this.ctx.audio.vol.master * this.ctx.audio.vol.sfx * .9);
    const speak = (text, v, lang) => { const u = new SpeechSynthesisUtterance(text); if (v) u.voice = v; u.lang = lang; u.volume = vol; u.rate = .95; u.pitch = 1.15; S.speak(u); };
    setTimeout(() => { try { if (ja && q.jp) speak(q.jp, ja, 'ja-JP'); speak(q.en, en, 'en-GB'); } catch { } }, 1300);
  }
  service(kind, s) {
    const l = s.line, d = STATIONS[s.dest], n = s.track.no;
    if (kind === 'soon') this.say(`The ${l.name} ${l.no}, bound for ${d.name}, will shortly arrive at track ${n}. Please stand behind the yellow line.`, `まもなく、${n}番線に、${d.jp}行き、${l.jp}${l.no}号が参ります。黄色い線の内側までお下がりください。`);
    if (kind === 'arrived') this.say(`${STATIONS[s.station].name}. ${STATIONS[s.station].name}. This is the ${l.name} ${l.no} for ${d.name}.`, `${STATIONS[s.station].jp}、${STATIONS[s.station].jp}です。ご乗車ありがとうございました。`, { chime: 'chime' });
    if (kind === 'closing') this.say(`The doors on track ${n} are closing. Please take care.`, `${n}番線、ドアが閉まります。ご注意ください。`, { chime: 'melody' });
  }
}
