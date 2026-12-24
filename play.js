/* The five play games (peekaboo, bubbles, feeding, pairs, puzzle) and the two
   art games (colouring, drawing).

   One rhythm everywhere: a small action → something is complete → it comes
   alive → the next round. Nothing is ever wrong, nothing is locked, and a touch
   always gets an answer.
   Loaded after critters.js and before app.js; uses app.js helpers at run time. */
'use strict';

const later = (node, fn, ms) => setTimeout(() => { if (node.isConnected) fn(); }, ms);
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
function shuffled(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
/* room for more things: a tablet, but not a phone held sideways */
const roomy = () => window.matchMedia('(min-width: 620px) and (min-height: 481px)').matches;
const SLIDE = 80; // where nothing scrolls or swipes, even a sloppy slide counts as a tap

/* the same game again, with new contents */
function nextRound() {
  stopAllSound(); // the old round's voice does not belong to the new pictures
  if (leaveScreen) leaveScreen();
  leaveScreen = relayout = idleHint = null;
  $screen.innerHTML = '';
  RENDERERS[state.screen]();
  freezeInput(HOLDOVER_FREEZE); // taps meant for the last round must not act on this one
}
/* a spoken line of a character; voices are in assets/monsters */
const LINES = {
  yum: { ru: 'Ням, ням, ням!', en: 'Yum, yum, yum!' },
  thanks: { ru: 'Спасибо! Вкусно!', en: 'Thank you! Yummy!' },
  hello: { ru: 'Привет!', en: 'Hello!' },
};
const sayLine = (id) => playVoice(`assets/monsters/${state.lang}_${id}.wav`, LINES[id][state.lang], state.lang);

/* ---------- peekaboo: somebody hides in a gift, a bush, an egg, behind a door ---------- */

let peekBag = [];
function nextPeek() {
  if (!peekBag.length) {
    peekBag = shuffled([ // everyone appears before anyone repeats
      ...DATA.family.map((p) => ({
        id: p.key, srcs: () => [famUrl(`${p.key}.jpeg`)], emoji: p.emoji,
        play: () => playVoice(famUrl(`${p.key}.wav`), p.ru, 'ru'),
      })),
      ...DATA.animals.map((a) => ({
        id: a.key, srcs: () => pickVariant('animals', a.key), emoji: a.emoji,
        play: () => speakItem('animals', a),
      })),
      { id: 'monster', node: () => el('div', 'peek-monster', monsterSVG(myMonster())), play: monsterGiggle },
    ]);
  }
  return peekBag.pop();
}

function renderPeekaboo() {
  const count = roomy() ? 6 : 4;
  const box = tileScreen('doors', count, 4 / 3);
  const doors = [];
  let last = null;    // the one touched last is the one that speaks
  let busy = false;   // everybody is found, the places are closing

  const moveIn = (door) => { // already now, so the photo is loaded before the place opens
    let who;
    do who = nextPeek(); while (doors.some((d) => d !== door && d._who && d._who.id === who.id));
    door._who = who;
    door.firstChild.innerHTML = '';
    door.firstChild.appendChild(who.node ? who.node() : imgOrEmoji(who.srcs(), who.emoji, 'cover'));
  };

  const finale = () => {
    busy = true;
    doors.forEach((d, i) => later(d, () => { replay(d, 'm-hop'); sfx.plink(i); }, i * 150));
    const bye = count * 150 + 400;
    later(box, () => sayName('peekaboo', T.games.peekaboo), bye);
    doors.forEach((d, i) => later(d, () => { d.classList.remove('open'); if (!i) sfx.close(); }, bye + 900 + i * 120));
    later(box, () => {
      doors.forEach((d) => { delete d.dataset.on; moveIn(d); });
      last = null;
      busy = false;
      freezeInput(HOLDOVER_FREEZE);
    }, bye + 900 + count * 120 + 450);
  };

  HIDES.slice(0, count).forEach((h) => {
    const door = el('button', `tile door way-${h.way}`);
    door.style.setProperty('--sky-in', h.sky);
    door.append(el('div', 'door-back'), ...hidePlace(h));
    doors.push(door);
    makeTappable(door, () => {
      if (busy) return false;
      last = door;
      if (door.dataset.on) { // found already: they are glad to see you again
        replay(door, 'm-hop');
        if (!door.classList.contains('singing')) door._who.play(); // else: just opening, about to speak
        return;
      }
      door.dataset.on = '1';
      sayName('peekaboo', T.games.peekaboo);
      door.classList.add('singing');
      replay(door, 'giggle');
      later(door, () => { door.classList.add('open'); sfx.open(); }, 330);
      afterVoice(door, 850, 1800, () => { // a parent's own «Ку-ку!» may be longer
        door.classList.remove('singing');
        if (last !== door) return;
        door._lastFire = Date.now(); // an impatient second tap must not start the voice again
        door._who.play();
      });
      if (doors.every((d) => d.dataset.on)) afterVoice(box, 1900, 6000, finale);
    }, SLIDE);
    box.appendChild(door);
  });
  doors.forEach(moveIn);
}

/* ---------- bubbles: the child's monster blows them, somebody is inside ---------- */

let riders = []; // who travels in the next bubbles

function renderBubbles() {
  const area = el('div', 'bubble-area fill');
  const blower = el('div', 'blower looks', monsterSVG(myMonster())
    .replace('viewBox="-6 -26 212 246"', 'viewBox="-6 -26 252 246"')
    .replace('</svg>', WAND() + PUFF + '</svg>'));
  area.appendChild(blower);
  $screen.appendChild(area);

  const live = new Map(); // bubble -> true if the monster blew it
  const zoom = () => (area.clientHeight < 400 ? 0.75 // a phone held sideways
    : Math.max(1, Math.min(area.clientWidth / 420, area.clientHeight / 520, 1.6))); // a tablet
  let freed = null;       // {node, inner, item}: the animal that has just come out
  let tune = 0, tuneTimer = null;

  let wide = 0;
  relayout = () => {
    const turned = wide && wide !== area.clientWidth;
    wide = area.clientWidth;
    if (turned) { // everything is somewhere else now: start afresh
      live.forEach((own, b) => b.remove());
      live.clear();
      if (freed) { freed.node.remove(); freed = null; stopAllSound(); }
    }
    const h = Math.max(110, Math.min(area.clientHeight * 0.32, 220));
    const w = h * 252 / 246;
    blower.style.cssText = `width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;left:${((area.clientWidth - w) / 2).toFixed(0)}px`;
    if (turned) [2, 4, 6].forEach(blow);
  };
  relayout();
  const ring = () => [blower.offsetLeft + blower.offsetWidth * 0.857, blower.offsetTop + blower.offsetHeight * 0.374];

  const spawn = (x, y, size, seconds, own, delay) => {
    const b = el('div', 'bubble');
    const inner = el('div', 'bubble-inner');
    const hue = Math.floor(Math.random() * 360);
    inner.style.background =
      `radial-gradient(circle at 32% 30%, rgba(255,255,255,.95) 0%, hsla(${hue} 85% 78% / .5) 55%, hsla(${hue} 75% 62% / .8) 100%)`;
    const left = x - size / 2;
    const to = 14 + Math.random() * Math.max(0, area.clientWidth - size - 28);
    b.style.cssText = `left:${left.toFixed(0)}px;top:${(y - size / 2).toFixed(0)}px;width:${size}px;height:${size}px;`
      + `--dx:${(to - left).toFixed(0)}px;--rise:${(y + size / 2 + 20).toFixed(0)}px;animation-duration:${seconds.toFixed(1)}s`;
    if (delay) b.style.animationDelay = -delay + 's';
    if (own && !freed && !area.querySelector('.rider')) {
      if (!riders.length) riders = shuffled(Object.keys(CRITTERS));
      b.dataset.who = riders.pop();
      b.classList.add('rider');
      inner.innerHTML = critterSVG(b.dataset.who);
    }
    b.appendChild(inner);
    b.addEventListener('animationend', (e) => { if (e.target === b) { live.delete(b); b.remove(); } }); // floated away
    live.set(b, own);
    area.appendChild(b);
    return b;
  };
  const blow = (delay) => {
    const rider = !freed && !area.querySelector('.rider');
    spawn(...ring(), Math.round((rider ? 124 : 84 + Math.random() * 36) * zoom()), 9 + Math.random() * 3, true, delay);
  };

  const puff = () => {
    blower.classList.remove('puffing');
    void blower.offsetWidth;
    blower.classList.add('puffing');
    later(blower, () => blower.classList.add('singing'), 350);
    later(blower, () => { blow(); blip(300, 520, 0.18, 0.05); }, 400);
    later(blower, () => blower.classList.remove('singing'), 650);
    later(blower, () => blower.classList.remove('puffing'), 750);
  };
  [2, 4, 6].forEach(blow);
  const timer = setInterval(() => {
    if (!document.hidden && [...live.values()].filter(Boolean).length < 7) puff();
  }, 1600);
  leaveScreen = () => clearInterval(timer);

  const splash = (x, y, size) => {
    const s = el('div', 'splash', '<svg viewBox="0 0 100 100"><path d="M50 20 V6 M71 29 L81 19 M80 50 H94 M71 71 L81 81 M50 80 V94 M29 71 L19 81 M20 50 H6 M29 29 L19 19" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>');
    s.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
    s.addEventListener('animationend', () => s.remove());
    area.appendChild(s);
  };

  /* the animal grows, says hello, drops to the ground and hops away */
  const release = (key, x, y, size) => {
    const node = el('div', 'freed');
    const inner = el('div', 'freed-in', critterSVG(key));
    const top = Math.max(size * 0.8, y - size / 2); // it grows upwards: keep the ears on the screen
    const left = Math.max(size * 0.3, Math.min(x - size / 2, area.clientWidth - size * 1.3));
    node.style.cssText = `left:${left}px;top:${top}px;width:${size}px;height:${size}px`;
    node.appendChild(inner);
    area.appendChild(node);
    const me = freed = { node, inner, item: findItem('animals', key), at: Date.now() };
    node.classList.add('singing');
    speakItem('animals', me.item);
    node.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }], { duration: 350, easing: 'cubic-bezier(.3,1.5,.6,1)', fill: 'forwards' });
    afterVoice(node, 1000, 3800, () => {
      node.classList.remove('singing');
      const down = area.clientHeight - top - size - 8;
      const side = left + size / 2 < area.clientWidth / 2 ? -1 : 1;
      const away = side < 0 ? -(left + size * 1.6) : area.clientWidth - left + size * 0.6;
      const at = (k, dy, sc) => `translate(${(away * k).toFixed(0)}px, ${(down + dy).toFixed(0)}px) scale(${sc})`;
      node.animate([
        { transform: 'translate(0, 0) scale(1.6)', easing: 'cubic-bezier(.5,0,.9,.6)' },
        { transform: at(0, 0, 1.6), offset: 0.25 },
        { transform: at(0, 0, '1.8, 1.35'), offset: 0.32 },
        { transform: at(0.25, -44, 1.6), offset: 0.48 },
        { transform: at(0.5, 0, '1.7, 1.5'), offset: 0.64 },
        { transform: at(0.75, -44, 1.6), offset: 0.82 },
        { transform: at(1, 0, 1.6) },
      ], { duration: 1700, fill: 'forwards' });
      later(node, () => { node.remove(); if (freed === me) freed = null; stopAllSound(); }, 1750);
    });
  };

  const pop = (b, x, y) => {
    const r = b.getBoundingClientRect(), a = area.getBoundingClientRect();
    const cx = r.left + r.width / 2 - a.left, cy = r.top + r.height / 2 - a.top;
    live.delete(b);
    b.classList.add('popped');
    b.style.animationPlayState = 'paused';
    later(b, () => b.remove(), 200);
    splash(cx, cy, r.width);
    const f = SCALE[tune++ % 6]; // mashing makes a tune
    blip(f * 0.7, f, 0.1, 0.12, 'triangle');
    clearTimeout(tuneTimer);
    tuneTimer = setTimeout(() => { tune = 0; }, 2000);
    if (b.dataset.who) release(b.dataset.who, cx, cy, r.width * 0.64);
  };

  /* the area itself does the aiming: the nearest bubble pops, a sliding hand pops all it crosses */
  let giggled = 0;
  const poke = (x, y, first, mine) => { // mine: the bubble this finger has just blown stays whole
    let best = null, gap = Infinity;
    live.forEach((own, b) => {
      if (b === mine) return;
      const r = b.getBoundingClientRect();
      const g = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2;
      if (g < gap) { gap = g; best = b; }
    });
    const within = (node) => {
      const r = node.getBoundingClientRect();
      return x > r.left && x < r.right && y > r.top && y < r.bottom;
    };
    if (best && gap < 4) { pop(best); return null; }
    if (!first) return null;
    if (freed && within(freed.node)) {
      replay(freed.inner, 'm-hop');
      // it speaks while it stays, and each time to the end of a word
      if (freed.node.classList.contains('singing') && Date.now() - freed.at > TAP_COOLDOWN) {
        freed.at = Date.now();
        speakItem('animals', freed.item);
      }
      return null;
    }
    if (best && gap < 28) { pop(best); return null; }
    if (within(blower)) {
      replay(blower, 'm-hop');
      if (Date.now() - giggled > TAP_COOLDOWN) { giggled = Date.now(); monsterGiggle(); }
      [0, 450, 900].forEach((ms) => later(area, () => { if (live.size < 12) blow(); }, ms));
      return null;
    }
    const a = area.getBoundingClientRect(); // empty sky: a small bubble of the child's own
    blip(300, 520, 0.14, 0.06);
    return live.size < 12 ? spawn(x - a.left, y - a.top, Math.round(64 * zoom()), 5, false) : null;
  };
  const down = new Map(); // finger -> the bubble it has blown
  area.addEventListener('pointerdown', (e) => {
    if (Date.now() < inputFreezeUntil) return;
    e.preventDefault();
    try { area.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    down.set(e.pointerId, poke(e.clientX, e.clientY, true));
  });
  area.addEventListener('pointermove', (e) => { if (down.has(e.pointerId)) poke(e.clientX, e.clientY, false, down.get(e.pointerId)); });
  ['pointerup', 'pointercancel'].forEach((n) => area.addEventListener(n, (e) => down.delete(e.pointerId)));
}

