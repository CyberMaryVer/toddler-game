/* Moods: faces, movements and sounds with which monsters and animals answer (a candy, a lemon,
   a tickle), and the small things that fly around them (hearts, crumbs, notes).

   A mood is drawn over the usual face of monsterSVG() / critterSVG(): both tell in data-eyes and
   data-lips where the eyes and the mouth are. The voice of a mood is a parent's recording of
   assets/reactions/<lang>_<id>.wav; until there is one, the monster "speaks" without words.
   Plain script, loaded after things.js; app.js and play.js helpers are only used at run time. */
'use strict';

/* ---------- small things, each in a 60x60 box ---------- */
const BITS = (() => {
  const { RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, dk, P, L, F, C, E, G, polar } = PEN;
  const any = (...list) => list[Math.floor(Math.random() * list.length)];
  const bright = () => any(RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK);
  const starPath = (() => {
    let d = '';
    for (let i = 0; i < 10; i++) d += (i ? 'L' : 'M') + polar(30, 31, i % 2 ? 12 : 25, (i / 5 - 0.5) * Math.PI);
    return d + 'Z';
  })();
  const shine = (d) => L(d, 'rgba(255,255,255,.8)', 5);
  return {
    heart: (c = RED) => P('M30 53 C2 34 6 8 30 20 C54 8 58 34 30 53 Z', c, 4) + shine('M16 26 Q17 20 22 19'),
    star: (c = YELLOW) => P(starPath, c, 5),
    note: (c = bright()) => L('M27 42 V10 Q44 13 45 29', dk(c), 11) + L('M27 42 V10 Q44 13 45 29', c, 4) + G('rotate(-16 20 44)', E(20, 44, 11, 8.5, c, 4)),
    drop: (c = '#7cc3ff') => P('M30 6 C44 26 49 32 49 39 A19 17 0 0 1 11 39 C11 32 16 26 30 6 Z', c, 4) + shine('M21 40 Q22 46 27 48'),
    crumb: (c = '#d0935a') => P('M20 24 L34 16 L44 28 L38 42 L22 42 Z', c, 5),
    steam: () => L('M30 54 q-13 -12 0 -24 t0 -24', '#b4c4dc', 9) + L('M30 54 q-13 -12 0 -24 t0 -24', '#ffffff', 4),
    bubble: () => C(30, 30, 23, 'rgba(214,243,255,.6)', 4, '#7cc3ea') + shine('M17 27 Q20 17 29 15'),
    balloon: (c = bright()) => L('M30 46 q-7 5 0 9 t0 8', '#8d8399', 3) + P('M30 40 L23 49 H37 Z', c, 3) + P('M30 1 C47 1 52 14 50 24 C48 36 38 44 30 44 C22 44 12 36 10 24 C8 14 13 1 30 1 Z', c, 4) + shine('M19 20 Q20 11 27 8'),
    butterfly: (c = bright()) => G('translate(30 30)', `<g class="bit-wings">${P('M-2 0 C-10 -26 -32 -22 -26 -4 C-24 4 -12 4 -2 0 Z M2 0 C10 -26 32 -22 26 -4 C24 4 12 4 2 0 Z', c, 4)}${P('M-2 2 C-22 2 -24 22 -12 22 C-4 22 -2 12 -2 2 Z M2 2 C22 2 24 22 12 22 C4 22 2 12 2 2 Z', c, 4)}${C(-15, -7, 4, '#ffffff', 0)}${C(15, -7, 4, '#ffffff', 0)}</g>`
      + L('M0 -12 V16', INK, 7) + L('M-1 -13 Q-3 -22 -9 -24 M1 -13 Q3 -22 9 -24', INK, 3)),
    flower: (c = any(PINK, '#ffffff', PURPLE, ORANGE)) => [0, 1, 2, 3, 4].map((i) => { const [x, y] = polar(30, 31, 15, (i / 2.5 - 0.5) * Math.PI).split(' '); return C(x, y, 11, c, 4, c === '#ffffff' ? '#a9b4d0' : dk(c)); }).join('')
      + C(30, 31, 14, c, 0) + C(30, 31, 9, c === ORANGE ? RED : YELLOW, 4),
    snow: () => { const d = [0, 60, 120].map((a) => { const r = a * Math.PI / 180; return `M${polar(30, 30, 24, r)} L${polar(30, 30, -24, r)}`; }).join(' '); return L(d, '#6fb6ea', 11) + L(d, '#ffffff', 5); },
    leaf: (c = any(ORANGE, YELLOW, RED, GREEN)) => P('M8 50 C2 22 26 4 54 8 C56 36 36 56 8 50 Z', c, 4) + L('M4 56 L38 24', dk(c), 4),
  };
})();
const bitSVG = (kind) => `<svg viewBox="0 0 60 60" aria-hidden="true">${BITS[kind]()}</svg>`;

