/* Recording page: a parent reads the Russian words of the game one after another.
   The page hears by itself where a word begins and ends, trims it, evens out the
   loudness and saves it to my-voice/ through server.js (GET / POST / DELETE /words). */
'use strict';

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const db = (x) => 20 * Math.log10(x + 1e-7);
const rms = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / (a.length || 1)); };

/* ---------- sound: hearing a word ---------- */

const RATE = 32000;         // of the saved files
const MONSTER_SPEED = 1.2;  // the monsters' lines are played faster = higher
const TICK = 100;           // the microphone delivers this many blocks a second

/* Follows the microphone block by block: waits for speech, collects it, stops at a pause. */
class Ear {
  constructor(rate, pause, skip) {
    this.rate = rate; this.pause = pause; this.skip = skip; // blocks to ignore: the click of the key that started it
    this.room = []; this.noise = -60; // loudness of the silent room
    this.pre = []; this.take = null; this.loud = 0; this.power = [];
  }
  get ready() { return this.room.length >= 30; }
  push(block) {
    if (this.skip) { this.skip--; return null; }
    this.power.push(rms(block) ** 2); if (this.power.length > 3) this.power.shift();
    const level = db(Math.sqrt(this.power.reduce((s, p) => s + p, 0) / this.power.length)); // one block is too short for a low hum
    if (!this.take) {
      this.pre.push(block); if (this.pre.length > 25) this.pre.shift();
      this.room.push(level); if (this.room.length > 3 * TICK) this.room.shift();
      if (this.room.length % 10 === 0 || this.room.length === 3 * TICK) this.noise = Math.max(-80, [...this.room].sort((a, b) => a - b)[this.room.length >> 2]);
      if (!this.ready) return null;
      this.loud = level > Math.max(this.noise + 12, -52) ? this.loud + 1 : 0;
      if (this.loud < 3) return null;
      this.late = this.pre.length < 12; // she was already speaking: the beginning is missing
      this.take = this.pre.slice(); this.voiced = 3; this.last = this.take.length;
      return 'start';
    }
    this.take.push(block);
    if (level > Math.max(this.noise + 7, -57)) { this.voiced++; this.last = this.take.length; }
    if (this.take.length > 7 * TICK) return this.done('long');
    if (this.take.length - this.last < this.pause * TICK) return null;
    if (this.voiced < 10 || this.late) { this.reset(); return 'nothing'; } // a knock or half a word
    return this.done('');
  }
  reset() { this.take = null; this.pre = []; this.loud = 0; }
  done(trouble) {
    const samples = new Float32Array(this.take.reduce((n, b) => n + b.length, 0));
    let at = 0; for (const b of this.take) { samples.set(b, at); at += b.length; }
    let clipped = 0; for (const x of samples) if (Math.abs(x) > 0.985) clipped++;
    if (trouble) this.room = []; // it is noisy here now: listen to the room again
    this.reset();
    return { samples, noise: this.noise, trouble: trouble || (clipped > 5 ? 'loud' : loudness(samples, this.rate) - this.noise < 20 ? 'quiet' : '') };
  }
}

/* loudness of the speech itself, without the pauses, in dB */
function loudness(x, rate) {
  const n = Math.round(rate / 20), parts = [];
  for (let i = 0; i < x.length; i += n) parts.push(rms(x.subarray(i, i + n)));
  const top = Math.max(...parts), speech = parts.filter((p) => p > top * 0.2);
  return db(Math.sqrt(speech.reduce((s, p) => s + p * p, 0) / speech.length));
}

