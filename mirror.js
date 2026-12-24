/* The magic mirror: the front camera in a round window and an animal around it, the child's face is its face.
   Every frame is drawn in a box of 300 x 320; the window is the circle (150, 178) with the radius 92.
   Plain script, loaded after critters.js, icons.js and moods.js; uses app.js helpers at run time. */
'use strict';

/* soft hooded costumes; MASKS[key].front lies over the camera picture, .face is the plush face of the animal
   itself for the same window (the choice buttons, and when there is no camera) */
const MASKS = (() => {
  const { RED, YELLOW, CREAM, dk, P, L, F, C, E, G, polar } = PEN;
  const W = 6.5; // outline of the costume, as strong as that of the animals
  const both = (art) => art + `<g transform="matrix(-1 0 0 1 300 0)">${art}</g>`;
  const holed = (svg) => svg.replace('<path', '<path fill-rule="evenodd"');
  const hole = (r) => `M${150 - r} 178 a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

  /* the costume: a hood that widens into the body below, like the sitting toys; k = narrower, art = on it, under its outline */
  const SUIT = 'M150 42 C234 42 293 98 293 174 C293 208 280 216 280 239 C280 258 292 264 292 286 C292 304 280 315 256 315 H44 C20 315 8 304 8 286 C8 264 20 258 20 239 C20 216 7 208 7 174 C7 98 66 42 150 42 Z';
  const suit = (c, s, art = '', k = 1) => G(`translate(${+(150 - 150 * k).toFixed(1)} 0) scale(${k} 1)`, holed(F(SUIT + hole(108), c)) + art + L(SUIT, s, W));
  /* the fluffy edge: n bumps lie on the rim of the window, 6 units deep */
  const fluff = (c, s, n = 20) => {
    const ring = (r, q, sweep) => Array.from({ length: n + 1 }, (_, i) => (i ? `A${q} ${q} 0 0 ${sweep} ` : 'M') + polar(150, 178, r, ((i + 0.5) / n) * 2 * Math.PI)).join(' ') + ' Z', rim = ring(97.5, 21, 0);
    return holed(F(rim + ' ' + ring(113, 26, 1), c)) + L(rim, s, 4.5);
  };
  /* a paw comes up from below and holds the rim */
  const paw = (c, s, art = '') => P('M50 311.5 C50 298 56 284 63 272 C68 258 78 250 92 251 C108 252 117 263 116 277 C115 291 109 300 107.5 311.5', c, W, s) + art;
  const pads = (c) => E(90, 281, 10, 7.5, c) + [[-12, -10], [1, -15], [14, -9]].map(([a, b]) => C(90 + a, 281 + b, 4.2, c, 0)).join('');
  const bow = (c, s, y = 295) => both(P(`M150 ${y} C140 ${y - 14} 126 ${y - 18} 121 ${y - 13} Q116 ${y} 121 ${y + 13} C126 ${y + 18} 140 ${y + 14} 150 ${y} Z`, c, 5, s)) + C(150, y, 8, c, 5, s);
  const collar = (c, s, d = 'M106 284 Q150 306 194 284') => L(d, s, 15) + L(d, c, 6);
  const daisy = (c, r) => [0, 1, 2, 3, 4].map((i) => `<circle cx="${polar(150, 294, 10.5, (i * 0.4 - 0.5) * Math.PI).replace(' ', '" cy="')}" r="${r}" fill="${c}"/>`).join('');

  /* the plush face of the animal itself, made of its own parts; under = below the eyes */
  const plush = (c, art, under = '') => C(150, 178, 104, c.color, 0)
    + G('translate(25 50) scale(1.25)', under + `<g fill="#ffa9b4" opacity=".8"><ellipse cx="46" cy="125" rx="12" ry="8.5"/><ellipse cx="154" cy="125" rx="12" ry="8.5"/></g>` + beadEyes([[63, 95, 21.5], [137, 95, 21.5]], c.brow || c.dark) + art + c.mouth);
  const { rabbit, cat, dog, bee } = CRITTERS, bear = { color: '#d0935a', dark: '#94623a', light: CREAM, brow: '#a8713f', mouth: softSmile(122, 12) };

  return {
    rabbit: {
      front: suit(rabbit.color, rabbit.dark, '', 0.93) + both(P('M85 95 C62 74 44 40 50 17 C54 4 69 4 80 13 C98 30 112 56 117 81 Z', rabbit.color, W, rabbit.dark) + F('M94 90 C74 68 57 41 61 23 C64 15 71 18 76 24 C91 41 101 63 107 86 Z', '#ffcfdb'))
        + fluff('#ffe3ec', '#dda3ba') + both(L('M33 190 L4 183 M33 205 L5 208', rabbit.brow, 4.5) + paw(rabbit.color, rabbit.dark, pads('#ffb8c8'))) + bow('#ff9fc2', '#c8628c'),
      face: plush(rabbit, E(100, 122, 25, 16, '#ffffff') + button(110, '#ff9fb4', 7)),
    },
    cat: {
      front: both(P('M31 124 Q20 42 32 15 Q38 4 50 11 Q88 28 118 56 Z', cat.color, W, cat.dark) + F('M39 86 Q35 48 43 28 Q66 40 84 58 Z', '#ffc9d3'))
        + suit(cat.color, cat.dark, '', 0.93) + L('M150 48 V66 M124 52 L128 68 M176 52 L172 68', '#e39c4f', 8) + fluff(cat.light, '#d9a266') + collar('#ff8fa6', '#c9566f')
        + both(L('M33 190 L4 183 M33 205 L5 208', cat.dark, 4.5) + paw(cat.color, cat.dark, pads(cat.pad))) + C(150, 298, 13, YELLOW, 5) + L('M150 301 v7', dk(YELLOW), 4) + C(150, 300, 3.6, dk(YELLOW), 0),
      face: plush(cat, E(100, 122, 26, 17, cat.light) + button(112)),
    },
    bear: {
      front: both(C(56, 50, 40, bear.color, W, bear.dark) + C(56, 50, 22, '#ffc2a0', 0)) + suit(bear.color, bear.dark) + fluff(bear.light, '#c79a5a')
        + both(paw(bear.color, bear.dark, pads(bear.light))) + bow(RED, '#b8323a'),
      face: plush(bear, E(100, 119, 30, 21, bear.light) + button(108, '#6b4a4c', 9)),
    },
    dog: {
      front: suit(dog.color, dog.dark, '', 0.95)
        + fluff(dog.light, '#cfa676') + collar('#7cc3ff', '#2a6fb3')
        + both(P('M66 57 C34 56 7 104 6.5 162 C6.5 204 20 224 34 220 C52 214 46 178 50 146 C54 118 82 100 79 67 Q77 57 66 57 Z', dog.pad, W, '#96653d') + paw(dog.color, dog.dark, pads(dog.pad)))
        + P('M140 292 C142 282 128 281 129 290 C120 292 121 304 130 304 C132 313 143 311 141 303 H159 C157 311 168 313 170 304 C179 304 180 292 171 290 C172 281 158 282 160 292 Z', '#fffaf0', 4.5, '#b07d4c'),
      face: plush(dog, E(100, 122, 29, 19, dog.light) + button(109, '#6b4a4c', 10), E(136, 95, 24, 27, '#dbaa75')),
    },
    bee: {
      front: both(P('M60 136 C34 146 6 132 5 104 C4 78 24 66 42 78 C58 89 64 112 60 136 Z', '#ffffff', W, '#7fb4d6') + L('M124 52 Q120 28 102 20', bee.pad, 7) + C(97, 18, 13, bee.pad, 0))
        + suit(bee.color, bee.dark, both(F('M7.5 180 Q20 187 34 190 V215 Q24 213 14.5 208 Q9 196 7.5 180 Z M15 258 Q44 270 84 274 V300 Q40 298 8.5 284 Q9 270 15 258 Z', bee.pad)), 0.88) + fluff('#fff8e0', '#d9b04a')
        + both(paw(bee.color, bee.dark, E(90, 277, 14, 11, bee.pad))) + daisy('#c98f1e', 10.5) + daisy('#ffffff', 7) + C(150, 294, 6.5, '#ffb52e', 0),
      face: plush(bee, ''),
    },
  };
})();

/* ---------- the magic mirror: the child sees itself as an animal ---------- */

/* The picture of the camera goes from the camera to this screen and nowhere else: nothing is saved,
   nothing is sent, and the camera is switched off as soon as the game is left or hidden. */
const MASK_LINES = { // recorded in assets/friends
  mask_start: { ru: 'Нажми на кружочек!', en: 'Tap the circle!' },
  mask_see: { ru: 'Ой, а кто это там?', en: 'Oh, who is that?' },
  mask_rabbit: { ru: 'Я зайчик! Прыг-прыг!', en: "I'm a bunny! Hop, hop!" },
  mask_cat: { ru: 'Я кошечка! Мяу!', en: "I'm a kitty! Meow!" },
  mask_bear: { ru: 'Я мишка! Топ-топ!', en: "I'm a bear! Stomp, stomp!" },
  mask_dog: { ru: 'Я собачка! Гав-гав!', en: "I'm a puppy! Woof, woof!" },
  mask_bee: { ru: 'Я пчёлка! Жу-жу!', en: "I'm a bee! Buzz, buzz!" },
};
const MASK_HELP = { // for the grown-up; a child does not need it
  refused: { ru: 'Камера выключена. Разрешите её в настройках браузера и нажмите на мордочку. Или сделайте фото: кнопка с фотоаппаратом.',
    en: 'The camera is off. Allow it in the browser settings and tap the face. Or take a photo: the button with the camera.' },
  silent: { ru: 'Камера не отвечает. Нажмите на мордочку ещё раз или сделайте фото: кнопка с фотоаппаратом.',
    en: 'The camera does not answer. Tap the face again or take a photo: the button with the camera.' },
};
let maskOn = 'rabbit'; // the frame of the last time

const cameraSVG = () => { // the round button: a camera with a friendly lens
  const { P, C, R, F, YELLOW, PINK } = PEN;
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${P('M70 62 L80 42 Q82 38 87 38 H113 Q118 38 120 42 L130 62 Z', '#7a8cff')
    + R(26, 58, 148, 104, 26, '#8fa0ff', 6, '#4a59c4') + C(100, 110, 39, '#ffffff', 6, '#4a59c4') + C(100, 110, 25, '#3a2c40', 0) + C(91, 100, 8.5, '#ffffff', 0) + C(110, 120, 4, '#ffffff', 0)
    + C(152, 80, 8, YELLOW, 4) + F('M42 78 h18', 'none') + R(42, 74, 22, 11, 5.5, PINK, 0)}</svg>`;
};
const maskSVG = (key, inside = '', cls = '') => `<svg class="${cls}" viewBox="0 0 300 320" aria-hidden="true">${inside}${MASKS[key].front}</svg>`;

function renderMirror() {
  const live = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia); // only on https (and at home); elsewhere the phone's own camera takes a photo
  const wrap = el('div', 'mirror fill'), stage = el('div', 'mirror-stage'), mask = el('div', 'mask'), tray = el('div', 'mirror-tray');
  const hole = el('button', 'mask-hole'), front = el('div', 'mask-front'), help = el('p', 'mirror-help');
  const own = el('div', 'mask-own'), button = el('div', 'mask-camera', cameraSVG());
  hole.setAttribute('aria-label', 'Camera');
  hole.append(own, button);
  mask.append(hole, front);
  stage.append(mask, help);
  wrap.append(stage, tray);
  $screen.appendChild(wrap);
  help.hidden = true;

  let stream = null, video = null, photo = null, asked = 0;
  let asking = false; // the question "may the page use the camera?" is open
  let away = false;   // the phone's own camera lies over the game
  let seen = false, named = null; // she has seen herself; whose name was said last
  const say = (id) => sayFriend(id, MASK_LINES[id]);
  const sayWho = () => { named = maskOn; say(`mask_${maskOn}`); };
  const on = () => !!(stream || photo);
  const show = (how, why) => { // button, live, photo; own = the animal's own face, because there is no camera
    mask.dataset.show = how;
    help.hidden = how !== 'own';
    if (why) help.textContent = MASK_HELP[why][state.lang];
    if (relayout) relayout();
  };

  const wear = (key) => {
    maskOn = key;
    front.innerHTML = maskSVG(key);
    own.innerHTML = `<svg viewBox="50 78 200 200" aria-hidden="true">${MASKS[key].face}</svg>`;
    tray.querySelectorAll('.mask-pick').forEach((b) => b.classList.toggle('worn', b.dataset.key === key));
  };
  const greet = () => { // she is in the mirror
    replay(mask, 'boing');
    if (seen) { if (named !== maskOn || !voiceBusy()) sayWho(); return; }
    seen = true;
    named = null;
    say('mask_see');
    const turn = voiceTurn;
    afterVoice(mask, 900, 4000, () => { if (on() && named !== maskOn && (turn === voiceTurn || !voiceBusy())) sayWho(); });
  };

  const off = () => {
    if (stream) stream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    if (video) { video.srcObject = null; video.remove(); }
    stream = video = null;
  };
  const dropPhoto = () => {
    if (!photo) return;
    URL.revokeObjectURL(photo.src);
    photo.remove();
    photo = null;
  };
  const uncover = () => { // Safari hides its question behind a page that is full screen
    if (!navigator.audioSession || !inFullscreen()) return;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    try { const done = exit.call(document); if (done && done.catch) done.catch(() => { /* it stays */ }); } catch (e) { /* it stays */ }
  };
  const turnOn = async () => {
    if (asking) return;
    asking = true;
    uncover();
    later(mask, () => { if (asking) uncover(); }, 1500);
    mask.classList.add('asking');
    let got = null;
    try {
      got = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 720 } } });
      if (!mask.isConnected || document.hidden) throw null; // the child has gone meanwhile
      const v = el('video', 'mask-live');
      v.muted = v.autoplay = v.playsInline = true;
      ['muted', 'playsinline'].forEach((a) => v.setAttribute(a, ''));
      v.srcObject = got;
      hole.appendChild(v);
      video = v;
      stream = got;
      got.getVideoTracks()[0].onended = () => { off(); show('button'); }; // another app took the camera
      await Promise.race([v.play().catch(() => { /* it begins by itself */ }), new Promise((go) => setTimeout(go, 6000))]);
      if (stream !== got) return;
      if (!v.videoWidth) throw new Error('no picture'); // a video call has the camera
      show('live');
      greet();
    } catch (e) {
      if (got) got.getTracks().forEach((t) => t.stop());
      if (!mask.isConnected) return;
      off();
      if (!e) { show('button'); return; }
      show('own', e.name === 'NotAllowedError' ? 'refused' : 'silent'); // the animal looks out by itself
      replay(mask, 'boing');
      if (named !== maskOn || !voiceBusy()) sayWho();
    } finally {
      asking = false;
      mask.classList.remove('asking');
    }
  };
  const tickle = () => {
    const id = outOfHat('mirror', ['giggle', 'love', 'kiss', 'wow', 'dance']), r = REACTIONS[id], at = hole.getBoundingClientRect();
    replay(mask, r.move);
    if (r.bits) scatter(mask, r.bits[0], r.bits[1], at.left + at.width / 2, at.top + at.height * 0.12, 0.7);
    if (!voiceBusy()) moodVoice(id);
  };
  makeTappable(hole, () => { if (on()) tickle(); else if (live) turnOn(); }, SLIDE);

  /* A photo instead of the live picture. The browser opens the phone's camera only for a touch of its own field, so the
     field itself lies over the circle; where there is a live camera, it is the small button for the case that it is refused. */
  mask.classList.toggle('still', !live);
  const field = el('input', 'mask-field');
  field.type = 'file';
  field.accept = 'image/*';
  field.setAttribute('capture', 'user');
  field.setAttribute('aria-label', 'Photo');
  field.addEventListener('click', (e) => {
    if (Date.now() < inputFreezeUntil) { e.preventDefault(); return; } // the touch that opened the game
    away = true;
    stopAllSound();
  });
  field.addEventListener('cancel', () => { away = false; });
  field.addEventListener('change', () => {
    away = false;
    const file = field.files[0];
    field.value = '';
    if (!file) return;
    const img = el('img', 'mask-photo');
    img.onload = () => {
      if (!mask.isConnected || stream) { URL.revokeObjectURL(img.src); return; }
      dropPhoto();
      photo = img;
      hole.appendChild(img);
      show('photo');
      greet();
    };
    img.onerror = () => URL.revokeObjectURL(img.src);
    img.src = URL.createObjectURL(file);
  });
  wrap.addEventListener('pointerdown', () => { away = false; });
  mask.append(el('div', 'mask-again', cameraSVG()), field);

  Object.keys(MASKS).forEach((key) => {
    const b = el('button', 'mask-pick', maskSVG(key, MASKS[key].face));
    b.dataset.key = key;
    b.setAttribute('aria-label', MASK_LINES[`mask_${key}`][state.lang]);
    makeTappable(b, () => {
      seen = seen || on() || asking; // no need to wonder who it is
      wear(key);
      replay(mask, 'boing');
      sayWho();
    }, SLIDE);
    tray.appendChild(b);
  });
  wear(maskOn);
  show('button');

  relayout = () => {
    const k = Math.min(stage.clientWidth / 300, (stage.clientHeight - (help.hidden ? 0 : help.offsetHeight + 8)) / 320);
    mask.style.width = Math.floor(300 * k) + 'px';
    mask.style.height = Math.floor(320 * k) + 'px';
  };
  relayout();

  const hidden = () => { if (document.hidden && stream) { off(); show('button'); } };
  document.addEventListener('visibilitychange', hidden);
  leaveScreen = () => { document.removeEventListener('visibilitychange', hidden); off(); dropPhoto(); };

  warmVoices([...friendVoices(['mask_start', 'mask_see', `mask_${maskOn}`, ...Object.keys(MASK_LINES)])]);
  const waiting = () => mask.dataset.show === 'button' && !asking && !away;
  afterVoice(wrap, 900, 3000, () => { if (waiting()) { asked++; say('mask_start'); } });
  idleHint = () => {
    if (!waiting()) return pickOne([...tray.children].filter((b) => !b.classList.contains('worn')));
    if (!voiceBusy() && asked++ < 3) say('mask_start');
    return button;
  };
}

/* the menu picture: a child who is a bunny */
const mirrorIcon = () => {
  const { E, F, L, happy, cheeks, smile, SKIN } = PEN;
  return maskSVG('rabbit', E(150, 178, 102, 102, '#bfe6ff') + E(150, 190, 70, 76, SKIN) + F('M78 186 Q76 106 150 104 Q224 106 222 186 Q206 142 150 140 Q94 142 78 186 Z', '#a8683a')
    + cheeks(150, 214, 44, 12) + happy(122, 188, 13, 7) + happy(178, 188, 13, 7) + smile(150, 212, 18, 7), 'micon');
};