/* n small things fly out of the point (x, y) of the page, over the character `host` */
function scatter(host, kind, n, x, y, up = 1) {
  const box = host.getBoundingClientRect(), size = Math.max(26, Math.min(52, box.height * 0.13));
  for (let i = 0; i < n; i++) {
    const b = el('span', 'bit', bitSVG(kind));
    b.style.cssText = `width:${size}px;height:${size}px;left:${x - box.left - size / 2}px;top:${y - box.top - size / 2}px`;
    const side = (n > 1 ? (i / (n - 1)) * 2 - 1 : Math.random() - 0.5) * size * 3.1, high = -size * (1.5 + Math.random() * 1.3) * up;
    host.appendChild(b);
    const fly = b.animate([
      { transform: 'scale(.2)', opacity: 0 },
      { transform: `translate(${side * 0.6}px, ${high * 0.7}px) scale(1)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${side}px, ${high}px) rotate(${Math.round(side / 4)}deg)`, opacity: 1, offset: 0.7 },
      { transform: `translate(${side * 1.15}px, ${high + size * 0.5}px) rotate(${Math.round(side / 3)}deg)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 350, delay: i * 60, easing: 'ease-out', fill: 'both' });
    fly.onfinish = fly.oncancel = () => b.remove();
  }
}

/* ---------- eyes of a mood: [x, y, r] of every eye -> drawing; soft = the colour of the brows of an animal:
   it has bead eyes and thin lines instead of white balls in a black ring ---------- */
const MOOD_EYES = (() => {
  const { L, C, G, F, P, YELLOW, RED, polar } = PEN;
  const f = (v) => +v.toFixed(1);
  const each = (fn) => (list, soft) => list.map((e) => fn(...e, soft)).join('');
  const pen = (soft, w = 7) => (soft ? ['#3a2c40', 4.5] : [INK, w]);
  const arch = (x, y, r, soft) => L(`M${f(x - r * 0.95)} ${f(y + r * 0.4)} Q${x} ${f(y - r)} ${f(x + r * 0.95)} ${f(y + r * 0.4)}`, ...pen(soft)); // ^
  const hang = (x, y, r, soft) => L(`M${f(x - r * 0.95)} ${f(y - r * 0.15)} Q${x} ${f(y + r * 1.05)} ${f(x + r * 0.95)} ${f(y - r * 0.15)}`, ...pen(soft)); // a closed lid
  const ball = (x, y, r, dx, dy, pupil = 0.52) => C(x, y, r, '#fff', 4, INK) + C(f(x + r * dx), f(y + r * dy), f(r * pupil), INK, 0) + C(f(x + r * (dx + 0.18)), f(y + r * (dy - 0.2)), f(r * 0.18), '#fff', 0);
  const side = (x) => (Math.abs(x - 100) < 8 ? 0 : Math.sign(100 - x)); // towards the nose
  return {
    joy: each(arch),
    tears: (list, soft) => each(arch)(list, soft) + [list[0], list[list.length > 1 ? 1 : 0]].map(([x, y, r], i) => G(`translate(${f(x + (i ? 1 : -1) * r * 1.15)} ${f(y + r * 0.75)}) scale(.24)`, P('M0 -26 C14 -6 19 0 19 7 A19 17 0 0 1 -19 7 C-19 0 -14 -6 0 -26 Z', '#7cc3ff', 8))).join(''),
    bliss: each(hang),
    love: each((x, y, r, soft) => G(`translate(${x} ${y}) scale(${f(r / (soft ? 19 : 16))})`, `<g class="mood-beat">${P('M0 17 C-29 -3 -23 -25 0 -12 C23 -25 29 -3 0 17 Z', soft ? '#ff7f98' : RED, 4)}</g>`)),
    star: each((x, y, r, soft) => {
      let d = '';
      for (let i = 0; i < 10; i++) d += (i ? 'L' : 'M') + polar(x, y, i % 2 ? r * 0.58 : r * 1.25, (i / 5 - 0.5) * Math.PI);
      return soft ? P(d + 'Z', '#ffd75e', 3.5, '#c98a2b') : P(d + 'Z', YELLOW, 5, INK);
    }),
    wow: each((x, y, r, soft) => soft ? beadEye(x, y, r, 0, 0, 1.12) + brow(x, y, r, soft, 5) : ball(x, y, f(r * 1.2), 0, 0.05, 0.36)),
    squeeze: each((x, y, r, soft) => {
      const k = side(x), a = r * 0.8, b = r * 0.7;
      if (k) return L(`M${f(x - k * a)} ${f(y - b)} L${f(x + k * a * 0.7)} ${y} L${f(x - k * a)} ${f(y + b)}`, ...pen(soft));
      const fold = (s) => `M${f(x - s * a)} ${f(y - b * 0.6)} L${f(x - s * a * 0.4)} ${y} L${f(x - s * a)} ${f(y + b * 0.6)}`; // the eye in the middle: >-<
      return L(`${fold(1)} M${f(x - a * 0.4)} ${y} H${f(x + a * 0.4)} ${fold(-1)}`, INK, 6);
    }),
    side: each((x, y, r, soft) => soft ? beadEye(x, y, r, -0.45, -0.2) + brow(x, y, r, soft, x < 100 ? 0 : 5) : ball(x, y, r, -0.36, -0.3)),
    cross: each((x, y, r, soft) => soft ? beadEye(x, y, r, side(x) * 0.5, 0.1) + brow(x, y, r, soft, 3) : ball(x, y, r, side(x) * 0.4, side(x) ? 0.12 : 0.4)),
    wink: (list, soft) => list.map(([x, y, r], i) => (i === list.length - 1 ? arch(x, y, r, soft) : soft ? beadEye(x, y, r) + brow(x, y, r, soft, 2) : ball(x, y, r, 0.1, 0.05))).join(''),
  };
})();

/* ---------- mouths of a mood, drawn around 0 0 ---------- */
const MOOD_LIPS = (() => {
  const { L, C, E, P, F, G, laugh } = PEN;
  const smile = L('M-32 -9 Q0 24 32 -9');
  return {
    chew: `<g class="mood-cheeks" fill="#ff4f7b" opacity=".5"><circle cx="-44" cy="-4" r="16"/><circle cx="44" cy="-4" r="16"/></g><g class="mood-munch">${L('M-27 -5 Q-14 14 0 0 Q14 14 27 -5')}</g>`,
    lick: smile + `<g class="mood-lick">${P('M-9 6 Q0 3 9 6 V16 Q0 27 -9 16 Z', '#ff7d9c', 4, INK)}</g>`,
    grin: laugh(0, -14, 31, 33),
    smile,
    ooh: E(0, 0, 14, 17, '#7a1f3d', 5, INK) + E(0, 9, 8, 5, '#ff7d9c'),
    big: E(0, 6, 31, 25, '#7a1f3d', 5, INK) + E(0, 20, 18, 8, '#ff7d9c') + F('M-14 -17 h12 v8 q-6 5 -12 0 Z M2 -17 h12 v8 q-6 5 -12 0 Z', '#fff'),
    wavy: L('M-31 2 q8 -13 15.5 0 t15.5 0 t15.5 0 t15.5 0'),
    suck: `<g class="mood-suck">${E(0, 0, 11, 10, '#ff7d9c', 5, INK)}${E(0, 0, 3.5, 3.5, '#7a1f3d')}</g>`,
    tongue: P('M-30 -12 H30 Q26 12 0 12 Q-26 12 -30 -12 Z', '#7a1f3d', 5, INK) + `<g class="mood-brr">${P('M-15 0 Q0 -6 15 0 V22 Q15 36 0 36 Q-15 36 -15 22 Z', '#ff7d9c', 4, INK)}${L('M0 4 V20', '#d6506f', 4)}</g>`,
    kiss: `<g class="mood-beat">${P('M0 13 C-20 0 -16 -15 0 -7 C16 -15 20 0 0 13 Z', '#ff4f7b', 4, INK)}</g>`,
    flat: L('M-20 1 Q4 9 21 -7'),
    blow: E(0, 0, 9, 10, '#7a1f3d', 5, INK) + `<g class="mood-blow">${L('M20 0 H46 M18 12 Q30 20 42 19 M18 -12 Q30 -20 42 -19', '#ffffff', 11)}${L('M20 0 H46 M18 12 Q30 20 42 19 M18 -12 Q30 -20 42 -19', '#7fa8d6', 5)}</g>`,
  };
})();

/* ---------- wordless voices, until a parent has recorded the real ones ---------- */
const humming = new Set(); // the notes that sound right now: stopAllSound ends them
function hum(...notes) {
  const turn = voiceTurn; // when somebody else begins to speak, the rest is not sung
  notes.forEach(([at, freq, vowel, ms]) => setTimeout(() => {
    if (turn !== voiceTurn) return;
    const v = singNote(freq, vowel);
    humming.add(v);
    setTimeout(() => { v.stop(); humming.delete(v); }, ms);
  }, at));
}
let hissNoise = null;
function hiss(dur, freq, vol, wait = 0) { // breath, crunch, sneeze
  if (wait > 0.2) {
    const turn = voiceTurn;
    setTimeout(() => { if (turn === voiceTurn) hiss(dur, freq, vol); }, wait * 1000);
    return;
  }
  const ctx = audioCtx();
  if (!ctx) return;
  try {
    if (!hissNoise) {
      hissNoise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = hissNoise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t = ctx.currentTime + wait, s = ctx.createBufferSource(), band = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = hissNoise;
    band.type = 'bandpass';
    band.frequency.value = freq;
    band.Q.value = 0.8;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    s.connect(band).connect(g).connect(ctx.destination);
    s.start(t, Math.random() * 0.3, dur + 0.05);
  } catch (e) { /* sound is a bonus */ }
}

/* ---------- the moods ----------
   eyes, lips: the face; move: a CSS class (ONE_SHOT in app.js); bits: [what, how many, from the top?];
   ms: how long the face stays at least; sound: when there is no recording */
const REACTIONS = {
  // it is tasty
  mmm:    { eyes: 'bliss', lips: 'lick', move: 'm-sway', ms: 1500, sound: () => hum([0, 247, 'u', 420], [450, 330, 'u', 650]) },
  crunch: { eyes: 'joy', lips: 'chew', move: 'm-chew', bits: ['crumb', 6], ms: 1200, sound: () => [0, 0.32, 0.64].forEach((w) => { hiss(0.12, 2600, 0.3, w); blip(320, 120, 0.08, 0.1, 'triangle', w); }) },
  slurp:  { eyes: 'joy', lips: 'suck', move: 'boing', bits: ['drop', 3], ms: 1500, sound: () => { sfx.slurp(); hum([750, 392, 'a', 260], [980, 294, 'a', 480]); } },
  love:   { eyes: 'love', lips: 'grin', move: 'm-beats', bits: ['heart', 5, true], ms: 1600, sound: () => hum([0, 330, 'o', 180], [210, 440, 'o', 180], [420, 523, 'a', 520]) },
  wow:    { eyes: 'wow', lips: 'ooh', move: 'm-hop', bits: ['star', 5, true], ms: 1400, sound: () => hum([0, 294, 'o', 230], [260, 494, 'o', 560]) },
  more:   { eyes: 'wow', lips: 'big', move: 'm-hops', ms: 1300, sound: () => hum([0, 440, 'i', 120], [150, 587, 'o', 230], [480, 440, 'i', 120], [630, 587, 'o', 300]) },
  dance:  { eyes: 'joy', lips: 'smile', move: 'm-dance', bits: ['note', 4, true], ms: 1700, sound: () => hum([0, 392, 'a', 200], [240, 330, 'a', 200], [480, 392, 'a', 200], [720, 523, 'a', 480]) },
  kiss:   { eyes: 'wink', lips: 'kiss', move: 'm-lean', bits: ['heart', 2], ms: 1300, sound: () => { blip(700, 1900, 0.07, 0.12, 'sine', 0.25); hiss(0.05, 3200, 0.12, 0.3); hum([520, 440, 'i', 260]); } },
  // it is funny
  sour:   { eyes: 'squeeze', lips: 'wavy', move: 'm-sour', bits: ['drop', 4], ms: 1400, sound: () => sfx.sour() },
  hot:    { eyes: 'wow', lips: 'blow', move: 'm-puffs', bits: ['steam', 3, true], ms: 1500, sound: () => [0, 0.5, 1].forEach((w) => hiss(0.38, 900, 0.22, w)) },
  giggle: { eyes: 'tears', lips: 'grin', move: 'm-shake', ms: 1300, sound: () => hum(...[0, 1, 2, 3, 4].map((i) => [i * 150, 620 - i * 45, 'i', 70])) },
  hiccup: { eyes: 'wow', lips: 'ooh', move: 'm-hic', bits: ['bubble', 3], ms: 1400, sound: () => { hum([90, 659, 'i', 60], [730, 698, 'i', 60]); blip(300, 950, 0.07, 0.08, 'sine', 0.09); blip(320, 1000, 0.07, 0.08, 'sine', 0.73); } },
  sneeze: { eyes: 'squeeze', lips: 'big', move: 'm-sneeze', bits: ['crumb', 7], ms: 1500, sound: () => { hum([0, 392, 'a', 160], [230, 494, 'a', 200], [640, 587, 'i', 90]); hiss(0.3, 3000, 0.35, 0.6); } },
  burp:   { eyes: 'side', lips: 'ooh', move: 'm-burp', bits: ['bubble', 2], ms: 1300, sound: () => { hum([200, 98, 'o', 330]); blip(150, 90, 0.3, 0.12, 'triangle', 0.2); } },
  full:   { eyes: 'bliss', lips: 'smile', move: 'm-full', ms: 1600, sound: () => { hiss(0.5, 700, 0.18, 0.1); hum([250, 262, 'u', 420], [700, 220, 'a', 500]); } },
  // not this one: playful, never cross
  nope:   { eyes: 'bliss', lips: 'flat', move: 'm-nope', ms: 1100, sound: () => hum([0, 294, 'u', 170], [240, 247, 'a', 260]) },
  hmm:    { eyes: 'side', lips: 'flat', move: 'm-tilt', ms: 1300, sound: () => hum([0, 262, 'u', 420], [430, 330, 'u', 300]) },
  silly:  { eyes: 'cross', lips: 'tongue', move: 'm-brr', bits: ['drop', 3], ms: 1200, sound: () => { blip(74, 58, 0.6, 0.12, 'sawtooth'); hiss(0.55, 500, 0.16); } },
  // for the present after a puzzle
  peek:     { eyes: 'side', lips: 'ooh', move: 'm-tilt', ms: 1200, sound: () => hum([0, 330, 'o', 200], [260, 440, 'o', 380]) },
  surprise: { eyes: 'star', lips: 'grin', move: 'm-hop', bits: ['star', 5, true], ms: 1300, sound: () => hum([0, 392, 'a', 130], [160, 523, 'i', 430]) },
};
const TREATED = ['mmm', 'wow', 'more', 'giggle', 'hiccup', 'sneeze', 'dance', 'kiss', 'burp', 'love', 'crunch']; // after something tasty
const REFUSED = ['nope', 'hmm', 'silly'];

/* out of a hat: everything comes once before anything comes again, and never twice in a row */
const hats = {};
function outOfHat(name, list) {
  let hat = hats[name];
  if (!hat || !hat.length) {
    const last = hat && hat.last;
    hat = hats[name] = shuffled(list);
    if (hat.length > 1 && hat[hat.length - 1] === last) hat.unshift(hat.pop());
  }
  hat.last = hat.pop();
  return hat.last;
}

/* ---------- putting a mood on ---------- */

/* makeFace(pet, 'joy', 'chew') draws a face, makeFace(pet) gives the usual one back; returns whose turn it is */
let moodTurn = 0;
function makeFace(pet, eyes, lips) {
  const svg = pet.querySelector('svg.monster');
  const old = svg.querySelector('.mood');
  if (old) old.remove();
  pet.classList.toggle('moody', !!eyes);
  const own = svg.querySelector('.c-blush');
  if (own) own.classList.toggle('mood-cheeks', !!eyes && lips === 'chew'); // an animal chews with its own cheeks
  if (eyes) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    const [x, y, k] = svg.dataset.lips.split(' '), soft = svg.dataset.soft; // only animals have it: a wide mouth keeps off the nose, an elephant blows away from its trunk
    g.setAttribute('class', 'mood');
    g.innerHTML = MOOD_EYES[eyes](svg.dataset.eyes.split(' ').map((e) => e.split(',').map(Number)), soft)
      + `<g class="mood-lips" transform="translate(${x} ${soft && lips === 'big' ? +y + 2.5 : y}) scale(${soft && lips === 'blow' && x < 90 ? `-${k} ${k}` : k})">${soft ? MOOD_LIPS[lips].replaceAll(INK, PLUM).replaceAll('#7a1f3d', '#b34a66').replace(/<g class="mood-cheeks".*?<\/g>/, '') : MOOD_LIPS[lips]}</g>`;
    svg.appendChild(g);
  }
  return (pet._mood = ++moodTurn);
}

const moodVoices = () => Object.keys(REACTIONS).map((id) => `assets/reactions/${state.lang}_${id}.wav`);
function moodVoice(id, hummed) { // hummed(): there is no recording, the synthesised sound begins now
  playVoice(`assets/reactions/${state.lang}_${id}.wav`, () => { REACTIONS[id].sound(); if (hummed) hummed(); }, state.lang);
}

/* The whole answer: face, movement, flying things and the voice; then the usual face again and `then`.
   afterWord: a word is being said right now, so the voice of the mood waits for it. */
function react(pet, id, then, afterWord) {
  const r = REACTIONS[id], mine = makeFace(pet, r.eyes, r.lips);
  const still = () => pet._mood === mine;
  replay(pet, r.move);
  if (r.bits) {
    const [kind, n, top] = r.bits, a = pet.querySelector(top ? '.monster' : '.mood-lips').getBoundingClientRect();
    scatter(pet, kind, n, a.left + a.width / 2, a.top + a.height * (top ? 0.22 : 0.5), top ? 0.7 : 1);
  }
  const end = (min) => afterVoice(pet, min, 7500, () => { // a recording may be long: up to 7 s
    if (!still()) return;
    makeFace(pet);
    if (then) then();
  });
  if (!afterWord) { moodVoice(id); end(r.ms); return; }
  afterVoice(pet, 650, 2000, () => {
    if (!still()) return;
    moodVoice(id);
    end(900);
  });
}
