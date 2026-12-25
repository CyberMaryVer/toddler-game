/* New Year. Three games share the winter illustrations, voices and stage.
   Coordinates are in the stage's 720-unit space, including pointer travel. */
'use strict';
const { renderWindow, renderSurprise, renderSnowman } = (() => {
  const {
    W,
    ink,
    white,
    gold,
    all,
    group,
    put,
    tag,
    motion,
    fade,
    p,
    l,
    e,
    dot,
    box,
    paint,
    light,
    clamp,
    label,
    reduced,
    sheen,
    twinkle,
    heart,
    animate,
    startScene,
  } = SCENE;
  const red = '#ff425c',
    berry = '#b62950',
    snow = '#fffefd',
    blue = '#668cd2',
    dusk = '#413674';
  const hues = ['#ff5361', '#ffd53a', '#62f4dd', '#ff9f32', '#fc85d4', '#73bfff'];
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const gradient = (name, a, b) =>
    '<linearGradient id="scene-' + name + '" x2="0%" y2="100%"><stop stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
  function paints() {
    return (
      '<defs>' +
      gradient('snow', snow, '#c8ebff') +
      gradient('cherry', '#ff715d', '#e62158') +
      gradient('ice', '#b3ebff', '#79bced') +
      light('glow', '#fff077') +
      '</defs>'
    );
  }
  // The same ids are offered in the parent's recording app. In the absence
  // of a recording the device can read the short invitation or reply.
  function winterScene(name, sky, lines, create) {
    startScene(name, sky, (stage) => {
      const aloud = (id) => speak(label(...lines[id]), state.lang);
      const tell = (id) => stage.say(id, ...lines[id], () => aloud(id));
      const game = create({ ...stage, tell });
      return { ...game, aloud, draw: (h) => paints() + game.draw(h) };
    });
  }
  function snowfall(height) {
    const flakes = all(53, (i) => {
      const x = (i * 137 + 61) % W,
        y = (height * ((i * 31) % 53)) / 53;
      const image = i % 11 === 0 ? flake(0, 0, 0.51, snow, i * 5) : dot(0, 0, 2 + (i % 4), snow);
      return put(x, y, motion('float', image, -i * 0.71));
    });
    return fade(0.76, flakes);
  }
  function flake(x, y, k = 1, c = snow, a = 0) {
    return put(
      x,
      y,
      all(6, (i) => put(0, 0, l('M0 0 V-28 M-7 -21 L0 -14 L7 -21', c, 4), 1, i * 60)),
      k,
      a
    );
  }
  function wire(n, length, fall) {
    return (
      l('M0 -8 Q' + length / 2 + ' ' + (fall * 2 - 8) + ' ' + length + ' -8', '#252751', 5) +
      all(n, (i) => {
        const t = (i + 0.5) / n,
          y = 4 * fall * t * (1 - t) - 8;
        return put(
          t * length,
          y,
          motion(
            'move',
            box(-8, -2, 16, 20, 5, '#354776') + dot(0, 28, 26, hues[i % 6] + '30') + e(0, 27, 12, 17, hues[i % 6], '#323467', 3) + e(-4, 21, 3.5, 5, snow)
          ),
          1,
          -26 + 52 * t
        );
      })
    );
  }
  function fir(x, y, k = 1, tone = '#3e8baa') {
    const layer = 'M0 -100 Q-25 -32 -67 3 Q-54 18 0 10 Q45 19 67 3 Q26 -35 0 -100Z';
    return put(
      x,
      y,
      box(-9, -22, 18, 39, 4, '#6a6898') +
        all(3, (i) =>
          put(
            0,
            -12 - i * 49,
            p(layer, tone) + p('M0 -107 Q-18 -63 -58 -24 C-67 -10 -36 -7 -17 -24 Q-1 -4 18 -24 Q69 -2 58 -25 Q24 -56 0 -107Z', '#f5fbff'),
            1 - i * 0.183
          )
        ),
      k
    );
  }
  function scarf(c = red, b = berry) {
    return (
      put(39, 4, box(0, 1, 41, 91, 14, c, b, 5) + l('M4 57 H37 M4 72 H37 M9 91 v8 M20 91 v9 M31 91 v8', gold, 6), 1, -21) +
      p('M-77 -16 Q-6 7 75 -18 Q99 -17 92 12 Q93 39 0 37 Q-95 40 -95 11 Q-100 -21 -77 -16Z', c, b, 5) +
      l('M-32 -3 L-37 31 M-14 1 L-17 34 M52 -10 L57 27', gold, 8) +
      sheen('M-75 -4 L-57 1', 6)
    );
  }
  function animal(type, happy = false) {
    const fox = type === 'fox',
      rabbit = type === 'rabbit',
      deer = type === 'deer';
    const c = fox ? '#ff9137' : rabbit ? '#fffdf8' : deer ? '#e89c58' : '#b67758',
      b = rabbit ? '#7c76b2' : fox ? '#ae452e' : '#784338';
    const ears = [-1, 1]
      .map((dir) => {
        if (rabbit) return put(46 * dir, -63, e(0, -32, 27, 68, c, b, 6) + e(0, -38, 13, 44, '#ffa4ae'), 1, dir * 14);
        if (fox) return put(59 * dir, -49, p('M-35 4 Q-8 -86 6 -84 Q32 -69 35 8Z', c, b, 6) + p('M-11 -20 L6 -61 L22 -7Z', '#ffbeb0'), 1, dir * 13);
        if (deer) return put(dir * 77, -53, e(10 * dir, -4, 42, 25, c, b, 6) + e(12 * dir, -4, 26, 12, '#fbad9b'), 1, -dir * 30);
        return put(68 * dir, -54, dot(0, 0, 37, c, b, 6) + dot(0, 0, 22, '#ffca9c'));
      })
      .join('');
    const horns = deer
      ? [-1, 1]
          .map((dir) => {
            const d =
              'M0 0 Q' +
              dir * 28 +
              ' -36 ' +
              dir * 19 +
              ' -80 M' +
              dir * 14 +
              ' -30 q' +
              dir * 38 +
              ' 2 ' +
              dir * 45 +
              ' -35 M' +
              dir * 21 +
              ' -55 l' +
              dir * 21 +
              ' -28';
            return put(dir * 37, -59, l(d, '#643a38', 25) + l(d, '#975540', 14), 1, dir * 7);
          })
          .join('')
      : '';
    const muzzle = fox ? p('M-94 6 Q-49 -8 0 36 Q54 -7 94 6 Q85 71 0 73 Q-78 71 -94 6Z', '#fff3d5') : rabbit ? '' : e(0, 34, 56, 38, '#fff1d4');
    const eyes = [-1, 1]
      .map((dir) => put(dir * 40, 0, happy ? l('M-12 0 Q0 -18 12 0', ink, 7) : e(0, 0, 13, 16, ink) + dot(-4, -5, 4.6, snow) + dot(4, 5, 2.3, snow)))
      .join('');
    return (
      horns +
      ears +
      p('M-95 13 C-95 -52 -63 -82 0 -81 C67 -82 95 -48 95 14 Q91 78 0 78 Q-91 78 -95 13Z', c, b, 6) +
      sheen('M-52 -52 Q-38 -65 -13 -66', 7) +
      muzzle +
      eyes +
      e(-65, 22, 14, 9, '#ff8d99') +
      e(65, 22, 14, 9, '#ff8d99') +
      (deer ? e(0, 23, 30, 24, paint('cherry'), berry, 5) + e(-9, 14, 9, 6, snow) : e(0, 19, 13, 9, rabbit ? '#eb6f8b' : ink) + dot(-4, 16, 3, white)) +
      put(0, deer ? 50 : 32, happy ? p('M-14 0 Q0 6 14 0 Q1 28 -14 0Z', '#e94d68', ink, 4) : l('M-13 1 Q0 15 13 1', ink, 5))
    );
  }
  function parcel(i, guest, opening = false) {
    const [main, shade, edge, ribbon, fold] = [
      ['#ff6971', '#f3435d', '#ad3151', '#ffdf4d', '#ee9632'],
      ['#38d5c3', '#11aeab', '#147a89', '#f95176', '#be2d60'],
      ['#a885ff', '#8b61ec', '#5b43b9', '#ffe259', '#f6a430'],
    ][i];
    const bottom =
      box(-92, -96, 184, 113, 15, main, edge, 6) +
      p('M-88 -69 H88 V-50 H-88Z M-88 -4 H88 Q87 13 74 13 H-71 Q-88 12 -88 -4', shade) +
      all(
        4,
        (j) =>
          dot(-66 + (j % 2) * 26, -33 + Math.floor(j / 2) * 23, 6, white + '75') + dot(66 - (j % 2) * 26, -33 + Math.floor(j / 2) * 23, 6, white + '75')
      ) +
      box(-19, -94, 38, 108, 2, ribbon, fold, 4) +
      sheen('M-83 -44 v25', 5);
    const top =
      box(-103, -121, 206, 46, 12, main, edge, 6) +
      box(-23, -120, 46, 43, 4, ribbon, fold, 4) +
      sheen('M-88 -108 H-42', 6) +
      p('M-5 -121 C-95 -106 -83 -206 -33 -161 Q-9 -143 -5 -121 M6 -121 C88 -106 90 -206 32 -160 Q8 -138 6 -121Z', ribbon, fold, 6) +
      l('M-37 -135 L-14 -128 M37 -135 L14 -128', fold, 7) +
      dot(0, -127, 17, ribbon, fold, 5);
    const pet = guest ? put(0, -160, tag('pet' + i, motion('breathe', animal(guest))), 0.94, i === 2 ? 8 : -6) : '';
    const paws = guest ? e(-54, -91, 21, 16, snow, blue, 4) + e(54, -91, 21, 16, snow, blue, 4) : '';
    return e(0, 13, 108, 18, '#71457640') + pet + bottom + paws + (!guest || opening ? tag('lid' + i, top) : '');
  }
  function popGift(part, i) {
    const lid = part('lid' + i);
    if (lid) {
      if (reduced() || !lid.animate) lid.remove();
      else {
        const fx = lid.animate(
          [
            { transform: 'none' },
            { transform: 'translateY(-102px) rotate(-12deg)', opacity: 1, offset: 0.48 },
            { transform: 'translate(25px,-158px) rotate(18deg)', opacity: 0 },
          ],
          { duration: 410, easing: 'ease-out', fill: 'forwards' }
        );
        fx.onfinish = () => lid.remove();
      }
    }
    animate(part('pet' + i), ['translateY(108px) scale(.18)', 'translateY(-12px) scale(1.06)', 'none'], 530);
    sfx.open();
  }
  function knit() {
    return (
      p('M-86 0 C-78 -98 75 -99 79 1Z', paint('cherry'), berry, 6) +
      l('M-61 -37 L-40 -23 L-20 -42 L1 -25 L21 -42 L42 -23 L62 -38', '#ffe98d', 8) +
      dot(-7, -76, 24, gold, '#e89c2d', 5) +
      dot(-13, -82, 8, '#fff29b') +
      box(-98, -17, 192, 39, 17, red, berry, 5) +
      all(10, (i) => l('M' + (i * 17 - 79) + ' -6 v16', '#ff8792', 6))
    );
  }
  function house(x, y, k, c, lit = true) {
    const glow = lit ? '#ffe777' : '#635699';
    return put(
      x,
      y,
      box(-57, -91, 114, 99, 6, c, dusk) +
        box(17, -138, 24, 44, 4, c, dusk) +
        p('M-70 -85 L-8 -143 Q0 -151 8 -143 L71 -85 Q68 -69 49 -79 L0 -117 L-51 -81 Q-69 -71 -70 -85Z', snow, dusk, 5) +
        p('M-51 -83 L0 -124 L51 -83Z', c) +
        dot(0, -93, 12, glow, dusk, 4) +
        box(-38, -63, 33, 40, 4, glow, dusk, 4) +
        l('M-21 -60 V-23 M-37 -44 H-6', dusk, 4) +
        box(10, -56, 31, 60, 6, '#654578', dusk, 4) +
        dot(19, -25, 4, gold) +
        e(0, 5, 78, 10, '#e8edff')
    );
  }

  // A stroke cuts one continuous, round-ended path out of the frost.
  // Keeping coordinates relative to the glass preserves it across rotation.
  function renderWindow() {
    winterScene(
      'window',
      'linear-gradient(#424ca6,#ffaec4)',
      {
        ask: ['Протри окошко пальчиком!', 'Wipe the window with your finger!'],
        deer: ['Привет, оленёнок!', 'Hello, little reindeer!'],
        rabbit: ['Привет, зайка!', 'Hello, bunny!'],
        fox: ['Привет, лисёнок!', 'Hello, little fox!'],
      },
      ({ part, draw, target, tell, enjoy, burst, boing }) => {
        const guests = ['deer', 'rabbit', 'fox'];
        let H,
          cy,
          k,
          index = 0,
          clear = false,
          strokes = [],
          travel = 0,
          taps = 0;
        const path = () => strokes.map(([move, x, y]) => (move ? 'M' : 'L') + x + ' ' + Math.round(y * H)).join(' ');
        const wipe = (q, move = false) => strokes.push([move, Math.round(q.x), q.y / H]);
        function reveal() {
          clear = true;
          draw();
          sfx.open();
          boing('visitor');
          burst(360, cy - 20, true);
          tell(guests[index]);
          enjoy(); // the guest is seen and the greeting heard, however the child goes on
          return 'done';
        }
        function frost() {
          const marks =
            '<path data-part="marks" d="' +
            path() +
            '" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="' +
            145 * k +
            '"/>';
          const mask =
            '<mask id="scene-wipe" maskUnits="userSpaceOnUse" x="0" y="0" width="720" height="' +
            H +
            '">' +
            box(0, 0, W, H, 0, '#fff') +
            e(360, cy + 15 * k, 65 * k, 60 * k, '#000') +
            dot(390, cy - 4 * k, 30 * k, '#000') +
            marks +
            '</mask>';
          const fog =
            box(0, 0, W, H, 0, paint('ice')) +
            fade(
              0.44,
              all(Math.round(H / 12), (i) => flake(32 + ((i * 133) % 665), 35 + ((i * 181) % (H - 120)), 0.4 + (i % 4) * 0.3, snow, i * 27))
            ) +
            fade(0.57, l('M42 250 L192 100 M118 254 L341 31 M530 ' + (H - 86) + ' l147 -147', white, 24)) +
            flake(133, cy - 94, 1.32) +
            flake(546, cy + 70, 1.38) +
            flake(201, cy + 82, 0.89);
          const mitten =
            p('M-42 31 Q-83 -9 -61 -27 Q-50 -33 -41 -19 L-38 -46 C-28 -105 57 -87 40 -16 L27 37Z', red, berry, 6) +
            flake(0, -24, 0.77) +
            box(-47, 27, 82, 29, 12, white, blue, 5);
          return (
            mask +
            tag('frost', group(fog, 'mask="' + paint('wipe') + '"')) +
            put(Math.min(561, 368 + 112 * k), cy + 66 * k, tag('mitt', strokes.length ? '' : motion('float', mitten)), 0.82 * k, 15)
          );
        }
        function edge() {
          const ice = p('M0 0 H77 L64 33 Q61 41 55 34 L49 26 L35 69 Q30 78 25 65 L13 27 L9 35 Q4 38 0 31Z', '#d6f6ff', '#c9ecfc', 3);
          return (
            all(9, (i) => put(29 + 74 * i, 16, ice)) +
            put(
              0,
              H - 480,
              p('M28 410 Q43 347 100 359 Q137 315 171 362 Q214 351 227 391 Q350 359 440 393 Q494 349 549 371 Q617 294 692 364 V432 H28Z', snow)
            ) +
            box(6, 4, 708, H - 9, 23, 'none', '#914039', 41) +
            box(18, 13, 684, H - 29, 21, 'none', '#f89344', 27) +
            box(31, 17, 659, H - 47, 15, 'none', '#ffce7e', 9) +
            box(0, H - 72, W, 80, 18, '#fe9956', '#8d433e', 7) +
            box(0, H - 78, W, 35, 15, '#ffd285', '#b75f40', 6) +
            put(0, H - 480, l('M23 414 H689 M83 459 H256 M525 466 H625', '#fff0b3', 7)) +
            put(0, 18, wire(12, 720, 35))
          );
        }
        return {
          draw(height) {
            H = height;
            k = Math.min(2.34, (H - 100) / 305);
            cy = Math.max((H - 20) / 2, H - 84 - 199 * k);
            target('pane', clear ? label('Кто ещё за окном?', 'Who else is outside?') : label('Протереть окошко', 'Wipe the window'), 0, 0, W, H);
            const type = guests[index],
              fur = type === 'rabbit' ? snow : type === 'fox' ? '#ff9137' : '#bc714a',
              paw = type === 'deer' ? '#8d5545' : snow;
            const woods =
              snowfall(H - 90) +
              dot(570, 125, 46, '#fff2ae') +
              dot(584, 110, 42, '#655cb7') +
              fir(98, H - 112, 1.38, '#6262a0') +
              house(553, H - 104, 1.23, '#ff7f6e') +
              fir(673, H - 98, 0.91, '#545d9d') +
              put(0, H - 480, p('M0 374 Q180 305 383 369 Q596 332 720 372 V480 H0Z', '#d5efff'));
            const guest = put(
              360,
              cy,
              tag('visitor', e(0, 154, 101, 116, fur, '#844237', 5) + e(0, 183, 65, 74, '#fff1d6') + put(0, 68, scarf(), 0.97, -5) + animal(type)),
              k,
              -4
            );
            const paws = put(
              360,
              H - 84,
              [-1, 1].map((d) => e(84 * d, 0, 31, 19, paw, '#623e52', 5) + l('M' + 84 * d + ' 9 v-16', '#623e52', 5)).join(''),
              k
            );
            return woods + guest + (clear ? '' : frost()) + edge() + (clear ? paws : '');
          },
          pick: () => 'pane',
          move(from, q) {
            if (clear) return;
            const prev = from.prev || from,
              d = distance(prev, q);
            if (d < 7) return;
            if (!from.prev) {
              wipe(from, true);
              sfx.lift();
              part('mitt').replaceChildren();
            }
            from.prev = q;
            travel += d;
            wipe(q);
            if (travel >= 565 * Math.min(1.55, k / 1.25)) return reveal();
            part('marks').setAttribute('d', path());
          },
          tap(from, q) {
            if (clear) {
              if (from.tap === false) return boing('visitor'); // still rubbing: only a tap brings the next one
              clear = false;
              index = (index + 1) % guests.length;
              strokes = [];
              taps = travel = 0;
              sfx.close();
              draw();
              tell('ask');
              return;
            }
            if (from.tap === false) return; // a stroke; a tap may wobble
            // Even three taps on the same spot bring the visitor into view.
            wipe(q, true);
            wipe({ ...q, x: q.x + 1 });
            taps++;
            if (taps === 3) return reveal();
            const spot = { x: 360 + (taps === 1 ? -55 : 55) * k, y: cy - 30 * k };
            wipe(spot, true);
            wipe({ ...spot, y: cy + 15 * k });
            draw();
            sfx.lift();
            burst(q.x, q.y);
          },
          prompt: () => (clear ? null : 'ask'),
          hint: () => (clear ? 'visitor' : strokes.length ? 'frost' : 'mitt'),
        };
      }
    );
  }

  function renderSurprise() {
    winterScene(
      'surprise',
      'linear-gradient(#ff9a9c,#ffe8b7)',
      {
        ask: ['Кто в коробочке?', 'Who is in the box?'],
        fox: ['Ку-ку! Лисёнок!', 'Peekaboo! A little fox!'],
        rabbit: ['Ку-ку! Зайка!', 'Peekaboo! A bunny!'],
        bear: ['Ку-ку! Мишка!', 'Peekaboo! A little bear!'],
        all: ['Все нашлись!', 'You found everyone!'],
      },
      ({ draw, target, part, burst, boing, enjoy, talking, tell }) => {
        const friends = ['fox', 'rabbit', 'bear'],
          open = [false, false, false];
        const names = [
          ['Красная коробка', 'Red box'],
          ['Бирюзовая коробка', 'Turquoise box'],
          ['Сиреневая коробка', 'Purple box'],
        ];
        const allOpen = () => open.every(Boolean);
        let spots,
          round = 0,
          opening = -1;
        const guest = (i) => friends[(round + i) % 3];
        function pick(q) {
          if (allOpen()) return 'again';
          const d = (i) => {
            const { x, y, k } = spots[i];
            return Math.hypot(q.x - x, q.y - y + (open[i] ? 145 : 99) * k);
          };
          return spots.reduce((best, v, i) => (d(i) < d(best) ? i : best), 0);
        }
        return {
          draw(H) {
            const tall = H >= 780,
              floor = H - Math.max(95, H * 0.105),
              scale = Math.min(1.5, (floor - 75) / 650);
            spots = tall
              ? [
                  { x: 186, y: floor, k: scale },
                  { x: 360, y: floor - 326 * scale, k: scale },
                  { x: 534, y: floor, k: scale },
                ]
              : [0, 1, 2].map((i) => ({ x: 128 + 232 * i, y: floor + (i === 1 ? -10 : 22), k: 1.04 }));
            const bg =
              light('spot', '#fff6ce') +
              dot(350, H * 0.47, 365, paint('spot')) +
              fade(
                0.75,
                all(24, (i) => twinkle((i * 137 + 61) % W, (42 + i * 83) % (H - 130), 8 + (i % 4) * 5))
              ) +
              box(0, floor - 30, W, H - floor + 30, 0, '#f58c90') +
              e(360, floor + 25, 409, 80, '#ffdb96', '#fff2c1', 8) +
              wire(12, W, 47);
            if (allOpen()) target('again', label('Спрятать зверят снова', 'Hide the animals again'), 0, 0, W, H);
            return (
              bg +
              spots
                .map(({ x, y, k }, i) => {
                  if (!allOpen()) {
                    const description = open[i] ? label('Поздороваться ещё раз', 'Say hello again') : label(...names[i]);
                    target(i, description, x - 110 * k, Math.max(0, y - 300 * k), 220 * k, 327 * k);
                  }
                  const extra = open[i]
                    ? put(75, -247, motion('float', heart(0, 0, 38, red, berry)))
                    : put(0, -213, motion('float', twinkle(0, 0, 23) + twinkle(33, -20, 12)));
                  return put(x, y, tag('box' + i, parcel(i, open[i] ? guest(i) : null, i === opening) + extra), k, i === 1 ? 0 : i ? 4 : -4);
                })
                .join('')
            );
          },
          pick,
          move() {},
          tap(from) {
            if (allOpen()) {
              if (from.tap === false) return boing('pet1'); // rubbing, not a tap
              open.fill(false);
              round = (round + 1) % 3;
              draw();
              sfx.close();
              tell('ask');
              return;
            }
            const i = from.id;
            if (open[i]) {
              // Found is found, as in peekaboo: children tap the same place many times.
              boing('box' + i);
              if (!talking()) tell(guest(i));
              return;
            }
            open[i] = true;
            opening = i;
            draw();
            opening = -1;
            popGift(part, i);
            const { x, y, k } = spots[i];
            burst(x, y - 192 * k);
            tell(guest(i));
            if (allOpen()) {
              enjoy(null, {
                least: 1650,
                after() {
                  open.forEach((_, j) => boing('pet' + j));
                  sfx.tada();
                  tell('all');
                  enjoy();
                },
              });
            }
          },
          prompt: () => (allOpen() ? null : 'ask'),
          hint: () => (allOpen() ? 'pet1' : 'lid' + open.indexOf(false)),
        };
      }
    );
  }

  // The snowman is measured from its feet. During a roll only the little
  // moving group and its trail change; the landscape stays still.
  const balls = [
    { r: 115, y: -91, travel: 440 },
    { r: 94, y: -222, travel: 365 },
    { r: 75, y: -338, travel: 295 },
  ];
  function mitten(dir) {
    return put(
      dir * 62,
      -207,
      l('M0 0 L' + 87 * dir + ' -39', '#733e46', 12) +
        put(
          85 * dir,
          -41,
          p('M-24 4 Q-63 -12 -45 -30 Q-38 -36 -24 -24 C-35 -95 46 -86 30 -26 Q25 -5 18 8Z', red, berry, 5) +
            flake(3, -31, 0.55) +
            box(-27, 0, 54, 22, 8, '#ffdf53', berry, 5),
          1,
          dir * 49
        )
    );
  }
  function snowFace() {
    return (
      e(-49, 16, 13, 9, '#ffa0ad') +
      e(49, 16, 13, 9, '#ffa0ad') +
      [-1, 1].map((d) => e(28 * d, -6, 10, 13, ink) + dot(28 * d - 3, -10, 4, snow)).join('') +
      l('M-19 30 Q0 49 19 30', ink, 6) +
      p('M-6 0 Q9 0 43 14 Q49 18 42 21 Q7 28 -4 26 Q-20 16 -6 0Z', '#ff9034', '#cf532d', 4) +
      l('M8 4 L6 9 M20 19 L20 24', '#cf532d', 3)
    );
  }
  function snowBody(n) {
    const arms = n === 3 ? mitten(-1) + tag('wave', mitten(1)) : '';
    const body = balls
      .map(({ r, y }, i) => {
        if (i >= n)
          return put(
            0,
            y,
            group(dot(0, 0, r - 6, '#f2fcff86', '#69a9d9', 5), 'stroke-dasharray="12 15"') + (i === n ? motion('shine', flake(0, 0, 1.33, '#83bceb')) : '')
          );
        const details =
          i === 0
            ? dot(0, -26, 12, dusk) + dot(-4, -30, 3, snow)
            : i === 1
              ? dot(0, -8, 12, dusk) + dot(-4, -12, 3, snow) + dot(0, 28, 12, dusk) + dot(-4, 24, 3, snow)
              : snowFace();
        return (
          (i === 2 ? put(0, -280, scarf(), 0.86, -5) : '') +
          put(0, y, tag('packed' + i, dot(0, 0, r, paint('snow'), blue, 5) + sheen('M' + -0.79 * r + ' ' + -0.25 * r + ' q12 -31 40 -40', 7) + details))
        );
      })
      .join('');
    return arms + body + (n === 3 ? put(0, -383, tag('hat', knit()), 0.84, -7) : '');
  }
  function snowField(H, foot) {
    const edge = foot - 82;
    return (
      snowfall(H) +
      dot(603, 69, 84, paint('glow')) +
      dot(603, 69, 44, '#fff3a4') +
      p('M0 ' + (edge - 59) + ' Q164 ' + (edge - 157) + ' 360 ' + (edge - 56) + ' T720 ' + (edge - 62) + ' V' + H + ' H0Z', '#96d6f1') +
      fir(27, edge, 1.24) +
      fir(115, edge, 0.67) +
      fir(583, edge, 0.88) +
      fir(704, edge, 1.45) +
      p('M0 ' + edge + ' q126 -51 341 3 Q550 ' + (edge + 38) + ' 720 ' + (edge - 30) + ' V' + H + ' H0Z', paint('snow')) +
      fade(
        0.8,
        all(16, (i) => e((i * 121 + 32) % W, edge + 35 + ((i * 53) % (H - edge - 35)), 11 + (i % 4) * 5, 3, snow))
      )
    );
  }
  const rollingSnow =
    dot(0, 0, 100, paint('snow'), blue, 6) +
    l('M-75 -21 Q-68 -53 -34 -68', snow, 12) +
    flake(16, -11, 1.44, '#9bd1ff') +
    dot(-48, 36, 10, '#abd6fa') +
    dot(-25, 56, 7, '#addbff') +
    dot(61, -35, 6, '#afdfff');
  function renderSnowman() {
    winterScene(
      'snowman',
      'linear-gradient(#52baff,#c0efff)',
      {
        ask: ['Покатай снежок пальчиком!', 'Roll the snowball with your finger!'],
        base: ['Вот какой большой! Скатаем ещё?', 'That’s a big one! Roll another?'],
        head: ['Теперь скатаем голову!', 'Now roll the head!'],
        ready: ['Снеговик готов!', 'The snowman is ready!'],
        gift: ['А вот и подарок!', 'Here’s a present!'],
      },
      ({ draw, part, target, burst, boing, pause, enjoy, talking, tell }) => {
        let H,
          k,
          cx,
          foot,
          gx,
          gy,
          gk,
          n = 0,
          round = 0,
          progress = 0,
          angle = 0,
          position = null,
          opened = false,
          opening = false;
        const current = () => balls[n];
        const radius = () => k * (43 + progress * (current().r - 43));
        const origin = () => ({ x: H > 790 ? 214 : 99, y: H > 790 ? foot + 128 : H * 0.47 });
        const point = () => (position ? { x: clamp(position.x, radius(), W - radius()), y: clamp(position.f * H, radius(), H - radius()) } : origin());
        const at = ({ x, y }, r) => 'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + r / 100 + ')';
        const next = () => {
          progress = 0;
          position = null;
          angle = 0;
        };
        function activeBall() {
          const { x, y } = point(),
            r = radius();
          const hint = progress
            ? ''
            : put(x, y, group(l('M-18 77 Q42 98 111 69', '#4987c2', 8), 'stroke-dasharray="6 17"') + l('M99 51 L130 61 L116 92', '#4987c2', 10), 0.93);
          return tag('rollHint', hint) + tag('tracks', '') + tag('rolling', group(rollingSnow, 'transform="' + at({ x, y }, r) + '"'));
        }
        function finish() {
          animate(part('hat'), ['translateY(-80px) rotate(15deg)', 'translateY(6px)', 'none'], 460);
          animate(part('wave'), ['none', 'rotate(-19deg)', 'rotate(9deg)', 'rotate(-17deg)', 'none'], 1080);
          tell('ready');
          boing('present');
          // The present opens on its own, once the phrase has been heard;
          // enjoy() stops by itself when the child leaves meanwhile.
          enjoy(null, {
            least: 1450,
            after() {
              opened = opening = true;
              draw();
              opening = false;
              popGift(part, round);
              burst(gx, gy - 175 * gk, true);
              tell('gift');
              enjoy();
            },
          });
        }
        function place(from) {
          const { x, y } = point(),
            i = n,
            { r, y: dy } = current();
          const destY = foot + dy * k,
            dx = cx - x;
          // The flight is independent of the finger. A continuous swipe can
          // pick up the next ball without counting the flight as fresh travel.
          animate(
            part('rolling'),
            ['none', 'translate(' + dx * 0.54 + 'px,' + (Math.min(destY - y, 0) - 52) + 'px)', 'translate(' + dx + 'px,' + (destY - y) + 'px)'],
            390,
            { fill: 'forwards' }
          );
          sfx.lift();
          pause(reduced() ? 50 : 390, () => {
            n++;
            next();
            draw();
            sfx.splat();
            boing('packed' + i);
            burst(cx, foot + dy * k - r * k * 0.45);
            if (n === 3) finish();
            else if (!talking()) tell(n === 1 ? 'base' : 'head'); // a quick child: no phrase breaks off another
          });
          from.restart = true;
        }
        function roll(from, q, step, spin) {
          const prev = point(),
            old = progress;
          progress = Math.min(1, progress + step / current().travel);
          const r = radius(),
            x = clamp(q.x, r, W - r),
            y = clamp(q.y, r, H - r);
          position = { x, f: y / H };
          angle += ((spin / r) * 180) / Math.PI;
          if (!old) part('rollHint').replaceChildren();
          const ball = part('rolling').firstElementChild;
          ball.setAttribute('transform', at({ x, y }, r));
          // A few flecks show how far the ball has rolled, without redrawing the SVG.
          if (Math.floor(old * 21) !== Math.floor(progress * 21)) {
            part('tracks').insertAdjacentHTML('beforeend', dot(prev.x, prev.y, 9, snow, '#a5d5f3', 2) + dot(prev.x + 13, prev.y + 10, 5, snow));
          }
          if (progress === 1) place(from);
          else if (Math.floor(old * 3) !== Math.floor(progress * 3)) sfx.lift();
        }
        return {
          draw(height) {
            H = height;
            const tall = H > 790;
            foot = tall ? H * 0.52 + 142 : Math.min(H - 42, H * 0.51 + 210);
            k = Math.min(tall ? 1.46 : 1.065, (foot - 21) / 471);
            cx = tall ? 360 : 290;
            gx = tall ? 548 : 598;
            gy = tall ? H - 74 : H - 56;
            gk = tall ? Math.min(1.39, (H - foot) / 314) : 0.94;
            const gift = put(gx, gy, tag('present', parcel(round, opened ? ['fox', 'rabbit', 'bear'][round] : null, opening)), gk, 3);
            const bunny = put(86, H - 86, tag('bunny', animal('rabbit', n === 3)), 0.64, -9) + put(0, H, p('M-5 -26 Q93 -81 201 -9 L214 12 H-6Z', snow));
            target('snow', opened ? label('Слепить ещё одного', 'Make another snowman') : label('Покатать снежок', 'Roll the snowball'), 0, 0, W, H);
            return (
              snowField(H, foot) +
              e(cx, foot, 151 * k, 23 * k, '#5e93c64f') +
              put(cx, foot, tag('snowman', snowBody(n)), k) +
              bunny +
              gift +
              (n < 3 ? activeBall() : '')
            );
          },
          pick: () => 'snow',
          move(from, q) {
            if (n === 3) return;
            const prev = from.prev || from;
            from.prev = q;
            if (from.restart) {
              from.restart = false;
              return;
            }
            const d = distance(prev, q);
            if (d < 0.5) return;
            const dx = q.x - prev.x;
            roll(from, q, d, Math.sign(Math.abs(dx) > 1 ? dx : q.y - prev.y) * d);
            if (progress === 1 && n === 2) return 'done';
          },
          tap(from, q) {
            if (opened) {
              if (from.tap === false) return boing('present'); // still rubbing: the snowman stays until a tap
              n = 0;
              round = (round + 1) % 3;
              opened = false;
              next();
              draw();
              sfx.close();
              tell('ask');
              return;
            }
            if (from.tap === false || n === 3) return;
            // A tap, wobbling or not (including a keyboard activation) rolls a short distance.
            const step = current().travel / 3,
              here = point();
            const dir = here.x < W / 2 ? 1 : -1;
            roll(from, { x: here.x + dir * step, y: here.y }, step, dir * step);
            if (progress < 1) animate(part('rolling'), ['translateX(' + -dir * step + 'px)', 'none'], 235);
          },
          prompt: () => (n === 3 ? null : 'ask'),
          hint: () => (n === 3 ? 'present' : 'rolling'),
        };
      }
    );
  }
  return { renderWindow, renderSurprise, renderSnowman };
})();
