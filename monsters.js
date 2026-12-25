/* Monster art (inline SVG, no image files) and the three monster mini-games:
   maker — build your own monster, choir — each monster sings its own note,
   yum — feed the monster the candy of its colour.

   Monsters are round, smiling and never appear suddenly: fear of monsters
   typically starts at 2-3 years.
   Loaded before app.js; everything here runs later and uses app.js helpers. */
'use strict';

/* ---------- monster art ---------- */

const INK = '#2b2440';
const MONSTER_COLORS = ['#8e6bff', '#43c06b', '#ff7eb6', '#2f9bff', '#ff9f2e', '#19c2b2', '#f25c54', '#f7c325'];

function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))));
  return `rgb(${ch.join(',')})`;
}

const MONSTER_BODIES = [
  // round
  'M100 40 C150 40 178 78 178 125 C178 172 146 200 100 200 C54 200 22 172 22 125 C22 78 50 40 100 40 Z',
  // fluffy: bumps around an ellipse
  (() => {
    const n = 14;
    const pt = (i) => {
      const a = (i / n) * Math.PI * 2;
      return `${(100 + 68 * Math.cos(a)).toFixed(1)} ${(120 + 68 * Math.sin(a)).toFixed(1)}`;
    };
    let d = `M${pt(0)}`;
    for (let i = 1; i <= n; i++) d += ` A17 17 0 0 1 ${pt(i)}`;
    return d + ' Z';
  })(),
  // boxy
  'M54 42 H146 Q176 42 176 72 V170 Q176 200 146 200 H54 Q24 200 24 170 V72 Q24 42 54 42 Z',
  // pear
  'M100 36 C132 36 146 62 150 92 C156 118 184 132 184 164 C184 192 152 200 100 200 C48 200 16 192 16 164 C16 132 44 118 50 92 C54 62 68 36 100 36 Z',
  // tall
  'M100 30 C142 30 160 58 162 98 L166 168 C166 190 144 200 100 200 C56 200 34 190 34 168 L38 98 C40 58 58 30 100 30 Z',
];

const monsterEye = (x, y, r) => `<g class="m-eye">
  <circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="4"/>
  <g class="m-pupil"><circle cx="${x}" cy="${y + r * 0.12}" r="${r * 0.55}" fill="${INK}"/>
  <circle cx="${x + r * 0.2}" cy="${y - r * 0.12}" r="${r * 0.2}" fill="#fff"/></g></g>`;

const MONSTER_EYES = [ // [x, y, r] of every eye
  [[73, 96, 22], [127, 96, 22]],
  [[100, 92, 31]],
  [[60, 100, 16], [140, 100, 16], [100, 82, 20]],
  [[70, 90, 28], [130, 100, 17]],
];
const drawEyes = (list) => list.map((e) => monsterEye(...e)).join('');
/* where moods.js finds the eyes and the mouth (x y scale) of a character */
const faceData = (eyes, lips) => `data-eyes="${eyes.map((e) => e.join(',')).join(' ')}" data-lips="${lips}"`;