/* cuts the silence off, keeping quiet beginnings and endings of the word */
function trimWord(x, rate, noise) {
  const n = Math.round(rate / 100), levels = [];
  for (let i = 0; i + n <= x.length; i += n) levels.push(db(rms(x.subarray(Math.max(0, i - n), i + 2 * n))));
  const on = Math.max(Math.max(...levels) - 36, noise + 6), parts = [];
  levels.forEach((l, i) => {
    if (l <= on) return;
    const p = parts[parts.length - 1];
    if (p && i - p[1] < 13) p[1] = i; else parts.push([i, i]);
  });
  const short = (p) => p[1] - p[0] < 5;
  while (parts.length > 1 && short(parts[0]) && parts[1][0] - parts[0][1] > 20) parts.shift(); // a click before the word
  while (parts.length > 1 && short(parts[parts.length - 1]) && parts[parts.length - 1][0] - parts[parts.length - 2][1] > 25) parts.pop();
  if (!parts.length) return x;
  return x.slice(Math.max(0, parts[0][0] * n - Math.round(rate * 0.06)), (parts[parts.length - 1][1] + 1) * n + Math.round(rate * 0.14));
}

/* fridges, fans and traffic hum below any voice */
const noRumble = (f) => { f.type = 'highpass'; f.frequency.value = 80; f.Q.value = -3; };

/* the finished recording: no rumble, the loudness of the other voices, no hard edges */
async function polish(x, rate, speed) {
  const off = new OfflineAudioContext(1, Math.ceil(x.length / rate / speed * RATE), RATE);
  const src = off.createBufferSource(), low = off.createBiquadFilter();
  src.buffer = off.createBuffer(1, x.length, rate); src.buffer.copyToChannel(x, 0);
  src.playbackRate.value = speed;
  noRumble(low);
  src.connect(low).connect(off.destination); src.start();
  const y = (await off.startRendering()).getChannelData(0);

  const gain = 10 ** (Math.min(-15 - loudness(y, RATE), 30) / 20), ceiling = 0.89;
  const hold = new Float32Array(y.length); // limiter: turns down smoothly before a peak and back up after it
  let g = 1;
  for (let i = y.length - 1; i >= 0; i--) { g = Math.min(ceiling / Math.max(ceiling, Math.abs(y[i] * gain)), g + 1 / (RATE * 0.004)); hold[i] = g; }
  g = 1;
  for (let i = 0; i < y.length; i++) { g = Math.min(hold[i], g + 1 / (RATE * 0.06)); hold[i] = g; }

  const before = Math.round(RATE * 0.03), after = Math.round(RATE * 0.12); // phones swallow the very edges
  const out = new Float32Array(before + y.length + after), rise = RATE * 0.008, fall = RATE * 0.04;
  for (let i = 0; i < y.length; i++) out[before + i] = y[i] * gain * hold[i] * Math.min(1, i / rise, (y.length - i) / fall);
  return out;
}

function wavBlob(x) {
  const v = new DataView(new ArrayBuffer(44 + x.length * 2));
  const text = (at, s) => [...s].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  text(0, 'RIFF'); v.setUint32(4, 36 + x.length * 2, true); text(8, 'WAVEfmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, RATE, true); v.setUint32(28, RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  text(36, 'data'); v.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, x[i])) * 32767), true);
  return new Blob([v], { type: 'audio/wav' });
}

/* ---------- microphone ---------- */

const TAP = `registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.size = Math.round(sampleRate / ${TICK}); this.buf = new Float32Array(this.size); this.n = 0; }
  process([input]) {
    const x = input[0];
    if (x) for (let i = 0; i < x.length; i++) {
      this.buf[this.n++] = x[i];
      if (this.n === this.size) { this.port.postMessage(this.buf.slice()); this.n = 0; }
    }
    return true;
  }
})`;

const mic = {
  ctx: null, stream: null,
  async open(onBlock, onLost) {
    // the browser's own "improvements" for calls spoil a voice recording
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new AudioContext();
    try {
      await ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([TAP], { type: 'text/javascript' })));
      await ctx.resume();
    } catch (e) { stream.getTracks().forEach((t) => t.stop()); ctx.close(); throw e; }
    const tap = new AudioWorkletNode(ctx, 'tap', { channelCount: 1, channelCountMode: 'explicit' });
    tap.port.onmessage = (e) => { if (this.ctx === ctx) onBlock(e.data); };
    const low = ctx.createBiquadFilter(); noRumble(low); // or the hum would pass for speech
    ctx.createMediaStreamSource(stream).connect(low).connect(tap).connect(ctx.destination); // the tap itself is silent
    this.close();
    this.ctx = ctx; this.stream = stream;
    const [track] = stream.getAudioTracks();
    track.onended = () => { if (this.ctx === ctx) onLost(); };
    return track.label;
  },
  close() {
    if (!this.ctx) return;
    this.stream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    this.ctx.close(); this.ctx = this.stream = null;
  },
};

