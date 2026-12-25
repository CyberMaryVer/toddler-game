/* Characters and drawings for the play and art games: ten animals built like monsterSVG(), hiding
   places, colouring pages, jigsaw pieces - and the small helpers those games share.
   Loaded after monsters.js and before app.js; app.js helpers are only used at run time. */
'use strict';

/* ---------- animals: plush toys, thin outlines in a darker tone of their own colour ---------- */
const PLUM = '#5b4254', // lines of a face: softer than INK
  plushLine = (d, c = PLUM, w = 3.5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  mirrored = (art) => `${art}<g transform="matrix(-1 0 0 1 200 0)">${art}</g>`; // the same on the other side
/* a bead with two sparks; dx, dy = where it looks, k = how big: moods.js uses it too */
const beadEye = (x, y, r, dx = 0, dy = 0, k = 1) => {
  const f = (v) => +v.toFixed(1), s = r * k, cx = x + dx * r, cy = y + dy * r;
  return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(s * 0.88)}" ry="${f(s)}" fill="#3a2c40"/><circle cx="${f(cx + s * (dx * 0.25 - 0.24))}" cy="${f(cy + s * (dy * 0.25 - 0.38))}" r="${f(s * 0.34)}" fill="#fff"/><circle cx="${f(cx + s * 0.28)}" cy="${f(cy + s * 0.42)}" r="${f(s * 0.17)}" fill="#fff"/>`;
};
/* a short round brow, lower on the outside: a mild look; a frog has no room for it */
const brow = (x, y, r, c, up = 0) => { const o = x < 100 ? -1 : 1; return y < 70 ? '' : plushLine(`M${x - o * 7} ${y - r - 5.5 - up} Q${x + o} ${y - r - 9.5 - up} ${x + o * 8} ${y - r - 4 - up}`, c, 3); };
const mildEye = (x, y, r) => `<g class="m-eye" style="--reach:3px"><g class="m-pupil">${beadEye(x, y, r)}</g></g>`; // blinks and looks at the finger
const mildEyes = (x, y, dx, r) => mildEye(x - dx, y, r) + mildEye(x + dx, y, r); // every other animal: icons, toys
const beadEyes = (list, c) => list.map(([x, y, r]) => mildEye(x, y, r) + brow(x, y, r, c)).join('');
const catMouth = (y) => plushLine(`M100 ${y - 6} V${y} M86 ${y} Q93 ${y + 10} 100 ${y} Q107 ${y + 10} 114 ${y}`);
const smallTooth = '<path d="M95 128 h10 v6 q0 3 -3 3 h-4 q-3 0 -3 -3 z" fill="#fff" stroke="#9a85a8" stroke-width="2" stroke-linejoin="round"/>';
const softSmile = (y, w = 14, x = 100) => plushLine(`M${x - w} ${y} Q${x} ${y + w * 0.95} ${x + w} ${y}`);
const softOpen = (y, w = 13, x = 100) => `<path d="M${x - w} ${y} Q${x} ${y - 5} ${x + w} ${y} Q${x + w} ${y + w * 1.55} ${x} ${y + w * 1.55} Q${x - w} ${y + w * 1.55} ${x - w} ${y} Z" fill="#b34a66" stroke="${PLUM}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y + w * 1.12}" rx="${w * 0.6}" ry="${w * 0.32}" fill="#ff9fb4"/>`;
const button = (y, c = '#ff9fb4', w = 8) => `<path d="M${100 - w} ${y} Q100 ${y - w * 0.75} ${100 + w} ${y} Q${100 + w * 0.8} ${y + w} 100 ${y + w * 1.1} Q${100 - w * 0.8} ${y + w} ${100 - w} ${y} Z" fill="${c}"/>`;
const whiskers = (c) => mirrored(plushLine('M30 115 L10 111 M30 123 L11 126', c, 2.6));
const PLUSH_BODY = 'M100 40 C146 40 173 66 175 100 C176 114 172 124 175 138 C180 152 181 164 178 175 C172 197 142 204 100 204 C58 204 28 197 22 175 C19 164 20 152 25 138 C28 124 24 114 25 100 C27 66 54 40 100 40 Z';
/* soles, the toy sits: a paw with pads, a hoof, or a plain foot */
const SOLES = {
  paw: (c) => `<ellipse cx="60" cy="199" rx="11" ry="8" fill="${c}"/><circle cx="47" cy="190" r="4" fill="${c}"/><circle cx="60" cy="185.5" r="4" fill="${c}"/><circle cx="73" cy="190" r="4" fill="${c}"/>`,
  hoof: (c) => `<path d="M38.4 198 Q60 187 81.6 198 A22 16 0 0 1 38.4 198 Z" fill="${c}"/>`,
  plain: (c) => `<ellipse cx="60" cy="197" rx="13" ry="10" fill="${c}"/>`,
};

