/* Игралочка · Playtime — toddler mini-games.
   No dependencies, works from file:// or any static server.

   Asset fallback rules:
   - a .wav shorter than 0.15 s is a placeholder → the device voice (speechSynthesis) speaks instead;
   - an image 8×8 px or smaller (or missing) is a placeholder → the emoji is shown instead.
   Drop real files into assets/ with the same names and they take over automatically. */
'use strict';

const state = {
  lang: (localStorage.getItem('tg-lang') === 'en') ? 'en' : 'ru',
  screen: 'home',
  world: localStorage.getItem('tg-world') || 'monsters',
};

const T = {
  appTitle: { ru: 'Игралочка', en: 'Playtime' },
  games: {
    letters: { ru: 'Буквы',    en: 'Letters', icon: '🔤', tint: '#ffb8cc' },
    numbers: { ru: 'Цифры',    en: 'Numbers', icon: '🔢', tint: '#a9ecbe' },
    animals: { ru: 'Животные', en: 'Animals', icon: '🐮', tint: '#ffd394' },
    family:  { ru: 'Семья',    en: 'Family',  icon: '👨‍👩‍👧‍👦', tint: '#cbbdff' },
    colors:  { ru: 'Цвета',    en: 'Colors',  icon: '🎨', tint: '#a6d8ff' },
    shapes:  { ru: 'Фигуры',   en: 'Shapes',  icon: '⭐', tint: '#ffe680' },
    weather:   { ru: 'Погода',    en: 'Weather',   icon: '⛅', tint: '#a9ddff' },
    fruits:    { ru: 'Фрукты',    en: 'Fruits',    icon: '🍎', tint: '#ffbfab' },
    toys:      { ru: 'Игрушки',   en: 'Toys',      icon: '🧸', tint: '#ffc9e3' },
    transport: { ru: 'Транспорт', en: 'Transport', icon: '🚗', tint: '#9fe8cc' },
    food:      { ru: 'Еда',       en: 'Food',      icon: '🥣', tint: '#ffdf9e' },
    emotions:  { ru: 'Эмоции',    en: 'Emotions',  icon: '😊', tint: '#e4bdff' },
    peekaboo:  { ru: 'Ку-ку!',    en: 'Peekaboo',  icon: '🚪', tint: '#ffb9d5' },
    bubbles:   { ru: 'Пузырики',  en: 'Bubbles',   icon: () => BUBBLES_ICON, tint: '#b3e8ff' },
    coloring:  { ru: 'Раскраска', en: 'Coloring',  icon: '🖍️', tint: '#c9f5a5' },
    drawing:   { ru: 'Рисовалка', en: 'Drawing',   icon: '✏️', tint: '#b9d4ff' },
    memory:    { ru: 'Найди пару', en: 'Pairs',    icon: '🃏', tint: '#aef0c3' },
    puzzle:    { ru: 'Пазл',      en: 'Puzzle',    icon: '🧩', tint: '#d4c3ff' },
    feeding:   { ru: 'Покорми!',  en: 'Feed me!',  icon: '🍽️', tint: '#ffd2a8' },
    maker:     { ru: 'Мой монстрик', en: 'My monster', icon: () => monsterSVG(myMonster()),   tint: '#d9ccff' },
    choir:     { ru: 'Песенки',   en: 'Sing!',     icon: () => monsterSVG(CHOIR_MONSTER), tint: '#ffe28a' },
    yum:       { ru: 'Ням-ням',   en: 'Yum-yum',   icon: () => monsterSVG(YUM_MONSTER),   tint: '#b6ecff' },
  },
};

/* drawn, because the 🫧 emoji is missing on older phones */
const BUBBLES_ICON = '<svg class="bubbles-icon" viewBox="0 0 100 100" aria-hidden="true">' +
  [[36, 58, 28], [74, 34, 18], [72, 78, 12]].map(([x, y, r]) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff" fill-opacity=".55" stroke="#3fa9e0" stroke-width="4"/>` +
    `<path d="M${x - r * 0.55} ${y - r * 0.1} Q${x - r * 0.5} ${y - r * 0.55} ${x - r * 0.05} ${y - r * 0.58}" fill="none" stroke="#ffffff" stroke-width="${(r * 0.2).toFixed(1)}" stroke-linecap="round"/>`).join('') +
  '</svg>';

/* the home screen is split into picture tabs, so every choice fits on one screen */
const WORLDS = [
  { id: 'monsters', ru: 'Монстрики', en: 'Monsters', icon: () => monsterSVG(CHOIR_MONSTER), tint: '#cdbcff',
    games: ['maker', 'choir', 'yum'] },
  { id: 'play',  ru: 'Играть',   en: 'Play',  icon: '🎈', tint: '#ffb3cd',
    games: ['peekaboo', 'bubbles', 'feeding', 'memory', 'puzzle'] },
  { id: 'art',   ru: 'Рисовать', en: 'Draw',  icon: '🖍️', tint: '#bdf0a0',
    games: ['coloring', 'drawing', 'colors', 'shapes'] },
  { id: 'words', ru: 'Слова',    en: 'Words', icon: '🐶', tint: '#ffd394',
    games: ['animals', 'family', 'fruits', 'food', 'toys', 'transport'] },
  { id: 'learn', ru: 'Учиться',  en: 'Learn', icon: '🔢', tint: '#a6d8ff',
    games: ['letters', 'numbers', 'weather', 'emotions'] },
];
// a game added to T.games but not to a world must still be reachable
Object.keys(T.games).filter((g) => !WORLDS.some((w) => w.games.includes(g)))
  .forEach((g) => WORLDS[WORLDS.length - 1].games.push(g));