/* ---------- words ---------- */

const SCENE_GROUPS = [
  ['rain', 'Игра «Дождик»', ['ask', 'bloom', 'rainbow', 'buds']],
  ['tower', 'Игра «Башня»', ['ask', 'block', 'roof', 'ready', 'fall']],
  ['bedtime', 'Игра «Бай-бай»', ['ask', 'warm', 'lamp', 'dark', 'light', 'night', 'morning']],
  ['tree', 'Игра «Наряди ёлку»', ['ask', 'star', 'light']],
  ['window', 'Игра «Окошко»', ['ask', 'deer', 'rabbit', 'fox']],
  ['surprise', 'Игра «Сюрприз!»', ['ask', 'fox', 'rabbit', 'bear', 'all']],
  ['snowman', 'Игра «Снеговик»', ['ask', 'base', 'head', 'ready', 'gift']],
];
const folderOf = (w) => w.path.split('/')[0];
const topicOf = (w) => (folderOf(w) === 'scenes' ? w.path.split('/')[1].split('_')[1] : folderOf(w));

const GROUPS = [
  ['fruits', 'Фрукты'], ['food', 'Еда'], ['toys', 'Игрушки'], ['transport', 'Транспорт'], ['weather', 'Погода'],
  ['emotions', 'Эмоции'], ['colors', 'Цвета'], ['shapes', 'Фигуры'], ['numbers', 'Цифры'],
  ['letters', 'Буквы', 'название буквы'],
  ['ui', 'Названия игр', 'это игра говорит в меню; названия игр – если включить их в настройках'],
  ...SCENE_GROUPS.map(([id, title]) => [id, title, 'голос сам станет повыше, как у монстрика']),
  ['monsters', 'Фразы монстриков', 'говори весело: голос сам станет повыше, как у монстрика'],
  ['reactions', 'Реакции монстриков и зверят', 'голос сам станет повыше'],
  ['friends', 'Монстрики, модница и зеркальце', 'голос сам станет повыше'],
  ['find', 'Игра «Найди!»', 'голос сам станет повыше, как у монстрика'],
  ['pages', 'Картинки для раскраски'],
];
const $screen = document; // critters.js: the faces here watch the pointer too
const findItem = (topic, key) => (DATA.topics[topic] || DATA[topic]).find((i) => i.key === key); // in the game it comes from app.js
const HIGHER = ['monsters', 'reactions', 'friends', 'find', 'scenes']; // folders: these are saved in the monster's voice
const SHAPES = { circle: '●', square: '■', triangle: '▲', star: '★', heart: '♥', oval: '⬬', rectangle: '▬', diamond: '◆' }; // drawn as text

let words = [];  // { path, say, done, topic, title, hint, before }
let at = 0;      // the word on the stage
let run = false; // reading on, word after word
let redo = false; // one word picked from the list to say again
let turn = 0;    // everything that was going on before a key press is dropped
let visit = 0;   // the same for opening the microphone
let ear = null;
let unsaved = null; // { word, blob } the server did not take
let faint = null;   // the word that was hard to hear once: the second time it is kept as it is
let weak = false;   // ... and so are the words after it: this microphone or room will not get better
let last = -1;      // the word said just now: «Назад» returns to it
const player = new Audio();