/* back = behind the body, face = on the body under the eyes, front = over the eyes, over = on top of the outline; light = the belly, pad = the soles;
   lips = where the mouth is (x y scale) */
const CRITTERS = {
  cow: { color: '#fffaf4', dark: '#8d8399', light: '#ffeef0', pad: '#a58f9b', sole: 'hoof', brow: '#7b6773',
    back: mirrored(`<path d="M62 58 Q46 48 49 30 Q52 23 59 27 Q70 34 84 45 Z" fill="#ffe6b5" stroke="#cfae78" stroke-width="5" stroke-linejoin="round"/>`)
      + `<path d="M42 76 Q12 50 -1 72 Q0 98 36 98 Z" fill="#fffaf4" stroke="#8d8399" stroke-width="5" stroke-linejoin="round"/><path d="M35 82 Q16 66 8 76 Q10 91 34 92 Z" fill="#ffc6d2"/>
      <path d="M158 76 Q188 50 201 72 Q200 98 164 98 Z" fill="#927d8a" stroke="#7b6773" stroke-width="5" stroke-linejoin="round"/>`,
    face: `<path d="M110 40 C146 40 172 60 175 96 C171 80 163 70 152 65 C136 62 114 60 110 40 Z M23 170 C21 156 24 146 27 138 C44 138 50 152 45 163 C41 172 30 175 23 170 Z" fill="#927d8a"/>`,
    front: `<ellipse cx="100" cy="127" rx="38" ry="22" fill="#ffc6d2"/><ellipse cx="86" cy="119" rx="3.5" ry="4.5" fill="#d98a9f"/><ellipse cx="114" cy="119" rx="3.5" ry="4.5" fill="#d98a9f"/>`,
    mouth: softSmile(130), open: softOpen(129), lips: '100 134 .52' },
  horse: { color: '#e0ab77', dark: '#a87146', light: '#e8bb8c', pad: '#94623f', sole: 'hoof',
    back: mirrored(`<path d="M48 66 Q40 30 58 4 Q80 22 84 52 Z" fill="#e0ab77" stroke="#a87146" stroke-width="5" stroke-linejoin="round"/><path d="M57 54 Q51 34 60 19 Q71 32 73 48 Z" fill="#f8cdb0"/>`)
      + `<path d="M120 34 C146 26 164 44 168 58 C184 68 188 86 184 100 C194 114 190 132 180 142 L160 140 L130 50 Z" fill="#94623f"/>`,
    face: `<path d="M100 60 Q112 60 114 80 L118 116 H82 L86 80 Q88 60 100 60 Z" fill="#f8e2c4"/>`,
    front: `<path d="M130 44 C126 28 114 20 104 21 C102 15 96 11 89 11 C91 15 91 19 89 22 C78 25 71 34 72 46 C70 56 63 62 54 63 C65 73 80 71 88 62 C90 72 87 79 82 84 C97 82 106 73 106 61 C111 66 112 71 111 77 C123 71 132 59 130 44 Z" fill="#94623f"/>
      <path d="M100 104 C124 104 142 116 142 133 C142 150 124 159 100 159 C76 159 58 150 58 133 C58 116 76 104 100 104 Z" fill="#f8e2c4"/><ellipse cx="80" cy="122" rx="4.5" ry="6" fill="#b98560"/><ellipse cx="120" cy="122" rx="4.5" ry="6" fill="#b98560"/>`,
    mouth: softSmile(137, 17), open: softOpen(134, 14), lips: '100 139 .58' },
  cat: { color: '#ffc27e', dark: '#c4752a', brow: '#d18f49', light: '#fff3e2', pad: '#ff9fb4', sole: 'paw',
    back: `<path d="M160 182 C196 186 206 160 194 138" fill="none" stroke="#c4752a" stroke-width="24" stroke-linecap="round"/><path d="M160 182 C196 186 206 160 194 138" fill="none" stroke="#ffc27e" stroke-width="14" stroke-linecap="round"/>`
      + mirrored(`<path d="M29 96 Q24 46 33 24 Q37 16 45 21 Q68 32 84 48 Z" fill="#ffc27e" stroke="#c4752a" stroke-width="5" stroke-linejoin="round"/><path d="M41 64 Q38 46 43 35 Q56 41 65 51 Z" fill="#ffc9d3"/>`),
    face: plushLine('M100 47 V64 M84 49 L87 60 M116 49 L113 60 M31 150 H44 M29 162 H42 M169 150 H156 M171 162 H158', '#e39c4f', 5.5),
    front: `<ellipse cx="100" cy="122" rx="26" ry="17" fill="#fff3e2"/>${whiskers('#c4752a')}${button(112)}`, mouth: catMouth(125), open: softOpen(125, 11), lips: '100 129 .46' },
  dog: { color: '#ecc391', dark: '#b07d4c', light: '#fff5e6', pad: '#c08a5c', sole: 'paw',
    back: '',
    face: `<ellipse cx="136" cy="95" rx="23" ry="26" fill="#dbaa75"/>`,
    front: mirrored(`<path d="M58 49 C30 38 6 62 4 98 C2 128 14 138 25 134 C38 128 35 100 41 84 C46 70 60 64 58 49 Z" fill="#c08a5c" stroke="#96653d" stroke-width="5" stroke-linejoin="round"/>`)
      + `<ellipse cx="100" cy="122" rx="29" ry="19" fill="#fff5e6"/>${button(109, '#6b4a4c', 10)}<ellipse cx="97" cy="109.5" rx="3.2" ry="1.8" fill="#fff" opacity=".6"/>`,
    mouth: `<path d="M94 129 h12 v7 q-6 9 -12 0 z" fill="#ff9fb4"/>${catMouth(127)}`, open: softOpen(126, 11), lips: '100 130 .46' },
  frog: { color: '#a6dc7c', dark: '#64a549', light: '#f1fad0', pad: '#d3f0a8', sole: 'plain', eyes: [[56, 57, 19], [144, 57, 19]],
    back: `<g fill="#a6dc7c" stroke="#64a549" stroke-width="5"><circle cx="54" cy="57" r="30"/><circle cx="146" cy="57" r="30"/></g>`,
    over: `<g fill="#a6dc7c"><circle cx="54" cy="57" r="28.5"/><circle cx="146" cy="57" r="28.5"/></g><circle cx="94" cy="92" r="2.5" fill="#64a549"/><circle cx="106" cy="92" r="2.5" fill="#64a549"/>`,
    cheeks: [46, 104], blush: '#ff9db4', face: '', front: '', mouth: softSmile(107, 27), open: softOpen(107, 18), lips: '100 114 .66' },
  monkey: { color: '#c1926d', dark: '#8f6446', light: '#ffe6ca', pad: '#ffd9b8', sole: 'paw', eyes: [[70, 96, 15.5], [130, 96, 15.5]],
    back: mirrored(`<circle cx="20" cy="96" r="22" fill="#c1926d" stroke="#8f6446" stroke-width="5"/><circle cx="20" cy="96" r="12" fill="#ffd9c0"/>`) + `<path d="M86 46 Q80 26 96 16 Q94 26 104 22 Q102 30 112 30 Q108 38 114 46 Z" fill="#8f6446"/>`,
    face: `<path d="M100 74 C82 54 42 64 42 100 C42 132 68 144 100 144 C132 144 158 132 158 100 C158 64 118 54 100 74 Z" fill="#ffe6ca"/><circle cx="95" cy="108" r="2.5" fill="#b98560"/><circle cx="105" cy="108" r="2.5" fill="#b98560"/>`,
    cheeks: [61, 122], front: '', mouth: softSmile(119, 14), open: softOpen(118), lips: '100 124 .52' },
  elephant: { color: '#b3cff0', dark: '#5b86ba', brow: '#769dcd', light: '#e2eefb', pad: '#e2eefb', sole: 'plain', blush: '#ffb8cc', eyes: [[62, 94, 16], [138, 94, 16]],
    back: mirrored(`<path d="M46 62 C12 26 -6 58 -2 98 C1 128 22 138 38 122 Z" fill="#b3cff0" stroke="#5b86ba" stroke-width="5" stroke-linejoin="round"/><path d="M34 74 C14 52 4 72 7 96 C10 114 22 120 32 112 Z" fill="#ffcfdb"/>`),
    face: '',
    front: `<path d="M99 106 C97 128 103 142 117 142 C130 142 135 134 134 125" fill="none" stroke="#5b86ba" stroke-width="26" stroke-linecap="round"/><path d="M99 106 C97 128 103 142 117 142 C130 142 135 134 134 125" fill="none" stroke="#cfe2f8" stroke-width="16.5" stroke-linecap="round"/>${plushLine('M93 112 q6 3 11.5 0 M93.5 121 q6 2.5 11 -.5', '#9dbde2', 2.6)}`,
    mouth: softSmile(130, 12, 72), open: softOpen(129, 11, 72), lips: '71 134 .47' },
  mouse: { color: '#d5d0e6', dark: '#8a84a5', brow: '#9d96ba', light: '#f6f3fc', pad: '#ffb9c8', sole: 'paw',
    back: `<path d="M150 203 C180 214 204 208 199 191" fill="none" stroke="#e8a3b6" stroke-width="6" stroke-linecap="round"/>` + mirrored(`<circle cx="37" cy="46" r="34" fill="#d5d0e6" stroke="#8a84a5" stroke-width="5"/><circle cx="38" cy="47" r="21" fill="#ffcfdb"/>`),
    face: '', front: `<ellipse cx="100" cy="122" rx="24" ry="16" fill="#f6f3fc"/>${whiskers('#8a84a5')}<circle cx="100" cy="112" r="7" fill="#ff9fb4"/>`,
    mouth: `${catMouth(125)}${smallTooth}`, open: softOpen(125, 11), lips: '100 129 .46' },
  rabbit: { color: '#fdf7fb', dark: '#9a8ab3', brow: '#b19dc2', light: '#ffeaf1', pad: '#ffb9c8', sole: 'paw',
    back: mirrored(`<path d="M60 62 C38 34 36 -20 58 -21 C82 -20 90 24 88 52 Z" fill="#fdf7fb" stroke="#9a8ab3" stroke-width="5" stroke-linejoin="round"/><path d="M65 42 C52 20 50 -6 60 -8 C72 -6 77 20 77 44 Z" fill="#ffcfdb"/>`),
    face: '', front: `<ellipse cx="100" cy="122" rx="25" ry="16" fill="#fff"/>${button(110, '#ff9fb4', 7)}`,
    mouth: `${catMouth(125)}${smallTooth}`, open: softOpen(125, 11), lips: '100 129 .46' },
  bee: { color: '#ffe07a', dark: '#b98a12', brow: '#cfa03a', light: '#ffe07a', pad: '#8f6f50', sole: 'plain',
    back: mirrored(`<ellipse cx="25" cy="86" rx="33" ry="22" transform="rotate(38 25 86)" fill="#e6f6ff" stroke="#a3cde6" stroke-width="5"/>` + plushLine('M80 48 Q76 24 60 14', '#8f6f50', 5) + `<circle cx="58" cy="11" r="9" fill="#8f6f50"/>`),
    face: `<path d="M27 137 Q100 154 173 137 Q177 146 178 154 Q100 172 22 154 Q23 146 27 137 Z M21 168 Q100 186 179 168 Q180 176 176 182 Q100 200 24 182 Q20 176 21 168 Z" fill="#8f6f50"/>`,
    front: '', mouth: softSmile(117, 15), open: softOpen(116), lips: '100 122 .54' },
};