const PALETTE = ['#ff6b6b', '#ffa94d', '#fab005', '#69db7c', '#38d9a9', '#4dabf7', '#9775fa', '#f783ac'];

const $screen = document.getElementById('screen');
const $title = document.getElementById('screenTitle');
const $homeBtn = document.getElementById('homeBtn');
const $gearBtn = document.getElementById('gearBtn');

/* ---------- tiny helpers ---------- */

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};
const pad2 = (n) => String(n).padStart(2, '0');

/* (re)start a one-shot CSS animation class; a leftover one would mask it */
const ONE_SHOT = ['pop-anim', 'nudge', 'm-hop', 'm-enter', 'm-nope', 'm-chew'];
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

const audioCache = new Map();
function getAudio(src) {
  let a = audioCache.get(src);
  if (!a) {
    a = new Audio(src);
    a.preload = 'auto';
    a.addEventListener('error', () => { a.dataset.bad = '1'; });
    audioCache.set(src, a);
  }
  return a;
}

let voices = [];
function refreshVoices() {
  if (window.speechSynthesis) voices = speechSynthesis.getVoices();
}
refreshVoices();
if (window.speechSynthesis) speechSynthesis.onvoiceschanged = refreshVoices;

function speak(text, lang) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'ru' ? 'ru-RU' : 'en-US';
  const v = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(lang));
  if (v) u.voice = v;
  u.rate = 0.85;
  u.pitch = 1.1;
  u.onend = () => {
    hideBig();
  };
  speechSynthesis.speak(u);
}

let currentAudio = null;
let voiceTurn = 0; // whose turn it is to speak; stale play() results are ignored
function stopAllSound() {
  voiceTurn++;
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
}

/* Play the recorded file; if it is still the silent placeholder (or broken/not
   ready), speak `ttsText` with the device voice instead. */
function playVoice(src, ttsText, ttsLang) {
  stopAllSound();
  const a = getAudio(src);
  
  if (a.dataset.bad === '1' || a.error) {
    speak(ttsText, ttsLang);
    return;
  }

  currentAudio = a;
  a.currentTime = 0;
  const turn = voiceTurn;
  a.play().then(() => {
    if (turn === voiceTurn && isFinite(a.duration) && a.duration < 0.15) {
      a.pause();
      currentAudio = null;
      speak(ttsText, ttsLang);
    }
  }).catch(() => {
    // play() also rejects when a newer sound interrupts it — then stay silent
    if (turn === voiceTurn) speak(ttsText, ttsLang);
  });
}

/* names of games and worlds are spoken: children this age can't read captions */
function sayName(id, names) {
  playVoice(`assets/ui/${state.lang}_${id}.wav`, names[state.lang], state.lang);
}

/* short synthesized "pop" on every tap (no asset needed).
   Rate-limited: rapid taps across different tiles layer at most ~5 pops/sec
   instead of a machine-gun burst (sounds may overlap, never machine-gun). */