const word = () => words[at];
const mode = (m) => { $('stage').dataset.mode = m; };
const say = (text, kind = '') => { $('status').textContent = text; $('status').className = kind; };

function picture(w) {
  const box = $('picture'), key = w.path.split('/').pop().replace(/^ru_|\.wav$/g, '');
  box.classList.remove('moody');
  const sign = (text, color) => `<b class="sign" style="color:${color}">${text}</b>`;
  const item = (DATA.topics[w.topic] || DATA[w.topic] || []).find((i) => i.key === key);
  if (w.path.startsWith('scenes/')) box.innerHTML = iconSVG(w.topic, 'ru');
  else if (w.topic === 'letters') box.innerHTML = sign(DATA.lettersRu[parseInt(key, 10) - 1][0], '#2f9bff');
  else if (w.topic === 'numbers') box.innerHTML = sign(parseInt(key, 10), '#8e6bff');
  else if (w.topic === 'colors') box.innerHTML = `<div class="swatch" style="background:${item.hex}"></div>`;
  else if (w.topic === 'shapes') box.innerHTML = sign(SHAPES[key] + '\uFE0E', item.color);
  else if (w.topic === 'reactions') { // the face this sound belongs to
    box.innerHTML = monsterSVG(YUM_MONSTER);
    if (REACTIONS[key]) makeFace(box, REACTIONS[key].eyes, REACTIONS[key].lips);
  } else if (w.topic === 'find') {
    box.innerHTML = findArt(Object.keys(FIND).find((group) => FIND[group][key]), key);
  } else if (w.topic === 'pages') {
    box.innerHTML = pictureSVG(PAGES[key === 'newyear' ? 'santa' : key]);
  } else if (GIRL_LINES[key]) { // as she is when she says it
    box.innerHTML = key === 'girl_eyes' ? girlSVG(GIRL_LOOKS[0]) : fashionIcon();
  } else if (MASK_LINES[key]) {
    const who = key.slice(5);
    box.innerHTML = MASKS[who] ? maskSVG(who, MASKS[who].face) : key === 'mask_start' ? cameraSVG() : mirrorIcon();
  } else if (TEETH_LINES[key]) {
    box.innerHTML = teethSVG(TEETH_CAST[0]);
  } else if (w.topic === 'friends') { // the one who says it
    const line = CHAT[key], ids = Object.keys(CHAT);
    box.innerHTML = monsterSVG(CHAT_CAST[Math.max(0, ids.indexOf(key)) % CHAT_CAST.length] || CHOIR_MONSTER);
    if (line) makeFace(box, line.eyes, line.lips);
  } else if (w.topic === 'monsters' || !item) {
    const id = key.replace(/^world_/, 'w_');
    const own = { chat: chatIcon, teeth: teethIcon, rides: rideIcon, find: findIcon, pages: pagesIcon, fashion: fashionIcon, mirror: mirrorIcon }[key];
    box.innerHTML = w.topic === 'ui' && own ? own() : w.topic === 'ui' && ICONS[id] ? iconSVG(id, 'ru') : monsterSVG(key === 'yum' ? YUM_MONSTER : CHOIR_MONSTER);
  } else {
    box.innerHTML = thingSVG(item);
    if (DRAWN_TOPICS.includes(w.topic)) return;
    const img = new Image(); // the picture this card has in the game, if it is a real one
    img.onload = () => { if (img.naturalWidth > 8 && word() === w) box.replaceChildren(img); };
    img.src = `/toddler-game/assets/${w.topic}/${key}.png`;
  }
}

function show(i) {
  at = (i + words.length) % words.length;
  const w = word();
  $('group').textContent = w.title;
  picture(w);
  $('word').textContent = w.say[0].toUpperCase() + w.say.slice(1);
  $('hint').textContent = w.hint;
  refresh();
}

