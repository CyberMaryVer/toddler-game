/* Characters and drawings for the play and art games: ten animals built like monsterSVG(), hiding
   places, colouring pages, jigsaw pieces - and the small helpers those games share.
   Loaded after monsters.js and before app.js; app.js helpers are only used at run time. */
'use strict';

/* ---------- animals ---------- */
const whiskers = `<path d="M40 138 L6 130 M40 148 L6 152 M160 138 L194 130 M160 148 L194 152" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
const muzzle = (fill, rx = 44, ry = 34) => `<ellipse cx="100" cy="150" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
const nose = (fill) => `<path d="M86 122 Q100 114 114 122 Q112 136 100 138 Q88 136 86 122 Z" fill="${fill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
const catMouth = `<path d="M100 138 V146 M78 148 Q89 162 100 146 Q111 162 122 148" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
const wideMouth = (y) => `<path d="M66 ${y} Q100 ${y + 30} 134 ${y}" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
const openMouth = (y = 160) => `<ellipse cx="100" cy="${y}" rx="26" ry="24" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/><ellipse cx="100" cy="${y + 13}" rx="15" ry="8" fill="#ff7d9c"/>`;

/* back = behind the body, face = over the body and under the eyes, front = over the eyes;
   lips = where the mouth is, if not in the usual place (x y scale) */
const CRITTERS = {
  cow: { color: '#ffffff', dark: '#8d8399', belly: 0,
    back: `<path d="M62 54 Q38 44 42 14 Q60 18 84 44 Z M138 54 Q162 44 158 14 Q140 18 116 44 Z" fill="#ffe3a3" stroke="#8d8399" stroke-width="5" stroke-linejoin="round"/>
      <path d="M44 74 Q8 46 -2 70 Q2 98 38 96 Z M156 74 Q192 46 202 70 Q198 98 162 96 Z" fill="#ffb3c7" stroke="#8d8399" stroke-width="5" stroke-linejoin="round"/>`,
    face: `<path d="M104 46 C140 44 168 74 171 108 C160 126 128 124 112 108 C98 92 94 62 104 46 Z" fill="#5a4a55"/><path d="M30 146 Q52 140 56 160 Q58 182 44 176 Q32 164 30 146 Z" fill="#5a4a55"/>`,
    front: `${muzzle('#ffb3c7', 50, 35)}<ellipse cx="80" cy="134" rx="6" ry="8" fill="#b3506e"/><ellipse cx="120" cy="134" rx="6" ry="8" fill="#b3506e"/>`,
    mouth: wideMouth(154), open: openMouth(162) },
  horse: { color: '#c07a43', dark: '#7a4722',
    back: `<path d="M54 62 Q44 26 62 0 Q82 20 84 50 Z M146 62 Q156 26 138 0 Q118 20 116 50 Z" fill="#c07a43" stroke="#7a4722" stroke-width="5" stroke-linejoin="round"/>`,
    face: `<path d="M76 46 Q70 14 100 8 Q134 12 126 46 Q128 74 108 86 Q112 66 98 72 Q100 60 86 64 Q90 54 76 46 Z" fill="#5c3218"/>`,
    front: `${muzzle('#f0cfa6', 50, 36)}<ellipse cx="80" cy="134" rx="6" ry="8" fill="#7a4722"/><ellipse cx="120" cy="134" rx="6" ry="8" fill="#7a4722"/>`,
    mouth: wideMouth(154), open: openMouth(162) },
  cat: { color: '#ffa94d', dark: '#b8671b',
    back: `<path d="M40 86 L34 14 L92 46 Z M160 86 L166 14 L108 46 Z" fill="#ffa94d" stroke="#b8671b" stroke-width="6" stroke-linejoin="round"/><path d="M52 62 L48 34 L74 48 Z M148 62 L152 34 L126 48 Z" fill="#ffc2dc"/>`,
    face: `<path d="M100 46 V68 M80 48 L84 64 M120 48 L116 64" stroke="#b8671b" stroke-width="7" stroke-linecap="round" fill="none"/>`,
    front: `${muzzle('#fff3e0')}${whiskers}${nose('#ff7d9c')}`, mouth: catMouth, open: openMouth() },
  dog: { color: '#d59a5f', dark: '#8a5429',
    back: '',
    face: `<circle cx="128" cy="94" r="31" fill="#a8693a"/>`,
    front: `<path d="M58 52 Q14 44 6 92 Q4 132 30 130 Q48 124 46 92 Q48 70 62 58 Z M142 52 Q186 44 194 92 Q196 132 170 130 Q152 124 154 92 Q152 70 138 58 Z" fill="#8a5429" stroke="#5c3518" stroke-width="5" stroke-linejoin="round"/>
      ${muzzle('#fff3e0')}${nose('#3b2c3a')}`,
    mouth: `<path d="M90 152 h20 v14 q-10 14 -20 0 z" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/>${catMouth}`, open: openMouth() },
  frog: { color: '#7ccf4c', dark: '#3f8a2a', lips: '100 136 1.15', eyes: [[58, 44, 22], [142, 44, 22]],
    back: `<g fill="#7ccf4c" stroke="#3f8a2a" stroke-width="6"><circle cx="58" cy="46" r="34"/><circle cx="142" cy="46" r="34"/></g>`,
    face: `<ellipse cx="100" cy="160" rx="52" ry="32" fill="#d9f5b8"/><circle cx="90" cy="98" r="3.5" fill="#3f8a2a"/><circle cx="110" cy="98" r="3.5" fill="#3f8a2a"/>`,
    front: '', mouth: `<path d="M44 116 Q100 164 156 116" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, open: `<ellipse cx="100" cy="138" rx="38" ry="27" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/><ellipse cx="100" cy="153" rx="22" ry="9" fill="#ff7d9c"/>` },
  monkey: { color: '#a5714a', dark: '#6b4428', eyes: [[76, 100, 17], [124, 100, 17]],
    back: `<g stroke="#6b4428" stroke-width="6"><circle cx="22" cy="98" r="25" fill="#a5714a"/><circle cx="178" cy="98" r="25" fill="#a5714a"/></g><circle cx="20" cy="98" r="12" fill="#ffd9b0"/><circle cx="180" cy="98" r="12" fill="#ffd9b0"/><path d="M84 46 Q82 20 100 12 Q98 26 112 22 Q108 34 116 46 Z" fill="#6b4428"/>`,
    face: `<path d="M100 82 C78 62 44 74 44 106 C44 124 52 130 50 146 C50 176 76 188 100 188 C124 188 150 176 150 146 C148 130 156 124 156 106 C156 74 122 62 100 82 Z" fill="#ffd9b0"/>`,
    front: `<circle cx="93" cy="130" r="3.5" fill="#6b4428"/><circle cx="107" cy="130" r="3.5" fill="#6b4428"/>`, mouth: wideMouth(146), open: openMouth(160) },
  elephant: { color: '#8fb8e6', dark: '#4f79ad', lips: '74 162 .72', eyes: [[66, 90, 17], [134, 90, 17]],
    back: `<path d="M46 62 C4 30 -14 74 -2 112 C6 140 32 142 44 122 Z M154 62 C196 30 214 74 202 112 C194 140 168 142 156 122 Z" fill="#8fb8e6" stroke="#4f79ad" stroke-width="6" stroke-linejoin="round"/><path d="M36 74 C12 60 4 84 12 106 C18 122 30 122 38 112 Z M164 74 C188 60 196 84 188 106 C182 122 170 122 162 112 Z" fill="#ffc2dc"/>`,
    face: '',
    front: `<path d="M106 112 C104 140 116 156 136 154 C152 152 157 140 153 128" fill="none" stroke="#4f79ad" stroke-width="33" stroke-linecap="round"/><path d="M106 112 C104 140 116 156 136 154 C152 152 157 140 153 128" fill="none" stroke="#a5c8ee" stroke-width="22" stroke-linecap="round"/><path d="M97 124 q9 4 17 -1 M101 139 q10 0 15 -8" fill="none" stroke="#4f79ad" stroke-width="4" stroke-linecap="round"/>`,
    mouth: `<path d="M56 146 Q68 174 98 172" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`, open: `<ellipse cx="78" cy="160" rx="24" ry="22" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/><ellipse cx="78" cy="172" rx="14" ry="7" fill="#ff7d9c"/>` },
  mouse: { color: '#c3bfd6', dark: '#7c7796',
    back: `<g stroke="#7c7796" stroke-width="6"><circle cx="38" cy="42" r="36" fill="#c3bfd6"/><circle cx="162" cy="42" r="36" fill="#c3bfd6"/></g><circle cx="38" cy="42" r="20" fill="#ffc2dc"/><circle cx="162" cy="42" r="20" fill="#ffc2dc"/>`,
    face: '', front: `${muzzle('#efedf7', 38, 30)}${whiskers}<circle cx="100" cy="128" r="10" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/>`,
    mouth: `<path d="M91 152 h18 v14 h-18 z M100 152 v14" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${catMouth}`, open: openMouth() },
  rabbit: { color: '#f6f0fa', dark: '#9d8fb3',
    back: `<path d="M62 60 C34 40 34 -22 56 -22 C80 -22 90 20 88 52 Z M138 60 C166 40 166 -22 144 -22 C120 -22 110 20 112 52 Z" fill="#f6f0fa" stroke="#9d8fb3" stroke-width="6" stroke-linejoin="round"/><path d="M62 40 C50 20 50 -8 58 -8 C70 -6 76 20 76 42 Z M138 40 C150 20 150 -8 142 -8 C130 -6 124 20 124 42 Z" fill="#ffc2dc"/>`,
    face: '', front: `${muzzle('#ffffff')}${whiskers}<path d="M90 124 Q100 118 110 124 Q108 134 100 136 Q92 134 90 124 Z" fill="#ff7d9c" stroke="${INK}" stroke-width="4"/>`,
    mouth: `<path d="M90 152 h20 v15 h-20 z M100 152 v15" fill="#fff" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>${catMouth}`, open: openMouth() },
  bee: { color: '#ffd23e', dark: '#a87a00', lips: '100 131 .8',
    back: `<g fill="#d8f1ff" stroke="#7fb4d6" stroke-width="5"><ellipse cx="28" cy="70" rx="40" ry="26" transform="rotate(28 28 70)"/><ellipse cx="172" cy="70" rx="40" ry="26" transform="rotate(-28 172 70)"/></g><path d="M80 50 Q76 20 58 8 M120 50 Q124 20 142 8" fill="none" stroke="#5a4326" stroke-width="7" stroke-linecap="round"/><circle cx="56" cy="4" r="11" fill="#5a4326"/><circle cx="144" cy="4" r="11" fill="#5a4326"/>`,
    face: `<path d="M27 146 Q100 176 173 146 Q168 166 156 178 Q100 200 44 178 Q32 166 27 146 Z" fill="#5a4326"/>`,
    front: '', mouth: wideMouth(118), open: `<ellipse cx="100" cy="134" rx="24" ry="20" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/><ellipse cx="100" cy="144" rx="13" ry="7" fill="#ff7d9c"/>` },
};

