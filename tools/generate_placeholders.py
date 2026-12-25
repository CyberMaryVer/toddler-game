#!/usr/bin/env python3
"""Generate placeholder assets + description .txt files for Игралочка / Playtime.

Every sound/image the game uses gets:
  - a real, valid placeholder file (so the game runs out of the box), and
  - a sibling "<filename>.txt" describing what to record / an image-generation prompt.

Placeholders are intentionally minimal and auto-detected by the game:
  - silent 0.05 s .wav  -> the game speaks with the device voice instead;
  - 1x1 px image        -> the game shows its own drawing or the matching emoji instead.
Replace a placeholder with a real file of the same name and the game uses it
automatically — no code changes.

Safe to re-run: existing media files are NEVER overwritten (your real assets
are safe); .txt descriptions are always rewritten.

Run:  python3 tools/generate_placeholders.py

Keep the tables below in sync with data.js.
"""

import struct
import subprocess
import sys
import tempfile
import wave
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

# ---------------------------------------------------------------- content tables

EN_LETTERS = [chr(c) for c in range(ord("A"), ord("Z") + 1)]

# (letter, file translit, spoken letter name)
RU_LETTERS = [
    ("А", "a", "а"), ("Б", "b", "бэ"), ("В", "v", "вэ"), ("Г", "g", "гэ"),
    ("Д", "d", "дэ"), ("Е", "e", "е"), ("Ё", "yo", "ё"), ("Ж", "zh", "жэ"),
    ("З", "z", "зэ"), ("И", "i", "и"), ("Й", "j", "и краткое"), ("К", "k", "ка"),
    ("Л", "l", "эль"), ("М", "m", "эм"), ("Н", "n", "эн"), ("О", "o", "о"),
    ("П", "p", "пэ"), ("Р", "r", "эр"), ("С", "s", "эс"), ("Т", "t", "тэ"),
    ("У", "u", "у"), ("Ф", "f", "эф"), ("Х", "kh", "ха"), ("Ц", "ts", "цэ"),
    ("Ч", "ch", "че"), ("Ш", "sh", "ша"), ("Щ", "shch", "ща"),
    ("Ъ", "hard", "твёрдый знак"), ("Ы", "y", "ы"), ("Ь", "soft", "мягкий знак"),
    ("Э", "eh", "э"), ("Ю", "yu", "ю"), ("Я", "ya", "я"),
]

NUMBERS = [
    ("one", "один"), ("two", "два"), ("three", "три"), ("four", "четыре"),
    ("five", "пять"), ("six", "шесть"), ("seven", "семь"), ("eight", "восемь"),
    ("nine", "девять"), ("ten", "десять"),
]

# (key, EN name, RU name, emoji, description of the sound to record/generate)
ANIMALS = [
    ("cow", "Cow", "Корова", "🐮", "a cow mooing — one friendly, clear 'moo'"),
    ("horse", "Horse", "Лошадка", "🐴", "a horse neighing — a cheerful whinny"),
    ("cat", "Cat", "Кошка", "🐱", "a cat meowing — one or two gentle 'meow'"),
    ("dog", "Dog", "Собачка", "🐶", "a dog barking — a happy 'woof-woof', not scary"),
    ("frog", "Frog", "Лягушка", "🐸", "a frog croaking — 'ribbit-ribbit' (ква-ква)"),
    ("monkey", "Monkey", "Обезьянка", "🐵", "a playful monkey — 'ooh-ooh-ah-ah' chatter"),
    ("elephant", "Elephant", "Слон", "🐘", "an elephant trumpeting — one short, friendly trumpet call"),
    ("mouse", "Mouse", "Мышка", "🐭", "a mouse squeaking — tiny, high 'squeak-squeak' (пи-пи)"),
    ("rabbit", "Rabbit", "Зайчик", "🐰", "a cute short cue for a rabbit (rabbits are quiet — soft sniffing or a bouncy 'boing' works well)"),
    ("bee", "Bee", "Пчёлка", "🐝", "a bee buzzing — a light 'bzzzz', 1–2 seconds"),
]

# (key, RU name, EN label, emoji)
FAMILY = [
    ("mommy", "Мама", "Mommy", "👩"),
    ("daddy", "Папа", "Daddy", "👨"),
    ("arseniy", "Арсений", "Arseniy", "👦"),
    ("kirill", "Кирилл", "Kirill", "🧒"),
    ("ulyana", "Ульяна", "Ulyana", "👧"),
    ("sophia", "София", "Sophia", "👧"),
    ("granny", "Бабушка", "Granny", "👵"),
    ("granddad", "Дедушка", "Granddad", "👴"),
]

COLORS = [
    ("red", "red", "красный"), ("orange", "orange", "оранжевый"),
    ("yellow", "yellow", "жёлтый"), ("green", "green", "зелёный"),
    ("blue", "blue", "синий"), ("purple", "purple", "фиолетовый"),
    ("pink", "pink", "розовый"), ("brown", "brown", "коричневый"),
    ("white", "white", "белый"), ("black", "black", "чёрный"),
]