function refresh() {
  const w = word(), done = words.filter((x) => x.done).length;
  $('count').textContent = `${done} из ${words.length}`;
  $('bar').style.width = `${done / words.length * 100}%`;
  $('pack').setAttribute('aria-disabled', !done);
  $('play').disabled = $('drop').disabled = !w.done;
  $('undo').hidden = !w.before;
  $('main').innerHTML = run
    ? '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>Пауза'
    : `<svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>${w.done ? 'Записать ещё раз' : 'Начать'}`;
  document.querySelectorAll('.topic').forEach((box) => {
    const all = words.filter((x) => x.topic === box.dataset.topic), n = all.filter((x) => x.done).length;
    box.classList.toggle('all', n === all.length);
    box.querySelector('h2 span').textContent = `${n} из ${all.length}`;
  });
  document.querySelectorAll('.chips button').forEach((b, i) => {
    b.classList.toggle('done', !!words[i].done);
    b.classList.toggle('now', i === at);
    b.setAttribute('aria-label', words[i].say + (words[i].done ? ', записано' : ''));
  });
}

function buildList() {
  for (const [topic, title] of GROUPS) {
    const box = document.createElement('div');
    box.className = 'topic'; box.dataset.topic = topic;
    box.innerHTML = `<h2>${title}<span></span></h2><div class="chips"></div>`;
    words.forEach((w, i) => {
      if (w.topic !== topic) return;
      const b = document.createElement('button');
      b.textContent = w.say;
      b.onclick = () => { stop(); show(i); if (w.done) listen(w); else say('Нажми «Начать» и скажи слово'); };
      box.lastChild.append(b);
    });
    $('list').append(box);
  }
}

/* ---------- saving ---------- */

async function server(method, w, body) {
  const r = await fetch('/words?path=' + encodeURIComponent(w.path), { method, body, headers: body ? { 'Content-Type': 'audio/wav' } : {} });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || r.status);
  w.done = (await r.json()).done;
}
const recording = (w) => `/toddler-game/my-voice/${w.path}?v=${w.done}`;

/* keeps the recording it replaces until the page is closed, so a bad retake can be undone */
async function save(w, blob) {
  const old = w.done ? await fetch(recording(w)).then((r) => (r.ok ? r.blob() : null)) : null;
  await server('POST', w, blob);
  w.before = old;
}

function sound(url) {
  player.src = url;
  return new Promise((done) => {
    player.onended = player.onerror = player.onpause = done;
    player.play().catch(done);
  });
}

async function listen(w) {
  const mine = ++turn;
  say('Слушаем…');
  await sound(recording(w));
  if (mine === turn) say('');
}

/* ---------- reading the words ---------- */

const wait = (skip = 25) => { // for the word on the stage
  const old = ear;
  const text = word().say; // «а-а… апчхи!» and «Я хочу спать. Спокойной ночи!» have a pause inside
  const pause = word().topic === 'reactions' ? 1.1 : /[.!?] /.test(text) ? 1.3 : /[ ,]/.test(text) ? 0.85 : 0.6;
  ear = new Ear(mic.ctx.sampleRate, pause, skip);
  if (old) { ear.room = old.room; ear.noise = old.noise; }
  mode('wait'); say(ear.ready ? 'Говори' : 'Тихо, слушаю комнату…');
};

function onBlock(block) {
  $('level').style.transform = `scaleX(${Math.max(0, Math.min(1, (db(rms(block)) + 65) / 60)).toFixed(3)})`;
  if (!run || !/wait|hear/.test($('stage').dataset.mode)) return;
  const silentBefore = ear.ready, r = ear.push(block);
  if (!silentBefore && ear.ready) say('Говори');
  if (r === 'start') { mode('hear'); say('Слышу…'); }
  else if (r === 'nothing') { mode('wait'); say('Говори'); }
  else if (r) took(r);
}

