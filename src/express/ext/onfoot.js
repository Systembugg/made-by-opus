import { V, clamp, damp } from '../core/util.js';
import { talk } from '../city/life.js';
import { LANES, GATES, UNDER, ISLAND } from '../city/layout.js';
import { goldDoor } from '../city/exterior.js';
import { doorsOf } from '../city/models.js';
import { COACHES, TRAIN_END, coachS } from '../core/sim.js';
import { PHASE, STOP_Q, alongZ } from '../city/net.js';

/* ── On foot in the station city, through your own eyes ── station-local coordinates.
   The same eye height, field of view and mouse as aboard, so stepping through a door changes nothing but the room.
   Walking slides along walls, escalators carry you, and platform edges only open where a train's door is open. */
const STAIR_Z = -178.4, END = -Math.ceil(TRAIN_END) - 12, CELL = 8, RAD = .32;
/** Where the doors of a standing train are, along the platform. */
export const doorZ = (line, c, dz) => alongZ(line.dir, STOP_Q - coachS(c) + dz);
export class OnFoot {
  constructor(ctx) {
    this.ctx = ctx; this.city = ctx.station.city; this.p = V(0, 1, -33.6); this.v = V(); this.vy = 0; this.yaw = 0; this.pitch = 0; this.fov = 64; this.bob = 0; this.eyeY = 1.64; this.stepA = 0; this.grid = new Map(); this.grace = 0; this.goldHere = true;
    const B = (x0, x1, z0, z1, y0 = -20, y1 = 6) => this.col({ x0, x1, z0, z1, y0, y1 }), sym = (a, b, z0, z1, y0, y1) => { B(a, b, z0, z1, y0, y1); B(-b, -a, z0, z1, y0, y1); };
    // the gold platform's edges, open at every coach door
    let p = END; const holes = Array.from({ length: COACHES }, (_, i) => goldDoor(COACHES - i)); for (const z of holes) { sym(2.2, 3.85, p, z - .62, .5, 5); sym(1.0, 2.2, p, z - .62, .5, 5); p = z + .62; } sym(1, 3.85, p, 18, .5, 5); this.gold = holes;
    sym(17.4, 17.95, -520, -179.9, .4, 5); sym(17.4, 17.95, -176.9, -21, .4, 5); sym(9, 17.9, -21, -20.4, .4, 5); sym(3.6, 17.9, -502.5, -501.8, .4, 5);
    for (let i = 0; i < 41; i++) { const z = -495.8 + i * 11.6; sym(8.62, 9.18, z - .3, z + .3, .5, 5); sym(7.95, 9.85, z - 1.15, z + 1.15, .5, 1.75); if (z > -500 && !(Math.abs(z + 5.8 + 74) < 1)) sym(12.65, 13.75, z + 5.3, z + 6.3, .5, 2); }
    for (let i = 0; i <= 41; i++) { const z = -501.6 + i * 11.6; sym(16.95, 18.3, z - .65, z + .65, .4, 5); }
    sym(17.4, 26, STAIR_Z - 1.5, STAIR_Z - 1.3, -3, 5); sym(17.4, 26, STAIR_Z + 1.3, STAIR_Z + 1.5, -3, 5);
    sym(21.25, 21.75, -288, -180.1, -3, 5); sym(21.25, 21.75, -176.7, -68, -3, 5); { let q = -288; for (const g of [...GATES].sort((a, b) => a - b)) { sym(38.55, 39.15, q, g - 3.8, -3, 5); q = g + 3.8; } sym(38.55, 39.15, q, -68, -3, 5); }
    sym(21.5, 38.8, -288.25, -287.75, -3, 5); sym(21.5, 38.8, -68.25, -67.75, -3, 5); for (let k = 0; k <= 9; k++) { const z = -288 + k * 23.2; sym(22.9, 23.5, z - .3, z + .3, -3, 5); } for (let k = 0; k <= 8; k++) { const z = -81 - k * 23.2; sym(28.9, 30.1, z - 1.85, z + 1.85, -3, -.5); } sym(23.2, 25.8, -183.1, -181.9, -3, 0); sym(23.2, 25.8, -175.1, -173.9, -3, 0);
    // the escalator well in the concourse floor
    sym(23.9, 24.1, -160.5, -145.8, -4, -.9); sym(28.7, 28.9, -160.5, -145.8, -4, -.9); sym(24, 28.8, -160.6, -160.4, -4, -.9); sym(26.05, 26.75, -146.3, -145.8, -4, -.9);
    for (const c of this.city.colliders) this.col(c);
  }
  col(c) { for (let i = Math.floor((c.x0 - .5) / CELL); i <= Math.floor((c.x1 + .5) / CELL); i++) for (let j = Math.floor((c.z0 - .5) / CELL); j <= Math.floor((c.z1 + .5) / CELL); j++) { const k = i * 4096 + j; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c); } }
  near(x, z) { return this.grid.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL)) || NONE; }
  lane(x, z, y) { for (const l of LANES) { const dx = x - l.x, dz = z - l.z, a = dx * l.dx + dz * l.dz, b = Math.abs(dx * l.dz - dz * l.dx); if (a > -.1 && a < l.run + .1 && b < l.w) { const h = l.y0 + (l.y1 - l.y0) * clamp(a / l.run); if (Math.abs(h - y) < 1.1) return [l, h]; } } return null; }
  floorAt(x, z, y) {
    const ax = Math.abs(x), top = y + .55; let b = -99; const f = h => { if (h <= top && h > b) b = h; }; const L = this.lane(x, z, y); if (L) f(L[1]);
    if (ax >= 3.7 && (ax <= 17.6 && z >= -502 && z <= -20.5 || ax <= 9 && z > -21 && z < -10.6) || this.goldHere && ax < 3.9 && this.gold.some(g => Math.abs(g - z) < .7)) f(1);
    if (ax > 49 && ax < 67 && z > ISLAND.z0 && z < ISLAND.z1) f(1);
    if (ax >= 17.3 && ax <= 25.9 && Math.abs(z - STAIR_Z) <= 1.5) { const u = clamp((ax - 17.5) / 8.2); f(1 - 3.2 * u * u * (3 - 2 * u)); }
    if (ax >= 16.6 && ax <= 39.2 && z >= -288 && z <= -68 && !(ax > 24 && ax < 28.8 && z > -160.5 && z < -146)) f(-2.2);
    for (const q of this.city.floors) if (x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1) f(typeof q.y === 'function' ? q.y(x, z) : q.y);
    return b;
  }
  /** at: { p, yaw?, pitch? }. Leave yaw out and you keep looking where you were looking. */
  start(at) { this.p.set(...at.p); if (at.yaw !== undefined) { this.yaw = at.yaw; this.pitch = 0; } if (at.pitch !== undefined) this.pitch = at.pitch; if (at.v) this.v.copy(at.v); else this.v.set(0, 0, 0); this.vy = 0; this.grace = at.grace ?? .6; if (!this.told) { this.told = 1; this.ctx.ui.hint('Walk into any door or open train to enter. E to talk, P for places, T for trains'); } }
  stop() { this.ctx.ui.prompt(null); }
  look(dx, dy) { const s = .0022 * (this.ctx.settings?.sens ?? 1) * (this.fov / 62); this.yaw -= dx * s; this.pitch = clamp(this.pitch - dy * s, -1.45, 1.45); }
  /** What you could talk to or use from here: people first, then things. */
  target() { const { x, y, z } = this.p, fx = Math.sin(this.yaw), fz = Math.cos(this.yaw), who = this.city.nearest(x + fx * .7, y, z + fz * .7, 1.9); if (who) return { who, label: 'Talk', sub: `${who.name}, ${who.life.doing}` }; let b = null, bd = 9; for (const q of this.city.spots || NONE) { if (Math.abs(q.y - y) > 2) continue; const dx = q.x - x, dz = q.z - z, d = Math.hypot(dx, dz); if (d < (q.r || 2) && d < bd && (dx * fx + dz * fz) / (d || 1) > .45) { bd = d; b = q; } } return b; }
  interact() { const t = this.target(); if (!t) { this.ctx.ui.toast('Doors open by themselves. Walk up to someone and press E to talk'); return; } if (t.who) { t.who.crowd.face(t.who, this.p.x, this.p.z); talk(this.ctx, t.who); } else t.fn(this.ctx); }
  update(dt, camera) {
    const k = this.ctx.player.k, joy = this.ctx.player.joy, ui = this.ctx.ui, frozen = ui.open || this.ctx.capture; dt = Math.min(dt, .05); this.grace = Math.max(0, this.grace - dt);
    let f = frozen ? 0 : (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) - joy.y, r = frozen ? 0 : (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + joy.x; const m = Math.hypot(f, r); if (m > 1) { f /= m; r /= m; }
    const sp = k.ShiftLeft || k.ShiftRight ? 7.4 : 3.5, sy = Math.sin(this.yaw), cy = Math.cos(this.yaw), tx = (sy * f - cy * r) * sp, tz = (cy * f + sy * r) * sp, a = m > .05 ? 12 : 15; this.v.x = damp(this.v.x, tx, a, dt); this.v.z = damp(this.v.z, tz, a, dt); if (m < .05 && Math.hypot(this.v.x, this.v.z) < .05) this.v.x = this.v.z = 0;
    const L = this.lane(this.p.x, this.p.z, this.p.y); let bx = 0, bz = 0; if (L) { const c = (L[0].up ? 1 : -1) * 1.05; bx = L[0].dx * c; bz = L[0].dz * c; }
    const n = Math.max(1, Math.ceil(Math.hypot(this.v.x + bx, this.v.z + bz) * dt / .16)); for (let s = 0; s < n; s++) this.move((this.v.x + bx) * dt / n, (this.v.z + bz) * dt / n);
    const fy = this.floorAt(this.p.x, this.p.z, this.p.y); if (fy > -90) { if (this.p.y - fy > .5) { this.vy -= 18 * dt; this.p.y = Math.max(fy, this.p.y + this.vy * dt); } else { this.vy = 0; this.p.y = damp(this.p.y, fy, 18, dt); } }
    const spd = Math.hypot(this.v.x, this.v.z); this.stepA += spd * dt; if (this.stepA > (sp > 5 ? 1.9 : 1.3)) { this.stepA = 0; this.ctx.audio.step?.(L ? 'metal' : Math.abs(this.p.x) > 103 && this.p.x > 0 && this.city.season?.caps ? 'snow' : 'stone'); }
    // eyes
    this.bob += spd * dt * 1.55; const b = Math.min(1, spd / 3), by = Math.abs(Math.sin(this.bob * 1.45)) * .035 * b, bb = Math.sin(this.bob * 1.45) * .018 * b, cp = Math.cos(this.pitch); this.eyeY = damp(this.eyeY, this.p.y + 1.64, 16, dt); if (Math.abs(this.eyeY - this.p.y - 1.64) > 1) this.eyeY = this.p.y + 1.64;
    const e = _e.set(this.p.x + cy * bb, this.eyeY + by, this.p.z - sy * bb); this.ctx.station.group.localToWorld(camera.position.copy(e)); this.ctx.station.group.localToWorld(_q.set(e.x + sy * cp * 6, e.y + Math.sin(this.pitch) * 6, e.z + cy * cp * 6)); camera.up.set(0, 1, 0); camera.lookAt(_q);
    this.fov = damp(this.fov, this.ctx.player.zoom ? 26 : spd > 5 ? 68 : 64, 9, dt); if (Math.abs(camera.fov - this.fov) > .02) { camera.fov = this.fov; camera.updateProjectionMatrix(); }
    ui.prompt(frozen ? null : this.target()); if (!this.grace && !frozen) this.doors();
  }
  /** The open train door at this spot of a platform edge, if there is one. */
  open(x, z) { const s = Math.sign(x), t = Math.abs(x) < 58 ? 48 : 68; for (const q of this.ctx.services || NONE) if (q.track.x === s * t) { if (q.phase !== PHASE.open || q.doors < .7) return null; for (let c = 1; c <= 6; c++) for (const d of doorsOf(q.line)) if (Math.abs(doorZ(q.line, c, d) - z) < .52) return q; } return null; }
  move(dx, dz) {
    let x = this.p.x + dx, z = this.p.z + dz; const y = this.p.y;
    for (let it = 0; it < 3; it++) { let hit = false; for (const c of this.near(x, z)) { if (y + 1.6 < c.y0 || y + .4 > c.y1) continue; const qx = clamp(x, c.x0, c.x1), qz = clamp(z, c.z0, c.z1), ex = x - qx, ez = z - qz, d = Math.hypot(ex, ez); if (d >= RAD) continue; hit = true; if (d > 1e-4) { x = qx + ex / d * RAD; z = qz + ez / d * RAD; } else { const l = x - c.x0, r = c.x1 - x, n = z - c.z0, s = c.z1 - z, m = Math.min(l, r, n, s); if (m === l) x = c.x0 - RAD; else if (m === r) x = c.x1 + RAD; else if (m === n) z = c.z0 - RAD; else z = c.z1 + RAD; } } if (!hit) break; }
    const ax = Math.abs(x); if (y > .5 && y < 3) { if (ax > 45 && ax < 71 && z > ISLAND.z0 - 1 && z < ISLAND.z1 + 1) { const lo = ISLAND.x0 + .28, hi = ISLAND.x1 - .28; if ((ax < lo || ax > hi) && !this.open(x, z)) x = Math.sign(x) * clamp(ax, lo, hi); } else if (!this.goldHere && ax < 4.15) x = Math.sign(x || 1) * 4.15; }
    if (this.floorAt(x, z, y) > -90) { this.p.x = x; this.p.z = z; } else if (this.floorAt(x, this.p.z, y) > -90) this.p.x = x; else if (this.floorAt(this.p.x, z, y) > -90) this.p.z = z;
  }
  /** Everything you can walk into: buildings, the gold train, and any other train with its doors open. */
  doors() {
    const g = this.ctx.game, { x, y, z } = this.p; const b = this.city.door(x, y, z); if (b) { this.grace = 1; g.enterVenue(b.i); return; }
    if (this.goldHere && Math.abs(x) < 3.25 && y > .5 && y < 3) { const i = this.gold.findIndex(q => Math.abs(q - z) < .8); if (i >= 0) { this.grace = 1; g.boardGold(COACHES - i, Math.sign(x)); return; } }
    if (y > .5 && y < 3 && Math.abs(x) > 45 && Math.abs(x) < 71) { const s = this.open(x, z); if (s && Math.abs(x - s.track.x) < 2.42) { this.grace = .4; g.boardService(s, x, z); } }
  }
}
const NONE = [], _e = V(), _q = V();
export { UNDER };