function critterSVG(key) {
  const c = CRITTERS[key];
  const eyes = c.eyes || [[70, 94, 19], [130, 94, 19]];
  return `<svg class="monster critter" viewBox="-6 -26 212 246" ${faceData(eyes, c.lips || '100 162 .9')} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="66" cy="203" rx="25" ry="12" fill="${c.dark}"/><ellipse cx="134" cy="203" rx="25" ry="12" fill="${c.dark}"/>
    <path d="M50 134 Q10 136 8 172 M150 134 Q190 136 192 172" fill="none" stroke="${c.dark}" stroke-width="17" stroke-linecap="round"/>
    ${c.back}
    <path d="${MONSTER_BODIES[0]}" fill="${c.color}" stroke="${c.dark}" stroke-width="6" stroke-linejoin="round"/>
    ${c.face}
    <g fill="#ff4f7b" opacity=".35"><circle cx="46" cy="126" r="10"/><circle cx="154" cy="126" r="10"/></g>
    <g class="m-eyes">${drawEyes(eyes)}</g>
    ${c.front}
    <g class="m-mouth">${c.mouth}</g><g class="m-sing">${c.open}</g></svg>`;
}

/* ---------- peekaboo hiding places, 150x200, preserveAspectRatio="xMidYMid slice" ---------- */
const hideSVG = (inner) => `<svg viewBox="0 0 150 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${inner}</svg>`;
/* friendly face of a hiding place, centred on (75, y) */
const hideFace = (y = 126) => `<g transform="translate(75 ${y}) scale(.74) translate(-100 -110)">
  <g fill="#ff4f7b" opacity=".4"><circle cx="52" cy="128" r="10"/><circle cx="148" cy="128" r="10"/></g>
  ${monsterEye(76, 98, 21)}${monsterEye(124, 98, 21)}
  <g class="m-mouth"><path d="M80 132 Q100 152 120 132" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>
  <g class="m-sing"><ellipse cx="100" cy="142" rx="17" ry="15" fill="#7a1f3d" stroke="${INK}" stroke-width="5"/><ellipse cx="100" cy="150" rx="10" ry="5" fill="#ff7d9c"/></g></g>`;