const nextEmpty = () => [...words.keys()].map((i) => (at + 1 + i) % words.length).find((i) => !words[i].done);

const TROUBLE = {
  loud: 'Слишком громко. Отодвинься чуть дальше и скажи ещё раз',
  quiet: 'Плохо слышно. Подвинься ближе и скажи ещё раз',
  long: 'Слышу шум без остановки. Подожди, пока станет тихо, и скажи ещё раз',
};

async function took({ samples, noise, trouble }) {
  const mine = turn, w = word(), rate = mic.ctx.sampleRate;
  mode('busy');
  if (trouble === 'quiet' && (weak || faint === w)) { trouble = ''; weak = true; }
  faint = trouble === 'quiet' ? w : null;
  if (trouble) {
    say(TROUBLE[trouble], 'bad');
    await sleep(2200);
    if (mine === turn) wait(0);
    return;
  }
  last = at;
  let blob;
  try {
    blob = wavBlob(await polish(trimWord(samples, rate, noise), rate, HIGHER.includes(folderOf(w)) ? MONSTER_SPEED : 1));
    await save(w, blob);
  } catch (e) {
    console.error(e);
    if (blob) unsaved = { word: w, blob };
    stop();
    say('Не сохранилось: похоже, редактор выключен. Запусти его и нажми красную кнопку', 'bad');
    return;
  }
  refresh();
  if (mine !== turn) return;
  say('Записано', 'good');
  if ($('echo').checked) await sound(URL.createObjectURL(blob));
  await sleep(350);
  if (mine !== turn) return;
  if (redo) { stop(); say('Записано заново', 'good'); return; }
  const next = nextEmpty();
  if (next === undefined) { stop(); say('Все слова записаны! Теперь нажми «Файл для телефона»', 'good'); return; }
  show(next); wait(0);
}

async function start() {
  const mine = ++visit;
  turn++;
  player.pause();
  run = true; redo = !!word().done; weak = false; mode('busy'); refresh();
  try {
    if (unsaved) {
      const u = unsaved;
      await save(u.word, u.blob); unsaved = null;
      if (mine !== visit) return;
      if (word() === u.word) { // it was this word that waited for the server
        const next = nextEmpty();
        if (redo || next === undefined) { stop(); say('Теперь сохранилось', 'good'); return; }
        show(next);
      }
    }
    say('Разреши доступ к микрофону');
    const name = await mic.open(onBlock, () => { stop(); say('Микрофон отключился. Нажми красную кнопку, чтобы продолжить', 'bad'); });
    if (mine !== visit) { if (!run) mic.close(); return; }
    const wireless = /airpods|bluetooth|hands-?free|беспровод/i.test(name);
    $('micName').textContent = (name ? `Микрофон: ${name}. ` : '') + (wireless ? 'У беспроводных наушников звук хуже: лучше выбери в настройках звука встроенный микрофон.' : '');
    $('micName').className = wireless ? 'bad' : '';
    ear = null; wait();
  } catch (e) {
    console.error(e);
    if (mine !== visit) return;
    stop();
    say(unsaved ? 'Всё ещё не сохраняется: проверь, запущен ли редактор'
      : e.name === 'NotAllowedError' ? 'Браузер не пустил к микрофону. Разреши его для этой страницы в настройках браузера. Если там уже разрешено, то в Системных настройках Mac: Конфиденциальность и безопасность → Микрофон, и перезапусти браузер'
        : e.name === 'NotFoundError' ? 'Микрофон не найден' : 'Микрофон не включился: ' + e.message, 'bad');
  }
}

function stop() {
  turn++; visit++; run = false; redo = false; last = -1;
  mic.close(); player.pause();
  mode('idle'); say(''); $('level').style.transform = '';
  refresh();
}

function step(d) {
  const reading = run;
  turn++; player.pause(); redo = false; last = -1;
  show(at + d);
  if (!reading) say('');
  else if (mic.ctx) wait();
}

