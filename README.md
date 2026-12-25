# Игралочка · Playtime

A toddler game (about 2–3 years) with 35 mini-games. No installs, no internet,
no dependencies — one tap on anything makes it react with sound and animation.
There are no wrong answers anywhere.

## Run it

- Double-click `index.html` (opens in any browser), **or**
- for an iPad/phone on the same Wi-Fi: `python3 -m http.server 8000` in this
  folder, then open `http://<your-mac-ip>:8000`.

Tip for tablets: use Add to Home Screen / Guided Access so little fingers
can't leave the game.

## How it is laid out for a 2–3-year-old

- The menu is six picture tabs: monsters, play, draw, words, learn, New Year. A tab says
  its name out loud when tapped; a game only if a grown-up has switched on «Произносить
  названия игр» in the parent panel (off by default).
- Nothing scrolls. Tiles are sized to the screen; long lists turn like pages
  (big yellow arrows or a swipe, and they wrap around).
- Inside a game the only button is a big 🏠. Grown-up controls live in the menu:
  **hold ⚙️ for a second** for language, spoken names of games, offline download, family
  pack and updates. ⛶ enters full screen (hold it to leave).
- If nothing is touched for 8 seconds, one thing on the screen waves.

## The games

| Game | What happens on tap | Language |
|---|---|---|
| 🪟 Окошко / Frosty window | Wipe the frost away with a finger to meet a reindeer, a bunny or a fox. Three taps also work. Tap again to meet the next visitor. | EN/RU |
| 🎁 Сюрприз! / Surprise! | Open three boxes to find the animals. A found friend stays and says hello again at every tap. Once all three appear, tap again to switch hiding places. | EN/RU |
| ☃️ Снеговик / Snowman | Roll three snowballs anywhere on the screen. Each grows with distance, keeps its size between swipes and hops into place when ready. The finished snowman waves and a present opens automatically. Short taps also roll the ball. | EN/RU |
| 🔤 Буквы / Letters | letter pops up big + its name is spoken | EN or RU alphabet (toggle) |
| 🔢 Цифры / Numbers | number 1–10 + counting dots, name spoken | EN/RU (toggle) |
| 🐮 Животные / Animals | the animal makes its sound, real photo pops up | sound is universal |
| 👨‍👩‍👧‍👦 Семья / Family | recorded voice plays, real photo pops up (cartoon avatar on the card) | always RU |
| 🎨 Цвета / Colors | color splash + name spoken | EN/RU (toggle) |
| ⭐ Фигуры / Shapes | shape pops up big + name spoken | EN/RU (toggle) |
| ⛅ Погода, 🍎 Фрукты, 🧸 Игрушки, 🚗 Транспорт, 🥣 Еда, 😊 Эмоции | picture card — the word is spoken, picture pops up big | EN/RU (toggle) |
| 👾 Мой монстрик / My monster | poke the horns, eyes, mouth or tummy (or the buttons) — the monster changes; it is remembered and sings in the choir | no words needed |
| 🎵 Песенки / Sing! | six monsters are six notes: hold to sing, several fingers at once. The six pictures play songs: 🎂 Happy Birthday, 🌧️ Rain, Rain, Go Away, 🚌 The Wheels on the Bus, ⭐ Twinkle, Twinkle, Little Star, 🐑 Mary Had a Little Lamb, ❤️ Ode to Joy; the same picture again stops the song | no words needed |
| 🍬 Ням-ням / Yum-yum | the monster asks for a candy of its own colour; any other candy says its colour and gets a funny “not that one” face. Every candy is met with another face, movement and sound (`moods.js`) | EN/RU |
| 💬 Поболтаем! / Let's chat! | several monsters talk to the child, eighteen phrases, each with a scene of its own: waves, asks how you are (and listens to the answer), brings a ball or a toy, hides behind a bush, holds out a paw for a high five, falls asleep, does a somersault… (`friends.js`) | EN/RU |
| 🪥 Чистим зубки / Brush teeth | brush a monster's teeth with a finger: spots fade, foam grows, clean teeth sparkle; then carry the glass of water to the mouth (a tap works too), a gargle and a thank you | EN/RU |
| 🌙 Бай-бай / Bedtime | pull the blanket over the little purple monster (a tap works too) and turn off its cat nightlight, in either order. It falls asleep and says good night. Tap again to wake it up | EN/RU |
| 🌦️ Дождик / Rain | tap a bud or hold the rain cloud over it. When all three flowers bloom a rainbow appears, then fireworks, praise and a song: the flowers sing it themselves. Tap again to start a new garden | no words needed |
| 🧱 Башня / Tower | tap or drag blocks to build a tower in any order, even roof first. The finished tower gets fireworks, praise and a song sung by its blocks. Pull the top piece off again, or tap the tower at any height to send the blocks tumbling | no words needed |
| 🚪 Ку-ку! / Peekaboo | somebody hides in a gift, a bush, an egg, behind a door: tap — “peekaboo!” — and family, an animal or the child's own monster pops out and speaks. Found friends stay; when all are found they hop and hide again | RU voices / animal sounds |
| 🫧 Пузырики / Bubbles | the child's monster blows bubbles; pop them (a sliding hand works too), one carries an animal that says its sound and hops away; a tap on empty sky makes a new bubble | animal sounds |
| 🖍️ Раскраска / Coloring | six pictures; paint spreads from the finger; when every part is coloured the picture comes alive. The sponge wipes, a second tap on it brings the picture back | color names EN/RU |
| 🖼️ Картинки / Pictures | choose one of eight pages — plane, house, Santa, Christmas tree, cat, dog, bear, blocks — and paint it as in Coloring. A finished page does something of its own: the plane flies a round, somebody looks out of the house, the tree lights up and plays its song… The four squares lead back to the choice (`pages.js`) | EN/RU |
| ✏️ Рисовалка / Drawing | fat brush, rainbow brush and stamps inside a hand outline; the hand button makes the hand wave and say hello. When the whole hand is painted, its fingers get faces and sing “Finger Family”. Sponge as in Coloring | color names EN/RU |
| 👒 Модница / Dress up | a girl's face without eyes and a mouth: drag them (or tap) to their places, then glasses, earrings, bows… She sees, blinks, talks and says thank you; the arrow brings another girl, six in all (`dress.js`) | EN/RU |
| 🐰 Зеркальце / Magic mirror | tap the circle: the front camera shows the child inside an animal; five frames: bunny, cat, bear, puppy, bee. The picture stays on the screen, nothing is saved or sent. A live camera needs https; elsewhere, or when it is refused, the phone's own camera takes a photo (`mirror.js`) | EN/RU |
| ✈️ Поехали! / Let's go! | a plane, a helicopter and a car with monsters at the wheel: a tap sends each on a tour across the screen — a loop, a rainbow, flowers from the sky, a jump, reversing — and back home. The sun and the clouds answer too (`rides.js`) | EN/RU |
| 🔎 Найди! / Find it! | four cards lie open and the child's monster asks for one of them (“Find the plane!”); the cards close where they are, the child finds the right one: a fanfare, fireworks (a tap adds more). Another card says who it is and hides again, then the bubble shows what is looked for. 37 things: transport, animals, toys, fruits (`find.js`) | EN/RU |
| 🧩 Пазл / Puzzle | an animal or a monster in 2, 2, 4, 4 pieces with a magnet: drag, or tap twice. The finished friend comes alive and brings a present. The box opens at a tap or by itself after three seconds: a toy, a guest, a monster, a singing picture or a swarm of things to catch. The surprise goes away by itself after a couple of seconds, or at a tap, and the next puzzle comes — 41 surprises, none comes back until all have been there (`gifts.js`) | EN/RU |
| 🍽️ Покорми! / Feed me! | tap or drag any food: the animal opens its mouth, chews or slurps, shows how it was (sour, hot, delicious, a hiccup, a sneeze…) and gets rounder; a poke tickles it. The thought bubble shows its favourite; after five bites it says thank you | EN/RU |
| 🎄 Наряди ёлку / Dress the tree | seven toys and a star lie under the tree: drag them wherever you like, or tap and they fly up by themselves; a hung toy rings, the tree is ticklish, a toy can be moved or put back. When all of them hang, the room grows dark — “One, two, three! Shine, little tree!” — the lamps light up, then fireworks, “Happy New Year!” and a song. After that a tap changes the lamps, the arrow brings another tree (`newyear.js`) | EN/RU |

