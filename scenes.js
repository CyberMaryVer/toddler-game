/* Дождик, Башня, Бай-бай. Each scene owns its state and lays out its
   artwork and touch targets together, including after a rotation. */
'use strict';

const SCENE_SOUNDS = {
  rain: ['assets/scenes/rain.wav'],
  tower: ['assets/scenes/stack.wav', 'assets/scenes/tumble.wav'],
  bedtime: ['assets/scenes/blanket.wav', 'assets/scenes/switch.wav'],
  tree: [], // its bells are synthesised, see newyear.js
};

/* Shared brushes and stage for the New Year games. */
const { renderRain, renderTower, renderBedtime, SCENE } = (() => {
  const W = 720,
    ink = '#392941',
    white = '#fffefa',
    gold = '#ffcf3f';
  const all = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('');
  const group = (content, attrs = '') => '<g ' + attrs + '>' + content + '</g>';
  const put = (x, y, content, k = 1, angle = 0) => PEN.G(`translate(${x} ${y}) rotate(${angle}) scale(${k})`, content);
  const tag = (id, content) => group(content, `data-part="${id}"`);
  const motion = (cls, content, delay = 0) => group(content, `class="scene-${cls}" style="animation-delay:${delay}s"`);
  const fade = (a, content) => group(content, `opacity="${a}"`);
  const p = (d, color, edge, w = 5) => (edge ? PEN.P(d, color, w, edge) : PEN.F(d, color));
  const l = (d, color, w = 5) => PEN.L(d, color, w);
  const e = (x, y, rx, ry, color, edge, w = 5) => PEN.E(x, y, rx, ry, color, edge ? w : 0, edge);
  const dot = (x, y, r, ...style) => e(x, y, r, r, ...style);
  const box = (x, y, w, h, r, color, edge, sw = 5) => PEN.R(x, y, w, h, r, color, edge ? sw : 0, edge);
  const paint = (id) => 'url(#scene-' + id + ')';
  const light = (id, c) =>
    `<radialGradient id="scene-${id}"><stop stop-color="${c}" stop-opacity=".88"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const label = (ru, en) => (state.lang === 'ru' ? ru : en);
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const sheen = (d, w = 7) => fade(0.52, l(d, white, w));
  const twinkle = (x, y, r, c = white) => put(x, y, p('M0 -20 Q3 -3 16 0 Q3 3 0 20 Q-3 3 -16 0 Q-3 -3 0 -20Z', c, c, 2), r / 20);
  const heart = (x, y, s, c = '#ff5682', line) => put(x, y, p('M0 -10 C-14 -36 -46 -13 -21 11 L0 30 L21 11 C46 -13 14 -36 0 -10Z', c, line, 4), s / 60);
  const starD =
    'M0 -49 Q4 -49 7 -43 L18 -21 L43 -17 Q55 -15 46 -5 L28 12 L32 38 Q34 49 23 44 L0 32 L-23 44 Q-34 49 -32 38 L-28 12 L-46 -5 Q-55 -15 -43 -17 L-18 -21 L-7 -43 Q-4 -49 0 -49Z';
  const star = (x, y, s, c = gold, line) => put(x, y, p(starD, c, line, 5), s / 100);
  function face(x, y, k = 1, mood = 'smile', eyes = 22) {
    const closed = mood === 'sleep',
      laugh = mood === 'happy';
    const eye = (x) =>
      put(
        x,
        0,
        closed
          ? l('M-11 0 Q0 13 11 0', ink, 5)
          : laugh
            ? l('M-10 1 Q0 -13 10 1', ink, 5)
            : e(0, 0, 11.5, 14, white, ink, 3.5) + e(0, 1, 7.7, 10, ink) + dot(-2, -3, 2.9, white),
      );
    return put(
      x,
      y,
      fade(0.78, e(-eyes - 12, 17, 9, 5.8, '#ff86a0') + e(eyes + 12, 17, 9, 5.8, '#ff86a0')) +
        eye(-eyes) +
        eye(eyes) +
        (closed
          ? l('M-7 20 Q0 26 7 20', ink, 4)
          : group(
              mood === 'open' || laugh
                ? p('M-14 16 Q0 19 14 16 C14 39 -14 39 -14 16Z', '#702644', ink, 3.7) + p('M-9 26 Q0 21 9 26 Q1 36 -9 26', '#ff899a')
                : l('M-10 17 Q0 30 10 17', ink, 4.6),
              'class="m-mouth"',
            ) + group(e(0, 27, 12, 14, '#702644', ink, 3.7) + e(0, 34, 7, 4.5, '#ff899a'), 'class="m-sing"')), // the mouth that speaks and sings
      k,
    );
  }
  const flower = (x, y, k, color, mid = gold) => put(x, y, all(5, (i) => put(0, 0, e(0, -14, 10, 13, color), 1, i * 72)) + dot(0, 0, 9, mid), k);
  const sprinkles = (x, y, k) =>
    put(
      x,
      y,
      all(7, (i) => put(0, 0, l('M0 -23 l4 -10', ['#f67677', '#5eb8f3', '#ffbf38', '#6dc9ae'][i % 4], 7), 1, i * 51)),
      k,
    );

  function animate(node, transform, duration, extra = {}) {
    if (!node || !node.animate || reduced()) return;
    node.animate({ transform }, { duration, easing: 'ease-in-out', ...extra });
  }

  // A single pointer drives each scene. dragOrTap also rejects fingers carried
  // over from the menu. Native buttons provide the same actions without a drag.
  function startScene(name, sky, create) {
    const stage = el('div', 'fill play-scene', '<svg aria-hidden="true"></svg>');
    const svg = stage.firstChild;
    const targets = el('div', 'scene-targets');
    const live = el('span', 'scene-status');
    live.setAttribute('role', 'status');
    stage.style.background = sky;
    stage.append(targets, live);
    $screen.appendChild(stage);
    const sounds = SCENE_SOUNDS[name] || [];
    const prefix = `assets/scenes/ru_${name}_`;
    const lines = state.lang === 'ru' ? [...ownVoice.keys()].filter((key) => key.startsWith(prefix)) : [];
    warmVoices([...sounds, ...lines, ...(name === 'rain' || name === 'tower' ? friendVoices(['proud']) : [])]);
    const asked = {};
    let show = null, // the fireworks
      hush = null; // stops the song
    let H = 480,
      busy = false,
      finale = false,
      start = null,
      speech = null,
      speakAfter = 0,
      pending = null,
      holding = null;
    const locked = () => busy || finale;
    const talking = () => performance.now() < speakAfter || voiceBusy();
    const part = (id) => svg.querySelector('[data-part="' + id + '"]');
    const boing = (id) => animate(part(id), ['scale(.92,1.04)', 'scale(1.08,.92)', 'scale(.98,1.03)', 'scale(1)'], 425);
    // playVoice stops the previous clip. Let the effect finish first, but
    // discard a queued response as soon as the child does something else.
    function sound(i, duration) {
      clearTimeout(speech);
      speakAfter = performance.now() + duration;
      playVoice(sounds[i], () => {});
    }
    function speakLine(id, fallback) {
      const src = prefix + id + '.wav';
      const recorded = state.lang === 'ru' && ownVoice.has(src);
      if (!recorded && !fallback) return;
      clearTimeout(speech);
      speech = setTimeout(() => {
        if (!stage.isConnected || document.hidden) return;
        if (recorded) playVoice(src, fallback || (() => {}));
        else {
          stopAllSound(); // one voice at a time, and the lips must not listen to the clip before
          fallback();
        }
        if (game.mouth) lipsFollow(part(game.mouth));
      }, Math.max(0, speakAfter - performance.now()));
    }
    function invite(id) {
      asked[id] = (asked[id] || 0) + 1;
      if (asked[id] <= 3) speakLine(id, game.aloud && (() => game.aloud(id))); // three times is enough
    }
    // The finished picture stays until its phrase has been heard. Taps
    // meanwhile only make it hop, or a child who keeps tapping never sees it.
    // With `singers` (parts, the lowest voice first) there is a party: the
    // phrase, then fireworks and praise, then they sing. A game may bring its
    // own `party`: open() goes with the first rocket, praise() instead of ours,
    // songs, beat(n) with every note, noteAt() -> where a note flies up, after().
    // Without singers: `least` ms, longer if the voice needs it, then after().
    function enjoy(singers, party = {}) {
      finale = true;
      start = null;
      if (!singers) {
        afterVoice(stage, party.least || 2400, 5000, () => {
          finale = false;
          if (party.after) party.after();
        });
        return;
      }
      afterVoice(stage, 1100, party.wait || 5000, () => {
        if (party.open) party.open();
        sfx.tada();
        show = fireworks(part(game.hint()), true);
        later(stage, () => {
          if (party.praise) party.praise();
          else sayFriend('proud', CHAT.proud);
          singers.forEach((id) => lipsFollow(part(id)));
        }, 400);
        afterVoice(stage, 2300, 8000, () => sing(singers, party));
      });
    }
    function sing(singers, party) {
      stopAllSound(); // the mouths no longer follow the voice
      const song = party.songs ? outOfHat(name + ' song', party.songs) : outOfHat('party', CHOIR_SONGS);
      let voice = null;
      const stop = playTune(song, ({ freq }, ms, n) => {
        // higher notes for those who stand higher
        const i = Math.floor(((12 * Math.log2(freq / 261)) / (TUNES[song].span || 8)) * singers.length);
        const who = part(singers[i]);
        const now = (voice = singNote(freq, CHOIR_VOWELS[singers.length > 1 ? i : n % 6]));
        blip(freq * 2, freq * 2, Math.min(0.5, ms / 1000), 0.06, 'triangle');
        who.classList.add('singing');
        setTimeout(() => {
          now.stop();
          who.classList.remove('singing');
        }, ms * 0.8);
        animate(who, ['scale(1)', 'scale(1.07,.93)', 'translateY(-14px) scale(.97,1.06)', 'scale(1)'], Math.min(ms, 420));
        const r = who.getBoundingClientRect(),
          s = stage.getBoundingClientRect(),
          note = el('span', 'choir-note', Math.random() < 0.5 ? '♪' : '♫');
        const y = r.top - s.top - 20,
          beside = y < 40; // no room above the roof
        const [nx, ny] = party.noteAt ? party.noteAt(n) : [r.left - s.left + r.width * (beside ? 1 : 0.3 + Math.random() * 0.4), beside ? 60 : y];
        note.style.cssText = `left:${nx}px;top:${ny}px`;
        note.style.setProperty('--tilt', Math.round(Math.random() * 60 - 30) + 'px');
        note.addEventListener('animationend', () => note.remove());
        stage.append(note);
        if (party.beat) party.beat(n);
      }, () => {
        hush = null;
        finale = false;
        start = null; // a finger that slid over the fireworks must not knock it down when it lifts
        show.fade();
        if (party.after) party.after();
        singers.forEach(boing);
      }, TUNES[song].part || 16);
      hush = () => {
        stop();
        if (voice) voice.stop();
      };
    }
    // Something that happens under a finger that stays; hold() forgets it.
    function hold(ms, then) {
      clearTimeout(holding);
      if (then) holding = setTimeout(() => { if (stage.isConnected && start) then(); }, ms);
    }
    function pause(ms, then) {
      busy = true;
      pending = setTimeout(() => {
        pending = null;
        busy = false;
        if (stage.isConnected) then?.();
      }, ms);
    }
    function burst(x, y, hearts = false) {
      if (reduced() || !svg.animate) return;
      const bits = document.createElementNS(svg.namespaceURI, 'g');
      bits.setAttribute('transform', `translate(${x} ${y})`);
      bits.setAttribute('class', 'burst');
      bits.innerHTML = all(10, (i) =>
        group(
          hearts
            ? heart(0, 0, 22 + (i % 3) * 8, i % 2 ? '#ff6993' : '#ff9db4', '#d93965')
            : i % 2
              ? star(0, 0, 24, ['#ff5a83', '#ffb731', '#ffda54', '#8067dc', '#4ac5a6'][i % 5])
              : twinkle(0, 0, 15),
        ),
      );
      svg.append(bits);
      Array.from(bits.children).forEach((g, i) => {
        const dx = Math.cos(i * 0.628) * 95,
          dy = Math.sin(i * 0.628) * 68 - (hearts ? 75 : 24);
        const fx = g.animate(
          [
            { transform: 'scale(.25)', opacity: 0.35 },
            { transform: `translate(${dx * 0.76}px,${dy - 32}px) scale(1.3)`, opacity: 1, offset: 0.48 },
            { transform: `translate(${dx}px,${dy + 32}px) scale(.65)`, opacity: 0 },
          ],
          { duration: 630 + i * 17, fill: 'forwards' },
        );
        if (i === 9) fx.onfinish = () => bits.remove();
      });
    }
    function target(id, text, x, y, w, h) {
      const button = el('button', 'scene-target');
      button.type = 'button';
      button.dataset.key = id;
      button.setAttribute('aria-label', text);
      button.style.cssText = `left:${(x / W) * 100}%;top:${(y / H) * 100}%;width:${(w / W) * 100}%;height:${(h / H) * 100}%`;
      button.onclick = (ev) => {
        if (ev.detail || locked() || start || Date.now() < inputFreezeUntil) return;
        const pt = { x: x + w / 2, y: y + h / 2, id };
        game.tap(pt, pt);
      };
      targets.appendChild(button);
    }
    function draw() {
      const key = document.activeElement?.dataset.key;
      targets.replaceChildren();
      const flying = svg.querySelectorAll('.burst');
      svg.innerHTML = game.draw(H);
      svg.append(...flying);
      if (game.mouth && voiceBusy()) lipsFollow(part(game.mouth)); // the one who speaks has just been drawn anew
      if (key !== undefined) (targets.querySelector('[data-key="' + key + '"]') || targets.querySelector(':not([data-key="tower"])') || targets.firstChild)?.focus({ preventScroll: true });
    }
    function point(ev) {
      const r = svg.getBoundingClientRect();
      return { x: clamp(((ev.clientX - r.left) * W) / r.width, 0, W), y: clamp(((ev.clientY - r.top) * H) / r.height, 0, H) };
    }
    const game = create({
      part,
      draw,
      boing,
      sound,
      pause,
      burst,
      target,
      enjoy,
      hold,
      talking,
      say: (id, ru, en, fallback) => {
        live.textContent = label(ru, en);
        speakLine(id, fallback);
      },
    });
    dragOrTap(stage, {
      newest: () => !start,
      start(ev) {
        if (ev.button !== 0) return false;
        hold();
        if (start && !locked()) draw(); // the resting finger may have shifted something
        // the wave that invites the child would hold the thing back from the finger
        stage.querySelectorAll('.nudge').forEach((n) => n.classList.remove('nudge'));
        start = point(ev);
        start.id = game.pick(start);
        start.late = start.restart = locked(); // too early for a tap, but a drag may go on once the scene is ready
        if (finale) {
          if (!show || !show.burst(ev.clientX, ev.clientY)) burst(start.x, start.y, name === 'bedtime');
          boing(game.hint());
        }
      },
      move(dx, dy, ev) {
        if (!start || locked() || (start.late && Math.hypot(dx, dy) < TAP_MOVE)) return;
        start.late = false;
        if (game.move(start, point(ev)) !== 'done') return;
        start = null;
        return 'done';
      },
      end(tap, ev) {
        const from = start;
        start = null;
        hold();
        if (!from || locked() || (tap && from.late)) return;
        from.tap = tap;
        if (ev.type === 'pointercancel') draw();
        else game.tap(from, point(ev));
      },
    });
    idleHint = () => {
      if (locked() || start) return null;
      const prompt = game.prompt();
      if (prompt && !voiceBusy()) invite(prompt);
      return reduced() ? null : part(game.hint());
    };
    leaveScreen = () => {
      clearTimeout(pending);
      clearTimeout(speech);
      clearTimeout(holding);
      if (hush) hush();
      if (show) show.stop();
    };
    relayout = () => {
      start = null;
      hold();
      H = Math.max(480, Math.round((W * stage.clientHeight) / stage.clientWidth));
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      draw();
    };
    relayout();
    // the voice that says the name of the game finishes first; a child who plays already needs no invitation
    afterVoice(stage, 700, 3000, () => { if (!speakAfter && !live.textContent && !start && game.prompt(true)) invite(game.prompt()); });
  }

  /* Цветы */
  function bee(x, y, k) {
    return put(
      x,
      y,
      motion(
        'float',
        e(-8, -19, 11, 20, white, '#60afbf', 3) +
          e(8, -20, 11, 17, white, '#60afbf', 3) +
          e(0, 0, 29, 21, '#ffce3a', '#74463c', 4) +
          l('M-14 -16 Q-24 0 -14 16 M0 -19 Q-8 -4 -1 19', '#74463c', 7) +
          dot(14, -3, 3.8, ink) +
          l('M12 5 Q18 10 21 4', ink, 2.5),
      ),
      k,
      12,
    );
  }
  const gardenX = [142, 360, 578];
  function plant(i, bloom, lift) {
    const h = [106, 138, 111][i] + lift,
      tone = ['#ff6c95', '#ffba26', '#af79ff'][i],
      edge = ['#ce3762', '#d77a14', '#7644c1'][i];
    const head =
      all(8, (j) => put(0, 0, e(0, -50, 24, 33, tone, edge, 5), 1, j * 45)) +
      dot(0, 0, 55, tone) +
      dot(0, 0, 46, i === 1 ? '#fff1a2' : '#ffdf62', i === 1 ? '#de8912' : '#eb9d19', 4) +
      face(0, -5, 0.91, i === 1 ? 'open' : 'smile', 18);
    const stem = bloom ? `M0 0 Q-10 -36 0 -${h}` : `M0 0 Q-4 -27 0 -${47 + lift * 0.38}`;
    return put(
      gardenX[i],
      418,
      e(0, 4, 70, 12, '#5eb443') +
        tag(
          'plant' + i,
          l(stem, '#258453', 14) +
            l(stem, '#6cc948', 6) +
            p('M-1 -11 Q-59 -7 -69 -62 Q-11 -65 -1 -11Z M1 -3 Q12 -55 69 -45 Q53 2 1 -3Z', '#61c847', '#29864b', 5) +
            l('M-5 -12 L-44 -42 M4 -6 L45 -32', '#349a42', 4) +
            (bloom
              ? put(0, -h, motion('breathe', head, -i * 0.8), i === 1 ? 1.07 : 0.96, i === 2 ? 8 : -6)
              : put(
                  0,
                  -66 - lift * 0.38,
                  motion(
                    'hint',
                    p('M0 6 Q-46 0 -31 -43 L-13 -32 L0 -55 L14 -31 L33 -43 Q45 -2 0 6Z', tone, edge) +
                      sheen('M-21 -24 Q-21 -13 -15 -12', 5) +
                      p('M0 18 Q-27 11 -31 -7 Q-11 -9 0 3 Q12 -8 31 -7 Q27 11 0 18Z', '#7ed94d', '#29864b', 4),
                  ),
                  1,
                  i === 0 ? -9 : 8,
                )),
        ),
    );
  }
  function rainCloud() {
    return (
      p('M-106 50 C-176 48 -178 -39 -112 -43 C-102 -86 -53 -88 -29 -65 C12 -125 103 -100 109 -33 C175 -21 165 49 106 50Z', white, '#4386be', 6) +
      p('M-150 6 Q-142 42 -106 43 H105 Q143 43 150 9 Q129 29 85 28 H-101 Q-131 28 -150 6', '#e0f5ff') +
      face(0, -18, 1.41, 'open', 28)
    );
  }
  function rainbow(legs) { // legs: down to the hills, which are lower on a tall screen
    return ['#ff7085', '#ffb33d', '#ffdf49', '#6ad495', '#65bfff', '#b38bf7']
      .map((c, i) => {
        const r = 309 - i * 18;
        return l(`M${360 - r} ${348 + legs} v${-legs} a${r} ${r} 0 0 1 ${2 * r} 0 v${legs}`, c, 19);
      })
      .join('');
  }
  const grass = (x, y, k = 1, c = '#59af42') => put(x, y, l('M-12 -11 L-4 0 M2 -2 L7 -21 M10 1 L19 -8', c, 5), k);
  function renderRain() {
    startScene('rain', 'linear-gradient(#83d9ff,#edfaff)', ({ part, draw, boing, sound, pause, burst, target, enjoy, hold, say }) => {
      const flowers = [true, false, false];
      let cloudX = 166, // above the open flower: it must not rain on a bud that stays shut
        lift = 0,
        ground = 0,
        split = 0;
      const done = () => flowers.every(Boolean);
      const column = (x) => Math.min(2, Math.floor(x / 240));
      const cloudAt = (x) => clamp(x, 166, 554);
      // The cloud keeps to the finger that took it, and comes to a finger beside it.
      const held = (from, q) => {
        if (from.cloudX === undefined) from.cloudX = cloudX;
        return cloudAt(from.id === 'cloud' ? from.cloudX + q.x - from.x : q.x);
      };
      function bloom(i) {
        flowers[i] = true;
        draw();
        boing('plant' + i);
        burst(gardenX[i], ground + 302 - lift);
        if (done()) {
          animate(part('bow'), ['translateY(260px)', 'translateY(0)'], 670);
          say('rainbow', 'Все цветы раскрылись! Радуга!', 'All three flowers bloomed! A rainbow!');
          enjoy(['plant0', 'plant1', 'plant2']);
        } else say('bloom', 'Цветок распустился!', 'A flower bloomed!');
      }
      return {
        draw(H) {
          ground = H - 480;
          lift = ground * 0.22;
          const cy = 116 + ground * 0.29;
          split = cy + 84 + ground * 0.2;
          const won = done();
          if (won) target('again', label('Посадить новые цветы', 'Plant new flowers'), 0, 0, W, H);
          else {
            target('cloud', label('Полить цветы', 'Water the flowers'), 0, 0, W, split);
            const names = [label('Розовый цветок', 'Pink flower'), label('Жёлтый цветок', 'Yellow flower'), label('Сиреневый цветок', 'Purple flower')];
            names.forEach((name, i) => target(i, name, i * 240, split, 240, H - split));
          }
          const sky =
            (won ? put(0, ground * 0.79, tag('bow', rainbow(ground * 0.21))) : '') +
            (won && ground < 360
              ? ''
              : put(
                  604,
                  95,
                  all(12, (i) => put(0, 0, l('M0 -66 v-12', '#ffb432', 10), 1, i * 30)) + dot(0, 0, 54, '#ffdd5b', '#f8a72b', 5) + face(0, -5, 0.96, 'happy'),
                  1,
                  -10,
                )) +
            put(
              0,
              ground * 0.56,
              fade(
                0.65,
                p('M-20 163 Q-4 134 17 139 C19 91 79 85 89 128 Q131 114 140 163Z M603 224 Q609 197 642 202 C655 154 704 169 708 194 L740 224Z', white),
              ),
            );
          const meadow = put(
            0,
            ground,
            p('M0 300 Q120 185 324 307 Q546 192 720 259 V480 H0Z', '#89dba1') +
              p('M0 289 Q220 344 379 298 Q554 250 720 319 V480 H0Z', '#b7e97a') +
              p('M0 352 Q210 288 527 346 Q649 368 720 335 V480 H0Z', '#8cd957') +
              [
                [24, 391, 0.75],
                [255, 369, 0.95],
                [485, 429, 0.65],
                [675, 394, 0.85],
                [318, 460, 0.6],
                [202, 450, 0.55],
              ]
                .map((a) => grass(...a))
                .join('') +
              flower(43, 441, 0.65, white) +
              flower(668, 443, 0.81, white) +
              flower(471, 380, 0.51, '#fffac4') +
              flower(243, 415, 0.58, '#fdf7e7') +
              all(3, (i) => plant(i, flowers[i], lift)),
          );
          const drops = all(ground > 260 ? 9 : 5, (i) =>
            put(
              -108 + ((i * 0.618) % 1) * 216,
              80 + (i % 3) * 24,
              motion('rain', p('M0 -17 C-6 -6 -20 7 -8 16 Q0 22 8 16 C20 7 6 -6 0 -17Z', '#40aef9', '#2589d7', 3), -1.4 * ((i * 0.382 + (i % 2) * 0.5) % 1)),
              0.9,
            ),
          );
          const cloud = put(
            cloudX,
            cy,
            tag('cloud', motion('float', tag('puff', rainCloud())) + (won ? '' : group(drops, `style="--fall:${72 + ground * 0.59}px"`))),
          );
          const visitor = bee(cloudX > 295 ? 92 : 440, won ? cy + 30 : 72 + ground * 0.19, won ? 1.2 : 1);
          return (
            sky + visitor + cloud + meadow + (won ? motion('shine', twinkle(59, cy + 24, 19) + twinkle(544, cy + 36, 11) + twinkle(202, cy + 91, 18)) : '')
          );
        },
        pick: (q) => (q.y < split && Math.abs(q.x - cloudX) < 165 ? 'cloud' : column(q.x)),
        move(from, q) {
          if (done()) return;
          const x = (from.now = held(from, q));
          part('cloud').setAttribute('transform', `translate(${x - cloudX} 0)`);
          // Rain that stays above a bud opens it, the finger need not let go.
          // A trembling finger must not lose it at the edge.
          const over = gardenX.findIndex((at, i) => !flowers[i] && Math.abs(x - cloudAt(at)) < (i === from.over ? 85 : 60));
          if (over === from.over) return;
          from.over = over;
          hold();
          if (over < 0) return;
          if (!(performance.now() < from.wet)) {
            sound(0, 410);
            from.wet = performance.now() + 410;
          }
          hold(430, () => {
            from.watered = true;
            cloudX = from.now;
            bloom(over);
          });
        },
        tap(from, q) {
          if (done()) {
            sound(0, 410);
            flowers.fill(false);
            cloudX = 360;
            draw();
            boing('puff');
            say('buds', 'Три бутона на полянке!', 'Three new buds');
            return;
          }
          const x = held(from, q);
          let i = column(x);
          if (flowers[i] && from.watered) {
            cloudX = x;
            draw();
            return;
          }
          // A tap on an open flower waters another bud.
          if (flowers[i]) i = flowers.findIndex((v) => !v);
          sound(0, 410);
          const offset = part('cloud').hasAttribute('transform') ? x : cloudX;
          cloudX = cloudAt(gardenX[i]);
          draw();
          animate(part('cloud'), [`translateX(${offset - cloudX}px)`, 'translateX(0)'], 240);
          boing('puff');
          pause(reduced() ? 80 : 410, () => bloom(i));
        },
        prompt: () => (done() ? null : 'ask'),
        hint: () => (done() ? 'bow' : 'puff'),
      };
    });
  }

  /* Башня */
  const bricks = [
    ['#9c71fa', '#613cb0'],
    ['#50bcf7', '#2077bf'],
    ['#5cd89a', '#208e65'],
    ['#ffce43', '#cc8414'],
    ['#ff746b', '#c6444a'],
  ];
  const roofPath = 'M-104 25 L-12 -52 Q0 -63 12 -52 L104 25 Q115 42 95 42 H-95 Q-115 42 -104 25Z';
  function block(i) {
    const [c, b] = bricks[i],
      roof = i === 4;
    return roof
      ? p(roofPath, c, b, 6) + sheen('M-64 7 L-16 -33', 7) + face(0, 9, 0.81, 'happy', 20)
      : box(-91, -39, 182, 78, 16, c, b, 6) +
          p('M-87 14 Q-85 26 -70 26 H70 Q85 26 87 14 V24 Q87 36 75 36 H-75 Q-87 36 -87 24Z', b + '55') +
          sheen('M-75 -16 Q-75 -27 -63 -27 H-39', 6) +
          (i % 2 ? dot(70, 16, 7, white + 'bb') : star(67, 0, 21, white + 'cc')) +
          face(0, -8, 0.94, ['smile', 'open', 'happy', 'smile'][i], 21);
  }

  function room(H, base) {
    const floor = base - 93,
      rug = H - base;
    return (
      all(11, (i) => box(i * 72 - 15, 0, 31, floor, 0, '#ffffff26')) +
      l('M-20 4 Q335 118 740 0', '#bb715b', 5) +
      all(9, (i) =>
        put(
          40 + i * 80,
          20 + 36 * Math.sin(i * 0.39),
          p('M-30 0 H30 L4 50 Q0 57 -4 50Z', ['#ff817a', '#76c9ce', '#ffbc4f', '#ac94ef'][i % 4]),
          1,
          14 - i * 3.5,
        ),
      ) +
      box(0, floor, 720, 42, 0, '#fff0cf') +
      box(0, floor + 30, 720, H, 0, '#eba16a') +
      box(0, floor + 39, 720, H, 0, '#ffc786') +
      all(Math.ceil(rug / 62), (i) => l(`M0 ${base - 12 + i * 62} H720`, '#edb06e', 4)) +
      e(360, base + rug * 0.46, 420, rug * 0.54 + 25, '#5cc4ba', '#309d97', 6) +
      e(360, base + rug * 0.46, 364, rug * 0.54 + 6, '#89dbcd') +
      star(67, 147, 40, '#ffb960') +
      star(632, 133, 48, '#ffb960') +
      dot(144, 118, 7, '#fffaf1') +
      dot(542, 169, 9, '#fffaf1')
    );
  }

  function renderTower() {
    startScene('tower', 'linear-gradient(#ffd5a7,#fff3d4)', ({ part, draw, sound, pause, burst, target, enjoy, say }) => {
      const stack = [0, 1],
        roof = 4;
      // The place of each loose piece on the floor. It keeps it until it is stacked.
      const place = [null, null, 0, 1, 2];
      const names = [
        label('Фиолетовый кубик', 'Purple block'),
        label('Голубой кубик', 'Blue block'),
        label('Зелёный кубик', 'Green block'),
        label('Жёлтый кубик', 'Yellow block'),
        label('Крыша', 'Roof'),
      ];
      const stacked = (i) => stack.includes(i);
      let spots, height, scale, base;
      function positions(H) {
        // On a phone, keep the loose blocks below the tower. On a wide
        // screen, leave space on both sides, even with the roof on first.
        const tall = H >= 830;
        scale = tall ? Math.min(1.58, (H - 330) / 420) : 1;
        base = tall ? H - 354 : H - 73;
        const floor = tall
          ? [
              [120, H - 89],
              [600, H - 89],
              [360, H - 89],
              [200, H - 226],
              [520, H - 226],
            ]
          : [
              [130, H - 88],
              [590, H - 88],
              [130, H - 223],
              [590, H - 223],
              [360, H - 88],
            ];
        // On a wide screen the last place is where the tower stands.
        const usable = tall || !stack.length ? 5 : 4;
        bricks.forEach((_, i) => { if (stacked(i) || place[i] >= usable) place[i] = null; });
        spots = bricks.map((_, i) => {
          if (!stacked(i)) {
            if (place[i] === null) place[i] = floor.findIndex((_, j) => !place.includes(j));
            const [x, y] = floor[place[i]];
            return { x, y, k: 1 };
          }
          return { x: 360, y: base - scale * (82 * stack.indexOf(i) + (i === roof ? 3 : 0)), k: scale };
        });
      }
      // The outline is also a shortcut: tapping it lifts a loose piece.
      function outline() {
        if (height < 830 || stacked(roof)) return '';
        return all(5 - stack.length, (j) => {
          const row = stack.length + j;
          const shape = row === roof ? p(roofPath, '#fffbec', '#ca8e5b', 4) : box(-90, -36, 180, 72, 16, '#fffbec', '#ca8e5b', 4);
          return put(360, base - row * 82 * scale, group(shape, 'stroke-dasharray="9 10" opacity=".61"'), scale * 0.94);
        });
      }
      function pick(q) {
        if (height >= 830 && !stacked(roof) && q.y < base - (82 * stack.length - 38) * scale && Math.abs(q.x - 360) < 112 * scale) {
          return q.y < base - 287 * scale ? roof : spots.findIndex((_, i) => !stacked(i));
        }
        // Only a touch on the tower itself is meant for the tower. Anywhere
        // else the nearest loose piece answers, while there is one.
        const n = stack.length;
        const onTower = n === 5 || (n > 0 && Math.abs(q.x - 360) < 113 * scale && q.y > spots[stack[n - 1]].y - 64 * scale && q.y < base + 45 * scale);
        const distance = (i) => Math.hypot(spots[i].x - q.x, spots[i].y - q.y);
        return [0, 1, 2, 3, 4].filter((i) => stacked(i) === onTower).reduce((best, i) => (distance(i) < distance(best) ? i : best));
      }
      function fly(before, ms, lift) {
        spots.forEach(({ x, y, k }, j) => {
          const dx = before[j].x - x,
            dy = before[j].y - y;
          if (!dx && !dy) return;
          const mid = Math.max(60 - y, Math.min(dy, 0) - lift);
          animate(
            part('b' + j),
            [
              `translate(${dx}px,${dy}px) scale(${before[j].k / k})`,
              `translate(${dx * 0.55}px,${mid}px) rotate(${dx > 0 ? -13 : 13}deg)`,
              'translateY(2px) scale(1.05,.93)',
              'translateY(-7px)',
              'translateY(0)',
            ],
            ms,
          );
        });
      }
      return {
        pick,
        draw(H) {
          height = H;
          positions(H);
          const full = stack.length === 5;
          if (stack.length) {
            const top = spots[stack[stack.length - 1]].y;
            const y = Math.max(0, top - 64 * scale);
            target('tower', label('Уронить башню', 'Knock down the tower'), 360 - 113 * scale, y, 226 * scale, base + 61 * scale - y);
          }
          return (
            room(H, base) +
            (H < 830 ? all(2, (j) => box(15 + j * 460, H - 181, 230, 15, 7, '#e79a63', '#b5684a', 4)) : '') + // shelves
            outline() +
            (full
              ? put(
                  0,
                  base - 407,
                  motion('shine', twinkle(192, 143, 24) + twinkle(512, 210, 21) + twinkle(580, 292, 29) + twinkle(101, 282, 17)) +
                    sprinkles(103, 219, 1.5) +
                    sprinkles(595, 114, 1.18) +
                    heart(596, 331, 54, '#ff7492', '#ca4854') +
                    heart(126, 342, 43, '#ff7492', '#ca4854'),
                )
              : '') +
            (stack.length ? e(360, base + 40 * scale, 100 * scale, 12 * scale, '#46998866') : '') +
            all(5, (i) => {
              const { x, y, k } = spots[i];
              if (!stacked(i)) target(i, names[i], x - 112, y - 65, 224, 130);
              return (stacked(i) ? '' : e(x, y + 42, 94, 13, '#99533739')) + put(x, y, tag('b' + i, put(0, 0, block(i), k)));
            })
          );
        },
        move(from, q) {
          const i = from.id;
          // The top piece can be taken off again. Pulled lower down, the tower falls at once.
          if (stacked(i) && i !== stack[stack.length - 1]) {
            this.tap(from, q);
            return 'done';
          }
          const b = part('b' + i);
          if (!from.shift) {
            b.getAnimations().forEach((a) => a.cancel());
            b.ownerSVGElement.append(b.parentNode);
            // A piece called from beside it, or by its outline, comes to the finger.
            const { x, y, k } = spots[i];
            const onIt = Math.abs(from.x - x) < 112 * k && Math.abs(from.y - y) < 65 * k;
            from.shift = onIt ? { x: from.x, y: from.y } : { x, y };
          }
          const dx = q.x - from.shift.x,
            dy = q.y - from.shift.y;
          b.setAttribute('transform', `translate(${dx} ${dy})`);
        },
        tap(from, q) {
          const i = from.id === 'tower' ? stack[0] : from.id;
          const before = spots;
          if (from.shift) {
            before[i].x += q.x - from.shift.x;
            before[i].y += q.y - from.shift.y;
          }
          if (stacked(i) && from.shift && !from.tap) {
            sound(0, 210);
            if (Math.hypot(q.x - from.shift.x, q.y - from.shift.y) > 60) {
              stack.pop();
              say('off', 'Кубик на полу', 'Off the tower');
            }
            draw();
            fly(before, 490, 55);
            pause(reduced() ? 90 : 300);
            return;
          }
          const fall = stacked(i);
          if (fall) {
            sound(1, 680);
            stack.length = 0;
            say('fall', 'Бух! Кубики разлетелись!', 'Down come the blocks!');
          } else {
            sound(0, 210);
            // The roof is always welcome. Further blocks slip underneath it.
            if (stacked(roof)) stack.splice(stack.length - 1, 0, i);
            else stack.push(i);
            if (stack.length === 5) say('ready', 'Башня готова!', 'Tower complete!');
            else if (i === roof) say('roof', 'Крыша на месте!', 'Roof in place!');
            else say('block', 'Кубик на месте!', 'In place!');
          }
          draw();
          fly(before, fall ? 620 : 490, fall ? 22 : 55);
          if (fall) burst(360, height - 118);
          else if (stack.length === 5) {
            burst(360, spots[roof].y + 30, true);
            enjoy(stack.map((j) => 'b' + j));
          }
          pause(reduced() ? 90 : fall ? 480 : 300);
        },
        prompt: () => (stack.length === 5 ? null : 'ask'),
        hint: () => 'b' + (stack.length === 5 ? roof : spots.findIndex((_, i) => !stacked(i))),
      };
    });
  }

  /* Бай-бай */
  function critter(asleep) {
    const violet = '#8056df',
      deep = '#583aa4';
    return (
      p('M-65 -39 Q-103 -71 -83 -104 Q-50 -92 -40 -46Z M65 -39 Q103 -71 83 -104 Q50 -92 40 -46Z', '#ffeaa8', deep, 6) +
      p('M-95 32 C-101 -26 -78 -75 0 -75 C78 -75 101 -26 95 32 C91 90 56 102 0 102 C-56 102 -91 90 -95 32Z', violet, deep, 6) +
      e(-67, 47, 10, 8, '#a887ff') +
      dot(63, 46, 11, '#a887ff') +
      dot(43, 60, 6, '#a887ff') +
      sheen('M-63 -38 Q-53 -51 -34 -54', 7) +
      face(0, -8, 1.68, asleep ? 'sleep' : 'smile', 21)
    );
  }
  function moon() {
    return put(
      566,
      107,
      p('M39 37 C-55 45 -51 -37 -10 -66 C-78 -63 -102 28 -40 60 Q6 84 39 37Z', '#ffe384', '#e7a239', 4) +
        l('M-53 12 Q-48 19 -41 12 M-40 29 Q-35 33 -31 29', '#8b5448', 3.6) +
        e(-58, 25, 7, 4, '#ff9a7b'),
      0.96,
      -14,
    );
  }
  function nightlight(on) {
    const mid = on ? '#ffdf69' : '#9d89c1',
      st = on ? '#c7732e' : '#564d91';
    return (
      (on ? dot(0, -36, 165, paint('glow')) : '') +
      box(-81, 42, 164, 119, 14, '#91507e', '#542e69', 5) +
      box(-92, 30, 184, 28, 12, '#f29f85', '#854262', 5) +
      box(-64, 71, 128, 58, 9, '#b46189', '#854262', 4) +
      dot(0, 97, 10, '#ffc576', '#794067', 3) +
      tag(
        'lamp',
        box(-60, 10, 120, 21, 9, '#ba6b60', '#6f405e', 5) +
          p('M-69 -18 L-65 -99 Q-63 -121 -49 -109 L-22 -87 Q0 -94 22 -87 L49 -109 Q63 -119 65 -101 L69 -19 Q71 13 41 15 H-41 Q-71 13 -69 -18Z', mid, st, 5) +
          p('M-52 -92 L-34 -77 L-52 -68Z M52 -92 L34 -77 L52 -68Z', on ? '#ffa87d' : '#d891ba') +
          face(0, -47, 1.08, on ? 'happy' : 'sleep', 25) +
          sheen('M-52 -48 V-32', 6),
      ) +
      (on ? motion('shine', l('M-93 -74 l-16 -14 M-3 -124 v-24 M90 -93 l12 -19', '#ffed93', 7)) : '')
    );
  }
  function blanket(up) {
    const y = up ? 294 : 380;
    return put(
      0,
      y,
      p('M-6 0 H429 Q471 0 485 57 L508 233 H-6Z', '#357dd8', '#34388d', 6) +
        all(3, (i) =>
          all(5, (j) => put(35 + j * 100 + (i % 2 ? 37 : 0), 73 + i * 75, (i + j) % 2 ? star(0, 0, 45, '#fed356') : dot(0, 0, 13, '#77c6ff'), 1, j * 17)),
        ) +
        p('M-14 0 Q72 -27 205 -6 Q363 15 430 -3 Q460 -8 469 14 L471 27 Q471 46 451 49 Q370 68 205 43 Q101 24 -15 48Z', '#7ed6f2', '#374b9c', 6) +
        group(l('M-6 28 Q112 4 226 27 Q357 51 451 32', '#d4fffb', 4), 'stroke-dasharray="10 13"'),
    );
  }
  function renderBedtime() {
    warmVoices(friendVoices(['night', 'hello']));
    startScene('bedtime', 'linear-gradient(#443787,#9782e4)', ({ part, draw, boing, sound, pause, burst, target, enjoy, talking, say }) => {
      let up = false,
        on = true,
        bedY = 0,
        k = 1,
        lampX = 0,
        lampY = 0;
      const asleep = () => up && !on;
      const pick = (q) => (q.x >= lampX && q.y >= lampY - 170 ? 'lamp' : 'bed');
      const travel = { duvet: 86, hands: 75 }; // how far each goes when the monster is tucked in
      const pulled = (id, share) => (share * travel[id]).toFixed(1);
      return {
        pick,
        draw(H) {
          const extra = H - 480;
          k = 1 + Math.min(0.54, extra * 0.00083);
          bedY = H - 480 * k;
          lampX = 495 + (k - 1) * 66; // to the right of the paw, which grows with the bed
          lampY = H - 150;
          const falling = asleep();
          target(
            'bed',
            falling ? label('Разбудить монстрика', 'Wake up') : up ? label('Погладить монстрика', 'Pat the monster') : label('Укрыть монстрика', 'Tuck in'),
            0,
            0,
            lampX,
            H,
          );
          target('lamp', on ? label('Погасить ночник', 'Turn the light off') : label('Включить ночник', 'Turn the light on'), lampX, lampY - 170, 720 - lampX, 320);
          const mobile = (x, y, size, c, edge) => l(`M${x} 0 V${y}`, '#c5c7ff', 4) + put(x, y, motion('move', star(0, 0, size * k, c, edge), -x * 0.004));
          const sky =
            light('glow', '#fff58a') +
            light('moonlight', '#bec5ff') +
            dot(525, 105 + extra * 0.18, 167 * k, paint('moonlight')) +
            all(23 + Math.floor(extra / 28), (i) =>
              put(
                (42 + i * 157) % 708,
                22 + ((i * 0.618) % 1) * (242 + extra * 0.8),
                motion('shine', i % 4 === 0 ? star(0, 0, 22, '#ffffb6') : twinkle(0, 0, 6 + (i % 6), '#efdeff'), -i * 0.23),
              ),
            ) +
            put(560, 100 + extra * 0.18, put(-560, -100, moon()), k) +
            mobile(95, 107 + extra * 0.39, 67, gold, '#cc7e29') +
            mobile(312, 61 + extra * 0.17, 44, '#ffc85e', '#c67335') +
            mobile(400, 110 + extra * 0.325, 53, '#ff9aad', '#b43a73');
          const bed = put(
            0,
            bedY,
            p('M0 303 Q318 321 738 303 V480 H-8Z', '#7356b2') +
              box(-25, 153, 489, 306, 62, '#d47d71', '#8c476c', 7) +
              box(-13, 174, 456, 255, 50, '#f49b81', '#b35768', 5) +
              box(-30, 286, 513, 185, 64, '#e6ddff', '#654c99', 6) +
              put(
                223,
                256,
                p(
                  'M-189 -53 Q-218 -144 -125 -107 Q0 -125 125 -107 Q214 -145 189 -53 Q209 11 185 53 Q209 124 119 101 H-119 Q-216 130 -188 53 Q-210 0 -189 -53Z',
                  '#fff3e9',
                  '#c5a1d8',
                  6,
                ) + l('M-166 -65 l23 17 M163 -63 l-22 16', '#edc8d0', 7),
              ) +
              put(219, falling ? 227 : 233, tag('friend', motion('breathe', critter(falling))), 1.25, falling ? -6 : 0) +
              tag('duvet', blanket(up)) +
              put(
                211,
                up ? 301 : 376,
                tag(
                  'hands',
                  [-1, 1]
                    .map((side) => put(side * 102, 0, e(0, 0, 32, 23, '#976eff', '#52339f', 5) + l('M-11 6 V15 M8 6 V15', '#633dba', 4), 1, side * 7))
                    .join(''),
                ),
              ) +
              (falling ? put(329, 168, motion('float', heart(0, 0, 42, '#ff93b2', '#eb597d') + heart(34, -33, 25, '#ffc1d6'))) : ''),
            k,
          );
          return (
            sky +
            bed +
            put(589 + (k - 1) * 66, lampY, nightlight(on)) +
            (!on
              ? fade(0.32, box(0, 0, 720, H, 0, '#131452')) +
                motion(
                  'shine',
                  twinkle(203, 45, 16, '#ffd45b') + twinkle(625, 241, 19, '#fffbb2') + twinkle(129, 132, 14) + twinkle(389, 220, 12) + twinkle(514, 182, 12),
                )
              : '')
          );
        },
        // The blanket goes up and down with the finger that took it.
        move(from, q) {
          if (from.id !== 'bed' || from.y < bedY + ((up ? 294 : 380) - 60) * k) return;
          const share = clamp((q.y - from.y) / k / travel.duvet, up ? 0 : -1, up ? 1 : 0);
          for (const id in travel) {
            if (from.share === undefined) part(id).getAnimations().forEach((a) => a.cancel());
            part(id).setAttribute('transform', `translate(0 ${pulled(id, share)})`);
          }
          from.share = share;
        },
        tap(from, q) {
          const lamp = from.id === 'lamp',
            waking = asleep(),
            prev = up,
            share = from.share || 0;
          // from where it was let go to where it belongs now
          const glide = () => {
            const way = share + (up ? 1 : 0) - (prev ? 1 : 0);
            if (way) for (const id in travel) animate(part(id), [`translateY(${pulled(id, way)}px)`, 'translateY(0)'], 530);
          };
          const still = Math.abs(share) < (up ? 0.4 : 0.2);
          const stroke = still && Math.abs(q.x - from.x) > Math.abs(q.y - from.y); // across the blanket: as good as a tap
          if (from.share !== undefined && !from.tap && !stroke) {
            if (still) { // hardly moved, or pulled where it cannot go
              draw();
              glide();
              if (!share) boing('duvet');
              return;
            }
            if (up && !waking) {
              up = false;
              draw();
              glide();
              sound(0, 430);
              say('ask', 'Укроем монстрика?', 'Shall we tuck the monster in?');
              pause(310);
              return;
            }
          }
          if (waking) {
            on = true;
            up = false;
          } else if (lamp) on = !on;
          else up = true;
          draw();
          glide();
          if (lamp || waking) boing('lamp');
          if (!lamp && prev && !waking) {
            burst(218 * k, bedY + 200 * k, true);
            boing('friend');
            boing('lamp');
            if (talking()) { // let the phrase finish
              pause(310);
              return;
            }
          }
          sound(lamp || waking ? 1 : 0, asleep() || waking ? 480 : lamp ? 300 : 430);
          if (asleep() || waking) {
            const line = waking ? 'hello' : 'night';
            say(waking ? 'morning' : 'night', waking ? 'Доброе утро!' : 'Спокойной ночи!', waking ? 'Good morning!' : 'Good night!',
              () => sayFriend(line, CHAT[line]));
            if (!waking) enjoy();
            pause(480);
          } else {
            if (!on) say('dark', 'Ночник погас.', 'The light is off');
            else if (up) say('warm', 'Монстрику тепло!', 'All tucked in');
            else say('light', 'Ночник светит!', 'The light is on');
            pause(310);
          }
        },
        prompt: () => (asleep() ? null : up ? 'lamp' : 'ask'),
        hint: () => (asleep() ? 'friend' : up ? 'lamp' : 'hands'),
      };
    });
  }
  const SCENE = { W, ink, white, gold, all, group, put, tag, motion, fade, p, l, e, dot, box, paint, light, clamp, label, reduced, sheen, twinkle, heart, star, face, animate, startScene };
  return { renderRain, renderTower, renderBedtime, SCENE };
})();
