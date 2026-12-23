# Игралочка · Playtime

A toddler game (about 2–3 years) with 22 mini-games. No installs, no internet,
no dependencies — one tap on anything makes it react with sound and animation.
There are no wrong answers anywhere.

## Run it

- Double-click `index.html` (opens in any browser), **or**
- for an iPad/phone on the same Wi-Fi: `python3 -m http.server 8000` in this
  folder, then open `http://<your-mac-ip>:8000`.

Tip for tablets: use Add to Home Screen / Guided Access so little fingers
can't leave the game.

## How it is laid out for a 2–3-year-old

- The menu is five picture tabs: monsters, play, draw, words, learn. Tabs and
  games say their name out loud when tapped.
- Nothing scrolls. Tiles are sized to the screen; long lists turn like pages
  (big yellow arrows or a swipe, and they wrap around).
- Inside a game the only button is a big 🏠. Grown-up controls live in the menu:
  **hold ⚙️ for a second** for language, offline download, family pack and
  updates. ⛶ enters full screen (hold it to leave).
- If nothing is touched for 8 seconds, one thing on the screen waves.

## The games

| Game | What happens on tap | Language |
|---|---|---|
| 🔤 Буквы / Letters | letter pops up big + its name is spoken | EN or RU alphabet (toggle) |
| 🔢 Цифры / Numbers | number 1–10 + counting dots, name spoken | EN/RU (toggle) |
| 🐮 Животные / Animals | the animal makes its sound, real photo pops up | sound is universal |
| 👨‍👩‍👧‍👦 Семья / Family | recorded voice plays, real photo pops up (cartoon avatar on the card) | always RU |
| 🎨 Цвета / Colors | color splash + name spoken | EN/RU (toggle) |
| ⭐ Фигуры / Shapes | shape pops up big + name spoken | EN/RU (toggle) |
| ⛅ Погода, 🍎 Фрукты, 🧸 Игрушки, 🚗 Транспорт, 🥣 Еда, 😊 Эмоции | picture card — the word is spoken, picture pops up big | EN/RU (toggle) |
| 👾 Мой монстрик / My monster | poke the horns, eyes, mouth or tummy (or the buttons) — the monster changes; it is remembered and sings in the choir | no words needed |
| 🎵 Песенки / Sing! | six monsters are six notes: hold to sing, several fingers at once; 🎵 plays a tune | no words needed |
| 🍬 Ням-ням / Yum-yum | the monster asks for a candy of its own colour; any other candy just says its colour | EN/RU |
| 🚪 Ку-ку! / Peekaboo | somebody hides in a gift, a bush, an egg, behind a door: tap — “peekaboo!” — and family, an animal or the child's own monster pops out and speaks. Found friends stay; when all are found they hop and hide again | RU voices / animal sounds |
| 🫧 Пузырики / Bubbles | the child's monster blows bubbles; pop them (a sliding hand works too), one carries an animal that says its sound and hops away; a tap on empty sky makes a new bubble | animal sounds |
| 🖍️ Раскраска / Coloring | six pictures; paint spreads from the finger; when every part is coloured the picture comes alive. The sponge wipes, a second tap on it brings the picture back | color names EN/RU |
| ✏️ Рисовалка / Drawing | fat brush, rainbow brush and stamps inside a hand outline; the hand button makes the painted hand wave and say hello; sponge as in Coloring | color names EN/RU |
| 🃏 Найди пару / Memory | cards are sleeping monsters; the first card stays open and waits for its friend. 2 pairs twice, then 3 (4 on a tablet) | EN/RU |
| 🧩 Пазл / Puzzle | jigsaw pieces with a magnet: drag, or tap twice. Every second puzzle is a friend that comes alive; the others are photos. 2, 2, 4, 4 pieces (2, 4, 4, 6 on a tablet) | EN/RU |
| 🍽️ Покорми! / Feed me! | tap or drag any food: the animal opens its mouth, crunches, slurps or makes a sour face, and gets rounder. The thought bubble shows its favourite; after five bites it says thank you | EN/RU |