SHAPES = [
    ("circle", "circle", "круг"), ("square", "square", "квадрат"),
    ("triangle", "triangle", "треугольник"), ("star", "star", "звезда"),
    ("heart", "heart", "сердце"), ("oval", "oval", "овал"),
    ("rectangle", "rectangle", "прямоугольник"), ("diamond", "diamond", "ромб"),
]

# Picture-vocabulary topics: (key, EN word, RU word, emoji, image subject or None).
# Card picture: assets/<topic>/<key>.png, word audio: assets/<topic>/{en,ru}_<key>.wav
TOPICS = {
    "weather": [
        ("sun", "Sun", "Солнышко", "☀️", "smiling sun with soft rays"),
        ("cloud", "Cloud", "Облачко", "☁️", "fluffy white cloud with a smiling face"),
        ("rain", "Rain", "Дождик", "🌧️", "friendly rain cloud with falling raindrops"),
        ("snow", "Snow", "Снег", "❄️", "smiling cloud with falling snowflakes"),
        ("rainbow", "Rainbow", "Радуга", "🌈", "bright rainbow between two little clouds"),
        ("storm", "Storm", "Гроза", "⛈️", "cloud with a lightning bolt, friendly not scary"),
        ("wind", "Wind", "Ветер", "💨", "swirling wind gust with flying leaves"),
        ("moon", "Moon", "Луна", "🌙", "sleepy crescent moon with little stars"),
    ],
    "fruits": [
        ("apple", "Apple", "Яблоко", "🍎", None),
        ("banana", "Banana", "Банан", "🍌", None),
        ("orange", "Orange", "Апельсин", "🍊", None),
        ("pear", "Pear", "Груша", "🍐", None),
        ("strawberry", "Strawberry", "Клубника", "🍓", None),
        ("watermelon", "Watermelon", "Арбуз", "🍉", "watermelon slice"),
        ("grapes", "Grapes", "Виноград", "🍇", "bunch of grapes"),
        ("lemon", "Lemon", "Лимон", "🍋", None),
        ("cherry", "Cherry", "Вишня", "🍒", "pair of cherries on a stem"),
        ("peach", "Peach", "Персик", "🍑", None),
    ],
    "toys": [
        ("ball", "Ball", "Мячик", "⚽", "colorful striped bouncy ball"),
        ("teddy", "Teddy bear", "Мишка", "🧸", "teddy bear"),
        ("doll", "Doll", "Кукла", "🪆", "toy doll"),
        ("blocks", "Blocks", "Кубики", "🧱", "stack of colorful toy building blocks"),
        ("puzzle", "Puzzle", "Пазл", "🧩", "colorful jigsaw puzzle pieces"),
        ("drum", "Drum", "Барабан", "🥁", "toy drum with drumsticks"),
        ("balloon", "Balloon", "Шарик", "🎈", "red balloon on a string"),
        ("robot", "Robot", "Робот", "🤖", "friendly toy robot"),
    ],
    "transport": [
        ("car", "Car", "Машина", "🚗", None),
        ("bus", "Bus", "Автобус", "🚌", None),
        ("train", "Train", "Поезд", "🚂", "steam train with a happy face"),
        ("plane", "Plane", "Самолёт", "✈️", "airplane"),
        ("helicopter", "Helicopter", "Вертолёт", "🚁", None),
        ("ship", "Ship", "Корабль", "🚢", "ship on little waves"),
        ("bike", "Bicycle", "Велосипед", "🚲", "bicycle"),
        ("tractor", "Tractor", "Трактор", "🚜", None),
        ("firetruck", "Fire truck", "Пожарная машина", "🚒", "red fire truck"),
        ("rocket", "Rocket", "Ракета", "🚀", "rocket flying among stars"),
    ],
    "food": [
        ("bread", "Bread", "Хлеб", "🍞", "loaf of bread"),
        ("milk", "Milk", "Молоко", "🥛", "glass of milk"),
        ("porridge", "Porridge", "Каша", "🥣", "bowl of warm porridge with steam"),
        ("egg", "Egg", "Яйцо", "🥚", None),
        ("cheese", "Cheese", "Сыр", "🧀", "wedge of cheese with holes"),
        ("soup", "Soup", "Суп", "🍲", "bowl of soup with a spoon"),
        ("juice", "Juice", "Сок", "🧃", "juice box with a straw"),
        ("cookie", "Cookie", "Печенье", "🍪", "chocolate chip cookie"),
        ("pasta", "Pasta", "Макароны", "🍝", "plate of pasta"),
        ("water", "Water", "Вода", "💧", "glass of water"),
    ],
    "emotions": [
        ("happy", "Happy", "Весёлый", "😄", "with a big happy open-mouth smile"),
        ("sad", "Sad", "Грустный", "😢", "sad with a teary eye and downturned mouth"),
        ("angry", "Angry", "Сердитый", "😠", "angry with frowning eyebrows and puffed cheeks"),
        ("surprised", "Surprised", "Удивлённый", "😮", "surprised with wide eyes and a round open mouth"),
        ("sleepy", "Sleepy", "Сонный", "😴", "sleepy with heavy closed eyes and a little yawn"),
        ("scared", "Scared", "Испуганный", "😨", "scared with wide worried eyes"),
        ("silly", "Silly", "Смешной", "🤪", "silly with tongue sticking out and winking"),
        ("loving", "Loving", "Ласковый", "🥰", "loving with heart-shaped eyes"),
    ],
}

