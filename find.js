/* "Find it!": four cards lie open and a monster asks for one of them ("Find the plane!"). The cards
   close in their places, and the child remembers where it was. Then: a fanfare and fireworks.

   The questions are assets/find/<lang>_<key>.wav: silent placeholders until a parent records them.
   Plain script, loaded after rides.js; app.js and play.js helpers are only used at run time. */
'use strict';

/* what the monster may ask for, as it is said in the question; four groups, so four cards of a round are easy to tell apart */
const FIND = {
  transport: {
    car: ['машину', 'car'], bus: ['автобус', 'bus'], train: ['поезд', 'train'], plane: ['самолёт', 'plane'], helicopter: ['вертолёт', 'helicopter'],
    ship: ['корабль', 'ship'], bike: ['велосипед', 'bicycle'], tractor: ['трактор', 'tractor'], firetruck: ['пожарную машину', 'fire truck'], rocket: ['ракету', 'rocket'],
  },
  animals: {
    cow: ['корову', 'cow'], horse: ['лошадку', 'horse'], cat: ['кошку', 'cat'], dog: ['собачку', 'dog'], frog: ['лягушку', 'frog'],
    monkey: ['обезьянку', 'monkey'], elephant: ['слона', 'elephant'], mouse: ['мышку', 'mouse'], rabbit: ['зайчика', 'rabbit'], bee: ['пчёлку', 'bee'],
  },
  toys: {
    ball: ['мячик', 'ball'], teddy: ['мишку', 'teddy bear'], doll: ['куклу', 'doll'], blocks: ['кубики', 'blocks'], drum: ['барабан', 'drum'],
    balloon: ['шарик', 'balloon'], robot: ['робота', 'robot'],
  },
  fruits: {
    apple: ['яблоко', 'apple'], banana: ['банан', 'banana'], orange: ['апельсин', 'orange'], pear: ['грушу', 'pear'], strawberry: ['клубнику', 'strawberry'],
    watermelon: ['арбуз', 'watermelon'], grapes: ['виноград', 'grapes'], lemon: ['лимон', 'lemon'], cherry: ['вишню', 'cherry'], peach: ['персик', 'peach'],
  },
};
/* they look alike or sound alike: never on the table together */
const FIND_ALIKE = [['car', 'firetruck'], ['ball', 'balloon'], ['orange', 'peach'], ['apple', 'peach'], ['teddy', 'mouse']];
const findText = (group, key, lang) => (lang === 'ru' ? `Найди ${FIND[group][key][0]}!` : `Find the ${FIND[group][key][1]}!`);
const findArt = (group, key) => (group === 'animals' ? critterSVG(key)
  : group === 'transport' ? `<svg class="thing" viewBox="0 0 200 200" aria-hidden="true">${TRANSPORT_ART[key]()}</svg>` : thingSVG(findItem(group, key)));

let findRound = 0;
/* -> [the wanted card, three others], each { group, key } */
function dealCards() {
  const all = Object.entries(FIND).flatMap(([group, keys]) => Object.keys(keys).map((key) => `${group}:${key}`));
  const card = (id) => { const [group, key] = id.split(':'); return { group, key }; };
  const wanted = card(outOfHat('find', all));
  const table = [wanted];
  const fits = (c) => !table.some((t) => t.key === c.key || FIND_ALIKE.some((pair) => pair.includes(t.key) && pair.includes(c.key)));
  // usually one card of every group; every third time all four are of one kind, which is harder
  const groups = findRound % 3 === 2 ? [wanted.group, wanted.group, wanted.group] : Object.keys(FIND).filter((g) => g !== wanted.group);
  groups.forEach((g) => table.push(shuffled(Object.keys(FIND[g])).map((key) => ({ group: g, key })).find(fits)));
  return table;
}