const SMILE = `<path d="M68 142 Q100 174 132 142" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
const MONSTER_MOUTHS = [
  `${SMILE}<path d="M84 154 h14 v10 q-7 6 -14 0 z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  `<path d="M64 138 H136 Q134 182 100 182 Q66 182 64 138 Z" fill="#7a1f3d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
   <path d="M76 170 Q100 152 124 170 Q113 180 100 180 Q87 180 76 170 Z" fill="#ff7d9c"/>
   <path d="M76 141 h15 v9 q-7 6 -15 0 z M109 141 h15 v9 q-7 6 -15 0 z" fill="#fff"/>`,
  `<path d="M92 156 h26 v12 q-13 16 -26 0 z" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/>${SMILE}`,
  `<ellipse cx="100" cy="152" rx="17" ry="14" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/>`,
];
const MONSTER_SING = `<ellipse cx="100" cy="156" rx="27" ry="27" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/>
  <ellipse cx="100" cy="171" rx="16" ry="9" fill="#ff7d9c"/>`;

const MONSTER_TOPS = [
  (c, dark) => `<path d="M62 64 Q36 42 44 8 Q66 20 88 52 Z M138 64 Q164 42 156 8 Q134 20 112 52 Z" fill="#fff0c2" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>`,
  (c, dark) => `<path d="M78 56 Q72 22 54 10 M122 56 Q128 22 146 10" fill="none" stroke="${dark}" stroke-width="7" stroke-linecap="round"/>
    <circle cx="52" cy="4" r="13" fill="#ffd93d" stroke="${dark}" stroke-width="5"/><circle cx="148" cy="4" r="13" fill="#ffd93d" stroke="${dark}" stroke-width="5"/>`,
  (c, dark) => `<g stroke="${dark}" stroke-width="5"><circle cx="48" cy="48" r="26" fill="${c}"/><circle cx="152" cy="48" r="26" fill="${c}"/></g>
    <circle cx="46" cy="45" r="12" fill="#ffc2dc"/><circle cx="154" cy="45" r="12" fill="#ffc2dc"/>`,
  (c, dark) => `<path d="M78 52 Q58 28 44 24 Q66 12 84 28 Q84 4 100 -10 Q112 4 112 26 Q132 8 154 18 Q138 26 124 52 Z" fill="${dark}"/>`,
  (c, dark) => `<path d="M100 -10 L66 48 H134 Z" fill="#ff5fa2" stroke="${dark}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="94" cy="24" r="6" fill="#fff"/><circle cx="110" cy="36" r="6" fill="#fff"/><circle cx="100" cy="-10" r="11" fill="#ffd93d" stroke="${dark}" stroke-width="5"/>`,
];

/* m = {color: hex, body, eyes, mouth, top} — the last four are indexes above */
function monsterSVG(m) {
  const dark = shade(m.color, 0.66);
  return `<svg class="monster" viewBox="-6 -26 212 246" ${faceData(MONSTER_EYES[m.eyes], '100 154 1')} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="66" cy="203" rx="25" ry="12" fill="${dark}"/><ellipse cx="134" cy="203" rx="25" ry="12" fill="${dark}"/>
    <g fill="none" stroke="${dark}" stroke-width="17" stroke-linecap="round"><path class="m-arm-l" d="M50 128 Q10 130 8 166"/><path class="m-arm-r" d="M150 128 Q190 130 192 166"/></g>
    ${MONSTER_TOPS[m.top](m.color, dark)}
    <path d="${MONSTER_BODIES[m.body]}" fill="${m.color}" stroke="${dark}" stroke-width="6" stroke-linejoin="round"/>
    <g fill="${dark}" opacity=".4"><circle cx="54" cy="174" r="8"/><circle cx="146" cy="170" r="9"/><circle cx="130" cy="186" r="5"/></g>
    <g fill="#ff4f7b" opacity=".35"><circle cx="52" cy="130" r="10"/><circle cx="148" cy="130" r="10"/></g>
    <g class="m-eyes">${drawEyes(MONSTER_EYES[m.eyes])}</g>
    <g class="m-mouth">${MONSTER_MOUTHS[m.mouth]}</g>
    <g class="m-sing">${MONSTER_SING}</g>
  </svg>`;
}

/* ---------- the child's own monster (kept between visits) ---------- */

const MONSTER_PARTS = {
  top: MONSTER_TOPS.length,
  eyes: MONSTER_EYES.length,
  mouth: MONSTER_MOUTHS.length,
  color: MONSTER_COLORS.length,
  body: MONSTER_BODIES.length,
};
let monsterParts = null;

function myParts() {
  if (monsterParts) return monsterParts;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('tg-monster')) || {}; } catch (e) { /* corrupt → default */ }
  monsterParts = {};
  for (const [part, count] of Object.entries(MONSTER_PARTS)) {
    monsterParts[part] = Number.isInteger(saved[part]) && saved[part] >= 0 && saved[part] < count ? saved[part] : 0;
  }
  return monsterParts;
}

function myMonster(change) {
  const p = { ...myParts(), ...change };
  return { ...p, color: MONSTER_COLORS[p.color] };
}

const CHOIR_MONSTER = { color: '#43c06b', body: 1, eyes: 0, mouth: 1, top: 1 };
const YUM_MONSTER = { color: '#ff7eb6', body: 3, eyes: 1, mouth: 1, top: 2 };

/* ---------- monster voice (synthesised, works offline) ---------- */

