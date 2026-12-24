/* Off we go: a plane, a helicopter and a car. A touch sends one of them on a tour across the whole
   screen, each time another one, and it comes back to its place. Monsters sit at the wheel.
   Plain script, loaded after gifts.js; app.js and play.js helpers are only used at run time. */
'use strict';

/* ---------- drawings: all of them look to the right, viewBox 0 0 240 170 ---------- */

/* a monster behind the glass: only its head */
const driver = (m, x, y, w) => monsterSVG(m).replace(/<svg class="monster" viewBox="[^"]*"/, `<svg class="driver" x="${x}" y="${y}" width="${w}" height="${(w * 0.72).toFixed(0)}" viewBox="-4 -24 208 150"`);

const RIDE_ART = {
  plane: (m) => {
    const { P, L, C, E, F, BLUE, YELLOW, RED, STEEL } = PEN;
    return P('M150 66 L126 18 H152 L186 66 Z', '#8fc4ff', 6, PEN.dk(BLUE))
      + P('M112 62 C116 22 138 8 160 8 C184 8 202 26 204 62 Z', '#d8f1ff', 6, PEN.dk(BLUE)) + driver(m, 122, 10, 74)
      + P('M30 82 L10 28 H40 L74 68 Z', RED) + P('M18 88 Q22 62 66 60 H176 Q226 62 230 94 Q222 122 170 124 H78 Q28 120 18 88 Z', BLUE)
      + L('M54 80 H98', 'rgba(255,255,255,.5)', 8) + [62, 92].map((x) => C(x, 98, 9, '#d8f1ff', 5, PEN.dk(BLUE))).join('')
      + P('M112 98 L70 152 H108 L164 98 Z', '#8fc4ff', 6, PEN.dk(BLUE)) + P('M20 92 L2 74 H32 L50 92 Z', YELLOW)
      + `<g class="propeller">${E(231, 93, 5, 34, STEEL, 4)}</g>` + C(229, 93, 9, RED, 5) + PEN.smile(202, 100, 9, 5) + F('M0 0', RED);
  },
  helicopter: (m) => {
    const { P, L, C, E, R, ORANGE, YELLOW, STEEL, RED } = PEN;
    return P('M78 78 L20 58 Q8 56 8 68 Q8 76 20 80 L76 116 Z', ORANGE) + P('M14 62 L4 36 H24 L34 62 Z', RED) + `<g class="tail-rotor">${E(16, 68, 4, 20, STEEL, 3)}${E(16, 68, 20, 4, STEEL, 3)}</g>`
      + L('M96 140 V156 M156 140 V156 M68 158 H184 Q196 158 200 148', PEN.dk(STEEL), 14) + L('M96 140 V156 M156 140 V156 M68 158 H184 Q196 158 200 148', STEEL, 5)
      + R(121, 26, 12, 24, 4, STEEL, 5) + P('M128 42 C186 42 222 66 222 98 C222 130 188 146 134 146 C88 146 62 126 62 96 C62 62 88 42 128 42 Z', ORANGE)
      + P('M132 54 C178 54 208 72 208 98 C208 106 204 112 198 114 H132 Z', '#d8f1ff', 5, PEN.dk(ORANGE)) + driver(m, 134, 56, 68) + L('M132 54 V114', PEN.dk(ORANGE), 5)
      + C(98, 90, 13, '#d8f1ff', 5, PEN.dk(ORANGE)) + L('M76 126 H188', YELLOW, 9)
      + `<g class="rotor">${E(127, 25, 104, 6, STEEL, 4)}</g>` + C(127, 25, 8, RED, 5);
  },
  car: (m) => {
    const { P, L, C, R, E, RED, YELLOW } = PEN;
    const wheel = (x) => `<g class="wheel">${C(x, 138, 24, '#5a5470', 6, INK)}${C(x, 138, 11, '#ffffff', 0)}${L(`M${x} 122 V154 M${x - 16} 138 H${x + 16}`, '#cfc8e0', 4)}</g>`;
    return P('M52 84 L72 28 Q76 16 90 16 H146 Q160 16 168 28 L196 84 Z', '#d8f1ff', 7, PEN.dk(RED)) + driver(m, 100, 20, 80) + L('M94 18 V84', RED, 9)
      + P('M10 104 Q10 80 36 80 H188 Q228 84 230 108 V124 Q230 138 216 138 H24 Q10 138 10 124 Z', RED) + L('M34 94 H84', 'rgba(255,255,255,.45)', 8)
      + L('M94 84 V130', PEN.dk(RED), 4) + L('M104 100 H122', PEN.dk(RED), 6) + E(218, 102, 9, 11, YELLOW, 5) + R(4, 120, 24, 13, 6, '#dfe5f5', 5, '#6f7da3') + R(212, 120, 24, 13, 6, '#dfe5f5', 5, '#6f7da3')
      + wheel(62) + wheel(178);
  },
};
const rideSVG = (id, m) => `<svg viewBox="0 0 240 170" aria-hidden="true">${RIDE_ART[id](m)}</svg>`;

