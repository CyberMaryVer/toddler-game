/* Dress-up game: a girl without eyes and mouth, and the finery that the child drags onto her.
   Everything is drawn in one coordinate system, 240 x 270, the same for all six girls.
   Plain script, loaded after icons.js: uses INK, monsterEye() and the brushes of PEN. */
'use strict';

const GIRL_BOX = [0, 0, 240, 270];

const GIRL_LOOKS = [
  { skin: '#ffd9b5', hair: '#8a5530', style: 'buns', dress: '#ff7eb6' },
  { skin: '#ffe0c8', hair: '#ffcf4d', style: 'waves', dress: '#4aa8ff' },
  { skin: '#ffdcc0', hair: '#e8703a', style: 'tails', dress: '#43c06b' },
  { skin: '#f2c193', hair: '#443a5c', style: 'bob', dress: '#f25c54' },
  { skin: '#a96c45', hair: '#54362a', style: 'curls', dress: '#ffc53a' },
  { skin: '#d79a68', hair: '#ff86bd', style: 'braid', dress: '#8e6bff' },
];

const { girlSVG, FINERY } = (() => {
  const { RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, J, P, L, F, C, E, R, G, fat, soft, happy, laugh, smile, polar } = PEN;
  const GOLD = '#ffcb3d', WHITE = '#ffffff', STRAW = '#ffdf94', BERRY = '#f5454f', LIPS = '#ff6f9f', PEARL = '#e6e4fb', MOUTH = '#7a1f3d', TONGUE = '#ff7d9c', TEAL = '#19c2b2';
  /* outlines: plain shade() makes pale yellows olive and skin grey */
  const OWN = { '#ffd9b5': '#b5764a', '#ffe0c8': '#c07f58', '#ffdcc0': '#bd7a50', '#f2c193': '#a56a3c', '#a96c45': '#6b3d24', '#d79a68': '#8f5a34',
    '#ffcf4d': '#c08312', '#ffc53a': '#b97a0c', '#443a5c': '#251f38', '#54362a': '#2e1a15', '#ff86bd': '#b8447e',
    [GOLD]: '#b87a00', [STRAW]: '#bf8a35', [BERRY]: '#a5203a', [WHITE]: '#8f9cc4', [PEARL]: '#8d86c0', [LIPS]: '#c23a6b' };
  const dk = (c) => OWN[c] || PEN.dk(c);
  const p = (d, c, w = 6) => P(d, c, w, dk(c));
  const c0 = (x, y, r, c, w = 6) => C(x, y, r, c, w, dk(c));
  const light = (hex, k) => '#' + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (255 - v) * k).toString(16).padStart(2, '0'); }).join('');
  const flip = (s) => G('translate(240 0) scale(-1 1)', s);
  const both = (s) => s + flip(s);
  const at = (x, y, a, k, ...s) => G(`translate(${x} ${y}) rotate(${a}) scale(${k})`, ...s);
  const bumps = (list, c, w = 6) => list.map(([x, y, r]) => c0(x, y, r, c, w)).join('') + list.map(([x, y, r]) => C(x, y, r - w / 2 + 0.5, c, 0)).join('');
  const star = (x, y, big, small, n = 5) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) d += (i ? 'L' : 'M') + polar(x, y, i % 2 ? small : big, (i / n - 0.5) * Math.PI);
    return d + 'Z';
  };

  /* ---------- hair: back is behind the body, side lies on the shoulder, front is over the face ---------- */
  const TIP = 'Q198 143 189 141 ', END = ' Q42 143 41 134';
  const cap = (d) => 'M41 134 C34 82 68 54 120 54 C172 54 206 82 199 134 ' + TIP + d + END + ' Z';
  const front = (d, c) => p(cap(d), c);
  /* long hair: no second outline over the skull, the ends are tucked behind the ears */
  const inside = (d, c) => F('M37 128 C37 82 68 54 120 54 C172 54 203 82 203 128 L203.5 137.9 A16 16 0 0 0 188.5 134.7 ' + d + ' A16 16 0 0 0 36.5 137.9 Z', c) + L('M188.5 135.5 ' + d, dk(c));
  const CURLY = 'M44 122 A14 14 0 0 0 66.2 107.5 A17 17 0 0 0 77.9 97 A20 20 0 0 0 99.3 90.9 A20 20 0 0 0 121.8 90.1 A20 20 0 0 0 145.1 93.8 A19 19 0 0 0 164.3 100.5 A17 17 0 0 0 174.3 110 A14 14 0 0 0 197 123'; // lower edge of the curly fringe
  const HAIR = {
    buns: (c) => ({
      back: both(c0(54, 56, 27, c) + L('M43 64 Q38 46 53 43 Q68 43 66 56 Q63 65 54 60', dk(c), 5)),
      front: front('C188 124 182 110 170 102 C146 99 126 90 120 76 C114 90 94 99 70 102 C58 110 52 124 51 141', c) + L('M120 74 V57', dk(c), 5),
    }),
    waves: (c) => ({
      back: p('M120 51 C62 51 32 84 33 128 C33 146 13 156 13 178 C13 196 22 202 17 220 C11 242 20 262 44 265 H196 C220 262 229 242 223 220 C218 202 227 196 227 178 C227 156 207 146 207 128 C208 84 178 51 120 51 Z', c) + both(L('M30 176 Q28 194 34 208', dk(c), 5)),
      front: inside('C188 122 184 112 176 102 C164 98 154 90 149 76 C136 94 104 104 66 102 C56 110 52 122 51.5 134.7', c) + L('M149 76 Q147 66 152 58', dk(c), 5),
    }),
    tails: (c) => ({
      back: both(p('M56 104 C54 82 22 71 10 97 C2 118 14 152 7 188 C34 186 47 162 46 134 C46 118 52 110 56 100 Z', c) + L('M20 104 Q17 126 24 152', dk(c), 5)),
      front: front('C188 124 183 110 174 98 Q166 106 150 103 Q146 97 143 88 Q130 106 104 103 Q99 97 96 88 Q84 105 66 98 C57 110 52 124 51 141', c) + both(c0(43, 90, 11, YELLOW) + L('M38 88 Q39 84 43 83', '#fff3b0', 3.5)),
    }),
    bob: (c) => ({
      back: p('M120 51 C58 51 22 86 24 140 C25 166 14 184 18 204 Q58 222 98 212 H142 Q182 222 222 204 C226 184 215 166 216 140 C218 86 182 51 120 51 Z', c),
      front: inside('C187.5 122 185 112 178 99 Q120 109 62 99 C55 112 52.5 122 51.5 134.7', c) + L('M96 100 Q95 92 98 84 M144 100 Q145 92 142 84', dk(c), 5),
    }),
    curls: (c) => ({
      back: bumps([...Array(13).keys()].map((i) => [...polar(120, 116, 74, (i / 13 - 0.25) * 2 * Math.PI).split(' ').map(Number), 31]), c) + both(L('M36 132 Q28 122 36 114 M58 66 Q48 58 58 48', dk(c), 5)),
      front: F(CURLY + ' L192 80 L150 48 H90 L50 80 Z', c)
        + L(CURLY, dk(c))
        + L('M84 82 Q74 76 78 66 Q84 57 94 62 M124 72 Q114 68 116 57 Q121 47 132 50 M160 86 Q150 80 154 70 Q160 62 169 66 M104 40 Q96 36 98 27', dk(c), 5),
    }),
    braid: (c) => ({
      side: p('M188 234 C180 244 181 255 191 262 Q195 260 197 256 Q200 261 204 262 C212 254 213 244 204 234 Z', c, 5) + [0, 1, 2, 3, 4, 5].map((i) => { const m = i % 2 ? 1 : -1; return at(196 + m * 9, 173 + i * 9.6, -40 * m, 1, E(0, 0, 15, 10.5, c, 5, dk(c))); }).join('') + R(183, 228, 26, 11, 5.5, YELLOW, 5, dk(YELLOW)),
      front: front('C188 124 182 110 170 101 C140 104 98 98 82 78 C80 94 73 101 63 108 C55 114 51 128 51 141', c) + L('M82 78 Q82 66 92 59', dk(c), 5),
    }),
  };

  const SHORT = 'M66 86 Q74 74 88 68', SHINE = { buns: SHORT, waves: SHORT, tails: SHORT, bob: SHORT, braid: 'M126 76 Q148 76 164 86' };
  const dots = (list, c, r) => `<g fill="${c}">${list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`;
  const daisy = (x, y, c) => dots([0, 1, 2, 3, 4].map((i) => polar(x, y, 3.3, (i / 5 - 0.25) * 2 * Math.PI).split(' ')), c, 2.6) + C(x, y, 2, YELLOW, 0);
  const PRINT = {
    waves: (c) => [[48, 247], [84, 257], [106, 257], [134, 257], [156, 257], [192, 247]].map(([x, y]) => daisy(x, y, c)).join(''),
    buns: (c) => dots([[50, 242], [84, 256], [106, 257], [48, 257], [190, 242], [156, 256], [134, 257], [192, 257]], c, 3.6),
    tails: (c) => [[48, 248], [84, 257], [104, 258], [136, 258], [156, 257], [192, 248]].map(([x, y]) => F(star(x, y, 5.5, 3), c)).join(''),
    bob: (c) => both([[48, 248], [92, 258]].map(([x, y]) => F(heart(x, y, 0.2), c)).join('')) + F(heart(120, 256, 0.2), c),
    curls: (c) => both([[48, 248], [92, 258]].map(([x, y]) => F(heart(x, y, 0.2), c)).join('')) + F(heart(120, 256, 0.2), c),
    braid: (c) => dots([[50, 242], [84, 256], [106, 257], [48, 257], [156, 256], [134, 257]], c, 3.6),
  };

  /* ---------- the girl ---------- */
  function girlSVG(look) {
    const { skin, hair, style, dress } = look, line = dk(skin), h = HAIR[style](hair);
    const body = p('M28 260 C28 238 48 229 78 225 Q98 222 120 222 Q142 222 162 225 C192 229 212 238 212 260 Q212 266 206 266 H34 Q28 266 28 260 Z', dress) + both(L('M66 264 Q60 250 66 240', dk(dress), 5)) + (PRINT[style] ? PRINT[style](light(dress, 0.6)) : '')
      + P('M99 206 V224 Q120 242 141 224 V206 Z', skin, 6, line)
      + both(P('M97 219 Q80 222 74 236 Q88 253 108 247 Q119 243 120 235 Q104 233 97 219 Z', WHITE, 5, dk(dress)));
    return `<svg class="girl" viewBox="${GIRL_BOX.join(' ')}" aria-hidden="true">${h.back || ''}${body}${h.side || ''}${both(C(47, 150, 13, skin, 6, line))}
      ${E(120, 142, 72, 74, skin, 6, line)}${L('M115 159 Q120 164 125 159', line, 5)}<g fill="#ff4f7b" opacity=".35"><circle cx="70" cy="174" r="11"/><circle cx="170" cy="174" r="11"/></g>
      ${h.front}${SHINE[style] ? L(SHINE[style], light(hair, 0.4), 7) : ''}
      <g fill="#fff" fill-opacity=".3" stroke="${line}" stroke-opacity=".6" stroke-width="3.5" stroke-dasharray="6 7.2" stroke-linecap="round"><g class="ghost-eyes"><circle cx="92" cy="140" r="19"/><circle cx="148" cy="140" r="19"/></g>
      <g class="ghost-mouth"><path pathLength="118.8" stroke-dashoffset="3" d="M120 206 Q101 206 95 187 Q93 180 100 181 Q120 189 140 181 Q147 180 145 187 Q139 206 120 206 Z"/></g></g></svg>`;
  }

  /* ---------- eyes: blue, green, brown and violet; one m-eye group is one whole eye ---------- */
  const glint = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`;
  const iris = (x, y, c, over = '', shine = glint(x + 4.5, y - 3, 4.6) + glint(x - 5, y + 7, 2.2), r = 19) => monsterEye(x, y, r)
    .replace(/<g class="m-pupil">[\s\S]*?<\/g>/, `<g class="m-pupil"><circle cx="${x}" cy="${y + 2}" r="13.2" fill="${c}"/><circle cx="${x}" cy="${y + 2}" r="8.2" fill="${INK}"/>${shine}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="4"/>${over}`);
  const lash = (x, y, s) => L([[-160, 8], [-136, 8], [-112, 8]].map(([a, l]) => { const t = (s < 0 ? a : -180 - a) * Math.PI / 180; return `M${polar(x, y, 20, t)} L${polar(x, y, 20 + l, t)}`; }).join(' '), INK, 4.5);
  const shutEye = (x, y, s) => `<g class="m-eye">${L(`M${x - 18} ${y + 7} Q${x} ${y - 21} ${x + 18} ${y + 7}`, INK, 6.5)}${s ? L(`M${x + s * 16} ${y - 1} L${x + s * 24} ${y - 7} M${x + s * 9} ${y - 7} L${x + s * 14} ${y - 15}`, INK, 4.5) : ''}</g>`;
  const pair = (f) => f(92, 140, -1) + f(148, 140, 1);

  /* ---------- mouths: m-mouth at rest, m-sing while she speaks ---------- */
  const lips = (rest, sing) => `<g class="m-mouth">${rest}</g><g class="m-sing">${sing}</g>`;
  const open = (rx, ry, y = 189, c = INK, w = 5) => E(120, y, rx, ry, MOUTH) + E(120, y + ry * 0.58, rx * 0.62, ry * 0.36, TONGUE) + E(120, y, rx, ry, 'none', w, c);

  /* ---------- flowers and gems ---------- */
  const flower = (x, y, r, c, mid = YELLOW) => {
    const ring = (q, col) => [0, 1, 2, 3, 4].map((i) => { const [a, b] = polar(x, y, r * 0.6, (i / 5 - 0.25) * 2 * Math.PI).split(' '); return C(a, b, +q.toFixed(1), col, 0); }).join('');
    return ring(r * 0.42 + 5.5, dk(c)) + ring(r * 0.42, c) + C(x, y, r * 0.45, c, 0) + C(x, y, +(r * 0.34).toFixed(1), mid, 0);
  };
  const heart = (x, y, k, dip = 13) => `M${x} ${y + 24 * k} C${x - 36 * k} ${y + 2 * k} ${x - 32 * k} ${y - 26 * k} ${x - 14 * k} ${y - 24 * k} Q${x - 4 * k} ${y - 23 * k} ${x} ${y - dip * k} Q${x + 4 * k} ${y - 23 * k} ${x + 14 * k} ${y - 24 * k} C${x + 32 * k} ${y - 26 * k} ${x + 36 * k} ${y + 2 * k} ${x} ${y + 24 * k} Z`;
  const leaf = (x, y, a, k = 1) => at(x, y, a, k, p('M0 0 C4 -14 18 -16 28 -6 C20 6 8 8 0 0 Z', GREEN, 5 / k));

  /* glasses: a coloured frame with a dark edge, the glass is almost clear; first both dark lines, then both bright ones, so the two halves grow together */
  const glasses = (d, c, glass, arm = '') => both(`<path d="${d}" fill="${glass}" fill-opacity=".18"/>`) + both(L(d + arm, dk(c), 11)) + both(L(d + arm, c, 5));

  /* a pair of earrings; tray = the same two side by side, big enough for a small cell */
  const earrings = (box, trayBox, one) => ({ slot: 'ears', box, art: () => both(one()), tray: { box: trayBox, art: () => both(G('translate(50 0)', one())) } });

  const FINERY = {
    /* ---------- eyes ---------- */
    eyesBlue: { slot: 'eyes', box: [69, 117, 102, 46], art: () => pair((x, y) => iris(x, y, '#3fa6ff')) },
    eyesGreen: { slot: 'eyes', box: [61, 109, 118, 54], art: () => pair((x, y, s) => iris(x, y, '#3fc56d', lash(x, y, s))) },
    eyesBrown: { slot: 'eyes', box: [69, 102, 102, 61], art: () => pair((x, y, s) => iris(x, y, '#b56a35') + L(`M${x + s * 14} 113 Q${x} 104 ${x - s * 10} 110`, '#6b3f1c', 6)) },
    eyesStar: { slot: 'eyes', box: [61, 109, 118, 54], art: () => pair((x, y, s) => iris(x, y, '#9a74ff', lash(x, y, s), C(x, y + 2, 10, INK, 0) + F(star(x + 2.6, y - 1.2, 7.8, 3.7), WHITE) + glint(x - 5, y + 8, 2.2))) },
    eyesWink: { slot: 'eyes', box: [69, 117, 108, 46], art: () => iris(92, 140, '#3fa6ff') + shutEye(148, 142, 1) },
    eyesHappy: { slot: 'eyes', box: [68, 129, 104, 26], art: () => shutEye(92, 142, 0) + shutEye(148, 142, 0) },

    /* ---------- mouths ---------- */
    smile: { slot: 'mouth', box: [92, 168, 56, 42], art: () => lips(L('M98 182 Q120 208 142 182', INK, 7), open(17, 16)) },
    laugh: { slot: 'mouth', box: [92, 167, 56, 46], art: () => lips(laugh(120, 176, 23, 30), open(20, 18, 190)) },
    kiss: { slot: 'mouth', box: [95, 167, 50, 46], art: () => lips(p(heart(120, 190, 0.62), LIPS, 5) + L('M109 184 Q110 180 113 180', '#ffd0e0', 4), p(heart(120, 190, 0.74), LIPS, 5) + E(120, 190, 8.5, 7.5, MOUTH) + E(120, 194, 5, 2.6, TONGUE)) },
    tongue: { slot: 'mouth', box: [92, 167, 56, 47], art: () => lips(P('M112 190 H134 V198 Q134 210 123 210 Q112 210 112 198 Z', TONGUE, 4, '#b8385f') + L('M123 194 V200', '#b8385f', 3) + L('M98 180 Q120 202 142 180', INK, 7), open(18, 16, 188)) },
    shy: { slot: 'mouth', box: [95, 172, 50, 34], art: () => lips(L('M102 184 Q120 201 138 184', '#d4587f', 10) + L('M102 184 Q120 201 138 184', '#ff94b6', 3.6), open(11, 12, 189)) },
    oh: { slot: 'mouth', box: [97, 167, 46, 48], art: () => lips(open(14, 15, 190), open(18, 19, 191)) },

    /* ---------- on the head ---------- */
    crown: { slot: 'top', box: [55, 1, 130, 88], art: () => p('M76 76 L68 32 L94 50 L120 16 L146 50 L172 32 L164 76 Q120 92 76 76 Z', GOLD) + L('M78 69 Q120 83 162 69', dk(GOLD), 4) + c0(68, 30, 8, PINK, 5) + c0(172, 30, 8, PINK, 5) + c0(120, 15, 9, BLUE, 5) + p(heart(120, 56, 0.42), RED, 4) + both(C(92, 61, 5, '#8ee3ff', 3, dk(GOLD))) },
    bow: { slot: 'top', box: [54, 12, 132, 75], art: () => p('M114 58 L92 82 L112 82 L120 66 L128 82 L148 82 L126 58 Z', '#e23d6d', 5) + both(p('M120 48 C100 20 72 12 64 22 C58 34 58 62 64 74 C74 82 102 72 120 48 Z', '#ff5f8f') + L('M104 46 Q92 40 84 40 M104 52 Q94 58 86 60', dk('#ff5f8f'), 5)) + R(106, 34, 28, 28, 11, '#ff5f8f', 6, dk('#ff5f8f')) },
    hat: { slot: 'top', box: [3, 3, 234, 100], art: () => { const crown = 'M60 76 C56 24 84 8 120 8 C156 8 184 24 180 76 Z'; return F(crown, STRAW) + F('M61 52 Q120 70 179 52 V76 H61 Z', RED) + L('M62 52 Q120 70 178 52', '#a5203a', 5) + L(crown, dk(STRAW)) + p('M8 98 C14 74 40 66 62 66 Q120 86 178 66 C200 66 226 74 232 98 Q200 88 178 92 Q120 104 62 92 Q40 88 8 98 Z', STRAW) + flower(134, 58, 20, WHITE); } },
    cat: { slot: 'top', box: [38, 7, 164, 109], art: () => both(p('M57 74 Q52 28 66 12 Q92 20 102 57 L78 62 Z', '#bba8f7') + F('M67 64 Q64 38 70 27 Q84 34 92 56 Z', '#ff9cc6')) + fat('M50 104 Q46 56 120 56 Q194 56 190 104', '#bba8f7', 7) },
    wreath: { slot: 'top', box: [27, 14, 186, 108], art: () => both(leaf(58, 92, 130) + leaf(68, 62, -110) + leaf(92, 48, -80)) + both(flower(52, 88, 17, '#ffa94d', WHITE) + flower(80, 62, 19, '#8ecbff')) + flower(120, 52, 23, PINK) },

    /* ---------- glasses ---------- */
    glassRound: { slot: 'glasses', box: [42, 103, 156, 74], art: () => glasses('M61.5 140 A28.5 28.5 0 1 1 118.5 140 A28.5 28.5 0 1 1 61.5 140 Z', RED, '#8fd3ff', ' M62 134 L50 130') },
    glassHeart: { slot: 'glasses', box: [42, 105, 156, 72], art: () => glasses(heart(89, 141, 1.15, 16), PINK, '#ff9fd0', ' M57 132 L50 129') },
    glassStar: { slot: 'glasses', box: [50, 101, 140, 76], art: () => glasses(star(89.5, 142, 33, 24), ORANGE, '#ffe06a') },

    /* ---------- earrings ---------- */
    pearls: earrings([25, 151, 190, 59], [75, 151, 90, 59], () => c0(46, 163, 7, GOLD, 5) + c0(46, 189, 16, PEARL, 5) + L('M37 188 Q38 181 44 180', WHITE, 5)),
    cherries: earrings([18, 155, 204, 59], [68, 155, 104, 59], () => L('M46 160 Q34 170 35 184 M46 160 Q56 172 57 190', '#3f8f3a', 5) + leaf(45, 163, 170, 0.75) + c0(34, 191, 11, BERRY, 5) + c0(56, 198, 11, BERRY, 5) + L('M29 190 Q30 186 33 185 M51 197 Q52 193 55 192', '#ffb9ae', 3)),
    stars: earrings([19, 151, 202, 65], [69, 151, 102, 65], () => L('M46 163 V176', dk(GOLD), 5) + c0(46, 162, 6, GOLD, 5) + soft(star(44, 193, 14.5, 9), YELLOW, 3) + L('M37 192 Q39 187 42 187', '#fff3b0', 3)),

    /* ---------- on the neck ---------- */
    beads: { slot: 'neck', box: [64, 204, 112, 63], art: () => [[78, 218, RED], [162, 218, RED], [86, 234, YELLOW], [154, 234, YELLOW], [101, 246, BLUE], [139, 246, GREEN], [120, 250, PINK]].map(([x, y, c], i) => c0(x, y, i === 6 ? 12.5 : 9.5, c, 5)).join('') },
    heart: { slot: 'neck', box: [71, 201, 98, 67], art: () => both([[80, 210], [85, 220], [93, 228.5], [103, 235]].map(([x, y]) => c0(x, y, 5, GOLD, 4)).join('')) + p(heart(120, 245, 0.72), RED) + L('M107 239 Q108 233 113 233', '#ffb9ae', 4) },
    scarf: { slot: 'neck', box: [68, 202, 104, 68], art: () => {
      const tail = 'M131 238 L126 260 L131 265 L136 260 L141 265 L146 260 L151 265 L156 260 L153 238 Z', wrap = 'M82 207 Q94 224 120 224 Q146 224 158 207 Q169 212 166 226 Q150 243 120 243 Q90 243 74 226 Q71 212 82 207 Z', dark = dk(TEAL);
      return F(tail, TEAL) + L('M131 252 H152', YELLOW, 6) + L(tail, dark) + F(wrap, TEAL) + L('M84 216 L81 225 M99 224 L95 234 M116 228 V239', YELLOW, 8) + L('M156 216 L159 225', YELLOW, 8) + L(wrap, dark) + R(129, 222, 26, 23, 9, TEAL, 6, dark);
    } },

    /* ---------- hair clips ---------- */
    clipFlower: { slot: 'left', box: [38, 56, 56, 54], art: () => flower(66, 84, 20, '#a98bff') },
    clipBerry: { slot: 'left', box: [40, 54, 51, 57], art: () => at(66, 84, -8, 0.86, G('translate(-66 -84)', p('M66 72 C80 64 92 72 90 86 C88 100 74 110 66 110 C58 110 44 100 42 86 C40 72 52 64 66 72 Z', BERRY, 5) + p('M66 74 L52 78 L54 68 L46 62 L58 62 L66 54 L74 62 L86 62 L78 68 L80 78 Z', GREEN, 5) + `<g fill="#ffdf7e">${[[56, 88], [76, 88], [66, 97], [66, 84]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.4" ry="3.6"/>`).join('')}</g>`)) },
    clipButterfly: { slot: 'right', box: [147, 54, 59, 57], art: () => at(174, 84, 12, 1, [1, -1].map((s) => G(`scale(${s} 1)`, p('M2 -2 C6 -26 26 -26 25 -10 Q24 0 4 2 Z', '#4ab4ff', 5) + p('M2 2 C18 0 24 8 18 18 C10 24 4 14 2 2 Z', '#b18cff', 5) + C(15, -11, 4, WHITE, 0) + L('M0 -10 Q1 -20 6 -25', INK, 3.5))).join('') + E(0, 1, 4.5, 13, INK)) },
    clipStar: { slot: 'right', box: [145, 56, 58, 55], art: () => soft(star(174, 85, 18, 10.5), YELLOW, 3) + L('M166 82 Q168 77 172 76', '#fff3b0', 3.5) },
  };
  return { girlSVG, FINERY };
})();