const EGG = 'M15 102 C17 68 40 22 75 22 C110 22 133 68 135 102 L120 92 L105 106 L90 92 L75 106 L60 92 L45 106 L30 92 Z';
const EGG2 = 'M15 102 L30 92 L45 106 L60 92 L75 106 L90 92 L105 106 L120 92 L135 102 C137 150 112 182 75 182 C38 182 13 150 15 102 Z';
const BUSH_L = 'M81 230 H-30 V84 C-26 62 -6 54 8 60 C8 36 34 24 50 36 C56 23 66 19 75 19 H81';
const CURTAIN_L = 'M-20 -30 H79 V230 H-20 Z';
const CLOUD_L = 'M81 28 H75 C54 28 38 38 36 54 C12 50 -2 72 8 90 C-12 102 -6 136 16 138 C22 160 50 166 62 152 C66 158 70 160 75 160 H81';

const HIDES = [
  { id: 'gift', way: 'updown', sky: '#ffd3e4', faceY: 136,
    a: `<path d="M75 60 C52 20 20 26 26 46 C30 60 56 62 75 60 C98 20 130 26 124 46 C120 60 94 62 75 60 Z" fill="#ffd93d" stroke="#d29a00" stroke-width="5" stroke-linejoin="round"/>
        <rect x="8" y="58" width="134" height="34" rx="9" fill="#ff6fa8" stroke="#c23d74" stroke-width="5"/><rect x="63" y="58" width="24" height="34" fill="#ffd93d" stroke="#d29a00" stroke-width="4"/>`,
    b: `<path d="M17 88 H133 V172 Q133 182 123 182 H27 Q17 182 17 172 Z" fill="#ff8fbd" stroke="#c23d74" stroke-width="5"/><g fill="#ffd3e4"><circle cx="34" cy="166" r="6"/><circle cx="116" cy="166" r="6"/><circle cx="32" cy="106" r="6"/><circle cx="118" cy="106" r="6"/></g>` },
  { id: 'bush', way: 'apart', sky: '#c9ecff', faceY: 122,
    a: `<path d="${BUSH_L}" fill="#5fc75a" stroke="#2f8a3a" stroke-width="6" stroke-linejoin="round"/>
        <path d="M4 96 q10 -13 20 0 M10 172 q12 -14 24 0" fill="none" stroke="#2f8a3a" stroke-width="5" stroke-linecap="round"/>
        <g fill="#ff6b6b" stroke="#b83232" stroke-width="3"><circle cx="16" cy="146" r="8"/><circle cx="48" cy="62" r="8"/><circle cx="50" cy="176" r="8"/></g>`,
    b: 'mirror' },
  { id: 'egg', way: 'updown', sky: '#fff0b8', faceY: 138,
    a: `<path d="${EGG}" fill="#fffaf0" stroke="#c9a45c" stroke-width="6" stroke-linejoin="round"/><g fill="#8fd3ff"><circle cx="58" cy="54" r="10"/><circle cx="98" cy="66" r="12"/></g><circle cx="42" cy="80" r="7" fill="#ffb0cf"/>`,
    b: `<path d="M-20 176 Q75 150 170 176 V240 H-20 Z" fill="#e0b568"/><path d="${EGG2}" fill="#fffaf0" stroke="#c9a45c" stroke-width="6" stroke-linejoin="round"/><path d="M2 184 L40 172 M24 192 L70 178 M148 184 L110 172 M126 192 L80 180" stroke="#a87a2e" stroke-width="6" stroke-linecap="round"/>` },
  { id: 'door', way: 'swing', sky: '#c98a55', faceY: 124,
    a: `<rect x="-20" y="-30" width="190" height="260" fill="#c98a55"/><path d="M18 -30 V230 M132 -30 V230 M75 -30 V20 M75 178 V230" stroke="#9a6234" stroke-width="5"/>
        <path d="M75 82 C44 62 48 32 66 34 C72 35 75 42 75 42 C75 42 78 35 84 34 C102 32 106 62 75 82 Z" fill="#ff6b8b" stroke="#b8385a" stroke-width="5" stroke-linejoin="round"/>
        <circle cx="116" cy="162" r="10" fill="#ffd93d" stroke="#a87a00" stroke-width="4"/>` },
  { id: 'curtain', way: 'gather', sky: '#9a7bff', faceY: 116,
    a: `<path d="${CURTAIN_L}" fill="#9a7bff"/><path d="M4 -30 V230 M30 -30 V230" stroke="#8463ee" stroke-width="8"/><path d="M56 -30 V66 M56 166 V230 M75 -30 V62 M75 170 V230" stroke="#8463ee" stroke-width="8"/><path d="M-20 -30 H79 V26 Q66 40 53 26 Q40 40 27 26 Q14 40 1 26 Q-10 38 -20 26 Z" fill="#ffd93d" stroke="#d29a00" stroke-width="4"/>`,
    b: 'mirror' },
  { id: 'cloud', way: 'apart', sky: '#8fd0ff', faceY: 110,
    a: `<path d="${CLOUD_L}" fill="#ffffff" stroke="#7fb4dc" stroke-width="6" stroke-linejoin="round"/><g fill="#ffd93d"><circle cx="20" cy="24" r="5"/><circle cx="58" cy="182" r="5"/></g>`,
    b: 'mirror' },
];
/* ---------- colouring pages: every region is one closed path, 200x160 ---------- */
const eyeS = (x, y, r = 9) => `<g class="m-eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><g class="m-pupil"><circle cx="${x}" cy="${y + 1}" r="${r * 0.55}" fill="${INK}"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.15}" r="${r * 0.2}" fill="#fff"/></g></g>`;
const smileS = (x, y, w = 12) => `<g class="m-mouth"><path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>
  <g class="m-sing"><path d="M${x - w} ${y - 2} H${x + w} Q${x + w - 1} ${y + w * 1.2} ${x} ${y + w * 1.2} Q${x - w + 1} ${y + w * 1.2} ${x - w} ${y - 2} Z" fill="#7a1f3d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y + w * 0.85}" rx="${w * 0.5}" ry="${w * 0.26}" fill="#ff7d9c"/></g>`;
