/* Menu pictures in the style of the monsters: flat bright fills, one darker outline, living eyes.
   ICONS[id]() returns inline SVG markup for viewBox 0 0 200 200; ICONS.letters('ru' | 'en').
   Plain script, loaded after monsters.js: uses INK, shade() and monsterEye(). */

/* The brushes every drawing shares, so all of them come from one hand. */
const PEN = (() => {
  const RED = '#f25c54', ORANGE = '#ff9f2e', YELLOW = '#ffd23e', GREEN = '#43c06b', BLUE = '#2f9bff', PURPLE = '#8e6bff', PINK = '#ff7eb6';
  const SKIN = '#ffd9b5', CREAM = '#ffe6c7', STEEL = '#9aa8c7';
  const WARM = { [YELLOW]: '#b88000', [SKIN]: '#b5764a', [CREAM]: '#c79a5a' }; // plain shade() turns pale yellows into olive
  const dk = (c) => WARM[c] || shade(c, 0.66);

  /* drawing: P path, L line, F fill only, C circle, E ellipse, R box, G group */
  const J = 'stroke-linejoin="round" stroke-linecap="round"';
  const P = (d, c, w = 6, s = dk(c)) => `<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" ${J}/>`;
  const L = (d, c = INK, w = 6) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${J}/>`;
  const F = (d, c) => `<path d="${d}" fill="${c}"/>`;
  const C = (x, y, r, c, w = 6, s = dk(c)) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const E = (x, y, rx, ry, c, w = 0, s = dk(c)) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"${w ? ` stroke="${s}" stroke-width="${w}"` : ''}/>`;
  const R = (x, y, w, h, r, c, sw = 6, s = dk(c)) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"${sw ? ` stroke="${s}" stroke-width="${sw}"` : ''}/>`;
  const G = (t, ...a) => `<g transform="${t}">${a.join('')}</g>`;
  const fat = (d, c, w) => L(d, dk(c), w + 12) + L(d, c, w); // thick line with an outline
  const soft = (d, c, r = 6) => L(d, dk(c), 2 * r + 12) + P(d, c, 2 * r, c); // shape with rounded corners

  /* faces */
  const eye = (x, y, r) => (r >= 17 ? monsterEye(x, y, r) : G(`translate(${x} ${y}) scale(${+(r / 17).toFixed(2)})`, monsterEye(0, 0, 17).replace(/\n\s*/g, ''))); // small eyes get a thinner ring
  const eyes = (x, y, dx, r) => eye(x - dx, y, r) + eye(x + dx, y, r);
  const ROSY = { [RED]: '#a80f3c', [GREEN]: '#ff9db4' }; // the usual pink is lost on red and turns grey on green
  const cheeks = (x, y, dx, r = 9, on = 0) => `<g fill="${ROSY[on] || '#ff4f7b'}" opacity="${on === GREEN ? 0.85 : 0.35}"><circle cx="${x - dx}" cy="${y}" r="${r}"/><circle cx="${x + dx}" cy="${y}" r="${r}"/></g>`;
  const smile = (x, y, w, s = 6) => L(`M${x - w} ${y} Q${x} ${y + w * 1.15} ${x + w} ${y}`, INK, s);
  const happy = (x, y, r, s = 6) => L(`M${x - r} ${y + r * 0.45} Q${x} ${y - r} ${x + r} ${y + r * 0.45}`, INK, s); // closed laughing eye
  const laugh = (x, y, w, h, s = 5) => {
    const d = `M${x - w} ${y} H${x + w} Q${x + w} ${y + h} ${x} ${y + h} Q${x - w} ${y + h} ${x - w} ${y} Z`;
    const tooth = (a) => F(`M${a} ${y} h${w * 0.4} v${h * 0.24} q${-w * 0.2} ${h * 0.16} ${-w * 0.4} 0 Z`, '#ffffff');
    return F(d, '#7a1f3d') + E(x, y + h * 0.77, w * 0.54, h * 0.21, '#ff7d9c') + (w > 17 ? tooth(x - w * 0.56) + tooth(x + w * 0.16) : '') + L(d, INK, s);
  };
  /* the standard face: x is the middle, y the height of the eyes, r their size */
  const face = (x, y, r, mouth = 0, dx = r * 1.28, cheek = dx + r * 0.95, on = 0) => {
    const s = r < 13 ? 5 : 6, m = y + r * 1.62;
    return cheeks(x, y + r * 1.5, cheek, r * 0.5, on) + eyes(x, y, dx, r)
      + (mouth ? laugh(x, m - 1, r * 1.05, r * 1.3, r < 13 ? 4 : 5) : smile(x, m, r * 0.95, s));
  };
  const polar = (x, y, r, a) => `${(x + r * Math.cos(a)).toFixed(1)} ${(y + r * Math.sin(a)).toFixed(1)}`;

  return { RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, SKIN, CREAM, STEEL, WARM, dk, J, P, L, F, C, E, R, G, fat, soft, eye, eyes, ROSY, cheeks, smile, happy, laugh, face, polar };
})();