/* ---------- feed the animal: every food is right, each gets its own face ---------- */

const FAVOURITE = {
  monkey: 'banana', mouse: 'cheese', cat: 'milk', horse: 'apple', elephant: 'watermelon',
  dog: 'cookie', rabbit: 'pear', cow: 'bread', frog: 'grapes', bee: 'cherry',
};
const SLURPY = ['soup', 'milk', 'juice', 'porridge'];
const TASTE = { // what this food does to everybody (moods.js); the rest is a surprise
  lemon: 'sour', soup: 'hot', porridge: 'hot', milk: 'slurp', juice: 'slurp', apple: 'crunch', pear: 'crunch', cookie: 'crunch',
};
const FULL = 5; // bites
let eaters = [];
let lastTaste = '';
function tasteOf(key) { // a lemon is always sour; the others only every other time
  const own = TASTE[key];
  lastTaste = own && (key === 'lemon' || own !== lastTaste) ? own : outOfHat('fed', TREATED.filter((m) => m !== 'love' && m !== 'crunch'));
  return lastTaste;
}

function renderFeeding() {
  warmVoices(moodVoices());
  const foods = [];
  DATA.topics.fruits.forEach((it) => foods.push({ cat: 'fruits', it }));
  DATA.topics.food.filter((it) => it.key !== 'water').forEach((it) => foods.push({ cat: 'food', it }));

  const wrap = el('div', 'yum feed fill');
  const pet = el('button', 'yum-pet looks');
  const body = el('div', 'fatten');
  const wish = el('div', 'wish');
  pet.append(body, wish);
  const tray = el('div', 'yum-tray');
  const cards = [0, 1, 2].map(() => el('div', 'yum-candy'));
  tray.append(...cards);

  let eater = null, bites = 0, reaching = 0, leaving = false, pokes = 0;

  const put = (card, food) => { // a new food in the gap: something not on the tray yet
    card._food = food || pickOne(foods.filter((f) => !cards.some((c) => c._food === f)));
    card.appendChild(el('span', 'food fresh', thingSVG(card._food.it, false)));
  };

  const arrive = () => {
    if (!eaters.length) eaters = shuffled(Object.keys(CRITTERS)).filter((k) => !eater || k !== eater.key);
    eater = findItem('animals', eaters.pop());
    bites = 0;
    leaving = false;
    pokes = 0;
    pet.classList.remove('m-leave', 'moody');
    pet.style.setProperty('--fat', 1);
    body.innerHTML = critterSVG(eater.key);
    replay(pet, 'm-enter');
    const love = foods.find((f) => f.it.key === FAVOURITE[eater.key]);
    wish.innerHTML = thingSVG(love.it, false);
    wish.hidden = false;
    if (!cards.some((c) => c._food === love)) { // the favourite is always on the tray
      const card = pickOne(cards.filter((c) => !c._held)); // not out of the child's fingers
      if (card) { card.innerHTML = ''; put(card, love); }
    }
    afterVoice(wrap, 800, 2500, () => { if (!bites && !reaching && !leaving) speakItem('animals', eater); });
  };

  const goodbye = () => {
    replay(pet, 'm-hop');
    sayLine('thanks');
    afterVoice(pet, 1000, 2500, () => {
      pet.classList.add('m-leave');
      later(pet, () => { arrive(); freezeInput(HOLDOVER_FREEZE); }, 800);
    });
  };

  /* first it chews, and when the word of the food has been said, it shows how it was */
  const eat = (food) => {
    const { key } = food.it, slurpy = SLURPY.includes(key);
    pet.style.setProperty('--fat', 1 + 0.035 * ++bites);
    const full = leaving = bites >= FULL;
    const love = key === FAVOURITE[eater.key] && !wish.hidden;
    if (love) wish.hidden = true;
    if (!reaching) makeFace(pet, 'joy', slurpy ? 'suck' : 'chew');
    replay(pet, slurpy ? 'boing' : 'm-chew');
    if (slurpy) sfx.slurp(); else sfx.munch();
    const mine = pet._mood;
    afterVoice(pet, 750, 2000, () => {
      if (full) {
        react(pet, love ? 'love' : outOfHat('full', ['full', 'burp', 'kiss']), goodbye);
      } else if (!reaching && pet._mood === mine) { // no newer bite and no newer food in the fingers
        react(pet, love ? 'love' : tasteOf(key), love ? () => { replay(pet, 'm-hop'); speakItem('animals', eater); } : null);
      }
    });
  };

  /* wherever the food is let go, it flies into the mouth */
  const send = (card, span) => {
    const food = card._food;
    span.classList.add('gone');
    speakItem(food.cat, food.it);
    const c = card.getBoundingClientRect();
    const m = pet.querySelector(pet.classList.contains('moody') ? '.mood-lips' : '.m-sing').getBoundingClientRect(); // measured, so a frog and an elephant are right too
    const tx = m.left + m.width / 2 - c.left - c.width / 2;
    const ty = m.top + m.height / 2 - c.top - c.height / 2;
    const [fx, fy] = span._at;
    span.animate([
      { transform: `translate(${fx}px, ${fy}px) scale(1.15)` },
      { transform: `translate(${fx + (tx - fx) * 0.55}px, ${Math.min(fy, ty) - 40}px) scale(.8)`, offset: 0.55 },
      { transform: `translate(${tx}px, ${ty}px) scale(.22)` },
    ], { duration: 420, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
      if (!wrap.isConnected) return;
      span.remove();
      if (!card.querySelector('.gone')) card.style.zIndex = '';
      if (!--reaching) pet.classList.remove('singing');
      if (!leaving) eat(food);
    };
    later(card, () => { card._held = false; put(card); }, 250);
  };

  cards.forEach((card) => {
    let span = null;
    dragOrTap(card, {
      start() {
        span = card.querySelector('.food:not(.gone)');
        if (!span || leaving) { replay(card, 'boing'); return false; }
        card.style.zIndex = 5;
        card._held = true;
        reaching++;
        makeFace(pet);
        pet.classList.add('singing'); // the mouth opens the moment food is touched
        sfx.lift();
        span.classList.remove('fresh');
        span._at = [0, -24];
        span.style.transform = 'translate(0, -24px) scale(1.15)';
      },
      move(dx, dy) {
        span._at = [dx, dy - 24];
        span.style.transform = `translate(${dx}px, ${dy - 24}px) scale(1.15)`;
      },
      end() { send(card, span); },
    });
  });

  makeTappable(pet, () => { // says its word, and every other time it is ticklish
    if (leaving) return false;
    if (pokes++ % 2 && !reaching) { react(pet, 'giggle'); return; }
    makeFace(pet);
    replay(pet, 'm-hop');
    speakItem('animals', eater);
  });
  idleHint = () => cards.find((c) => !wish.hidden && c._food.it.key === FAVOURITE[eater.key]) || null;

  wrap.append(pet, tray);
  $screen.appendChild(wrap);
  arrive();
  cards.forEach((c) => { if (!c._food) put(c); });
}

/* ---------- pairs: wake the sleeping monsters, the first card waits for its friend ---------- */

let memoryRound = 0;

function renderMemory() {
  const pairs = memoryRound < 2 ? 2 : roomy() ? 4 : 3;
  const box = tileScreen('memory', pairs * 2);

  // one from each group, so no two pictures look alike
  const animals = shuffled(DATA.animals).map((it) => ({ cat: 'animals', it }));
  const things = shuffled(['toys', 'food']).map((cat) => ({
    cat, it: pickOne(DATA.topics[cat].filter((t) => t.key !== 'puzzle')), // nine tiny pictures: unreadable on a card
  }));
  const items = [animals[0], things[0], things[1], animals[1]].slice(0, pairs);

  let waiting = null, closing = null, misses = 0, found = 0, done = false;
  const partner = (card) => cards.find((c) => c !== card && c._item === card._item);
  const hello = (card) => { replay(card, 'm-hop'); speakItem(card._item.cat, card._item.it); };
  const shut = (card) => {
    card.classList.remove('open');
    if (closing === card) closing = null;
    sfx.close();
  };

  const finish = () => {
    done = true;
    afterVoice(box, 900, 3800, () => {
      cards.forEach((c, i) => later(c, () => replay(c, 'm-hop'), i * 110));
      sfx.tada();
      [cards[0], cards[cards.length - 1]].forEach((c) => {
        const r = c.getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2);
      });
      afterVoice(box, 1700, 4000, () => { memoryRound++; nextRound(); });
    });
  };

  const turn = (card) => {
    if (done || card.classList.contains('open')) { hello(card); return; }
    if (closing) shut(closing);
    card.classList.add('open');
    speakItem(card._item.cat, card._item.it);
    if (!waiting) {
      waiting = card;
      card.classList.add('waiting');
      misses = 0;
    } else if (card._item === waiting._item) {
      const pair = [waiting, card];
      pair.forEach((c) => { c.classList.add('matched'); c.classList.remove('waiting'); });
      waiting = null;
      found++;
      later(box, () => {
        pair.forEach((c) => replay(c, 'm-hop'));
        sfx.plink(found * 2);
        later(box, () => sfx.plink(found * 2 + 2), 120);
      }, 450);
      if (found === pairs) finish();
    } else { // only the other one goes back to sleep: the child keeps looking for one known picture
      misses++;
      closing = card;
      const turnId = card._turn = (card._turn || 0) + 1; // it may be opened again before this ends
      afterVoice(card, 1700, 3600, () => { if (closing === card && card._turn === turnId) shut(card); });
      if (misses >= 2) later(box, () => { if (waiting) replay(partner(waiting), 'nudge'); }, 900);
    }
  };

  const cards = shuffled([...items, ...items]).map((item, i) => {
    const card = el('button', 'tile mem-card open');
    const flip = el('div', 'mem-flip');
    const color = MONSTER_COLORS[i % MONSTER_COLORS.length];
    const front = el('div', 'mem-front', sleeperSVG(color));
    front.style.background = color;
    const back = el('div', 'mem-back');
    back.appendChild(imgOrEmoji(`assets/${item.cat}/${item.it.key}.png`, drawnOrEmoji(item.cat, item.it)));
    flip.append(front, back);
    card.appendChild(flip);
    card._item = item;
    makeTappable(card, () => turn(card), SLIDE);
    box.appendChild(card);
    if (memoryRound) replay(card, 'm-enter');
    return card;
  });
  // first a good look at everything
  afterVoice(box, pairs > 2 ? 3000 : 2200, 5500, () => cards.forEach((c, i) => later(c, () => {
    if (c !== waiting && c !== closing && !c.classList.contains('matched')) c.classList.remove('open');
  }, i * 120)));

  idleHint = () => (waiting ? partner(waiting) : null);
}