const ring = (x, y, r) => `M${x - r} ${y} A${r} ${r} 0 1 1 ${x + r} ${y} A${r} ${r} 0 1 1 ${x - r} ${y} Z`;
const PICS = {
  monster: { done: 'giggle',
    regions: {
      ground: 'M-400 140 H4 Q100 122 196 140 H600 V330 H-400 Z',
      hornL: 'M60 46 C42 38 34 18 40 3 C58 6 74 16 86 32 Z', hornR: 'M140 46 C158 38 166 18 160 3 C142 6 126 16 114 32 Z',
      armL: 'M52 74 C22 72 4 92 8 116 C12 130 32 128 33 114 C34 104 40 100 52 100 Z', armR: 'M148 74 C178 72 196 92 192 116 C188 130 168 128 167 114 C166 104 160 100 148 100 Z',
      body: 'M100 26 C140 26 158 54 158 86 C158 122 136 144 100 144 C64 144 42 122 42 86 C42 54 60 26 100 26 Z',
      belly: 'M68 122 C68 100 132 100 132 122 C132 136 120 144 100 144 C80 144 68 136 68 122 Z',
    }, face: () => { // the child's own eyes and mouth
      const m = myMonster();
      return `<g transform="translate(36 -7) scale(.64)">${drawEyes(MONSTER_EYES[m.eyes])}<g class="m-mouth">${MONSTER_MOUTHS[m.mouth]}</g><g class="m-sing">${MONSTER_SING}</g></g>`;
    } },
  cat: { sound: 'cat',
    regions: {
      ground: 'M-400 148 H600 V330 H-400 Z',
      tail: 'M134 136 C172 140 194 112 184 82 C178 66 154 72 158 90 C162 104 152 110 134 108 Z',
      body: 'M60 154 C46 116 66 84 100 84 C134 84 154 116 140 154 Z',
      belly: ring(100, 130, 20),
      earL: 'M46 66 L32 3 L98 30 Z', earR: 'M154 66 L168 3 L102 30 Z',
      head: 'M48 66 C48 44 72 32 100 32 C128 32 152 44 152 66 C152 88 128 100 100 100 C72 100 48 88 48 66 Z',
      ball: ring(26, 131, 23),
    }, lines: 'M12 122 Q28 132 44 118 M10 136 Q28 146 46 134 M50 76 L26 72 M52 84 L28 88 M150 76 L174 72 M148 84 L172 88',
    face: () => eyeS(78, 60, 11) + eyeS(122, 60, 11) + `<path d="M93 70 Q100 66 107 70 Q105 77 100 78 Q95 77 93 70 Z" fill="${INK}"/>` + smileS(100, 84, 9) },
  fish: { done: 'bubbles',
    regions: {
      ground: 'M-400 138 H4 Q54 124 104 137 Q152 149 196 134 H600 V330 H-400 Z',
      tail: 'M140 80 L190 40 Q174 80 190 120 Z',
      fin: 'M66 44 C74 14 104 2 128 12 Q118 30 124 50 Z',
      back: 'M26 80 A62 44 0 1 1 150 80 A62 44 0 1 1 26 80 Z',
      middle: 'M112 39.4 A62 44 0 1 0 112 120.6 Q128 80 112 39.4 Z',
      head: 'M72 37.6 A62 44 0 0 0 72 122.4 Q90 80 72 37.6 Z',
      bubble: ring(24, 24, 18),
    }, lines: 'M14 20 Q16 13 23 12', face: () => eyeS(54, 70, 12) + smileS(46, 92, 9) },
  car: { done: 'beep',
    regions: {
      ground: 'M-400 130 H600 V330 H-400 Z',
      sun: ring(24, 26, 19),
      body: 'M10 122 V94 Q10 76 32 73 L48 70 L62 32 Q66 22 78 22 H128 Q140 22 146 32 L168 70 L180 74 Q192 78 192 94 V122 Q192 128 186 128 H16 Q10 128 10 122 Z',
      window1: 'M62 68 L73 38 Q75 33 81 33 H98 V68 Z', window2: 'M107 68 V33 H126 Q133 33 137 39 L154 68 Z',
      wheel1: ring(50, 128, 22), wheel2: ring(150, 128, 22),
    }, lines: ring(50, 128, 7) + ' ' + ring(150, 128, 7), face: () => eyeS(86, 86, 10) + eyeS(114, 86, 10) + smileS(100, 102, 13) },
  house: { done: 'door',
    regions: {
      sun: ring(26, 26, 19),
      ground: 'M-400 126 H600 V330 H-400 Z',
      trunk: 'M153 92 H183 V140 H153 Z', crown: ring(168, 74, 28),
      wall: 'M30 72 H134 V140 H30 Z', roof: 'M14 76 L82 10 L150 76 Z',
      window1: 'M34 82 H65 V113 H34 Z', window2: 'M99 82 H130 V113 H99 Z',
      door: 'M66 140 V122 Q66 106 82 106 Q98 106 98 122 V140 Z',
    }, lines: 'M91 124 v4', face: () => eyeS(49.5, 97, 9) + eyeS(114.5, 97, 9) },
  flower: { done: 'giggle',
    regions: {
      ground: 'M-400 146 H600 V330 H-400 Z',
      sun: ring(174, 24, 19),
      leaf1: 'M98 122 C82 84 38 80 22 104 C38 138 84 136 98 122 Z', leaf2: 'M102 122 C118 84 162 80 178 104 C162 138 116 136 102 122 Z',
      petal1: ring(100, 24, 21), petal2: ring(132, 47, 21), petal3: ring(120, 84, 21), petal4: ring(80, 84, 21), petal5: ring(68, 47, 21),
      middle: ring(100, 57, 24),
      pot: 'M66 118 H134 L125 150 Q123 157 116 157 H84 Q77 157 75 150 Z',
    }, face: () => eyeS(91, 53, 8) + eyeS(109, 53, 8) + smileS(100, 67, 9) },
};
function pictureSVG(p, fills = {}) {
  return `<svg class="cpic" viewBox="0 0 200 ${p.high || 160}" xmlns="http://www.w3.org/2000/svg" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
    <path class="region" data-r="sky" d="M-400 -170 H600 V380 H-400 Z" stroke="none" fill="${fills.sky || '#fff'}"/>
    ${Object.entries(p.regions).map(([r, d]) => `<path class="region" data-r="${r}" d="${d}" fill="${fills[r] || '#fff'}"/>`).join('')}
    <g pointer-events="none">${p.lines ? `<path d="${p.lines}" fill="none"/>` : ''}<g stroke="none">${p.face()}</g></g></svg>`;
}
const SPONGE = `<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M14 34 Q12 22 24 22 L80 18 Q92 18 91 30 L89 58 Q88 68 78 68 L22 70 Q12 70 12 60 Z" fill="#ffd93d" stroke="#c99700" stroke-width="5" stroke-linejoin="round"/>
  <g fill="#eab308"><circle cx="30" cy="36" r="5"/><circle cx="72" cy="32" r="4"/><circle cx="80" cy="54" r="5"/><circle cx="26" cy="58" r="4"/></g>
  <g fill="${INK}"><circle cx="42" cy="42" r="5"/><circle cx="62" cy="41" r="5"/></g><path d="M44 53 Q52 60 60 52" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
  <g fill="#fff" stroke="#7cc3ea" stroke-width="3"><circle cx="16" cy="18" r="9"/><circle cx="32" cy="9" r="6"/><circle cx="88" cy="12" r="7"/></g></svg>`;
