const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3042;

// The family's photos, voices and recorded words are for this computer's own pages only:
// other web sites open in the browser must not be able to read them.
app.use(cors({ origin: /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/ }));
app.use(express.json());

// The editor tool is served ONLY when explicitly enabled (local use). Production
// deploys set ENABLE_EDITOR=0, so the public server serves just the game — the
// editor UI, its write endpoints, and the OpenRouter key are never exposed.
const EDITOR_ENABLED = process.env.ENABLE_EDITOR !== '0';
const GAME_ROOT = path.join(__dirname, '../../');

// ------------------------------------------------------------------ manifest
// assets/manifest.json lists the real pop-up pictures (incl. variants) per item.
// Mirrors tools/build_manifest.py; rebuilt at startup and after every save/delete
// so the game always sees fresh data (important with the persistent assets volume).
const MANIFEST_CATS = ['animals', 'colors', 'shapes', 'weather', 'fruits', 'toys', 'transport', 'food', 'emotions'];
const PHOTO_RE = /^(.+?)_photo(?:_(\d+))?\.(?:png|jpe?g|webp)$/i;

function rebuildManifest() {
  const manifest = {};
  for (const cat of MANIFEST_CATS) {
    const dir = path.join(GAME_ROOT, 'assets', cat);
    if (!fs.existsSync(dir)) continue;
    const perKey = {};
    for (const name of fs.readdirSync(dir).sort()) {
      const m = name.match(PHOTO_RE);
      if (!m) continue;
      try { if (fs.statSync(path.join(dir, name)).size <= 1024) continue; } catch (e) { continue; }
      const key = m[1], n = parseInt(m[2] || '0', 10);
      (perKey[key] = perKey[key] || []).push([n, name]);
    }
    if (Object.keys(perKey).length) {
      manifest[cat] = {};
      for (const key of Object.keys(perKey).sort()) {
        manifest[cat][key] = perKey[key].sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1])).map((e) => e[1]);
      }
    }
  }
  fs.writeFileSync(path.join(GAME_ROOT, 'assets', 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
  return manifest;
}
rebuildManifest();

const SAFE_NAME = /^[a-z0-9_]+$/i; // category & key sanitizer (no path tricks)

app.use('/toddler-game', express.static(GAME_ROOT));

// ------------------------------------------------- words in a parent's own voice
// record.html records every Russian word of the game. The recordings live in my-voice/
// under the same path as in assets/. They are git-ignored; deploy.sh takes them to the
// Google Cloud copy (like the family's photos), any other phone gets them inside
// family-pack.json. The text to say comes from the .txt next to each voice file.
// The game reads this list to know which words to play in the parent's voice.
const VOICE_DIR = path.join(GAME_ROOT, 'my-voice');

// Some phrases call the child by name: "Привет, {name}!". The name is kept with the recordings
// (my-voice/name.txt), never in git; without it the phrase is said without a name.
function withName(text) {
  let name = '';
  try { name = fs.readFileSync(path.join(VOICE_DIR, 'name.txt'), 'utf8').trim(); } catch (e) { /* no name */ }
  if (name) return text.replace(/\{name\}/g, name);
  return text.replace(/, \{name\}/g, '').replace(/^\{name\}, (.)/, (all, first) => first.toUpperCase());
}

function wordList() {
  const words = [];
  const read = (rel, pattern) => {
    for (const name of fs.readdirSync(path.join(GAME_ROOT, 'assets', rel)).sort()) {
      if (!pattern.test(name)) continue;
      const text = fs.readFileSync(path.join(GAME_ROOT, 'assets', rel, name), 'utf8');
      const m = /say "(.+?)"/.exec(text), how = /Hint: "(.+?)"/.exec(text);
      if (!m) continue;
      const file = `${rel}/${name.slice(0, -4)}`;
      let done = 0;
      try { done = Math.round(fs.statSync(path.join(VOICE_DIR, file)).mtimeMs); } catch (e) { /* not recorded yet */ }
      words.push({ path: file, say: withName(m[1]), hint: how ? how[1] : undefined, done });
    }
  };
  for (const dir of fs.readdirSync(path.join(GAME_ROOT, 'assets'), { withFileTypes: true })) {
    if (dir.isDirectory()) read(dir.name, /^ru_.+\.wav\.txt$/);
  }
  read('letters/ru', /\.wav\.txt$/);
  return words;
}

const deployed = EDITOR_ENABLED ? null : wordList(); // nothing changes there until the next deploy
app.get(['/words', '/toddler-game/words'], (req, res) => {
  res.set('Cache-Control', 'no-store').json(deployed || wordList());
});

if (EDITOR_ENABLED) {
  app.use(express.static(path.join(__dirname))); // editor UI at /
} else {
  app.get('/', (req, res) => res.redirect(302, '/toddler-game/')); // root -> game
}

if (EDITOR_ENABLED) {

// 1x1 transparent PNG — the game treats any image <=8px as a placeholder and
// shows its own drawing or the emoji instead. Writing this back = "revert to default".
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=',
  'base64'
);

for (const file of ['data.js', 'monsters.js', 'critters.js', 'icons.js', 'things.js', 'moods.js', 'friends.js', 'rides.js', 'transport.js', 'find.js', 'pages.js', 'dress.js', 'mirror.js']) { // the editor pages use the game's own code
  app.get('/' + file, (req, res) => res.sendFile(path.join(__dirname, '../..', file)));
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const cat = req.body.category || 'family';
    const dynamicDir = path.join(__dirname, '../../assets', cat);
    if (!fs.existsSync(dynamicDir)) {
      fs.mkdirSync(dynamicDir, { recursive: true });
    }
    cb(null, dynamicDir);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});
