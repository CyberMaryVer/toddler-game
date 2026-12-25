/* Игралочка · Playtime — toddler mini-games.
   No dependencies, works from file:// or any static server.

   Asset fallback rules:
   - a .wav shorter than 0.15 s is a placeholder → the device voice (speechSynthesis) speaks instead;
   - an image 8×8 px or smaller (or missing) is a placeholder → the drawing from things.js
     (fruits, toys, food) or the emoji is shown instead.
   Drop real files into assets/ with the same names and they take over automatically. */
'use strict';

const state = {
  lang: (localStorage.getItem('tg-lang') === 'en') ? 'en' : 'ru',
  screen: 'home',
  world: localStorage.getItem('tg-world') || 'monsters',
  sayGames: localStorage.getItem('tg-say-games') === '1', // off until a parent switches it on
};

const T = {
  appTitle: { ru: 'Игралочка', en: 'Playtime' },
  games: {
    letters: { ru: 'Буквы',    en: 'Letters', tint: '#ffb8cc' },
    numbers: { ru: 'Цифры',    en: 'Numbers', tint: '#a9ecbe' },
    animals: { ru: 'Животные', en: 'Animals', tint: '#ffd394' },
    family:  { ru: 'Семья',    en: 'Family', tint: '#cbbdff' },
    colors:  { ru: 'Цвета',    en: 'Colors', tint: '#a6d8ff' },
    shapes:  { ru: 'Фигуры',   en: 'Shapes', tint: '#ffe680' },
    weather:   { ru: 'Погода',    en: 'Weather', tint: '#a9ddff' },
    fruits:    { ru: 'Фрукты',    en: 'Fruits', tint: '#ffbfab' },
    toys:      { ru: 'Игрушки',   en: 'Toys', tint: '#ffc9e3' },
    transport: { ru: 'Транспорт', en: 'Transport', tint: '#9fe8cc' },
    food:      { ru: 'Еда',       en: 'Food', tint: '#ffdf9e' },
    emotions:  { ru: 'Эмоции',    en: 'Emotions', tint: '#e4bdff' },
    peekaboo:  { ru: 'Ку-ку!',    en: 'Peekaboo', tint: '#ffb9d5' },
    bubbles:   { ru: 'Пузырики',  en: 'Bubbles', tint: '#b3e8ff' },
    coloring:  { ru: 'Раскраска', en: 'Coloring', tint: '#c9f5a5' },
    drawing:   { ru: 'Рисовалка', en: 'Drawing', tint: '#b9d4ff' },
    find:      { ru: 'Найди!',    en: 'Find it!',  icon: () => findIcon(),             tint: '#aef0c3' },
    pages:     { ru: 'Картинки',  en: 'Pictures', icon: () => pagesIcon(), tint: '#ffe1a0' },
    fashion:   { ru: 'Модница',   en: 'Dress up',  icon: () => fashionIcon(),          tint: '#ffc4e1' },
    mirror:    { ru: 'Зеркальце', en: 'Mirror',   icon: () => mirrorIcon(),           tint: '#bfe3ff' },
    puzzle:    { ru: 'Пазл',      en: 'Puzzle', tint: '#d4c3ff' },
    feeding:   { ru: 'Покорми!',  en: 'Feed me!', tint: '#ffd2a8' },
    maker:     { ru: 'Мой монстрик', en: 'My monster', icon: () => monsterSVG(myMonster()),   tint: '#d9ccff' },
    choir:     { ru: 'Песенки',   en: 'Sing!',     icon: () => monsterSVG(CHOIR_MONSTER), tint: '#ffe28a' },
    chat:      { ru: 'Поболтаем!', en: "Let's chat!", icon: () => chatIcon(),             tint: '#c4f0b5' },
    teeth:     { ru: 'Чистим зубки', en: 'Brush teeth', icon: () => teethIcon(),          tint: '#ffc9dd' },
    rides:     { ru: 'Поехали!',  en: "Let's go!", icon: () => rideIcon(),             tint: '#a9dcff' },
    rain:      { ru: 'Дождик',    en: 'Rain',     tint: '#a4e4ff' },
    tower:     { ru: 'Башня',     en: 'Tower',    tint: '#ffe2ac' },
    bedtime:   { ru: 'Бай-бай',   en: 'Bedtime',  tint: '#c9c3ff' },
    tree:      { ru: 'Наряди ёлку', en: 'Dress the tree', tint: '#bfe0ff' },
    window:    { ru: 'Окошко',    en: 'Frosty window', tint: '#bce8ff' },
    surprise:  { ru: 'Сюрприз!',  en: 'Surprise!', tint: '#ffe0b2' },
    snowman:   { ru: 'Снеговик',  en: 'Snowman',  tint: '#c6efff' },
    yum:       { ru: 'Ням-ням',   en: 'Yum-yum',   icon: () => monsterSVG(YUM_MONSTER),   tint: '#b6ecff' },
  },
};

/* the home screen is split into picture tabs, so every choice fits on one screen */
const WORLDS = [
  { id: 'monsters', ru: 'Монстрики', en: 'Monsters', icon: () => monsterSVG(CHOIR_MONSTER), tint: '#cdbcff',
    games: ['maker', 'choir', 'yum', 'chat', 'teeth', 'bedtime'] },
  { id: 'play',  ru: 'Играть',   en: 'Play', tint: '#ffb3cd',
    games: ['peekaboo', 'bubbles', 'feeding', 'rides', 'find', 'puzzle', 'rain', 'tower'] },
  { id: 'art',   ru: 'Рисовать', en: 'Draw', tint: '#bdf0a0',
    games: ['coloring', 'pages', 'drawing', 'fashion', 'mirror'] },
  { id: 'words', ru: 'Слова',    en: 'Words', tint: '#ffd394',
    games: ['animals', 'family', 'fruits', 'food', 'toys', 'transport'] },
  { id: 'learn', ru: 'Учиться',  en: 'Learn', tint: '#a6d8ff',
    games: ['letters', 'numbers', 'colors', 'shapes', 'weather', 'emotions'] },
  { id: 'newyear', ru: 'Новый год', en: 'New Year', tint: '#a5eadb',
    games: ['tree', 'window', 'surprise', 'snowman'] },
];
// a game added to T.games but not to a world must still be reachable
Object.keys(T.games).filter((g) => !WORLDS.some((w) => w.games.includes(g)))
  .forEach((g) => WORLDS[WORLDS.length - 1].games.push(g));

const PALETTE = ['#ff6b6b', '#ffa94d', '#fab005', '#69db7c', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac'];

const $screen = document.getElementById('screen');
const $title = document.getElementById('screenTitle');
const $homeBtn = document.getElementById('homeBtn');
const $gearBtn = document.getElementById('gearBtn');
$homeBtn.innerHTML = iconSVG('home');
$gearBtn.innerHTML = iconSVG('gear');

/* ---------- tiny helpers ---------- */

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};
const pad2 = (n) => String(n).padStart(2, '0');

/* (re)start a one-shot CSS animation class; a leftover one would mask it */
const ONE_SHOT = ['pop-anim', 'nudge', 'm-hop', 'm-enter', 'm-nope', 'm-chew', 'boing', 'm-sour', 'giggle',
  'm-sway', 'm-beats', 'm-hops', 'm-dance', 'm-lean', 'm-puffs', 'm-shake', 'm-hic', 'm-sneeze', 'm-burp', 'm-full', 'm-tilt', 'm-brr'];
function replay(node, cls) {
  node.classList.remove(...ONE_SHOT);
  void node.offsetWidth;
  node.classList.add(cls);
  node.addEventListener('animationend', function done(e) {
    if (e.target !== node) return; // bubbled up from a child
    node.removeEventListener('animationend', done);
    node.classList.remove(cls);
  });
}

/* ---------- audio: recorded files + device-voice fallback ---------- */

/* One player for all recordings: iPhones allow sound per player, and only after a
   finished tap — so the one that has spoken once may speak at any moment later
   (an animal out of a bubble, a finished picture). */
