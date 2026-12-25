import * as THREE from 'three';
import { V, clamp, damp, lerp } from './util.js';

// Exterior train metrics (metres). Forward = +Z. Arc length s runs backwards from the locomotive centre.
export const K = 2;                    // the interior is K× larger than the hull that contains it
export const FLOOR = 1.25;             // hull floor height
export const LOCO_HALF = 15, COACH_L = 22, PITCH = 23.4, COACHES = 20;
export const coachS = i => i === 0 ? 0 : LOCO_HALF + 1.4 + COACH_L / 2 + (i - 1) * PITCH;
export const TRAIN_END = coachS(COACHES) + COACH_L / 2;

const DS = 2, N = 300, TEX = 256, S0 = -24, S1 = 540;
export const PATH = { S0, S1, TEX };
const wrapA = e => ((e + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;

/** The gold train's dynamics and path history. She is driven with one handle, like a real Japanese cab:
    notches P1–P5 pull, N coasts, B1–B7 brake, EB is the emergency brake. On the rails an ATC curve watches the stop ahead. */
export class TrainSim {
  constructor() {
    this.pos = V(); this.yaw = 0; this.pitch = 0; this.roll = 0; this.yawRate = 0; this.pitchRate = 0;
    this.quat = new THREE.Quaternion(); this.speed = 0; this.notch = 0; this.throttle = 0; this.brake = false; this.auto = true; this.boost = 0; this.boostHold = false; this.boostOn = false; this.over = 0; this.warp = 0; this.calm = 0; this.script = null; this.atc = false; this.limit = 95;
    this.steer = { x: 0, y: 0 }; this.time = 0; this.travel = 0; this.flow = 0; this.accel = 0;
    this.hist = []; const q = new THREE.Quaternion();
    for (let i = 0; i < N; i++) this.hist.push({ p: V(0, 0, -i * DS), q: q.clone() });
    this.data = new Float32Array(TEX * 2 * 4);
    this.tex = new THREE.DataTexture(this.data, TEX, 2, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true;
    this._e = new THREE.Euler(0, 0, 0, 'YXZ'); this._f = { p: V(), q: new THREE.Quaternion() }; this._a = { p: V(), q: new THREE.Quaternion() }; this._b = { p: V(), q: new THREE.Quaternion() }; this._p = V(); this._d = V();
  }
  get maxSpeed() { return 95; }
  /** Put the whole train somewhere else, standing straight behind her engine. */
  teleport(p, yaw) { this.pos.copy(p); this.yaw = yaw; this.pitch = this.roll = this.yawRate = this.pitchRate = 0; this._e.set(0, yaw, 0); this.quat.setFromEuler(this._e); const d = V(Math.sin(yaw), 0, Math.cos(yaw)); this.hist.forEach((h, i) => { h.p.copy(p).addScaledVector(d, -i * DS); h.q.copy(this.quat); }); this.record(); }
  /** What the handle asks for, in m/s². */
  pull() { const vm = this.maxSpeed * (1 + this.boost * 1.9 + this.over * .5), n = this.notch, v = this.speed; return (n > 0 ? n / 5 * (6.4 + this.boost * 16) * Math.max(-1, 1 - (v / vm) ** 1.6) : n < 0 ? (n <= -8 ? -14 : n / 7 * 9.5) : 0) - .012 * v - (v > .05 && n <= 0 ? .12 : 0); }
  update(dt) {
    this.time += dt; const bt = this.boostHold || this.boostOn ? 1 : 0; this.boost = damp(this.boost, bt, bt ? 1.5 : .9, dt); this.brake = this.notch < 0; if (this.script) return this.follow(dt);
    this.calm = damp(this.calm, 0, .5, dt); this.atc = false; this.limit = this.maxSpeed;
    this.yawRate = damp(this.yawRate, this.steer.x * .24, 1.8, dt); this.pitchRate = damp(this.pitchRate, this.steer.y * .16, 1.8, dt); if (!this.steer.y) this.pitch = damp(this.pitch, 0, .25, dt);
    this.yaw += this.yawRate * dt; this.pitch = clamp(this.pitch + this.pitchRate * dt, -.9, .9); this.roll = damp(this.roll, -this.yawRate * 2.6, 1.2, dt);
    const prev = this.speed; this.speed = Math.max(0, prev + this.pull() * dt); if (this.warp) this.speed = damp(this.speed, 320, 1, dt); this.throttle = this.notch > 0 ? this.notch / 5 : 0; this.accel = (this.speed - prev) / Math.max(dt, 1e-3);
    this._e.set(-this.pitch, this.yaw, this.roll); this.quat.setFromEuler(this._e);
    const step = this.speed * dt; this.travel += step; this.flow += (9 * (1 - this.calm * .7) + this.speed * .55) * dt; if (step > 1e-6) this.pos.addScaledVector(this._d.set(0, 0, 1).applyQuaternion(this.quat), step); this.record();
  }
  record() {
    let guard = 0; while (this.pos.distanceTo(this.hist[0].p) >= DS && guard++ < 160) {
      const h = this.hist.pop(), k = DS / this.pos.distanceTo(this.hist[0].p); h.p.lerpVectors(this.hist[0].p, this.pos, k); h.q.copy(this.hist[0].q).slerp(this.quat, k); this.hist.unshift(h);
    }
    const f = this._f; for (let i = 0; i < TEX; i++) { this.frame(lerp(S0, S1, i / (TEX - 1)), f); f.p.toArray(this.data, i * 4); f.q.toArray(this.data, (TEX + i) * 4); }
    this.tex.needsUpdate = true;
  }
  /** On the rails: { path, s, stop }. The autopilot keeps to the braking curve by itself; by hand, ATC only steps in when you are too fast for the platform. */
  follow(dt) {
    const c = this.script, rem = this.rem = c.stop - c.s, prev = this.speed, vb = Math.sqrt(2 * 4.6 * Math.max(rem, 0)); this.limit = Math.min(this.maxSpeed * (1 + this.boost * 1.9), rem < 700 ? 70 : 999, Math.max(vb, 1.5)); this.atc = false;
    if (c.creep) { c.s = damp(c.s, c.stop, 2.4, dt); this.speed = 0; this._rec = false; } else if (c.hold) this.speed = 0;
    else if (this.auto) { const v = Math.min(this.maxSpeed * (1 + this.boost * 1.9 + this.over * .5) + this.warp * 220, this.warp ? 999 : vb, this.warp ? 999 : rem * .5 + .08); this.speed += clamp(v - this.speed, -13 * dt, (5.6 + this.boost * 14 + this.warp * 60) * dt); this.notch = v > this.speed + 1 ? 5 : v < this.speed - .6 || rem < 420 ? -Math.min(7, Math.max(1, Math.round((this.speed * this.speed / 2 / Math.max(rem, 1)) / 9.5 * 7))) : 1; if (rem < .03) this.speed = this.notch = 0; }
    else { let a = this.pull(); if (this.speed > vb * 1.05 + 2.2 && !this.warp) { this.atc = true; a = Math.min(a, -10); } if (rem < .2) a = -14; this.speed = Math.max(0, this.speed + a * dt); if (this.warp) this.speed = damp(this.speed, 320, 1, dt); }
    c.s = Math.min(c.stop + 1.8, c.s + this.speed * dt); if (c.s >= c.stop + 1.8) this.speed = 0;
    const p = c.path.at(c.s, this._p, this._d), d = this._d, yaw = Math.atan2(d.x, d.z), pit = Math.asin(clamp(d.y, -1, 1)), y0 = this.yaw; this.yaw += wrapA(yaw - this.yaw) * (1 - Math.exp(-6 * dt)); this.pitch = damp(this.pitch, pit, 6, dt); this.yawRate = damp(this.yawRate, wrapA(this.yaw - y0) / Math.max(dt, 1e-3), 3, dt); this.roll = damp(this.roll, -this.yawRate * 1.8, 1.2, dt); this.pitchRate = 0;
    this.calm = damp(this.calm, clamp(1 - Math.min(Math.abs(rem), c.s - (c.from ?? -9e9)) / 320), 1.2, dt); this.throttle = this.notch > 0 ? this.notch / 5 : 0; this.accel = (this.speed - prev) / Math.max(dt, 1e-3); this._e.set(-this.pitch, this.yaw, this.roll); this.quat.setFromEuler(this._e);
    if (this.speed > 0 || !this._rec) { this._rec = this.speed === 0; this.pos.copy(p); this.travel += this.speed * dt; this.record(); } this.flow += (9 * (1 - this.calm * .7) + this.speed * .55) * dt;
    if (this.speed === 0 && Math.abs(rem) < 2.3 && !c.fired && !c.hold) { c.fired = true; c.done?.(rem); }
  }
  /** Position (relative to the locomotive) and orientation at arc length s behind it. */
  frame(s, out) {
    const d0 = this.pos.distanceTo(this.hist[0].p);
    if (s <= 0) { out.p.set(0, 0, -s).applyQuaternion(this.quat); out.q.copy(this.quat); }
    else if (s < d0) { out.p.copy(this.hist[0].p).sub(this.pos).multiplyScalar(s / Math.max(d0, 1e-4)); out.q.copy(this.quat).slerp(this.hist[0].q, s / Math.max(d0, 1e-4)); }
    else { const u = (s - d0) / DS, i = Math.min(N - 2, Math.floor(u)), k = u - i, a = this.hist[i], b = this.hist[i + 1]; out.p.lerpVectors(a.p, b.p, k).sub(this.pos); out.q.copy(a.q).slerp(b.q, clamp(k)); }
    // gentle living undulation, like a ribbon on water
    const A = .16 * clamp((s + 10) / 60) * (1 - this.calm); out.p.y += Math.sin(this.time * .7 - s * .045) * A; out.p.x += Math.sin(this.time * .45 - s * .03 + 1.7) * A * .7;
    return out;
  }
  /** Rigid coach transform spanning [s-h, s+h]. */
  coach(s, h, obj) {
    const a = this.frame(s - h, this._a), b = this.frame(s + h, this._b), z = V().subVectors(a.p, b.p).normalize(), y = V(0, 1, 0).applyQuaternion(a.q).add(V(0, 1, 0).applyQuaternion(b.q)).normalize(), x = V().crossVectors(y, z).normalize(); y.crossVectors(z, x);
    obj.matrix.makeBasis(x, y, z).setPosition(V().addVectors(a.p, b.p).multiplyScalar(.5)); obj.matrixAutoUpdate = false; obj.matrixWorldNeedsUpdate = true;
  }
}
export const PATH_GLSL = /* glsl */`
uniform highp sampler2D uPath;
vec3 qrot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void pathFrame(float s,out vec3 p,out vec4 q){float u=clamp((s-(${S0.toFixed(1)}))/${(S1 - S0).toFixed(1)},0.,.99999)*${(TEX - 1).toFixed(1)};int i=int(u);float f=u-float(i);
 p=mix(texelFetch(uPath,ivec2(i,0),0).xyz,texelFetch(uPath,ivec2(i+1,0),0).xyz,f);vec4 a=texelFetch(uPath,ivec2(i,1),0),b=texelFetch(uPath,ivec2(i+1,1),0);q=normalize(mix(a,dot(a,b)<0.?-b:b,f));}
vec3 onPath(float s,vec3 o){vec3 p;vec4 q;pathFrame(s,p,q);return p+qrot(q,o);}
`;
