/* A small living-world script. Everyone has a name, a temper, a trade, a family, a wish and a memory of you.
   Their stories move on whether you watch or not, and what happens is written up in the Meridian Times.
   (The idea of named strangers with tempers, histories, grudges and a newspaper is borrowed from the
   living-world mods for Red Dead Redemption 2; this is an original, much gentler and lighter take.) */
const GIVEN = 'Aiko Haruto Chiyo Daichi Emi Fumiko Goro Hana Itsuki Juno Kenji Kaede Mina Naoki Odo Ren Sora Tamae Umi Wakana Yuki Zenta Noor Matteo Mei Hiroshi Sakura Takumi Rin Asahi Elin Farah Bram Priya Sven Lio Kotone Shun Nagi Tomoe'.split(' ');
const FAMILY = 'Aoki Ebisu Fujita Hayashi Inoue Kurosawa Mori Nakano Okada Sato Takeda Ueda Yamada Shiraishi Kobayashi Hoshino Tachibana Vale Calder Holloway'.split(' ');
export const TEMPERS = { warm: ['It is good to see you.', 'Come, stand by the lamp with me.'], shy: ['Oh! …hello.', 'I, um. Nice scarf.'], proud: ['You may ask one question.', 'I have ridden every line there is.'], grumpy: ['What now.', 'Trains were quieter once.'], dreamy: ['Did you hear the rails just now?', 'I was counting lanterns and lost my place.'], cheerful: ['Ha! There you are!', 'Best evening of the year, this one.'] };
const TRADES = {
  soba: ['soba cook', 'work'], baker: ['mochi maker', 'work'], sweeper: ['platform sweeper', 'sweep'], porter: ['luggage porter', 'carry'], florist: ['florist', 'work'], teacher: ['schoolteacher', 'read'], student: ['student', 'read'], engineer: ['rail engineer', 'work'],
  lamplighter: ['lantern lighter', 'work'], singer: ['enka singer', 'cheer'], priest: ['shrine keeper', 'pray'], carpenter: ['carpenter', 'work'], fisher: ['night fisher', 'carry'], clerk: ['ticket clerk', 'read'], tailor: ['kimono tailor', 'work'], astronomer: ['astronomer', 'read'], painter: ['sign painter', 'work'], traveller: ['traveller', 'read'],
};
const WISHES = ['wants to open a tea room with six seats and no clock', 'is saving for a window seat all the way round the line', 'has promised a sister on another world to visit before spring', 'is learning the shamisen, quietly, for everyone’s sake', 'lost a blue umbrella on the Hayate and still looks for it', 'has never once seen the sea', 'writes one letter a day and posts one a year', 'is trying to paint every station lantern', 'once drove the Silver Crane for eleven minutes', 'keeps a cat that rides the escalators alone', 'is in love with somebody on Platform 4', 'swears the undercity canal has a dragon in it', 'is hiding a birthday cake at work', 'has walked under every torii in the network but one'];
const PAST = ['came here on a night train with one suitcase', 'was born above the noodle shop on Lantern Avenue', 'grew up on the ice at Yukimi Pass', 'used to dive for pearls at Natsunami', 'ran away from a very good school', 'moved here when the maples turned at Akane', 'has lived in the undercity since the canal was dug', 'followed a festival home and never left'];
const KIDWISH = ['wants to be a train driver, or a dragon', 'has nine marbles and will show you eight', 'is counting every cat in the station', 'thinks the escalator is alive', 'wants one more dango. Just one'];
const pick = (r, a) => a[r() * a.length | 0];
let serial = 0;
export const people = [], chronicle = [];

export function persona(r, { kid = false, trade, home } = {}) {
  const t = trade || (kid ? 'student' : pick(r, Object.keys(TRADES)));
  const p = { id: serial++, given: pick(r, GIVEN), family: pick(r, FAMILY), kid, age: kid ? 5 + (r() * 8 | 0) : 19 + (r() * 60 | 0), temper: pick(r, Object.keys(TEMPERS)), trade: t, job: kid ? 'schoolchild' : (TRADES[t] || [t])[0], workPose: (TRADES[t] || [0, 'work'])[1], wish: pick(r, kid ? KIDWISH : WISHES), past: pick(r, PAST), home, mood: .5 + r() * .4, fond: 0, met: 0, news: [], doing: 'taking the air' };
  people.push(p); if (people.length > 900) people.shift(); return p;
}
export const nameOf = p => `${p.given} ${p.family}`;