let monsterBus = null;
const VOWELS = { a: [800, 1200], o: [450, 850], e: [430, 1950], u: [330, 760], i: [300, 2200] };

/* a sung vowel: buzzy source through two formant filters; returns {stop} */
function singNote(freq, vowel) {
  const silent = { stop() {} };
  const ctx = audioCtx();
  if (!ctx) return silent;
  try {
    if (!monsterBus) { // compressor: a whole hand on the choir must not clip
      monsterBus = ctx.createDynamicsCompressor();
      monsterBus.connect(ctx.destination);
    }
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq * 0.94, t);
    osc.frequency.exponentialRampToValueAtTime(freq, t + 0.07);

    const vibrato = ctx.createOscillator();
    const depth = ctx.createGain();
    vibrato.frequency.value = 5.5;
    depth.gain.setValueAtTime(0, t);
    depth.gain.linearRampToValueAtTime(freq * 0.012, t + 0.4);
    vibrato.connect(depth).connect(osc.frequency);

    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.5, t + 0.05);
    VOWELS[vowel].forEach((f, i) => {
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = f;
      band.Q.value = 6;
      const level = ctx.createGain();
      level.gain.value = i ? 0.6 : 1;
      osc.connect(band).connect(level).connect(out);
    });
    out.connect(monsterBus);
    osc.start(t);
    vibrato.start(t);

    let stopped = false;
    return {
      stop() {
        if (stopped) return;
        stopped = true;
        const e = ctx.currentTime;
        out.gain.cancelScheduledValues(e);
        out.gain.setTargetAtTime(0.0001, e, 0.05);
        osc.stop(e + 0.35);
        vibrato.stop(e + 0.35);
        osc.onended = () => out.disconnect();
      },
    };
  } catch (e) { return silent; }
}

/* short happy "ooh-wee" when something changes */
function monsterGiggle() {
  const base = 300 + Math.random() * 160;
  [0, 110, 220].forEach((delay, i) => setTimeout(() => {
    const v = singNote(base * (1 + i * 0.2), i === 1 ? 'i' : 'a');
    setTimeout(v.stop, 90);
  }, delay));
}

/* ---------- game 1: build your own monster ---------- */

function renderMaker() {
  const wrap = el('div', 'maker fill');
  const stage = el('div', 'maker-stage');
  const pet = el('div', 'maker-pet');
  stage.appendChild(pet);
  const bar = el('div', 'maker-bar');

  const next = (part) => (myParts()[part] + 1) % MONSTER_PARTS[part];
  // each button shows the NEXT variant: what you see is what you get
  const CROPS = { top: '26 -28 148 92', eyes: '30 54 140 84', mouth: '52 126 96 66' };
  const buttons = {};
  const drawButton = (part) => {
    const v = next(part);
    if (part === 'color') {
      buttons.color.innerHTML = `<span class="maker-paint" style="background:${MONSTER_COLORS[v]}"></span>`;
      return;
    }
    const c = myMonster().color;
    const art = part === 'top' ? MONSTER_TOPS[v](c, shade(c, 0.66)) : part === 'eyes' ? drawEyes(MONSTER_EYES[v]) : MONSTER_MOUTHS[v];
    buttons[part].innerHTML = `<svg viewBox="${CROPS[part]}" aria-hidden="true">${art}</svg>`;
  };
  const draw = () => {
    pet.innerHTML = monsterSVG(myMonster());
    Object.keys(buttons).forEach(drawButton);
  };
  const change = (part) => {
    myParts()[part] = next(part);
    localStorage.setItem('tg-monster', JSON.stringify(myParts()));
    draw();
    replay(pet, 'm-hop');
    monsterGiggle();
  };

  ['top', 'eyes', 'mouth', 'color'].forEach((part) => {
    const b = buttons[part] = el('button', 'maker-btn');
    b.setAttribute('aria-label', part);
    makeTappable(b, () => change(part));
    bar.appendChild(b);
  });
  // poking the monster itself changes whatever is under the finger
  const zones = el('div', 'maker-zones');
  ['top', 'eyes', 'mouth', 'body'].forEach((part) => {
    const z = el('button', `maker-zone zone-${part}`);
    z.setAttribute('aria-label', part);
    makeTappable(z, () => change(part));
    zones.appendChild(z);
  });
  stage.appendChild(zones);

  draw();
  wrap.append(stage, bar);
  $screen.appendChild(wrap);
}