const voice = new Audio();
voice.preload = 'auto';
const broken = new Set(); // files that failed to load
voice.addEventListener('error', () => broken.add(voice.getAttribute('src')));
function getAudio(src) {
  if (voice.getAttribute('src') !== src) voice.src = src;
  return voice;
}
document.addEventListener('pointerup', () => {
  if (voice.paused) voice.load();
  // an iPhone's device voice, too, must be started once by a finger: a game's first phrase comes by itself
  if (window.speechSynthesis && /Apple/.test(navigator.vendor)) {
    const hush = new SpeechSynthesisUtterance('.');
    hush.volume = 0;
    speechSynthesis.speak(hush);
  }
}, { once: true });
document.addEventListener('pointerup', () => audioCtx()); // …and the synthesised sounds likewise

let voices = [];
function refreshVoices() {
  if (window.speechSynthesis) voices = speechSynthesis.getVoices();
}
refreshVoices();
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = refreshVoices;

let said = null; // what the device voice is saying: { at, heard }
function speak(text, lang) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const mine = said = { at: Date.now(), heard: false };
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'ru' ? 'ru-RU' : 'en-US';
  const v = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(lang));
  if (v) u.voice = v;
  u.rate = 0.85;
  u.pitch = 1.1;
  u.onstart = () => { mine.heard = true; };
  u.onend = () => {
    if (said === mine) said = null;
    hideBig();
  };
  speechSynthesis.speak(u);
}

let currentAudio = null;
let voiceTurn = 0; // whose turn it is to speak; stale play() results are ignored
function stopAllSound() {
  voiceTurn++;
  humming.forEach((v) => v.stop());
  humming.clear();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  said = null;
  if (window.speechSynthesis) speechSynthesis.cancel();
}

/* A game's phrases are fetched while the child is still looking around, so the voice
   answers a tap at once, also over a slow network. */
const ready = new Map();  // address of a recording -> its copy in memory
const shapes = new Map(); // address of a recording or of its copy -> how loud it is, 50 values a second
let voiceQueue = [], fetching = false; // the next one first; a new screen empties it
async function warmVoices(srcs) {
  voiceQueue = [...srcs, ...voiceQueue];
  if (fetching) return;
  fetching = true;
  while (voiceQueue.length) {
    if (currentAudio && !currentAudio.paused && currentAudio.readyState < 3) { // the phrase of this moment is on its way: it has the network for itself
      await new Promise((go) => setTimeout(go, 120));
      continue;
    }
    const src = voiceQueue.shift(), from = ownVoice.get(src) || src;
    if (ready.has(from)) continue;
    try {
      const r = await fetch(from);
      if (!r.ok) continue;
      const blob = await r.blob(), url = from.startsWith('blob:') ? from : URL.createObjectURL(blob);
      const shape = voiceShape(await blob.arrayBuffer());
      shapes.set(from, shape).set(url, shape);
      ready.set(from, url);
    } catch (e) { voiceQueue = []; /* opened as a file, or no network: it plays from its own address */ }
  }
  fetching = false;
}
function voiceShape(buf) { // a 16-bit wav -> 0…1 for every 20 ms; null for anything else
  const d = new DataView(buf), tag = (o) => String.fromCharCode(...new Uint8Array(buf, o, 4));
  if (buf.byteLength < 44 || tag(0) !== 'RIFF') return null;
  let step = 0, block = 2;
  for (let o = 12; o + 8 <= buf.byteLength; o += 8 + d.getUint32(o + 4, true) + (d.getUint32(o + 4, true) & 1)) {
    if (tag(o) === 'fmt ') {
      if (d.getUint16(o + 8, true) !== 1 || d.getUint16(o + 22, true) !== 16) return null;
      block = d.getUint16(o + 20, true);
      step = Math.round(d.getUint32(o + 12, true) / 50) * block;
    } else if (tag(o) === 'data' && step) {
      const end = Math.min(buf.byteLength, o + 8 + d.getUint32(o + 4, true)) - block, out = [];
      for (let at = o + 8; at < end; at += step) {
        let sum = 0, n = 0;
        for (let i = at; i < Math.min(at + step, end); i += block) { sum += d.getInt16(i, true) ** 2; n++; }
        out.push(Math.sqrt(sum / n));
      }
      const top = Math.max(...out) || 1;
      return out.map((x) => x / top);
    }
  }
  return null;
}
/* how wide a mouth is open for what is heard at this very moment, 0…1 */
function voiceLoudness() {
  const chatter = 0.35 + 0.6 * Math.abs(Math.sin(performance.now() / 95)); // for a voice whose shape is not known
  if (currentAudio) {
    const a = currentAudio, t = a.currentTime - 0.04; // the speaker is a little behind the clock
    if (a.paused || a.ended || t <= 0) return 0;
    const shape = shapes.get(a.getAttribute('src'));
    if (shape) return shape[Math.floor(t * 50)] || 0;
    return t > 0.12 && t < a.duration - 0.3 ? chatter : 0; // a recording begins and ends with a little silence
  }
  return said && speechSynthesis.speaking && (said.heard || Date.now() - said.at > 2500) ? chatter : 0;
}

/* Play the recorded file; if it is still the silent placeholder (or broken/not
   ready), speak `ttsText` with the device voice instead (or call it, if it is a function). */
function playVoice(src, ttsText, ttsLang) {
  stopAllSound();
  if (document.hidden) return;
  const own = ownVoice.get(src);
  const key = own || src, from = ready.get(key) || key;
  const a = getAudio(from);
  const spare = () => { if (typeof ttsText === 'function') ttsText(); else speak(ttsText, ttsLang); };
  const failed = () => {
    if (from !== key) { // only the copy in memory is gone (an iPhone after a long pause): the recording itself is still there
      ready.delete(key);
      playVoice(src, ttsText, ttsLang);
      return;
    }
    if (!own) { spare(); return; }
    ownVoice.delete(src); // the parent's recording is gone: back to the built-in voice
    playVoice(src, ttsText, ttsLang);
  };

  if (broken.has(from) || a.error) {
    failed();
    return;
  }

  currentAudio = a;
  a.currentTime = 0;
  const turn = voiceTurn;
  a.play().then(() => {
    if (turn === voiceTurn && isFinite(a.duration) && a.duration < 0.15) {
      a.pause();
      currentAudio = null;
      spare();
    }
  }).catch(() => {
    // play() also rejects when a newer sound interrupts it — then stay silent
    if (turn !== voiceTurn) return;
    currentAudio = null; // a broken file must not look like one that is still playing
    if (a.error) failed(); else spare();
  });
}

/* names of worlds are spoken: children this age can't read. Names of games: only if a
   parent has switched them on (parent panel) */
function sayName(id, names) {
  playVoice(`assets/ui/${state.lang}_${id}.wav`, names[state.lang], state.lang);
}

/* short synthesized "pop" on every tap (no asset needed).
   Rate-limited: rapid taps across different tiles layer at most ~5 pops/sec
   instead of a machine-gun burst (sounds may overlap, never machine-gun). */
let actx = null;
function audioCtx() {
  if (document.hidden) return null; // nobody is looking: no new sounds
  try {
    // iPhone: play like the recorded voices do, even with the ringer switch on silent
    if (!actx && navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch (e) { /* not supported → system default */ }
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state !== 'running') { // 'suspended', or 'interrupted' on iOS after a lock or a call
      const woken = actx.resume();
      if (woken && woken.catch) woken.catch(() => { /* needs a tap first */ });
    }
  } catch (e) { /* no Web Audio → silent */ }
  return actx;
}
let lastPopAt = 0;
function popSound() {
  const nowMs = Date.now();
  if (nowMs - lastPopAt < 180) return;
  lastPopAt = nowMs;
  try {
    audioCtx();
    const t = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(700 + Math.random() * 300, t);
    o.frequency.exponentialRampToValueAtTime(1500, t + 0.09);
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + 0.14);
  } catch (e) { /* sound is a bonus, never break the game */ }
}

