/* Ten kinds of transport for the memory game, in the style of the monsters.
   TRANSPORT_ART[id]() returns the inside of an <svg viewBox="0 0 200 200">.
   Plain script, loaded after icons.js: uses INK and the brushes of PEN. */
const TRANSPORT_ART = (() => {
  const { RED, ORANGE, YELLOW, GREEN, BLUE, PURPLE, PINK, STEEL, dk, P, L, F, C, E, R, G, fat, eyes, cheeks, smile, laugh, polar } = PEN;
  const GLASS = '#d8f1ff', RUBBER = '#5a5470', STEAM = '#9db0cf';

  const rosy = (x, y, dx, r = 9) => cheeks(x, y, dx, r, GREEN); // clean pink for blue, green and purple things
  const tyre = (x, y, r, hub = '#ffffff') => C(x, y, r, RUBBER, 6, INK) + C(x, y, r * 0.46, hub, 0) + C(x, y, r * 0.16, RUBBER, 0);
  const puffs = (list) => list.map(([x, y, r]) => C(x, y, r, '#ffffff', 5, STEAM)).join('') + list.map(([x, y, r]) => C(x, y, r - 2, '#ffffff', 0)).join(''); // one cloud: the outline goes round all of them

  return {
    car: () => {
      const d = 'M8 144 V116 Q8 92 32 87 L43 85 L60 42 Q69 20 92 20 H122 Q146 20 156 40 L175 86 Q193 92 193 116 V144 Q193 158 179 158 H22 Q8 158 8 144 Z';
      return F(d, RED) + F('M8 136 H193 V144 Q193 158 179 158 H22 Q8 158 8 144 Z', '#d8433f') + L('M21 115 Q22 104 34 100', '#ffb9ae', 8)
        + P('M56 86 L72 45 Q77 34 90 34 H122 Q136 34 141 45 L159 86 Q161 92 153 92 H62 Q54 92 56 86 Z', GLASS, 5, dk(RED))
        + P('M191 104 Q172 104 172 115 Q172 126 191 126 Z', YELLOW, 5, dk(RED)) + L(d, dk(RED)) + cheeks(107, 114, 40, 9.5, RED) + eyes(107, 67, 19.5, 17) + laugh(107, 109, 18, 21)
        + tyre(50, 160, 28) + tyre(150, 160, 28);
    },

    bus: () => {
      const d = 'M28 30 H164 Q183 30 186.5 48 C189 62 193 80 193 100 V146 Q193 158 181 158 H19 Q7 158 7 146 V51 Q7 30 28 30 Z', s = dk(YELLOW);
      return F(d, YELLOW) + F('M7 139 H193 V146 Q193 158 181 158 H19 Q7 158 7 146 Z', '#f5b51f') + L('M10 108 H35 M165 108 H190', RED, 11)
        + [19, 51, 83, 115].map((x) => R(x, 44, 24, 31, 7, GLASS, 5, s)).join('') + P('M154 44 H164 Q171 44 172 51 L175 68 Q176 75 169 75 H154 Q147 75 147 68 V51 Q147 44 154 44 Z', GLASS, 5, s)
        + P('M191 121 Q177 121 177 130 Q177 139 191 139 Z', '#ffffff', 5, s) + L(d, s)
        + cheeks(100, 124, 47, 9) + eyes(100, 102, 25, 18.5) + laugh(100, 125, 18, 21) + tyre(46, 166, 24) + tyre(154, 166, 24);
    },

    train: () => {
      const s = dk(BLUE), d = 'M66 78 H158 Q188 78 188 113 Q188 150 158 150 H66 Z', w = (x, y, r) => C(x, y, r, RED) + C(x, y, r * 0.5, YELLOW, 0);
      return puffs([[101, 25, 10], [116, 20, 14], [136, 24, 13], [150, 28, 10]]) + P('M139 82 L135 50 H169 L165 82 Z', STEEL) + R(129, 38, 46, 15, 7, YELLOW)
        + P('M94 82 V74 Q94 60 107 60 Q120 60 120 74 V82 Z', YELLOW)
        + F(d, BLUE) + F('M70 139 H180 Q172 150 158 150 H70 Z', '#1f7fdc') + L(d, s) + R(16, 46, 64, 106, 8, BLUE) + R(29, 62, 38, 36, 8, GLASS, 5, s) + R(9, 34, 78, 18, 8, RED)
        + rosy(134, 122, 38, 8) + eyes(134, 103, 23, 18) + laugh(134, 125, 15.5, 15)
        + P('M172 154 L191 188 H156 Z', YELLOW) + R(22, 148, 164, 13, 6, STEEL) + w(42, 162, 28) + w(100, 170, 20) + w(146, 170, 20) + L('M42 177 H146', dk(STEEL), 12) + L('M42 177 H146', '#e6ecf8', 4);
    },

    plane: () => {
      const s = '#2a6fb3', w = '#4fa9ff', body = 'M15 84 C12 74 20 69 31 71 C54 75 76 66 106 66 H138 C172 66 194 86 194 110 C194 134 170 150 132 150 H106 C62 150 27 124 15 84 Z';
      return G('translate(-.8 -7.7) scale(.98) rotate(-7 100 100)', P('M114 74 L95 44 Q89 33 100 33 H110 Q117 33 122 39 L148 74 Z', w, 6.2, s) + P('M28 80 L21 26 Q19 12 32 12 H41 Q50 12 54 20 L84 76 Z', w, 6.2, s) + F('M27 45 H63.5 L69.5 56 H28.5 Z', '#ffffff')
        + F(body, '#b9e0ff') + F('M22 101 C50 120 92 129 134 129 C162 129 184 122 193 112 C193 134 170 150 132 150 H106 C70 150 38 132 22 101 Z', '#ffffff') + L(body, s, 6.2)
        + P('M30 91 Q43 82 57 90 L36 111 Q30 117 22 117 H16 Q6 117 10 108 Z', w, 6.2, s) + C(83, 94, 7, '#ffffff', 5, s) + rosy(144, 120.5, 34, 7.5) + eyes(144, 98, 21, 17) + laugh(144, 122, 16, 18)
        + P('M66 136 Q90 122 120 136 L78 187 Q72 194 63 194 H47 Q34 194 39 183 Z', w, 6.2, s));
    },

    helicopter: () => {
      const s = dk(ORANGE), body = 'M120 64 C166 64 193 88 193 120 C193 152 166 171 126 171 C88 171 63 150 63 117 C63 86 86 64 120 64 Z', blade = 'M112 25 L22 20 Q8 20 8 30 Q8 40 22 40 L112 35 Z';
      return P('M84 92 L38 92 L30 71 Q28 65 22 65 H18 Q9 65 10 74 L15 105 Q17 114 26 116 L84 132 Z', ORANGE) + R(103, 38, 20, 34, 4, STEEL)
        + P(blade, STEEL) + P('M114 25 L180 20 Q193 20 193 30 Q193 40 180 40 L114 35 Z', STEEL) + R(97, 14, 32, 31, 11, YELLOW)
        + L('M100 160 L96 186 M154 160 L160 186', dk(STEEL), 10) + fat('M70 187 H170 Q185 187 188 174', STEEL, 4)
        + F(body, ORANGE) + F('M65 130 C78 146 98 152 126 152 C158 152 184 144 192 128 C190 156 162 171 126 171 C92 171 68 156 65 130 Z', '#f58416') + L(body, s)
        + P('M98 76 H134 C158 76 174 92 179 110 Q181 119 171 119 H96 Q85 119 85 108 V89 Q85 76 98 76 Z', GLASS, 5, s) + cheeks(130, 137, 41, 9) + eyes(127, 98, 19, 16) + laugh(130, 130, 18, 21)
        + G('rotate(20 20 84)', E(20, 68, 5.5, 13, '#dfe5f5', 5, dk(STEEL)) + E(20, 100, 5.5, 13, '#dfe5f5', 5, dk(STEEL))) + C(20, 84, 6, YELLOW, 5);
    },

    ship: () => {
      const t = '#19c2b2', s = '#0f7d74', w = '#6f86b3', wave = (y) => `M7 ${y} Q20.3 ${y - 9} 33.6 ${y} T60.1 ${y} T86.7 ${y} T113.3 ${y} T139.9 ${y} T166.4 ${y} T193 ${y}`;
      return puffs([[29, 26, 9], [41, 20, 12], [55, 23, 10], [66, 18, 9]]) + P('M71 46 L75 17 H101 L105 46 Z', RED) + F('M76.6 27 H99.4 L100.6 36 H75.4 Z', '#ffffff')
        + P('M147 22 L178 33 L147 45 Z', YELLOW, 5) + L('M146 70 V21', w, 7)
        + R(54, 42, 72, 32, 8, '#ffffff', 6, w) + R(32, 70, 126, 40, 8, '#ffffff', 6, w) + [66, 98].map((x) => R(x, 51, 16, 12, 4, '#7cc3ff', 4.5, dk(BLUE))).join('') + [58, 95, 132].map((x) => C(x, 87, 8, '#7cc3ff', 5, dk(BLUE))).join('')
        + P('M15 104 H185 Q194 104 192 113 C186 142 176 164 162 186 H38 C24 164 14 142 8 113 Q6 104 15 104 Z', t, 6, s) + rosy(100, 146, 47) + eyes(100, 128, 25, 17.5) + laugh(100, 149, 17, 17)
        + P(wave(178) + ' Q193 193 178 193 H22 Q7 193 7 178 Z', '#5fb4ff', 6, dk(BLUE));
    },

    bike: () => {
      const wheel = (x) => L([0, 1, 2].map((i) => `M${polar(x, 151, 30, i * Math.PI / 3 + 0.25)} L${polar(x, 151, -30, i * Math.PI / 3 + 0.25)}`).join(' '), '#b9c4de', 4) + C(x, 151, 33, 'none', 18, INK) + C(x, 151, 33, 'none', 7, RUBBER);
      const b = '#f2c48d', k = '#a8693a', bar = 'M118 58 L112 38 Q109 26 97 28 L86 31';
      return wheel(49) + wheel(151) + fat('M49 151 L82 92 M49 151 H99 L77 62 M83 90 L124 80 M99 151 L128 92 M151 151 L121 62', PINK, 7) + [49, 151].map((x) => C(x, 151, 6, YELLOW, 5)).join('')
        + L(bar, dk(STEEL), 15) + L(bar, STEEL, 5) + L('M88 30.5 L78 33', INK, 15)
        + P('M42 62 C38 49 50 44 62 48 C74 52 84 52 94 54 C103 56 102 64 94 66 C82 69 76 73 60 73 C50 73 44 70 42 62 Z', PURPLE) + L('M99 151 L112 170', dk(STEEL), 8) + L('M105 172 H121', INK, 10) + C(99, 151, 11, YELLOW)
        + P('M118 46 H192 L186 98 Q185 107 176 107 H134 Q125 107 124 98 Z', b, 6, k) + R(112, 34, 81, 15, 7.5, b, 6, k) + L([124, 137, 150, 163, 176].map((x) => `M${x} 44 l5 -5`).join(' '), k, 4)
        + cheeks(155, 90, 21, 5.5) + eyes(155, 70, 14.8, 12.6) + smile(155, 88, 10, 5);
    },

    tractor: () => {
      const s = dk(GREEN), ring = (a, b) => Array.from({ length: 14 }, (_, i) => `M${polar(56, 141, a, i / 7 * Math.PI)} L${polar(56, 141, b, i / 7 * Math.PI)}`).join(' ');
      return puffs([[150, 38, 8], [160, 28, 11], [173, 20, 11.5], [185, 27, 7.5]]) + fat('M150 86 V54', STEEL, 6) + P('M36 84 L44 28 H98 L107 84 Z', GLASS, 6, s) + L('M58 41 L54 60', '#ffffff', 8) + L('M94 84 L82 62 M73 67 L91 57', RUBBER, 6) + R(24, 11, 94, 19, 8, GREEN)
        + P('M36 82 H170 Q190 82 192 102 V142 Q192 154 180 154 H36 Z', GREEN) + P('M190 131 Q180 131 180 138.5 Q180 146 190 146 Z', YELLOW, 5, s) + L('M36 82 H170 Q190 82 192 102 V142 Q192 154 180 154 H60', s)
        + rosy(146, 123, 31, 7) + eyes(146, 104, 19, 15.5) + smile(146, 127, 13)
        + L(ring(40, 46), INK, 12) + C(56, 141, 43, RUBBER, 6, INK) + C(56, 141, 23, YELLOW) + C(56, 141, 7, '#b88000', 0) + C(158, 169, 22, RUBBER, 6, INK) + C(158, 169, 10, YELLOW, 0);
    },

    firetruck: () => {
      const r = '#ea3f42', s = dk(r), rungs = [20, 43, 66, 89, 112].map((x) => ` M${x} -10 V10`).join(''), rails = 'M0 -10 H126 M0 10 H126', cab = 'M97 158 V73 Q97 59 111 59 H169 Q180 59 183 70 L193 108 V148 Q193 158 183 158 Z';
      return P('M144 62 V53 Q144 37 159 37 Q174 37 174 53 V62 Z', BLUE) + L('M154 50 Q155 46 159 46', '#bfe0ff', 5) + G('translate(27 82) rotate(-31)', L(rails + rungs, dk(STEEL), 12) + L(rungs + rails, '#e6ecf8', 4)) + P('M12 92 Q12 67 34 67 Q56 67 56 92 Z', YELLOW)
        + R(7, 88, 112, 70, 10, r) + F('M10 134 H97 V142 H10 Z', '#ffffff') + [15, 55].map((x) => R(x, 99, 31, 24, 5, '#dfe5f5', 5, s) + L(`M${x + 9} 111 h13`, STEEL, 5)).join('')
        + F(cab, r) + P('M105 100 V77 Q105 68 114 68 H167 Q174 68 176 75 L183 100 Q185 107 178 107 H112 Q105 107 105 100 Z', GLASS, 5, s) + P('M191 129 Q179 129 179 137.5 Q179 146 191 146 Z', YELLOW, 5, s) + L(cab, s)
        + cheeks(143, 122, 30, 7.5, RED) + eyes(142, 87.5, 16.4, 14) + laugh(143, 116, 15, 15.5) + tyre(47, 165, 24.5) + tyre(147, 165, 24.5);
    },

    rocket: () => {
      const s = '#5a4593', body = 'M100 6 C138 28 158 60 158 98 C158 120 152 136 144 150 H56 C48 136 42 120 42 98 C42 60 62 28 100 6 Z';
      return G('translate(4 3.4) scale(.96)', P('M70 156 C62 168 64 178 72 189 Q80 186 85 180 Q91 190 100 196 Q109 190 115 180 Q120 186 128 189 C136 178 138 168 130 156 Z', ORANGE) + F('M84 158 C80 170 88 178 100 187 C112 178 120 170 116 158 Z', YELLOW)
        + P('M46 98 C20 106 5 132 9 170 Q32 156 62 150 Z M154 98 C180 106 195 132 191 170 Q168 156 138 150 Z', PURPLE)
        + F(body, '#ffffff') + F('M100 6 C122 19 138 36 148 58 Q100 30 52 58 C62 36 78 19 100 6 Z', PURPLE) + L(body, s) + R(68, 148, 64, 13, 6, STEEL)
        + C(100, 80, 43, YELLOW, 5) + C(100, 80, 37.5, GLASS, 0) + eyes(100, 80, 17.6, 15.2) + cheeks(100, 132, 32, 8) + smile(100, 131, 14));
    },
  };
})();