function renderFind() {
  const table = dealCards(), wanted = table[0];
  const wrap = el('div', 'find fill'), night = el('div', 'find-night');
  const asker = el('button', 'find-ask'), box = el('div', 'tiles find-cards');
  const pet = el('div', 'find-pet looks', monsterSVG(myMonster()));
  const text = findText(wanted.group, wanted.key, state.lang);
  const bubble = el('div', 'find-say', `<span class="find-help">${findArt(wanted.group, wanted.key)}</span><b>${text}</b>`);
  asker.append(pet, bubble);
  asker.setAttribute('aria-label', text);
  wrap.append(night, asker, box);
  $screen.appendChild(wrap);
  relayout = () => {
    box.style.maxWidth = '';
    applyTiles(box, fitTiles(4, box.clientWidth, box.clientHeight));
  };

  let phase = 'look'; // look: the cards are open | find: closed | won
  let asked = false, misses = 0, idles = 0, wrong = null, show = null, touched = 0;

  const question = `assets/find/${state.lang}_${wanted.key}.wav`;
  const help = () => bubble.classList.add('helps'); // the bubble shows what is looked for
  const ask = () => {
    asked = true;
    playVoice(question, text, state.lang);
    lipsFollow(pet);
    later(bubble, () => { if (!ownVoice.has(question) && !voices.some((v) => v.lang && v.lang.toLowerCase().startsWith(state.lang))) help(); }, 1000); // nobody here can say it
  };

  const tell = (card) => { // its name, or its voice
    speakItem(card._card.group, findItem(card._card.group, card._card.key));
    lipsFollow(card);
  };

  const shut = (card) => {
    if (wrong === card) wrong = null;
    if (!card.classList.contains('open')) return;
    card.classList.remove('open');
    sfx.close();
  };
  const closeAll = () => {
    if (phase !== 'look' || document.hidden) return;
    phase = 'find';
    cards.forEach((c, i) => later(c, () => { if (phase === 'find' && c !== wrong) shut(c); }, i * 130));
  };

  const win = (card) => {
    phase = 'won';
    touched = Date.now();
    if (wrong) shut(wrong);
    stopAllSound();
    card.classList.add('open', 'found');
    wrap.classList.add('won');
    asker.classList.remove('nudge');
    fanfare();
    show = fireworks(card);
    makeFace(pet, 'star', 'grin');
    replay(pet, 'm-hops');
    [350, 1100, 1800].forEach((ms) => later(card, () => replay(card, 'm-hop'), ms));
    later(card, () => tell(card), 2300);
    const next = () => { // goes on while the child makes its own fireworks, but not for ever
      const rest = Date.now() - touched;
      if (document.hidden || (rest < 2600 && Date.now() - from < 14000) || (voiceBusy() && rest < 8000)) { later(wrap, next, 300); return; }
      findRound++;
      nextRound();
      replay($screen.querySelector('.find-pet'), 'm-hop');
    };
    const from = Date.now();
    later(wrap, next, 5200);
  };

  const pick = (card) => {
    idles = 0;
    if (phase === 'look') { // "there it is!": it answers, and the cards need not wait any longer
      replay(card, 'm-hop');
      if (asked && card._card === wanted) { sfx.plink(4); afterVoice(card, 500, 2500, closeAll); }
      return undefined;
    }
    if (card._card === wanted) { win(card); return undefined; }
    if (card !== wrong) { // somebody else lives here: it says who it is and hides again
      if (wrong) shut(wrong);
      wrong = card;
      misses++;
      card.classList.add('open');
      sfx.open();
    }
    replay(card, 'm-hop');
    tell(card);
    const turn = card._turn = (card._turn || 0) + 1;
    afterVoice(card, 1500, 4000, () => {
      if (phase !== 'find' || wrong !== card || card._turn !== turn) return;
      shut(card);
      help();
      ask();
      if (misses > 1) afterVoice(card, 1200, 4000, () => { if (phase === 'find' && !wrong) replay(right, 'nudge'); });
    });
    return undefined;
  };

  const cards = shuffled(table).map((c, i) => {
    const card = el('button', 'tile mem-card open'), flip = el('div', 'mem-flip'), color = MONSTER_COLORS[(i + findRound) % MONSTER_COLORS.length];
    const front = el('div', 'mem-front', sleeperSVG(color)), back = el('div', 'mem-back looks', findArt(c.group, c.key));
    front.style.background = color;
    flip.append(front, back);
    card.appendChild(flip);
    card._card = c;
    card.dataset.card = c.key;
    makeTappable(card, () => (phase === 'won' ? false : pick(card)), SLIDE);
    box.appendChild(card);
    card.animate([{ transform: 'translateY(40%) scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: i * 90, easing: 'cubic-bezier(.3,1.4,.6,1)', fill: 'backwards' });
    return card;
  });
  const right = cards.find((c) => c._card === wanted);
  relayout();

  makeTappable(asker, () => {
    if (phase === 'won') return false;
    if (phase === 'find' && wrong) shut(wrong);
    replay(pet, 'm-hop');
    ask();
    return undefined;
  }, SLIDE);
  wrap.addEventListener('pointerdown', (e) => { // the child's own fireworks, wherever it touches
    if (phase !== 'won' || Date.now() < inputFreezeUntil) return;
    if (show.burst(e.clientX, e.clientY)) touched = Date.now();
  });

  const wordOf = (c) => (c.group === 'animals' ? `assets/animals/${c.key}.wav` : `assets/${c.group}/${state.lang}_${c.key}.wav`);
  warmVoices([question, ...table.map(wordOf)]);
  /* the question, and then the cards close */
  let run = 0;
  const begin = (min) => {
    const mine = ++run, still = () => mine === run && phase === 'look';
    afterVoice(wrap, min, 3000, () => { // the voice that says the name of the game finishes first
      if (!still()) return;
      ask();
      const from = Date.now(), close = () => later(wrap, () => {
        if (!still()) return;
        if ((voiceBusy() && Date.now() - from < 9000) || document.querySelector('.parent-overlay')) close(); else closeAll(); // not while it is asked once more
      }, 900);
      afterVoice(wrap, 2400, 8000, close);
    });
  };
  begin(findRound ? 700 : 500);
  const awake = () => { // another app was in front: the open cards wait, and it is asked again
    run++;
    if (document.hidden || phase === 'won') return;
    idles = 0;
    if (phase === 'look') { begin(700); return; }
    const mine = run;
    later(wrap, () => { if (mine === run && phase === 'find' && !wrong && !voiceBusy()) ask(); }, 700);
  };
  document.addEventListener('visibilitychange', awake);

  idleHint = () => {
    if (phase !== 'find' || wrong) return pet;
    if (idles < 3 && !voiceBusy()) ask(); // three times is enough
    return idles++ ? right : pet;
  };
  leaveScreen = () => {
    document.removeEventListener('visibilitychange', awake);
    if (show) show.stop();
  };
}

/* the menu picture: one card has just been found */
const findIcon = () => {
  const { R, G, C, L, PURPLE, BLUE, PINK, YELLOW, STEEL, dk } = PEN;
  const back = (x, y, c) => G(`translate(${x} ${y})`, R(0, 0, 84, 84, 17, c), G('translate(5 13) scale(.37)', sleeperSVG(c).replace(/<svg[^>]*>|<\/svg>/g, '')));
  return `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true">${back(8, 8, PURPLE)}${back(8, 108, PINK)}${back(108, 108, BLUE)}${
    G('translate(98 2) rotate(5 48 48)', R(0, 0, 96, 96, 19, '#ffffff', 6, dk(YELLOW)), G('translate(7 7) scale(.41)', TRANSPORT_ART.plane()))}</svg>`;
};

/* ---------- a fanfare ---------- */
/* it can be stopped like a voice: leaving the game or the next word ends it */
function fanfare() {
  const ctx = audioCtx();
  if (!ctx) return;
  try {
    const out = ctx.createGain(), soft = ctx.createBiquadFilter(), t0 = ctx.currentTime + 0.03;
    soft.type = 'lowpass';
    soft.frequency.value = 2400;
    out.gain.value = 0.9;
    soft.connect(out).connect(ctx.destination);
    const horn = (freq, at, dur, vol) => ['sawtooth', 'triangle'].forEach((type, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + at;
      o.type = type;
      o.frequency.setValueAtTime(freq * (i ? 1 : 1.003), t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol * (i ? 1.3 : 0.55), t + 0.025);
      g.gain.setValueAtTime(vol * (i ? 1.1 : 0.4), t + dur * 0.6);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      o.connect(g).connect(soft);
      o.start(t);
      o.stop(t + dur + 0.03);
    });
    // ta-ta-ta-taa, ta-taaa!
    [[392, 0, 0.13], [523, 0.15, 0.13], [659, 0.3, 0.13], [784, 0.45, 0.34], [659, 0.82, 0.15], [784, 1, 1]].forEach(([f, at, dur]) => horn(f, at, dur, 0.085));
    [[523, 1, 1], [659, 1, 1], [1047, 1, 1], [262, 0.45, 0.34], [262, 1, 1]].forEach(([f, at, dur]) => horn(f, at, dur, 0.05));
    const me = { stop: () => { out.gain.setTargetAtTime(0, ctx.currentTime, 0.03); } };
    humming.add(me);
    setTimeout(() => humming.delete(me), 2300);
  } catch (e) { /* sound is a bonus */ }
}

/* ---------- fireworks ----------
   Rockets climb from the lower edge and open into balls, rings, hearts and stars of sparks. Nothing
   flashes and nothing bangs: only sparks, a soft "poof" and a crackle.
   fireworks(node) starts round the node; -> { burst(x, y) -> false when there is enough in the sky,
   fade() lets the last sparks go out, stop() }. polite: no "poof" while somebody speaks. */
const SPARKS = ['#ff4f6d', '#ff9f2e', '#ffd23e', '#5fe08a', '#5ac8ff', '#b79bff', '#ff8fc8', '#ffffff'];
const FIRE_SHAPES = {
  ball: (n) => Array.from({ length: n }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n); return [Math.cos(a) * r, Math.sin(a) * r]; }),
  ring: (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, r = i % 3 ? 1 : 0.5; return [Math.cos(a) * r, Math.sin(a) * r]; }),
  heart: (n) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI; return [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16]; }),
  star: (n) => Array.from({ length: n }, (_, i) => { // along the outline of a five-pointed star
    const s = (i / n) * 10, k = Math.floor(s), f = s - k, p = (q) => { const a = (q / 5 - 0.5) * Math.PI, r = q % 2 ? 0.42 : 1; return [Math.cos(a) * r, Math.sin(a) * r]; };
    const [a, b] = [p(k), p(k + 1)];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  }),
};
function fireworks(node, polite) {
  const cv = el('canvas', 'fireworks'), g = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W, H;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fit = () => { // also when the screen is turned
    [W, H] = [window.innerWidth, window.innerHeight];
    [cv.width, cv.height] = [W * dpr, H * dpr]; // this resets the scale
    g.scale(dpr, dpr);
  };
  fit();
  window.addEventListener('resize', fit);
  document.body.appendChild(cv);
  const fat = Math.max(1, Math.min(W, H) / 420); // sparks grow with the screen
  let rockets = [], sparks = [], frame = 0, last = 0, over = false, popAt = 0;
  const timers = [];

  const open = (x, y, size) => {
    const kind = outOfHat('fire', ['ball', 'heart', 'ring', 'star', 'ball']), n = kind === 'ball' ? 72 : 46;
    const color = outOfHat('spark', SPARKS), second = pickOne(SPARKS);
    FIRE_SHAPES[kind](n).forEach(([dx, dy], i) => {
      const life = 1.5 + Math.random() * 0.8;
      sparks.push({ x, y, vx: dx * size * 2.1, vy: dy * size * 2.1, life, left: life, r: fat * (2.6 + Math.random() * 2.2), color: kind === 'ball' && i % 3 === 0 ? second : color });
    });
    const now = Date.now();
    if (now - popAt < 160 || (polite && voiceBusy())) return;
    popAt = now;
    hiss(0.3, 420, 0.3);
    blip(150, 60, 0.2, 0.09);
    [0.08, 0.13, 0.17].forEach((w) => hiss(0.03, 5200, 0.1, w));
  };
  const launch = (x, y, size) => {
    rockets.push({ x: x + (Math.random() - 0.5) * W * 0.16, y: H + 10, tx: x, ty: y, size, at: 0, sx: 0, sy: 0 });
    const r = rockets[rockets.length - 1];
    [r.sx, r.sy] = [r.x, r.y];
    blip(420, 1250, 0.5, 0.025);
  };

  const fade = () => { over = true; timers.forEach(clearTimeout); };
  const stop = () => {
    fade();
    window.removeEventListener('resize', fit);
    cancelAnimationFrame(frame);
    cv.remove();
  };
  const draw = (now) => {
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    g.clearRect(0, 0, W, H);
    rockets = rockets.filter((r) => {
      r.at += dt / 0.62;
      const k = 1 - (1 - Math.min(1, r.at)) ** 2;
      const x = r.sx + (r.tx - r.sx) * k, y = r.sy + (r.ty - r.sy) * k;
      g.strokeStyle = '#ffe9a8';
      g.lineWidth = 4 * fat;
      g.lineCap = 'round';
      g.globalAlpha = 0.9;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - (x - r.x) * 2.2, Math.min(H + 20, y - (y - r.y) * 2.2));
      g.stroke();
      [r.x, r.y] = [x, y];
      if (r.at < 1) return true;
      open(r.tx, r.ty, r.size);
      return false;
    });
    sparks = sparks.filter((s) => {
      s.left -= dt;
      if (s.left <= 0) return false;
      const slow = Math.exp(-2.6 * dt);
      s.vx *= slow;
      s.vy = s.vy * slow + 46 * dt;
      const x = s.x + s.vx * dt, y = s.y + s.vy * dt, k = s.left / s.life;
      g.globalAlpha = Math.min(1, k * 1.8);
      g.strokeStyle = g.fillStyle = s.color;
      g.lineWidth = s.r * (0.5 + 0.5 * k);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - s.vx * 0.045, y - s.vy * 0.045); // a short tail
      g.stroke();
      g.beginPath();
      g.arc(x, y, s.r * (0.5 + 0.5 * k), 0, 7);
      g.fill();
      [s.x, s.y] = [x, y];
      return true;
    });
    g.globalAlpha = 1;
    if (over && !sparks.length && !rockets.length) stop(); else frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  const side = Math.min(W, H), r = node.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  open(cx, cy, side * 0.62); // the first one comes out of the card itself
  // the others are spread over the sky: left, right, middle
  (calm ? [[0.5, 0.3]] : [[0.22, 0.3], [0.78, 0.22], [0.5, 0.45], [0.18, 0.6], [0.82, 0.52], [0.45, 0.2], [0.2, 0.36], [0.76, 0.3], [0.5, 0.55]]).forEach(([x, y], i) => {
    timers.push(setTimeout(() => { if (!document.hidden) launch(W * x, H * y, side * (0.44 + Math.random() * 0.2)); }, 250 + i * 380));
  });
  return {
    burst(x, y) {
      if (over || sparks.length > 520) return false;
      open(x, y, side * 0.36);
      return true;
    },
    fade,
    stop,
  };
}