function bubbleSound() {
  try {
    audioCtx();
    const t = actx.currentTime;
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(320 + Math.random() * 240, t);
    o.frequency.exponentialRampToValueAtTime(90, t + 0.12);
    g.gain.setValueAtTime(0.16, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    o.connect(g).connect(actx.destination);
    o.start(t);
    o.stop(t + 0.15);
  } catch (e) { /* sound is a bonus */ }
}

/* ---------- visual feedback ---------- */

function sparkle(x, y) {
  if (document.getElementsByClassName('spark').length >= 18) return; // mashing with ten fingers
  const chars = ['✨', '⭐', '💫', '🌟'];
  for (let i = 0; i < 6; i++) {
    const s = el('span', 'spark', chars[Math.floor(Math.random() * chars.length)]);
    s.style.left = x + 'px';
    s.style.top = y + 'px';
    s.style.setProperty('--dx', (Math.random() * 160 - 80).toFixed(0) + 'px');
    s.style.setProperty('--dy', (-40 - Math.random() * 120).toFixed(0) + 'px');
    document.body.appendChild(s);
    s.addEventListener('animationend', () => s.remove());
  }
}

let bigHideTime = 0;
/* The pop-up stays as long as its sound is really playing — recorded audio and
   device-voice speech are polled; 1.1 s minimum display either way. */
function hideBig() {
  clearTimeout(bigTimer);
  const o = document.getElementById('bigOverlay');
  if (o.hidden) return;
  if (voiceBusy() || Date.now() < bigHideTime) {
    bigTimer = setTimeout(hideBig, 200);
    return;
  }
  o.classList.add('hide');
  setTimeout(() => {
    if (o.classList.contains('hide')) {
      o.hidden = true;
      o.classList.remove('show', 'hide');
      freezeInput(HOLDOVER_FREEZE); // mid-mash taps must not instantly hit the tiles underneath
    }
  }, 240);
}

function closeBig() { // at once, without the fade
  clearTimeout(bigTimer);
  const o = document.getElementById('bigOverlay');
  o.hidden = true;
  o.classList.remove('show', 'hide');
}

let bigTimer = null;
let bigShownAt = 0; // taps in the first moments after opening must not close it
const BIG_IMG_HOLD = 10000; // picture pop-ups linger 10 s (tap to close sooner)
function showBig(node, holdMs) {
  const hold = holdMs || 1100;
  bigShownAt = Date.now();
  const o = document.getElementById('bigOverlay');
  o.innerHTML = '';
  o.appendChild(node);
  o.hidden = false;
  o.classList.remove('show', 'hide');
  void o.offsetWidth; // restart the pop-in animation
  o.classList.add('show');

  bigHideTime = Date.now() + hold;
  clearTimeout(bigTimer);
  bigTimer = setTimeout(hideBig, hold);
}

/* Toddler-proof tapping (Sesame Workshop best practices; Hourcade CHI'15):
   toddlers mash the same spot many times per second, keep tapping where things
   USED to be after a screen change, and rest extra fingers on the screen.
   Rules: debounce ACTIONS, never FEEDBACK — a blocked tap still squishes and
   sparkles (kids read "nothing happened" as "app is broken"), but the
   consequence (sound restart, pop-up, navigation) fires at most once per
   TAP_COOLDOWN per element, and everything is frozen briefly after transitions. */
const TAP_COOLDOWN = 700;   // ms: same element acts at most once per this window
const HOLDOVER_FREEZE = 350; // ms: actions frozen after a screen change / pop-up close
let inputFreezeUntil = 0;
let lastTransition = 0; // touches that began before it belong to what was on screen then
function freezeInput(ms) {
  lastTransition = Date.now();
  inputFreezeUntil = Math.max(inputFreezeUntil, lastTransition + ms);
}

function fireTap(btn, e, onTap) {
  btn.classList.remove('pop-anim');
  void btn.offsetWidth;
  btn.classList.add('pop-anim');
  const r = btn.getBoundingClientRect();
  sparkle(e.clientX || r.left + r.width / 2, e.clientY || r.top + r.height / 2);
  const now = Date.now();
  if (now < inputFreezeUntil) return;                              // holdover tap after a transition
  if (btn._lastFire && now - btn._lastFire < TAP_COOLDOWN) return; // rapid re-tap on the same element
  // a gesture that started before the pop-up opened must not steal/replace it
  // (e.g. a second resting finger releasing while the picture is on screen)
  const ov = document.getElementById('bigOverlay');
  if (ov && !ov.hidden) return;
  const prev = btn._lastFire;
  btn._lastFire = now;
  // handlers return false for guarded no-ops (locked memory card, already-open
  // door, eaten food): refund the cooldown and skip the success feedback, so
  // the very next legitimate tap on that element still works
  if (onTap() === false) { btn._lastFire = prev; return; }
  if (navigator.vibrate) navigator.vibrate(12); // gentle haptic tick on Android
  popSound();
}

/* Fire on release, but only for a real tap — if the finger moves (a scroll) or
   the browser cancels the gesture, do nothing. This lets the page scroll
   normally on touch instead of opening whatever is under the finger.
   26px ≈ 0.5cm+: toddler fingers roll and slide during a "tap" (research on
   children's touch says several times the adult 8dp slop), so a wobbly poke
   still counts as a tap while a real scroll still scrolls. */
const TAP_MOVE = 26;
function makeTappable(btn, onTap, slop = TAP_MOVE) { // more slop where nothing scrolls or swipes
  btn.type = 'button';
  let sx = 0, sy = 0, active = false, moved = false, activeId = null, downAt = 0;

  const onMove = (e) => {
    if (!active || e.pointerId !== activeId) return;
    if (Math.abs(e.clientX - sx) > slop || Math.abs(e.clientY - sy) > slop) {
      moved = true;
      cleanup();
    }
  };
  const onUp = (e) => {
    if (!active || e.pointerId !== activeId) return;
    const wasTap = !moved;
    cleanup();
    // a finger resting since before the change must not open a second game on release
    if (wasTap && downAt >= lastTransition) fireTap(btn, e, onTap);
  };
  const onCancel = (e) => { if (e.pointerId === activeId) cleanup(); };
  function cleanup() {
    active = false;
    activeId = null;
    document.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerup', onUp);
    document.removeEventListener('pointercancel', onCancel);
  }

  btn.addEventListener('pointerdown', (e) => {
    if (active) return; // a second finger must not corrupt the first touch
    active = true;
    moved = false;
    activeId = e.pointerId;
    downAt = Date.now();
    sx = e.clientX;
    sy = e.clientY;
    // listen on document so we still get the release if the finger drifts off
    document.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerup', onUp);
    document.addEventListener('pointercancel', onCancel);
  });
}

/* Warm the cache for a pop-up image so tapping shows it instantly instead of
   flashing the emoji/swatch first while it loads. */
/* ---------- image manifest: which pop-up pictures exist, incl. variants ----------
   assets/manifest.json lists <key>_photo(.jpg) files per category — up to 5
   alternative pictures per word. Built by tools/build_manifest.py and rebuilt
   by the editor server after every save. */
let MANIFEST = null;
const lastVariant = new Map();

function variantSrcs(cat, key) {
  const files = MANIFEST && MANIFEST[cat] && MANIFEST[cat][key];
  if (files && files.length) return files.map((f) => `assets/${cat}/${f}`);
  // manifest not loaded (yet) — try the common single-photo names directly
  return [`assets/${cat}/${key}_photo.jpg`, `assets/${cat}/${key}_photo.png`];
}

/* random variant per tap, never the same one twice in a row */
function pickVariant(cat, key) {
  const srcs = variantSrcs(cat, key);
  if (srcs.length <= 1) return srcs;
  const id = cat + '/' + key;
  let pick;
  do { pick = srcs[Math.floor(Math.random() * srcs.length)]; } while (pick === lastVariant.get(id));
  lastVariant.set(id, pick);
  return [pick, ...srcs.filter((s) => s !== pick)]; // chosen first, rest as fallback
}

function warmVariants(cat, key) { variantSrcs(cat, key).forEach(warm); }

const preloadCache = new Map();
function warm(url) {
  if (!url || preloadCache.has(url)) return;
  preloadCache.set(url, null); // reserve so we only queue once
  const load = () => {
    const img = new Image();
    img.decoding = 'async';
    img.src = url;
    preloadCache.set(url, img);
  };
  // warm during idle time so it never competes with painting or scrolling
  if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 2000 });
  else setTimeout(load, 300);
}

