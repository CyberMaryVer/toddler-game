/* Two more monster games: "chat" — several monsters talk to the child, each phrase with its own
   little scene, and "teeth" — brush a monster's teeth.

   The voices are assets/friends/<lang>_<id>.wav: silent placeholders until a parent records them.
   The child's name is not in this file: it lives in my-voice/name.txt on the parent's computer, and
   the list of words (/words) brings the phrases with the name already in them.
   Plain script, loaded after gifts.js; app.js and play.js helpers are only used at run time. */
'use strict';

const namedText = new Map(); // assets/friends/<file> -> the same phrase with the child's name

function sayFriend(id, texts) {
  const src = `assets/friends/${state.lang}_${id}.wav`;
  playVoice(src, namedText.get(src) || texts[state.lang], state.lang);
  warmVoices([src]); // tapped before it was fetched: the mouth needs its shape next
}

const friendVoices = (ids) => ids.map((id) => `assets/friends/${state.lang}_${id}.wav`);

/* The mouth follows the voice itself: it opens with the first sound (which may come later than the tap)
   and shuts in the pauses. */
function moveLips(pet, talks) {
  let wide = 0, heardAt = 0;
  const shape = (to) => pet.querySelectorAll('.m-sing').forEach((lips) => { lips.style.transform = to; }); // asked for anew: a mouth can be exchanged while it speaks
  const frame = (now) => {
    const on = pet.isConnected && talks(), loud = on ? voiceLoudness() : 0;
    if (loud > 0.12) heardAt = now;
    const open = heardAt && now - heardAt < 140; // not between two syllables
    pet.classList.toggle('speaks', !!(on && open));
    if (!on) { shape(''); return; }
    wide += (Math.min(1, loud * 1.5) - wide) * 0.45;
    shape(`scale(0.94, ${(0.25 + 0.75 * wide).toFixed(2)})`);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* the voice that has just begun belongs to this one */
function lipsFollow(pet) {
  const turn = voiceTurn, from = Date.now();
  moveLips(pet, () => turn === voiceTurn && Date.now() - from < 8000);
}

/* ---------- arms: both hang from the shoulders, so they can wave, hug and clap ---------- */
const ARM_MOVES = { // turns of the right arm; the left one mirrors them. one: only the arm towards the middle of the screen
  wave: { one: true, turns: [0, 112, 140, 104, 140, 104, 140, 104, 0], ms: 2100 },
  hug: { turns: [0, 66, 78, 66, 78, 0], longer: 0.1, ms: 1900 },
  up: { turns: [0, 128, 104, 128, 104, 128, 0], ms: 1700 },
  show: { one: true, turns: [0, 74, 66, 74, 66, 0], ms: 2200 },
};
function moveArms(pet, kind) {
  const { one, turns, longer = 0.6, ms } = ARM_MOVES[kind], r = pet.getBoundingClientRect();
  for (const side of one ? [r.left + r.width / 2 > window.innerWidth / 2 ? 'l' : 'r'] : ['l', 'r']) {
    const arm = pet.querySelector('.m-arm-' + side), way = side === 'l' ? 1 : -1;
    if (arm) arm.animate(turns.map((a) => ({ transform: `rotate(${way * a}deg) scale(${(1 + Math.min(1, a / 90) * longer).toFixed(2)})` })), { duration: ms, easing: 'ease-in-out' });
  }
}

/* ---------- things of the little scenes ---------- */
const PROPS = {
  bush: () => {
    const { P, C, L, GREEN, RED, dk } = PEN;
    return `<svg viewBox="0 0 240 130" aria-hidden="true">${P('M14 126 C-8 96 14 62 44 70 C48 30 96 22 112 48 C130 14 186 24 190 62 C224 56 244 96 226 126 Z', GREEN, 7)}${L('M58 92 q9 -13 18 0 M150 74 q10 -14 20 0 M112 108 q9 -13 18 0', dk(GREEN), 5)}${[[40, 104], [96, 74], [196, 98], [150, 112]].map(([x, y]) => C(x, y, 8, RED, 4)).join('')}</svg>`;
  },
  /* a big soft paw, held out for a "high five" */
  paw: (c) => {
    const { P, C, E } = PEN, d = shade(c, 0.66), pad = '#ffd0e2';
    return `<svg viewBox="0 0 120 130" aria-hidden="true">${[[24, 46], [60, 28], [96, 46]].map(([x, y]) => C(x, y, 21, c, 6, d)).join('')}${P('M60 40 C98 40 112 68 108 92 C104 118 84 126 60 126 C36 126 16 118 12 92 C8 68 22 40 60 40 Z', c, 6, d)}${[[24, 44], [60, 26], [96, 44]].map(([x, y]) => E(x, y, 9, 10, pad)).join('')}${E(60, 88, 28, 23, pad)}</svg>`;
  },
  zed: () => `<svg viewBox="0 0 60 60" aria-hidden="true">${PEN.L('M16 14 H44 L16 46 H44', '#6f7fc4', 15)}${PEN.L('M16 14 H44 L16 46 H44', '#ffffff', 6)}</svg>`,
};

/* ---------- what the monsters say ----------
   eyes, lips: the face; ask: a question, so the monster listens for a while and is glad of any answer;
   scene: what happens (see SCENES) */
const CHAT = {
  hello:   { ru: 'Привет!', en: 'Hello!', eyes: 'joy', lips: 'grin', scene: 'wave' },
  how:     { ru: 'Как твои дела?', en: 'How are you?', eyes: 'wow', lips: 'smile', scene: 'lean', ask: true },
  today:   { ru: 'Что ты сегодня делала?', en: 'What did you do today?', eyes: 'side', lips: 'ooh', scene: 'think', ask: true },
  play:    { ru: 'Поиграешь со мной?', en: 'Will you play with me?', eyes: 'joy', lips: 'grin', scene: 'ball' },
  dance:   { ru: 'Давай танцевать!', en: "Let's dance!", eyes: 'joy', lips: 'grin', scene: 'dance' },
  miss:    { ru: 'Я по тебе скучал!', en: 'I missed you!', eyes: 'love', lips: 'smile', scene: 'hug' },
  smile:   { ru: 'Какая у тебя красивая улыбка!', en: 'What a lovely smile you have!', eyes: 'star', lips: 'grin', scene: 'flowers' },
  trick:   { ru: 'Смотри, как я умею!', en: 'Look what I can do!', eyes: 'wink', lips: 'grin', scene: 'trick' },
  hide:    { ru: 'А где я? Найди меня!', en: 'Where am I? Find me!', eyes: 'joy', lips: 'smile', scene: 'hide' },
  love:    { ru: 'Я тебя люблю!', en: 'I love you!', eyes: 'love', lips: 'kiss', scene: 'love' },
  jump:    { ru: 'Давай прыгать! Прыг-скок!', en: "Let's jump! Hop, hop!", eyes: 'joy', lips: 'big', scene: 'jump' },
  tickle:  { ru: 'Пощекочи меня!', en: 'Tickle me!', eyes: 'wink', lips: 'grin', scene: 'tickle' },
  bubbles: { ru: 'Лови пузыри!', en: 'Catch the bubbles!', eyes: 'joy', lips: 'blow', scene: 'bubbles' },
  five:    { ru: 'Дай пять!', en: 'High five!', eyes: 'joy', lips: 'grin', scene: 'five' },
  sing:    { ru: 'Спой со мной! Ля-ля-ля!', en: 'Sing with me! La-la-la!', eyes: 'joy', lips: 'smile', scene: 'sing' },
  night:   { ru: 'Я хочу спать. Спокойной ночи!', en: "I'm sleepy. Good night!", eyes: 'bliss', lips: 'ooh', scene: 'night' },
  gift:    { ru: 'Это тебе!', en: 'This is for you!', eyes: 'joy', lips: 'smile', scene: 'gift' },
  proud:   { ru: 'Какая ты молодец!', en: 'You are doing great!', eyes: 'star', lips: 'grin', scene: 'clap' },
};
const CHAT_CAST = [
  CHOIR_MONSTER,
  YUM_MONSTER,
  { color: '#2f9bff', body: 4, eyes: 2, mouth: 0, top: 0 },
  null, // the child's own monster
  { color: '#ff9f2e', body: 2, eyes: 3, mouth: 2, top: 4 },
  { color: '#19c2b2', body: 0, eyes: 0, mouth: 0, top: 3 },
];

function renderChat() {
  const box = tileScreen('chat', roomy() ? 6 : 4, 1.35);
  const room = box.parentElement;
  let show = null; // { pet, stops: [], onTap } — whoever is talking now; everything of it ends together
  let touched = false;

  const endShow = () => {
    if (!show) return;
    const old = show;
    show = null;
    old.stops.forEach((stop) => stop());
    old.pet.classList.remove('talking', 'front', 'listens');
    makeFace(old.pet);
  };
  /* run later, but only if this very show still goes on */
  const step = (fn, ms) => { const mine = show; later(room, () => { if (show === mine) fn(); }, ms); };
  const answer = (id) => { // a reaction out of moods.js, and that is the end of the scene
    const mine = show;
    mine.onTap = null;
    mine.pet.classList.remove('talking', 'listens');
    react(mine.pet, id, () => { if (show === mine) endShow(); });
  };
  const at = (pet, k = 0.3) => { const r = pet.firstChild.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * k]; };
  const inner = (pet, frames, opt) => {
    const a = pet.firstChild.animate(frames, opt);
    show.stops.push(() => a.cancel());
    return a;
  };
  const prop = (pet, cls, html) => {
    const p = el('span', 'chat-prop ' + cls, html);
    pet.appendChild(p);
    show.stops.push(() => p.remove());
    return p;
  };
  const others = (pet) => pets.filter((p) => p !== pet);

  /* something big that comes to the middle of the screen and can be touched */
  const bring = (pet, html, cls, onTap) => {
    const size = Math.min(room.clientWidth, room.clientHeight) * 0.34, r = room.getBoundingClientRect(), [px, py] = at(pet, 0.6);
    const thing = el('button', 'chat-thing ' + cls, `<span>${html}</span>`), mine = show;
    const x0 = px - r.left - size / 2, y0 = py - r.top - size / 2, x = (room.clientWidth - size) / 2, y = (room.clientHeight - size) * 0.5;
    thing.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    room.appendChild(thing);
    thing.animate([{ transform: `translate(${x0 - x}px, ${y0 - y}px) scale(.2)` }, { transform: `translate(${(x0 - x) * 0.4}px, ${(y0 - y) * 0.4 - size * 0.5}px) scale(.8)`, offset: 0.55 }, { transform: 'none' }], { duration: 750, easing: 'ease-out' });
    show.stops.push(() => { thing.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 250, fill: 'both' }).onfinish = () => thing.remove(); });
    tapWithAnyFinger(thing, () => (show === mine ? onTap(thing) : false)); // while it fades away it is not there any more
    return thing;
  };

  /* SCENES: begin() while the phrase is said, then() after it; without then() the scene just ends */
  const SCENES = {
    wave: { begin: (pet) => { moveArms(pet, 'wave'); others(pet).forEach((p, i) => later(p, () => moveArms(p, 'wave'), 500 + i * 160)); } },
    lean: { begin: (pet) => replay(pet, 'm-lean') },
    think: { begin: (pet) => { replay(pet, 'm-tilt'); moveArms(pet, 'show'); } },
    hug: { begin: (pet) => { moveArms(pet, 'hug'); scatter(pet, 'heart', 5, ...at(pet), 0.6); } },
    love: { begin: (pet) => { replay(pet, 'm-beats'); step(() => { blip(700, 1900, 0.07, 0.1); scatter(pet, 'heart', 6, ...at(pet), 0.6); }, 900); } },
    flowers: { begin: (pet) => { moveArms(pet, 'show'); [200, 900].forEach((ms) => step(() => scatter(pet, 'flower', 5, ...at(pet), 0.6), ms)); } },
    clap: {
      begin: (pet) => {
        [0, 1, 2, 3, 4, 5].forEach((i) => step(() => { hiss(0.07, 1500, 0.28); if (i % 2 === 0) scatter(pet, 'star', 3, ...at(pet), 0.6); }, 250 + i * 260));
        moveArms(pet, 'up');
        others(pet).forEach((p, i) => later(p, () => { moveArms(p, 'up'); replay(p, 'm-hops'); }, 300 + i * 120));
      },
    },
    trick: {
      begin: () => {},
      then: (pet) => {
        const roll = (dir) => {
          sfx.open();
          inner(pet, [{ transform: 'none' }, { transform: 'scale(1.12, .84)', offset: 0.14 }, { transform: `translateY(-32%) rotate(${dir * 180}deg)`, offset: 0.52 }, { transform: `translateY(0) rotate(${dir * 360}deg) scale(1.1, .88)`, offset: 0.86 }, { transform: `rotate(${dir * 360}deg)` }], { duration: 1000, easing: 'ease-in-out' });
          step(() => blip(190, 100, 0.14, 0.12), 850);
        };
        roll(1);
        step(() => roll(-1), 1150);
        step(() => { moveArms(pet, 'up'); sfx.tada(); }, 2250);
        step(endShow, 4000);
      },
    },
    dance: {
      begin: () => {},
      then: (pet) => {
        const all = [pet, ...others(pet)];
        const stop = playTune(pickOne(['joy', 'lamb', 'bus']), ({ freq }, ms, n) => {
          blip(freq * 2, freq * 2, Math.min(0.4, ms / 1000), 0.1, 'triangle');
          if (n % 4 === 0) all.forEach((p, i) => { if (i === 0 || (i + n / 4) % 2) replay(p, 'm-dance'); });
          if (n % 2 === 0) scatter(pet, 'note', 1, ...at(pet));
        }, () => step(endShow, 500), 15);
        show.stops.push(stop);
      },
    },
    jump: {
      begin: (pet) => {
        [pet, ...others(pet)].forEach((p, i) => [0, 1].forEach((n) => step(() => { replay(p, 'm-hops'); if (!i) [0, 420, 840].forEach((ms) => step(() => blip(240, 560, 0.13, 0.07), ms)); }, 250 + n * 1350 + i * 90)));
      },
      min: 2900,
    },
    sing: {
      begin: () => {},
      then: (pet) => {
        let voice = null;
        pet.classList.add('singing');
        others(pet).forEach((p) => replay(p, 'm-sway'));
        const stop = playTune(pickOne(['star', 'lamb', 'rain']), ({ freq }, ms, n) => {
          const now = voice = singNote(freq, 'a');
          setTimeout(now.stop, ms * 0.8);
          replay(pet, 'boing');
          if (n % 2 === 0) scatter(pet, 'note', 1, ...at(pet));
          if (n % 6 === 5) others(pet).forEach((p) => replay(p, 'm-sway'));
        }, () => step(endShow, 300), 16);
        show.stops.push(() => { stop(); if (voice) voice.stop(); pet.classList.remove('singing'); });
      },
    },
    bubbles: { begin: () => {}, then: (pet) => { letOut(room, pet.firstChild, 'bubble', 9); sfx.squeak(); show.onTap = () => { letOut(room, pet.firstChild, 'bubble', 4); sfx.squeak(); replay(pet, 'boing'); }; step(endShow, 7000); } },
    gift: {
      begin: (pet) => moveArms(pet, 'show'),
      then: (pet) => {
        const toy = findItem('toys', outOfHat('chat-gift', DATA.topics.toys.map((t) => t.key).filter((k) => k !== 'ball')));
        makeFace(pet, 'joy', 'smile');
        sfx.tada();
        const gift = bring(pet, thingSVG(toy), 'gift', (thing) => { replay(thing, 'm-hop'); if (!voiceBusy()) speakItem('toys', toy); scatter(thing, 'star', 4, ...middle(thing)); });
        const wait = (ms) => step(() => { if (voiceBusy() || Date.now() - (gift._lastFire || 0) < 4000) wait(500); else endShow(); }, ms);
        wait(9000);
      },
    },
    ball: {
      begin: (pet) => replay(pet, 'm-hops'),
      then: (pet) => {
        makeFace(pet, 'joy', 'grin');
        const mine = show;
        let flying = false, throws = 0;
        const ball = bring(pet, thingSVG(findItem('toys', 'ball')), 'ball', (thing) => {
          if (flying) return false;
          flying = true;
          const to = throws++ % 2 ? pet : pickOne(others(pet)), a = thing.getBoundingClientRect(), [x, y] = at(to, 0.55);
          const dx = x - a.left - a.width / 2, dy = y - a.top - a.height / 2, high = -a.height * 0.9;
          blip(220, 620, 0.16, 0.12);
          const there = (k) => `translate(${dx * k}px, ${dy * k + high * 4 * k * (1 - k)}px) rotate(${k * 300}deg) scale(${1 - k * 0.45})`;
          const path = [0, 0.25, 0.5, 0.75, 1].map((k) => ({ transform: there(k) }));
          const go = thing.animate([...path, { transform: there(1), offset: 0.55 }, ...path.slice(0, 4).reverse()].map((f, i) => ({ ...f, offset: [0, 0.11, 0.22, 0.33, 0.44, 0.56, 0.67, 0.78, 0.89, 1][i] })), { duration: 1700 });
          later(thing, () => { if (show !== mine) return; replay(to, 'm-hop'); makeFace(to, 'joy', 'grin'); blip(420, 300, 0.09, 0.1); later(to, () => { if (!show || show.pet !== to) makeFace(to); }, 900); }, 780);
          go.onfinish = () => { flying = false; if (show !== mine) return; blip(200, 140, 0.1, 0.1); if (throws >= 6) step(endShow, 700); };
        });
        const wait = () => step(() => { if (flying || Date.now() - (ball._lastFire || 0) < 7000) wait(); else endShow(); }, 7000);
        wait();
      },
    },
    five: {
      begin: () => {},
      then: (pet) => {
        const colour = pet._look.color;
        makeFace(pet, 'joy', 'big');
        const paw = prop(pet, 'paw', PROPS.paw(colour));
        show.onTap = () => {
          show.onTap = null;
          hiss(0.09, 1400, 0.5);
          blip(180, 90, 0.1, 0.18);
          paw.animate([{ transform: 'none' }, { transform: 'scale(.8)' }, { transform: 'scale(1.15)' }, { transform: 'scale(.2)', opacity: 0 }], { duration: 650, fill: 'both' });
          scatter(pet, 'star', 7, ...middle(paw));
          answer(outOfHat('five', ['wow', 'giggle', 'dance']));
        };
        step(() => { if (show.onTap) endShow(); }, 9000);
      },
    },
    tickle: {
      begin: (pet) => { moveArms(pet, 'up'); replay(pet, 'm-shake'); },
      then: (pet) => {
        makeFace(pet, 'joy', 'grin');
        const mine = show;
        let laughs = 0, laughing = false, rubbed = 0;
        const last = new Map(); // every finger tickles for itself
        const laugh = () => {
          mine.until = Date.now() + 5000;
          if (laughing) { replay(pet, 'm-shake'); return; } // the laugh itself is heard to its end
          laughing = true;
          laughs++;
          moveArms(pet, 'up');
          react(pet, 'giggle', () => { laughing = false; if (show === mine) { if (laughs >= 4) endShow(); else makeFace(pet, 'joy', 'grin'); } });
        };
        const rub = (e) => { // real tickling: a finger that moves to and fro
          const r = pet.getBoundingClientRect(), on = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
          if (!e.buttons || !on) { last.delete(e.pointerId); return; }
          const p = last.get(e.pointerId);
          if (p) rubbed += Math.hypot(e.clientX - p.x, e.clientY - p.y);
          last.set(e.pointerId, { x: e.clientX, y: e.clientY });
          if (rubbed > 60) { rubbed = 0; if (laughing) mine.until = Date.now() + 5000; else laugh(); }
        };
        document.addEventListener('pointermove', rub, { passive: true });
        mine.stops.push(() => document.removeEventListener('pointermove', rub));
        mine.until = Date.now() + 7000;
        mine.onTap = laugh;
        const wait = () => step(() => { if (laughing || Date.now() < mine.until) wait(); else endShow(); }, 700);
        wait();
      },
    },
    hide: {
      begin: () => {},
      then: (pet) => {
        const bush = prop(pet, 'bush', PROPS.bush()), mine = show;
        pet.classList.add('hid');
        mine.stops.push(() => pet.classList.remove('hid', 'peeps'));
        sfx.close();
        makeFace(pet, 'side', 'ooh');
        others(pet).forEach((p, i) => step(() => replay(p, 'm-tilt'), 500 + i * 200));
        const found = () => {
          mine.onTap = null;
          pet.classList.remove('hid', 'peeps');
          bush.animate([{ transform: 'none' }, { transform: 'translateY(40%) scale(.6)', opacity: 0 }], { duration: 350, fill: 'both' });
          sfx.open();
          scatter(pet, 'leaf', 7, ...at(pet, 0.7));
          answer('surprise');
        };
        [1500, 3600].forEach((ms) => { step(() => { if (mine.onTap !== found) return; pet.classList.add('peeps'); sfx.squeak(); }, ms); step(() => pet.classList.remove('peeps'), ms + 1100); });
        mine.onTap = found;
        step(() => { if (mine.onTap === found) found(); }, 6500);
      },
    },
    night: {
      begin: (pet) => replay(pet, 'm-full'),
      then: (pet) => {
        const mine = show;
        makeFace(pet, 'bliss', 'ooh');
        pet.classList.add('asleep');
        mine.stops.push(() => pet.classList.remove('asleep'));
        const snore = (n) => {
          if (n > 4) { wake(); return; }
          hiss(0.7, 320, 0.16);
          const z = prop(pet, 'zed', PROPS.zed());
          z.animate([{ transform: 'scale(.3)', opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: 'translate(34px, -80px) scale(1.2)', opacity: 0 }], { duration: 1700, fill: 'both' }).onfinish = () => z.remove();
          step(() => blip(520, 700, 0.35, 0.03), 850);
          step(() => { if (mine.onTap === wake) snore(n + 1); }, 1700);
        };
        const wake = () => { pet.classList.remove('asleep'); moveArms(pet, 'up'); answer(outOfHat('wake', ['wow', 'giggle', 'kiss'])); };
        mine.onTap = wake;
        snore(1);
      },
    },
  };
  const middle = (node) => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  const talk = (pet, id) => {
    endShow();
    const line = CHAT[id], scene = SCENES[line.scene];
    const mine = show = { pet, stops: [], onTap: null, line: id };
    makeFace(pet, line.eyes, line.lips);
    pet.classList.add('front', 'talking');
    sayFriend(id, line);
    moveLips(pet, () => show === mine && pet.classList.contains('talking'));
    scene.begin(pet);
    afterVoice(pet, scene.min || 1300, 8000, () => {
      if (show !== mine) return;
      pet.classList.remove('talking');
      if (line.ask) { listen(mine); return; }
      if (scene.then) scene.then(pet); else step(endShow, 700);
    });
  };
  /* time for the child to answer in its own words; whatever comes, the monster is happy about it */
  const listen = (mine) => {
    makeFace(mine.pet, 'wow', 'smile');
    mine.pet.classList.add('listens');
    const glad = () => { if (mine.onTap === glad) answer(outOfHat('listened', ['wow', 'love', 'giggle', 'dance'])); };
    mine.onTap = glad;
    [3000, 5800].forEach((ms) => step(() => { if (mine.onTap === glad) replay(mine.pet, 'm-tilt'); }, ms));
    step(glad, 8000);
  };

  const pets = CHAT_CAST.slice(0, roomy() ? 6 : 4).map((m) => {
    const look = m || myMonster();
    const pet = el('button', 'friend', `<div class="friend-in looks">${monsterSVG(look)}</div>`);
    pet._look = look;
    pet.type = 'button';
    tapWithAnyFinger(pet, () => { // the hand that holds the phone may rest on a monster
      touched = true;
      if (show && show.pet === pet) {
        if (show.onTap) { show.onTap(); return; }
        if (pet.classList.contains('talking') || pet.classList.contains('moody')) { replay(pet, 'boing'); return; } // let it finish
      }
      talk(pet, outOfHat('chat', Object.keys(CHAT)));
    });
    box.appendChild(pet);
    return pet;
  });
  relayout();
  const fit = relayout;
  let wide = room.clientWidth;
  relayout = () => { // turned: whatever was on the screen is somewhere else now
    if (wide !== room.clientWidth && room.querySelector('.chat-thing')) endShow();
    wide = room.clientWidth;
    fit();
  };
  leaveScreen = endShow;
  if (!hats.chat || !hats.chat.length) hats.chat = [...shuffled(Object.keys(CHAT).filter((id) => id !== 'hello')), 'hello'];
  warmVoices([...friendVoices([...hats.chat].reverse()), ...moodVoices(), ...friendVoices(Object.keys(CHAT))]); // in the order in which they will be said
  /* the first one says hello by itself, when the name of the game has been said */
  afterVoice(room, 1300, 3500, () => {
    if (touched || show || document.hidden) return;
    hats.chat = hats.chat.filter((id) => id !== 'hello');
    talk(pets[0], 'hello');
  });
  idleHint = () => {
    if (show) return show.onTap ? show.pet : null;
    const pet = pickOne(pets);
    moveArms(pet, 'wave');
    return pet;
  };
}