/* ---------- puzzle: jigsaw pieces with a magnet; the finished friend comes alive and brings a present ---------- */

let puzzleRound = 0;
/* who is in the picture: every animal, the child's own monster and its friends */
const PUZZLE_FRIENDS = () => [
  ...Object.keys(CRITTERS).map((k) => ({ svg: critterSVG(k), speak: () => speakItem('animals', findItem('animals', k)) })),
  ...[myMonster(), ...CHOIR.filter(Boolean), YUM_MONSTER].map((m) => ({ svg: monsterSVG(m), speak: monsterGiggle })),
];

function renderPuzzle() {
  const wrap = el('div', 'puzzle-wrap fill');
  $screen.appendChild(wrap);

  const seed = Math.floor(Math.random() * 97); // which joints stick out — the same after a re-fit
  const solved = new Set(); // pieces already in place — kept when the board is re-fitted
  let cheered = false; // the finished friend has said hello
  let present = null;  // the box that came after that (gifts.js)

  const friends = PUZZLE_FRIENDS();
  const friend = friends[outOfHat('puzzle', friends.map((f, i) => i))];
  const picture = svgImage(sceneSVG(friend.svg), 900, 900);
  picture.onload = () => buildBoard(picture, friend);

  function buildBoard(image, who) {
    if (!wrap.isConnected) return;
    wrap.innerHTML = '';
    const n = [2, 2, 4, 4][puzzleRound % 4];
    const cols = n / 2, rows = 2; // two halves of a face look alike, so two pieces are a top and a bottom

    // board and pieces share the screen: side by side when it is wide and low
    const gap = 14;
    const sideways = wrap.clientHeight < wrap.clientWidth * 0.75;
    wrap.classList.toggle('sideways', sideways);
    const maxW = Math.min(sideways ? wrap.clientWidth * 0.56 : wrap.clientWidth, 560);
    const maxH = sideways ? wrap.clientHeight : wrap.clientHeight * (n > 2 ? 0.5 : 0.56); // more pieces need more tray
    const k = Math.min(maxW / image.naturalWidth, maxH / image.naturalHeight);
    const W = Math.round(image.naturalWidth * k);
    const H = Math.round(image.naturalHeight * k);
    const pw = W / cols, ph = H / rows;
    const trayW = sideways ? wrap.clientWidth - W - gap : wrap.clientWidth;
    const trayH = sideways ? wrap.clientHeight : wrap.clientHeight - H - gap;
    const tab = Math.min(pw, ph) * KNOB; // the tabs need room too
    let small = 0; // how much a waiting piece is scaled down
    for (let c = 1; c <= n; c++) {
      const r = Math.ceil(n / c);
      small = Math.max(small, Math.min(
        (trayW - 10 * (c + 1)) / (c * (pw + 2 * tab)), (trayH - 10 * (r + 1)) / (r * (ph + 2 * tab)), 0.9));
    }

    const cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    const outline = ([c, r]) => piecePath(pw, ph, pieceEdges(c, r, cols, rows, seed));
    const at = ([c, r]) => `translate(${(c * pw).toFixed(1)} ${(r * ph).toFixed(1)})`;

    const stage = el('div', 'puzzle-stage');
    stage.style.width = W + 'px';
    stage.style.height = H + 'px';
    stage.style.backgroundImage = `url("${image.src}")`; // a faint picture under the veil shows what goes where
    stage.append(el('div', 'puzzle-veil'), el('div', 'puzzle-lines',
      `<svg viewBox="0 0 ${W} ${H}">${cells.map((cell) => `<path transform="${at(cell)}" d="${outline(cell)}"/>`).join('')}</svg>`));
    const slots = cells.map((cell) => {
      const s = el('div', 'puzzle-slot', `<svg width="${pw}" height="${ph}"><path d="${outline(cell)}"/></svg>`);
      s.style.cssText = `left:${cell[0] * pw}px;top:${cell[1] * ph}px;width:${pw}px;height:${ph}px`;
      stage.appendChild(s);
      return s;
    });
    const tray = el('div', 'puzzle-tray');
    tray.style.gap = 10 + 2 * tab * small + 'px'; // neighbours may stretch their tabs towards each other
    wrap.append(stage, tray);

    let refitLater = false;
    relayout = () => { // never pull a piece out of the child's fingers
      refitLater = !!wrap.querySelector('.dragging, .flying');
      if (!refitLater) buildBoard(image, who);
    };
    const settle = () => { if (refitLater) relayout(); };

    const complete = (again) => {
      stage.classList.add('done');
      // the friend itself takes the place of the picture
      const live = el('div', 'puzzle-live looks');
      const pet = el('div', '', who.svg);
      live.appendChild(pet);
      stage.appendChild(live);
      const cheer = () => {
        cheered = true;
        replay(pet, 'm-hop');
        pet.classList.add('singing');
        later(pet, () => pet.classList.remove('singing'), 700);
        who.speak();
      };
      makeTappable(live, cheer, SLIDE);
      if (!cheered) {
        later(pet, cheer, 350);
        later(pet, () => replay(pet, 'm-hop'), 1050);
      }
      if (present) present.place(stage); // the screen was turned
      if (again) return;
      sfx.tada();
      const sr = stage.getBoundingClientRect();
      [0.25, 0.75].forEach((x, i) => later(stage, () => sparkle(sr.left + sr.width * x, sr.top + sr.height * 0.4), i * 250));
      afterVoice(wrap, 2300, 4500, () => {
        present = bringPresent(wrap, () => { puzzleRound++; nextRound(); });
        present.place(wrap.querySelector('.puzzle-stage'));
      });
    };

    const place = (i, p) => { // piece i belongs to its slot from now on
      p.classList.remove('dragging', 'flying');
      p.classList.add('locked');
      p.style.transform = p.style.zIndex = '';
      slots[i].classList.remove('hot');
      slots[i].appendChild(p);
    };

    let armed = -1; // the piece tapped once: the next tap sends it home
    const heat = (i, ms) => {
      slots.forEach((s, j) => s.classList.toggle('hot', j === i));
      if (ms) later(slots[i], () => { if (!wrap.querySelector('.dragging')) slots[i].classList.remove('hot'); }, ms);
    };

    const pieces = cells.map((cell, i) => {
      const p = el('div', 'puzzle-piece');
      p.style.width = pw + 'px';
      p.style.height = ph + 'px';
      const cv = pieceCanvas(image, W, H, cell[0], cell[1], cols, rows, seed, Math.min(2, window.devicePixelRatio || 1));
      cv.style.left = cv.style.top = -(Math.min(pw, ph) * KNOB + 4) + 'px';
      p.appendChild(cv);
      return p;
    });

    const lock = (i, ms) => {
      const p = pieces[i];
      if (solved.has(i)) return;
      solved.add(i);
      armed = -1;
      const sp = p.parentElement.getBoundingClientRect(), sl = slots[i].getBoundingClientRect();
      const from = p.style.transform || `scale(${small})`;
      p.classList.remove('dragging');
      p.classList.add('flying');
      p.style.zIndex = 9;
      p.animate([{ transform: from }, { transform: `translate(${sl.left - sp.left}px, ${sl.top - sp.top}px) scale(1)` }],
        { duration: ms, easing: 'ease-out', fill: 'forwards' }).onfinish = (e) => {
        if (!p.isConnected) return;
        e.target.cancel();
        place(i, p);
        sfx.plink(solved.size);
        const r = slots[i].getBoundingClientRect();
        sparkle(r.left + r.width / 2, r.top + r.height / 2);
        if (wrap.querySelectorAll('.locked').length === n) complete();
        settle();
      };
    };

    shuffled(cells.map((cell, i) => i)).forEach((i) => {
      const p = pieces[i];
      if (solved.has(i)) { place(i, p); return; }
      const spot = el('div', 'puzzle-spot');
      spot.style.width = Math.floor(pw * small) + 'px';
      spot.style.height = Math.floor(ph * small) + 'px';
      p.style.transform = `scale(${small})`;
      spot.appendChild(p);
      tray.appendChild(spot);

      let u = 0, v = 0, home = null, target = null;
      dragOrTap(p, {
        start(e) {
          if (solved.has(i)) return false;
          p.getAnimations().forEach((a) => a.cancel()); // still sliding home
          home = spot.getBoundingClientRect();
          const sl = slots[i].getBoundingClientRect();
          target = [sl.left - home.left, sl.top - home.top];
          u = (e.clientX - home.left) / small; // the finger keeps its point of the piece
          v = (e.clientY - home.top) / small;
          p.classList.add('dragging');
          p.style.zIndex = 9;
          heat(i);
          sfx.lift();
        },
        move(dx, dy, e) {
          const x = e.clientX - home.left - u;
          const y = e.clientY - home.top - v - Math.min(40, ph * 0.2); // a little above the finger, to be seen
          p.style.transform = `translate(${x}px, ${y}px) scale(1)`;
          if (Math.hypot(x - target[0], y - target[1]) < Math.max(56, 0.5 * Math.min(pw, ph))) {
            lock(i, 150); // the magnet: it clicks in even before the finger lifts
            return 'done';
          }
        },
        end(tap) {
          p.classList.remove('dragging');
          const from = p.style.transform;
          p.style.transform = `scale(${small})`;
          p.style.zIndex = '';
          if (tap && armed === i) {
            lock(i, 420);
          } else if (tap) {
            armed = i;
            replay(spot, 'm-hop');
            heat(i, 2500);
          } else {
            p.animate([{ transform: from }, { transform: p.style.transform }], { duration: 280, easing: 'ease-out' });
            heat(i, 600);
          }
          settle();
        },
      });
      slots[i].addEventListener('pointerdown', () => { if (armed === i) lock(i, 420); }); // "here!" works too
    });
    idleHint = () => [...tray.children].find((s) => s.firstChild) || null;
    stage.addEventListener('pointerdown', (e) => { // the big pale picture answers too: "this one is missing"
      if (stage.classList.contains('done') || wrap.querySelector('.dragging, .flying')
        || (armed >= 0 && slots[armed].contains(e.target))) return;
      const spot = armed >= 0 ? pieces[armed].parentElement : idleHint();
      if (spot) { replay(spot, 'nudge'); sfx.lift(); }
    }, true);
    if (solved.size === n) complete(true);
  }
}