const SKY = () => {
  const { P, C, E, L, F, G, GREEN, YELLOW, RED, dk } = PEN;
  const cloud = (x, y, k, n) => `<g class="ride-cloud" data-cloud="${n}">${G(`translate(${x} ${y}) scale(${k})`, P('M-52 26 C-78 26 -78 -8 -50 -10 C-46 -38 -8 -44 4 -22 C22 -38 52 -24 48 -4 C74 -4 74 26 50 26 Z', '#ffffff', 5, '#a9c4e8'), PEN.eyes(-4, 0, 13, 9), PEN.smile(-4, 12, 6, 4))}</g>`;
  const tree = (x, y, k) => G(`translate(${x} ${y}) scale(${k})`, L('M0 0 V-40', '#7a4722', 16), P('M0 -34 C-44 -34 -48 -72 -26 -84 C-26 -116 26 -116 26 -84 C48 -72 44 -34 0 -34 Z', GREEN));
  return { cloud, tree, sun: () => `<g class="ride-sun">${[...Array(10).keys()].map((i) => L(`M${PEN.polar(0, 0, 50, i / 5 * Math.PI)} L${PEN.polar(0, 0, 62, i / 5 * Math.PI)}`, dk(YELLOW), 9)).join('')}${C(0, 0, 40, YELLOW)}${PEN.face(0, -5, 11)}</g>`,
    house: (x, y, k) => `<g class="ride-house">${G(`translate(${x} ${y}) scale(${k})`, P('M-34 0 V-52 H34 V0 Z', '#ffe6c7', 5), P('M-44 -48 L0 -88 L44 -48 Z', RED, 5), F('M-10 0 V-26 Q0 -36 10 -26 V0 Z', dk('#ffe6c7')), E(0, -62, 7, 7, '#d8f1ff', 4, dk(RED)))}</g>` };
};

const rideIcon = () => `<svg class="micon" viewBox="0 0 200 200" aria-hidden="true"><g transform="translate(2 22) scale(.83)">${RIDE_ART.plane(CHOIR_MONSTER)}</g></svg>`;

/* ---------- engines ---------- */
/* returns stop(); `kind` decides the voice of the motor */
function motor(kind) {
  const ctx = audioCtx(), off = () => {};
  if (!ctx) return off;
  try {
    const t = ctx.currentTime, out = ctx.createGain(), low = ctx.createBiquadFilter(), o = ctx.createOscillator(), beat = ctx.createOscillator(), depth = ctx.createGain();
    const [freq, top, throb, deep, cut] = { plane: [92, 150, 17, 0.25, 620], helicopter: [64, 78, 11, 0.9, 480], car: [58, 116, 24, 0.35, 420] }[kind];
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.linearRampToValueAtTime(top, t + 1.1);
    low.type = 'lowpass';
    low.frequency.value = cut;
    beat.frequency.value = throb; // the propeller beats the air
    depth.gain.value = deep * 0.5;
    const chop = ctx.createGain();
    chop.gain.value = 1 - deep * 0.5;
    beat.connect(depth).connect(chop.gain);
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.13, t + 0.35);
    o.connect(low).connect(chop).connect(out).connect(ctx.destination);
    o.start(t);
    beat.start(t);
    let done = false;
    return () => {
      if (done) return;
      done = true;
      const now = ctx.currentTime;
      out.gain.cancelScheduledValues(now);
      out.gain.setTargetAtTime(0.0001, now, 0.12);
      o.stop(now + 0.7);
      beat.stop(now + 0.7);
    };
  } catch (e) { return off; }
}
const HORN = {
  plane: () => blip(520, 1180, 0.5, 0.06, 'triangle'),
  helicopter: () => [0, 0.16, 0.32].forEach((w) => blip(660, 640, 0.09, 0.07, 'triangle', w)),
  car: () => sfx.beep(),
};