/* pictures for the menu */
const chatIcon = () => {
  const { P, F, RED } = PEN;
  return `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(2 50) scale(.72)">${monsterSVG({ color: '#19c2b2', body: 0, eyes: 0, mouth: 1, top: 1 }).replace(/<\/?svg[^>]*>/g, '')}</g>
    ${P('M112 8 H172 Q194 8 194 30 V58 Q194 80 172 80 H150 L128 102 L130 80 H112 Q90 80 90 58 V30 Q90 8 112 8 Z', '#ffffff', 6, '#8a9cc9')}${F('M142 68 C110 48 114 20 142 32 C170 20 174 48 142 68 Z', RED)}</svg>`;
};
const teethIcon = () => `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(12 6) scale(.58)">${teethSVG({ color: '#2f9bff', top: 0, eyes: 0 }).replace(/<\/?svg[^>]*>/g, '').replace(/<g class="muck">.*?<\/g>/gs, '').replace(/<g class="t-water">.*?<\/g>/s, '').replace(/teethMouth/g, 'teethIcon')}</g>
  <g transform="translate(60 176) rotate(-14) scale(.62)">${BRUSH_SVG().replace(/<\/?svg[^>]*>/g, '')}</g></svg>`;

/* ---------- brushing teeth ---------- */

const TEETH_LINES = {
  teeth_ask: { ru: 'Почисти мне зубки!', en: 'Please brush my teeth!' },
  teeth_tickle: { ru: 'Ой, щекотно!', en: 'Oh, that tickles!' },
  teeth_rinse: { ru: 'А теперь водичка!', en: 'And now some water!' },
  teeth_clean: { ru: 'Спасибо! Зубки блестят!', en: 'Thank you! My teeth are shining!' },
  teeth_you: { ru: 'А ты почистила зубки?', en: 'Have you brushed your teeth?' },
};
const TEETH_CAST = [
  { color: '#2f9bff', top: 0, eyes: 0 }, { color: '#ff7eb6', top: 2, eyes: 1 }, { color: '#43c06b', top: 1, eyes: 0 },
  { color: '#8e6bff', top: 4, eyes: 2 }, { color: '#ff9f2e', top: 3, eyes: 3 }, { color: '#19c2b2', top: 1, eyes: 1 },
];
const TOOTH_W = 37;
/* x, y of the gum end, height, 1 = upper row */
const TEETH = [...[0, 1, 2, 3, 4].map((i) => [57.5 + i * TOOTH_W, 170, i % 4 ? 48 : 40, 1]), ...[0, 1, 2, 3, 4].map((i) => [57.5 + i * TOOTH_W, 292, i % 4 ? 46 : 38, 0])];