/* ---------- colouring and drawing share one grid of big tool cells ---------- */

/* cells: {id, html, bg, cls, selected, run} */
function paintGrid(cells, extra) {
  const grid = el('div', 'paint-grid' + (extra ? ' ' + extra : ''));
  cells.forEach((c) => {
    const b = el('button', 'paint-cell ' + (c.cls || ''), `<span>${c.html || ''}</span>`);
    b.dataset.tool = c.id;
    b.setAttribute('aria-label', c.id);
    if (c.bg) b.firstChild.style.background = c.bg;
    b.classList.toggle('selected', !!c.selected);
    makeTappable(b, () => {
      if (c.tool) grid.querySelectorAll('.selected').forEach((x) => x.classList.remove('selected'));
      if (c.tool) b.classList.add('selected');
      return c.run();
    }, SLIDE);
    grid.appendChild(b);
  });
  return grid;
}
/* the ten colours; each says its name */
const colorCells = (selected, onPick, quiet = () => false) => DATA.colors.map((c) => ({
  id: c.key, bg: c.hex, cls: c.light ? 'light' : '', tool: true, selected: selected === c.hex,
  run: () => {
    if (!quiet()) playVoice(`assets/colors/${state.lang}_${c.key}.wav`, c[state.lang], state.lang);
    onPick(c.hex);
  },
}));