const WAND = (ring = '#ffd93d') => `<path d="M192 166 L206 96" stroke="#ff6fa8" stroke-width="9" stroke-linecap="round"/><circle cx="210" cy="66" r="27" fill="rgba(200,240,255,.55)" stroke="${ring}" stroke-width="9"/>`;
const PUFF = `<g class="m-puff"><g fill="#ff4f7b" opacity=".45"><circle cx="46" cy="136" r="19"/><circle cx="154" cy="136" r="19"/></g></g>`;
/* the back of a card: a monster asleep; the card itself carries the colour */
const sleeperSVG = (color) => `<svg viewBox="0 -23 200 200" aria-hidden="true">
  <path d="M42 54 Q30 34 38 12 Q58 20 74 44 Z M158 54 Q170 34 162 12 Q142 20 126 44 Z" fill="#fff0c2" stroke="${shade(color, 0.66)}" stroke-width="5" stroke-linejoin="round"/>
  <g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"><path d="M44 96 Q64 114 84 96 M116 96 Q136 114 156 96 M82 134 Q100 150 118 134"/></g>
  <g fill="#ff4f7b" opacity=".35"><circle cx="42" cy="124" r="13"/><circle cx="158" cy="124" r="13"/></g></svg>`;

/* ---------- a drawing as an image for canvas: page CSS does not reach inside, so hidden parts go ---------- */
function svgImage(svg, w, h) {
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
    svg.replace(/<g class="m-sing">[\s\S]*?<\/g>/g, '').replace('<svg ', `<svg width="${w}" height="${h}" `));
  return img;
}
/* square jigsaw picture: somebody on a meadow. The live copy sits at left 10%, top 3.33%, 80% x 93.33% */
const sceneSVG = (who) => `<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg"><rect width="300" height="300" fill="#ffe28a"/><rect y="235" width="300" height="65" fill="#a5e07e"/>${
  who.replace('<svg ', '<svg style="overflow:visible" x="30" y="10" width="240" height="280" ')}</svg>`;