/* ---------- game 2: the monster choir ---------- */

const CHOIR_FREQ = [261.63, 293.66, 329.63, 349.23, 392, 440];
const CHOIR_VOWELS = ['o', 'a', 'u', 'e', 'a', 'i'];
const CHOIR = [
  null, // the child's own monster sings first
  { color: '#ff9f2e', body: 4, eyes: 1, mouth: 0, top: 0 },
  { color: '#43c06b', body: 1, eyes: 0, mouth: 1, top: 1 },
  { color: '#ff7eb6', body: 3, eyes: 2, mouth: 2, top: 2 },
  { color: '#2f9bff', body: 2, eyes: 0, mouth: 3, top: 3 },
  { color: '#f7c325', body: 0, eyes: 3, mouth: 0, top: 4 },
];
/* Traditional tunes. A note is a letter, b = flat, ' = an octave higher, :2 = two beats long;
   beat = ms of one beat. */
/* `line`, `part`: where the first line and the first verse end, in beats, if not after 8 and 16;
   `span`: how many semitones the first verse covers, if not 8 */
const TUNES = {
  birthday: { beat: 500, line: 6, part: 12, notes: "C:.75 C:.25 D C F E:2 C:.75 C:.25 D C G F:2 C:.75 C:.25 C' A F E D:2 Bb:.75 Bb:.25 A F G F:3" },
  rain: { beat: 540, span: 10, notes: 'G E G:.5 G:.5 E G:.5 G:.5 E:.5 A:.5 G:.5 G:.5 E F:.5 F:.5 D:.5 D:.5 F:.5 F:.5 D G:.5 F:.5 E:.5 D:.5 E:.5 C:.5 C' },
  bus: { beat: 390, line: 9, span: 13, notes: "C F F:.5 F:.5 F A C' A F:2 G E C:2 C' A F C F F:.5 F:.5 F A C' A F:2 G:2 C C F:3" },
  star: { beat: 440, span: 10, notes: 'C C G G A A G:2 F F E E D D C:2 G G F F E E D:2 G G F F E E D:2 C C G G A A G:2 F F E E D D C:2' },
  lamb: { beat: 440, notes: 'E D C D E E E:2 D D D:2 E G G:2 E D C D E E E E D D E D C:2' },
  joy: { beat: 440, notes: 'E E F G G F E D C C D E E D D:2 E E F G G F E D C C D E D C C:2' },
  elka: { beat: 310, part: 32, span: 13, notes: "C A A G A F C C C A A Bb G C':3 C' D D Bb Bb A G F C A A G A F:3" }, // "В лесу родилась ёлочка" (L. Bekman, 1905): the Christmas tree sings it and the next one
  jingle: { beat: 270, part: 32, span: 13, notes: "A A A:2 A A A:2 A C' F:1.5 G:.5 A:4 Bb Bb Bb:1.5 Bb:.5 Bb A A A:.5 A:.5 C' C' Bb G F:4" }, // "Jingle Bells" (J. Pierpont, 1857)
  fingers: { beat: 520, notes: "C:.5 E:.5 G:.5 G:.5 C:.5 E:.5 G:.5 G:.5 A C' G:2 C':.5 G:.5 G C':.5 G:.5 G D D:.5 E:.5 C:2" }, // the painted hand
};
const CHOIR_SONGS = ['birthday', 'rain', 'bus', 'star', 'lamb', 'joy'];
const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/* Counts a tune out: note({ letter, freq }, ms, number) for every note, then end(). Returns a function
   that stops it. `beats`: only the beginning. */