/* image with automatic fallback. `src` may be one path or an ordered list of
   candidates — the first that is a real image (not a <=8px placeholder and not
   missing) wins; if none qualify, the fallback stays. `fallback` is an emoji
   string (most games) or a DOM node (colors use their swatch). */
function imgOrEmoji(src, fallback, fit) {
  const srcs = Array.isArray(src) ? src.slice() : [src];
  const wrap = el('div', 'imgwrap' + (fit === 'cover' ? ' fit-cover' : ''));
  const fb = (typeof fallback === 'string') ? el('div', 'emoji', fallback) : fallback;
  fb.classList.add('fallback');
  wrap.appendChild(fb);
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  let i = 0;
  const tryNext = () => { if (i < srcs.length) img.src = srcs[i++]; };
  const decide = () => {
    if (img.naturalWidth > 8) wrap.classList.add('has-img');
    else tryNext(); // this one is a placeholder — fall through to the next candidate
  };
  img.addEventListener('load', decide);
  img.addEventListener('error', tryNext);
  tryNext();
  if (img.complete && img.naturalWidth) decide();
  wrap.appendChild(img);
  return wrap;
}

/* fruits, toys and food are drawn in the monsters' style; other topics have their emoji */
const drawnOrEmoji = (topic, item) =>
  (DRAWN_TOPICS.includes(topic) ? el('div', 'art', thingSVG(item)) : item.emoji);

/* ---------- one-screen layout ----------
   Under-3s don't look for things below the fold, so nothing scrolls: tiles are
   sized to the free space, and long lists are turned like pages. */

let relayout = null;    // current screen's re-fit, called when the viewport changes
let leaveScreen = null; // current screen's cleanup, called before the next one renders
let idleHint = null;    // current screen's most useful thing to touch next, or null for any

const TILE_GAP = 12;

/* biggest tiles for n items in W×H; ratio = preferred height / width */
function fitTiles(n, W, H, ratio = 1) {
  let best = { side: 0 };
  for (let cols = 1; cols <= n; cols++) {
    const rows = Math.ceil(n / cols);
    const cw = (W - TILE_GAP * (cols - 1)) / cols;
    const ch = (H - TILE_GAP * (rows - 1)) / rows;
    const side = Math.min(cw, ch / ratio);
    if (side > best.side) {
      best = { side, cols, w: Math.min(cw, side * 1.25), h: Math.min(ch, side * ratio * 1.25) };
    }
  }
  return best;
}

function applyTiles(box, f) {
  box.style.setProperty('--s', Math.floor(f.side) + 'px');
  box.style.setProperty('--w', Math.floor(f.w) + 'px');
  box.style.setProperty('--h', Math.floor(f.h) + 'px');
  // exactly f.cols per row; an incomplete last row is centred by flexbox
  box.style.maxWidth = Math.ceil(f.cols * Math.floor(f.w) + (f.cols - 1) * TILE_GAP) + 'px';
}

function sizeTiles(box, n, H, ratio) {
  applyTiles(box, fitTiles(n, box.parentElement.clientWidth, H, ratio));
}

/* a fixed set of tiles filling the screen (doors, cards) */
function tileScreen(cls, n, ratio) {
  const wrap = el('div', 'fill');
  const box = el('div', 'tiles ' + cls);
  wrap.appendChild(box);
  $screen.appendChild(wrap);
  relayout = () => sizeTiles(box, n, wrap.clientHeight, ratio);
  relayout();
  return box;
}

const PAGE_NAV_H = 84;
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* a list of picture tiles, split into pages when they would get smaller than
   minSide; pages turn with big arrows or a swipe and wrap around, so an arrow
   never does nothing */
function pagedTiles(cls, items, makeTile, minSide) {
  const wrap = el('div', 'pager fill');
  const box = el('div', 'tiles ' + cls);
  const nav = el('div', 'pager-nav');
  const dots = el('div', 'pager-dots');
  const back = el('button', 'pager-btn', ARROW);
  const fwd = el('button', 'pager-btn pager-fwd', ARROW);
  back.setAttribute('aria-label', 'Previous');
  fwd.setAttribute('aria-label', 'Next');
  nav.append(back, dots, fwd);
  wrap.append(box, nav);
  $screen.appendChild(wrap);

  let first = 0;       // index of the first item shown — survives a re-fit
  let per = items.length;
  let pages = 1;

  const show = () => {
    const page = Math.floor(first / per);
    box.innerHTML = '';
    items.slice(page * per, (page + 1) * per).forEach((it, i) => box.appendChild(makeTile(it, page * per + i)));
    dots.innerHTML = '';
    for (let p = 0; p < pages; p++) dots.appendChild(el('span', p === page ? 'on' : ''));
  };
  const turn = (dir) => {
    if (pages < 2) return false;
    first = ((Math.floor(first / per) + dir + pages) % pages) * per;
    show();
    freezeInput(HOLDOVER_FREEZE); // the tile that was here is a different one now
  };

  makeTappable(back, () => turn(-1));
  makeTappable(fwd, () => turn(1));
  onSwipe(wrap, turn);

  const plan = (W, H) => {
    const all = fitTiles(items.length, W, H);
    if (all.side >= minSide) return { ...all, per: items.length };
    let best = null;
    for (let n = items.length - 1; n >= 1; n--) {
      const f = fitTiles(n, W, H - PAGE_NAV_H);
      if (n % f.cols) continue; // full rows only
      if (f.side >= minSide) return { ...f, per: n };
      if (!best || f.side > best.side) best = { ...f, per: n };
    }
    return best; // very low viewport: as large as it gets
  };
  relayout = () => {
    const fit = plan(wrap.clientWidth, wrap.clientHeight);
    per = fit.per;
    pages = Math.ceil(items.length / per);
    nav.hidden = pages < 2;
    applyTiles(box, fit);
    show();
  };
  relayout();
}

/* card label; --len (longest word) lets the stylesheet shrink it to the card */
function caption(text) {
  const c = el('div', 'caption', text);
  c.style.setProperty('--len', Math.max(...text.split(' ').map((w) => w.length)));
  return c;
}

function onSwipe(node, run) {
  let x = 0, y = 0, id = null;
  node.addEventListener('pointerdown', (e) => { if (e.isPrimary) { id = e.pointerId; x = e.clientX; y = e.clientY; } });
  node.addEventListener('pointerup', (e) => {
    if (e.pointerId !== id) return;
    id = null;
    const dx = e.clientX - x;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.clientY - y) * 1.3) run(dx < 0 ? 1 : -1);
  });
}

/* ---------- screens ---------- */

const iconOf = (o, id) => (o.icon ? o.icon() : iconSVG(id, state.lang)); // a monster of its own, or a picture from icons.js

function renderHome() {
  const wrap = el('div', 'home fill');
  const tabs = el('div', 'worlds');
  const box = el('div', 'tiles');
  let world = WORLDS.find((w) => w.id === state.world) || WORLDS[0];

  const showWorld = () => {
    document.body.style.setProperty('--sky', world.tint);
    tabs.querySelectorAll('.world').forEach((t) => t.classList.toggle('selected', t.dataset.world === world.id));
    box.innerHTML = '';
    world.games.forEach((id) => {
      const game = T.games[id];
      const b = el('button', 'tile home-card');
      b.dataset.game = id;
      b.style.background = game.tint;
      b.appendChild(el('div', 'home-icon', iconOf(game, id)));
      b.appendChild(el('div', 'home-label', game[state.lang]));
      makeTappable(b, () => { go(id); if (state.sayGames) sayName(id, game); });
      box.appendChild(b);
    });
    relayout();
  };
  const open = (w) => {
    world = w;
    state.world = w.id;
    localStorage.setItem('tg-world', w.id);
    showWorld();
    sayName('world_' + w.id, w);
    freezeInput(HOLDOVER_FREEZE);
  };

  WORLDS.forEach((w) => {
    const t = el('button', 'world', iconOf(w, 'w_' + w.id));
    t.dataset.world = w.id;
    t.style.background = w.tint;
    t.setAttribute('aria-label', w[state.lang]);
    makeTappable(t, () => { if (w === world) sayName('world_' + w.id, w); else open(w); });
    tabs.appendChild(t);
  });

  wrap.append(tabs, box);
  $screen.appendChild(wrap);
  onSwipe(wrap, (dir) => open(WORLDS[(WORLDS.indexOf(world) + dir + WORLDS.length) % WORLDS.length]));
  relayout = () => sizeTiles(box, world.games.length, wrap.clientHeight - tabs.offsetHeight - 14);
  showWorld();
}