let actx = null;
function audioCtx() {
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

/* ---------- visual feedback ---------- */

function sparkle(x, y) {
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
  const speaking = window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending);
  const playing = currentAudio && !currentAudio.paused && !currentAudio.ended;
  if (speaking || playing || Date.now() < bigHideTime) {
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
function makeTappable(btn, onTap) {
  btn.type = 'button';
  let sx = 0, sy = 0, active = false, moved = false, activeId = null, downAt = 0;

  const onMove = (e) => {
    if (!active || e.pointerId !== activeId) return;
    if (Math.abs(e.clientX - sx) > TAP_MOVE || Math.abs(e.clientY - sy) > TAP_MOVE) {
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

/* ---------- one-screen layout ----------
   Under-3s don't look for things below the fold, so nothing scrolls: tiles are
   sized to the free space, and long lists are turned like pages. */

let relayout = null;    // current screen's re-fit, called when the viewport changes
let leaveScreen = null; // current screen's cleanup, called before the next one renders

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

/* a fixed set of tiles filling the screen (doors, memory cards) */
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

const iconOf = (o) => (typeof o.icon === 'function' ? o.icon() : o.icon);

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
      b.appendChild(el('div', 'home-icon', id === 'letters' ? (state.lang === 'ru' ? 'АБ' : 'AB') : iconOf(game)));
      b.appendChild(el('div', 'home-label', game[state.lang]));
      makeTappable(b, () => { go(id); sayName(id, game); });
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
    const t = el('button', 'world', iconOf(w));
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
    b.appendChild(imgOrEmoji(`assets/${topic}/${item.key}.png`, item.emoji));
    b.appendChild(caption(item[state.lang]));
    makeTappable(b, () => {
      playVoice(`assets/${topic}/${state.lang}_${item.key}.wav`, item[state.lang], state.lang);
      showBig(imgOrEmoji(pickVariant(topic, item.key), item.emoji), BIG_IMG_HOLD);
    });
    warmVariants(topic, item.key);
    return b;
  }, 132);
}

/* ---------- peekaboo: a door opens, family or an animal peeks out ---------- */

let peekBag = [];
function nextPeek() {
  if (!peekBag.length) {
    peekBag = [
      ...DATA.family.map((p) => ({
        srcs: () => [famUrl(`${p.key}.jpeg`)], emoji: p.emoji,
        play: () => playVoice(famUrl(`${p.key}.wav`), p.ru, 'ru'),
      })),
      ...DATA.animals.map((a) => ({
        srcs: () => pickVariant('animals', a.key), emoji: a.emoji,
        play: () => playVoice(`assets/animals/${a.key}.wav`, state.lang === 'ru' ? a.ruSay : a.enSay, state.lang),
      })),
    ];
    for (let i = peekBag.length - 1; i > 0; i--) { // shuffle: everyone appears before repeats
      const j = Math.floor(Math.random() * (i + 1));
      [peekBag[i], peekBag[j]] = [peekBag[j], peekBag[i]];
    }
  }
  return peekBag.pop();
}

function renderPeekaboo() {
  // 4 doors on a phone (bigger on a vertical screen), 6 on wider screens
  const count = window.matchMedia('(min-width: 620px)').matches ? 6 : 4;
  const g = tileScreen('doors', count, 4 / 3);
  for (let i = 0; i < count; i++) {
    const door = el('button', 'tile door');
    const hue = (i * 47 + 10) % 360;
    door.appendChild(el('div', 'door-back'));
    const front = el('div', 'door-front', '?');
    front.style.background = `linear-gradient(160deg, hsl(${hue} 75% 72%), hsl(${hue} 70% 56%))`;
    door.appendChild(front);
    makeTappable(door, () => {
      if (door.classList.contains('open')) return false; // no-op: refund tap cooldown
      const c = nextPeek();
      const back = door.querySelector('.door-back');
      back.innerHTML = '';
      back.appendChild(imgOrEmoji(c.srcs(), c.emoji, 'cover'));
      c.play();
      door.classList.add('open');
      setTimeout(() => door.classList.remove('open'), 2600);
    });
    g.appendChild(door);
  }
}

/* ---------- bubbles: endless pop-the-bubble ---------- */

const BUBBLE_EMOJI = ['⭐', '🐠', '🦆', '💛', '🌸', '🐟', '🎈'];

let bubblesTimer = null;
function stopBubbles() {
  if (bubblesTimer) { clearInterval(bubblesTimer); bubblesTimer = null; }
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

function renderBubbles() {
  const area = el('div', 'bubble-area fill');
  $screen.appendChild(area);

  const spawn = (initial) => {
    if (!area.isConnected) { stopBubbles(); return; }
    if (area.querySelectorAll('.bubble').length >= 11) return;
    const size = 64 + Math.random() * 56;
    const hue = Math.floor(Math.random() * 360);
    const b = el('button', 'bubble');
    b.style.width = b.style.height = size.toFixed(0) + 'px';
    b.style.left = (Math.random() * Math.max(0, area.clientWidth - size)).toFixed(0) + 'px';
    b.style.setProperty('--rise', (area.clientHeight + 160).toFixed(0) + 'px');
    b.style.animationDuration = (7 + Math.random() * 5).toFixed(1) + 's';
    if (initial) b.style.animationDelay = (-Math.random() * 5).toFixed(1) + 's';
    const inner = el('div', 'bubble-inner');
    inner.style.background =
      `radial-gradient(circle at 32% 30%, rgba(255,255,255,.95) 0%, hsla(${hue} 85% 78% / .5) 55%, hsla(${hue} 75% 62% / .8) 100%)`;
    inner.style.setProperty('--wob', (6 + Math.random() * 16).toFixed(0) + 'px');
    inner.style.animationDuration = (1.6 + Math.random() * 1.4).toFixed(1) + 's';
    if (Math.random() < 0.45) {
      const em = el('span', 'bubble-emoji', BUBBLE_EMOJI[Math.floor(Math.random() * BUBBLE_EMOJI.length)]);
      em.style.fontSize = (size * 0.42).toFixed(0) + 'px';
      inner.appendChild(em);
    }
    b.appendChild(inner);
    b.addEventListener('pointerdown', (e) => {
      if (b.classList.contains('popped')) return;
      b.classList.add('popped');
      sparkle(e.clientX, e.clientY);
      bubbleSound();
      setTimeout(() => b.remove(), 200);
    });
    b.addEventListener('animationend', () => b.remove()); // floated away
    area.appendChild(b);
  };

  for (let i = 0; i < 6; i++) spawn(true);
  bubblesTimer = setInterval(spawn, 800);
}

/* ---------- coloring: pick a color, tap the picture ---------- */

const COLORING_PICS = {
  house: {
    icon: '🏠',
    svg: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" stroke="#5b6472" stroke-width="2.5" stroke-linejoin="round">
      <rect class="region" data-r="grass" x="4" y="122" width="192" height="34" rx="10" fill="#fff"/>
      <circle class="region" data-r="sun" cx="170" cy="26" r="14" fill="#fff"/>
      <g class="region" data-r="cloud" fill="#fff"><ellipse cx="42" cy="26" rx="20" ry="10"/><ellipse cx="58" cy="20" rx="12" ry="8"/></g>
      <rect class="region" data-r="trunk" x="24" y="90" width="12" height="34" rx="4" fill="#fff"/>
      <circle class="region" data-r="crown" cx="30" cy="74" r="20" fill="#fff"/>
      <rect class="region" data-r="wall" x="66" y="62" width="88" height="60" rx="4" fill="#fff"/>
      <polygon class="region" data-r="roof" points="58,64 110,20 162,64" fill="#fff"/>
      <rect class="region" data-r="window" x="78" y="76" width="20" height="18" rx="3" fill="#fff"/>
      <path d="M88 76 V94 M78 85 H98" fill="none" stroke-width="1.8"/>
      <rect class="region" data-r="door" x="112" y="84" width="22" height="38" rx="4" fill="#fff"/>
      <circle cx="118" cy="104" r="2.2" fill="#5b6472" stroke="none"/>
    </svg>`,
  },
  flower: {
    icon: '🌸',
    svg: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" stroke="#5b6472" stroke-width="2.5" stroke-linejoin="round">
      <rect class="region" data-r="grass" x="4" y="130" width="192" height="26" rx="10" fill="#fff"/>
      <rect class="region" data-r="stem" x="96" y="74" width="8" height="58" rx="4" fill="#fff"/>
      <ellipse class="region" data-r="leaf1" transform="rotate(-32 78 108)" cx="78" cy="108" rx="17" ry="8" fill="#fff"/>
      <ellipse class="region" data-r="leaf2" transform="rotate(32 122 116)" cx="122" cy="116" rx="17" ry="8" fill="#fff"/>
      <ellipse class="region" data-r="petal1" transform="rotate(0 100 58)" cx="100" cy="30" rx="14" ry="22" fill="#fff"/>
      <ellipse class="region" data-r="petal2" transform="rotate(72 100 58)" cx="100" cy="30" rx="14" ry="22" fill="#fff"/>
      <ellipse class="region" data-r="petal3" transform="rotate(144 100 58)" cx="100" cy="30" rx="14" ry="22" fill="#fff"/>
      <ellipse class="region" data-r="petal4" transform="rotate(216 100 58)" cx="100" cy="30" rx="14" ry="22" fill="#fff"/>
      <ellipse class="region" data-r="petal5" transform="rotate(288 100 58)" cx="100" cy="30" rx="14" ry="22" fill="#fff"/>
      <circle class="region" data-r="middle" cx="100" cy="58" r="15" fill="#fff"/>
      <circle class="region" data-r="sun" cx="172" cy="24" r="13" fill="#fff"/>
    </svg>`,
  },
  fish: {
    icon: '🐠',
    svg: `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" stroke="#5b6472" stroke-width="2.5" stroke-linejoin="round">
      <path class="region" data-r="seaweed1" d="M16 156 C 10 128 28 120 18 92 C 32 108 26 134 32 156 Z" fill="#fff"/>
      <path class="region" data-r="seaweed2" d="M44 156 C 38 132 54 124 46 100 C 58 114 52 138 58 156 Z" fill="#fff"/>
      <circle class="region" data-r="bubble1" cx="156" cy="36" r="7" fill="#fff"/>
      <circle class="region" data-r="bubble2" cx="168" cy="22" r="5" fill="#fff"/>
      <circle class="region" data-r="bubble3" cx="148" cy="16" r="4" fill="#fff"/>
      <polygon class="region" data-r="tail" points="138,80 172,58 172,102" fill="#fff"/>
      <ellipse class="region" data-r="body" cx="94" cy="80" rx="46" ry="29" fill="#fff"/>
      <polygon class="region" data-r="fin_top" points="76,54 96,36 110,52" fill="#fff"/>
      <polygon class="region" data-r="fin_belly" points="84,106 96,124 108,104" fill="#fff"/>
      <circle cx="76" cy="72" r="4" fill="#5b6472" stroke="none"/>
      <path d="M56 86 q 8 6 16 2" fill="none" stroke-linecap="round"/>
    </svg>`,
  },
};

const coloring = { pic: 'house', color: '#e53935', fills: {} };

/* shared color palette row (coloring + drawing) — speaks the color name */
function paletteRow(selectedHex, onPick) {
  const pal = el('div', 'palette-row');
  DATA.colors.forEach((c) => {
    const b = el('button', 'pswatch' + (c.light ? ' pswatch-light' : ''));
    b.style.background = c.hex;
    b.dataset.paint = c.key;
    if (selectedHex === c.hex) b.classList.add('selected');
    makeTappable(b, () => {
      playVoice(`assets/colors/${state.lang}_${c.key}.wav`, c[state.lang], state.lang);
      pal.querySelectorAll('.pswatch').forEach((s) => s.classList.remove('selected'));
      b.classList.add('selected');
      onPick(c);
    });
    pal.appendChild(b);
  });
  return pal;
}

function renderColoring() {
  const wrap = el('div', 'coloring-wrap fill');

  wrap.appendChild(paletteRow(coloring.color, (c) => { coloring.color = c.hex; }));

  const stage = el('div', 'coloring-stage');
  stage.innerHTML = COLORING_PICS[coloring.pic].svg;
  const saved = coloring.fills[coloring.pic] || {};
  for (const [r, color] of Object.entries(saved)) {
    const n = stage.querySelector(`[data-r="${r}"]`);
    if (n) n.setAttribute('fill', color);
  }
  stage.addEventListener('pointerdown', (e) => {
    const region = e.target.closest('.region');
    if (!region) return;
    region.setAttribute('fill', coloring.color);
    if (!coloring.fills[coloring.pic]) coloring.fills[coloring.pic] = {};
    coloring.fills[coloring.pic][region.dataset.r] = coloring.color;
    popSound();
    sparkle(e.clientX, e.clientY);
  });
  wrap.appendChild(stage);

  const picker = el('div', 'picture-row');
  for (const [key, pic] of Object.entries(COLORING_PICS)) {
    const b = el('button', key === coloring.pic ? 'selected' : '', pic.icon);
    makeTappable(b, () => { coloring.pic = key; render(); });
    picker.appendChild(b);
  }
  const reset = el('button', '', '↺');
  reset.setAttribute('aria-label', 'Reset picture');
  makeTappable(reset, () => { delete coloring.fills[coloring.pic]; render(); });
  picker.appendChild(reset);
  wrap.appendChild(picker);

  $screen.appendChild(wrap);
}

/* ---------- drawing: thick marker over a hand outline + emoji stamps ---------- */

const STAMPS = ['⭐', '❤️', '🌸', '🦋', '☀️', '🐣'];
/* traced-hand guide, logical coordinates 300x340 */
const HAND_PATH = 'M108 332 L92 210 L76 158 Q70 134 88 131 Q106 132 102 150 L108 196 Q112 204 116 194 '
  + 'L110 116 Q108 94 124 93 Q138 94 136 114 L142 186 Q146 194 150 184 L146 92 Q145 70 160 70 '
  + 'Q175 70 174 92 L178 182 Q182 190 186 180 L183 110 Q183 88 197 89 Q211 90 209 112 L214 196 '
  + 'Q218 208 228 202 L258 182 Q272 174 278 188 Q283 200 270 210 L240 236 Q226 248 220 266 '
  + 'L212 310 Q210 332 196 332 Z';
const drawTool = { type: 'marker', color: '#e53935', stamp: '⭐' };

let handBefore = null; // the painted hand, carried over when the canvas is re-fitted

function renderDrawing() {
  // On phones the canvas fills the screen height and the tools collapse into a
  // compact bottom toolbar (thumb-reachable); on wide screens tools stay around it.
  const vertical = window.matchMedia('(max-width: 560px)').matches;
  const wrap = el('div', 'coloring-wrap' + (vertical ? ' draw-vertical' : ''));

  let stampsRow;
  const pal = paletteRow(drawTool.type === 'marker' ? drawTool.color : null, (c) => {
    drawTool.type = 'marker';
    drawTool.color = c.hex;
    stampsRow.querySelectorAll('button').forEach((x) => x.classList.remove('selected'));
  });

  const stage = el('div', 'draw-stage');
  const canvas = document.createElement('canvas');
  stage.appendChild(canvas);

  stampsRow = el('div', 'picture-row stamps-row');
  STAMPS.forEach((s) => {
    const b = el('button', drawTool.type === 'stamp' && drawTool.stamp === s ? 'selected' : '', s);
    makeTappable(b, () => {
      drawTool.type = 'stamp';
      drawTool.stamp = s;
      pal.querySelectorAll('.pswatch').forEach((x) => x.classList.remove('selected'));
      stampsRow.querySelectorAll('button').forEach((x) => x.classList.remove('selected'));
      b.classList.add('selected');
    });
    stampsRow.appendChild(b);
  });
  const reset = el('button', '', '↺');
  reset.setAttribute('aria-label', 'Clear drawing');
  stampsRow.appendChild(reset);

  if (vertical) {
    const toolbar = el('div', 'draw-toolbar');
    toolbar.append(pal, stampsRow);
    wrap.append(stage, toolbar);
  } else {
    wrap.append(pal, stage, stampsRow);
  }

  $screen.appendChild(wrap);

  // size the canvas now that it is in the document
  const dpr = window.devicePixelRatio || 1;
  let cssW, cssH;
  if (vertical) {
    cssW = stage.clientWidth - 8;
    const toolbar = wrap.querySelector('.draw-toolbar');
    cssH = Math.max(260, screenRoom() - toolbar.offsetHeight - 8 - 8); // stage padding, gap
  } else {
    cssW = Math.min(stage.clientWidth - 24, 616);
    cssH = window.innerHeight < 480 ? screenRoom() - 24 // phone held sideways: tools are at the sides
      // stage padding 24, two gaps
      : Math.max(200, Math.min(Math.round(cssW * 1.1),
        screenRoom() - pal.offsetHeight - stampsRow.offsetHeight - 24 - 2 * parseFloat(getComputedStyle(wrap).rowGap)));
  }
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  canvas.width = Math.round(cssW * dpr);
  canvas.height = Math.round(cssH * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // one shared hand outline in screen (CSS-pixel) space — used both to draw the
  // solid contour and to clip every stroke/stamp so paint stays on the hand.
  const s = Math.min(cssW / 300, cssH / 340) * 0.98; // bigger hand
  const ox = (cssW - 300 * s) / 2;
  const oy = (cssH - 340 * s) / 2;
  const handMatrix = new DOMMatrix().translateSelf(ox, oy).scaleSelf(s);
  const handPath = new Path2D();
  handPath.addPath(new Path2D(HAND_PATH), handMatrix);

  const outline = () => {
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.save();
    ctx.setLineDash([]);                 // solid contour
    ctx.fillStyle = '#fff6ef';           // faint paper fill so the hand reads as the canvas
    ctx.fill(handPath);
    ctx.strokeStyle = '#b9909f';
    ctx.lineWidth = 5;
    ctx.lineJoin = ctx.lineCap = 'round';
    ctx.stroke(handPath);
    ctx.restore();
  };
  outline();
  if (handBefore) {
    ctx.drawImage(handBefore.canvas, ...handBefore.box, ox, oy, 300 * s, 340 * s);
    handBefore = null;
  }
  makeTappable(reset, outline);

  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  const strokes = new Map(); // pointerId -> last point, so several fingers can draw at once
  let refitLater = false;
  relayout = () => {
    refitLater = strokes.size > 0; // never interrupt a stroke
    if (refitLater) return;
    handBefore = { canvas, box: [ox, oy, 300 * s, 340 * s].map((v) => v * dpr) };
    $screen.innerHTML = '';
    renderDrawing();
  };
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [x, y] = pos(e);
    // isPointInPath ignores the ctx transform → test in device pixels
    const inside = ctx.isPointInPath(handPath, x * dpr, y * dpr); // only react on the hand
    if (drawTool.type === 'stamp') {
      if (!inside) return;
      ctx.save();
      ctx.clip(handPath);                // stamp can't spill past the fingers
      ctx.translate(x, y);
      ctx.rotate(((Math.random() * 30) - 15) * Math.PI / 180);
      ctx.font = '42px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(drawTool.stamp, 0, 3);
      ctx.restore();
      popSound();
      sparkle(e.clientX, e.clientY);
      return;
    }
    if (!inside) return;
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* stale/synthetic pointer */ }
    strokes.set(e.pointerId, [x, y]);
    ctx.save();
    ctx.clip(handPath);
    ctx.fillStyle = drawTool.color;
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    popSound();
  });
  canvas.addEventListener('pointermove', (e) => {
    const last = strokes.get(e.pointerId);
    if (!last) return;
    const [x, y] = pos(e);
    ctx.save();
    ctx.clip(handPath);                  // paint stays within the hand contour
    ctx.strokeStyle = drawTool.color;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(last[0], last[1]);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    strokes.set(e.pointerId, [x, y]);
  });
  const endStroke = (e) => {
    strokes.delete(e.pointerId);
    if (refitLater) relayout();
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
}

/* ---------- family pack: private photos & voices imported locally ----------
   The public build ships no family media. A parent exports family-pack.json
   from the editor and imports it here (parent panel); files live in the
   browser's IndexedDB — offline-capable, never on a server. */

const familyStore = new Map(); // filename -> object URL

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
    keysRq.result.forEach((k, i) => familyStore.set(k, URL.createObjectURL(valsRq.result[i])));
    if (familyStore.size && state.screen === 'family') render();
  } catch (e) { /* no pack yet */ }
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
    await new Promise((resolve, reject) => {
      const tx = db.transaction('family', 'readwrite');
      tx.objectStore('family').put(new Blob([buf], { type }), name);
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
    });
  }
  localStorage.setItem('tg-family-pack', new Date().toISOString().slice(0, 10) + ' · ' + names.length);
  await loadFamilyPack();
  return names.length;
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