/* ---------- colouring: fill every part and the picture comes alive ---------- */

const coloring = { pic: 'monster', color: '#e53935', fills: {}, wiped: {}, happy: {} };
const CHEERS = {
  giggle: monsterGiggle,
  bubbles: () => [0, 150, 300].forEach((ms) => setTimeout(bubbleSound, ms)),
  beep: () => sfx.beep(),
  door: () => [0, 0.2].forEach((w) => blip(180, 120, 0.07, 0.15, 'sine', w)),
};

function renderColoring() {
  const key = coloring.pic, pic = PICS[key];
  const fills = coloring.fills[key] || (coloring.fills[key] = {});
  const parts = Object.keys(pic.regions).filter((r) => r !== 'ground'); // sky and ground are extra
  const wrap = el('div', 'paint-wrap fill');
  const stage = el('div', 'paint-stage looks');
  const page = el('div', 'cpage');
  stage.appendChild(page);
  const draw = () => { page.innerHTML = pictureSVG(key, coloring.fills[key]); };
  draw();

  let mouthTimer = null;
  const openMouth = (ms) => {
    page.classList.add('singing');
    clearTimeout(mouthTimer);
    mouthTimer = later(page, () => page.classList.remove('singing'), ms);
  };
  const isDone = () => parts.every((r) => coloring.fills[key][r]);
  const cheer = () => {
    replay(page, 'm-hop');
    openMouth(1300);
    later(page, () => replay(page, 'm-hop'), 650);
    if (pic.sound) speakItem('animals', findItem('animals', pic.sound)); else CHEERS[pic.done]();
    const r = stage.getBoundingClientRect();
    [0.3, 0.7].forEach((x) => sparkle(r.left + r.width * x, r.top + r.height * 0.45));
  };

  const paint = (g, x, y) => {
    const r = g.dataset.r, mine = coloring.fills[key];
    const fresh = !mine[r];
    mine[r] = coloring.color;
    splashFill(g, x, y, coloring.color);
    sfx.splat();
    openMouth(400);
    if (fresh) sfx.plink(Object.keys(mine).length);
    if (coloring.happy[key]) {
      replay(page, 'm-hop');
    } else if (isDone()) {
      coloring.happy[key] = true;
      later(page, () => { if (coloring.happy[key]) cheer(); }, 450);
    }
  };

  const fingers = new Map(); // pointerId -> {last part, started on the background?}
  stage.addEventListener('pointerdown', (e) => {
    if (Date.now() < inputFreezeUntil) return;
    e.preventDefault();
    try { stage.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    const g = regionAt(stage, e.clientX, e.clientY);
    if (!g) return;
    fingers.set(e.pointerId, { last: g.dataset.r, back: isBackdrop(g) });
    paint(g, e.clientX, e.clientY);
    sparkle(e.clientX, e.clientY);
  });
  stage.addEventListener('pointermove', (e) => { // a sliding finger colours every part it crosses
    const f = fingers.get(e.pointerId);
    if (!f) return;
    const g = regionAt(stage, e.clientX, e.clientY, true);
    if (!g || g.dataset.r === f.last || (isBackdrop(g) && !f.back)) return;
    f.last = g.dataset.r;
    paint(g, e.clientX, e.clientY);
  });
  ['pointerup', 'pointercancel'].forEach((n) => stage.addEventListener(n, (e) => fingers.delete(e.pointerId)));

  const sponge = () => { // wipes the page; once more brings it back, so nothing is lost by accident
    if (Object.keys(coloring.fills[key]).length) {
      coloring.wiped[key] = coloring.fills[key];
      coloring.fills[key] = {};
      coloring.happy[key] = false;
      sfx.squeak();
      page.firstChild.classList.add('fade');
      later(page, draw, 260);
    } else if (coloring.wiped[key]) {
      coloring.fills[key] = coloring.wiped[key];
      delete coloring.wiped[key];
      coloring.happy[key] = isDone();
      sfx.open();
      draw();
    } else {
      return false;
    }
  };
  const next = () => {
    const keys = Object.keys(PICS);
    coloring.pic = keys[(keys.indexOf(key) + 1) % keys.length];
    nextRound();
    replay($screen.querySelector('.cpage'), 'm-enter');
  };

  const grid = paintGrid([
    ...colorCells(coloring.color, (hex) => { coloring.color = hex; }),
    { id: 'sponge', html: SPONGE, cls: 'card', run: sponge },
    { id: 'next', html: ARROW, cls: 'card act flip', run: next },
  ]);
  wrap.append(stage, grid);
  $screen.appendChild(wrap);
  idleHint = () => (coloring.happy[key] ? grid.lastChild : null);
}

/* ---------- drawing: a fat brush inside a hand that can wave ---------- */

/* traced hand in its own coordinates; the box is what it really occupies */
const HAND_PATH = 'M108 332 L92 210 L76 158 Q70 134 88 131 Q106 132 102 150 L108 196 Q112 204 116 194 '
  + 'L110 116 Q108 94 124 93 Q138 94 136 114 L142 186 Q146 194 150 184 L146 92 Q145 70 160 70 '
  + 'Q175 70 174 92 L178 182 Q182 190 186 180 L183 110 Q183 88 197 89 Q211 90 209 112 L214 196 '
  + 'Q218 208 228 202 L258 182 Q272 174 278 188 Q283 200 270 210 L240 236 Q226 248 220 266 '
  + 'L212 310 Q210 332 196 332 Z';
const HAND_BOX = [68, 64, 218, 274];
const HAND_FACE = () => `${monsterEye(143, 232, 15)}${monsterEye(187, 232, 15)}<path d="M142 266 Q165 292 188 266" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
const STAMPS = { star: '⭐', heart: '❤️', flower: '🌸', butterfly: '🦋' };
const RAINBOW = 'conic-gradient(#e53935,#fdd835,#43a047,#1e88e5,#8e24aa,#e53935)';

const drawTool = { type: 'marker', color: '#e53935' }; // type: marker | rainbow | stamp (then .stamp)
let handBefore = null; // the painted hand {canvas, box}: survives rotation and a visit to the menu
/* so much under paint is "all of it": the last specks are not for small fingers, but no finger may be left out */
const PAINTED = 0.9, PAINTED_FINGER = 0.7;
/* a face on every fingertip, from the little finger to the thumb: x, y, turn */
const FINGERS = [[88, 150, -8], [124, 112, -3], [160, 89, 0], [196, 109, 4], [254, 195, 8]];
const FINGER_FACES = () => FINGERS.map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><g class="finger">
  <circle cx="-7.5" cy="0" r="6.6" fill="#fff" stroke="${INK}" stroke-width="2.4"/><circle cx="7.5" cy="0" r="6.6" fill="#fff" stroke="${INK}" stroke-width="2.4"/>
  <circle cx="-6.8" cy=".8" r="3.4" fill="${INK}"/><circle cx="6.8" cy=".8" r="3.4" fill="${INK}"/>
  <path class="finger-smile" d="M-6.5 11 Q0 19 6.5 11" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>
  <ellipse class="finger-sing" cx="0" cy="14" rx="5" ry="5.6" fill="#7a1f3d" stroke="${INK}" stroke-width="2.4"/></g></g>`).join('');