function playTune(id, note, end, beats = Infinity) {
  const { beat, notes } = TUNES[id], list = notes.split(' ');
  let k = 0, spent = 0, timer = null, due = performance.now();
  const step = () => {
    if (k >= list.length || spent >= beats || document.hidden) { timer = setTimeout(end, 0); return; }
    const [, letter, flat, up, long] = /^([A-G])(b?)('?)(?::(.+))?$/.exec(list[k]);
    const n = long ? +long : 1;
    note({ letter, freq: 261.63 * 2 ** ((SEMITONES[letter] - (flat ? 1 : 0) + (up ? 12 : 0)) / 12) }, n * beat, k++);
    spent += n;
    if (performance.now() - due > 300) due = performance.now(); // the phone was asleep: go on from here, do not catch up
    due += n * beat; // counted from the start, so the rhythm does not drift
    timer = setTimeout(step, Math.max(0, due - performance.now()));
  };
  step();
  return () => clearTimeout(timer);
}

function renderChoir() {
  const wrap = el('div', 'choir fill');
  const stage = el('div', 'tiles');
  const songs = el('div', 'choir-songs');

  const singing = CHOIR.map(() => null); // the voice each monster is singing with right now
  const singers = CHOIR.map((m) => {
    const s = el('div', 'choir-m', monsterSVG(m || myMonster()));
    stage.appendChild(s);
    return s;
  });

  const start = (i, freq = CHOIR_FREQ[i]) => {
    if (singing[i]) singing[i].stop();
    const voice = singNote(freq, CHOIR_VOWELS[i]);
    singing[i] = voice;
    singers[i].classList.add('singing');
    const note = el('span', 'choir-note', Math.random() < 0.5 ? '♪' : '♫');
    note.style.setProperty('--tilt', (Math.random() * 60 - 30).toFixed(0) + 'px');
    singers[i].appendChild(note);
    note.addEventListener('animationend', () => note.remove());
    return voice;
  };
  // a newer note on the same monster must not be cut by the older one's ending
  const stop = (i, voice) => {
    voice.stop();
    if (singing[i] !== voice) return;
    singing[i] = null;
    singers[i].classList.remove('singing');
  };

  /* like piano keys: sounds on touch-down, sings while held, any number of
     fingers — so no tap cooldown here */
  singers.forEach((s, i) => {
    s.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const voice = start(i);
      const since = Date.now();
      const longest = setTimeout(() => stop(i, voice), 3000);
      const release = (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        ['pointerup', 'pointercancel'].forEach((n) => document.removeEventListener(n, release));
        clearTimeout(longest);
        setTimeout(() => stop(i, voice), Math.max(0, 420 - (Date.now() - since)));
      };
      ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, release));
    });
  });

  let playing = null; // { btn, stop } of the song that sounds now
  const stopSong = () => {
    if (!playing) return;
    playing.stop();
    playing.btn.classList.remove('playing');
    playing = null;
  };
  CHOIR_SONGS.forEach((id) => { // a picture for every song
    const btn = el('button', 'choir-song', `<span>${iconSVG('s_' + id)}</span>`);
    btn.setAttribute('aria-label', id);
    btn.dataset.song = id;
    makeTappable(btn, () => {
      const same = playing && playing.btn === btn;
      stopSong();
      if (same) return;
      btn.classList.add('playing');
      const sing = ({ letter, freq }, ms) => {
        const i = Math.min(CHOIR.length - 1, 'CDEFGAB'.indexOf(letter)); // nobody is called B: its neighbour helps
        const voice = start(i, freq);
        setTimeout(() => stop(i, voice), ms * 0.8);
      };
      playing = { btn, stop: playTune(id, sing, stopSong) };
    });
    songs.appendChild(btn);
  });

  wrap.append(stage, songs);
  $screen.appendChild(wrap);
  relayout = () => sizeTiles(stage, CHOIR.length, wrap.clientHeight - songs.offsetHeight - 12, 1.12);
  relayout();
  leaveScreen = () => { stopSong(); singing.forEach((v) => v && v.stop()); };
}

/* ---------- game 3: feed the monster the candy of its colour ---------- */

const CANDY_COLORS = ['red', 'yellow', 'green', 'blue', 'orange', 'purple'];
const CANDY_TOO_CLOSE = { red: ['orange'], orange: ['red', 'yellow'], yellow: ['orange'], blue: ['purple'], purple: ['blue'], green: [] };
const CANDY_RU = { red: 'красную', yellow: 'жёлтую', green: 'зелёную', blue: 'синюю', orange: 'оранжевую', purple: 'фиолетовую' };

function candySVG(hex) {
  const dark = shade(hex, 0.7);
  return `<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="${hex}" stroke="${dark}" stroke-width="5" stroke-linejoin="round">
    <path d="M34 40 L6 16 Q14 40 6 64 Z M86 40 L114 16 Q106 40 114 64 Z"/><circle cx="60" cy="40" r="30"/></g>
    <path d="M44 28 Q50 18 62 17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".85"/></svg>`;
}