/* ---------- memory pairs: flip 6 cards, find the 3 pairs ---------- */

function renderMemory() {
  const g = tileScreen('memory', 6);
  const pool = [];
  DATA.animals.forEach((a) => pool.push({ cat: 'animals', ...a }));
  ['fruits', 'toys', 'transport', 'food'].forEach((cat) =>
    DATA.topics[cat].forEach((it) => pool.push({ cat, ...it })));

  const items = [];
  while (items.length < 3) {
    const c = pool[Math.floor(Math.random() * pool.length)];
    if (!items.some((x) => x.key === c.key && x.cat === c.cat)) items.push(c);
  }
  const deck = [...items, ...items].sort(() => Math.random() - 0.5);
  let up = [];
  let lock = false;
  let matched = 0;

  deck.forEach((it, i) => {
    const card = el('button', 'tile mem-card');
    const flip = el('div', 'mem-flip');
    const front = el('div', 'mem-front', '❓');
    front.style.background = `hsl(${(i * 53 + 20) % 360} 75% 82%)`;
    const back = el('div', 'mem-back');
    back.appendChild(imgOrEmoji(`assets/${it.cat}/${it.key}.png`, it.emoji));
    flip.append(front, back);
    card.appendChild(flip);
    makeTappable(card, () => {
      if (lock || card.classList.contains('open') || card.classList.contains('matched')) return false; // no-op: refund tap cooldown
      card.classList.add('open');
      up.push({ card, it });
      if (up.length < 2) return;
      const [a, b] = up;
      up = [];
      if (a.it.key === b.it.key && a.it.cat === b.it.cat) {
        a.card.classList.add('matched');
        b.card.classList.add('matched');
        speakItem(a.it.cat, a.it);
        matched++;
        if (matched === 3) {
          setTimeout(() => { if (g.isConnected) showBig(el('div', 'big-char', '🎉')); }, 500);
          setTimeout(() => {
            if (g.isConnected) { $screen.innerHTML = ''; renderMemory(); }
          }, 2400);
        }
      } else {
        lock = true; // no fail state — they just quietly turn back
        setTimeout(() => {
          a.card.classList.remove('open');
          b.card.classList.remove('open');
          lock = false;
        }, 950);
      }
    });
    g.appendChild(card);
  });
}

