/* New Year: "Dress the tree". The child hangs seven toys and a star wherever it likes; then the room
   grows dark, "one, two, three — shine!", the lamps light up, and the tree sings.
   Plain script, loaded after scenes.js: the stage, the finger and the party come from there (SCENE). */
'use strict';

const TREE_LINES = { // assets/scenes/ru_tree_<id>.wav, only from a parent's recordings; otherwise the device voice
  ask: { ru: 'Наряди меня!', en: 'Please dress me up!' },
  star: { ru: 'А где моя звёздочка?', en: 'Where is my star?' },
  light: { ru: 'Раз, два, три! Ёлочка, гори!', en: 'One, two, three! Shine, little tree!' },
};

const { renderTree } = (() => {
  const { W, ink, white, gold, all, group, put, tag, motion, fade, p, l, e, dot, box, paint, light, clamp, label, reduced, sheen, twinkle, heart, star, face, animate, startScene } = SCENE;

  /* ---------- the toys: drawn round 0 0, about 100 high, with a loop on top ---------- */
  const loop = (y = -46) => p(`M-9 ${y + 6} V${y - 6} H9 V${y + 6}Z`, gold, '#b87a00', 4) + l(`M0 ${y - 7} C-13 ${y - 22} 13 ${y - 22} 0 ${y - 7}`, '#b87a00', 4);
  const BALLS = [ // paint, edge, what is on it
    ['#ff5c63', '#b52d47', 'zigzag'], ['#3fa0ff', '#1f62b8', 'stars'], ['#a673ff', '#6a3cc0', 'dots'],
    ['#ffb02e', '#c26f0a', 'stripes'], ['#ff7eb6', '#c0427f', 'heart'], ['#ffd94a', '#c08a10', 'face'],
  ];
  const PRINTS = {
    zigzag: () => l('M-39 -8 L-26 6 L-13 -8 L0 6 L13 -8 L26 6 L39 -8', white, 7) + [-24, 0, 24].map((x) => dot(x, 22, 4.5, white)).join(''),
    stars: () => star(-14, -8, 27, '#ffe27a') + star(16, 12, 31, white) + star(17, -21, 17, white),
    dots: () => [[-22, -12, 7], [2, -20, 6], [23, -6, 7], [-9, 8, 8], [15, 19, 7], [-23, 21, 5]].map(([x, y, r]) => dot(x, y, r, '#fff3b8')).join(''),
    stripes: () => l('M-37 -13 Q0 2 37 -13', white, 8) + l('M-39 9 Q0 25 39 9', '#ff6b5e', 8),
    heart: () => heart(0, 2, 38, white),
    face: () => face(0, -2, 0.92, 'happy', 18),
  };
  const ball = ([c, edge, print]) => loop() + dot(0, 0, 42, c, edge, 5) + PRINTS[print]() + sheen('M-28 -14 Q-23 -27 -11 -31', 6);
  const snowflake = (() => {
    const arms = [0, 60, 120, 180, 240, 300].map((a) => {
      const at = (r, d) => { const t = ((a + d - 90) * Math.PI) / 180; return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`; };
      return `M0 0 L${at(41, 0)} M${at(37, 28)} L${at(23, 0)} L${at(37, -28)}`;
    }).join(' ');
    return () => loop() + l(arms, '#3f8fd8', 17) + l(arms, '#eafaff', 8) + dot(0, 0, 8, '#8fd4ff');
  })();
  const TOYS = { // name in both languages, picture, the sound of a touch
    cane: { ru: 'Леденец', en: 'Candy cane', art: () => {
      const d = 'M13 44 V-14 A19 19 0 0 0 -25 -14 V-5', line = (c, w, dash = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${dash}/>`;
      return l('M-6 -34 C-19 -58 7 -58 -6 -34', '#b87a00', 4) + line('#b52d47', 27) + line(white, 18) + `<path d="${d}" fill="none" stroke="#ff4f5e" stroke-width="18" stroke-dasharray="11 13" stroke-dashoffset="-4"/>`
        + p('M13 12 C2 -4 -18 -1 -16 12 C-15 24 2 25 13 12 C24 25 41 24 42 12 C44 -1 24 -4 13 12Z', '#43c06b', '#237a44', 4) + dot(13, 12, 6, '#7ee09b', '#237a44', 3);
    } },
    bell: { ru: 'Колокольчик', en: 'Bell', ring: () => [0, 0.16, 0.34].forEach((w) => { blip(1568, 1560, 0.5, 0.07, 'triangle', w); blip(3136, 3130, 0.3, 0.025, 'sine', w); }), art: () =>
      loop(-43) + dot(0, 35, 10, '#e8871e', '#a55a0b', 4) + p('M0 -42 C24 -42 29 -20 31 2 Q33 18 43 26 Q47 33 38 33 H-38 Q-47 33 -43 26 Q-33 18 -31 2 C-29 -20 -24 -42 0 -42Z', '#ffc83a', '#b87a00', 5) + l('M-31 16 H31', '#e59a14', 5) + sheen('M-17 -10 Q-16 -24 -8 -29', 6) },
    ginger: { ru: 'Пряничный человечек', en: 'Gingerbread man', art: () => {
      const d = 'M-1 -4 L-33 4 M1 -4 L33 4 M-3 12 L-19 38 M3 12 L19 38';
      return loop() + l(d, '#85491d', 27) + dot(0, -22, 25, '#c98343', '#85491d', 5) + e(0, 8, 19, 20, '#c98343', '#85491d', 5) + l(d, '#c98343', 17)
        + l('M-36 -2 L-31 9 M36 -2 L31 9 M-26 35 L-14 41 M26 35 L14 41', white, 4) + face(0, -25, 0.68, 'smile', 14) + dot(0, 5, 4, '#ff5c63') + dot(0, 17, 4, '#43c06b');
    } },
    bow: { ru: 'Бантик', en: 'Bow', art: () =>
      p('M-4 4 L-26 42 L-14 40 L-7 46 L4 8Z M4 4 L26 42 L14 40 L7 46 L-4 8Z', '#e8405a', '#a5203a', 5)
      + p('M0 -4 C-14 -34 -48 -36 -46 -8 C-46 16 -16 18 0 -4Z M0 -4 C14 -34 48 -36 46 -8 C46 16 16 18 0 -4Z', '#ff5f78', '#a5203a', 5) + l('M-34 -14 Q-22 -14 -13 -6 M34 -14 Q22 -14 13 -6', '#c22f4c', 4) + dot(0, -4, 11, '#ff8b9d', '#a5203a', 4) },
    flake: { ru: 'Снежинка', en: 'Snowflake', art: snowflake },
    mitten: { ru: 'Варежка', en: 'Mitten', art: () =>
      loop() + p('M-24 -14 V20 Q-24 45 2 45 Q26 45 26 20 V12 Q46 16 45 -2 Q42 -16 26 -8 V-14Z', '#3f9cf5', '#1f5fae', 5) + box(-31, -41, 62, 27, 12, '#f4fbff', '#8fb1d8', 5) + heart(1, 14, 29, white) },
    house: { ru: 'Домик', en: 'Little house', art: () =>
      loop(-49) + box(13, -42, 13, 24, 3, '#c4603f', '#8a3a24', 4) + box(-28, -12, 56, 54, 6, '#ff9360', '#b0502a', 5) + p('M-41 -6 L-8 -40 Q0 -47 8 -40 L41 -6 Q45 4 34 5 Q26 13 18 5 Q9 14 0 5 Q-9 14 -18 5 Q-26 13 -34 5 Q-45 4 -41 -6Z', '#f7fcff', '#8fb1d8', 5)
      + box(-19, 14, 17, 17, 4, '#ffe466', '#b0502a', 4) + p('M6 42 V25 Q6 17 13 17 Q20 17 20 25 V42Z', '#8a4a2c', '#6b3418', 3) },
    heart: { ru: 'Сердечко', en: 'Heart', art: () => loop(-36) + p('M0 -22 C-13 -50 -52 -36 -41 -3 C-35 16 -14 31 0 43 C14 31 35 16 41 -3 C52 -36 13 -50 0 -22Z', '#ff5f8f', '#b52d63', 5) + sheen('M-29 -11 Q-31 -24 -20 -28', 6) + face(0, -2, 0.78, 'smile', 17) },
    bird: { ru: 'Снегирь', en: 'Bullfinch', ring: () => [0, 0.17, 0.3].forEach((w) => blip(1900, 2700, 0.09, 0.06, 'sine', w)), art: () =>
      loop() + p('M-25 25 L-46 44 L-33 47 L-14 36Z', '#4a5a8c', '#2f3b63', 5) + p('M-2 -40 C27 -40 41 -18 39 6 C37 31 18 43 -2 42 C-27 41 -39 23 -38 1 C-37 -23 -25 -40 -2 -40Z', '#ff6a55', '#b2382f', 5)
      + p('M-34 -14 C-29 -34 -17 -40 -2 -40 C19 -40 32 -29 37 -12 C20 -4 5 -17 -4 -17 C-14 -17 -20 -9 -34 -14Z', '#46568a', '#2f3b63', 4) + p('M-36 2 C-16 -8 -3 8 -10 25 C-23 30 -36 20 -36 2Z', '#7f92c9', '#2f3b63', 4)
      + dot(16, -20, 6.5, white) + dot(17, -20, 4, ink) + p('M34 -12 L51 -5 L34 1Z', '#ffc83a', '#b87a00', 3.5) },
    snowman: { ru: 'Снеговик', en: 'Snowman', art: () =>
      loop(-54) + dot(0, 19, 27, white, '#7fa6d6', 5) + dot(0, -17, 21, white, '#7fa6d6', 5) + box(-15, -53, 30, 19, 4, '#6a4fc0', '#432f85', 4) + l('M-23 -34 H23', '#432f85', 8) + l('M-15 2 Q0 10 15 2 M9 5 L15 22', '#ff5c63', 8)
      + dot(-8, -21, 3.4, ink) + dot(8, -21, 3.4, ink) + p('M-2 -16 L17 -11 L-2 -9Z', '#ff9f2e', '#c26f0a', 2.5) + dot(0, 22, 3.6, ink) + dot(0, 34, 3.6, ink) },
    tangerine: { ru: 'Мандаринка', en: 'Tangerine', art: () => loop() + e(0, 4, 43, 38, '#ff9f2e', '#c2620a', 5) + p('M2 -34 C12 -54 34 -52 41 -42 C33 -28 16 -26 2 -34Z', '#4fc56f', '#237a44', 4) + dot(-22, -16, 3, '#ffc577') + dot(27, -12, 3, '#ffc577') + face(0, 0, 0.88, 'smile', 18) },
    gift: { ru: 'Подарочек', en: 'Little present', art: () => p('M0 -30 C-10 -54 -36 -50 -28 -36 C-24 -29 -10 -28 0 -30Z M0 -30 C10 -54 36 -50 28 -36 C24 -29 10 -28 0 -30Z', '#ffd23e', '#b87a00', 4) + box(-37, -28, 74, 70, 8, '#8f6bff', '#5534ad', 5) + box(-7, -28, 14, 70, 0, '#ffd23e', '#b87a00', 3) + box(-42, -30, 84, 20, 7, '#a88aff', '#5534ad', 5) + box(-8, -30, 16, 20, 0, '#ffd23e', '#b87a00', 3) },
  };
  const topStar = () => star(0, 0, 114, '#ffd23e', '#c4850c') + face(0, -3, 0.98, 'happy', 18);
  const artOf = (toy) => (toy.kind === 'star' ? topStar() : toy.kind === 'ball' ? ball(BALLS[toy.look]) : TOYS[toy.kind].art());
  const nameOf = (toy) => (toy.kind === 'star' ? label('Звёздочка', 'Star') : toy.kind === 'ball' ? label('Шарик', 'Bauble') : label(TOYS[toy.kind].ru, TOYS[toy.kind].en));

  /* ---------- the tree: 0 0 is the foot of its pot, the star stands at TOP ---------- */
  const TOP = -590, KNOBS = 0.84; // KNOBS: how big the toys are in the scale of the tree
  const FIRS = [ // needles, outline, light, shadow, is there snow on it
    ['#3dbd6b', '#1c7446', '#69d98f', '#2c9f59', false],
    ['#35b3b0', '#146a73', '#6fdcd4', '#239099', true],
    ['#6cc644', '#33791f', '#a2e27a', '#52a631', false],
  ];
  const TIERS = [[-338, -92, 250], [-468, -246, 197], [-592, -392, 138]]; // top, bottom, half a width
  const wide = (v) => Math.max(0, ...TIERS.map(([a, b, w]) => (v > a && v < b ? (w * (v - a)) / (b - a) : 0))); // half the width at this height
  const hem = (x, b, w) => b + 16 * (1 - (x / w) ** 2); // the lower edge of a tier hangs a little in the middle
  function tier([a, b, w], [c, edge, bright, shadow, snowy], i) {
    const n = 5 - Math.floor(i / 2), step = (2 * (w - 14)) / n;
    const frill = all(n, () => `q${-step / 2} 27 ${-step} 0 `);
    const d = `M0 ${a} C${w * 0.2} ${a + (b - a) * 0.42} ${w * 0.6} ${b - 78} ${w - 2} ${b - 20} Q${w + 9} ${b - 4} ${w - 14} ${b} ${frill}Q${-w - 9} ${b - 4} ${-w + 2} ${b - 20} C${-w * 0.6} ${b - 78} ${-w * 0.2} ${a + (b - a) * 0.42} 0 ${a}Z`;
    const cap = (s) => p(`M${s * (w + 1)} ${b - 17} C${s * w * 0.72} ${b - 62} ${s * w * 0.58} ${b - 74} ${s * w * 0.46} ${b - 92} C${s * w * 0.5} ${b - 60} ${s * w * 0.62} ${b - 54} ${s * w * 0.66} ${b - 36} C${s * w * 0.8} ${b - 34} ${s * w * 0.88} ${b - 10} ${s * (w + 1)} ${b - 17}Z`, '#f3fbff', '#a8cfe6', 4);
    return p(d, c, edge, 6)
      + l(`M${-w * 0.7} ${b - 24} q14 13 30 3 M${w * 0.44} ${b - 20} q14 13 30 3 M${-w * 0.2} ${b - 14} q14 12 28 2`, shadow, 6)
      + l(`M${-w * 0.42} ${b - 74} Q${-w * 0.3} ${b - 104} ${-w * 0.2} ${b - 128}`, bright, 8)
      + (snowy ? cap(-1) + cap(1) : '');
  }
  const LAMPS = TIERS.flatMap(([, b, w], i) => {
    const n = [9, 7, 5][i];
    return Array.from({ length: n }, (_, j) => { const x = (w - 16) * (-1 + (2 * j) / (n - 1)); return [x, hem(x, b, w) - 4]; });
  });
  const LIGHTS = [ // the colours of the lamps; a tap on the ready tree changes them
    ['#ff4f6d', '#ffd23e', '#3fb4ff', '#ff8f2e', '#c77dff'],
    ['#ffd84d', '#ffe98a', '#ffc22e'],
    ['#8fe6ff', '#ffffff', '#b3a4ff'],
    ['#ff7ac0', '#ffd23e', '#ff9fd2'],
  ];
  function lamps(on, mode) { // three groups that twinkle in turn
    const wire = TIERS.map(([, b, w]) => l(`M${-w + 16} ${b - 5} Q0 ${b + 30} ${w - 16} ${b - 5}`, '#17573a', 4)).join('');
    return wire + all(3, (g) => tag('lamp' + g, LAMPS.map(([x, y], i) => {
      if (i % 3 !== g) return '';
      const set = LIGHTS[mode], c = on ? set[i % set.length] : '#a9c3b4';
      const bulb = p('M-6 0 C-15 13 -9 25 0 25 C9 25 15 13 6 0Z', c, on ? '#ffffff' : '#4f7d66', on ? 3 : 4) + box(-6, -6, 12, 9, 2, '#46655a');
      return put(x, y, (on ? group(dot(0, 13, 31, c), 'class="lamp-glow"') : '') + bulb, 0.95);
    }).join('')));
  }

  /* ---------- the room ---------- */
  const flakes = Array.from({ length: 22 }, (_, i) => [Math.random(), 5 + (i % 4) * 1.8, -(i / 22) * 7]);
  function room(H, floor, win, night) {
    const [x, y, w, h] = win, sill = y + h, frame = night ? '#c3c8f0' : white, line = night ? '#7f86cc' : '#a8b7e8';
    const hut = (at, k, c) => put(x + w * at, sill - 34, p('M-26 0 V-30 H26 V0Z', c, '#3a3f7a', 4) + p('M-36 -27 L0 -58 L36 -27Z', white, '#a9bdf0', 4) + box(-9, -21, 18, 16, 3, '#ffe27a', '#3a3f7a', 3), k);
    return light('glow', '#ffd58f') + (night ? box(0, 0, W, floor, 0, '#585bb0') : '')
      + all(5, (r) => all(9, (c) => put(c * 90 + (r % 2 ? 45 : 0), 46 + r * (floor / 5), l('M0 -13 V13 M-11 -6.5 L11 6.5 M-11 6.5 L11 -6.5', night ? '#ffffff24' : '#ffffff8c', 5))))
      + box(x - 15, y - 15, w + 30, h + 30, 24, frame, line, 6)
      + `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">`
      + box(x, y, w, h, 0, '#3346a0') + box(x, y + h * 0.45, w, h, 0, '#4a62c2')
      + put(x + w - 74, y + 66, p('M20 27 C-28 31 -30 -20 -4 -34 C-44 -30 -52 24 -19 40 Q4 50 20 27Z', '#ffe9a3', '#f2bd55', 4))
      + [[0.09, 0.09, 13], [0.3, 0.05, 9], [0.62, 0.08, 10], [0.05, 0.36, 9], [0.95, 0.4, 11], [0.17, 0.22, 8], [0.8, 0.27, 8]].map(([a, b, r], i) => motion('shine', twinkle(x + w * a, y + h * b, r, '#fff6cf'), -i * 0.6)).join('')
      + p(`M${x} ${sill} V${sill - 62} Q${x + w * 0.24} ${sill - 104} ${x + w * 0.5} ${sill - 58} T${x + w} ${sill - 74} V${sill}Z`, '#cfdcff')
      + hut(0.1, 0.92, '#b06fd0') + hut(0.88, 1.05, '#e0785f')
      + p(`M${x} ${sill} V${sill - 26} Q${x + w * 0.25} ${sill - 52} ${x + w * 0.5} ${sill - 26} T${x + w} ${sill - 30} V${sill}Z`, '#f3f8ff')
      + flakes.map(([a, r, wait]) => put(x + a * w, y - 10, `<g class="scene-snow" style="--fall:${h + 24}px;animation-delay:${wait.toFixed(2)}s">${dot(0, 0, r, white)}</g>`)).join('')
      + '</svg>'
      + l(`M${x} ${y + h * 0.42} H${x + w}`, frame, 13)
      + box(x - 34, sill + 9, w + 68, 25, 10, frame, line, 6)
      + box(0, floor, W, H - floor, 0, night ? '#7d4a74' : '#d98f5a') + box(0, floor, W, 14, 0, night ? '#a3a6de' : '#f6f8ff')
      + all(Math.ceil((H - floor) / 58), (i) => l(`M0 ${floor + 58 + i * 58} H${W}`, night ? '#6c3d64' : '#c67d49', 4));
  }

  /* ---------- the tree of this moment; it stays dressed when the child leaves and comes back ---------- */
  const fir = { look: -1, toys: [], done: false, on: false, mode: 0 };
  function plant() {
    fir.look = (fir.look + 1) % FIRS.length;
    fir.done = fir.on = false;
    fir.mode = 0;
    const balls = [0, 1, 2].map(() => ({ kind: 'ball', look: outOfHat('bauble', BALLS.map((_, i) => i)) }));
    const others = [0, 1, 2, 3].map(() => ({ kind: outOfHat('tree toy', Object.keys(TOYS)) }));
    fir.toys = [...shuffled([...balls, ...others]), { kind: 'star' }]; // a toy on the tree has `at`: [u, v] in the scale of the tree
  }
  const hung = () => fir.toys.filter((t) => t.at).length;

  /* where a toy may hang: on the needles, not on the face and not on another toy */
  const onFace = (u, v) => ((u / 118) ** 2 + ((v + 176) / 74) ** 2) < 1;
  const fits = (u, v, self, gap) => v > -492 && v < -116 && Math.abs(u) < wide(v) - 14 && !onFace(u, v)
    && fir.toys.every((t) => t === self || !t.at || t.kind === 'star' || Math.hypot(t.at[0] - u, t.at[1] - v) >= gap);
  const BRANCHES = []; // a net of places all over the tree
  for (let v = -490; v <= -118; v += 13) for (let u = -238; u <= 238; u += 14) if (Math.abs(u) < wide(v) - 14 && !onFace(u, v)) BRANCHES.push([u, v]);
  function nearest(u, v, self) { // the place nearest to where the child let go
    for (const gap of [84, 66, 48, 0]) {
      if (fits(u, v, self, gap)) return [u, v];
      let best = null, far = Infinity;
      for (const [x, y] of BRANCHES) {
        const d = Math.hypot(x - u, y - v);
        if (d < far && fits(x, y, self, gap)) { best = [x, y]; far = d; }
      }
      if (best) return best;
    }
    return [0, -300];
  }
  const NICE = [[-52, -425], [57, -447], [-104, -298], [4, -322], [112, -300], [-186, -136], [186, -140], [-148, -214], [150, -216], [2, -484]];
  function vacant(self) { // a place for a toy that was only tapped
    const free = shuffled(NICE.filter(([u, v]) => fits(u, v, self, 84)));
    return free[0] || nearest(Math.random() * 300 - 150, -150 - Math.random() * 300, self);
  }

  const button = (x, y) => put(x, y, tag('next', dot(0, 6, 78, '#c79a1f') + dot(0, 0, 78, '#ffd43b') + l('M-20 -36 L20 0 L-20 36', '#6b4e00', 19)));

  function renderTree() {
    if (!fir.toys.length) plant();
    if (fir.done) fir.on = true; // left in the middle of the party
    warmVoices([...friendVoices(['girl_pretty']), `assets/pages/${state.lang}_newyear.wav`, `assets/reactions/${state.lang}_giggle.wav`]);
    startScene('tree', 'linear-gradient(#c3d4ff,#eaf0ff)', ({ part, draw, boing, burst, target, enjoy, talking, say }) => {
      let H = 480, tall = true, k = 1, foot = 0, lying = 1, cells = [], arrow = [360, 400];
      let dusk = false, grown = fir.done; // grown: the box of toys is gone and the tree has its place too
      let ready = fir.done, laughedAt = 0; // ready: the party is over, the lamps and the next tree are the child's
      let quiet = 0, patience = 0, playing = false; // quiet: until then the arrow only hops, for a child that still drums where it appeared
      const soon = (fn, ms) => later(part('fir').ownerSVGElement, fn, ms);
      const aloud = (id) => speak(TREE_LINES[id][state.lang], state.lang);
      const tell = (id) => say(id, TREE_LINES[id].ru, TREE_LINES[id].en, () => aloud(id));

      function layout(height) { // the toys lie under the tree, or on both sides of it when the screen is low
        H = height;
        const kTall = Math.min(1.32, (H - 330) / 662), kWide = Math.min(0.72, (H - 14) / 662);
        tall = kTall >= kWide;
        k = tall ? (grown ? Math.min(1.32, (H - 180) / 662) : kTall) : kWide;
        foot = tall ? (grown ? H - 164 : H - 316) : H / 2 + 325 * k + (H > 600 ? 40 : 0);
        lying = tall ? 1.1 : 0.9;
        const pitch = Math.min(150, (H - 8) / 4);
        cells = tall ? Array.from({ length: 8 }, (_, i) => [97 + (i % 4) * 175.4, H - 213 + Math.floor(i / 4) * 137])
          : Array.from({ length: 8 }, (_, i) => [i < 4 ? 84 : W - 84, H / 2 + 5 + ((i % 4) - 1.5) * pitch]);
        arrow = tall ? [W - 98, H - 96] : [W - 84, H / 2];
      }
      const spot = (toy, i) => { // where it is now: x, y, scale
        if (!toy.at) return [...cells[i], toy.kind === 'star' ? lying * 0.92 : lying];
        return toy.kind === 'star' ? [360, foot + TOP * k, k * 1.04] : [360 + toy.at[0] * k, foot + toy.at[1] * k, k * KNOBS];
      };
      const toUV = (x, y) => [(x - 360) / k, (y - foot) / k];
      const overTree = (x, y) => (fir.done ? true : tall ? y < H - 306 : Math.abs(x - 360) < 205); // beside the tree is good enough
      const loose = () => fir.toys.map((_, i) => i).filter((i) => !fir.toys[i].at);

      function swing(i, strong = 1) {
        const node = part('t' + i);
        if (node) animate(node.querySelector('.scene-move') || node, [0, 20, -16, 11, -6, 0].map((a) => `rotate(${a * strong}deg)`), 1000);
      }
      function ring(i) {
        const toy = fir.toys[i];
        if (TOYS[toy.kind] && TOYS[toy.kind].ring) TOYS[toy.kind].ring();
        else if (toy.kind === 'star') [5, 6, 7].forEach((n, j) => blip(SCALE[n], SCALE[n], 0.35, 0.07, 'triangle', j * 0.09));
        else { sfx.plink(i); blip(SCALE[i % 8] * 2, SCALE[i % 8] * 2, 0.25, 0.03); }
        swing(i);
      }
      function laugh() { // the tree is tickled
        boing('fir');
        fir.toys.forEach((t, i) => { if (t.at && t.kind !== 'star') swing(i, 0.6); });
        [0, 0.07, 0.14].forEach((w, i) => blip(1400 + i * 260, 1390 + i * 260, 0.16, 0.035, 'triangle', w));
        if (talking() || Date.now() - laughedAt < 3500) return;
        laughedAt = Date.now();
        moodVoice('giggle', () => { const t = part('fir'); t.classList.add('singing'); later(t, () => t.classList.remove('singing'), 850); }); // no recording: a giggle without words
        lipsFollow(part('fir'));
      }
      function fly(i, [x0, y0, s0], ms = 460) { // from there to where it belongs now
        const [x, y, s] = spot(fir.toys[i], i), dx = x0 - x, dy = y0 - y;
        animate(part('t' + i), [`translate(${dx}px,${dy}px) scale(${s0 / s})`, `translate(${dx * 0.45}px,${dy * 0.45 - Math.min(60, Math.hypot(dx, dy) * 0.18)}px) scale(${(s0 / s + 1) / 2 + 0.08})`, 'translate(0,3px) scale(1.05,.96)', 'translate(0,0) scale(1)'], ms);
      }

      function shine() { // all toys are on the tree
        fir.done = true;
        let was = 0;
        enjoy(['fir'], {
          songs: ['elka', 'jingle'],
          wait: 8000, // the phrase starts later than the party and is said slowly
          open() { fir.on = true; draw(); boing('fir'); },
          praise: () => pageWord('newyear', PAGE_LINES.newyear),
          beat(n) {
            const third = part('lamp' + (n % 3));
            if (third && !reduced()) Array.from(third.children).forEach((g) => g.animate([{ opacity: 0.25 }, { opacity: 1, offset: 0.3 }, { opacity: 1 }], 300));
            const toys = fir.toys.length - 1;
            [n % toys, (n + 3) % toys].forEach((i) => swing(i, 0.7));
          },
          noteAt: () => { // out of its mouth, to the left and to the right
            const m = part('fir').querySelector('.m-sing').getBoundingClientRect(), s = part('fir').ownerSVGElement.getBoundingClientRect();
            was = 1 - was;
            return [m.left + m.width / 2 - s.left + (was ? -1 : 1) * s.width * (0.12 + Math.random() * 0.12), m.top - s.top - 60];
          },
          after() { ready = true; quiet = Date.now() + 1500; patience = quiet + 3500; draw(); boing('next'); },
        });
        soon(() => { // the last toy lands first
          const was = [k, foot];
          dusk = grown = true;
          draw();
          const s = was[0] / k; // the whole tree goes from where it stood to its new place
          animate(part('fir'), [`translateY(${was[1] - 300 * was[0] - foot + 300 * k}px) scale(${s})`, 'scale(1.03)', 'scale(1)'], 700);
          tell('light');
        }, 620);
      }

      function hang(i, from, uv) {
        const toy = fir.toys[i], again = !!toy.at;
        playing = true;
        toy.at = toy.kind === 'star' ? [0, TOP] : uv ? nearest(...uv, toy) : vacant(toy);
        draw();
        fly(i, from);
        const n = hung(), [x, y] = spot(toy, i);
        if (again && toy.kind !== 'star') { sfx.plink(i); return; }
        if (toy.kind === 'star') sfx.tada(); else sfx.plink(n - 1);
        burst(x, y);
        if (fir.done) return;
        if (n === fir.toys.length) shine();
        else if ((n === 3 || n === 6) && !talking()) { // it looks at itself
          soon(() => { if (!talking() && !fir.done) { sayFriend('girl_pretty', GIRL_LINES.girl_pretty); lipsFollow(part('fir')); } }, 500);
        }
      }

      return {
        mouth: 'fir',
        aloud,
        draw(height) {
          layout(height);
          const needles = FIRS[fir.look], dark = dusk || fir.on, rest = loose();
          const floor = foot - 62 * k;
          const win = tall ? [84, 46, W - 168, Math.max(200, floor - 132)] : [196, 24, W - 392, Math.max(150, floor - 104)];
          if (ready) target('next', label('Новая ёлка', 'A new tree'), arrow[0] - 80, arrow[1] - 80, 160, 160);
          target('fir', fir.done ? label('Огоньки на ёлке', 'The lights of the tree') : label('Ёлочка', 'The tree'), 360 - 250 * k, foot - 640 * k, 500 * k, 640 * k);
          rest.forEach((i) => target(i, nameOf(fir.toys[i]), cells[i][0] - 76, cells[i][1] - 58, 152, 116));
          const toyAt = (toy, i) => {
            const [x, y, s] = spot(toy, i);
            return put(x, y, tag('t' + i, put(0, 0, toy.at && toy.kind !== 'star' ? motion('move', artOf(toy), -((i * 0.618) % 1) * 3.5) : artOf(toy), s)));
          };
          const tray = grown ? '' : tall
            ? box(10, H - 300, W - 20, 290, 34, '#c98a55', '#8f5a30', 6) + box(22, H - 292, W - 44, 274, 26, '#fff1da')
            : [0, 1].map((side) => box(side ? W - 160 : 8, 4, 152, H - 8, 26, '#c98a55', '#8f5a30', 6) + box(side ? W - 150 : 18, 14, 132, H - 28, 18, '#fff1da')).join('');
          const places = grown ? '' : cells.map(([x, y], i) => (fir.toys[i].at ? fade(0.55, dot(x, y, 26, '#f0d5ae')) : e(x, y + 54 * lying, 40, 8, '#e8caa0'))).join('');
          return room(H, floor, win, dark)
            + e(360, foot + 4, 218 * k + 40, 34, dark ? '#8a2f55' : '#ef7a86', dark ? '#6d2145' : '#c94f63', 6) + e(360, foot + 2, 168 * k + 30, 22, dark ? '#a13e64' : '#ffa3a8')
            + (fir.on ? fade(0.7, dot(360, foot - 300 * k, 420 * k, paint('glow'))) : '')
            + tray + places
            + tag('fir', `<g class="scene-fir">${
              put(360, foot, box(-16, -112, 32, 50, 4, '#9a6236', '#6b3f1c')
                + p('M-52 -78 H52 L43 -8 Q42 0 34 0 H-34 Q-42 0 -43 -8Z', '#f2555f', '#a82a42', 6) + box(-60, -90, 120, 25, 9, '#ff7f83', '#a82a42', 6) + star(0, -34, 33, '#ffd23e')
                + TIERS.map((t, i) => tier(t, needles, i)).join('') + lamps(fir.on, fir.mode) + face(0, -186, 2.05, fir.on ? 'happy' : 'smile', 23), k)
            }${fir.toys.map((toy, i) => (toy.at ? toyAt(toy, i) : '')).join('')}</g>`)
            + rest.map((i) => toyAt(fir.toys[i], i)).join('')
            + (ready ? button(...arrow) : '');
        },
        pick(q) {
          if (ready && Math.hypot(q.x - arrow[0], q.y - arrow[1]) < 100) return 'next';
          const near = (list, reach) => {
            let best = -1, far = reach;
            list.forEach((i) => { const [x, y] = spot(fir.toys[i], i), d = Math.hypot(x - q.x, y - q.y); if (d < far) { best = i; far = d; } });
            return best;
          };
          const lies = near(loose(), tall ? 104 : 88); // its own cell: a child that drums on an empty one must not send the neighbours up
          if (lies >= 0) return lies;
          const hangs = near(fir.toys.map((_, i) => i).filter((i) => fir.toys[i].at), Math.max(46, 58 * k));
          if (hangs >= 0) return hangs;
          return overTree(q.x, q.y) && Math.abs(q.x - 360) < wide(clamp((q.y - foot) / k, -580, -100)) * k + 50 ? 'fir' : 'room';
        },
        move(from, q) {
          const i = from.id;
          if (typeof i !== 'number') return;
          const node = part('t' + i);
          if (!from.shift) {
            node.getAnimations().forEach((a) => a.cancel());
            node.ownerSVGElement.append(node.parentNode); // over everything else
            from.shift = spot(fir.toys[i], i);
          }
          const lift = Math.min(38, Math.hypot(q.x - from.x, q.y - from.y) * 0.4); // a little above the finger, to be seen
          from.off = [q.x - from.x, q.y - from.y - lift];
          node.setAttribute('transform', `translate(${from.off[0]} ${from.off[1]})`);
        },
        tap(from, q) {
          const i = from.id, carried = from.shift && !from.tap;
          if (i === 'next' && Date.now() < quiet) {
            quiet = Math.min(patience, Math.max(quiet, Date.now() + 700));
            boing('next');
            return;
          }
          if (i === 'next') { // another tree
            freezeInput(650); // the star of the new one lies where the arrow was: not for the second half of a double tap
            playing = false;
            plant();
            dusk = ready = grown = false;
            sfx.open();
            draw();
            animate(part('fir'), ['translateY(60px) scale(.7)', 'translateY(-12px) scale(1.05)', 'scale(1)'], 620);
            tell('ask');
            return;
          }
          if (i === 'fir') {
            if (!fir.done) { laugh(); return; }
            fir.on = !fir.on;
            if (fir.on) fir.mode = (fir.mode + 1) % LIGHTS.length;
            dusk = false;
            blip(fir.on ? 520 : 760, fir.on ? 1040 : 380, 0.12, 0.09, 'triangle');
            draw();
            boing('fir');
            if (fir.on) { sfx.tada(); burst(360, foot - 330 * k); }
            return;
          }
          if (i === 'room') {
            burst(q.x, q.y);
            blip(1200, 1800, 0.12, 0.04);
            const rest = loose();
            if (rest.length) boing('t' + rest[0]);
            return;
          }
          const toy = fir.toys[i], here = spot(toy, i), at = from.shift ? [from.shift[0] + from.off[0], from.shift[1] + from.off[1], here[2]] : here;
          if (!carried) {
            if (from.shift) draw(); // it was moved a little
            if (toy.at) ring(i); else hang(i, at);
            return;
          }
          if (overTree(at[0], at[1])) { hang(i, at, toUV(at[0], at[1])); return; }
          delete toy.at; // back to where it lay
          draw();
          fly(i, at);
          sfx.close();
        },
        prompt: (first) => { const rest = loose(); return fir.done || (first && playing) ? null : rest.length === 1 && fir.toys[rest[0]].kind === 'star' ? 'star' : 'ask'; },
        hint: () => { const rest = loose(); return rest.length && !fir.done ? 't' + rest[0] : ready ? 'next' : 'fir'; },
      };
    });
  }
  return { renderTree };
})();