Peekaboo, Bubbles and Coloring need **no new assets** — they reuse the family
photos/voices, animal photos/sounds and color voices. Great for flights: they
work fine with the sound off, too.

The language is switched in the parent panel (hold ⚙️ in the menu) and is
remembered.

## Assets: placeholders → real files

Missing recordings and pictures have placeholders that already work.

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
| `assets/ui/` | `en_<game>.wav`, `ru_<game>.wav`, `…_world_<tab>.wav` — spoken names of games and tabs | 82 |
| `assets/scenes/` | water drops, stacking and tumbling blocks, blanket and light switch (finished sound effects) | 5 |
| `assets/monsters/` | `en_want_<color>.wav`, `ru_want_<color>.wav`, `…_yum.wav` — what the hungry monster says; `…_thanks.wav`, `…_hello.wav` — the fed animal and the painted hand | 18 |
| `assets/reactions/` | `en_<mood>.wav`, `ru_<mood>.wav` — how the monsters and animals react (“Mmm!”, “Achoo!”). Silent placeholders: until they are recorded, the game makes a wordless sound of its own | 40 |
| `assets/friends/` | `en_<phrase>.wav`, `ru_<phrase>.wav` — what the monsters say in “Let's chat!” and “Brush teeth”, the girl in “Dress up” and the animals of “Magic mirror” | 74 |
| `assets/find/` | `en_<thing>.wav`, `ru_<thing>.wav` — “Find the plane!” | 74 |
| `assets/pages/` | `en_<page>.wav`, `ru_<page>.wav` — names of the pages without a word elsewhere, “Happy New Year!” | 8 |