# Spoken names of games and home-screen worlds: assets/ui/{en,ru}_<id>.wav
# (ids and names as in T.games / WORLDS in app.js)
UI_NAMES = [
    ("letters", "Letters", "Буквы"), ("numbers", "Numbers", "Цифры"),
    ("animals", "Animals", "Животные"), ("family", "Family", "Семья"),
    ("colors", "Colors", "Цвета"), ("shapes", "Shapes", "Фигуры"),
    ("weather", "Weather", "Погода"), ("fruits", "Fruits", "Фрукты"),
    ("toys", "Toys", "Игрушки"), ("transport", "Transport", "Транспорт"),
    ("food", "Food", "Еда"), ("emotions", "Emotions", "Эмоции"),
    ("peekaboo", "Peekaboo!", "Ку-ку!"), ("bubbles", "Bubbles", "Пузырики"),
    ("coloring", "Coloring", "Раскраска"), ("drawing", "Drawing", "Рисовалка"),
    ("find", "Find it!", "Найди!"), ("puzzle", "Puzzle", "Пазл"),
    ("pages", "Pictures", "Картинки"), ("fashion", "Let's dress up!", "Модница"),
    ("mirror", "Magic mirror!", "Зеркальце"),
    ("feeding", "Feed me!", "Покорми!"), ("maker", "My monster", "Мой монстрик"),
    ("choir", "Let's sing!", "Песенки"), ("yum", "Yum yum!", "Ням-ням!"),
    ("chat", "Let's chat!", "Поболтаем!"), ("teeth", "Let's brush teeth!", "Чистим зубки!"), ("rides", "Let's go!", "Поехали!"),
    ("rain", "Rain", "Дождик"), ("tower", "Tower", "Башня"), ("bedtime", "Bedtime", "Бай-бай"),
    ("tree", "Let's dress the tree!", "Наряди ёлку"),
    ("window", "Frosty window", "Окошко"), ("surprise", "Surprise!", "Сюрприз!"),
    ("snowman", "Snowman", "Снеговик"),
    ("world_monsters", "Monsters", "Монстрики"), ("world_play", "Let's play!", "Играть"),
    ("world_art", "Let's draw!", "Рисовать"), ("world_words", "Words", "Слова"),
    ("world_learn", "Let's learn!", "Учиться"), ("world_newyear", "New Year!", "Новый год!"),
]

# What the hungry monster says: assets/monsters/{en,ru}_<id>.wav (texts as in monsters.js)
MONSTER_LINES = [
    ("want_red", "I want a red candy!", "Хочу красную конфетку!"),
    ("want_yellow", "I want a yellow candy!", "Хочу жёлтую конфетку!"),
    ("want_green", "I want a green candy!", "Хочу зелёную конфетку!"),
    ("want_blue", "I want a blue candy!", "Хочу синюю конфетку!"),
    ("want_orange", "I want an orange candy!", "Хочу оранжевую конфетку!"),
    ("want_purple", "I want a purple candy!", "Хочу фиолетовую конфетку!"),
    ("yum", "Yum, yum, yum!", "Ням, ням, ням!"),
    # said by the fed animal and by the painted hand (texts as LINES in play.js)
    ("thanks", "Thank you! Yummy!", "Спасибо! Вкусно!"),
    ("hello", "Hello!", "Привет!"),
]