/* ---------- jigsaw outline: the round tab is a single arc command ---------- */
function piecePath(w, h, e) { // e = [top, right, bottom, left]: 1 tab, -1 hole, 0 flat
  const T = Math.min(w, h), n = T * 0.085, r = T * 0.125, f = (v) => v.toFixed(1);
  const P = [[0, 0], [w, 0], [w, h], [0, h], [0, 0]];
  let d = 'M0 0';
  for (let i = 0; i < 4; i++) {
    const [x1, y1] = P[i], [x2, y2] = P[i + 1];
    if (e[i]) {
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      d += ` L${f(mx - ux * n)} ${f(my - uy * n)} A${f(r)} ${f(r)} 0 1 ${e[i] > 0 ? 1 : 0} ${f(mx + ux * n)} ${f(my + uy * n)}`;
    }
    d += ` L${f(x2)} ${f(y2)}`;
  }
  return d + ' Z';
}
const KNOB = 0.217; // how far a tab sticks out, in parts of the piece's shorter side
function pieceEdges(c, r, cols, rows, seed) {
  const v = (cc, rr) => ((cc * 7 + rr * 3 + seed) % 2 ? 1 : -1);      // joint to the right of (cc, rr)
  const u = (cc, rr) => ((cc * 3 + rr * 5 + seed + 1) % 2 ? 1 : -1);  // joint below (cc, rr)
  return [r ? -u(c, r - 1) : 0, c < cols - 1 ? v(c, r) : 0, r < rows - 1 ? u(c, r) : 0, c ? -v(c - 1, r) : 0];
}
function pieceCanvas(image, W, H, c, r, cols, rows, seed, dpr) {
  const pw = W / cols, ph = H / rows, pad = Math.min(pw, ph) * KNOB + 4;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((pw + 2 * pad) * dpr); cv.height = Math.ceil((ph + 2 * pad) * dpr);
  cv.style.width = pw + 2 * pad + 'px'; cv.style.height = ph + 2 * pad + 'px';
  const x = cv.getContext('2d'), path = new Path2D(piecePath(pw, ph, pieceEdges(c, r, cols, rows, seed)));
  x.scale(dpr, dpr); x.translate(pad, pad);
  x.save(); x.clip(path); x.drawImage(image, -c * pw, -r * ph, W, H); x.restore();
  x.lineJoin = 'round';
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(path);
  x.strokeStyle = 'rgba(40,40,80,.3)'; x.lineWidth = 1.2; x.stroke(path);
  return cv;
}