/* a big head, nearly all of it a mouth: viewBox 0 0 300 330 */
function teethSVG(m) {
  const { P, L, C, E, F } = PEN, dark = shade(m.color, 0.66);
  const eyes = MONSTER_EYES[m.eyes].map(([x, y, r]) => [Math.round(150 + (x - 100) * 1.12), Math.round(101 + (y - 92) * 0.8), Math.min(29, Math.round(r * 1.12))]);
  const mouth = 'M66 160 H234 Q256 160 256 184 V266 Q256 302 218 302 H82 Q44 302 44 266 V184 Q44 160 66 160 Z';
  const muck = ['#b98a3c', '#9bbf3a', '#a9713d'];
  const tooth = ([x, y, h, up], i) => {
    const w = TOOTH_W - 3, s = up ? 1 : -1, a = 11;
    const d = `M${x + 1.5} ${y} H${x + w} V${y + s * (h - a)} Q${x + w} ${y + s * h} ${x + w - a} ${y + s * h} H${x + a} Q${x + 1.5} ${y + s * h} ${x + 1.5} ${y + s * (h - a)} Z`;
    const spot = (k) => { const q = (i * 0.37 + k * 0.41) % 1; return E((x + 9 + q * (w - 18)).toFixed(1), (y + s * (13 + ((q * 7 + k * 0.45) % 1) * (h - 24))).toFixed(1), 6.5 + k, 5.5 + ((i + k) % 3), muck[(i + k) % 3], 0); };
    return `<g class="tooth" data-tooth="${i}">${P(d, '#ffffff', 3.5, '#b9b2cc')}<g class="muck">${F(d, '#f3d675')}${spot(0)}${spot(1)}${spot(2)}</g></g>`;
  };
  return `<svg class="monster" viewBox="0 -30 300 360" data-eyes="${eyes.map((e) => e.join(',')).join(' ')}" data-lips="150 230 1" aria-hidden="true">
    <g transform="translate(50 -8)">${MONSTER_TOPS[m.top](m.color, dark)}</g>
    ${P('M150 34 C238 34 292 92 292 184 C292 278 240 324 150 324 C60 324 8 278 8 184 C8 92 62 34 150 34 Z', m.color, 7, dark)}
    <g fill="#ff4f7b" opacity=".35"><circle cx="28" cy="176" r="12"/><circle cx="272" cy="176" r="12"/></g>
    <g class="m-eyes">${drawEyes(eyes)}</g><g class="t-eyes"></g>
    <clipPath id="teethMouth"><path d="${mouth}"/></clipPath>
    ${F(mouth, '#7a1f3d')}
    <g clip-path="url(#teethMouth)">${E(150, 286, 62, 32, '#ff7d9c')}${L('M150 262 V300', '#d6506f', 5)}
      ${F('M40 156 H260 V176 Q150 184 40 176 Z M40 306 H260 V286 Q150 278 40 286 Z', '#ff9db4')}${TEETH.map(tooth).join('')}
      <g class="t-foam"></g>
      <g class="t-water"><path d="M-40 170 q24 -16 48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 t48 0 V330 H-40 Z" fill="#7cc8ff" opacity=".86"/></g></g>
    ${L(mouth, INK, 6)}
    <g class="t-shine"></g>
  </svg>`;
}
const BRUSH_SVG = () => {
  const { R, L, BLUE, YELLOW } = PEN;
  return `<svg viewBox="0 0 230 60" aria-hidden="true">${[0, 1, 2, 3, 4, 5].map((i) => R(8 + i * 11, 4, 10, 30, 4, i % 2 ? '#8fd3ff' : '#ffffff', 3, '#6f9fd0')).join('')}${R(3, 30, 78, 20, 9, YELLOW, 5)}${R(76, 31, 150, 19, 9, BLUE, 5)}${L('M110 40 H206', 'rgba(255,255,255,.55)', 5)}</svg>`;
};
const GLASS_SVG = () => {
  const { P, L } = PEN;
  return `<svg viewBox="0 0 110 130" aria-hidden="true">${P('M10 8 H100 L90 118 Q89 125 82 125 H28 Q21 125 20 118 Z', '#eef8ff', 6, '#6f9fd0')}${P('M17 44 q12 -9 25 0 t25 0 t25 0 L86 114 Q85 119 80 119 H30 Q25 119 24 114 Z', '#7cc8ff', 0, 'none')}${L('M30 60 L33 100', 'rgba(255,255,255,.8)', 7)}${PEN.eyes(55, 74, 14, 10)}${PEN.smile(55, 90, 8, 5)}</svg>`;
};