/* ── the chronicle: small lives, moving on ── */
const EVENTS = [
  (a, b) => [`${a} and ${b} shared one bowl of ramen and two opinions`, .1], (a, b) => [`${a} has been seen carrying ${b}’s shopping. Again`, .2], (a, b) => [`${a} forgave ${b} for the matter of the umbrella`, .15],
  (a, b) => [`${a} and ${b} are no longer speaking, and are telling everyone so`, -.2], (a, b) => [`${a} missed the last train by the length of ${b}’s goodbye`, -.05], (a, b) => [`${b} taught ${a} to skate. Both are resting`, .1],
  (a, b) => [`${a} won the lantern raffle and gave the prize to ${b}`, .25], (a, b) => [`${a} and ${b} are to be married under the maples at Akane`, .4], (a, b) => [`${a} beat ${b} at shogi in fourteen moves`, 0], (a, b) => [`${a} found ${b}’s lost letter behind the ticket machine`, .2],
  a => [`${a} opened the shop an hour late and blamed the moon`, 0], a => [`${a} was promoted. There was cake`, .3], a => [`${a} swept Platform 3 so well that nobody would walk on it`, .1], a => [`${a} has adopted the escalator cat`, .3], a => [`${a} is unwell and would like soup`, -.2],
];
let next = 6;
export function tick(dt) {
  next -= dt; if (next > 0 || people.length < 6) return; next = 14 + Math.random() * 22;
  const P = () => people[Math.random() * people.length | 0], a = P(); let b = P(); if (b === a) b = people[(people.indexOf(a) + 1) % people.length];
  const [text, d] = EVENTS[Math.random() * EVENTS.length | 0](nameOf(a), nameOf(b)); a.mood = Math.max(0, Math.min(1, a.mood + d)); b.mood = Math.max(0, Math.min(1, b.mood + d * .5)); log(text, a, b);
}
export function log(text, ...who) { const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); for (const p of who) p.news.push(text); chronicle.unshift({ time, text }); if (chronicle.length > 40) chronicle.pop(); }

/* ── speaking ── */
export function greet(p) {
  p.met++; const first = p.met === 1, known = p.met > 3 || p.fond > 1;
  if (p.kid) return pick(Math.random, first ? ['Hello! Are you the one with the gold train?', 'Hi. I am not lost. My shoes are.'] : ['You came BACK!', 'Hello again! I told everyone about you.']);
  if (p.fond < -1) return pick(Math.random, ['You. Hm.', 'I have not forgotten.']);
  if (first) return `${pick(Math.random, TEMPERS[p.temper])} I am ${p.given}.`;
  return known ? pick(Math.random, ['My friend! Sit, if you have time.', 'I was just talking about you. Kindly.', 'There you are. I saved you the good news.']) : pick(Math.random, ['Ah, the traveller again.', 'We keep meeting. The line does that.', pick(Math.random, TEMPERS[p.temper])]);
}
export const story = p => `${p.kid ? 'I am ' + p.age : `I am ${p.age}, a ${p.job}`}. ${p.given} ${p.past}, and ${p.wish}.`;
export const gossip = p => p.news.length ? p.news[p.news.length - 1] + '.' : chronicle.length ? 'Have you heard? ' + chronicle[Math.random() * Math.min(6, chronicle.length) | 0].text + '.' : 'Quiet tonight. I like it quiet.';
export const feeling = p => p.mood > .75 ? 'in high spirits' : p.mood > .5 ? 'content' : p.mood > .3 ? 'a little tired' : 'having a hard day';

/** The conversation card. */
export function talk(ctx, person) {
  const p = person.life, ui = ctx.ui; if (!p) return;
  const say = t => { ui.close(); ctx.audio.sfx('hello'); ui.toast(`${p.given}: “${t}”`); };
  const hello = greet(p); ctx.audio.sfx('hello');
  ui.menu({ title: nameOf(p), sub: `${p.job[0].toUpperCase() + p.job.slice(1)}, ${p.age}. ${p.temper[0].toUpperCase() + p.temper.slice(1)}, ${feeling(p)}. Now ${p.doing}`, items: [
    { label: `“${hello}”`, note: p.met > 1 ? `You have spoken ${p.met} times` : 'You have just met', disabled: true, fn() { } },
    { label: 'Tell me about yourself', fn: () => { p.fond += .4; say(story(p).replace(`${p.given} ${p.past}`, 'I ' + p.past.replace(/^was /, 'was ').replace(/^has /, 'have ')).replace(/, and (is|has|wants|lost|writes|once|keeps|swears|thinks)\b/, (_, v) => ', and I ' + ({ is: 'am', has: 'have', wants: 'want', writes: 'write', keeps: 'keep', swears: 'swear', thinks: 'think' }[v] || v))); } },
    { label: 'What is the news?', fn: () => { p.fond += .2; say(gossip(p)); } },
    { label: 'Where are you off to?', fn: () => say(p.kid ? `I am ${p.doing}. It is important` : `Just ${p.doing}. And you?`) },
    { label: 'Give a warm bun', note: 'They will remember it', fn: () => { p.fond += 1; p.mood = Math.min(1, p.mood + .25); person.task = { stay: 3, pose: 'bow' }; log(`${nameOf(p)} was given a warm bun by the driver of the gold train`, p); say(p.kid ? 'For ME? Thank you!!' : 'You are very kind. I will not forget it.'); } },
    { label: 'Push in front', note: 'They will remember that too', fn: () => { p.fond -= 1.5; p.mood = Math.max(0, p.mood - .2); say(p.temper === 'warm' ? 'Well. You must be in a hurry.' : p.temper === 'proud' ? 'I know your face now.' : 'Rude!'); } },
  ] });
}
export function paper(ctx) {
  const known = people.filter(p => p.met).slice(-6);
  ctx.ui.read({ title: 'The Meridian Times', sub: '子午線新聞 · printed on board, read in every station', body: (chronicle.length ? chronicle.slice(0, 14).map(c => `<p><b>${c.time}</b> ${c.text}.</p>`).join('') : '<p>Nothing has happened yet. Give it a minute.</p>') + (known.length ? `<p><b>People you know</b></p>` + known.map(p => `<p>${nameOf(p)}, ${p.job}: ${p.fond > 1 ? 'a friend' : p.fond < -1 ? 'holds a grudge' : 'an acquaintance'}, ${feeling(p)}.</p>`).join('') : '') });
}