/* ---------- the game ---------- */
const RIDE_TOURS = { plane: ['round', 'loop', 'rainbow'], helicopter: ['eight', 'flowers', 'lift'], car: ['round', 'jump', 'back'] };

function renderRides() {
  const area = el('div', 'rides fill');
  const back = el('div', 'rides-back');
  area.appendChild(back);
  $screen.appendChild(area);
  const who = { plane: CHOIR_MONSTER, helicopter: YUM_MONSTER, car: myMonster() };
  let W = 0, H = 0, S = 0, road = 0;
  const homes = {};
  const flying = {}; // id -> what stops the tour
  let trails = 0;

  const rides = Object.keys(RIDE_ART).map((id) => {
    const b = el('button', `ride ride-${id}`, `<span>${rideSVG(id, who[id])}</span>`);
    b.dataset.ride = id;
    let turns = 0, again = false;
    const item = findItem('transport', id);
    b.setAttribute('aria-label', item[state.lang]);
    b.type = 'button';
    tapWithAnyFinger(b, () => { // a palm may rest on one of them
      if (flying[id]) { // on the way already: it answers with its horn and flies one more round
        again = true;
        HORN[id]();
        replay(b.firstChild, 'm-hop');
        return;
      }
      const tour = (byItself) => {
        again = false;
        if (byItself && voiceBusy()) HORN[id](); // somebody else is just saying its name
        else if (turns++ % 2) { stopAllSound(); HORN[id](); } else speakItem('transport', item);
        travel(b, id, outOfHat('tour-' + id, RIDE_TOURS[id]), () => { if (again) tour(true); });
      };
      tour();
    });
    area.appendChild(b);
    return b;
  });

  const layout = () => {
    W = area.clientWidth;
    H = area.clientHeight;
    const wide = W > H * 1.25, flat = W > H * 2;
    S = Math.min(wide ? W * 0.27 : W * 0.46, wide ? H * 0.62 : H * 0.36, 330);
    const h = S * 170 / 240;
    road = Math.max(h * 0.56, H * 0.17);
    homes.plane = [W * 0.04, H * (wide ? 0.04 : 0.05)];
    homes.helicopter = wide ? [W - S - W * 0.05, H * 0.1] : [W - S - W * 0.04, H * 0.34];
    homes.car = [W * (wide ? 0.3 : 0.08), H - road * 0.42 - h];
    rides.forEach((b) => { b.style.cssText = `width:${S}px;height:${h}px;left:${homes[b.dataset.ride][0]}px;top:${homes[b.dataset.ride][1]}px`; });
    const s = SKY(), k = Math.min(W, H * 1.2) / 390, y = H - road;
    back.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
      <g transform="translate(${W * (wide ? 0.53 : 0.84)} ${H * (wide ? 0.2 : 0.12)}) scale(${0.72 * k})">${s.sun()}</g>
      ${s.cloud(W * (wide ? 0.4 : 0.7), H * (flat ? 0.3 : wide ? 0.48 : 0.27), 0.78 * k, 0)}${s.cloud(W * (wide ? 0.64 : 0.2), H * (wide ? 0.45 : 0.5), (wide ? 0.72 : 0.92) * k, 1)}
      <path d="M0 ${y - 46 * k} Q${W * 0.25} ${y - 104 * k} ${W * 0.52} ${y - 50 * k} T${W} ${y - 66 * k} V${H} H0 Z" fill="#a5e07e"/>
      ${s.tree(W * 0.1, y - 10, 0.62 * k)}${s.house(W * 0.72, y - 8, 0.8 * k)}${s.tree(W * 0.9, y - 6, 0.78 * k)}
      <rect x="0" y="${y}" width="${W}" height="${road}" fill="#8d8aa6"/><path d="M0 ${y} H${W}" stroke="#6d6a88" stroke-width="5"/>
      <path d="M0 ${y + road * 0.62} H${W}" stroke="#ffffff" stroke-width="${Math.max(5, road * 0.07)}" stroke-dasharray="${34 * k} ${26 * k}" opacity=".85"/></svg>`;
    back.querySelector('.ride-sun').addEventListener('pointerdown', () => { sunny(); });
    back.querySelectorAll('.ride-cloud').forEach((c) => c.addEventListener('pointerdown', () => rain(c)));
  };

  /* small extras in the background: everything answers */
  back.addEventListener('pointerdown', (e) => {
    sparkle(e.clientX, e.clientY);
    popSound();
    const house = e.target.closest && e.target.closest('.ride-house');
    if (!house || Date.now() - (house._rang || 0) < 900) return;
    house._rang = Date.now();
    replay(house, 'rings');
    blip(880, 878, 0.35, 0.08, 'triangle'); // ding-dong
    blip(698, 696, 0.5, 0.08, 'triangle', 0.3);
  });
  let sunAt = 0;
  const sunny = () => {
    if (Date.now() - sunAt < 900) return;
    sunAt = Date.now();
    const face = back.querySelector('.ride-sun');
    face.classList.remove('turns');
    void face.getBoundingClientRect();
    face.classList.add('turns');
    [0, 2, 4].forEach((n, i) => setTimeout(() => sfx.plink(n), i * 110));
  };
  const rain = (cloud) => {
    if (cloud._rains) return;
    cloud._rains = true;
    const r = cloud.getBoundingClientRect(), a = area.getBoundingClientRect(), size = Math.max(22, r.width * 0.2);
    for (let i = 0; i < 9; i++) {
      drop(bitSVG('drop'), r.left - a.left + r.width * (0.08 + 0.78 * ((i * 0.618) % 1)), r.top - a.top + r.height * 0.8, size, H * 0.4, i * 90, 900);
      if (i % 3 === 0) later(area, () => blip(900 + i * 60, 500, 0.07, 0.04), i * 90);
    }
    later(area, () => { cloud._rains = false; }, 1500);
  };
  const drop = (html, x, y, size, down, delay, ms) => {
    const b = el('span', 'ride-bit', html);
    b.style.cssText = `width:${size}px;height:${size}px;left:${x}px;top:${y}px`;
    area.appendChild(b);
    b.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.8 }, { transform: `translateY(${down}px)`, opacity: 0 }],
      { duration: ms, delay, fill: 'both', easing: 'ease-in' }).onfinish = () => b.remove();
  };
  /* what stays in the air behind a vehicle */
  const puff = (b, colour) => {
    if (trails > 60) return;
    trails++;
    const r = b.getBoundingClientRect(), a = area.getBoundingClientRect(), s = r.width * (colour ? 0.13 : 0.16), p = el('span', 'ride-puff');
    p.style.cssText = `width:${s}px;height:${s}px;left:${r.left - a.left + r.width * 0.06 - s / 2}px;top:${r.top - a.top + r.height * 0.6 - s / 2}px;background:${colour || '#ffffff'}`;
    area.insertBefore(p, area.children[1]); // behind the vehicles
    p.animate([{ transform: 'scale(.5)', opacity: 0.95 }, { transform: `scale(${colour ? 1.1 : 1.9})`, opacity: 0 }], { duration: colour ? 2200 : 1200, easing: 'ease-out' }).onfinish = () => { trails--; p.remove(); };
  };

  /* the tours: places as [x, y, turn, when, size]; x and y in pixels from home */
  const travel = (b, id, tour, done) => {
    const [hx, hy] = homes[id], out = W - hx + S * 0.2, from = -hx - S * 1.2, h = S * 170 / 240;
    let way, ms = 4200;
    const up = -Math.min(hy, H * 0.3), ground = H - road - h - hy;
    if (id === 'car') {
      way = tour === 'back' ? [[0, 0, 0, 0], [-hx - S * 1.2, 0, 0, 0.42], [out, 0, 0, 0.421], [0, 0, 0, 1]]
        : tour === 'jump' ? [[0, 0, 0, 0], [W * 0.12, 0, 0, 0.1], [W * 0.26, -H * 0.24, -14, 0.2], [W * 0.42, 0, 8, 0.3], [W * 0.46, 0, 0, 0.33], [out, 0, 0, 0.5], [from, 0, 0, 0.501], [0, 0, 0, 1]]
          : [[0, 0, 0, 0], [-S * 0.12, 0, 0, 0.08], [out, 0, 0, 0.5], [from, 0, 0, 0.501], [0, 0, 0, 1]];
      if (tour === 'back') b.classList.add('reverse');
    } else if (id === 'plane') {
      const R = Math.min(W * 0.26, H * 0.2), cx = Math.min(W * 0.32, W - S - hx - R * 0.2), cy = H * 0.34;
      way = tour === 'loop'
        ? [[0, 0, 0, 0], [cx, cy, 14, 0.18], ...[1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const a = i / 8 * 2 * Math.PI; return [cx + R * Math.sin(a), cy - R * (1 - Math.cos(a)), -i * 45 + 14 * (1 - i / 8), 0.18 + i * 0.05]; }), [out, cy * 0.5, -372, 0.76], [from, 0, -360, 0.761], [0, 0, -360, 1]]
        : [[0, 0, 0, 0], [W * 0.2, H * 0.1, 10, 0.14], [out, up * 0.7, -14, 0.42], [from, H * (tour === 'rainbow' ? 0.36 : 0.24), -8, 0.421], [-hx * 0.5, H * 0.12, -12, 0.82], [0, 0, 0, 1]];
      if (tour === 'loop') ms = 5200;
    } else {
      const left = W * (W > H * 1.25 ? 0.3 : 0.02) - hx; // held sideways: not in front of the plane
      way = tour === 'eight' ? [[0, 0, 0, 0], [0, -H * 0.08, 0, 0.1], [left * 0.5, H * 0.1, -10, 0.3], [left, -H * 0.06, 0, 0.45], [left * 0.5, -Math.min(hy, H * 0.22), 10, 0.62], [0, -H * 0.08, 0, 0.82], [0, 0, 0, 1]]
        : tour === 'lift' ? [[0, 0, 0, 0], [0, ground * 0.96, -6, 0.3], [0, ground, 0, 0.42], [0, ground, 0, 0.5], [left * 0.12, -Math.min(hy, H * 0.25), 6, 0.78], [0, 0, 0, 1]]
          : [[0, 0, 0, 0], [0, -H * 0.12, 0, 0.1], [left, -H * 0.12, -9, 0.48], [left, -H * 0.12, 0, 0.55], [0, -H * 0.12, 9, 0.9], [0, 0, 0, 1]];
      ms = 5000;
    }
    ms *= Math.max(1, Math.min(1.35, W / 700)); // a tablet is a longer way
    b.classList.add('goes');
    const fly = b.animate(way.map(([x, y, turn, at]) => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(1)}deg)`, offset: at,
      easing: tour === 'loop' && at >= 0.18 && at < 0.58 ? 'linear' : 'ease-in-out' })), { duration: ms });
    const quiet = motor(id), t0 = Date.now(), colours = ['#f25c54', '#ff9f2e', '#ffd23e', '#43c06b', '#2f9bff', '#8e6bff'];
    let n = 0;
    const tick = setInterval(() => {
      if (document.hidden) return;
      n++;
      if (id === 'plane' && (tour === 'rainbow' || n % 2)) puff(b, tour === 'rainbow' && colours[n % 6]);
      if (id === 'car' && n % 4 === 0) puff(b);
      if (id === 'helicopter' && tour === 'flowers' && Date.now() - t0 > ms * 0.12 && Date.now() - t0 < ms * 0.85 && n % 6 === 0) {
        const r = b.getBoundingClientRect(), a = area.getBoundingClientRect();
        drop(bitSVG(pickOne(['flower', 'flower', 'heart', 'star'])), r.left - a.left + r.width * 0.5, r.top - a.top + r.height * 0.85, S * 0.2, H * 0.5, 0, 2000);
      }
    }, 55);
    const end = () => { clearInterval(tick); quiet(); fly.cancel(); b.classList.remove('goes', 'reverse'); delete flying[id]; };
    flying[id] = end;
    if (id === 'car' && tour === 'jump') { later(b, () => blip(240, 760, 0.35, 0.08), ms * 0.1); later(b, () => { if (flying[id] === end) { blip(160, 80, 0.16, 0.14); } }, ms * 0.3); }
    fly.onfinish = () => { end(); if (id === 'helicopter') blip(180, 110, 0.12, 0.08); done(); };
  };

  layout();
  let size = [W, H];
  relayout = () => { // turned: everybody goes home
    if (size[0] === area.clientWidth && size[1] === area.clientHeight) return;
    Object.values(flying).forEach((stop) => stop());
    layout();
    size = [W, H];
  };
  leaveScreen = () => Object.values(flying).forEach((stop) => stop());
  let hint = 0;
  idleHint = () => rides[hint++ % rides.length].firstChild;
}