function renderTeeth() {
  const wrap = el('div', 'teeth fill');
  const stage = el('div', 'teeth-stage');
  const pet = el('div', 'teeth-pet looks');
  const brush = el('div', 'teeth-brush', BRUSH_SVG());
  const glass = el('button', 'teeth-glass', GLASS_SVG());
  glass.setAttribute('aria-label', 'Water');
  stage.append(pet);
  wrap.append(stage, el('div', 'teeth-shelf'), glass, brush);
  $screen.appendChild(wrap);

  let phase = 'wait';        // wait → brush (→ sip → brush) → rinse → happy (→ listen)
  let clean = [];            // 0…1 for every tooth
  let began = 0, tickled = false, rounds = 0;
  const fingers = new Map(); // pointerId -> { x, y }: the one that moves has the brush, a resting thumb does not
  let holder = null, heldAt = 0; // the finger with the brush keeps it while it moves; the others clean as well, but do not pull it away
  let cup = null;            // { id, x, y, moved }: the finger that carries the glass
  let cupAt = 0, cupTimer = null, pouring = false, wayShown = null;
  let asked = false;         // the water has been asked for
  let hints = 0;             // how often the brush has waved for this monster
  let strokeAt = 0, foam = 0, homeTimer = null;
  const say = (id) => sayFriend(id, TEETH_LINES[id]);
  const part = (s) => pet.querySelector(s);

  const eyes = (mood) => { // only the eyes change: the mouth has work to do
    const svg = part('svg');
    pet.classList.toggle('t-mood', !!mood);
    const list = svg.dataset.eyes.split(' ').map((e) => e.split(',').map(Number)); // moods have the nose at 100, this head at 150
    part('.t-eyes').innerHTML = mood ? `<g transform="translate(50 0)">${MOOD_EYES[mood](list.map(([x, y, r]) => [x - 50, y, r]))}</g>` : '';
  };
  const rest = () => { brush.classList.remove('busy'); brush.style.left = brush.style.top = ''; };
  const stopTheWay = () => { if (wayShown) wayShown.cancel(); wayShown = null; };
  const cupHome = () => { pouring = false; stopTheWay(); glass.classList.remove('busy', 'pours'); glass.style.left = glass.style.top = ''; };
  const putCup = (cx, cy, size = phase === 'rinse' ? 1.3 : 1.15) => { // the middle of the glass comes to this place of the page
    const r = wrap.getBoundingClientRect();
    glass.style.setProperty('--gs', size.toFixed(2));
    glass.classList.add('busy');
    glass.style.left = cx - r.left - glass.offsetWidth / 2 + 'px';
    glass.style.top = cy - r.top - glass.offsetHeight / 2 + 'px';
  };
  const atMouth = (cx, cy) => {
    const p = new DOMPoint(cx, cy).matrixTransform(part('svg').getScreenCTM().inverse());
    return p.x > 40 && p.x < 260 && p.y > 150 && p.y < 306;
  };
  const pour = () => { // it tips over the mouth, on the side it came from
    const g = glass.getBoundingClientRect(), m = part('svg').getScreenCTM();
    const left = g.left + g.width / 2 < new DOMPoint(150, 0).matrixTransform(m).x;
    const p = new DOMPoint(left ? 66 : 234, 172).matrixTransform(m);
    cup = null;
    pouring = true;
    stopTheWay();
    clearTimeout(cupTimer);
    glass.style.setProperty('--tip', left ? '74deg' : '-74deg');
    glass.classList.add('pours');
    putCup(p.x, p.y, Math.max(0.7, Math.min(1.3, (112 * m.a) / glass.offsetHeight))); // as big as fits beside the eyes
    cupTimer = setTimeout(cupHome, 1900);
  };
  const showTheWay = () => { // the glass starts towards the mouth and comes back
    const g = glass.getBoundingClientRect(), p = new DOMPoint(150, 230).matrixTransform(part('svg').getScreenCTM());
    const to = `translate(${((p.x - g.left - g.width / 2) * 0.35).toFixed(0)}px, ${((p.y - g.top - g.height / 2) * 0.35).toFixed(0)}px) rotate(8deg)`;
    stopTheWay();
    wayShown = glass.firstChild.animate([{ transform: 'none' }, { transform: to, offset: 0.4 }, { transform: to, offset: 0.55 }, { transform: 'none' }], { duration: 1500, easing: 'ease-in-out' });
  };

  const newMonster = (wait) => {
    pet.innerHTML = teethSVG(TEETH_CAST[outOfHat('teeth', TEETH_CAST.map((m, i) => String(i)))]);
    eyes();
    clean = TEETH.map(() => 0);
    foam = hints = 0;
    tickled = false;
    began = 0;
    phase = 'brush';
    wrap.classList.remove('rinse', 'happy');
    rest();
    if (!cup) { // a glass in the hand stays there
      clearTimeout(cupTimer);
      cupHome();
    }
    replay(pet, 'm-enter');
    freezeInput(HOLDOVER_FREEZE);
    const mine = part('svg');
    afterVoice(wrap, wait, 7500, () => { if (part('svg') === mine && phase === 'brush' && !tickled) say('teeth_ask'); });
  };

  const paint = (i) => {
    const t = pet.querySelectorAll('.tooth')[i];
    t.querySelector('.muck').style.opacity = clean[i] >= 1 ? 0 : (1 - clean[i] * 0.8).toFixed(2);
  };
  const addFoam = (x, y) => { // x, y in the drawing
    if (foam > 70) return;
    foam++;
    const r = 5 + Math.random() * 8;
    part('.t-foam').insertAdjacentHTML('beforeend', `<circle cx="${(x + Math.random() * 44 - 22).toFixed(1)}" cy="${(y + Math.random() * 34 - 17).toFixed(1)}" r="${r.toFixed(1)}" fill="#fff" stroke="#bfe3f7" stroke-width="2"/>`);
  };
  const twinkle = (i) => {
    const [x, y, h, up] = TEETH[i], g = part('.t-shine');
    g.insertAdjacentHTML('beforeend', `<g transform="translate(${x + TOOTH_W / 2} ${y + (up ? 1 : -1) * h * 0.45})"><path class="t-star" d="M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20 Z" fill="#fff" stroke="#ffc933" stroke-width="3"/></g>`);
    const star = g.lastElementChild;
    later(pet, () => star.remove(), 900);
  };

  /* the brush rubs at this place of the page; `way` — how far it has moved */
  const rub = (cx, cy, way) => {
    const svg = part('svg'), m = svg.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(cx, cy).matrixTransform(m.inverse()), k = m.a;
    if (!began) began = Date.now();
    const help = Date.now() - began > 25000 ? 1.7 : 1; // whoever takes long gets a bigger brush
    let near = false;
    TEETH.forEach(([x, y, h, up], i) => {
      const d = Math.hypot(p.x - x - TOOTH_W / 2, (p.y - y - (up ? 1 : -1) * h / 2) * 0.8);
      if (d > TOOTH_W * 1.05 * help) return;
      near = true;
      if (clean[i] >= 1) return;
      clean[i] += (way / k) / (TOOTH_W * 6) * help;
      if (clean[i] > 0.9) {
        clean[i] = 1;
        sfx.plink(clean.filter((c) => c >= 1).length);
        twinkle(i);
      }
      paint(i);
    });
    if (!near) return;
    if (Date.now() - strokeAt > 120) {
      strokeAt = Date.now();
      hiss(0.1, 3800 + Math.random() * 900, 0.13);
      addFoam(p.x, p.y);
    }
    const done = clean.filter((c) => c >= 1).length;
    if (!tickled && done >= 4 && !voiceBusy()) {
      tickled = true;
      say('teeth_tickle');
      eyes('joy');
      replay(pet, 'm-shake');
      afterVoice(pet, 1300, 7500, () => { if (phase === 'brush') eyes(); });
    }
    if (done === TEETH.length) toRinse();
  };

  const toRinse = () => {
    phase = 'rinse';
    fingers.clear();
    asked = false;
    eyes('star');
    sfx.tada();
    rest();
    wrap.classList.add('rinse');
    freezeInput(500);
    const mine = part('svg'), still = () => phase === 'rinse' && part('svg') === mine;
    afterVoice(wrap, 650, 7500, () => {
      if (!still()) return;
      say('teeth_rinse');
      afterVoice(wrap, 1200, 7500, () => {
        if (!still()) return;
        asked = true;
        cupAt = Date.now();
        if (!cup) showTheWay();
        const wait = () => later(wrap, () => { // nobody has to know what the glass is for: in the end it comes by itself
          if (!still()) return;
          if (Date.now() - cupAt < (cup && cup.moved ? 20000 : 8000)) wait(); else rinse();
        }, 700);
        wait();
      });
    });
  };
  const rinse = () => {
    phase = 'happy';
    wrap.classList.replace('rinse', 'happy');
    pour();
    const water = part('.t-water');
    later(pet, () => {
      eyes('squeeze');
      sfx.slurp();
      water.classList.add('full');
    }, 1000);
    later(pet, () => { // gargling
      replay(pet, 'm-shake');
      [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => later(pet, () => { blip(230 + (i % 3) * 70, 420 + (i % 2) * 160, 0.12, 0.09); }, i * 150));
      later(pet, () => replay(pet, 'm-shake'), 750);
      part('.t-foam').classList.add('gone');
    }, 2100);
    later(pet, () => {
      const r = pet.getBoundingClientRect();
      water.classList.remove('full');
      hiss(0.4, 1500, 0.2);
      scatter(pet, 'drop', 7, r.left + r.width / 2, r.top + r.height * 0.75, 0.6);
      eyes('joy');
    }, 3500);
    later(pet, () => {
      TEETH.forEach((t, i) => later(pet, () => { twinkle(i); if (i % 2 === 0) sfx.plink(i / 2); }, i * 70));
      replay(pet, 'm-hop');
      say('teeth_clean');
      rounds++;
      afterVoice(pet, 2000, 7500, () => {
        if (rounds % 2) { newMonster(1000); return; } // every second time it asks the child as well
        eyes('wow');
        replay(pet, 'm-lean');
        say('teeth_you');
        afterVoice(pet, 1500, 7500, () => {
          phase = 'listen'; // time to answer; a touch is an answer too
          later(pet, () => { if (phase === 'listen') glad(); }, 5000);
        });
      });
    }, 4100);
  };

  const gulp = () => {
    const water = part('.t-water');
    later(pet, () => { sfx.slurp(); water.classList.add('full'); }, 800);
    later(pet, () => water.classList.remove('full'), 1900);
  };
  const sip = () => { // the water came before the brushing is done: also good, it drinks a little
    phase = 'sip';
    fingers.clear();
    rest();
    pour();
    gulp();
    later(pet, () => eyes('bliss'), 800);
    later(pet, () => {
      eyes();
      phase = 'brush';
      if (!voiceBusy()) say('teeth_ask');
    }, 2700);
  };

  const glad = () => {
    phase = 'happy';
    const r = pet.getBoundingClientRect();
    eyes('love');
    replay(pet, 'm-hop');
    sfx.tada();
    scatter(pet, 'heart', 5, r.left + r.width / 2, r.top + r.height * 0.35, 0.6);
    later(pet, () => newMonster(1000), 1500);
  };

  const hold = (e) => {
    const r = wrap.getBoundingClientRect();
    clearTimeout(homeTimer);
    holder = e.pointerId;
    heldAt = Date.now();
    brush.classList.add('busy');
    brush.style.left = e.clientX - r.left + 'px';
    brush.style.top = e.clientY - r.top + 'px';
  };
  const LIFT = 14; // the bristles are a little above the finger, so the child sees them
  wrap.addEventListener('pointerdown', (e) => {
    if (Date.now() < inputFreezeUntil) return;
    const onGlass = !!e.target.closest('.teeth-glass');
    if (onGlass || (phase === 'rinse' && asked)) { // the glass can be taken at any time, only not while it pours
      if (cup && cup.moved && Date.now() - cupAt < 300) return; // a thumb does not pull it out of the hand that carries it
      popSound();
      if (pouring) return;
      cup = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
      cupAt = Date.now();
      clearTimeout(cupTimer);
      stopTheWay();
      if (onGlass) return;
      if (atMouth(e.clientX, e.clientY)) rinse(); else putCup(e.clientX, e.clientY);
      return;
    }
    if (phase === 'rinse') { popSound(); replay(glass.firstChild, 'm-hop'); return; } // first the request is heard; whoever still brushes would miss it
    if (phase !== 'brush') return;
    fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    hold(e);
    rub(e.clientX, e.clientY - LIFT, pet.clientWidth * 0.2); // a tap brushes too
  });
  const move = (e) => {
    if (cup && e.pointerId === cup.id) {
      if (!cup.moved && Math.hypot(e.clientX - cup.x, e.clientY - cup.y) < 8) return;
      cup.moved = true;
      cupAt = Date.now();
      putCup(e.clientX, e.clientY);
      if (!atMouth(e.clientX, e.clientY)) return;
      if (phase === 'rinse') rinse();
      else if (phase === 'brush') sip();
      else { pour(); gulp(); } // it has had its rinse: one more gulp, nothing else changes
      return;
    }
    const finger = fingers.get(e.pointerId);
    if (!finger || phase !== 'brush') return;
    const way = Math.hypot(e.clientX - finger.x, e.clientY - finger.y);
    if (way < 3) return;
    finger.x = e.clientX;
    finger.y = e.clientY;
    if (e.pointerId === holder || !fingers.has(holder) || Date.now() - heldAt > 300) hold(e);
    rub(e.clientX, e.clientY - LIFT, Math.min(way, 90));
  };
  const drop = (e) => {
    if (cup && e.pointerId === cup.id) {
      const only = e.type === 'pointerup' && Math.hypot(e.clientX - cup.x, e.clientY - cup.y) < 40; // a wobbly touch is a touch
      cup = null;
      if (only && phase === 'rinse') { rinse(); return; } // just touched: it flies there by itself
      if (only) replay(glass.firstChild, 'm-hop');
      cupTimer = setTimeout(cupHome, 700);
      return;
    }
    if (!fingers.delete(e.pointerId) || fingers.size) return;
    homeTimer = setTimeout(rest, 1500);
  };
  document.addEventListener('pointermove', move, { passive: true });
  document.addEventListener('pointerup', drop);
  document.addEventListener('pointercancel', drop);
  leaveScreen = () => {
    clearTimeout(homeTimer);
    clearTimeout(cupTimer);
    document.removeEventListener('pointermove', move);
    document.removeEventListener('pointerup', drop);
    document.removeEventListener('pointercancel', drop);
  };
  glass.type = 'button';
  tapWithAnyFinger(pet, () => { if (phase === 'listen') glad(); else return false; });
  relayout = () => { rest(); cup = null; cupHome(); };
  idleHint = () => {
    if (phase === 'rinse') {
      if (!cup) showTheWay();
      return glass.firstChild;
    }
    if (phase !== 'brush' || fingers.size) return null;
    hints++; // now and then the monster says once more what the brush is for
    if ((hints === 2 || hints === 4) && !voiceBusy() && !document.querySelector('.parent-overlay')) say('teeth_ask');
    return brush;
  };
  warmVoices(friendVoices(Object.keys(TEETH_LINES)));
  newMonster(1500); // the game's own name is being spoken first
}
