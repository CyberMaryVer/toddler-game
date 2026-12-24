/* Colouring pages to choose from: the same shape as PICS in critters.js, but the canvas is 200x210.
   regions = closed paths in painting order, lines = black lines on top, still = scenery that does not hop (never a part that has lines on it).
   Loaded after icons.js and critters.js: uses INK, PEN, eyeS, paperEye, smileS, paperSmile and ring. */
const PAGES = (() => {
  const rnd = (n) => +n.toFixed(1);
  const box = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
  const oval = (x, y, a, b) => `M${x - a} ${y} A${a} ${b} 0 1 1 ${x + a} ${y} A${a} ${b} 0 1 1 ${x - a} ${y} Z`;
  const spikes = (x, y, big, small, n) => [...Array(n * 2)].map((_, i) => {
    const r = i % 2 ? small : big, a = (i / n - 0.5) * Math.PI;
    return [rnd(x + r * Math.cos(a)), rnd(y + r * Math.sin(a))];
  });
  const poly = (list) => 'M' + list.map((p) => p.join(' ')).join(' L') + ' Z';
  const star = (x, y, big, small, n = 5) => poly(spikes(x, y, big, small, n));
  const heart = (x, y, k) => `M${x} ${rnd(y + 17 * k)} C${rnd(x - 30 * k)} ${rnd(y - 2 * k)} ${rnd(x - 20 * k)} ${rnd(y - 25 * k)} ${x} ${rnd(y - 11 * k)} C${rnd(x + 20 * k)} ${rnd(y - 25 * k)} ${rnd(x + 30 * k)} ${rnd(y - 2 * k)} ${x} ${rnd(y + 17 * k)} Z`;
  const eyes = (x, y, dx, r) => eyeS(x - dx, y, r) + eyeS(x + dx, y, r);
  const rosy = (x, y, dx, r) => PEN.cheeks(x, y, dx, r, PEN.GREEN); // the opaque pink stays pink on every paint
  const nose = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9 -4 Q0 -9 9 -4 Q7 5 0 6 Q-7 5 -9 -4 Z" fill="${INK}" stroke="#fff" stroke-width="4" paint-order="stroke"/>`;

  /* front paw of the cat: x is the middle, y the top */
  const paw = (x, y, w) => `M${x - w / 2} ${y + 12} Q${x - w / 2} ${y} ${x} ${y} Q${x + w / 2} ${y} ${x + w / 2} ${y + 12} V197 Q${x + w / 2} 205 ${x + w / 2 - 8} 205 H${x - w / 2 + 8} Q${x - w / 2} 205 ${x - w / 2} 197 Z`;

  /* gift box with a bow: x is the middle, y the lid */
  const gift = (x, y) => box(x - 18, y, 36, 207 - y, 3) + ` M${x} ${y} C${x - 4} ${y - 15} ${x - 21} ${y - 14} ${x - 15} ${y - 5} C${x - 11} ${y - 1} ${x - 5} ${y} ${x} ${y} Z M${x} ${y} C${x + 4} ${y - 15} ${x + 21} ${y - 14} ${x + 15} ${y - 5} C${x + 11} ${y - 1} ${x + 5} ${y} ${x} ${y} Z`;

  const sole = (x, y) => ring(x - 9, y - 8, 1.2) + ring(x, y - 11, 1.2) + ring(x + 9, y - 8, 1.2) + `M${x - 8} ${y + 7} C${x - 6} ${y - 5} ${x + 6} ${y - 5} ${x + 8} ${y + 7} Q${x} ${y + 12} ${x - 8} ${y + 7} Z `;

  /* bone: x y is the middle, a half of the straight part */
  const bone = (x, y, a) => { const e = 'A8.2 8.2 0 1 1 '; return `M${x - a} ${y - 6.5} H${x + a} ${e}${x + a + 12} ${y} ${e}${x + a} ${y + 6.5} H${x - a} ${e}${x - a - 12} ${y} ${e}${x - a} ${y - 6.5} Z`; };

  /* fir tier: top y, bottom y, half width */
  const tier = (a, b, w) => {
    const half = (s) => [100 + s * 6, 100 + s * w * 0.5, 100 + s * (w - 6), 100 + s * (w + 3), 100 + s * (w - 4), 100 + s * (w - 12)].map(rnd);
    const r = half(1), l = half(-1), m = rnd(a + (b - a) * 0.6), k = rnd(b + 2 - 88 / (w - 12));
    return `M${l[0]} ${a} Q100 ${a - 6} ${r[0]} ${a} Q${r[1]} ${m} ${r[2]} ${b - 12} C${r[3]} ${b - 7} ${r[4]} ${k} ${r[5]} ${b + 2} Q100 ${b + 13} ${l[5]} ${b + 2} C${l[4]} ${k} ${l[3]} ${b - 7} ${l[2]} ${b - 12} Q${l[1]} ${m} ${l[0]} ${a} Z`;
  };

  /* toy cube: front, and one piece for the top and the right side */
  const S = 59, DX = 26, DY = 24;
  const front = (x, y) => `M${x} ${y} H${x + S} V${y + S} H${x} Z`;
  const side = (x, y) => `M${x} ${y} L${x + DX} ${y - DY} H${x + S + DX} V${y + S - DY} L${x + S} ${y + S} V${y} Z`;
  const edge = (x, y) => `M${x + S} ${y} l${DX} ${-DY} `;

  return {
    plane: { still: ['sun', 'cloud'],
      regions: {
        sun: ring(28, 27, 20),
        cloud: 'M130 46 C114 46 112 27 128 25 C130 8 153 5 160 18 C171 9 187 17 184 30 C196 34 193 46 182 46 Z',
        wingFar: 'M100 88 L74 58 Q67 50 77 50 H90 Q98 50 105 56 L142 88 Z',
        tail: 'M20 108 L10 66 Q8 56 18 56 H32 Q40 56 45 63 L76 104 Z',
        body: 'M22 98 C58 104 84 78 128 78 C172 78 194 100 194 128 C194 154 168 170 128 170 C84 170 36 146 16 114 C10 104 14 97 22 98 Z',
        window1: ring(69, 114, 12), window2: ring(98, 106, 12),
        cockpit: 'M125 90 C150 85 176 95 182 120 Q149 129 118 121 Q111 104 125 90 Z',
        engine: 'M100 163 H133 Q146 163 146 176 Q146 189 133 189 H102 Q90 189 90 177 Q90 163 100 163 Z',
        wing: 'M78 136 H116 Q126 136 120 144 L84 197 Q80 203 72 203 H56 Q46 203 50 193 L70 142 Q72 136 78 136 Z',
        tailplane: 'M20 117 H46 Q54 117 49 124 L34 143 Q30 148 24 148 H13 Q5 148 8 140 L13 123 Q15 117 20 117 Z',
      }, face: () => rosy(157, 140, 23, 6) + eyes(144.5, 108.5, 12.5, 10.5) + smileS(157, 139, 12) },

    house: { still: ['ground', 'sun', 'bush1', 'bush2'], door: 'door',
      regions: {
        sun: ring(28, 28, 20),
        ground: 'M-400 172 H-120 Q100 156 320 172 H600 V380 H-400 Z',
        smoke: 'M156 29 C141 29 141 12 154 13 C156 2 174 2 176 12 C192 9 196 29 182 29 Z',
        chimney: 'M145 35 H175 V84 H145 Z',
        wall: 'M34 90 H166 V182 H34 Z',
        roof: 'M92 14 Q100 7 108 14 L186 82 C195 90 194 96 184 96 H16 C6 96 5 90 14 82 Z',
        heart: heart(100, 64, 1),
        window1: box(43, 102, 38, 38, 4), window2: box(119, 102, 38, 38, 4),
        door: 'M80 182 V164 Q80 146 100 146 Q120 146 120 164 V182 Z',
        bush1: 'M15 196 C0 196 0 174 14 174 C15 156 41 156 42 174 C56 174 56 196 41 196 Z',
        bush2: 'M185 196 C200 196 200 174 186 174 C185 156 159 156 158 174 C144 174 144 196 159 196 Z',
      }, face: () => rosy(100, 151, 34, 6) + eyes(100, 121, 38, 12) + smileS(100, 129, 10) },

    santa: { still: [], arm: ['sleeve2', 'mitten2'],
      regions: {
        staff: (() => { const p = spikes(20, 62, 18, 12, 6); p.splice(5, 3, [26, 74], [26, 204], [14, 204], [14, 74]); return poly(p); })(),
        sleeve2: 'M112 110 C138 116 153 104 160 86 L188 95 C183 124 158 147 126 150 Z',
        mitten2: 'M157 87 C148 80 147 64 155 62 C160 61 163 66 165 69 C162 50 172 41 182 44 C197 48 198 74 190 97 Z',
        coat: 'M62 108 C48 122 43 154 38 186 Q92 200 154 186 C148 154 138 122 122 108 Z',
        hem: 'M79 124 H105 V180 Q128 179 146 175 Q154 174 156 181 L159 193 Q160 200 153 202 Q92 212 38 202 Q31 200 32 193 L34 181 Q36 174 43 175 Q60 179 79 180 Z',
        sleeve1: 'M62 104 C46 104 34 112 24 124 L28 153 C46 154 62 148 72 138 Z',
        mitten1: 'M6 150 C0 132 10 123 21 124 C35 125 38 138 34 148 C30 159 11 160 6 150 Z',
        sack: 'M158 142 H184 Q190 142 187 148 L182 156 C195 167 199 188 195 201 Q193 207 185 207 H155 Q147 207 145 201 C141 188 145 167 160 156 L155 148 Q152 142 158 142 Z',
        face: 'M50 54 H134 V104 H50 Z',
        beard: 'M46 54 C37 72 36 98 44 110 C42 124 54 132 65 128 C69 141 84 143 92 136 C100 143 115 141 119 128 C130 132 142 124 140 110 C148 98 147 72 138 54 H132 C135 86 130 103 108 100 Q92 93 76 100 C54 103 49 86 52 54 Z',
        hat: 'M50 50 C50 24 70 13 92 13 C114 13 134 24 134 50 Z',
        trim: box(43, 41, 98, 23, 11) + ' ' + ring(92, 14, 11),
      }, lines: 'M31.5 131 H17 Q11 131 11 136.5 Q11 142 17 142 H34 M160 156 H182 M92 102 Q80 117 64 109 M92 102 Q104 117 120 109 ' + ring(92, 153, 1.5) + ring(92, 169, 1.5),
      face: () => rosy(92, 91, 29, 5) + eyes(92, 78, 14.5, 10) + `<circle cx="92" cy="96" r="6.5" fill="#ff8a80" stroke="${INK}" stroke-width="3"/>` + smileS(92, 117, 9) },

    tree: { still: ['ground'], lamps: ['star', 'ball1', 'ball2', 'ball3', 'ball4', 'ball5'],
      regions: {
        ground: 'M-400 160 H-120 Q100 152 320 160 H600 V380 H-400 Z',
        pot: 'M85 160 H115 V199 Q115 206 108 206 H92 Q85 206 85 199 Z',
        tier1: tier(92, 158, 90), tier2: tier(56, 114, 68), tier3: tier(30, 76, 47),
        star: star(100, 27, 23, 12.5),
        ball1: ring(100, 64, 12), ball2: ring(73, 102, 12), ball3: ring(127, 102, 12), ball4: ring(54, 146, 12), ball5: ring(146, 146, 12),
        gift1: gift(23, 178), gift2: gift(177, 178),
      }, lines: 'M23 178 V207 M177 178 V207', face: () => rosy(100, 153, 26, 5) + eyes(100, 137, 15, 10.5) + smileS(100, 151.5, 8.5) },

    cat: { still: ['ground'],
      regions: {
        ground: 'M-400 184 H-120 Q100 172 320 184 H600 V380 H-400 Z',
        wings: 'M169 38 C160 12 141 13 145 29 C136 43 156 58 169 44 C182 58 202 43 193 29 C197 13 178 12 169 38 Z',
        tail: 'M140 205 C184 207 204 170 190 138 C180 116 196 108 190 94 C184 80 162 86 162 106 C162 124 172 138 166 156 C162 170 150 174 140 172 Z',
        body: 'M54 96 C45 128 44 160 47 200 H138 C156 194 162 162 152 142 C142.5 123 120 120 112 96 Z',
        haunch: 'M114 205 C90 178 106 146 134 146 C166 146 182 205 152 205 Z',
        chest: 'M65 104 H105 C108 130 100 152 85 160 C70 152 62 130 65 104 Z',
        paw1: paw(59, 176, 28), paw2: paw(87, 176, 28),
        paw3: 'M112 205 C95 205 99 179 120 179 C145 179 150 205 136 205 Z',
        ear1: 'M40 62 L29 15 Q26.3 3.5 37 10 L80 36 Z', ear2: 'M128 62 L139 15 Q141.7 3.5 131 10 L88 36 Z',
        head: 'M30 72 C30 44 54 30 84 30 C114 30 138 44 138 72 C138 100 114 114 84 114 C54 114 30 100 30 72 Z',
      }, lines: 'M44 84 L12 77 M44 93 L14 98 M124 84 L156 77 M124 93 L154 98 M169 30 V50 M168 28 Q167 15 160 11 M170 28 Q171 15 178 11 M54.5 205 v-8 M63.5 205 v-8 M82.5 205 v-8 M91.5 205 v-8 M117 205 v-8 M127 205 v-8', face: () => rosy(84, 98, 30, 7) + paperEye(58, 70, 13) + paperEye(110, 70, 13) + nose(84, 86) + paperSmile(84, 94, 9) },

    dog: { still: ['ground', 'sun', 'bone'],
      regions: {
        ground: 'M-400 150 H-120 Q100 139 320 150 H600 V380 H-400 Z',
        sun: ring(171, 25, 19),
        tail: 'M156 100 C170 94 172 82 168 70 C163 54 184 48 191 64 C199 86 190 114 168 122 Z',
        legs: 'M53 132 H84 V162 Q84 171 75 171 H62 Q53 171 53 162 Z M124 138 H156 V162 Q156 171 147 171 H133 Q124 171 124 162 Z',
        body: 'M52 94 C45 113 47 133 62 141 C69 144 77 144 79 147 V166 Q79 175 88 175 H98 Q107 175 107 166 V145 C119 150 138 150 151 145 V166 Q151 175 160 175 H172 Q181 175 181 166 V120 C181 100 168 88 148 88 H122 V80 H100 Z',
        spot: 'M122 88 H148 C158 88 166.3 91 172 96.5 C173 114 160 125 144 122 C127 119 117 104 122 88 Z',
        collar: 'M39 84 H109 C114 116 96 131 74 131 C52 131 34 116 39 84 Z',
        tag: ring(74, 126, 12.5),
        head: 'M27 60 C27 29 47 12 74 12 C101 12 121 29 121 60 C121 90 101 101 74 101 C47 101 27 90 27 60 Z',
        muzzle: oval(74, 79, 24, 17),
        ear1: 'M50 18 C32 6 10 20 6 44 C3 64 6 88 18 92 C30 95 35 78 36 62 C37 46 41 31 50 18 Z', ear2: 'M98 18 C116 6 138 20 142 44 C145 64 142 88 130 92 C118 95 113 78 112 62 C111 46 107 31 98 18 Z',
        bone: bone(100, 192, 25),
      }, lines: 'M88.5 175 v-7 M97.5 175 v-7 M161.5 175 v-7 M170.5 175 v-7', face: () => rosy(74, 78, 31, 5) + paperEye(54.5, 48, 12) + paperEye(93.5, 48, 12) + nose(74, 71) + paperSmile(74, 81, 9) },

    bear: { still: ['ground'],
      regions: {
        ground: 'M-400 176 H-120 Q100 164 320 176 H600 V380 H-400 Z',
        ear1: ring(50, 28, 21), ear2: ring(150, 28, 21),
        arm1: 'M66 122 C50 116 36 104 30 90 C20 74 -2 86 6 106 C16 132 36 150 62 154 Z', arm2: 'M134 116 C156 118 174 131 183 149 C193 169 180 187 163 178 L146 166 Z',
        body: oval(100, 152, 51, 46),
        tummy: oval(100, 161, 23, 23),
        foot1: ring(56, 186, 20.5), foot2: ring(144, 186, 20.5),
        head: 'M40 64 C40 32 64 14 100 14 C136 14 160 32 160 64 C160 96 136 114 100 114 C64 114 40 96 40 64 Z',
        muzzle: oval(100, 86, 28, 20),
        bow: 'M91 114 L70 103 Q64 101 64 107 V135 Q64 141 70 139 L91 128 Q100 135 109 128 L130 139 Q136 141 136 135 V107 Q136 101 130 103 L109 114 Q100 107 91 114 Z',
      }, lines: 'M41 32 Q41 19 54 19 M159 32 Q159 19 146 19 M91 114 Q87 121 91 128 M109 114 Q113 121 109 128 ' + sole(56, 186) + sole(144, 186), face: () => rosy(100, 82, 43, 7) + paperEye(73, 57, 13) + paperEye(127, 57, 13) + nose(100, 78, 1.2) + paperSmile(100, 90, 10) },

    blocks: { still: ['ground'], cubes: [['a', 'aSide', 'aHeart'], ['b', 'bSide', 'bRing'], ['c', 'cSide'], ['d', 'dSide', 'dStar']],
      cubeLines: ['', edge(99, 147), edge(61, 88), edge(46, 29)], faceCube: 2, // the same lines cube by cube; the face is on cube c
      regions: {
        ground: 'M-400 180 H-120 Q100 170 320 180 H600 V380 H-400 Z',
        aSide: side(14, 147), a: front(14, 147), aHeart: heart(43.5, 179, 0.95),
        bSide: side(99, 147), b: front(99, 147), bRing: ring(128.5, 176.5, 14.5),
        cSide: side(61, 88), c: front(61, 88),
        dSide: side(46, 29), d: front(46, 29), dStar: star(75.5, 60.5, 23, 12),
      }, lines: edge(99, 147) + edge(61, 88) + edge(46, 29), face: () => rosy(90.5, 126, 21, 5) + eyes(90.5, 109, 13, 11) + smileS(90.5, 127, 11) },
  };
})();