/* ---------- sounds ---------- */
function blip(f0, f1, dur, vol = 0.1, type = 'sine', wait = 0) {
  const ctx = audioCtx();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + wait, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch (e) { /* sound is a bonus */ }
}
const SCALE = [523, 587, 659, 784, 880, 1047, 1175, 1319]; // C pentatonic: any order sounds nice
const sfx = {
  open: () => blip(260, 820, .3, .07),
  close: () => blip(560, 240, .22, .05),
  lift: () => blip(420, 640, .09, .07),
  plink: (i) => { const f = SCALE[((i % 8) + 8) % 8]; blip(f, f * .995, .28, .1, 'triangle'); },
  tada: () => [0, 2, 3, 5].forEach((n, i) => blip(SCALE[n], SCALE[n], .3, .1, 'triangle', i * .09)),
  munch: () => [0, .3, .6].forEach((w) => { blip(340, 130, .08, .15, 'triangle', w); blip(190, 90, .07, .1, 'square', w + .05); }),
  slurp: () => blip(240, 900, .55, .08, 'triangle'),
  sour: () => { blip(520, 760, .12, .08, 'triangle'); blip(760, 420, .4, .08, 'triangle', .12); },
  splat: () => blip(300, 110, .12, .13),
  squeak: () => [0, .22, .44].forEach((w) => blip(850, 1250, .09, .05, 'sine', w)),
  beep: () => [0, .2].forEach((w) => blip(392, 390, .14, .06, 'square', w)),
};

/* ---------- eyes: a character inside .looks watches the finger ---------- */
let lookedAt = 0;
function lookAtFinger(e) {
  if (e.type === 'pointermove' && (!e.buttons || Date.now() - lookedAt < 80)) return;
  lookedAt = Date.now();
  $screen.querySelectorAll('.looks').forEach((n) => {
    const r = n.getBoundingClientRect();
    const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * 0.45;
    const d = Math.max(Math.hypot(dx, dy), r.width * 0.3) || 1;
    n.style.setProperty('--lx', (dx / d).toFixed(2));
    n.style.setProperty('--ly', (dy / d).toFixed(2));
  });
}
document.addEventListener('pointerdown', lookAtFinger);
document.addEventListener('pointermove', lookAtFinger, { passive: true });

const voiceBusy = () => (currentAudio && !currentAudio.paused && !currentAudio.ended)
  || (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending));
/* run fn when the voice has finished; not before min, not after max */
function afterVoice(node, min, max, fn) {
  const t0 = Date.now();
  const tick = () => {
    if (!node.isConnected) return;
    const t = Date.now() - t0;
    if (t < min || (voiceBusy() && t < max)) { setTimeout(tick, 150); return; }
    fn();
  };
  setTimeout(tick, min);
}