### Family — your recordings

Copy your already-recorded WAVs into `assets/family/` with these names:
`mommy.wav, daddy.wav, arseniy.wav, kirill.wav, ulyana.wav, sophia.wav,
granny.wav, granddad.wav` — and photos as `<same name>.jpeg` (square crop works
best; a `.jpg` file must be renamed to `.jpeg`).

### The words in your own voice

`node utilities/family-editor/server.js`, then open
<http://localhost:3042/record.html> and allow the microphone. The page shows the
Russian words one by one, hears where each word begins and ends, trims it, evens
out the loudness and goes on to the next. You can stop and continue at any time.

The menu names are under «Названия игр». The optional lines for
[Дождик](http://localhost:3042/record.html#rain), [Башня](http://localhost:3042/record.html#tower),
[Бай-бай](http://localhost:3042/record.html#bedtime), [Наряди ёлку](http://localhost:3042/record.html#tree),
[Окошко](http://localhost:3042/record.html#window), [Сюрприз!](http://localhost:3042/record.html#surprise)
and [Снеговик](http://localhost:3042/record.html#snowman) each have their own section. They are
saved a little higher than spoken, like all phrases of the monsters (`HIGHER` in `record.js`).
Reload the local game after recording. Until you record a line the game keeps
its usual sound effects and bedtime greetings.

- The recordings go to `my-voice/` (same paths as in `assets/`). The folder is
  git-ignored, so it is never on GitHub. `deploy.sh` takes it to the Google Cloud
  copy together with `assets/family/`; anyone who knows that address can open them.
- On this computer the game at <http://localhost:3042/toddler-game/> uses them at once.
- For a phone with the GitHub copy: "Файл для телефона" on the page saves `family-pack-<date>.json` (words +
  family photos and voices; send the newest one); in the game hold the gear for a second and choose
  «Загрузить семейный пак». It works offline from then on.
- Some phrases call the child by name. Write the name into `my-voice/name.txt` (it stays out of git like
  the recordings): the page and the game then say “Привет, <name>!”; without the file, just “Привет!”.
  `deploy.sh` leaves this file at home: on the Google Cloud copy the name is only heard in the recordings.
- A word without a recording keeps the built-in voice; a reaction without one keeps its wordless sound.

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
- `monsters.js` — monster drawings (SVG), the three monster games and the tunes
- `critters.js` — the other drawings (animals, hiding places, colouring pages, jigsaw outline) and small shared helpers
- `things.js` — fruits, toys and food in the same style (`thingSVG(key)`; `thingSVG(key, false)` is the same food without a face, for the feeding game)
- `icons.js` — `PEN`, the brushes all drawings share, and the pictures of the menu: every game, the tabs and the buttons (`iconSVG(id)`), same style as the monsters
- `moods.js` — faces, movements and sounds of the reactions, the small flying things
- `gifts.js` — the present after a puzzle and everything that can be in it
- `friends.js` — the talking monsters and the teeth to brush
- `rides.js` — the plane, the helicopter and the car
- `scenes.js` — Rain and Tower in Play, Bedtime in Monsters; `startScene` runs every game of this kind
- `newyear.js` — the Christmas tree, its toys and lamps
- `winter.js` — Frosty Window, Surprise and Snowman share a set of animals, presents and winter scenery
- `transport.js` — drawings of the ten kinds of transport for “Find it!”
- `find.js` — “Find it!”, the fanfare and the fireworks (`fireworks(node)`)
- `pages.js` — the eight pages of “Pictures” and what each does when it is finished
- `dress.js` — the girl, her finery and the dressing-up game
- `mirror.js` — the camera game and its five animal frames
- `play.js` — peekaboo, bubbles, feeding, puzzle, colouring (`paintPage`, also used by “Pictures”), drawing
- `app.js` — everything else: layout, menu, word games
- `styles.css` — looks
- `utilities/family-editor/record.html`, `record.js` — the page that records the words in your own voice
- `tools/generate_placeholders.py` — placeholder/description generator
- `tools/generate_voices.py` — records missing voices with the macOS `say` command
  (not the reactions and not the phrases of `assets/friends`, `find` and `pages`: those wait for a parent's voice)