Peekaboo, Bubbles and Coloring need **no new assets** — they reuse the family
photos/voices, animal photos/sounds and color voices. Great for flights: they
work fine with the sound off, too.

The language is switched in the parent panel (hold ⚙️ in the menu) and is
remembered.

## Assets: placeholders → real files

Everything in `assets/` is currently a **placeholder that already works**:

- Placeholder **sounds** are silent — the game detects this and speaks with the
  built-in device voice (Russian and English) instead. So the game is fully
  playable right now.
- Placeholder **images** are 1×1 px — the game detects this and shows its own
  drawing (fruits, toys, food) or a big emoji instead.

Next to every asset there is a `<filename>.txt` describing exactly what should
be there: what to record for sounds, an image-generation prompt for pictures.
**Replace the file, keep the name** — the game switches to the real asset
automatically, one file at a time is fine.

| Folder | Files | Count |
|---|---|---|
| `assets/letters/en/` | `a.wav … z.wav` — letter names | 26 |
| `assets/letters/ru/` | `01_a.wav … 33_ya.wav` — названия букв А…Я | 33 |
| `assets/numbers/` | `en_01…en_10.wav`, `ru_01…ru_10.wav` | 20 |
| `assets/animals/` | `<animal>.png` cartoon (card) + `<animal>_photo.png` real photo (pop-up) + `<animal>.wav` sound | 10 × 3 |
| `assets/family/` | `<name>.png` cartoon avatar (card) + `<name>.jpeg` photo (pop-up) + `<name>.wav` voice | 8 × 3 |
| `assets/colors/` | `en_<color>.wav`, `ru_<color>.wav` | 20 |
| `assets/shapes/` | `en_<shape>.wav`, `ru_<shape>.wav` | 16 |
| `assets/weather/` `fruits/` `toys/` `transport/` `food/` `emotions/` | per item: `<item>.png` picture + `en_<item>.wav` + `ru_<item>.wav` | 54 items × 3 |
| `assets/ui/` | `en_<game>.wav`, `ru_<game>.wav`, `…_world_<tab>.wav` — spoken names of games and tabs | 54 |
| `assets/monsters/` | `en_want_<color>.wav`, `ru_want_<color>.wav`, `…_yum.wav` — what the hungry monster says; `…_thanks.wav`, `…_hello.wav` — the fed animal and the painted hand | 18 |

### Family — your recordings

Copy your already-recorded WAVs into `assets/family/` with these names:
`mommy.wav, daddy.wav, arseniy.wav, kirill.wav, ulyana.wav, sophia.wav,
granny.wav, granddad.wav` — and photos as `<same name>.jpeg` (square crop works
best; a `.jpg` file must be renamed to `.jpeg`).

### Sound format

The game only looks for `.wav`. Got an mp3/m4a? Convert on macOS:

```
afconvert input.mp3 output.wav -d LEI16 -f WAVE
```

### Regenerating placeholders

`python3 tools/generate_placeholders.py` recreates any *missing* placeholder
and refreshes the `.txt` descriptions. It never overwrites existing files, so
your real assets are safe.

## Files

- `index.html` — open this to play
- `data.js` — all words, names, colors, animals (edit here to add/change content;
  a new fruit, toy or food shows its emoji until it gets a drawing in `things.js`)
- `monsters.js` — monster drawings (SVG) and the three monster games
- `critters.js` — the other drawings (animals, hiding places, colouring pages, jigsaw outline) and small shared helpers
- `things.js` — fruits, toys and food in the same style (`thingSVG(key)`; `thingSVG(key, false)` is the same food without a face, for the feeding game)
- `icons.js` — `PEN`, the brushes all drawings share, and the pictures of the menu: every game, the tabs and the buttons (`iconSVG(id)`), same style as the monsters
- `play.js` — peekaboo, bubbles, feeding, pairs, puzzle, colouring, drawing
- `app.js` — everything else: layout, menu, word games
- `styles.css` — looks
- `tools/generate_placeholders.py` — placeholder/description generator
- `tools/generate_voices.py` — records missing voices with the macOS `say` command