const upload = multer({ storage: storage });

app.post('/upload', upload.fields([{ name: 'image', maxCount: 1 }, { name: 'audio', maxCount: 1 }]), (req, res) => {
  try {
    console.log('Received files:', req.files);
    // When a real .png image is saved, clear any stray same-key image in another
    // format that the game would otherwise ignore (e.g. a leftover sun.jpeg).
    const cat = req.body.category;
    const img = req.files && req.files.image && req.files.image[0];
    if (cat && cat !== 'family' && img && img.originalname.toLowerCase().endsWith('.png')) {
      const base = img.originalname.slice(0, -4);
      const dir = path.join(__dirname, '../../assets', cat);
      ['jpeg', 'jpg', 'webp'].forEach((ext) => {
        const stray = path.join(dir, `${base}.${ext}`);
        if (fs.existsSync(stray)) { fs.unlinkSync(stray); console.log('Removed stray', stray); }
      });
    }
    rebuildManifest();
    res.status(200).json({ message: 'Files saved successfully!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to save files.', error: error.message });
  }
});

// Revert an item's image(s) back to the default emoji by restoring the 1x1
// placeholder and removing any real image files for that key.
app.post('/revert', (req, res) => {
  try {
    const { category, key, slot = 'both' } = req.body || {};
    if (!category || !key) {
      return res.status(400).json({ message: 'category and key are required' });
    }
    const { preserveOpened } = req.body || {};
    const dir = path.join(__dirname, '../../assets', category);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    const isRealImage = (p) => { try { return fs.existsSync(p) && fs.statSync(p).size > 100; } catch (e) { return false; } };

    // Resetting the button icon must not wipe an on-click image that is only
    // backed by <key>.png (legacy single-file "both" saves): copy it into
    // <key>_photo.png first so the pop-up keeps showing it.
    if (slot === 'button' && preserveOpened) {
      const btnP = path.join(dir, `${key}.png`);
      const openP = path.join(dir, `${key}_photo.png`);
      if (isRealImage(btnP) && !isRealImage(openP)) fs.copyFileSync(btnP, openP);
    }

    if (!SAFE_NAME.test(category) || !SAFE_NAME.test(key)) {
      return res.status(400).json({ message: 'bad category/key' });
    }
    // Slots: <key>.png = button icon; <key>_photo*(jpg/png) = pop-up pictures.
    const restored = [], removed = [];
    const which = slot === 'button' ? ['button'] : slot === 'opened' ? ['opened'] : ['button', 'opened'];

    if (which.includes('button')) {
      fs.writeFileSync(path.join(dir, `${key}.png`), PLACEHOLDER_PNG);
      restored.push(`${key}.png`);
      [`${key}.jpeg`, `${key}.jpg`, `${key}.webp`].forEach((f) => {
        const p = path.join(dir, f);
        if (fs.existsSync(p)) { fs.unlinkSync(p); removed.push(f); }
      });
    }
    if (which.includes('opened')) {
      // remove ALL pop-up variants for this key
      for (const name of fs.readdirSync(dir)) {
        const m = name.match(PHOTO_RE);
        if (m && m[1] === key) { fs.unlinkSync(path.join(dir, name)); removed.push(name); }
      }
      fs.writeFileSync(path.join(dir, `${key}_photo.png`), PLACEHOLDER_PNG);
      restored.push(`${key}_photo.png`);
    }

    rebuildManifest();
    console.log(`Reverted ${category}/${key} [${slot}] -> placeholder. Removed:`, removed);
    res.status(200).json({ message: 'Reverted to default', restored, removed });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to revert.', error: error.message });
  }
});