/* ---------- the game: choose a picture out of eight, paint it, and it comes alive ---------- */

Object.values(PAGES).forEach((p) => { p.high = 210; }); // the canvas, see pictureSVG

/* what the child hears when it chooses; the animals answer with their own voice */
const PAGE_NAMES = {
  plane: { topic: 'transport', key: 'plane' }, bear: { topic: 'toys', key: 'teddy' }, blocks: { topic: 'toys', key: 'blocks' },
  cat: { topic: 'animals', key: 'cat' }, dog: { topic: 'animals', key: 'dog' },
  house: { ru: 'Домик', en: 'House' }, santa: { ru: 'Дед Мороз', en: 'Santa Claus' }, tree: { ru: 'Ёлочка', en: 'Christmas tree' },
};
const PAGE_LINES = { newyear: { ru: 'С Новым годом!', en: 'Happy New Year!' } };
const PAGE_WORDS = [...Object.keys(PAGE_NAMES).filter((id) => PAGE_NAMES[id].ru), ...Object.keys(PAGE_LINES)]; // recordings of this game's own
const pageWord = (id, texts) => playVoice(`assets/pages/${state.lang}_${id}.wav`, texts[state.lang], state.lang);
const sayPage = (id) => {
  const n = PAGE_NAMES[id];
  if (n.topic) speakItem(n.topic, findItem(n.topic, n.key)); else pageWord(id, n);
};

