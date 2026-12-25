/* The sound of the season, all synthesised live: carols on music box, choir and sleigh bells; the murmur of a
   crowd; winter wind; fireside crackle; and the deep rumble of the train under your feet.
   Carol melodies are traditional and in the public domain. */
const N = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };
const midi = s => { const m = /^([A-G][#b]?)(\d)$/.exec(s); return 12 * (+m[2] + 1) + N[m[1]]; };
const hz = n => 440 * 2 ** ((n - 69) / 12);
const tune = s => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [n === '-' ? null : midi(n), +(d || 1)]; });

export const CAROLS = {
  jingle: { name: 'Jingle Bells', bpm: 200, bar: 4, chords: ['C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'D3', 'G3', 'C3', 'C3', 'C3', 'C3', 'F3', 'C3', 'G3', 'C3'], sleigh: true,
    mel: tune('E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5 F5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4 -:4') },
  wish: { name: 'We Wish You a Merry Christmas', bpm: 150, bar: 3, chords: ['G3', 'C3', 'A3', 'D3', 'B2', 'E3', 'C3', 'G3', 'G3', 'G3'], sleigh: true,
    mel: tune('D5 G5 G5:.5 A5:.5 G5:.5 F#5:.5 E5 E5 E5 A5 A5:.5 B5:.5 A5:.5 G5:.5 F#5 D5 D5 B5 B5:.5 C6:.5 B5:.5 A5:.5 G5 E5 D5:.5 D5:.5 E5 A5 F#5 G5:3 -:3') },
  silent: { name: 'Silent Night', bpm: 92, bar: 3, chords: ['C3', 'C3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3', 'F3', 'F3', 'C3', 'C3', 'F3', 'F3', 'C3', 'C3', 'G3', 'G3', 'C3', 'C3', 'C3', 'G3', 'C3', 'C3'], sleigh: false,
    mel: tune('G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:5 -:3') },
};
const ORDER = ['jingle', 'silent', 'wish'];

export class Season {
  constructor(audio) { this.a = audio; this.key = null; this.i = 0; this.beat = 0; this.next = 0; this.turn = 0; this.asked = 0; this.voiceT = 0; this.sleighT = 6; }
  attach() {
    const c = this.a.c, a = this.a;
    const G = (v, to) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    this.bus = G(0, a.musBus); this.send = G(.45, a.rev); this.bus.connect(this.send);
    const loop = (f, type, q, to) => { const s = c.createBufferSource(); s.buffer = a.noise; s.loop = true; const b = c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; const g = G(0, to); s.connect(b); b.connect(g); s.start(0, Math.random() * 2); return { b, g }; };
    this.murmur = [loop(330, 'bandpass', 1.4, a.sfxBus), loop(760, 'bandpass', 2.2, a.sfxBus)];
    this.wind = loop(420, 'bandpass', .6, a.sfxBus);
    this.rumble = loop(70, 'lowpass', .8, a.master);
  }
  /** Ask for a carol by name (the organ, the choir, the hall). */
  play(key, asked = false) { if (!CAROLS[key]) return; this.key = key; this.i = 0; this.beat = 0; this.next = 0; if (asked) this.asked = 90; }
  note(n, at, dur, vol) { // music box: a struck fundamental with bright, quick partials
    const c = this.a.c, f = hz(n);
    for (const [m, v, d] of [[1, 1, 1], [2.003, .32, .55], [4.01, .12, .25]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol * v, at + .006); g.gain.exponentialRampToValueAtTime(.0001, at + dur * d + .5 * d); o.connect(g); g.connect(this.bus); o.start(at); o.stop(at + dur + .6); }
  }
  pad(n, at, dur, vol, type = 'triangle') { // choir-like sustain with a slow swell and a little vibrato
    const c = this.a.c, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), l = c.createOscillator(), lg = c.createGain();
    o.type = type; o.frequency.value = hz(n); f.type = 'lowpass'; f.frequency.value = 1100; l.frequency.value = 5; lg.gain.value = hz(n) * .004; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol, at + dur * .3); g.gain.linearRampToValueAtTime(.0001, at + dur * 1.08); o.connect(f); f.connect(g); g.connect(this.bus); o.start(at); l.start(at); o.stop(at + dur * 1.1); l.stop(at + dur * 1.1);
  }
  sleigh(at, v) { const c = this.a.c; for (let i = 0; i < 3; i++) { const t = at + i * .018 + Math.random() * .008, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.a.noise; f.type = 'bandpass'; f.frequency.value = 6200 + Math.random() * 3200; f.Q.value = 9; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .09); s.connect(f); f.connect(g); g.connect(this.bus); s.start(t, Math.random() * 2, .12); } }
  /** Out of season: a koto thinks aloud in the miyako-bushi scale over a slow shakuhachi breath. */
  koto(t, place) { if (this.next < t) this.next = t + .15; const S = [62, 63, 67, 69, 70, 74, 75, 79, 81, 82]; while (this.next < t + .4) { this.kn = Math.max(0, Math.min(9, (this.kn ?? 4) + (Math.random() * 5 | 0) - 2)); const r = Math.random(), n = S[this.kn], d = r < .3 ? .32 : r < .75 ? .64 : 1.28; if (r > .1) { this.note(n, this.next, 1.5, .075); if (r < .16) for (let i = 1; i < 4; i++) this.note(S[Math.max(0, this.kn - i)], this.next + i * .07, 1.1, .045); if (r > .85) this.note(n - 12, this.next, 2, .06); } if (Math.random() < .09) this.pad(S[(Math.random() * 5) | 0], this.next, 4.5, .022, 'sine'); this.next += d; } }
  /** place: 'city' | 'platform' | 'venue' | 'coach' | 'space' */
  update(dt, sim, place, room) {
    const a = this.a, c = a.c; if (!c || !this.bus) return; const t = c.currentTime, set = (g, v, r = .5) => g.gain.setTargetAtTime(v, t, r);
    const id = room?.info?.id, kind = room?.venue?.kind, inside = place === 'venue' || place === 'coach';
    this.asked = Math.max(0, this.asked - dt);
    const festive = place === 'city' || place === 'venue' || id === 'yule' || id === 'playroom' || this.asked > 0;
    set(this.bus, festive ? (place === 'city' ? .75 : .65) : 0, 1.2);
    // the record player steps back while carols are sounding
    if (a.music.g) a.music.g.gain.setTargetAtTime(festive ? .04 : a.music.near ?? .5, t, .8);
    const busy = place === 'city' ? .045 : place === 'platform' ? .032 : kind === 'mall' || kind === 'workshop' || kind === 'hall' ? .05 : kind === 'chapel' || kind === 'clinic' || id === 'ryokan' || id === 'cabins' ? .006 : inside && room?.crowd ? .026 : 0;
    this.murmur.forEach((m, i) => { set(m.g, busy * (i ? .6 : 1) * (.75 + .25 * Math.sin(t * (1.3 + i) + i * 2) * Math.sin(t * .37 + i)), .25); m.b.frequency.setTargetAtTime((i ? 760 : 330) * (1 + .18 * Math.sin(t * .9 + i * 3)), t, .3); });
    set(this.wind.g, place === 'city' ? .05 + .03 * Math.sin(t * .31) : 0); this.wind.b.frequency.setTargetAtTime(420 + 160 * Math.sin(t * .23), t, .4);
    const v = Math.min(1, sim.speed / 95); set(this.rumble.g, place === 'coach' ? v * .5 : place === 'space' ? v * .25 : 0);
    // snatches of chatter
    this.voiceT -= dt; if (busy > .015 && this.voiceT < 0) { this.voiceT = .5 + Math.random() * 2.2; const base = 180 + Math.random() * 260; for (let i = 0, n = 2 + (Math.random() * 4 | 0); i < n; i++) a.tone(base * (.85 + Math.random() * .4), .09 + Math.random() * .08, { type: 'triangle', v: .006 + Math.random() * .006, a: .02, at: i * .12, to: base * (.8 + Math.random() * .4), send: .6 }); }
    if ((kind === 'house' || kind === 'books' || id === 'yule') && Math.random() < dt * 8) a.hiss(.02 + Math.random() * .03, { f: 1400 + Math.random() * 3600, v: .015 + Math.random() * .05, q: 3, send: .1 });
    this.sleighT -= dt; if (place === 'city' && this.sleighT < 0) { this.sleighT = 14 + Math.random() * 18; for (let i = 0; i < 12; i++) this.sleigh(t + i * .14, .05 * Math.sin((i + 1) / 13 * Math.PI)); }
    if (!festive) { this.next = 0; return; }
    // schedule a little ahead of the clock
    if (!this.xmas && !this.asked && id !== 'yule') return this.koto(t, place);
    if (!this.key) this.play(ORDER[this.turn % 3]);
    if (this.next < t) this.next = t + .1;
    while (this.next < t + .35) {
      const k = CAROLS[this.key], spb = 60 / k.bpm, note = k.mel[this.i];
      if (!note) { this.turn++; this.play(ORDER[this.turn % 3]); this.next = t + 2.5; return; }
      const [n, d] = note, lead = this.key === 'wish' ? 1 : 0; // the pickup note of "We Wish You" sits before the first bar
      if (n) this.note(n, this.next, d * spb, .085);
      for (let b = Math.ceil(this.beat - 1e-6); b < this.beat + d - 1e-6; b++) {
        const at = this.next + (b - this.beat) * spb, rel = b - lead; if (rel < 0) continue;
        const root = midi(k.chords[Math.floor(rel / k.bar) % k.chords.length]);
        if (rel % k.bar === 0) { this.pad(root, at, k.bar * spb, .05, 'sine'); for (const iv of [12, 16, 19]) this.pad(root + iv, at, k.bar * spb, .012); }
        if (k.sleigh && rel % 2 === 1) this.sleigh(at, .035);
      }
      this.beat += d; this.i++; this.next += d * spb;
    }
  }
}
