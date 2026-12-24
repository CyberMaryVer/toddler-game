/* The present after a puzzle: a box to open, and something new inside every time.

   Surprises are taken out of a hat that is kept between visits (localStorage 'tg-gifts'): nothing
   comes again until everything has been there. Monsters, boxes and flying things are also drawn
   differently every time.
   Plain script, loaded after moods.js; app.js and play.js helpers are only used at run time. */
'use strict';

/* ---------- the box ---------- */

function newBox() {
  const paper = pickOne(['#2f9bff', '#ff7eb6', '#43c06b', '#8e6bff', '#ff9f2e', '#19c2b2']);
  const ribbon = pickOne(['#ffd23e', '#f25c54', '#ffffff', '#8e6bff', '#ff7eb6'].filter((c) => c !== paper));
  return { paper, ribbon, print: Math.floor(Math.random() * 4) };
}

function boxSVG({ paper, ribbon, print }) {
  const { P, L, F, C, E, R, G, dk } = PEN;
  const light = 'rgba(255,255,255,.55)', edge = ribbon === '#ffffff' ? '#a9b4d0' : dk(ribbon);
  const spots = [[48, 122], [66, 148], [46, 172], [134, 122], [154, 146], [136, 172]];
  const prints = [
    () => spots.map(([x, y]) => C(x, y, 6.5, light, 0)).join(''),
    () => L('M46 110 V184 M66 110 V184 M134 110 V184 M154 110 V184', light, 8),
    () => spots.map(([x, y]) => G(`translate(${x} ${y}) scale(.3)`, F('M0 24 C-34 0 -26 -26 0 -12 C26 -26 34 0 0 24 Z', light))).join(''),
    () => spots.map(([x, y]) => L(`M${x - 6} ${y} H${x + 6} M${x} ${y - 6} V${y + 6}`, light, 5)).join(''),
  ];
  return `<svg class="gift-box" viewBox="0 0 200 200" aria-hidden="true">
    ${E(100, 98, 70, 13, shade(paper, 0.45), 6, dk(paper))}
    <g class="gift-front">${P('M30 100 H170 V178 Q170 192 156 192 H44 Q30 192 30 178 Z', paper)}${prints[print]()}${R(87, 100, 26, 92, 0, ribbon, 5, edge)}</g>
    <g class="gift-lid">${P('M98 58 C70 20 32 22 38 46 C42 62 74 64 98 58 Z M102 58 C130 20 168 22 162 46 C158 62 126 64 102 58 Z', ribbon, 6, edge)}
      ${R(18, 64, 164, 38, 11, paper)}${L('M30 74 H80', light, 6)}${R(85, 64, 30, 38, 0, ribbon, 5, edge)}${C(100, 58, 13, ribbon, 6, edge)}</g></svg>`;
}

/* ---------- what may be inside ---------- */

/* a toy moves and sounds in its own way */
const TOY_PLAY = {
  ball: ['m-hops', () => [0, 0.4, 0.8].forEach((w) => blip(190, 420, 0.13, 0.13, 'sine', w))],
  teddy: ['m-lean', () => hum([0, 262, 'u', 260], [300, 330, 'u', 380])],
  doll: ['m-dance', () => hum([0, 392, 'a', 180], [220, 494, 'a', 180], [440, 587, 'a', 420])],
  blocks: ['m-shake', () => [0, 1, 2, 4].forEach((n, i) => setTimeout(() => sfx.plink(n), i * 140))],
  puzzle: ['m-tilt', () => [2, 4, 5].forEach((n, i) => setTimeout(() => sfx.plink(n), i * 160))],
  drum: ['m-beats', () => [0, 0.25, 0.5, 0.65, 0.8].forEach((w) => { blip(170, 70, 0.16, 0.22, 'sine', w); hiss(0.06, 1800, 0.1, w); })],
  balloon: ['m-sway', () => sfx.squeak()],
  robot: ['m-dance', () => sfx.beep()],
};
const HAT = MONSTER_TOPS[4]; // for animals that come as guests
/* swarms: what flies out; `rise` floats away, the others jump up and sail down */
const SWARMS = { balloon: 'rise', butterfly: 'rise', bubble: 'rise', note: 'rise', heart: '', star: '', flower: '', snow: '', leaf: '' };