let partyOver = true, partyNo = 0, partyEnd = null; // partyEnd stops what can still be heard of it
const album = {
  pics: PAGES, pic: null, color: '#e53935', fills: {}, wiped: {}, happy: {}, party: pageParty,
  again: (key, page) => pageParty(key, page), // a touch: once more
  busy: () => !partyOver,
  hush: (page) => { // the end, at once: the child leaves, or (page) wipes the picture
    partyNo++;
    partyOver = true;
    if (partyEnd) partyEnd();
    partyEnd = null;
    if (page) { stopAllSound(); page.classList.remove('singing'); }
  },
};

const GUESTS = ['mouse', 'rabbit', 'cat', 'frog']; // who may live in the house

/* "В лесу родилась ёлочка" (L. Bekman, 1903): [beat, semitones above the G] */
const TREE_TUNE = [[0, 0], [1, 9], [2, 9], [3, 7], [4, 9], [5, 5], [6, 0], [7, 0], [9, 0], [10, 9], [11, 9], [12, 10], [13, 7], [14, 12]];

function pageParty(key, page) {
  if (!partyOver) return true; // one at a time
  const mine = ++partyNo;
  const then = (fn, ms) => later(page, () => { if (mine === partyNo) fn(); }, ms);
  const dry = () => splashes.forEach((done) => done()); // paint that is still spreading must not stay behind when the picture moves
  dry();
  page.classList.remove('singing');
  const pic = PAGES[key], svg = page.querySelector('.cpic'), still = [...(pic.still || []), 'sky', 'ground'];
  const region = (name) => svg.querySelector(`.region[data-r="${name}"]`);
  const over = svg.lastElementChild; // the lines and the face
  const hero = [...[...svg.querySelectorAll('.region')].filter((g) => !still.includes(g.dataset.r)), over];
  const move = (nodes, frames, ms, delay = 0) => { dry(); nodes.forEach((n) => n.animate(frames, { duration: ms, delay, easing: 'ease-in-out' })); };
  const at = (y) => { const r = page.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height * y]; };
  const sings = (ms) => { page.classList.add('singing'); then(() => page.classList.remove('singing'), ms); };
  const hops = (n, high = 22) => move(hero, Array.from({ length: 2 * n + 1 }, (_, i) => ({ transform: i % 2 ? `translateY(${-high}px)` : 'none' })), n * 420);
  let ms = 2600;
  partyOver = false;

  const PARTIES = {
    plane: () => { // one round: out on the right, back from the left
      ms = 4700;
      const stop = motor('plane'), away = 130 + (page.clientWidth / page.clientHeight) * 130;
      partyEnd = stop;
      move(hero, [
        { transform: 'none' }, { transform: 'translate(-14px, 6px) rotate(3deg)', offset: 0.1, easing: 'ease-in' },
        { transform: `translate(${away}px, -70px) rotate(-12deg)`, offset: 0.42, easing: 'step-end' },
        { transform: `translate(${-away}px, -60px) rotate(8deg)`, offset: 0.46, easing: 'ease-out' },
        { transform: 'translate(6px, 4px) rotate(-3deg)', offset: 0.9 }, { transform: 'none' }], 3800);
      then(stop, 3300);
      then(() => { sayPage('plane'); lipsFollow(page); }, 3700);
    },
    house: () => { // somebody lives there
      ms = 0; // as long as the guest speaks
      const door = region(pic.door), b = door.getBBox(), g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), guest = outOfHat('guest', GUESTS);
      g.setAttribute('pointer-events', 'none');
      g.innerHTML = `<path d="${door.getAttribute('d')}" fill="#5a4a7a"/>` + critterSVG(guest).replace('class="monster critter"', `class="peeper" x="${b.x + b.width * 0.04}" y="${b.y + b.height * 0.16}" width="${b.width * 0.92}" height="${b.height * 0.84}"`);
      door.before(g);
      door.style.transformOrigin = `${b.x}px ${b.y}px`;
      [0, 0.22].forEach((w) => blip(180, 120, 0.07, 0.15, 'sine', w)); // knock, knock
      const opened = door.animate([{ transform: 'none' }, { transform: 'scaleX(.16)' }], { duration: 480, delay: 550, easing: 'ease-in-out', fill: 'forwards' });
      then(() => sfx.open(), 550);
      then(() => { speakItem('animals', findItem('animals', guest)); lipsFollow(g); }, 1050); // the guest speaks, the house only smiles
      afterVoice(page, 2900, 8000, () => {
        if (mine !== partyNo) return;
        opened.cancel();
        door.animate([{ transform: 'scaleX(.16)' }, { transform: 'none' }], { duration: 420, easing: 'ease-in-out' });
        then(() => { g.remove(); end(); }, 420);
      });
    },
    santa: () => {
      ms = 4400;
      pageWord('newyear', PAGE_LINES.newyear);
      lipsFollow(page);
      hops(2, 10);
      pic.arm.map(region).forEach((n) => { // the sleeve and the mitten turn together round the shoulder
        n.style.transformOrigin = '122px 128px';
        n.animate([0, 5, -6, 5, -6, 5, 0].map((a) => ({ transform: `rotate(${a}deg)` })), { duration: 1900, delay: 850, easing: 'ease-in-out' });
      });
      [0, 700, 1400, 2100].forEach((wait) => then(() => scatter(page, 'snow', 6, ...at(0.02), -1.8), wait));
    },
    tree: () => { // the lamps light up one after another with the song
      const beat = 330, lamps = pic.lamps.map(region);
      ms = 16.5 * beat;
      lamps.forEach((n) => { const b = n.getBBox(); n.style.transformOrigin = `${b.x + b.width / 2}px ${b.y + b.height / 2}px`; });
      const bells = TREE_TUNE.map(([b, up], i) => setTimeout(() => {
        const f = 392 * 2 ** (up / 12), lamp = lamps[i % lamps.length];
        blip(f, f * 0.998, 0.5, 0.13, 'triangle');
        blip(2 * f, 2 * f, 0.3, 0.04);
        dry();
        lamp.animate([{ transform: 'none', filter: 'none' }, { transform: 'scale(1.3)', filter: 'brightness(1.25)' }, { transform: 'none', filter: 'none' }], { duration: 420 });
      }, 200 + b * beat));
      partyEnd = () => bells.forEach(clearTimeout);
      sings(ms - 600);
      then(() => scatter(page, 'star', 6, ...at(0.3), 0.8), ms - 2100);
    },
    cat: () => { sayPage('cat'); lipsFollow(page); hops(3); then(() => scatter(page, 'heart', 5, ...at(0.35), 0.8), 700); },
    dog: () => { sayPage('dog'); lipsFollow(page); hops(4, 26); then(() => scatter(page, 'heart', 5, ...at(0.35), 0.8), 700); },
    bear: () => { // it dances
      ms = 3000;
      hum([0, 262, 'u', 300], [360, 330, 'u', 300], [720, 392, 'a', 300], [1080, 330, 'u', 300], [1440, 262, 'u', 620]);
      sings(1900);
      move(hero, [0, -7, 7, -7, 7, 0].map((a, i) => ({ transform: `translateY(${i % 2 ? -8 : 0}px) rotate(${a}deg)` })), 2200);
      then(() => scatter(page, 'note', 5, ...at(0.3), 0.8), 500);
    },
    blocks: () => { // every cube jumps in its turn, with its own lines and the face
      const cubes = pic.cubes, [lines, face] = over.children, after = cubes.length * 260 + 350;
      ms = after + 1250;
      const own = cubes.map((names, i) => {
        const l = lines.cloneNode(), nodes = names.map(region);
        l.setAttribute('d', pic.cubeLines[i]);
        l.setAttribute('pointer-events', 'none');
        nodes[nodes.length - 1].after(l);
        then(() => sfx.plink(i), i * 260);
        move([...nodes, l, ...(i === pic.faceCube ? [face] : [])], [{ transform: 'none' }, { transform: 'translateY(-12px)' }, { transform: 'none' }], 520, i * 260);
        return l;
      });
      lines.style.display = 'none';
      then(() => { own.forEach((l) => l.remove()); lines.style.display = ''; sfx.tada(); sings(900); hops(1, 16); }, after);
    },
  };
  const end = () => { partyOver = true; partyEnd = null; };
  PARTIES[key]();
  if (ms) then(end, ms);
  return true;
}