function renderLetters() {
  const ru = state.lang === 'ru';
  const list = ru ? DATA.lettersRu : DATA.lettersEn;
  pagedTiles('letters', list, (item, i) => {
    const ch = ru ? item[0] : item;
    const src = ru
      ? `assets/letters/ru/${pad2(i + 1)}_${item[1]}.wav`
      : `assets/letters/en/${item.toLowerCase()}.wav`;
    const say = ru ? item[2] : item;
    const hue = (i * 29) % 360;
    const b = el('button', 'tile letter-tile');
    b.dataset.letter = ch;
    b.style.background = `hsl(${hue} 85% 86%)`;
    b.style.color = `hsl(${hue} 60% 30%)`;
    b.textContent = ch;
    makeTappable(b, () => {
      playVoice(src, say, state.lang);
      const big = el('div', 'big-char', ch);
      big.style.color = `hsl(${hue} 70% 45%)`;
      showBig(big);
    });
    return b;
  }, 72);
}

function renderNumbers() {
  pagedTiles('numbers', DATA.numbers, (w, i) => {
    const n = i + 1;
    const accent = PALETTE[i % PALETTE.length];
    const b = el('button', 'tile number-tile');
    b.dataset.number = n;
    b.style.color = accent;
    b.appendChild(el('div', 'num', String(n)));
    const pips = el('div', 'pips');
    for (let k = 0; k < n; k++) pips.appendChild(el('span', 'pip'));
    b.appendChild(pips);
    makeTappable(b, () => {
      playVoice(`assets/numbers/${state.lang}_${pad2(n)}.wav`, w[state.lang], state.lang);
      const big = el('div', 'big-char', String(n));
      big.style.color = accent;
      showBig(big);
    });
    return b;
  }, 92);
}

function renderAnimals() {
  pagedTiles('cards', DATA.animals, (a) => {
    const b = el('button', 'tile card');
    b.dataset.animal = a.key;
    b.style.background = '#ffffff';
    b.appendChild(imgOrEmoji(`assets/animals/${a.key}.png`, a.emoji));
    b.appendChild(caption(a[state.lang]));
    makeTappable(b, () => {
      playVoice(`assets/animals/${a.key}.wav`, state.lang === 'ru' ? a.ruSay : a.enSay, state.lang);
      showBig(imgOrEmoji(pickVariant('animals', a.key), a.emoji), BIG_IMG_HOLD);
    });
    warmVariants('animals', a.key);
    return b;
  }, 132);
}

function renderFamily() {
  pagedTiles('cards', DATA.family, (p) => {
    const b = el('button', 'tile card');
    b.dataset.person = p.key;
    b.style.background = '#ffffff';
    b.appendChild(imgOrEmoji(famUrl(`${p.key}.png`), p.emoji, 'cover'));
    b.appendChild(caption(p.ru));
    makeTappable(b, () => {
      playVoice(famUrl(`${p.key}.wav`), p.ru, 'ru');
      showBig(imgOrEmoji(famUrl(`${p.key}.jpeg`), p.emoji, 'cover'), BIG_IMG_HOLD);
    });
    warm(famUrl(`${p.key}.jpeg`));
    return b;
  }, 132);
}

function renderColors() {
  pagedTiles('cards', DATA.colors, (c) => {
    const b = el('button', 'tile card color-card');
    b.dataset.color = c.key;
    const swatch = el('div', 'swatch' + (c.light ? ' swatch-light' : ''));
    swatch.style.background = c.hex;
    b.appendChild(swatch);
    b.appendChild(caption(c[state.lang]));
    makeTappable(b, () => {
      playVoice(`assets/colors/${state.lang}_${c.key}.wav`, c[state.lang], state.lang);
      const big = el('div', 'big-swatch' + (c.light ? ' swatch-light' : ''));
      big.style.background = c.hex;
      // show a saved picture on click if there is one, otherwise the big swatch
      showBig(imgOrEmoji(pickVariant('colors', c.key), big), BIG_IMG_HOLD);
    });
    warmVariants('colors', c.key);
    return b;
  }, 132);
}

function shapeSVG(key, color) {
  const starPoints = (cx, cy, R, r) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rad = i % 2 ? r : R;
      pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
    }
    return pts.join(' ');
  };
  const bodies = {
    circle: '<circle cx="50" cy="50" r="38"/>',
    square: '<rect x="14" y="14" width="72" height="72" rx="10"/>',
    triangle: '<polygon points="50,12 90,84 10,84"/>',
    star: `<polygon points="${starPoints(50, 53, 42, 19)}"/>`,
    heart: '<path d="M50 86 C 22 64, 10 46, 10 31 C 10 18, 20 10, 31 10 C 39 10, 46 14, 50 22 C 54 14, 61 10, 69 10 C 80 10, 90 18, 90 31 C 90 46, 78 64, 50 86 Z"/>',
    oval: '<ellipse cx="50" cy="50" rx="42" ry="27"/>',
    rectangle: '<rect x="8" y="26" width="84" height="48" rx="8"/>',
    diamond: '<polygon points="50,8 90,50 50,92 10,50"/>',
  };
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" fill="${color}" stroke="rgba(0,0,0,.14)" stroke-width="3" stroke-linejoin="round">${bodies[key]}</svg>`;
}

function renderShapes() {
  pagedTiles('cards', DATA.shapes, (s) => {
    const b = el('button', 'tile card shape-card');
    b.dataset.shape = s.key;
    b.appendChild(el('div', 'shape-box', shapeSVG(s.key, s.color)));
    b.appendChild(caption(s[state.lang]));
    makeTappable(b, () => {
      playVoice(`assets/shapes/${state.lang}_${s.key}.wav`, s[state.lang], state.lang);
      // show a saved picture on click if there is one, otherwise the big shape
      showBig(imgOrEmoji(pickVariant('shapes', s.key), el('div', 'big-shape', shapeSVG(s.key, s.color))), BIG_IMG_HOLD);
    });
    warmVariants('shapes', s.key);
    return b;
  }, 132);
}

/* generic picture-vocabulary game: weather, fruits, toys, transport, food, emotions */
function renderVocab(topic) {
  pagedTiles('cards', DATA.topics[topic], (item) => {
    const b = el('button', 'tile card');
    b.dataset.item = item.key;
    b.style.background = '#ffffff';
    b.appendChild(imgOrEmoji(`assets/${topic}/${item.key}.png`, drawnOrEmoji(topic, item)));
    b.appendChild(caption(item[state.lang]));
    makeTappable(b, () => {
      playVoice(`assets/${topic}/${state.lang}_${item.key}.wav`, item[state.lang], state.lang);
      showBig(imgOrEmoji(pickVariant(topic, item.key), drawnOrEmoji(topic, item)), BIG_IMG_HOLD);
    });
    warmVariants(topic, item.key);
    return b;
  }, 132);
}

/* ---------- family pack: private photos & voices imported locally ----------
   The public build ships no family media. A parent exports family-pack.json
   from the editor and imports it here (parent panel); files live in the
   browser's IndexedDB — offline-capable, never on a server. The pack also
   carries the words recorded in the parent's own voice (voice/<path in assets>). */

const familyStore = new Map(); // filename -> object URL
const ownVoice = new Map(); // assets/<path> of a built-in word -> the parent's recording of it