/* id -> { html, first(thing), again(thing, n) }; swarms have no html */
function openSurprise(id) {
  const [kind, key] = id.split(':');
  if (kind === 'toy') {
    const toy = findItem('toys', key), [move, sound] = TOY_PLAY[key] || ['m-hop', sfx.tada];
    const say = () => speakItem('toys', toy);
    return { html: thingSVG(toy), first: (thing) => { replay(thing, move); say(); },
      again: (thing, n) => { replay(thing, move); if (n % 2) sound(); else say(); } };
  }
  if (kind === 'guest') {
    const guest = findItem('animals', key), say = (thing) => { replay(thing, 'm-hop'); speakItem('animals', guest); };
    return { html: critterSVG(key).replace('</svg>', `<g transform="${key === 'frog' ? 'translate(44 17) scale(.56)' : 'translate(24 14) scale(.76)'}">${HAT('', '#b03a78')}</g></svg>`), first: say,
      again: (thing, n) => { if (n % 2) react(thing, outOfHat('present', TREATED)); else { makeFace(thing); say(thing); } } };
  }
  if (kind === 'monster') {
    const any = (list) => Math.floor(Math.random() * list.length);
    return { html: monsterSVG({ color: pickOne(MONSTER_COLORS), body: any(MONSTER_BODIES), eyes: any(MONSTER_EYES), mouth: any(MONSTER_MOUTHS), top: any(MONSTER_TOPS) }),
      first: (thing) => react(thing, pickOne(['dance', 'giggle', 'kiss'])), again: (thing) => react(thing, outOfHat('present', TREATED)) };
  }
  if (kind === 'song') { // the picture sings the beginning of its song
    const me = { thing: null }; // the picture may be drawn anew when the screen is turned
    let stop = null, voice = null;
    const hush = () => { if (stop) stop(); if (voice) voice.stop(); stop = voice = null; };
    const sing = () => {
      hush();
      stopAllSound();
      stop = playTune(key, ({ freq }, ms) => {
        const now = voice = singNote(freq, pickOne(['a', 'o', 'a']));
        setTimeout(now.stop, ms * 0.8);
        me.thing.animate([{ transform: 'none' }, { transform: 'scale(1.05, .95)' }, { transform: 'translateY(-4%) scale(.97, 1.04)' }, { transform: 'none' }], { duration: Math.min(ms, 420) });
      }, () => { stop = null; }, TUNES[key].part || 16);
    };
    return Object.assign(me, { html: iconSVG('s_' + key), first: sing, again: () => (stop ? false : sing()), busy: () => !!stop, hush });
  }
  return { swarm: key };
}

const SURPRISES = () => [
  DATA.topics.toys.map((t) => 'toy:' + t.key),
  DATA.animals.map((a) => 'guest:' + a.key),
  CHOIR_SONGS.map((s) => 'song:' + s),
  Object.keys(SWARMS).map((s) => 'swarm:' + s),
  [1, 2, 3, 4, 5, 6, 7, 8].map((n) => 'monster:' + n),
];

let giftHat = []; // the same list as in localStorage, for browsers that do not let us write there
function nextSurprise() {
  const all = SURPRISES();
  let hat = giftHat;
  try { hat = JSON.parse(localStorage.getItem('tg-gifts')) || hat; } catch (e) { /* corrupt or forbidden */ }
  hat = Array.isArray(hat) ? hat.filter((id) => all.some((kind) => kind.includes(id))) : [];
  if (!hat.length) { // every kind is spread evenly, so toys do not come one after another
    hat = all.flatMap((kind) => shuffled(kind).map((id, i) => [id, (i + Math.random()) / kind.length])).sort((a, b) => a[1] - b[1]).map(([id]) => id);
  }
  const id = hat.shift();
  giftHat = hat;
  try { localStorage.setItem('tg-gifts', JSON.stringify(hat)); } catch (e) { /* private mode */ }
  return id;
}