# What the monsters say to the child: assets/friends/{en,ru}_<id>.wav (ids as in friends.js).
# {name} is the child's name. It is not in this project: the recording page and the game take it
# from my-voice/name.txt; without that file the phrase is said without a name.
FRIEND_LINES = [ # id, en, ru, how to say it (shown on the recording page)
    ("hello", "Hello, {name}!", "Привет, {name}!", "радостно, как лучшему другу"),
    ("how", "{name}, how are you?", "{name}, как твои дела?", "с интересом"),
    ("today", "{name}, what did you do today?", "{name}, что ты сегодня делала?", "с любопытством"),
    ("play", "{name}, will you play with me?", "{name}, поиграешь со мной?", "зови играть"),
    ("dance", "Let's dance!", "Давай танцевать!", "весело, пританцовывая"),
    ("miss", "I missed you!", "Я по тебе скучал!", "ласково, как будто обнимаешь"),
    ("smile", "What a lovely smile you have!", "Какая у тебя красивая улыбка!", "с восхищением"),
    ("trick", "Look what I can do!", "Смотри, как я умею!", "хвастливо: сейчас будет кувырок"),
    ("hide", "Where am I? Find me!", "А где я? Найди меня!", "хитро, ты спрятался за кустик"),
    ("love", "{name}, I love you!", "{name}, я тебя люблю!", "нежно"),
    ("jump", "Let's jump! Hop, hop!", "Давай прыгать! Прыг-скок!", "подпрыгивая"),
    ("tickle", "Tickle me!", "Пощекочи меня!", "смешливо"),
    ("bubbles", "Catch the bubbles!", "Лови пузыри!", "азартно"),
    ("five", "High five!", "Дай пять!", "бодро"),
    ("sing", "Sing with me! La-la-la!", "Спой со мной! Ля-ля-ля!", "ля-ля-ля напой"),
    ("night", "I'm sleepy. Good night!", "Я хочу спать. Спокойной ночи!", "сонно, можно зевнуть"),
    ("gift", "{name}, this is for you!", "{name}, это тебе!", "даришь игрушку"),
    ("proud", "{name}, you are doing great!", "{name}, какая ты молодец!", "с гордостью"),
    # brushing a monster's teeth
    ("teeth_ask", "Please brush my teeth!", "Почисти мне зубки!", "просит монстрик с грязными зубами"),
    ("teeth_tickle", "Oh, that tickles!", "Ой, щекотно!", "смеясь: щётка щекочет"),
    ("teeth_rinse", "And now some water!", "А теперь водичка!", "пора полоскать рот"),
    ("teeth_clean", "Thank you! My teeth are shining!", "Спасибо! Зубки блестят!", "радостно, гордясь зубами"),
    ("teeth_you", "{name}, have you brushed your teeth?", "{name}, а ты почистила зубки?", "ласково, с улыбкой"),
    # the girl who dresses up (dress.js)
    ("girl_eyes", "Where are my eyes?", "А где мои глазки?", "девочка без глаз: удивлённо, весело"),
    ("girl_mouth", "Where is my mouth?", "А где мой ротик?", "девочка без рта: удивлённо, весело"),
    ("girl_see", "Oh, I can see you!", "Ой, я тебя вижу!", "радостно: глазки уже на месте"),
    ("girl_talk", "La-la-la! I can sing!", "Ля-ля-ля! Я умею петь!", "ля-ля-ля напой: ротик уже на месте"),
    ("girl_pretty", "Oh, how pretty!", "Ой, как красиво!", "с восторгом, глядя в зеркало"),
    ("girl_suits", "Does it suit me?", "Мне идёт?", "кокетливо"),
    ("girl_done", "Thank you! I look wonderful!", "Спасибо! Я настоящая модница!", "гордо и радостно"),
    ("mask_start", "Tap the circle!", "Нажми на кружочек!", "зовёт поиграть: в кружочке включится камера"),
    ("mask_see", "Oh, who is that?", "Ой, а кто это там?", "удивлённо и радостно: малыш увидел себя"),
    ("mask_rabbit", "I'm a bunny! Hop, hop!", "Я зайчик! Прыг-прыг!", "весело, как зайчик"),
    ("mask_cat", "I'm a kitty! Meow!", "Я кошечка! Мяу!", "ласково, как кошечка"),
    ("mask_bear", "I'm a bear! Stomp, stomp!", "Я мишка! Топ-топ!", "низким добрым голосом"),
    ("mask_dog", "I'm a puppy! Woof, woof!", "Я собачка! Гав-гав!", "весело, как щенок"),
    ("mask_bee", "I'm a bee! Buzz, buzz!", "Я пчёлка! Жу-жу!", "тоненько, как пчёлка"),
]

# "Find the plane!": assets/find/{en,ru}_<key>.wav (keys and words as in FIND in find.js)
FIND_WORDS = [
    ("car", "car", "машину"), ("bus", "bus", "автобус"), ("train", "train", "поезд"),
    ("plane", "plane", "самолёт"), ("helicopter", "helicopter", "вертолёт"), ("ship", "ship", "корабль"),
    ("bike", "bicycle", "велосипед"), ("tractor", "tractor", "трактор"),
    ("firetruck", "fire truck", "пожарную машину"), ("rocket", "rocket", "ракету"),
    ("cow", "cow", "корову"), ("horse", "horse", "лошадку"), ("cat", "cat", "кошку"), ("dog", "dog", "собачку"),
    ("frog", "frog", "лягушку"), ("monkey", "monkey", "обезьянку"), ("elephant", "elephant", "слона"),
    ("mouse", "mouse", "мышку"), ("rabbit", "rabbit", "зайчика"), ("bee", "bee", "пчёлку"),
    ("ball", "ball", "мячик"), ("teddy", "teddy bear", "мишку"), ("doll", "doll", "куклу"),
    ("blocks", "blocks", "кубики"), ("drum", "drum", "барабан"), ("balloon", "balloon", "шарик"),
    ("robot", "robot", "робота"),
    ("apple", "apple", "яблоко"), ("banana", "banana", "банан"), ("orange", "orange", "апельсин"),
    ("pear", "pear", "грушу"), ("strawberry", "strawberry", "клубнику"), ("watermelon", "watermelon", "арбуз"),
    ("grapes", "grapes", "виноград"), ("lemon", "lemon", "лимон"), ("cherry", "cherry", "вишню"),
    ("peach", "peach", "персик"),
]