$('main').onclick = () => {
  if (!run) { start(); return; }
  const next = !redo && last === at ? nextEmpty() : undefined; // paused after a word was said: go on with the next one
  stop();
  if (next !== undefined) show(next);
  say('Пауза');
};
$('prev').onclick = () => step(run && last >= 0 ? last - at : -1);
$('next').onclick = () => {
  if (run && $('stage').dataset.mode === 'hear' && ear.voiced >= 10 && ear.pause > 0.2) ear.pause = 0.2; // the word is being said: keep it
  else step(1);
};
document.addEventListener('visibilitychange', () => { if (document.hidden && run) $('main').click(); }); // talk near a forgotten tab is not a word
$('play').onclick = () => { const w = word(); if (run) stop(); listen(w); };
$('drop').onclick = async () => {
  const w = word(); stop();
  if (!confirm(`Удалить запись «${w.say}»? ${['rain', 'tower', 'bedtime'].includes(topicOf(w)) ? 'Без неё игра здесь промолчит.' : 'Игра снова скажет это слово прежним голосом.'}`)) return;
  try {
    const old = await fetch(recording(w)).then((r) => (r.ok ? r.blob() : null));
    await server('DELETE', w); w.before = old; say('Запись удалена');
  } catch (e) { say('Не удалилось: ' + e.message, 'bad'); }
  refresh();
};
$('undo').onclick = async () => {
  const w = word(); stop();
  try { await save(w, w.before); refresh(); listen(w); } catch (e) { say('Не вернулось: ' + e.message, 'bad'); }
};
document.addEventListener('keydown', (e) => {
  const key = { Space: 'main', ArrowLeft: 'prev', ArrowRight: 'next' }[e.code];
  if (!key || e.metaKey || e.ctrlKey || e.altKey || !words.length || e.target.matches('input, summary, a')) return;
  if (e.code === 'Space' && e.target.matches('button')) return; // chosen with the Tab key
  e.preventDefault();
  if (!e.repeat) $(key).click();
});
document.addEventListener('click', (e) => { const b = e.target.closest('button, input, summary, a'); if (b && e.detail) b.blur(); }); // the space bar belongs to the red button

(async () => {
  let list;
  try { list = await (await fetch('/words')).json(); } catch (e) { list = null; }
  if (!Array.isArray(list)) {
    document.querySelectorAll('#stage button').forEach((b) => { b.disabled = true; });
    say('Эта страница работает только из запущенного редактора: http://localhost:3042/record.html', 'bad');
    return;
  }
  // as in the game, not by the alphabet
  const order = [
    ...SCENE_GROUPS.flatMap(([game, , lines]) => lines.map((id) => `scenes/ru_${game}_${id}.wav`)),
    ...Object.keys(REACTIONS).map((id) => `reactions/ru_${id}.wav`),
    ...Object.keys({ ...CHAT, ...TEETH_LINES, ...GIRL_LINES, ...MASK_LINES }).map((id) => `friends/ru_${id}.wav`),
  ];
  list.sort((a, b) => order.indexOf(a.path) - order.indexOf(b.path));
  words = GROUPS.flatMap(([topic, title, hint = '']) => list.filter((w) => topicOf(w) === topic).map((w) => ({ ...w, topic, title, hint: [w.hint, hint].filter(Boolean).join(' · ') })));
  buildList();
  function openGroup() {
    const topic = location.hash.slice(1);
    const first = words.findIndex((w) => w.topic === topic);
    const next = words.findIndex((w) => !w.done && (first < 0 || w.topic === topic));
    show(next < 0 ? Math.max(0, first) : next);
  }
  openGroup();
  window.addEventListener('hashchange', () => { if (!run && !unsaved) openGroup(); });
  say('Нажми «Начать» и говори слова по одному. Страница сама поймёт, когда слово закончилось');
})();