function critterSVG(key) {
  const c = CRITTERS[key], eyes = c.eyes || [[63, 96, 17], [137, 96, 17]], [cx, cy] = c.cheeks || [43, 123];
  const line = `stroke="${c.dark}" stroke-width="5"`;
  return `<svg class="monster critter" stroke="none" viewBox="-6 -26 212 246" data-soft="${c.brow || c.dark}" ${faceData(eyes, c.lips)} xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${c.back}
    ${mirrored(plushLine('M48 142 L16 166', c.dark, 30) + plushLine('M48 142 L16 166', c.color, 20))}
    <path d="${PLUSH_BODY}" fill="${c.color}"/>
    ${key === 'bee' ? '' : `<ellipse cx="100" cy="174" rx="44" ry="28" fill="${c.light}"/>`}
    ${c.face}<path d="${PLUSH_BODY}" fill="none" ${line}/>${c.over || ''}
    ${mirrored(`<ellipse cx="60" cy="195" rx="24" ry="18" fill="${c.color}" ${line}/>${SOLES[c.sole](c.pad)}`)}
    <g class="c-blush" fill="${c.blush || '#ffa9b4'}" opacity="${c.blush ? 0.95 : 0.8}"><ellipse cx="${cx}" cy="${cy}" rx="13" ry="9"/><ellipse cx="${200 - cx}" cy="${cy}" rx="13" ry="9"/></g>
    <g class="m-eyes">${beadEyes(eyes, c.brow || c.dark)}</g>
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
const paperEye = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r * 0.88 + 2.5}" ry="${r + 2.5}" fill="#fff"/>${mildEye(x, y, r)}`.replace('--reach:3px', '--reach:1.5px'); // for animals: the white edge of eyes, nose and smile shows on dark paint
const eyeS = (x, y, r = 9) => `<g class="m-eye"><circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3"/><g class="m-pupil"><circle cx="${x}" cy="${y + 1}" r="${r * 0.55}" fill="${INK}"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.15}" r="${r * 0.2}" fill="#fff"/></g></g>`;
const smileS = (x, y, w = 12) => `<g class="m-mouth"><path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>
  <g class="m-sing"><path d="M${x - w} ${y - 2} H${x + w} Q${x + w - 1} ${y + w * 1.2} ${x} ${y + w * 1.2} Q${x - w + 1} ${y + w * 1.2} ${x - w} ${y - 2} Z" fill="#7a1f3d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y + w * 0.85}" rx="${w * 0.5}" ry="${w * 0.26}" fill="#ff7d9c"/></g>`;
const paperSmile = (x, y, w) => smileS(x, y, w).replace('<g class="m-mouth">', `$&<path d="M${x - w} ${y} Q${x} ${y + w} ${x + w} ${y}" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`);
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
    face: () => paperEye(76, 60, 11) + paperEye(124, 60, 11) + `<path d="M93 70 Q100 66 107 70 Q105 77 100 78 Q95 77 93 70 Z" fill="${INK}" stroke="#fff" stroke-width="4" paint-order="stroke"/>` + paperSmile(100, 84, 9) },
  fish: { done: 'bubbles',
    regions: {
      ground: 'M-400 138 H4 Q54 124 104 137 Q152 149 196 134 H600 V330 H-400 Z',
      tail: 'M140 80 L190 40 Q174 80 190 120 Z',
      fin: 'M66 44 C74 14 104 2 128 12 Q118 30 124 50 Z',
      back: 'M26 80 A62 44 0 1 1 150 80 A62 44 0 1 1 26 80 Z',
      middle: 'M112 39.4 A62 44 0 1 0 112 120.6 Q128 80 112 39.4 Z',
      head: 'M72 37.6 A62 44 0 0 0 72 122.4 Q90 80 72 37.6 Z',
      bubble: ring(24, 24, 18),
    }, lines: 'M14 20 Q16 13 23 12', face: () => paperEye(54, 69, 12) + paperSmile(46, 92, 9) },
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
/* newest: for a node as big as the screen. A new finger takes over from one that only rests there (the hand that holds
   the phone), and from any finger when newest() says that its work is done. Two hands drumming in turn are not resting. */
const RESTING = 600; // ms
function dragOrTap(node, h) { // h = { start(e) -> false to refuse, move(dx, dy, e) -> 'done' when caught, end(tap, e), newest }
  let id = null, x0 = 0, y0 = 0, far = 0, since = 0;
  const resting = () => far < TAP_MOVE && Date.now() - since > RESTING;
  const ENDS = ['pointerup', 'pointercancel'];
  const free = () => { id = null; ENDS.forEach((n) => document.removeEventListener(n, up)); };
  const up = (e) => {
    if (e.pointerId !== id) return;
    free();
    if (node.isConnected) h.end(e.type === 'pointerup' && far < TAP_MOVE, e);
  };
  node.addEventListener('pointerdown', (e) => {
    if ((id !== null && !(h.newest && (h.newest() || resting()))) || Date.now() < inputFreezeUntil || h.start(e) === false) return;
    e.preventDefault();
    id = e.pointerId; x0 = e.clientX; y0 = e.clientY; far = 0; since = Date.now();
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