/* ---------- feed the animal: tap food, it flies into the mouth ---------- */

function renderFeeding() {
  const wrap = el('div', 'feed-wrap fill');
  const eaters = DATA.animals;
  let eaterIdx = Math.floor(Math.random() * eaters.length);
  let meals = 0;

  const stageEl = el('div', 'feed-stage');
  const animal = el('div', 'feed-animal');
  const caption = el('div', 'feed-caption');
  const setEater = () => {
    animal.textContent = eaters[eaterIdx].emoji;
    caption.textContent = (state.lang === 'ru' ? 'Покорми: ' : 'Feed: ') + eaters[eaterIdx][state.lang];
  };
  setEater();
  makeTappable(animal, () => speakItem('animals', eaters[eaterIdx]));
  stageEl.append(animal, caption);

  const tray = el('div', 'feed-tray');
  const refillTray = () => {
    tray.innerHTML = '';
    const foods = [...DATA.topics.fruits, ...DATA.topics.food.filter((f) => f.key !== 'water')]
      .sort(() => Math.random() - 0.5).slice(0, 6);
    foods.forEach((f) => {
      const cat = DATA.topics.fruits.includes(f) ? 'fruits' : 'food';
      const b = el('button', 'feed-food', f.emoji);
      makeTappable(b, () => {
        if (b.classList.contains('eaten')) return false; // no-op: refund tap cooldown
        b.classList.add('eaten');
        const from = b.getBoundingClientRect();
        const to = animal.getBoundingClientRect();
        const fly = el('div', 'feed-fly', f.emoji);
        fly.style.left = (from.left + from.width / 2) + 'px';
        fly.style.top = (from.top + from.height / 2) + 'px';
        document.body.appendChild(fly);
        const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
        const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
        requestAnimationFrame(() => {
          fly.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.25)`;
          fly.style.opacity = '0.15';
        });
        setTimeout(() => {
          fly.remove();
          if (!wrap.isConnected) return; // already in another game
          animal.classList.remove('chomp'); void animal.offsetWidth; animal.classList.add('chomp');
          bubbleSound();
          speakItem(cat, f);
          sparkle(to.left + to.width / 2, to.top + to.height / 2);
          meals++;
          if (meals % 4 === 0) {
            animal.classList.add('happy');
            setTimeout(() => {
              animal.classList.remove('happy');
              eaterIdx = (eaterIdx + 1 + Math.floor(Math.random() * (eaters.length - 1))) % eaters.length;
              setEater();
              refillTray();
            }, 900);
          } else if (!tray.querySelector('button:not(.eaten)')) {
            refillTray();
          }
        }, 470);
      });
      tray.appendChild(b);
    });
  };
  refillTray();
  wrap.append(stageEl, tray);
  $screen.appendChild(wrap);
}

/* ---------- photo puzzle: drag 2–6 pieces into place ---------- */

let puzzleLevel = 0; // grows each solved round: 2 → 4 → 6 pieces

function renderPuzzle() {
  const wrap = el('div', 'puzzle-wrap fill');
  $screen.appendChild(wrap);

  const pool = [];
  if (MANIFEST) {
    for (const [cat, items] of Object.entries(MANIFEST)) {
      for (const [key, files] of Object.entries(items)) {
        files.forEach((f) => pool.push({ cat, key, src: `assets/${cat}/${f}` }));
      }
    }
  }
  if (!pool.length) { wrap.appendChild(el('div', 'feed-caption', '🧩 …')); return; }

  const solved = new Set(); // pieces already in place — kept when the board is re-fitted
  let refitLater = false;
  let attempts = 0;
  const tryLoad = () => {
    const choice = pool[Math.floor(Math.random() * pool.length)];
    const img = new Image();
    img.onload = () => buildBoard(img, choice);
    img.onerror = () => { if (++attempts < 6) tryLoad(); };
    img.src = choice.src;
  };
  tryLoad();

  function buildBoard(image, choice) {
    if (!wrap.isConnected) return;
    wrap.innerHTML = '';
    relayout = () => {
      refitLater = !!wrap.querySelector('.dragging'); // don't pull a piece out of the child's fingers
      if (!refitLater && solved.size < cells.length) buildBoard(image, choice);
    };
    const land = image.naturalWidth >= image.naturalHeight;
    const grids = [land ? [2, 1] : [1, 2], [2, 2], land ? [3, 2] : [2, 3]];
    const [cols, rows] = grids[Math.min(puzzleLevel, 2)];

    // board and pieces share the screen: side by side when it is wide and low
    const gap = 14;
    const sideways = wrap.clientHeight < wrap.clientWidth * 0.75;
    wrap.classList.toggle('sideways', sideways);
    const maxW = Math.min(sideways ? wrap.clientWidth * 0.56 : wrap.clientWidth, 560);
    const maxH = sideways ? wrap.clientHeight : wrap.clientHeight * 0.56;
    const k = Math.min(maxW / image.naturalWidth, maxH / image.naturalHeight);
    const W = Math.round(image.naturalWidth * k);
    const H = Math.round(image.naturalHeight * k);

    const stage = el('div', 'puzzle-stage');
    stage.style.width = W + 'px';
    stage.style.height = H + 'px';
    stage.style.backgroundImage = `url("${choice.src}")`; // faint ghost hint under the veil
    stage.appendChild(el('div', 'puzzle-veil'));
    const tray = el('div', 'puzzle-tray');
    wrap.append(stage, tray);

    const pw = W / cols, ph = H / rows;
    const trayW = sideways ? wrap.clientWidth - W - gap : wrap.clientWidth;
    const trayH = sideways ? wrap.clientHeight : wrap.clientHeight - H - gap;
    let small = 0; // how much a waiting piece is scaled down
    for (let c = 1; c <= cols * rows; c++) {
      const r = Math.ceil(cols * rows / c);
      small = Math.max(small, Math.min((trayW - 10 * (c - 1)) / (c * pw), (trayH - 10 * (r - 1)) / (r * ph), 0.9));
    }
    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    const slots = cells.map(([c, r]) => {
      const s = el('div', 'puzzle-slot');
      s.style.left = c * pw + 'px';
      s.style.top = r * ph + 'px';
      s.style.width = pw + 'px';
      s.style.height = ph + 'px';
      stage.appendChild(s);
      return s;
    });

    cells.map((cell, i) => ({ cell, i })).sort(() => Math.random() - 0.5).forEach(({ cell, i }) => {
      const [c, r] = cell;
      const p = el('div', 'puzzle-piece');
      p.style.width = pw + 'px';
      p.style.height = ph + 'px';
      p.style.backgroundImage = `url("${choice.src}")`;
      p.style.backgroundSize = `${W}px ${H}px`;
      p.style.backgroundPosition = `${-c * pw}px ${-r * ph}px`;
      if (solved.has(i)) {
        p.classList.add('locked');
        slots[i].appendChild(p);
        return;
      }
      p.style.setProperty('--small', small);
      const spot = el('div', 'puzzle-spot');
      spot.style.width = Math.floor(pw * small) + 'px';
      spot.style.height = Math.floor(ph * small) + 'px';
      spot.appendChild(p);
      tray.appendChild(spot);

      p.addEventListener('pointerdown', (e) => {
        if (p.classList.contains('locked')) return;
        e.preventDefault();
        try { p.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
        p.classList.add('dragging');
        const move = (ev) => {
          p.style.position = 'fixed';
          p.style.left = ev.clientX - pw / 2 + 'px';
          p.style.top = ev.clientY - ph / 2 + 'px';
          p.style.zIndex = 90;
        };
        move(e);
        const up = (ev) => {
          p.removeEventListener('pointermove', move);
          p.removeEventListener('pointerup', up);
          p.removeEventListener('pointercancel', up);
          p.classList.remove('dragging');
          const slotRect = slots[i].getBoundingClientRect();
          const pr = p.getBoundingClientRect();
          const near = Math.hypot(pr.left - slotRect.left, pr.top - slotRect.top) < Math.max(52, pw * 0.45);
          if (near) {
            p.classList.add('locked');
            p.style.position = 'absolute';
            p.style.left = '0';
            p.style.top = '0';
            p.style.zIndex = 1;
            slots[i].appendChild(p);
            popSound();
            sparkle(ev.clientX, ev.clientY);
            solved.add(i);
            if (solved.size === cells.length) {
              stage.classList.add('done');
              const item = findItem(choice.cat, choice.key);
              if (item) speakItem(choice.cat, item);
              const sr = stage.getBoundingClientRect();
              for (let n = 0; n < 5; n++) {
                setTimeout(() => sparkle(sr.left + Math.random() * W, sr.top + Math.random() * H), n * 160);
              }
              puzzleLevel++;
              setTimeout(() => {
                if (wrap.isConnected) { $screen.innerHTML = ''; renderPuzzle(); }
              }, 2600);
            }
          } else {
            p.style.position = '';
            p.style.left = '';
            p.style.top = '';
            p.style.zIndex = '';
          }
          if (refitLater) relayout();
        };
        p.addEventListener('pointermove', move);
        p.addEventListener('pointerup', up);
        p.addEventListener('pointercancel', up);
      });
    });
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
  memory: renderMemory,
  puzzle: renderPuzzle,
  feeding: renderFeeding,
  maker: renderMaker,
  choir: renderChoir,
  yum: renderYum,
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
  stopBubbles();
  if (leaveScreen) leaveScreen();
  leaveScreen = relayout = null;
  freezeInput(HOLDOVER_FREEZE); // children keep tapping where the old screen's things were
  $screen.innerHTML = '';
  const home = state.screen === 'home';
  // inside a game the only control is the way home; grown-up buttons are not there to be hit
  document.body.classList.toggle('in-game', !home);
  $title.textContent = home ? T.appTitle[state.lang] : T.games[state.screen][state.lang];
  if (!home) document.body.style.setProperty('--sky', T.games[state.screen].tint);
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
    const busy = document.hidden || !document.getElementById('bigOverlay').hidden || document.querySelector('.parent-overlay');
    const things = $screen.querySelectorAll('.tile:not(.open):not(.matched), .feed-food:not(.eaten), .choir-m:not(.singing), .maker-pet, .yum-pet');
    if (!busy && things.length) replay(things[Math.floor(Math.random() * things.length)], 'nudge');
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
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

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
  const urls = [];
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
    urls.push(`assets/monsters/${l}_yum.wav`);
  });
  DATA.family.forEach((p) => urls.push(`assets/family/${p.key}.wav`, `assets/family/${p.key}.png`, `assets/family/${p.key}.jpeg`));
  if (MANIFEST) {
    for (const [cat, items] of Object.entries(MANIFEST)) {
      for (const files of Object.values(items)) files.forEach((f) => urls.push(`assets/${cat}/${f}`));
    }
  }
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
    : (state.lang === 'ru' ? 'Файл family-pack.json — из редактора' : 'family-pack.json — exported from the editor');
  famBtn.addEventListener('click', () => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = async () => {
      if (!inp.files || !inp.files[0]) return;
      try {
        famStatus.textContent = '⏳…';
        const n = await importFamilyPack(inp.files[0]);
        famStatus.textContent = (state.lang === 'ru' ? `✅ Семья загружена: ${n} файлов` : `✅ Family loaded: ${n} files`);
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

  card.append(langRow, dlBtn, status, famBtn, famStatus, updBtn, kioskTip, ver, close);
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
    if (m && state.screen === 'puzzle') render(); // it was waiting for the list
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
  const sync = () => { b.textContent = inFullscreen() ? '⇲' : '⛶'; };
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