/* n small things fly out of the box and float about; each can be caught */
function letOut(room, box, kind, n) {
  const W = room.clientWidth, H = room.clientHeight, r = room.getBoundingClientRect(), b = box.getBoundingClientRect();
  const size = Math.max(58, Math.min(W, H) * 0.17), rise = SWARMS[kind] === 'rise';
  const x0 = b.left - r.left + b.width / 2 - size / 2, y0 = b.top - r.top + b.height * 0.42 - size / 2;
  for (let i = 0; i < n; i++) {
    const bit = el('button', 'gift-bit', `<span>${bitSVG(kind)}</span>`);
    bit.setAttribute('aria-label', kind);
    const s = size * (0.8 + Math.random() * 0.5);
    bit.style.cssText = `width:${s}px;height:${s}px;left:${x0}px;top:${y0}px`;
    bit.firstChild.style.animationDelay = -Math.random() * 2 + 's';
    // the places are dealt out evenly over the width, in random order in time
    const x = ((i * 0.618) % 1) * (W - s) - x0, top = (rise ? 0.02 + Math.random() * 0.5 : 0.02 + Math.random() * 0.35) * H - y0;
    const at = (px, py, k, turn = 0) => `translate(${px.toFixed(0)}px, ${py.toFixed(0)}px) scale(${k}) rotate(${turn}deg)`;
    const turn = Math.round(Math.random() * 50 - 25);
    const fly = bit.animate(rise
      ? [{ transform: at(0, 0, 0.1) }, { transform: at(x, top + H * 0.12, 1, turn / 2), offset: 0.22, easing: 'ease-in-out' }, { transform: at(x + turn, top, 1), offset: 0.8, easing: 'ease-in' }, { transform: at(x, -y0 - s * 1.5, 1) }]
      : [{ transform: at(0, 0, 0.1), easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: at(x, top, 1, turn), offset: 0.2, easing: 'ease-in-out' }, { transform: at(x + turn * 0.8, H * 0.62 - y0, 1, -turn), offset: 0.88 }, { transform: at(x + turn * 0.8, H * 0.7 - y0, 0.4, -turn), opacity: 0 }],
    { duration: 6500 + Math.random() * 2200, delay: i * 90, fill: 'both' });
    fly.onfinish = () => bit.remove();
    bit.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); // caught, not a wish for more
      if (bit.classList.contains('caught')) return;
      bit.classList.add('caught');
      fly.pause();
      sfx.plink(i);
      later(bit, () => bit.remove(), 260);
    });
    room.appendChild(bit);
  }
}

/* ---------- the present on the screen ---------- */

/* the whole screen is one button here, so a thumb that holds the phone must not make it deaf:
   every finger counts for itself */
function tapWithAnyFinger(node, onTap) {
  node.addEventListener('pointerdown', (down) => {
    const at = Date.now();
    const up = (e) => {
      if (e.pointerId !== down.pointerId) return;
      ['pointerup', 'pointercancel'].forEach((n) => document.removeEventListener(n, up));
      const slid = Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > SLIDE;
      if (e.type === 'pointerup' && !slid && at >= lastTransition && node.isConnected) fireTap(node, e, onTap);
    };
    ['pointerup', 'pointercancel'].forEach((n) => document.addEventListener(n, up));
  });
}

const PRESENT_WAITS = 15000; // then the box opens by itself
const PRESENT_STAYS = 5000;  // after the last touch, then the next puzzle comes

/* One present: place(stage) puts it next to the finished picture, again after the screen was
   turned; done() is called when it has been played with. */
