# Игралочка · Playtime

A toddler game with 6 mini-games. No installs, no internet, no dependencies —
one tap on anything makes it react with sound and animation. There are no
wrong answers anywhere.

## Run it

- Double-click `index.html` (opens in any browser), **or**
- for an iPad/phone on the same Wi-Fi: `python3 -m http.server 8000` in this
  folder, then open `http://<your-mac-ip>:8000`.

Tip for tablets: use Add to Home Screen / Guided Access so little fingers
can't leave the game.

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
| 🚪 Ку-ку! / Peekaboo | tap a door — someone from the family or an animal peeks out and greets | RU voices / animal sounds |
| 🫧 Пузырики / Bubbles | endless bubbles float up — pop them! | no words needed |
| 🖍️ Раскраска / Coloring | pick a color, tap parts of the picture to fill them in | color names EN/RU |
| ✏️ Рисовалка / Drawing | thick felt-tip drawing over a hand outline, plus emoji stamps | color names EN/RU |

Peekaboo, Bubbles and Coloring need **no new assets** — they reuse the family
photos/voices, animal photos/sounds and color voices. Great for flights: they
work fine with the sound off, too.

The 🇷🇺/🇬🇧 button (top right) switches language everywhere at once; the choice
is remembered. The 🏠 button returns to the menu.

## Assets: placeholders → real files

Everything in `assets/` is currently a **placeholder that already works**:

- Placeholder **sounds** are silent — the game detects this and speaks with the
  built-in device voice (Russian and English) instead. So the game is fully
  playable right now.
- Placeholder **images** are 1×1 px — the game detects this and shows a big
  emoji instead.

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
- `data.js` — all words, names, colors, animals (edit here to add/change content)
- `app.js` — game logic
- `styles.css` — looks
- `tools/generate_placeholders.py` — placeholder/description generator