/* ---------- the game ---------- */

/* what the girl says: assets/friends/<lang>_<id>.wav, silent placeholders until a parent records them */
const GIRL_LINES = {
  girl_eyes: { ru: 'А где мои глазки?', en: 'Where are my eyes?' },
  girl_mouth: { ru: 'А где мой ротик?', en: 'Where is my mouth?' },
  girl_see: { ru: 'Ой, я тебя вижу!', en: 'Oh, I can see you!' },
  girl_talk: { ru: 'Ля-ля-ля! Я умею петь!', en: 'La-la-la! I can sing!' },
  girl_pretty: { ru: 'Ой, как красиво!', en: 'Oh, how pretty!' },
  girl_suits: { ru: 'Мне идёт?', en: 'Does it suit me?' },
  girl_done: { ru: 'Спасибо! Я настоящая модница!', en: 'Thank you! I look wonderful!' },
};
const DRESSED = 3; // eyes, a mouth and so many pretty things: she is ready
const SLOT_ORDER = ['ears', 'eyes', 'mouth', 'glasses', 'neck', 'top', 'left', 'right']; // what lies over what; a pair of earrings is as wide as the face, so it is the lowest

/* the girl of this moment; she stays as she is when the child leaves and comes back */
const girl = { look: -1, tray: [], on: {}, ready: false };
function newGirl() {
  girl.look = (girl.look + 1) % GIRL_LOOKS.length;
  girl.on = {};
  girl.ready = false;
  const of = (slot) => shuffled(Object.keys(FINERY).filter((id) => FINERY[id].slot === slot));
  const eyes = of('eyes'), mouths = of('mouth'), tops = of('top'), glasses = of('glasses');
  const [face, ...pretty] = [glasses[0], ...shuffled(['ears', 'neck', 'left', 'right'].map((slot) => of(slot)[0]))];
  // rows of four; the last cell is the way to the next girl
  girl.tray = [...eyes.slice(0, 3), tops[0], ...mouths.slice(0, 3), face, ...pretty.slice(0, 3)];
  if (roomy()) girl.tray.push(pretty[3], tops[1], glasses[1], of('neck').find((id) => id !== pretty[0] && id !== pretty[1] && id !== pretty[2] && id !== pretty[3]));
}