function bringPresent(wrap, done) {
  const surprise = openSurprise(nextSurprise()), art = boxSVG(newBox());
  let open = false, plays = 0, touched = Date.now(), leaving = null;
  let room, box, thing;

  const play = () => {
    touched = Date.now();
    if (surprise.swarm) {
      if (room.querySelectorAll('.gift-bit').length > 16) return false;
      letOut(room, box, surprise.swarm, plays++ ? 6 : 14);
      if (plays > 1) sfx.plink(plays);
      return undefined;
    }
    return plays++ ? surprise.again(thing, plays - 2) : surprise.first(thing);
  };

  const show = (moving) => { // the picture over the box
    room.classList.add('open');
    if (!surprise.html) return;
    const [x, y, size] = room._thing;
    const holder = el('div', 'gift-thing');
    holder.style.cssText = `width:${size}px;height:${size}px;left:${x - size / 2}px;top:${y - size / 2}px`;
    thing = surprise.thing = el('div', 'gift-in', surprise.html);
    holder.appendChild(thing);
    room.appendChild(holder);
    if (!moving) return;
    const [bx, by] = room._box;
    holder.animate([
      { transform: `translate(${bx - x}px, ${by - y}px) scale(.1)`, easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: 'translate(0, -6%) scale(1.06)', offset: 0.7, easing: 'ease-in-out' },
      { transform: 'none' },
    ], { duration: 900 });
  };

  const unwrap = () => {
    if (open) return;
    open = true;
    touched = Date.now();
    sfx.open();
    moodVoice('surprise');
    show(true);
    later(wrap, () => { sfx.tada(); const r = box.getBoundingClientRect(); sparkle(r.left + r.width / 2, r.top + r.height * 0.3); }, 250);
    afterVoice(wrap, surprise.swarm ? 300 : 950, 2200, () => { if (!plays) play(); });
    const wait = () => {
      // while the song goes on, something still flies about or nobody can see it, the time does not run
      if (document.hidden || (surprise.busy && surprise.busy()) || room.querySelector('.gift-bit')) touched = Date.now();
      const rest = Date.now() - touched;
      if (rest > PRESENT_STAYS && (!voiceBusy() || rest > 3 * PRESENT_STAYS)) done(); // …a voice that never loads must not hold us
      else leaving = later(wrap, wait, 400);
    };
    later(wrap, wait, PRESENT_STAYS);
  };

  leaveScreen = () => { clearTimeout(leaving); if (surprise.hush) surprise.hush(); };

  return {
    place(stage) {
      const first = !room;
      if (room) room.remove();
      room = el('div', 'gift-room', '<div class="gift-sky"></div>');
      wrap.appendChild(room);
      const w = room.getBoundingClientRect(), s = stage.getBoundingClientRect();
      const right = w.right - s.right, below = w.bottom - s.bottom; // the box takes the free side of the picture
      const beside = right > below;
      const side = Math.floor(Math.min(beside ? right : w.width, beside ? w.height : below, 340) * 0.94);
      const sx = s.left - w.left + s.width / 2, sy = s.top - w.top + s.height / 2;
      const [bx, by] = room._box = beside ? [w.width - right / 2, w.height / 2] : [w.width / 2, w.height - below / 2];
      room._thing = [sx, sy, Math.min(s.width, s.height)];
      box = el('div', 'gift-holder', art);
      box.style.cssText = `width:${side}px;height:${side}px;left:${bx - side / 2}px;top:${by - side / 2}px`;
      room.appendChild(box);
      room.addEventListener('pointerdown', () => { touched = Date.now(); }, true);
      tapWithAnyFinger(room, () => (open ? play() : unwrap())); // anywhere: small hands miss
      idleHint = () => (open ? null : box);
      if (open) { show(false); return; }
      if (first) {
        freezeInput(HOLDOVER_FREEZE);
        box.classList.add('gift-comes');
        blip(700, 260, 0.45, 0.05);
        moodVoice('peek');
      }
      const byItself = () => { if (document.hidden) later(room, byItself, 2000); else unwrap(); };
      later(room, byItself, PRESENT_WAITS);
    },
  };
}