function familyDb() {
  return new Promise((resolve, reject) => {
    const rq = indexedDB.open('igralochka', 1);
    rq.onupgradeneeded = () => rq.result.createObjectStore('family');
    rq.onsuccess = () => resolve(rq.result);
    rq.onerror = () => reject(rq.error);
  });
}

async function loadFamilyPack() {
  try {
    const db = await familyDb();
    const store = db.transaction('family', 'readonly').objectStore('family');
    const keysRq = store.getAllKeys();
    const valsRq = store.getAll();
    await new Promise((resolve, reject) => { valsRq.onsuccess = resolve; valsRq.onerror = reject; });
    ownVoice.clear();
    keysRq.result.forEach((k, i) => {
      const url = URL.createObjectURL(valsRq.result[i]);
      if (k.startsWith('voice/')) ownVoice.set('assets/' + k.slice(6), url);
      else familyStore.set(k, url);
    });
    if (familyStore.size && state.screen === 'family') render();
  } catch (e) { /* no pack yet */ }
  try { Object.entries(JSON.parse(localStorage.getItem('tg-named-text')) || {}).forEach(([p, say]) => namedText.set('assets/' + p, say)); } catch (e) { /* no pack yet */ }
  if (location.hostname.endsWith('github.io')) return; // the public copy has no recordings
  try { // the editor's computer and the Google Cloud copy have the recordings themselves; asked for beside the page, so it works under any address
    for (const w of await (await fetch('words')).json()) {
      if (w.done) ownVoice.set('assets/' + w.path, `my-voice/${w.path}?v=${w.done}`);
      if (w.path.startsWith('friends/') && !namedText.has('assets/' + w.path)) namedText.set('assets/' + w.path, w.say); // with the child's name, if it is known there
    }
  } catch (e) { /* a plain file server, or offline: the pack stays in use */ }
}

async function importFamilyPack(file) {
  const data = JSON.parse(await file.text());
  if (data.kind !== 'igralochka-family-pack' || !data.files) throw new Error('not a family pack');
  const db = await familyDb();
  const names = Object.keys(data.files);
  for (const name of names) {
    const bin = atob(data.files[name]);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const type = name.endsWith('.wav') ? 'audio/wav' : name.endsWith('.png') ? 'image/png' : 'image/jpeg';
    await inFamilyStore(db, (store) => store.put(new Blob([buf], { type }), name));
  }
  if (data.version >= 2) { // a word deleted on the recording page goes back to the built-in voice here too
    await inFamilyStore(db, (store) => {
      store.getAllKeys().onsuccess = (e) => e.target.result
        .filter((k) => k.startsWith('voice/') && !data.files[k]).forEach((k) => store.delete(k));
    });
  }
  const words = names.filter((n) => n.startsWith('voice/')).length;
  const what = state.lang === 'ru' ? `семья: ${names.length - words}, слова: ${words}` : `family: ${names.length - words}, words: ${words}`;
  localStorage.setItem('tg-family-pack', new Date().toISOString().slice(0, 10) + ' · ' + what);
  localStorage.setItem('tg-named-text', JSON.stringify(data.texts || {})); // phrases with the child's name, for the device voice
  await loadFamilyPack();
  return what;
}

function inFamilyStore(db, work) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('family', 'readwrite');
    work(tx.objectStore('family'));
    tx.oncomplete = resolve;
    tx.onerror = tx.onabort = () => reject(tx.error || new Error('storage is full'));
  });
}

/* family asset resolver: imported pack first, server file as fallback */
function famUrl(filename) {
  return familyStore.get(filename) || `assets/family/${filename}`;
}

/* ---------- shared item lookup + voice ---------- */

function findItem(cat, key) {
  if (cat === 'animals') return DATA.animals.find((a) => a.key === key);
  if (cat === 'colors') return DATA.colors.find((c) => c.key === key);
  if (cat === 'shapes') return DATA.shapes.find((s) => s.key === key);
  return (DATA.topics[cat] || []).find((i) => i.key === key);
}

function speakItem(cat, item) {
  if (cat === 'animals') {
    playVoice(`assets/animals/${item.key}.wav`, state.lang === 'ru' ? item.ruSay : item.enSay, state.lang);
  } else {
    playVoice(`assets/${cat}/${state.lang}_${item.key}.wav`, item[state.lang], state.lang);
  }
}

/* ---------- router ---------- */

const RENDERERS = {
  home: renderHome,
  letters: renderLetters,
  numbers: renderNumbers,
  animals: renderAnimals,
  family: renderFamily,
  colors: renderColors,
  shapes: renderShapes,
  peekaboo: renderPeekaboo,
  bubbles: renderBubbles,
  coloring: renderColoring,
  drawing: renderDrawing,
  find: renderFind,
  pages: renderPages,
  fashion: renderFashion,
  mirror: renderMirror,
  puzzle: renderPuzzle,
  feeding: renderFeeding,
  maker: renderMaker,
  choir: renderChoir,
  yum: renderYum,
  chat: renderChat,
  teeth: renderTeeth,
  rides: renderRides,
  rain: renderRain,
  tower: renderTower,
  bedtime: renderBedtime,
  tree: renderTree,
  window: renderWindow,
  surprise: renderSurprise,
  snowman: renderSnowman,
};
for (const topic of Object.keys(DATA.topics)) RENDERERS[topic] = () => renderVocab(topic);

/* history integration: every mini-game is a history entry, so the phone's back
   button (or swipe-back) returns to the home screen instead of leaving the app */
function safeHistory(fn, st, hash) {
  try { history[fn](st, '', hash); } catch (e) { /* file:// etc. */ }
}

function go(screen, fromHistory) {
  stopAllSound();
  state.screen = screen;
  if (!fromHistory && screen !== 'home') safeHistory('pushState', { screen }, '#' + screen);
  render();
}

window.addEventListener('popstate', (e) => {
  stopAllSound();
  const s = e.state && e.state.screen;
  state.screen = (s && RENDERERS[s]) ? s : 'home';
  render();
});

/* free height for a screen, below the top bar */
function screenRoom() {
  const cs = getComputedStyle($screen);
  return window.innerHeight - document.getElementById('topbar').offsetHeight
    - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
}
function setRoom() { $screen.style.setProperty('--room', Math.max(160, Math.floor(screenRoom())) + 'px'); }

/* rotation, browser bars, entering full screen */
let refitTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(refitTimer);
  refitTimer = setTimeout(() => { setRoom(); if (relayout) relayout(); }, 120);
});

function render() {
  if (leaveScreen) leaveScreen();
  leaveScreen = relayout = idleHint = null;
  voiceQueue = [];
  closeBig(); // the phone's back button must not leave the picture lying over the menu
  freezeInput(HOLDOVER_FREEZE); // children keep tapping where the old screen's things were
  $screen.innerHTML = '';
  const home = state.screen === 'home';
  // inside a game the only control is the way home; grown-up buttons are not there to be hit
  document.body.classList.toggle('in-game', !home);
  $title.textContent = home ? T.appTitle[state.lang] : T.games[state.screen][state.lang];
  if (!home) document.body.style.setProperty('--sky', T.games[state.screen].tint);
  $screen.dataset.game = state.screen;
  window.scrollTo(0, 0);
  setRoom();
  RENDERERS[state.screen]();
  armIdle();
}

/* nothing touched for a while → one thing on the screen gently waves */
const IDLE_MS = 8000;
let idleTimer = null;
function armIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    const busy = document.hidden || !document.getElementById('bigOverlay').hidden || document.querySelector('.parent-overlay, .dragging');
    const things = $screen.querySelectorAll('.tile:not(.open):not(.matched), .yum-candy, .puzzle-spot, .choir-m:not(.singing), .maker-pet, .yum-pet');
    const thing = !busy && ((idleHint && idleHint()) || things[Math.floor(Math.random() * things.length)]); // a hint may speak: not while a grown-up is reading
    if (thing) replay(thing, 'nudge');
    armIdle();
  }, IDLE_MS);
}
document.addEventListener('pointerdown', armIdle);