// ------------------------------------------------- recording the words (record.html)
// only a path from the list is ever written or removed
const knownWord = (req, res, next) => (wordList().some((w) => w.path === req.query.path)
  ? next() : res.status(400).json({ message: 'unknown word' }));

app.post('/words', knownWord, express.raw({ type: 'audio/wav', limit: '5mb' }), (req, res) => {
  const wav = req.body;
  if (!Buffer.isBuffer(wav) || wav.length < 1000 || wav.toString('latin1', 0, 4) !== 'RIFF' || wav.toString('latin1', 8, 12) !== 'WAVE') {
    return res.status(400).json({ message: 'a WAV recording is expected' });
  }
  const file = path.join(VOICE_DIR, req.query.path);
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file + '.tmp', wav); // a full disk must not spoil the recording that is already there
    fs.renameSync(file + '.tmp', file);
    res.json({ done: Math.round(fs.statSync(file).mtimeMs) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

app.delete('/words', knownWord, (req, res) => {
  try {
    fs.rmSync(path.join(VOICE_DIR, req.query.path), { force: true });
    res.json({ done: 0 });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
});

// Export the family's photos/avatars/voices and the recorded words as a single importable
// pack. The public game build ships none of them; a parent downloads this file and imports
// it in the game's parent panel (stored in the browser, offline).
app.get('/family-pack.json', (req, res) => {
  try {
    const dir = path.join(GAME_ROOT, 'assets', 'family');
    const files = {}, texts = {}; // texts: phrases with the child's name, for the device voice
    for (const name of fs.readdirSync(dir)) {
      if (!/\.(jpe?g|png|wav)$/i.test(name)) continue;
      const p = path.join(dir, name);
      if (!fs.statSync(p).isFile() || fs.statSync(p).size <= 1024) continue; // skip placeholders
      files[name] = fs.readFileSync(p).toString('base64');
    }
    for (const w of wordList()) {
      if (w.path.startsWith('friends/')) texts[w.path] = w.say;
      if (w.done) files['voice/' + w.path] = fs.readFileSync(path.join(VOICE_DIR, w.path)).toString('base64');
    }
    // date and time in the name: the second download must not be mixed up with the first
    const stamp = new Date().toLocaleString('sv-SE').slice(0, 16).replace(/[ :]/g, '-');
    res.setHeader('Content-Disposition', `attachment; filename="family-pack-${stamp}.json"`);
    res.json({ kind: 'igralochka-family-pack', version: 2, created: new Date().toISOString().slice(0, 10), files, texts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to build family pack.', error: error.message });
  }
});

// Delete one pop-up picture variant (the × on a thumbnail in the editor)
app.post('/delete-variant', (req, res) => {
  try {
    const { category, key, file } = req.body || {};
    if (!category || !key || !file || !SAFE_NAME.test(category) || !SAFE_NAME.test(key)) {
      return res.status(400).json({ message: 'category, key and file are required' });
    }
    const m = String(file).match(PHOTO_RE);
    if (!m || m[1] !== key || file.includes('/') || file.includes('..')) {
      return res.status(400).json({ message: 'file must be a _photo variant of this key' });
    }
    const p = path.join(GAME_ROOT, 'assets', category, file);
    if (!fs.existsSync(p)) return res.status(404).json({ message: 'file not found' });
    fs.unlinkSync(p);
    rebuildManifest();
    console.log(`Deleted variant ${category}/${file}`);
    res.status(200).json({ message: 'Deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to delete.', error: error.message });
  }
});

} // if (EDITOR_ENABLED)

// the editor has no password, so other devices in the same Wi-Fi must not reach it
app.listen(PORT, EDITOR_ENABLED ? '127.0.0.1' : '0.0.0.0', () => {
  console.log(`Family Editor Backend running at http://localhost:${PORT}`);
});