const cutOut = ([x, y, w, h], art) => `<svg viewBox="${x} ${y} ${w} ${h}" aria-hidden="true">${art}</svg>`;
/* a thing by itself; what hangs far apart on her lies closer together in the tray */
const trayArt = (id) => { const { box, art, tray } = FINERY[id]; return tray || { box, art }; };

function renderFashion() {
  if (!girl.tray.length) newGirl();
  const wrap = el('div', 'dress fill'), stage = el('div', 'dress-stage'), doll = el('div', 'doll looks'), tray = el('div', 'dress-tray');
  doll.innerHTML = girlSVG(GIRL_LOOKS[girl.look]);
  stage.appendChild(doll);
  wrap.append(stage, tray);
  $screen.appendChild(wrap);

  let k = 1; // pixels in one unit of the drawing
  let saidAt = 0, asks = 0, turned = 0; // asks: how often she has asked without getting anything; turned: how often the places have changed
  const things = {}, cells = {}; // id -> the thing itself, its place in the tray
  const worn = (id) => girl.on[FINERY[id].slot] === id;
  const count = () => Object.keys(girl.on).filter((slot) => slot !== 'eyes' && slot !== 'mouth').length;

  const say = (id) => {
    saidAt = Date.now();
    sayFriend(id, GIRL_LINES[id]);
    lipsFollow(doll);
  };
  const jump = (cls) => { if (!doll.querySelector('.dragging')) replay(doll, cls); }; // not while something is being carried off her: it would swing away from the finger
  const ghosts = () => {
    doll.classList.toggle('sees', !!girl.on.eyes);
    doll.classList.toggle('speaking', !!girl.on.mouth);
  };

  /* the picture of a thing: as it lies in the tray (also while it is carried), or as she wears it */
  const paintThing = (id, on) => {
    const it = things[id], { box, art } = on ? FINERY[id] : trayArt(id);
    it._w = box[2] * k;
    it._h = box[3] * k;
    it.innerHTML = cutOut(box, art());
    it.style.width = it._w + 'px';
    it.style.height = it._h + 'px';
  };
  const restAt = (id) => { // where a thing belongs in its cell or on her
    const it = things[id], f = FINERY[id];
    if (worn(id)) return `translate(${(f.box[0] * k).toFixed(1)}px, ${(f.box[1] * k).toFixed(1)}px) scale(1)`;
    const c = cells[id], small = Math.min((c.clientWidth - 10) / it._w, (c.clientHeight - 10) / it._h, 1);
    return `translate(${((c.clientWidth - it._w * small) / 2).toFixed(1)}px, ${((c.clientHeight - it._h * small) / 2).toFixed(1)}px) scale(${small.toFixed(3)})`;
  };
  const land = (it) => { // whatever is in the air is where it belongs, at once
    it.getAnimations().forEach((a) => { a.onfinish = a.oncancel = null; a.cancel(); });
    it.classList.remove('flying');
  };
  /* puts it there; with ms it flies from where it is now */
  const settle = (id, ms) => {
    const it = things[id], on = worn(id), home = on ? doll : cells[id], was = it.getBoundingClientRect(), before = it._w;
    it.classList.remove('dragging');
    it.style.zIndex = on ? SLOT_ORDER.indexOf(FINERY[id].slot) + 1 : '';
    it.classList.toggle('worn', on);
    cells[id].classList.toggle('empty', on);
    paintThing(id, on);
    if (it.parentElement !== home) home.appendChild(it);
    it.style.transform = restAt(id);
    if (!ms || !before) return;
    const base = home.getBoundingClientRect(), cx = was.left + was.width / 2 - base.left, cy = was.top + was.height / 2 - base.top, s = on ? was.height / it._h : was.width / it._w;
    it.classList.add('flying');
    const fly = it.animate([{ transform: `translate(${cx - it._w * s / 2}px, ${cy - it._h * s / 2}px) scale(${s})` }, { transform: it.style.transform }], { duration: ms, easing: 'cubic-bezier(.3,1.2,.5,1)' });
    fly.onfinish = fly.oncancel = () => it.classList.remove('flying');
  };

  const wear = (id, ms) => {
    const { slot } = FINERY[id], old = girl.on[slot], first = !old;
    if (old === id) { settle(id, ms); return; } // she had it on already
    girl.on[slot] = id;
    asks = 0;
    if (old) settle(old, 380);
    settle(id, ms);
    ghosts();
    later(doll, () => {
      if (!worn(id)) return;
      const r = things[id].getBoundingClientRect();
      sparkle(r.left + r.width / 2, r.top + r.height / 2);
      sfx.plink(Object.keys(girl.on).length);
      jump(slot === 'eyes' || slot === 'mouth' ? 'boing' : 'm-hop');
      if (!girl.ready && girl.on.eyes && girl.on.mouth && count() >= DRESSED) { ready(); return; }
      if (slot === 'eyes' && first) say('girl_see');
      else if (slot === 'mouth' && first) say('girl_talk');
      else if (girl.on.mouth && Date.now() - saidAt > 3500 && !voiceBusy()) say(outOfHat('girl', ['girl_pretty', 'girl_suits']));
    }, ms);
  };
  const takeOff = (id, ms) => {
    if (worn(id)) delete girl.on[FINERY[id].slot];
    settle(id, ms);
    ghosts();
    sfx.close();
  };

  const ready = () => { // she turns this way and that before the mirror
    girl.ready = true;
    sfx.tada();
    afterVoice(doll, 700, 3000, () => {
      say('girl_done');
      jump('m-dance');
      const r = doll.getBoundingClientRect();
      ['heart', 'star', 'flower'].forEach((kind, i) => later(doll, () => scatter(doll, kind, 5, r.left + r.width / 2, r.top + r.height * 0.3, 0.8), i * 450));
      later(doll, () => jump('m-dance'), 1700);
      later(doll, () => replay(next.firstChild, 'nudge'), 4200);
    });
  };

  /* one thing: carried by a finger, or it goes to its place by itself after a tap */
  const handlers = (id) => {
    let u = 0, v = 0, base = null, seen = 0, lay = null, away = false; // lay: where it lay when it was touched; away: it has left its place on her
    const it = () => things[id];
    return {
      start(e) {
        lay = it().parentElement;
        let r = it().getBoundingClientRect();
        land(it());
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) r = it().getBoundingClientRect();
        u = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); // the finger keeps its point of the thing
        v = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        base = null;
        away = false;
        sfx.lift();
        return true;
      },
      move(dx, dy, e) {
        const node = it();
        if (node.parentElement !== lay) return 'done'; // another hand has put something else there: this one went home
        if (!base) { // it really is being carried now
          lay.classList.remove(...ONE_SHOT); // she stands still, and so does a waving cell
          if (worn(id)) { paintThing(id, false); node.classList.remove('worn'); }
          node.classList.add('dragging');
          node.style.zIndex = 20;
        }
        if (!base || seen !== turned) { base = lay.getBoundingClientRect(); seen = turned; }
        const lift = Math.min(26, Math.hypot(dx, dy) * 0.4); // a little above the finger, to be seen
        const x = e.clientX - base.left - u * node._w, y = e.clientY - base.top - v * node._h - lift;
        node.style.transform = `translate(${x}px, ${y}px) scale(1)`;
        const d = doll.getBoundingClientRect(), [bx, by, bw, bh] = FINERY[id].box;
        const cx = x + base.left + node._w / 2, cy = y + base.top + node._h / 2;
        const far = Math.hypot(cx - d.left - (bx + bw / 2) * k, cy - d.top - (by + bh / 2) * k);
        if (far > 60) away = true;
        if (far < 30 && (away || !worn(id))) { // the magnet; it does not hold what is being taken off
          wear(id, 160);
          return 'done';
        }
        return undefined;
      },
      end(tap) {
        if (it().parentElement !== lay) return; // sent home by another hand meanwhile
        const on = worn(id);
        if (tap) {
          if (on) settle(id, 0); else wear(id, 420); // on her it is a tickle, see below
          return;
        }
        const r = it().getBoundingClientRect(), d = doll.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        if (cx > d.left - 20 && cx < d.right + 20 && cy > d.top - 30 && cy < d.bottom) wear(id, 260); // dropped anywhere on her: it finds its place
        else if (on) takeOff(id, 380);
        else settle(id, 380);
      },
    };
  };

  const next = el('button', 'dress-cell act', `<span>${ARROW}</span>`);
  next.setAttribute('aria-label', 'Next');
  makeTappable(next, () => { newGirl(); nextRound(); replay($screen.querySelector('.doll'), 'm-enter'); }, SLIDE);
  girl.tray.forEach((id) => {
    const cell = cells[id] = el('div', 'dress-cell'), it = things[id] = el('div', 'dress-item'), h = handlers(id), hers = handlers(id); // each finger remembers its own
    cell.dataset.item = id;
    it.dataset.id = id;
    cell.appendChild(it);
    tray.appendChild(cell);
    dragOrTap(cell, { ...h, start: (e) => {
      if (it.parentElement === cell) return h.start(e);
      if (worn(id)) replay(things[id].firstChild, 'nudge'); // "I am here now"; the thing itself is held in its place by a transform
      return false;
    } });
    dragOrTap(it, { ...hers, start: (e) => (it.parentElement === cell ? false : hers.start(e)) });
  });
  tray.appendChild(next);

  relayout = () => {
    k = Math.min(stage.clientWidth / GIRL_BOX[2], stage.clientHeight / GIRL_BOX[3]);
    doll.style.width = GIRL_BOX[2] * k + 'px';
    doll.style.height = GIRL_BOX[3] * k + 'px';
    turned++;
    Object.keys(things).forEach((id) => {
      if (things[id].classList.contains('dragging')) { paintThing(id, false); return; } // it stays in the child's hand
      land(things[id]);
      settle(id, 0);
    });
  };
  relayout();
  ghosts();

  tapWithAnyFinger(stage, () => { // tickles
    if (voiceBusy() || Date.now() - saidAt < 1500) { jump('boing'); return; } // let her finish
    jump('m-shake');
    moodVoice('giggle', () => { doll.classList.add('singing'); later(doll, () => doll.classList.remove('singing'), 850); });
    lipsFollow(doll);
  });

  warmVoices([...friendVoices(Object.keys(GIRL_LINES)), `assets/reactions/${state.lang}_giggle.wav`]);
  const wish = () => (!girl.on.eyes ? 'girl_eyes' : !girl.on.mouth ? 'girl_mouth' : null);
  // the voice that says the name of the game finishes first
  afterVoice(wrap, 700, 3000, () => { if (wish() && Date.now() - saidAt > 3000) say(wish()); });
  idleHint = () => {
    if (wish() && !voiceBusy() && asks++ < 3) say(wish());
    const free = (slots) => girl.tray.filter((id) => !worn(id) && slots.includes(FINERY[id].slot));
    const pick = !girl.on.eyes ? free(['eyes']) : !girl.on.mouth ? free(['mouth']) : girl.ready ? [] : free(SLOT_ORDER.filter((slot) => !girl.on[slot]));
    return pick.length ? cells[pickOne(pick)] : next;
  };
}

/* the menu picture: a girl who has everything on */
const fashionIcon = () => {
  const on = { eyes: 0, mouth: 0, top: 1, ears: 0, neck: 0 }; // slot -> which of its things
  const art = SLOT_ORDER.filter((slot) => slot in on).map((slot) => Object.values(FINERY).filter((f) => f.slot === slot)[on[slot]].art()).join('');
  return girlSVG(GIRL_LOOKS[0]).replace(/class="ghost-\w+"/g, 'display="none"').replace('class="girl"', 'class="micon"').replace('</svg>', art + '</svg>');
};