makeTappable($homeBtn, () => {
  // unwind the history entry we pushed, so back-stack stays clean
  if (history.state && history.state.screen) history.back();
  else go('home');
});

function setLang(lang) {
  state.lang = lang;
  localStorage.setItem('tg-lang', lang);
  stopAllSound();
  render();
}

/* press and hold: a gesture toddlers don't do on purpose, for grown-up controls */
function onHold(btn, ms, run, when) {
  let t = null;
  const cancel = () => { clearTimeout(t); btn.classList.remove('holding'); };
  btn.style.setProperty('--hold', ms + 'ms');
  btn.addEventListener('pointerdown', () => {
    if (when && !when()) return;
    cancel();
    btn.classList.add('holding');
    t = setTimeout(() => { cancel(); run(); }, ms);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, cancel));
}

document.addEventListener('contextmenu', (e) => e.preventDefault());

/* tap the full-screen pop-up to close it immediately */
(function () {
  const o = document.getElementById('bigOverlay');
  if (!o) return;
  o.addEventListener('pointerdown', () => {
    if (o.hidden) return;
    // a toddler's tap-burst: the 2nd/3rd tap of the same volley lands on the
    // overlay — it must not instantly close what the 1st tap just opened
    if (Date.now() - bigShownAt < 700) return;
    bigHideTime = 0;
    stopAllSound();
    hideBig();
  });
})();

/* ---------- keep the screen awake while playing (https only) ---------- */
let wakeLock = null;
async function keepAwake() {
  try {
    if ('wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
  } catch (e) { /* not critical */ }
}
document.addEventListener('pointerdown', keepAwake);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { // another app is in front: silence, engines and songs included
    stopAllSound();
    if (actx) actx.suspend().catch(() => { /* closed or interrupted already */ });
    return;
  }
  keepAwake();
  if (actx) audioCtx(); // wakes it up; an iPhone may want a tap first
});

/* ---------- auto-refresh once when a new version takes over ---------- */
if ('serviceWorker' in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (hadController && !window.__reloadedForUpdate) {
      window.__reloadedForUpdate = true;
      location.reload();
    }
  });
}

/* ---------- parent panel (hold ⚙️, or hold the title anywhere) ---------- */

const APP_VERSION = (((document.querySelector('script[src*="app.js"]') || {}).src || '').match(/v=(\d+)/) || [])[1] || '';

function allAssetUrls() {
  const urls = Object.values(SCENE_SOUNDS).flat();
  DATA.lettersEn.forEach((ch) => urls.push(`assets/letters/en/${ch.toLowerCase()}.wav`));
  DATA.lettersRu.forEach((l, i) => urls.push(`assets/letters/ru/${pad2(i + 1)}_${l[1]}.wav`));
  for (let n = 1; n <= 10; n++) urls.push(`assets/numbers/en_${pad2(n)}.wav`, `assets/numbers/ru_${pad2(n)}.wav`);
  DATA.colors.forEach((c) => urls.push(`assets/colors/en_${c.key}.wav`, `assets/colors/ru_${c.key}.wav`));
  DATA.shapes.forEach((s) => urls.push(`assets/shapes/en_${s.key}.wav`, `assets/shapes/ru_${s.key}.wav`));
  for (const [topic, items] of Object.entries(DATA.topics)) {
    items.forEach((it) => urls.push(
      `assets/${topic}/en_${it.key}.wav`, `assets/${topic}/ru_${it.key}.wav`, `assets/${topic}/${it.key}.png`));
  }
  DATA.animals.forEach((a) => urls.push(`assets/animals/${a.key}.wav`, `assets/animals/${a.key}.png`));
  ['ru', 'en'].forEach((l) => {
    Object.keys(T.games).forEach((id) => urls.push(`assets/ui/${l}_${id}.wav`));
    WORLDS.forEach((w) => urls.push(`assets/ui/${l}_world_${w.id}.wav`));
    CANDY_COLORS.forEach((c) => urls.push(`assets/monsters/${l}_want_${c}.wav`));
    Object.keys(LINES).forEach((line) => urls.push(`assets/monsters/${l}_${line}.wav`));
    Object.keys(REACTIONS).forEach((id) => urls.push(`assets/reactions/${l}_${id}.wav`));
    Object.keys({ ...CHAT, ...TEETH_LINES, ...GIRL_LINES, ...MASK_LINES }).forEach((id) => urls.push(`assets/friends/${l}_${id}.wav`));
    Object.values(FIND).forEach((group) => Object.keys(group).forEach((key) => urls.push(`assets/find/${l}_${key}.wav`)));
    PAGE_WORDS.forEach((id) => urls.push(`assets/pages/${l}_${id}.wav`));
  });
  DATA.family.forEach((p) => urls.push(`assets/family/${p.key}.wav`, `assets/family/${p.key}.png`, `assets/family/${p.key}.jpeg`));
  if (MANIFEST) {
    for (const [cat, items] of Object.entries(MANIFEST)) {
      for (const files of Object.values(items)) files.forEach((f) => urls.push(`assets/${cat}/${f}`));
    }
  }
  ownVoice.forEach((url) => { if (!url.startsWith('blob:')) urls.push(url); }); // the parent's recordings on this server
  return [...new Set(urls)];
}

/* fetches everything through the service worker so it all lands in the offline
   cache; safe to re-run (already-cached files are near-instant) */
async function downloadAll(onProgress) {
  const queue = allAssetUrls();
  const total = queue.length;
  let done = 0, failed = 0, bytes = 0;
  let lost = 0; // broke off on the way (unlike files this server simply doesn't have)
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const u = queue.shift();
      try {
        const r = await fetch(u);
        if (r.ok) {
          const size = (await r.blob()).size;
          bytes += size;
        } else {
          failed++;
          if (r.status !== 404) lost++;
        }
      } catch (e) { failed++; lost++; }
      done++;
      onProgress(done, total, failed, bytes);
    }
  }));
  const complete = !lost && failed < total / 4;
  if (complete) {
    localStorage.setItem('tg-offline-date', new Date().toISOString().slice(0, 10));
    localStorage.setItem('tg-offline-v', APP_VERSION);
  }
  return { total, failed, bytes, complete };
}