function renderYum() {
  warmVoices(moodVoices());
  const wrap = el('div', 'yum fill');
  const pet = el('button', 'yum-pet');
  const tray = el('div', 'yum-tray');
  let want = null;
  let busy = true;
  let asking = null; // timer of this round's request, until it has been said

  const ask = () => {
    if (busy) return;
    clearTimeout(asking);
    asking = null;
    playVoice(`assets/monsters/${state.lang}_want_${want.key}.wav`,
      state.lang === 'ru' ? `Хочу ${CANDY_RU[want.key]} конфетку!`
        : `I want ${/^[aeiou]/.test(want.key) ? 'an' : 'a'} ${want.key} candy!`, state.lang);
  };
  const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

  const round = (askDelay) => {
    const key = pickFrom(CANDY_COLORS.filter((k) => !want || k !== want.key));
    want = findItem('colors', key);
    pet.classList.remove('moody');
    pet.innerHTML = monsterSVG({
      color: want.hex, mouth: 1,
      body: Math.floor(Math.random() * MONSTER_BODIES.length),
      eyes: Math.floor(Math.random() * MONSTER_EYES.length),
      top: Math.floor(Math.random() * MONSTER_TOPS.length),
    });
    replay(pet, 'm-enter');

    const options = [key];
    while (options.length < 3) {
      options.push(pickFrom(CANDY_COLORS.filter((c) => !options.some((o) => o === c || CANDY_TOO_CLOSE[o].includes(c)))));
    }
    tray.innerHTML = '';
    options.sort(() => Math.random() - 0.5).forEach((k) => tray.appendChild(candyButton(findItem('colors', k))));
    busy = false;
    freezeInput(HOLDOVER_FREEZE); // taps meant for the last round must not answer this one
    asking = later(wrap, ask, askDelay);
  };

  const candyButton = (c) => {
    const b = el('button', 'yum-candy', candySVG(c.hex));
    b.dataset.candy = c.key;
    makeTappable(b, () => {
      if (busy || !b.isConnected) return false; // no-op: refund tap cooldown
      if (c.key !== want.key) {
        // not a mistake — it says its colour, the monster makes a funny face and
        // the matching candy waves
        playVoice(`assets/colors/${state.lang}_${c.key}.wav`, c[state.lang], state.lang);
        clearTimeout(asking); // one after another: the colour, the funny voice, then what it wants
        react(pet, outOfHat('refused', REFUSED), asking ? ask : null, true);
        const right = tray.querySelector(`[data-candy="${want.key}"]`);
        later(wrap, () => { if (!busy && right) replay(right, 'nudge'); }, 700);
        return;
      }
      busy = true;
      clearTimeout(asking);
      makeFace(pet);
      pet.classList.add('singing'); // mouth wide open
      const from = b.getBoundingClientRect();
      const to = pet.getBoundingClientRect();
      b.classList.add('flying'); // just the candy, without its card
      const fly = b.animate([
        { transform: 'none' },
        { transform: `translate(${to.left + to.width / 2 - from.left - from.width / 2}px, ${to.top + to.height * 0.72 - from.top - from.height / 2}px) scale(.25)` },
      ], { duration: 520, easing: 'cubic-bezier(.4,-.2,.7,1)', fill: 'forwards' });
      fly.onfinish = () => {
        if (!wrap.isConnected) return;
        b.style.visibility = 'hidden';
        pet.classList.remove('singing');
        makeFace(pet, 'joy', 'chew');
        replay(pet, 'm-chew');
        sparkle(to.left + to.width / 2, to.top + to.height * 0.6);
        const how = outOfHat('candy', ['yum', 'sour', ...TREATED]);
        if (how === 'yum') { // chews and says so
          bubbleSound();
          sayLine('yum');
          afterVoice(pet, 1700, 3500, () => round(700));
          return;
        }
        sfx.munch();
        later(pet, () => react(pet, how, () => round(700)), 700);
      };
    });
    return b;
  };

  makeTappable(pet, () => { if (busy) return false; makeFace(pet); ask(); });
  wrap.append(pet, tray);
  $screen.appendChild(wrap);
  round(1500); // the game's own name is being spoken first
}