/* the places of the hand where paint is looked for, on a grid of 64 columns: [pixel, finger or -1], away from the contour */
const PROBE = [64, Math.round(64 * HAND_BOX[3] / HAND_BOX[2])];
let handSpots = null;
function findHandSpots() {
  if (handSpots) return handSpots;
  const c = document.createElement('canvas');
  [c.width, c.height] = PROBE;
  const g = c.getContext('2d'), k = c.width / HAND_BOX[2], hand = new Path2D(HAND_PATH);
  g.scale(k, k);
  g.translate(-HAND_BOX[0], -HAND_BOX[1]);
  g.fill(hand);
  g.globalCompositeOperation = 'destination-out';
  g.lineWidth = 14;
  g.stroke(hand);
  const d = g.getImageData(0, 0, c.width, c.height).data;
  handSpots = [];
  for (let i = 0; i < d.length; i += 4) {
    if (d[i + 3] < 128) continue;
    const x = (i / 4 % c.width + 0.5) / k + HAND_BOX[0], y = (Math.floor(i / 4 / c.width) + 0.5) / k + HAND_BOX[1];
    let finger = -1;
    if (y < 185) { // the nearest of the four long ones
      const far = FINGERS.slice(0, 4).map(([fx, fy, a]) => Math.abs(x - fx + (y - fy) * Math.tan(a * Math.PI / 180)));
      finger = far.indexOf(Math.min(...far));
    }
    if (x > 232) finger = 4;
    handSpots.push([i, finger]);
  }
  return handSpots;
}