function openParentPanel() {
  if (document.querySelector('.parent-overlay')) return;
  const ov = el('div', 'parent-overlay');
  // the finger that held ⚙️ is still down: its release must not click anything here
  // (keyboard and screen-reader clicks have detail 0 and are let through)
  let fresh = false;
  ov.addEventListener('pointerdown', () => { fresh = true; }, true);
  ov.addEventListener('click', (e) => { if (!fresh && e.detail) { e.stopPropagation(); e.preventDefault(); } }, true);
  const card = el('div', 'parent-card');
  card.appendChild(el('h2', '', state.lang === 'ru' ? 'Для родителей' : 'Parents'));

  const langRow = el('div', 'parent-lang');
  [['ru', '🇷🇺 Русский'], ['en', '🇬🇧 English']].forEach(([lang, label]) => {
    const b = el('button', 'parent-btn parent-btn-light' + (state.lang === lang ? ' selected' : ''), label);
    b.addEventListener('click', () => { ov.remove(); if (state.lang !== lang) setLang(lang); });
    langRow.appendChild(b);
  });

  const nameBtn = el('button', 'parent-btn parent-btn-light parent-switch',
    `<span>${state.lang === 'ru' ? '🔊 Произносить названия игр' : '🔊 Say the names of games'}</span><i></i>`);
  nameBtn.setAttribute('role', 'switch');
  nameBtn.setAttribute('aria-checked', state.sayGames);
  nameBtn.addEventListener('click', () => {
    state.sayGames = !state.sayGames;
    localStorage.setItem('tg-say-games', state.sayGames ? '1' : '0');
    nameBtn.setAttribute('aria-checked', state.sayGames);
  });

  const dlBtn = el('button', 'parent-btn', state.lang === 'ru' ? '✈️ Скачать всё для полёта' : '✈️ Download all for offline');
  const status = el('div', 'parent-status');
  const ready = localStorage.getItem('tg-offline-date');
  // an update clears the offline cache (see sw.js), so an older download no longer counts
  const outdated = ready && localStorage.getItem('tg-offline-v') !== APP_VERSION;
  status.textContent = outdated
    ? (state.lang === 'ru' ? '⚠️ Игра обновилась — скачайте ещё раз перед полётом' : '⚠️ The game was updated — download again before the flight')
    : ready
      ? (state.lang === 'ru' ? `✅ Скачано для офлайна: ${ready}` : `✅ Offline-ready: ${ready}`)
      : (state.lang === 'ru' ? 'Ещё не скачано для офлайна' : 'Not downloaded yet');
  let busy = false;
  dlBtn.addEventListener('click', async () => {
    if (busy) return;
    if (!('serviceWorker' in navigator)) { // plain http: the browser keeps nothing for offline
      status.textContent = state.lang === 'ru'
        ? '⚠️ По этому адресу офлайн не работает. Откройте игру по ссылке https://'
        : '⚠️ Offline play does not work at this address. Open the game by its https:// link';
      return;
    }
    busy = true;
    dlBtn.disabled = true;
    // downloads are only kept when they go through the service worker; on a
    // first visit it takes over the page a moment after the game has opened
    status.textContent = '⬇️ …';
    for (let i = 0; i < 50 && !navigator.serviceWorker.controller; i++) {
      await new Promise((r) => setTimeout(r, 200));
    }
    if (!navigator.serviceWorker.controller) {
      status.textContent = state.lang === 'ru' ? '⚠️ Закройте игру, откройте снова и повторите' : '⚠️ Close the game, open it again and retry';
      dlBtn.disabled = false;
      busy = false;
      return;
    }
    const res = await downloadAll((d, t, f, b) => {
      status.textContent = `⬇️ ${d}/${t} · ${(b / 1048576).toFixed(1)} MB` + (f ? ` · ${f}✗` : '');
    });
    if (!res.complete) {
      status.textContent = state.lang === 'ru' ? '⚠️ Скачалось не всё — нажмите ещё раз' : '⚠️ Not everything was downloaded — press again';
    } else status.textContent = (state.lang === 'ru' ? '✅ Готово к полёту: ' : '✅ Ready for offline: ')
      + `${res.total - res.failed}/${res.total} · ${(res.bytes / 1048576).toFixed(1)} MB`
      + (res.failed ? (state.lang === 'ru' ? ` (${res.failed} нет на этом сервере)` : ` (${res.failed} not on this server)`) : '');
    dlBtn.disabled = false;
    busy = false;
  });

  const famBtn = el('button', 'parent-btn parent-btn-light',
    state.lang === 'ru' ? '👨‍👩‍👧‍👦 Загрузить семейный пак' : '👨‍👩‍👧‍👦 Load family pack');
  const famStatus = el('div', 'parent-status');
  const famPack = localStorage.getItem('tg-family-pack');
  famStatus.textContent = famPack
    ? '✅ ' + famPack
    : (state.lang === 'ru' ? 'Файл family-pack….json — из редактора' : 'family-pack….json — exported from the editor');
  famBtn.addEventListener('click', () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = async () => {
      if (!inp.files || !inp.files[0]) return;
      try {
        famStatus.textContent = '⏳…';
        famStatus.textContent = (state.lang === 'ru' ? '✅ Загружено: ' : '✅ Loaded: ') + await importFamilyPack(inp.files[0]);
      } catch (e) {
        famStatus.textContent = '❌ ' + e.message;
      }
    };
    inp.click();
  });

  const updBtn = el('button', 'parent-btn parent-btn-light', state.lang === 'ru' ? '🔄 Проверить обновление' : '🔄 Check for update');
  updBtn.addEventListener('click', () => location.reload());

  const kioskTip = el('div', 'parent-status', state.lang === 'ru'
    ? '🔒 Чтобы малыш не вышел из игры: Android — «Закрепление экрана», iOS — Guided Access (тройное нажатие боковой кнопки).'
    : '🔒 To keep your toddler inside the game: Android — Screen Pinning, iOS — Guided Access (triple-click side button).');

  const ver = el('div', 'parent-status', 'Игралочка · ' + (APP_VERSION ? 'v' + APP_VERSION : ''));
  const close = el('button', 'parent-close', '✕');
  close.addEventListener('click', () => ov.remove());
  ov.addEventListener('click', (e) => { if (e.target === ov) ov.remove(); });

  card.append(langRow, nameBtn, dlBtn, status, famBtn, famStatus, updBtn, kioskTip, ver, close);
  ov.appendChild(card);
  document.body.appendChild(ov);
}

onHold($title, 2500, openParentPanel);
onHold($gearBtn, 1000, openParentPanel);
makeTappable($gearBtn, () => {
  if (document.querySelector('.parent-overlay')) return false; // this is the release after a hold
  // a short tap is most likely the child; tell a grown-up what to do instead
  document.querySelectorAll('.gear-hint').forEach((n) => n.remove());
  const tip = el('div', 'gear-hint', state.lang === 'ru' ? 'Подержите ⚙️ секунду' : 'Hold ⚙️ for a second');
  document.body.appendChild(tip);
  tip.addEventListener('animationend', () => tip.remove());
});

/* family pack (if previously imported) — object URLs ready before first taps */
loadFamilyPack();

/* image manifest — loads in the background; pop-ups fall back to the default
   single-photo names until it arrives (milliseconds) */
fetch('assets/manifest.json', { cache: 'no-cache' })
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null)
  .then((m) => {
    MANIFEST = m || {};
  });

/* offline support */
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
}

/* fullscreen: an explicit ⛶ button (so the toddler can't reach browser chrome)
   plus the original auto-request on the first tap on touch devices (Android).
   iOS iPhone has no Fullscreen API — there full screen comes via Add to Home
   Screen; the button hides itself when the API is unavailable. */
const fsAvailable = () =>
  !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
const isStandalone = () =>
  window.matchMedia('(display-mode: fullscreen)').matches ||
  window.matchMedia('(display-mode: standalone)').matches || !!navigator.standalone;
const inFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);

function enterFullscreen() {
  const el = document.documentElement;
  const req = el.requestFullscreen || el.webkitRequestFullscreen;
  if (!req || inFullscreen()) return;
  try {
    const asked = req.call(el);
    if (asked && asked.catch) asked.catch(() => { /* refused by the browser — play on */ });
  } catch (e) { /* ignore */ }
}

(function initFsButton() {
  const b = document.getElementById('fsBtn');
  if (!b) return;
  if (!fsAvailable() || isStandalone()) { b.hidden = true; return; }
  b.hidden = false;
  const sync = () => { b.innerHTML = iconSVG(inFullscreen() ? 'unfull' : 'full'); };
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) => document.addEventListener(ev, sync));
  // Enter: a normal (toddler-proofed) tap. Exit: HOLD 1.2s — a barrier gesture
  // toddlers can't perform, so the child can't accidentally leave fullscreen.
  let left = false; // this press has just left full screen: its release must not re-enter
  b.addEventListener('pointerdown', () => { left = false; });
  makeTappable(b, () => {
    if (left || inFullscreen()) return false;
    enterFullscreen();
  });
  onHold(b, 1200, () => {
    left = true;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (exit) { try { exit.call(document); } catch (e) { /* ignore */ } }
  }, inFullscreen);
  sync();
})();

(function () {
  if (!window.matchMedia || !window.matchMedia('(pointer: coarse)').matches) return;
  // on release: browsers don't count a touch as a user action until the finger lifts
  document.addEventListener('pointerup', () => {
    if (!isStandalone() && !inFullscreen()) enterFullscreen();
  }, { once: true });
})();

/* start at home (back always lands here); restore the screen from the URL hash
   so an update-reload mid-game returns to the same mini-game */
const startScreen = location.hash.slice(1); // read BEFORE replaceState clears the hash
safeHistory('replaceState', { screen: 'home' }, location.pathname + location.search);
if (startScreen && startScreen !== 'home' && RENDERERS[startScreen]) go(startScreen);
else render();