function renderPages() {
  const key = album.pic;
  if (key) {
    if (key === 'house') warmVoices(GUESTS.map((id) => `assets/animals/${id}.wav`));
    paintPage(album, { id: 'choose', cls: 'card act', run: () => nextRound(),
      html: `<svg viewBox="0 0 100 100" aria-hidden="true">${[[8, 8, PEN.PINK], [54, 8, PEN.GREEN], [8, 54, PEN.BLUE], [54, 54, '#ffffff']].map(([x, y, c]) => PEN.R(x, y, 38, 38, 9, c, 6, '#6b4e00')).join('')}</svg>` });
    album.pic = null; // coming back always begins with the choice
    leaveScreen = () => album.hush();
    return;
  }
  warmVoices(PAGE_WORDS.map((id) => `assets/pages/${state.lang}_${id}.wav`));
  const box = tileScreen('album', Object.keys(PAGES).length);
  Object.keys(PAGES).forEach((id) => {
    const b = el('button', 'tile album-page', pictureSVG(PAGES[id], album.fills[id]));
    b.dataset.page = id;
    b.setAttribute('aria-label', id);
    makeTappable(b, () => {
      album.pic = id;
      nextRound();
      replay($screen.querySelector('.cpage'), 'm-enter');
      sayPage(id);
    }, SLIDE);
    box.appendChild(b);
  });
}

/* the menu picture: two pages of the book, one of them painted */
const pagesIcon = () => {
  const { R, G, RED, ORANGE, BLUE, YELLOW, GREEN } = PEN;
  const sheet = (at, id, fills) => G(at, R(-52, -56, 104, 112, 12, '#ffffff', 5, '#8f7fb0') + pictureSVG(PAGES[id], fills).replace('class="cpic"', 'x="-46" y="-49" width="92" height="98"').replace('stroke-width="3.5"', 'stroke-width="5.5"'));
  return `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true">${sheet('translate(66 78) rotate(-9)', 'cat', {})}${
    sheet('translate(130 122) rotate(7)', 'house', { roof: RED, wall: YELLOW, door: ORANGE, window1: BLUE, window2: BLUE, chimney: ORANGE, bush1: GREEN, bush2: GREEN, heart: '#ff7eb6', sun: YELLOW })}</svg>`;
};