function hidePlace(h) {                              // -> nodes for one tile
  const mir = (s) => `<g transform="translate(150 0) scale(-1 1)">${s}</g>`;
  const sky = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${h.sky}"/>`;
  const split = h.way === 'updown';
  const face = hideFace(h.faceY);
  const a = el('div', 'hide-a', hideSVG(
    (split ? sky(-60, -80, 270, h.id === 'egg' ? 179 : 169) : h.b ? sky(-60, -80, 136, 360) : '') + h.a + (h.b ? '' : face)));
  const nodes = [a];
  if (h.b) {
    nodes.unshift(el('div', 'hide-b', hideSVG(split
      ? sky(-60, h.id === 'egg' ? 98 : 88, 270, 200) + h.b + face
      : mir(sky(-60, -80, 136, 360) + h.a))));
    if (!split) nodes.push(el('div', 'hide-face', hideSVG(face)));
  }
  return nodes;
}
/* ---------- shared: one finger per thing, many things at once ---------- */
function dragOrTap(node, h) { // h = { start(e) -> false to refuse, move(dx, dy, e) -> 'done' when caught, end(tap, e) }
  let id = null, x0 = 0, y0 = 0, far = 0;
  const ENDS = ['pointerup', 'pointercancel'];
  const free = () => { id = null; ENDS.forEach((n) => document.removeEventListener(n, up)); };
  const up = (e) => {
    if (e.pointerId !== id) return;
    free();
    if (node.isConnected) h.end(e.type === 'pointerup' && far < TAP_MOVE, e);
  };
  node.addEventListener('pointerdown', (e) => {
    if (id !== null || Date.now() < inputFreezeUntil || h.start(e) === false) return;
    e.preventDefault();
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; far = 0;
    ENDS.forEach((n) => document.addEventListener(n, up)); // on the document: a node that is moved meanwhile loses its finger
    try { node.setPointerCapture(id); } catch (err) { /* synthetic */ }
  });
  node.addEventListener('pointermove', (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0, dy = e.clientY - y0;
    far = Math.max(far, Math.hypot(dx, dy));
    if (far > 6 && h.move(dx, dy, e) === 'done') free();
  });
}

/* ---------- colouring ---------- */
/* the part the child meant: exact hit, else the nearest part around the finger, else sky / ground */
const isBackdrop = (g) => /^(sky|ground)$/.test(g.dataset.r);
function regionAt(stage, x, y, exact) {
  const at = (px, py) => {
    const n = document.elementFromPoint(px, py), g = n && n.closest && n.closest('.region');
    return g && stage.contains(g) ? g : null;
  };
  const under = at(x, y);
  if (exact || (under && !isBackdrop(under))) return under;
  for (const d of [13, 26]) for (let a = 0; a < 8; a++) {
    const g = at(x + d * Math.cos(a * Math.PI / 4), y + d * Math.sin(a * Math.PI / 4));
    if (g && !isBackdrop(g)) return g;
  }
  return under;
}
let splashId = 0;
const splashes = new Set(); // those still spreading; each can be finished at once
function splashFill(region, clientX, clientY, color) {
  if (region.getAnimations().length) { region.setAttribute('fill', color); return; } // it is flying or hopping: a splash would stay behind
  const svg = region.ownerSVGElement, NS = 'http://www.w3.org/2000/svg';
  const p = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
  const b = region.getBBox();
  const R = Math.max(...[[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].map(([u, v]) => Math.hypot(u - p.x, v - p.y))) + 2;
  const id = 'cp' + (++splashId);
  const clip = document.createElementNS(NS, 'clipPath');
  clip.id = id;
  const shape = document.createElementNS(NS, 'path');
  shape.setAttribute('d', region.getAttribute('d'));
  clip.appendChild(shape);
  const paint = document.createElementNS(NS, 'circle');
  [['cx', p.x], ['cy', p.y], ['r', R], ['fill', color], ['stroke', 'none']].forEach(([k, v]) => paint.setAttribute(k, v));
  paint.style.transformOrigin = `${p.x}px ${p.y}px`;
  const holder = document.createElementNS(NS, 'g');       // clip on the parent: it must not scale with the circle
  holder.setAttribute('clip-path', `url(#${id})`);
  holder.setAttribute('pointer-events', 'none');
  holder.appendChild(paint);
  const line = region.cloneNode(false);                    // outline stays crisp on top of the paint
  line.setAttribute('class', ''); line.removeAttribute('data-r');
  line.setAttribute('fill', 'none'); line.setAttribute('pointer-events', 'none');
  region.after(clip, holder, line);
  const done = () => { if (splashes.delete(done)) region.setAttribute('fill', color); clip.remove(); holder.remove(); line.remove(); };
  splashes.add(done);
  paint.animate([{ transform: 'scale(.05)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = done;
  setTimeout(() => { if (holder.isConnected) done(); }, 600);  // hidden tab: animations may not finish
}