function renderDrawing() {
  const wrap = el('div', 'paint-wrap fill');
  const stage = el('div', 'paint-stage');
  const hand = el('div', 'hand-live');
  const canvas = document.createElement('canvas');
  hand.appendChild(canvas);
  stage.appendChild(hand);

  const use = (type, stamp) => () => { drawTool.type = type; drawTool.stamp = stamp; };
  const isStamp = (id) => drawTool.type === 'stamp' && drawTool.stamp === id;
  const colors = colorCells(drawTool.type === 'marker' && drawTool.color, (hex) => { drawTool.type = 'marker'; drawTool.color = hex; }, () => !!song);
  const grid = paintGrid([
    ...colors,
    { id: 'rainbow', bg: RAINBOW, tool: true, selected: drawTool.type === 'rainbow', run: use('rainbow') },
    { id: 'monster', html: monsterSVG(myMonster()), cls: 'card', tool: true, selected: isStamp('monster'), run: use('stamp', 'monster') },
    ...Object.entries(STAMPS).map(([id, emoji]) => ({
      id, html: emoji, cls: 'card', tool: true, selected: isStamp(id), run: use('stamp', id),
    })),
    { id: 'wave', cls: 'card act', run: () => wave(),
      html: `<svg viewBox="${HAND_BOX.join(' ')}"><path d="${HAND_PATH}" fill="#fff6ef" stroke="${INK}" stroke-width="12" stroke-linejoin="round"/>${HAND_FACE()}</svg>` },
    { id: 'sponge', html: SPONGE, cls: 'card', run: () => sponge() },
  ], 'tools18');
  wrap.append(stage, grid);
  $screen.appendChild(wrap);

  /* one hand outline in screen space: it clips the paint and draws the contour */
  const W = stage.clientWidth, H = stage.clientHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const [bx, by, bw, bh] = HAND_BOX;
  const s = Math.min(W / bw, H / bh) * 0.98;
  const ox = (W - bw * s) / 2 - bx * s, oy = (H - bh * s) / 2 - by * s;
  const box = [ox + bx * s, oy + by * s, bw * s, bh * s];
  const handPath = new Path2D();
  handPath.addPath(new Path2D(HAND_PATH), new DOMMatrix().translateSelf(ox, oy).scaleSelf(s));

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.clip(handPath); // once and for all: paint never leaves the hand
  ctx.lineCap = ctx.lineJoin = 'round';
  const clean = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#fff6ef';
    ctx.fill(handPath);
  };
  clean();
  let dirty = false;
  let sung = false; // this painted hand has had its song
  let wiped = null; // what the sponge took away; a second touch brings it back
  if (handBefore) {
    ctx.drawImage(handBefore.canvas, ...handBefore.box, ...box);
    ({ dirty, sung } = handBefore);
    handBefore = null;
  }

  // the solid contour lies above the paint, so no brush can cover it
  const contour = el('div', 'hand-top', `<svg viewBox="${HAND_BOX.join(' ')}"><path d="${HAND_PATH}" fill="none" stroke="#b9909f" stroke-width="6" stroke-linejoin="round"/><g class="hand-face">${HAND_FACE()}</g>${FINGER_FACES()}</svg>`);
  contour.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px`;
  // the child's monster sits on the thumb and watches
  const watcher = el('button', 'hand-watcher looks');
  const pet = el('div', 'watcher-in', monsterSVG(myMonster()));
  watcher.appendChild(pet);
  watcher.setAttribute('aria-label', 'monster');
  watcher.style.cssText = `left:${ox + 222 * s}px;top:${oy + 94 * s}px;width:${62 * s}px;height:${72 * s}px`;
  makeTappable(watcher, () => { replay(pet, 'm-hop'); if (!song) monsterGiggle(); });
  hand.append(contour, watcher);
  hand.style.transformOrigin = `${ox + 160 * s}px ${oy + 332 * s}px`;

  const fingers = [...contour.querySelectorAll('.finger')];
  const calm = () => {
    hand.classList.remove('waving', 'alive');
    if (!song) fingers.forEach((f) => f.classList.remove('up'));
  };

  /* is the whole hand under paint? Looked up in a small copy */
  const probe = document.createElement('canvas');
  [probe.width, probe.height] = PROBE;
  const small = probe.getContext('2d', { willReadFrequently: true });
  small.imageSmoothingEnabled = false; // real colours, no mixtures
  let looked = 0;
  function painted() {
    looked = Date.now();
    small.clearRect(0, 0, probe.width, probe.height);
    small.drawImage(canvas, ...box.map((v) => v * dpr), 0, 0, probe.width, probe.height);
    let d;
    try { d = small.getImageData(0, 0, probe.width, probe.height).data; } catch (e) { return false; }
    const all = [0, 0], each = FINGERS.map(() => [0, 0]); // [places, of them bare]
    findHandSpots().forEach(([i, finger]) => {
      const bare = Math.abs(d[i] - 255) < 3 && Math.abs(d[i + 1] - 246) < 3 && Math.abs(d[i + 2] - 239) < 3;
      [all, each[finger]].forEach((n) => { if (n) { n[0]++; n[1] += bare; } });
    });
    const share = ([n, bare]) => 1 - bare / n;
    return share(all) >= PAINTED && each.every((f) => share(f) >= PAINTED_FINGER);
  }
  const lookIfDone = () => { if (dirty && !sung && painted()) fingerSong(); };

  /* the hand is painted all over: its fingers sing "little finger, where are you?" */
  let song = null; // stops it
  let voices = [];
  function hush() {
    if (song) song();
    song = null;
    voices.forEach((v) => v.stop());
    fingers.forEach((f) => f.classList.remove('sings'));
  }
  function fingerSong() {
    hush();
    calm();
    sung = true;
    stopAllSound();
    const r = stage.getBoundingClientRect();
    sparkle(r.left + ox + 165 * s, r.top + oy + 230 * s);
    song = playTune('fingers', ({ freq }, ms, k) => {
      // one finger after another says "here I am", then all of them sing
      const who = k < 4 ? [0] : k < 8 ? [1] : k < 11 ? [k - 6] : [0, 1, 2, 3, 4];
      who.forEach((i) => fingers[i].classList.add('up', 'sings'));
      const now = voices = [singNote(freq * 2, 'a'), singNote(freq, 'o')];
      blip(freq * 2, freq * 2, Math.min(0.5, ms / 1000), 0.06, 'triangle');
      setTimeout(() => {
        now.forEach((v) => v.stop());
        if (voices === now) fingers.forEach((f) => f.classList.remove('sings'));
      }, ms * 0.75);
      if (k === 17) { // "how do you do": the whole hand says hello
        hand.classList.add('alive');
        if (!strokes.size) hand.classList.add('waving');
      }
    }, () => { song = null; });
  }

  function wave() {
    if (dirty && painted()) { fingerSong(); return; }
    calm();
    void hand.offsetWidth;
    hand.classList.add('alive');
    if (!strokes.size) hand.classList.add('waving'); // paint must stay under a finger that is drawing
    sayLine('hello');
    const r = stage.getBoundingClientRect();
    sparkle(r.left + ox + 165 * s, r.top + oy + 230 * s);
  }
  hand.addEventListener('animationend', (e) => { if (e.target === hand) hand.classList.remove('waving'); });

  const copy = () => {
    const c = document.createElement('canvas');
    c.width = canvas.width;
    c.height = canvas.height;
    c.getContext('2d').drawImage(canvas, 0, 0);
    return c;
  };
  function sponge() {
    if (strokes.size) return false;
    hush();
    calm();
    if (dirty) {
      wiped = copy();
      wiped.sung = sung;
      dirty = sung = false;
      sfx.squeak();
      clean();
      const ghost = wiped; // the old paint fades away on top of the clean hand
      ghost.className = 'ghost';
      canvas.after(ghost);
      requestAnimationFrame(() => requestAnimationFrame(() => ghost.classList.add('fade')));
      later(ghost, () => ghost.remove(), 320);
    } else if (wiped) {
      ctx.drawImage(wiped, 0, 0, W, H);
      ({ sung } = wiped);
      wiped = null;
      dirty = true;
      sfx.open();
    } else {
      return false;
    }
  }

  const strokes = new Map(); // pointerId -> stroke, so several fingers can draw at once
  const brush = Math.max(24, 26 * s);
  const stampSize = Math.max(44, 50 * s);
  const monsterStamp = svgImage(monsterSVG(myMonster()), 212, 246);
  const pos = (e) => { // from the stage: the hand itself may be waving
    const r = stage.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  // isPointInPath takes device pixels, whatever the transform
  const inside = ([x, y]) => ctx.isPointInPath(handPath, x * dpr, y * dpr);
  // …or the fat brush reaches in from outside (the contour hides its last few pixels)
  const touches = (p) => {
    ctx.lineWidth = brush - 6 * s;
    return inside(p) || ctx.isPointInStroke(handPath, p[0] * dpr, p[1] * dpr);
  };
  const ink = (st) => (st.type === 'rainbow' ? `hsl(${st.hue} 90% 58%)` : st.color);

  const stampAt = (p, id) => {
    if (!inside(p)) return false;
    ctx.save();
    ctx.translate(...p);
    ctx.rotate((Math.random() * 30 - 15) * Math.PI / 180);
    if (id === 'monster' && monsterStamp.complete && monsterStamp.naturalWidth) {
      const h = stampSize * 1.35, w = h * 212 / 246;
      ctx.drawImage(monsterStamp, -w / 2, -h / 2, w, h);
    } else {
      ctx.font = `${stampSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#000';
      ctx.fillText(STAMPS[id] || STAMPS.star, 0, stampSize * 0.07);
    }
    ctx.restore();
    popSound();
    dirty = true;
    return true;
  };

  canvas.addEventListener('pointerdown', (e) => {
    if (Date.now() < inputFreezeUntil) return;
    e.preventDefault();
    calm();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic pointer */ }
    const p = pos(e);
    const st = { ...drawTool, last: p, mid: p, hue: Math.random() * 360 };
    strokes.set(e.pointerId, st); // it may begin outside the hand: paint appears where it enters
    pet.classList.add('singing');
    if (st.type === 'stamp') {
      if (!stampAt(p, st.stamp)) { blip(300, 240, 0.12, 0.06); replay(pet, 'm-hop'); }
      return;
    }
    ctx.fillStyle = ink(st);
    ctx.beginPath();
    ctx.arc(...p, brush / 2, 0, Math.PI * 2);
    ctx.fill();
    if (touches(p)) { dirty = true; popSound(); } else { blip(300, 420, 0.08, 0.05); }
  });

  canvas.addEventListener('pointermove', (e) => {
    const st = strokes.get(e.pointerId);
    if (!st) return;
    if (st.type === 'stamp') { // a trail of stamps
      const p = pos(e);
      if (Math.hypot(p[0] - st.last[0], p[1] - st.last[1]) < stampSize * 1.05) return;
      st.last = p;
      stampAt(p, st.stamp);
      return;
    }
    const events = (e.getCoalescedEvents && e.getCoalescedEvents()) || [];
    (events.length ? events : [e]).forEach((ev) => {
      const p = pos(ev);
      const mid = [(st.last[0] + p[0]) / 2, (st.last[1] + p[1]) / 2];
      const curve = (t) => [0, 1].map((k) => (1 - t) ** 2 * st.mid[k] + 2 * t * (1 - t) * st.last[k] + t * t * mid[k]);
      const step = Math.hypot(p[0] - st.last[0], p[1] - st.last[1]);
      const n = st.type === 'rainbow' ? Math.ceil(step / 8) || 1 : 1; // short pieces: the colours run smoothly
      for (let i = 0; i < n; i++) {
        st.hue = (st.hue + step / n * 0.7) % 360;
        ctx.strokeStyle = ink(st);
        ctx.lineWidth = brush;
        ctx.beginPath();
        ctx.moveTo(...curve(i / n));
        if (n > 1) ctx.lineTo(...curve((i + 1) / n)); else ctx.quadraticCurveTo(...st.last, ...mid);
        ctx.stroke();
      }
      if (!dirty && (touches(p) || touches(mid))) dirty = true;
      st.last = p;
      st.mid = mid;
    });
    if (Date.now() - looked > 500) lookIfDone();
  });

  let refitLater = false;
  const endStroke = (e) => {
    const st = strokes.get(e.pointerId);
    if (!st) return;
    strokes.delete(e.pointerId);
    if (st.type !== 'stamp') {
      ctx.lineWidth = brush;
      ctx.strokeStyle = ink(st);
      ctx.beginPath();
      ctx.moveTo(...st.mid);
      ctx.lineTo(...st.last);
      ctx.stroke();
    }
    if (!strokes.size) pet.classList.remove('singing');
    if (refitLater) relayout(); else lookIfDone();
  };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  const keep = () => {
    hush();
    handBefore = { canvas, dirty, sung, box: box.map((v) => v * dpr) };
  };
  leaveScreen = keep;
  relayout = () => {
    refitLater = strokes.size > 0; // never interrupt a stroke
    if (refitLater) return;
    const again = !!song; // turned in the middle of the song: it begins anew
    keep();
    if (again) handBefore.sung = false;
    leaveScreen = relayout = idleHint = null;
    $screen.innerHTML = '';
    renderDrawing();
  };
  idleHint = () => (dirty ? grid.querySelector('[data-tool="wave"]') : null);
  later(wrap, () => { if (!strokes.size) lookIfDone(); }, 400); // a hand from before, painted all over
}