# The colouring book: assets/pages/{en,ru}_<id>.wav (texts as PAGE_NAMES and PAGE_LINES in pages.js)
PAGE_LINES = [
    ("house", "House", "Домик", "ясно и весело"),
    ("santa", "Santa Claus", "Дед Мороз", "ясно и весело"),
    ("tree", "Christmas tree", "Ёлочка", "ясно и весело"),
    ("newyear", "Happy New Year!", "С Новым годом!", "торжественно, как Дед Мороз"),
]

# How monsters and animals answer: assets/reactions/{en,ru}_<id>.wav (ids as in moods.js).
# There is no device voice for these: until they are recorded, the game makes wordless sounds.
REACTION_LINES = [ # id, en, ru, how to say it (shown on the recording page)
    ("mmm", "Mmm, delicious!", "М-м-м, вкуснотища!", "медленно, закрыв глаза от удовольствия"),
    ("crunch", "Crunch, crunch, crunch!", "Хрум-хрум-хрум!", "как будто грызёшь яблоко"),
    ("slurp", "Slurp... Ahh!", "Хлюп-хлюп, а-а-ах!", "выпей и довольно выдохни"),
    ("love", "I love it!", "Обожаю!", "с восторгом: это любимая еда"),
    ("wow", "Oh wow!", "Ого, вот это да!", "удивись"),
    ("more", "More, more!", "Ещё, ещё!", "проси добавку"),
    ("dance", "Tra-la-la!", "Тра-ля-ля!", "спой, пританцовывая"),
    ("kiss", "Mwah! Thank you!", "Чмок, спасибо!", "громко поцелуй и скажи"),
    ("sour", "Ooh, sour!", "Ой, кисло!", "сморщись, как от лимона"),
    ("hot", "Phew, phew, hot!", "Фу-у, фу-у, горячо!", "подуй на ложку и скажи"),
    ("giggle", "Hee-hee-hee!", "Хи-хи-хи!", "хихикай, как от щекотки"),
    ("hiccup", "Hic! Oops!", "Ик, ой!", "икни и удивись"),
    ("sneeze", "Ah-choo!", "А-а-апчхи!", "чихни понарошку, не громко"),
    ("burp", "Burp! Excuse me!", "Бульк, ой, извините!", "смешно и смущённо"),
    ("full", "Phew, I'm full!", "Уф, больше не могу!", "устало и довольно"),
    ("nope", "Nuh-uh!", "Не-а!", "хитро, не сердито: это не та конфетка"),
    ("hmm", "Hmm... another one!", "Хм-м, другую!", "задумчиво"),
    ("silly", "Pbbbt!", "Пр-р-р!", "пофырчи губами, как лошадка"),
    ("peek", "Ooh, what is in there?", "Ой, что там?", "тихо и с любопытством, но не шёпотом: появилась коробка с подарком"),
    ("surprise", "Surprise!", "Сюрприз!", "радостно: коробка открылась"),
]

VOICE_FORMAT = "Format: WAV (PCM 16-bit, 44.1 kHz, mono is fine), about 1 second, no background noise."
WAV_NOTE = ("The current file is a silent 0.05-second placeholder — the game detects it and speaks "
            "with the device voice until you replace it. Keep the file name.")
IMG_STYLE = ("flat vector illustration for a toddler learning game, thick soft outlines, bright cheerful "
             "colors, big kind eyes, smiling, full body, centered on a plain white background, "
             "square 1024x1024, no text, no watermark")
OBJ_STYLE = ("flat vector illustration for a toddler learning game, thick soft outlines, bright cheerful "
             "colors, a cute smiling kawaii face, centered on a plain white background, "
             "square 1024x1024, no text, no watermark")
EMO_STYLE = ("flat vector illustration for a toddler learning game, thick soft outlines, bright cheerful "
             "colors, centered on a plain white background, square 1024x1024, no text, no watermark")

# ---------------------------------------------------------------- placeholder bytes


def silent_wav_bytes() -> bytes:
    import io
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(44100)
        w.writeframes(b"\x00\x00" * 2205)  # 0.05 s of silence
    return buf.getvalue()


def png_1x1_bytes(rgba: bytes) -> bytes:
    def chunk(ctype: bytes, data: bytes) -> bytes:
        return (struct.pack(">I", len(data)) + ctype + data
                + struct.pack(">I", zlib.crc32(ctype + data) & 0xFFFFFFFF))

    sig = b"\x89PNG\r\n\x1a\n"
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 6, 0, 0, 0))
    idat = chunk(b"IDAT", zlib.compress(b"\x00" + rgba))  # filter byte + one RGBA pixel
    return sig + ihdr + idat + chunk(b"IEND", b"")