const ICONS = (() => {
  const { RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, SKIN, CREAM, STEEL, dk, J, P, L, F, C, E, R, G, fat, soft, eye, eyes, cheeks, smile, happy, laugh, face, polar } = PEN;

  const star = (x, y, big, small, n) => {
    let d = '';
    for (let i = 0; i < n * 2; i++) d += (i ? 'L' : 'M') + polar(x, y, i % 2 ? small : big, (i / n - 0.5) * Math.PI);
    return d + 'Z';
  };
  /* crayon standing on its end: tip at 0 0, w wide, h long */
  const crayon = (c, w, h) => P(`M${-w / 2 + 5} 40 L-9 6 Q0 -6 9 6 L${w / 2 - 5} 40 Z`, c) + R(-w / 2, 36, w, h - 36, 11, c) + L(`M${-w / 2} 54 H${w / 2}`, dk(c), 5);
  const apple = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, L('M0 -46 Q-2 -66 8 -80', '#7a4722', 9) + P('M6 -62 C12 -88 36 -94 52 -86 C48 -64 26 -54 6 -62 Z', GREEN)
    + P('M0 -44 C22 -62 64 -52 64 -2 C64 38 36 66 18 66 C8 66 6 62 0 62 C-6 62 -8 66 -18 66 C-36 66 -64 38 -64 -2 C-64 -52 -22 -62 0 -44 Z', RED));

  return {
    /* ---------- games ---------- */
    rain: () => G('translate(25 -4) scale(.75)', ICONS.s_rain())
      + L('M100 151 V189', dk(GREEN), 8)
      + P('M100 188 Q62 191 61 158 Q86 159 100 188 M100 188 Q138 191 139 158 Q114 159 100 188', GREEN, 4)
      + [...Array(7).keys()].map((i) => G(`rotate(${i * 360 / 7} 100 138)`, E(100, 113, 14, 20, PINK, 4))).join('')
      + C(100, 138, 27, YELLOW, 4) + face(100, 133, 9),

    tower: () => P('M44 61 L93 14 Q100 6 107 14 L156 61 Q160 69 150 69 H50 Q40 69 44 61Z', RED)
      + R(46, 69, 108, 59, 12, YELLOW) + face(100, 93, 12)
      + R(43, 128, 114, 60, 12, BLUE) + face(100, 150, 12, 1)
      + soft(star(24, 95, 13, 8, 5), PURPLE, 3) + soft(star(174, 51, 13, 8, 5), GREEN, 3),

    tree: () => {
      const t = '#3dbd6b', k = '#1c7446', bulb = (x, y, c) => C(x, y, 9.5, c, 4);
      return R(82, 166, 36, 26, 6, RED) + P('M100 84 Q126 134 172 154 Q180 164 168 168 Q152 178 134 169 Q117 180 100 170 Q83 180 66 169 Q48 178 32 168 Q20 164 28 154 Q74 134 100 84Z', t, 6, k)
        + P('M100 48 Q118 88 152 106 Q160 116 148 119 Q134 127 119 119 Q100 129 81 119 Q66 127 52 119 Q40 116 48 106 Q82 88 100 48Z', t, 6, k) + P('M100 26 Q110 54 134 68 Q141 77 130 80 Q115 87 100 80 Q85 87 70 80 Q59 77 66 68 Q90 54 100 26Z', t, 6, k)
        + soft(star(100, 34, 21, 11, 5), YELLOW, 4) + face(100, 134, 12.5, 1, 16, 29, GREEN) + bulb(76, 104, RED) + bulb(125, 102, YELLOW) + bulb(104, 66, PINK) + bulb(50, 152, BLUE) + bulb(151, 152, ORANGE);
    },

    window: () => R(15, 15, 170, 166, 28, '#ffb559', 6, '#a44c31') + R(28, 28, 144, 142, 19, '#94dfff', 4, '#bd6039')
      + L('M75 93 Q54 65 66 43 M58 68 L41 55 M125 93 Q146 65 134 43 M142 68 L159 55', '#854636', 10)
      + E(54, 94, 23, 14, '#eaa058', 5) + E(146, 94, 23, 14, '#eaa058', 5)
      + E(100, 123, 56, 49, '#eaa058', 5) + E(100, 142, 34, 27, CREAM)
      + eyes(100, 114, 23, 11) + smile(100, 148, 8, 4) + E(100, 134, 17, 13, RED, 4) + C(94, 130, 4, '#fff', 0)
      + R(6, 162, 188, 24, 12, '#fff', 5, '#79a3da') + soft(star(103, 56, 13, 7, 5), YELLOW, 3),
    surprise: () => E(65, 53, 24, 37, ORANGE, 5) + E(135, 53, 24, 37, ORANGE, 5)
      + E(100, 84, 66, 53, ORANGE, 5) + F('M37 82 Q66 81 100 107 Q134 81 163 82 Q156 136 100 135 Q44 136 37 82Z', CREAM)
      + eyes(100, 78, 26, 12) + E(100, 98, 10, 7, INK) + smile(100, 108, 9, 4)
      + R(29, 125, 142, 63, 12, RED) + R(23, 121, 154, 20, 7, '#ff7994', 5, dk(RED))
      + R(85, 123, 30, 65, 3, YELLOW, 4) + E(55, 123, 16, 11, '#fff6df', 4) + E(145, 123, 16, 11, '#fff6df', 4)
      + soft(star(23, 44, 14, 7, 5), YELLOW, 3) + soft(star(177, 36, 12, 6, 5), PURPLE, 3),
    snowman: () => L('M70 153 L19 120 M130 153 L181 120', '#794032', 9)
      + E(100, 147, 60, 45, '#faffff', 5, '#598ec5') + C(100, 150, 7, INK, 0) + C(100, 171, 6, INK, 0)
      + R(120, 120, 22, 50, 8, RED, 4) + R(41, 110, 118, 26, 13, RED, 5)
      + E(100, 86, 56, 44, '#fff', 5, '#598ec5') + eyes(100, 81, 19, 10) + smile(100, 106, 11, 4)
      + P('M98 90 L133 97 L98 103 Q90 96 98 90Z', ORANGE, 3)
      + P('M49 53 C53 6 143 6 151 53Z', RED, 5) + R(40, 44, 120, 21, 10, RED, 5) + C(98, 19, 14, YELLOW, 4)
      + L('M58 54 H139', '#ffac8e', 5) + soft(star(174, 65, 14, 7, 5), YELLOW, 3),

    bedtime: () => P('M43 72 Q27 51 33 24 Q65 37 77 68 M127 62 Q138 34 155 29 Q167 62 149 82', '#ffecad', 5, dk(PURPLE))
      + E(96, 107, 77, 68, PURPLE, 6) + cheeks(96, 100, 51) + smile(64, 87, 12) + smile(128, 87, 12) + smile(96, 108, 8, 5)
      + R(10, 132, 180, 56, 16, BLUE) + R(9, 130, 182, 20, 10, '#88dfff', 5, dk(BLUE))
      + [45, 100, 155].map((x) => P(star(x, 168, 12, 7, 5), YELLOW, 2, YELLOW)).join('')
      + P('M179 12 Q164 43 192 51 Q173 64 158 47 Q145 23 179 12Z', YELLOW, 4),

    /* the hole of A is its nose; B keeps its upper hole, the face lives in the lower bowl, as on the Russian letter */
    letters: (lang) => {
      const en = lang === 'en', a = en ? RED : PURPLE, b = en ? BLUE : ORANGE, hole = '<path fill-rule="evenodd"';
      return P('M31 26 Q35 10 54 10 Q73 10 77 26 L101 175 Q103 190 89 190 H80 Q70 190 68 180 L65 162 H43 L40 180 Q38 190 28 190 H19 Q5 190 7 175 Z M54 86 L47 112 H61 Z', a).replace('<path', hole)
        + cheeks(54, 126, 26, 6.5, a) + eyes(54, 59, 12.8, 11.5) + smile(54, 128, 13)
        + (en
          ? P('M124 10 H150 C176 10 189 27 189 51 C189 68 182 80 172 88 C186 96 194 113 194 137 C194 170 176 190 148 190 H124 Q111 190 111 177 V23 Q111 10 124 10 Z M139 40 V66 H150 Q160 66 160 53 Q160 40 150 40 Z', b).replace('<path', hole)
          : P('M124 10 H174 Q185 10 185 21 V37 Q185 48 174 48 H147 V80 H152 C181 80 194 102 194 134 C194 168 179 190 149 190 H124 Q111 190 111 177 V23 Q111 10 124 10 Z', b))
        + cheeks(151, 141, 31, 6.5, b) + eyes(151, 117, 16.5, 14) + laugh(151, 142, 18, 25);
    },

    /* one eye on 1, two on 2, three on 3 */
    numbers: () => fat('M22 62 L34 48 V175', RED, 22) + eye(33, 36, 16) + smile(34, 62, 8, 5)
      + fat('M74 57 C71 31 104 31 104 55 C104 92 78 130 74 175 H102', YELLOW, 22) + C(89, 52, 16, YELLOW, 0) + cheeks(89, 64, 20, 4.5) + eyes(89, 45, 12.2, 11) + smile(89, 62, 8, 5)
      + fat('M144 58 C142 32 174 32 174 58 Q173 86 153 93 Q178 97 178 136 C178 184 141 182 139 156', BLUE, 22) + C(159, 54, 16, BLUE, 0) + cheeks(159, 66, 20, 4.5) + eyes(159, 48, 15.5, 9.5) + eye(159, 31, 11) + smile(159, 64, 8, 5),

    animals: () => {
      const g = '#8d8399', frog = '#7ccf4c';
      return P('M66 36 Q50 26 54 10 Q70 11 82 26 Z M134 36 Q150 26 146 10 Q130 11 118 26 Z', '#ffe3a3', 5, g) + P('M54 56 Q22 32 14 54 Q18 78 50 76 Z M146 56 Q178 32 186 54 Q182 78 150 76 Z', '#ffb3c7', 5, g)
        + C(100, 72, 54, '#ffffff', 6, g) + F('M104 21 C134 22 150 46 151 72 C140 84 118 76 108 62 C98 48 98 32 104 21 Z', '#a08fa6') + mildEyes(100, 61, 25, 13)
        + E(100, 96, 40, 27, '#ffb3c7') + E(80, 85, 4, 6, '#b3506e') + E(120, 85, 4, 6, '#b3506e') + laugh(101, 90, 13, 19)
        + G('translate(3 23) scale(.88)', C(30, 118, 18, frog) + C(70, 118, 18, frog) + P('M50 114 C78 114 92 130 92 152 C92 178 74 190 50 190 C26 190 8 178 8 152 C8 130 22 114 50 114 Z', frog) + F('M30 116 H70 L75 128 H25 Z', frog)
        + mildEyes(50, 118, 20, 11.5) + cheeks(50, 150, 31, 6.5, GREEN) + laugh(50, 147, 17, 24))
        + G('translate(18 23) scale(.88)', L('M149 112 Q147 100 138 97 M152 112 Q155 99 166 98', dk(YELLOW), 6) + C(151, 150, 40, YELLOW) + mildEyes(151, 142, 19, 10.5) + cheeks(151, 162, 27, 6.5) + P('M137 157 Q151 149 165 157 Q161 177 151 177 Q141 177 137 157 Z', ORANGE, 5));
    },

    family: () => {
      const dad = '#6b4428', mum = '#c4542f', kid = '#e0913a';
      return P('M8 182 V152 Q8 106 58 106 Q108 106 108 152 V190 H16 Q8 190 8 182 Z', BLUE) + C(17, 70, 9, SKIN) + C(58, 62, 42, SKIN)
        + P('M14 60 Q8 10 58 10 Q108 10 102 60 Q94 42 76 37 Q48 45 30 39 Q20 45 14 60 Z', dad) + cheeks(58, 82, 29, 7) + eyes(58, 62, 16.5, 13)
        + laugh(56, 86, 12, 14, 4) + P('M56 79 C48 73 39 76 34 84 C41 91 51 90 56 86 C61 90 71 91 78 84 C73 76 64 73 56 79 Z', dad, 2)
        + P('M144 18 C186 18 190 60 188 96 Q190 130 180 142 H104 Q96 120 98 90 C96 50 104 18 144 18 Z', mum) + P('M98 190 V158 Q98 114 144 114 Q192 114 192 158 V182 Q192 190 184 190 Z', PINK)
        + C(144, 76, 37, SKIN) + P('M106 72 C98 36 116 18 144 18 C172 18 190 36 182 72 Q162 66 152 47 Q138 66 106 72 Z', mum) + cheeks(144, 97, 25, 6.5) + eyes(144, 79, 16, 13) + smile(144, 98, 10, 5)
        + P('M62 190 Q60 156 100 156 Q140 156 138 190 Z', YELLOW) + C(66, 142, 8, SKIN) + C(134, 142, 8, SKIN) + C(100, 136, 34, SKIN)
        + P('M66 132 Q66 101 100 101 Q134 101 134 132 Q116 126 108 115 Q92 130 66 132 Z', kid) + cheeks(100, 156, 23, 6) + eyes(100, 138, 15.5, 12) + laugh(100, 153, 10, 11, 4);
    },

    colors: () => {
      const arch = (r) => `M${100 - r} 172 V104 A${r} ${r} 0 0 1 ${100 + r} 104 V172`, w = 11.4;
      return E(47, 178, 30, 13, dk(RED)) + E(153, 178, 30, 13, dk(RED))
        + `<path d="${arch(89)} H${100 + 17} V104 A17 17 0 0 0 83 104 V172 Z" fill="${RED}" stroke="${dk(RED)}" stroke-width="6" ${J}/>`
        + [ORANGE, YELLOW, GREEN, BLUE, PURPLE].map((c, i) => `<path d="${arch(83.3 - 11.4 * (i + 1) + 0.2)}" fill="none" stroke="${c}" stroke-width="12"/>`).join('')
        + L(arch(89) + ' H117 V104 A17 17 0 0 0 83 104 V172 Z', dk(RED)) + cheeks(100, 66, 48, 9, GREEN) + eyes(100, 43, 23, 16) + smile(100, 65, 13);
    },

    shapes: () => C(52, 52, 42, RED) + face(52, 46, 13, 1, 16.5, 28, RED) + R(108, 10, 82, 84, 14, BLUE) + face(149, 46, 13)
      + soft('M54 115 L92 181 H16 Z', GREEN, 8) + face(54, 157, 11, 0, 13.5, 24, GREEN) + soft(star(149, 153, 38, 25, 5), PURPLE, 7) + face(149, 147, 12, 0, 14, 24),

    weather: () => soft(star(80, 81, 64, 51, 10), ORANGE, 5) + C(80, 81, 48, YELLOW) + face(77, 68, 16)
      + [[112, 174], [139, 180], [166, 174]].map(([x, y]) => P(`M${x} ${y - 14} C${x + 14} ${y + 4} ${x + 7} ${y + 11} ${x} ${y + 11} C${x - 7} ${y + 11} ${x - 14} ${y + 4} ${x} ${y - 14} Z`, BLUE, 5)).join('')
      + G('translate(17 16) scale(.92)', P('M92 160 C64 160 60 130 82 124 C82 102 110 92 124 106 C136 84 168 90 170 113 C194 113 198 138 187 150 C179 158 170 160 160 160 Z', '#ffffff', 6.5, '#5b93c4')
      + face(130, 126, 12.5, 0, 15.5, 31)),

    /* the banana is a big smile and the apple sits in it */
    fruits: () => apple(100, 84, 0.84) + face(100, 68, 17, 1, 22, 38, RED)
      + P('M14 88 Q8 74 18 70 Q30 66 34 78 C44 116 70 134 102 134 C134 134 156 114 166 80 Q170 68 182 72 Q192 76 189 90 C184 150 150 190 102 190 C54 190 20 150 14 88 Z', YELLOW)
      + F('M14 82 Q10 73 19 70 Q30 67 33 77 Q24 84 14 82 Z M167 78 Q171 69 181 72 Q191 76 189 85 Q178 88 167 78 Z', '#8a6414')
      + face(101, 153, 13, 0, 17, 31),

    toys: () => {
      const b = '#d0935a', d = 'M156 118 Q134 152 156 186', e = 'M156 118 Q178 152 156 186';
      return C(156, 152, 34, '#ffffff', 0) + F(d + 'A34 34 0 0 1 156 118Z', BLUE) + F(e + 'A34 34 0 0 0 156 118Z', YELLOW) + C(156, 152, 34, 'none', 6, dk(BLUE))
        + fat('M56 140 Q32 134 22 112 M108 138 Q130 122 152 134', b, 19) + C(46, 34, 21, b) + C(130, 34, 21, b) + C(46, 34, 9, '#ffc2a0', 0) + C(130, 34, 9, '#ffc2a0', 0)
        + E(84, 148, 42, 40, b, 6) + E(84, 148, 24, 22, CREAM) + C(57, 173, 17, b) + C(57, 173, 7, CREAM, 0) + C(111, 173, 17, b) + C(111, 173, 7, CREAM, 0)
        + E(88, 70, 58, 52, b, 6) + E(88, 92, 29, 21, CREAM) + cheeks(88, 88, 45) + mildEyes(88, 65, 29, 14.5) + E(88, 83, 9, 6.5, INK) + smile(88, 94, 10, 5)
        + P('M86 128 L62 114 V142 Z M86 128 L110 114 V142 Z', RED, 5) + C(86, 128, 7, RED, 5);
    },

    transport: () => P('M8 142 V114 Q8 90 32 86 L46 83 L62 38 Q70 18 92 18 H124 Q146 18 154 36 L172 84 Q192 89 192 114 V142 Q192 156 178 156 H22 Q8 156 8 142 Z', RED)
      + P('M58 86 L73 42 Q78 32 90 32 H124 Q136 32 140 42 L158 86 Q160 92 152 92 H64 Q56 92 58 86 Z', '#d8f1ff', 5, dk(RED))
      + P('M191 104 Q174 104 174 115 Q174 126 191 126 Z', YELLOW, 5, dk(RED)) + cheeks(108, 112, 38, 9, RED) + eyes(108, 66, 19.5, 16) + smile(108, 109, 19)
      + [50, 150].map((x) => C(x, 157, 28, '#5a5470', 6, INK) + C(x, 157, 11, '#ffffff', 0)).join(''),

    /* the bowl itself holds the spoon */
    food: () => L('M54 46 q-9 -8 0 -16 t0 -15 M84 41 q-9 -8 0 -16 t0 -15 M114 46 q-9 -8 0 -16 t0 -15', '#c79a5a', 7)
      + P('M20 98 C14 72 34 60 50 64 C58 48 106 44 118 64 C138 58 154 74 146 98 Z', '#fff6e0', 6, '#c79a5a') + C(64, 70, 12, RED, 5) + C(92, 65, 12, PURPLE, 5) + C(112, 80, 11, RED, 5)
      + fat('M140 142 Q160 152 170 136', BLUE, 13) + fat('M174 72 V178', STEEL, 9) + E(174, 48, 17, 25, STEEL, 6) + E(174, 47, 8, 14, '#c3cde2')
      + E(82, 184, 36, 8, dk(BLUE)) + P('M14 100 H150 C150 156 124 186 82 186 C40 186 14 156 14 100 Z', BLUE) + R(8, 88, 148, 21, 10, '#7cc3ff', 6, dk(BLUE))
      + C(174, 134, 13, BLUE) + cheeks(82, 146, 42) + eyes(82, 131, 21, 16) + laugh(82, 152, 18, 22),

    emotions: () => C(136, 136, 54, '#5aa9ff') + eyes(142, 136, 18, 14) + L('M112 116 L125 109 M172 116 L159 109', INK, 5) + L('M130 169 Q142 157 154 169') + P('M166 150 Q181 170 166 177 Q151 170 166 150 Z', '#e6f7ff', 4, '#2a5f9c')
      + C(68, 68, 58, YELLOW) + cheeks(68, 78, 39) + happy(47, 58, 14) + happy(89, 58, 14) + laugh(68, 75, 25, 31),

    peekaboo: () => {
      const o = '#ffa94d', d = '#b8671b', box = '#5b8dff';
      return P('M46 74 L42 10 L92 38 Z M154 74 L158 10 L108 38 Z', o, 6, d) + F('M56 52 L54 29 L76 40 Z M144 52 L146 29 L124 40 Z', '#ffc2dc')
        + E(100, 88, 64, 58, o, 6, d) + L('M100 34 V49 M84 36 L87 47 M116 36 L113 47', d) + E(100, 106, 31, 24, '#fff3e0') + cheeks(100, 94, 47)
        + L('M46 94 L22 88 M46 103 L20 105 M154 94 L178 88 M154 103 L180 105', d, 4) + mildEyes(100, 74, 30, 16.5) + P('M90 90 Q100 84 110 90 Q108 98 100 100 Q92 98 90 90 Z', '#ff7d9c', 0) + L('M100 100 V104 M85 105 Q93 116 100 104 Q107 116 115 105', PLUM, 5)
        + R(26, 134, 148, 57, 12, box) + R(12, 120, 176, 28, 11, '#8fb2ff', 6, dk(box)) + E(58, 121, 19, 15, o, 6, d) + E(142, 121, 19, 15, o, 6, d) + L('M53 119 V128 M63 119 V128 M137 119 V128 M147 119 V128', d, 4)
        + F('M100 184 C80 170 86 156 100 164 C114 156 120 170 100 184 Z', '#d3e0ff');
    },

    bubbles: () => {
      const B = (x, y, r, c, s) => C(x, y, r, c, 6, s) + L(`M${x - r * 0.6} ${y} A${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.1} ${y - r * 0.6}`, '#ffffff', r * 0.22), k = '#1f78c2';
      return C(120, 78, 67, '#f4fdff', 6, k) + L('M69 72 A52 52 0 0 1 98 31', '#b5e6ff', 9) + face(120, 70, 20, 1, 25, 41)
        + C(52, 148, 41, '#f4fdff', 6, k) + face(52, 142, 12)
        + B(28, 74, 18, '#ffd9ec', '#d8609a') + B(140, 170, 19, '#d4f7da', '#3f9f58') + B(178, 152, 11, '#e3d9ff', PURPLE);
    },

    coloring: () => R(10, 10, 146, 180, 14, '#ffffff', 6, '#7f8db5')
      + G('translate(-4 -7) scale(1.12)', L('M78 62 Q76 40 62 34 M78 62 Q80 40 94 34', INK, 5) + P('M76 84 C64 42 22 44 24 76 Q26 98 50 101 C26 106 28 148 52 148 Q72 146 76 116 Z', PINK, 5, INK) + P('M80 84 C92 42 134 44 132 76 Q130 98 106 101 C130 106 128 148 104 148 Q84 146 80 116 Z', '#ffffff', 5, INK)
        + C(47, 76, 9, YELLOW, 0) + C(52, 125, 7, YELLOW, 0) + L('M89 90 L104 66 L97 90 L114 70 L108 91', PINK, 8) + E(78, 99, 7.5, 32, INK))
      + G('translate(119 91) rotate(-24)', crayon(PINK, 54, 98) + G('translate(0 67) rotate(12)', face(0, 0, 13, 0, 14, 19))),

    drawing: () => {
      const f = [[197, 60, PINK], [238, 84, ORANGE], [269, 94, YELLOW], [300, 86, GREEN], [332, 72, PURPLE]].map(([a, r, own]) => [a * Math.PI / 180, r, own]);
      const c = '#ffe0c2', k = '#b5764a', at = (r, a) => polar(82, 121, r, a), lines = (w, col) => f.map(([a, r]) => L(`M82 121 L${at(r, a)}`, col, w)).join('');
      return L('M16 184 Q42 172 70 183 T118 183 Q138 173 162 184', RED, 13) + lines(37, k) + C(82, 121, 43, c, 6, k) + lines(25, c) + C(82, 121, 40, c, 0) + f.map(([a, r, own]) => L(`M${at(r - (r < 65 ? 11 : 17), a)} L${at(r, a)}`, own, 25)).join('') + face(85, 117, 14.5, 0, 18, 29)
        + G('translate(168 186) rotate(6)', P('M-9 -76 L-7 -166 A7 7 0 0 1 7 -166 L9 -76 Z', YELLOW) + P('M-15 -60 C-30 -34 -16 -16 -6 0 Q0 5 6 0 C16 -16 30 -34 15 -60 Z', RED) + R(-17, -82, 34, 23, 5, '#dfe5f5', 6, '#6f7da3'));
    },

    /* two knobs like little arms, two holes: the face stays in the middle */
    puzzle: () => P('M56 24 H86 C94 30 76 36 76 46 C76 56 88 60 100 60 C112 60 124 56 124 46 C124 36 106 30 114 24 H144 Q156 24 156 36 V86 C162 94 168 76 177 76 C187 76 192 88 192 100 C192 112 187 124 177 124 C168 124 162 106 156 114 V164 Q156 176 144 176 H114 C106 170 124 164 124 154 C124 145 112 141 100 141 C88 141 76 145 76 154 C76 164 94 170 86 176 H56 Q44 176 44 164 V114 C38 106 32 124 23 124 C13 124 8 112 8 100 C8 88 13 76 23 76 C32 76 38 94 44 86 V36 Q44 24 56 24 Z', GREEN) + face(100, 91, 17, 0, 24, 38, GREEN),

    feeding: () => {
      const w = '#f8f3fc', o = '#8f7fb0', c = '#ff8a1f';
      return P('M50 74 C26 54 24 9 44 9 C66 9 76 38 76 68 Z M118 74 C142 54 144 9 124 9 C102 9 92 38 92 68 Z', w, 6, o) + F('M56 72 C42 48 38 21 46 21 C57 23 65 42 66 72 Z M112 72 C126 48 130 21 122 21 C111 23 103 42 102 72 Z', '#ffb3d3')
        + C(80, 126, 64, w, 6, o) + cheeks(80, 122, 49) + mildEyes(80, 99, 29, 16) + P('M71 113 Q80 107 89 113 Q88 121 80 122 Q72 121 71 113 Z', '#ff7d9c', 0)
        + E(80, 152, 28, 25, '#7a1f3d') + E(74, 168, 16, 7, '#ff7d9c') + F('M67 128 H93 V139 Q86 144 80 139 Q74 144 67 139 Z', '#ffffff') + L('M80 130 V139', '#cbbfe0', 2.5) + E(80, 152, 28, 25, 'none', 5, INK)
        + G('translate(78 158) rotate(-12)', P('M84 -4 Q88 -26 108 -26 Q106 -14 100 -8 Q114 -8 118 4 Q104 14 86 8 Z', GREEN) + P('M6 0 Q50 -24 78 -20 Q94 -14 94 2 Q92 18 76 22 Q48 24 6 6 Q2 3 6 0 Z', c) + L('M56 -18 L59 -7 M40 18 L42 9 M72 21 L72 11', dk(c), 5));
    },

    /* ---------- tabs: simple and bold ---------- */
    w_play: () => L('M100 164 Q84 173 99 180 Q110 185 104 192', dk(BLUE)) + P('M100 148 L84 167 Q100 172 116 167 Z', BLUE) + P('M100 9 C146 9 173 41 173 78 C173 121 136 154 100 154 C64 154 27 121 27 78 C27 41 54 9 100 9 Z', BLUE) + L('M46 62 Q52 39 72 28', '#bfe0ff', 9) + face(100, 76, 22, 1),

    w_art: () => {
      const wood = '#f2c48d', k = '#a8693a';
      return G('translate(182 14) rotate(24)', P('M-8 70 H8 L6 150 H-6 Z', YELLOW) + P('M-15 52 C-28 30 -14 14 -4 0 Q0 -4 4 0 C14 14 28 30 15 52 Z', RED) + R(-16, 48, 32, 24, 5, '#dfe5f5', 6, '#6f7da3'))
        + P('M86 36 C134 36 166 66 166 106 C166 130 146 128 136 136 C124 146 142 158 134 172 C126 186 104 190 86 190 C38 190 9 158 9 113 C9 68 38 36 86 36 Z', wood, 7, k)
        + C(34, 90, 13, RED, 0) + C(60, 62, 14, YELLOW, 0) + C(99, 58, 14, GREEN, 0) + C(134, 80, 14, BLUE, 0) + face(80, 117, 17.5, 1, 21.5, 36);
    },

    /* somebody small says "apple" */
    w_words: () => {
      const d = 'M145 28 Q126 54 145 80', e = 'M145 28 Q164 54 145 80';
      return P('M118 10 H170 Q191 10 191 31 V78 Q191 99 170 99 H164 Q158 124 132 140 Q142 118 138 99 H118 Q97 99 97 78 V31 Q97 10 118 10 Z', '#ffffff', 6, '#5f76ad')
        + C(145, 54, 26, '#ffffff', 0) + F(d + 'A26 26 0 0 1 145 28Z', RED) + F(e + 'A26 26 0 0 0 145 28Z', BLUE) + C(145, 54, 26, 'none', 5, '#46589a')
        + C(18, 138, 10, SKIN) + C(124, 138, 10, SKIN) + C(71, 134, 54, SKIN) + L('M68 80 C56 66 62 50 74 52 C86 55 82 70 73 67', '#7a4722', 7) + cheeks(71, 154, 39) + eyes(71, 127, 22, 18) + laugh(71, 151, 18, 24);
    },

    /* Grandfather Frost */
    w_newyear: () => {
      const wool = '#c3cbe6';
      return P('M100 92 C150 92 176 104 180 124 C186 152 160 194 100 194 C40 194 14 152 20 124 C24 104 50 92 100 92 Z', '#ffffff', 6, wool) + E(100, 106, 58, 42, SKIN, 6) + cheeks(100, 118, 42, 9) + eyes(100, 99, 23, 14)
        + P('M100 126 C84 116 60 120 52 138 C66 152 88 150 100 140 C112 150 134 152 148 138 C140 120 116 116 100 126 Z', '#ffffff', 5, wool) + E(100, 121, 12, 9, '#ff8a80', 5, '#c2453f') + laugh(100, 148, 14, 16, 4)
        + P('M32 74 C34 30 78 4 124 12 C150 16 168 30 172 48 Q158 42 150 46 Q166 58 168 74 Z', RED) + C(174, 56, 15, '#ffffff', 6, wool) + R(18, 60, 164, 32, 16, '#ffffff', 6, wool);
    },

    /* the clever owl with its book */
    w_learn: () => {
      const b = '#c98246', cap = '#5b4a9e';
      return P('M46 88 L40 48 L84 62 Z M154 88 L160 48 L116 62 Z', b) + P('M100 50 C146 50 170 84 170 122 C170 164 142 186 100 186 C58 186 30 164 30 122 C30 84 54 50 100 50 Z', b) + E(100, 140, 40, 42, CREAM)
        + P('M34 106 Q6 124 14 160 Q38 158 48 134 Z M166 106 Q194 124 186 160 Q162 158 152 134 Z', '#9a5d2a', 6, '#6b3f1c') + C(74, 95, 23, CREAM, 0) + C(126, 95, 23, CREAM, 0) + mildEyes(100, 95, 25, 17) + cheeks(100, 126, 42, 8) + P('M90 112 H110 L100 128 Z', ORANGE, 5)
        + P('M62 40 V56 Q100 74 138 56 V40 Z', cap) + P('M100 9 L176 35 L100 60 L24 35 Z', cap) + L('M168 37 V62', YELLOW, 7) + C(168, 68, 7, YELLOW, 4)
        + P('M100 156 Q74 142 42 148 V184 Q74 178 100 191 Q126 178 158 184 V148 Q126 142 100 156 Z', '#ffffff', 7, dk(RED)) + L('M100 156 V188', dk(RED), 5) + L('M58 160 Q74 159 86 164 M142 160 Q126 159 114 164', '#b9c4de', 5);
    },

    /* ---------- buttons ---------- */
    home: () => R(138, 20, 26, 60, 5, PURPLE) + R(34, 80, 132, 110, 14, YELLOW) + soft('M100 20 L180 90 H20 Z', RED, 8) + F('M100 84 C74 66 82 46 100 58 C118 46 126 66 100 84 Z', '#ffd9e2') + face(100, 130, 19),

    song: () => P('M126 20 Q126 10 134 10 Q142 10 143 20 C146 46 186 50 186 92 Q186 108 178 120 Q174 124 173 117 C172 88 156 80 143 76 V140 H124 Z', YELLOW, 6, '#a86a00') + G('rotate(-12 78 144)', E(78, 144, 66, 44, YELLOW, 6, '#a86a00'))
      + cheeks(76, 152, 45) + eyes(77, 132, 21.5, 17) + laugh(77, 153, 18, 24),

    /* ---------- songs of the choir ---------- */
    s_birthday: () => {
      const cream = '#fff6e0', flame = (x, y) => P(`M${x} ${y - 24} C${x + 11} ${y - 10} ${x + 10} ${y} ${x} ${y} C${x - 10} ${y} ${x - 11} ${y - 10} ${x} ${y - 24} Z`, YELLOW, 5, '#d97a00');
      return E(100, 184, 88, 10, '#dfe5f5', 6, '#8d9cc4') + [[62, BLUE], [100, GREEN], [138, PURPLE]].map(([x, c]) => R(x - 7, 40, 14, 40, 4, c, 5) + flame(x, 36)).join('')
        + R(24, 104, 152, 78, 16, PINK) + P(`M24 116 V96 Q24 72 48 72 H152 Q176 72 176 96 V116 ${'a12.7 15 0 0 1 -25.34 0 '.repeat(6)}Z`, cream, 6, '#c79a5a')
        + C(48, 90, 5, RED, 0) + C(152, 90, 5, BLUE, 0) + C(128, 84, 5, GREEN, 0) + C(74, 84, 5, ORANGE, 0) + face(100, 149, 14);
    },

    s_rain: () => [[44, 158], [82, 176], [120, 158], [158, 176]].map(([x, y]) => P(`M${x} ${y - 24} C${x + 15} ${y - 4} ${x + 13} ${y + 14} ${x} ${y + 14} C${x - 13} ${y + 14} ${x - 15} ${y - 4} ${x} ${y - 24} Z`, BLUE)).join('')
      + P('M50 128 C10 128 0 82 32 72 C28 34 74 20 98 42 C118 8 170 22 168 64 C200 72 198 128 156 128 Z', '#ffffff', 6, '#5b93c4') + face(100, 78, 18, 0, 23, 42),

    s_bus: () => R(8, 34, 184, 128, 24, YELLOW) + R(24, 50, 152, 52, 14, '#d8f1ff', 5, dk(YELLOW)) + L('M8 122 H34 M166 122 H192', RED, 11) + C(182, 142, 6, '#ffffff', 4, dk(YELLOW))
      + cheeks(100, 124, 52, 9) + eyes(100, 78, 26, 19) + laugh(100, 118, 20, 24) + [54, 146].map((x) => C(x, 164, 23, '#5a5470', 6, INK) + C(x, 164, 9, '#ffffff', 0)).join(''),

    s_star: () => soft(star(100, 106, 84, 54, 5), YELLOW, 9) + face(100, 100, 21, 1, 26, 47),

    s_lamb: () => {
      const wool = '#ffffff', w = '#9a8fb0', bumps = [...Array(11).keys()].map((i) => polar(100, 100, 66, i / 11 * 2 * Math.PI).split(' ')), skin = '#ffe0cf';
      return R(56, 158, 24, 34, 9, '#6b5f80') + R(120, 158, 24, 34, 9, '#6b5f80') + bumps.map(([x, y]) => C(x, y, 25, wool, 6, w)).join('') + C(100, 100, 72, wool, 0)
        + P('M50 88 Q20 72 14 94 Q22 116 52 106 Z M150 88 Q180 72 186 94 Q178 116 148 106 Z', skin, 6, '#c08a78') + E(100, 112, 50, 48, skin, 6, '#c08a78')
        + C(76, 62, 17, wool, 5, w) + C(124, 62, 17, wool, 5, w) + C(100, 54, 20, wool, 5, w) + F('M70 66 Q100 52 130 66 L122 74 H78 Z', wool) + face(100, 106, 16);
    },

    s_joy: () => soft('M100 174 C34 126 18 88 34 58 C52 30 86 36 100 62 C114 36 148 30 166 58 C182 88 166 126 100 174 Z', RED, 8) + face(100, 88, 21, 1, 27, 50, RED),

    gear: () => {
      let d = '';
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, k = [[62, -0.26], [82, -0.16], [82, 0.16], [62, 0.26]].map(([r, t]) => polar(100, 100, r, a + t)); d += `${i ? 'L' : 'M'}${k[0]} L${k[1]} L${k[2]} L${k[3]} `; }
      d += 'Z M68 100 A32 32 0 1 0 132 100 A32 32 0 1 0 68 100 Z';
      return L(d, dk(STEEL), 20) + P(d, STEEL, 8, STEEL).replace('<path', '<path fill-rule="evenodd"');
    },

    full: () => fat('M24 68 V24 H68 M28 28 L66 66 M132 24 H176 V68 M172 28 L134 66 M24 132 V176 H68 M28 172 L66 134 M176 132 V176 H132 M172 172 L134 134', STEEL, 19),

    unfull: () => fat('M68 24 V68 H24 M64 64 L26 26 M132 24 V68 H176 M136 64 L174 26 M68 176 V132 H24 M64 136 L26 174 M132 176 V132 H176 M136 136 L174 174', STEEL, 19),
  };
})();

const iconSVG = (id, ...args) => `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true">${ICONS[id](...args)}</svg>`;