PNG_TRANSPARENT = png_1x1_bytes(b"\x00\x00\x00\x00")
PNG_WHITE = png_1x1_bytes(b"\xff\xff\xff\xff")


def jpeg_1x1_bytes() -> bytes:
    """1x1 white JPEG via macOS `sips`; falls back to PNG bytes (browsers sniff content)."""
    try:
        with tempfile.TemporaryDirectory() as td:
            png = Path(td) / "w.png"
            jpg = Path(td) / "w.jpeg"
            png.write_bytes(PNG_WHITE)
            subprocess.run(
                ["sips", "-s", "format", "jpeg", str(png), "--out", str(jpg)],
                check=True, capture_output=True,
            )
            return jpg.read_bytes()
    except Exception:
        print("warning: `sips` unavailable — using PNG bytes for .jpeg placeholders", file=sys.stderr)
        return PNG_WHITE


# ---------------------------------------------------------------- writing

created, kept = [], []


def put_media(path: Path, data: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    if path.exists():  # never clobber a real (or already generated) asset
        kept.append(path)
        return
    path.write_bytes(data)
    created.append(path)


def put_txt(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text.strip() + "\n", encoding="utf-8")


# Optional narration is only played from my-voice/ or an imported family pack.
# The editor discovers these prompts without needing silent audio files.
SCENE_LINES = [
    ("rain_ask", "Польём цветочки?", "ласково пригласи поиграть с тучкой"),
    ("rain_bloom", "Цветок распустился!", "с радостью, когда раскрывается бутон"),
    ("rain_rainbow", "Все цветы раскрылись! Радуга!", "сделай маленькую паузу перед радугой"),
    ("rain_buds", "Три бутона на полянке!", "с улыбкой, когда полянка появляется снова"),
    ("tower_ask", "Давай построим башню!", "бодро пригласи поиграть"),
    ("tower_block", "Кубик на месте!", "коротко, так можно сказать про каждый кубик"),
    ("tower_roof", "Крыша на месте!", "радостно, когда ребёнок поставил крышу"),
    ("tower_ready", "Башня готова!", "с восторгом, когда все детали на месте"),
    ("tower_fall", "Бух! Кубики разлетелись!", "игриво, скажи «бух» без резкого звука"),
    ("bedtime_ask", "Укроем монстрика?", "мягко предложи взять одеяло"),
    ("bedtime_warm", "Монстрику тепло!", "тихо, с улыбкой, когда монстрик укрыт"),
    ("bedtime_lamp", "Погасим ночник?", "вполголоса, монстрик уже под одеялом"),
    ("bedtime_dark", "Ночник погас.", "спокойно, когда свет выключили первым"),
    ("bedtime_light", "Ночник светит!", "мягко, когда снова включили свет"),
    ("bedtime_night", "Спокойной ночи!", "тихо и протяжно, монстрик засыпает"),
    ("bedtime_morning", "Доброе утро!", "чуть бодрее, монстрик проснулся"),
    ("tree_ask", "Наряди меня!", "весело: ёлочка просит повесить игрушки"),
    ("tree_star", "А где моя звёздочка?", "с любопытством: всё висит, не хватает только звезды"),
    ("tree_light", "Раз, два, три! Ёлочка, гори!", "торжественно, как на празднике: сейчас зажгутся огоньки"),
    ("window_ask", "Протри окошко пальчиком!", "с любопытством, подскажи, как убрать иней"),
    ("window_deer", "Привет, оленёнок!", "радостно поздоровайся с гостем"),
    ("window_rabbit", "Привет, зайка!", "с улыбкой, за окном зайчик"),
    ("window_fox", "Привет, лисёнок!", "ласково, в окно заглянул лисёнок"),
    ("surprise_ask", "Кто в коробочке?", "загадочно, предложи открыть подарок"),
    ("surprise_fox", "Ку-ку! Лисёнок!", "игриво, лисёнок выглянул из коробки"),
    ("surprise_rabbit", "Ку-ку! Зайка!", "весело, зайчик выглянул из коробки"),
    ("surprise_bear", "Ку-ку! Мишка!", "ласково, мишка выглянул из коробки"),
    ("surprise_all", "Все нашлись!", "с восторгом, все подарки открыты"),
    ("snowman_ask", "Покатай снежок пальчиком!", "весело предложи покатать снежный ком"),
    ("snowman_base", "Вот какой большой! Скатаем ещё?", "с удивлением, первый ком встал на место"),
    ("snowman_head", "Теперь скатаем голову!", "ободряюще, остался последний снежок"),
    ("snowman_ready", "Снеговик готов!", "радостно, все три кома на месте"),
    ("snowman_gift", "А вот и подарок!", "с удивлением, когда открылась коробка"),
]


def write_scene_prompts() -> None:
    for key, text, hint in SCENE_LINES:
        put_txt(ASSETS / "scenes" / f"ru_{key}.wav.txt",
                f'Voice recording (RU): say "{text}". Hint: "{hint}".\n{VOICE_FORMAT}')


def main() -> None:
    wav = silent_wav_bytes()
    jpeg = jpeg_1x1_bytes()
    write_scene_prompts()

    # letters ------------------------------------------------------------
    for ch in EN_LETTERS:
        p = ASSETS / "letters" / "en" / f"{ch.lower()}.wav"
        put_media(p, wav)
        put_txt(p.with_name(p.name + ".txt"),
                f'Voice recording (EN): the letter name "{ch}" — clear, cheerful, child-friendly.\n'
                f"{VOICE_FORMAT}\n{WAV_NOTE}")

    for i, (ch, translit, name) in enumerate(RU_LETTERS, start=1):
        p = ASSETS / "letters" / "ru" / f"{i:02d}_{translit}.wav"
        put_media(p, wav)
        put_txt(p.with_name(p.name + ".txt"),
                f'Voice recording (RU): say "{name}" — the name of the letter «{ch}». '
                f"Clear, cheerful, child-friendly.\n{VOICE_FORMAT}\n{WAV_NOTE}")

    # numbers ------------------------------------------------------------
    for i, (en, ru) in enumerate(NUMBERS, start=1):
        for lang, word in (("en", en), ("ru", ru)):
            p = ASSETS / "numbers" / f"{lang}_{i:02d}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{word}" (the number {i}). '
                    f"Clear, cheerful, child-friendly.\n{VOICE_FORMAT}\n{WAV_NOTE}")

    # animals ------------------------------------------------------------
    for key, en, ru, emoji, sound in ANIMALS:
        img = ASSETS / "animals" / f"{key}.png"
        put_media(img, PNG_TRANSPARENT)
        put_txt(img.with_name(img.name + ".txt"),
                f'Image generation prompt: "Cute cartoon {en.lower()} ({ru}), {IMG_STYLE}."\n'
                f"Replace this 1x1 placeholder PNG with the generated image, keeping the name "
                f"'{key}.png'. Until replaced, the game shows the {emoji} emoji.")
        snd = ASSETS / "animals" / f"{key}.wav"
        put_media(snd, wav)
        put_txt(snd.with_name(snd.name + ".txt"),
                f"Animal sound: {sound}. Single clear call, 1–2 seconds, no music or background noise.\n"
                f"Format: WAV (PCM 16-bit, 44.1 kHz, mono is fine).\n{WAV_NOTE}")
        photo = ASSETS / "animals" / f"{key}_photo.png"
        if not photo.with_suffix(".jpg").exists():  # real photos are stored as .jpg
            put_media(photo, PNG_TRANSPARENT)
        put_txt(photo.with_name(photo.name + ".txt"),
                f"Real photo of a friendly-looking {en.lower()} ({ru}) — shown big when the card is "
                f"tapped.\nUse a real photograph (or photo-realistic image): bright, clear, the animal "
                f"large in the frame, square ~1024x1024.\nKeep the name '{key}_photo.png'. "
                f"Until replaced, the game shows the {emoji} emoji.")

    # family (always RU) ---------------------------------------------------
    for key, ru, label, emoji in FAMILY:
        img = ASSETS / "family" / f"{key}.jpeg"
        put_media(img, jpeg)
        put_txt(img.with_name(img.name + ".txt"),
                f"Photo placeholder: put a real photo of {ru} ({label}) here, keeping the name "
                f"'{key}.jpeg'.\nBest: square crop (1:1), face large and centered, good light, "
                f"at least 512x512 px.\nUntil replaced, the game shows the {emoji} emoji.")
        snd = ASSETS / "family" / f"{key}.wav"
        put_media(snd, wav)
        put_txt(snd.with_name(snd.name + ".txt"),
                f"Voice recording (RU) for {ru} ({label}) — already recorded: copy your file here "
                f"as '{key}.wav'.\nSuggested content: the person saying their name or a short "
                f"greeting, 1–3 seconds. WAV format.\n{WAV_NOTE}")
        avatar = ASSETS / "family" / f"{key}.png"
        put_media(avatar, PNG_TRANSPARENT)
        put_txt(avatar.with_name(avatar.name + ".txt"),
                f"Card picture for {ru} ({label}): a cartoon avatar — e.g. cartoonify the photo "
                f"'{key}.jpeg'.\nImage generation prompt: \"Cute cartoon portrait avatar of {label}, "
                f"flat vector style, thick soft outlines, bright colors, smiling, plain white "
                f"background, square 1024x1024, no text.\"\nThe real photo '{key}.jpeg' pops up big "
                f"when the card is tapped. Until replaced, the game shows the {emoji} emoji.")

    # colors ---------------------------------------------------------------
    for key, en, ru in COLORS:
        for lang, word in (("en", en), ("ru", ru)):
            p = ASSETS / "colors" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{word}" (the color {en}). '
                    f"Clear, cheerful, child-friendly.\n{VOICE_FORMAT}\n{WAV_NOTE}")

    # shapes ---------------------------------------------------------------
    for key, en, ru in SHAPES:
        for lang, word in (("en", en), ("ru", ru)):
            p = ASSETS / "shapes" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{word}" (the shape {en}). '
                    f"Clear, cheerful, child-friendly.\n{VOICE_FORMAT}\n{WAV_NOTE}")

    # picture-vocabulary topics ---------------------------------------------
    for topic, items in TOPICS.items():
        for key, en, ru, emoji, subject in items:
            img = ASSETS / topic / f"{key}.png"
            put_media(img, PNG_TRANSPARENT)
            if topic == "emotions":
                prompt = f"Cute round yellow smiley face, {subject} ({ru}), {EMO_STYLE}"
            else:
                prompt = f"Cute cartoon {subject or en.lower()} ({ru}), {OBJ_STYLE}"
            put_txt(img.with_name(img.name + ".txt"),
                    f'Image generation prompt: "{prompt}."\n'
                    f"Replace this 1x1 placeholder PNG with the generated image, keeping the name "
                    f"'{key}.png'. Until replaced, the game shows {'its own drawing' if topic in ('fruits', 'toys', 'food') else f'the {emoji} emoji'}.")
            for lang, word in (("en", en), ("ru", ru)):
                p = ASSETS / topic / f"{lang}_{key}.wav"
                put_media(p, wav)
                put_txt(p.with_name(p.name + ".txt"),
                        f'Voice recording ({lang.upper()}): say "{word}" ({topic}: {en}). '
                        f"Clear, cheerful, child-friendly.\n{VOICE_FORMAT}\n{WAV_NOTE}")

    # spoken game/world names and the hungry monster's lines ------------------
    for folder, lines, how in (("ui", UI_NAMES, "Clear, cheerful, child-friendly"),
                               ("monsters", MONSTER_LINES, "Funny, kind little-monster voice, not scary")):
        for key, en, ru in lines:
            for lang, text in (("en", en), ("ru", ru)):
                p = ASSETS / folder / f"{lang}_{key}.wav"
                put_media(p, wav)
                put_txt(p.with_name(p.name + ".txt"),
                        f'Voice recording ({lang.upper()}): say "{text}". {how}.\n{VOICE_FORMAT}\n{WAV_NOTE}')

    for key, en, ru in FIND_WORDS:
        for lang, text in (("en", f"Find the {en}!"), ("ru", f"Найди {ru}!")):
            p = ASSETS / "find" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{text}". Hint: "весело, как в прятках". Clear, playful.\n{VOICE_FORMAT}\n{WAV_NOTE}')

    for key, en, ru, hint in PAGE_LINES:
        for lang, text in (("en", en), ("ru", ru)):
            p = ASSETS / "pages" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{text}". Hint: "{hint}". Clear, cheerful.\n{VOICE_FORMAT}\n{WAV_NOTE}')

    for key, en, ru, hint in FRIEND_LINES:
        for lang, text in (("en", en), ("ru", ru)):
            p = ASSETS / "friends" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{text}". Hint: "{hint}". Kind and funny, not scary.\n'
                    + ("{name} is the child's name, or leave it out.\n" if "{name}" in text else "")
                    + f"{VOICE_FORMAT}\n{WAV_NOTE}")

    for key, en, ru, hint in REACTION_LINES:
        for lang, text in (("en", en), ("ru", ru)):
            p = ASSETS / "reactions" / f"{lang}_{key}.wav"
            put_media(p, wav)
            put_txt(p.with_name(p.name + ".txt"),
                    f'Voice recording ({lang.upper()}): say "{text}". Hint: "{hint}". Kind and funny, not scary.\n{VOICE_FORMAT}\n'
                    "The current file is a silent 0.05-second placeholder: the game makes a wordless sound until you replace it. Keep the file name.")

    # assets/README --------------------------------------------------------
    put_txt(ASSETS / "README.md", """
# Assets

Every sound/image the game uses lives here next to a `<filename>.txt` that says
what to record (for sounds) or gives an image-generation prompt (for pictures);
family pictures are real photos instead.

Placeholders are auto-detected by the game:

- **silent 0.05 s `.wav`** → the game speaks with the device voice instead;
- **1x1 px image** → the game shows its own drawing (fruits, toys, food) or an emoji instead.

Replace a placeholder with a real file **of the same name** and the game picks it
up automatically. To recreate missing placeholders (existing files are never
overwritten): `python3 tools/generate_placeholders.py`
""")

    media = created + kept
    wavs = sum(1 for p in media if p.suffix == ".wav")
    imgs = sum(1 for p in media if p.suffix in (".png", ".jpeg"))
    print(f"assets: {wavs} wav + {imgs} images ({len(created)} created, {len(kept)} kept existing)")


if __name__ == "__main__":
    main()
