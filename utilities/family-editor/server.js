const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3042;

app.use(cors());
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

for (const file of ['data.js', 'monsters.js', 'icons.js', 'things.js']) { // the editor page uses the game's own code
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

// Export the family's photos/avatars/voices as a single importable pack.
// The public game build ships no family media; a parent downloads this file
// and imports it in the game's parent panel (stored in the browser, offline).
app.get('/family-pack.json', (req, res) => {
  try {
    const dir = path.join(GAME_ROOT, 'assets', 'family');
    const files = {};
    for (const name of fs.readdirSync(dir)) {
      if (!/\.(jpe?g|png|wav)$/i.test(name)) continue;
      const p = path.join(dir, name);
      if (!fs.statSync(p).isFile() || fs.statSync(p).size <= 1024) continue; // skip placeholders
      files[name] = fs.readFileSync(p).toString('base64');
    }
    res.setHeader('Content-Disposition', 'attachment; filename="family-pack.json"');
    res.json({ kind: 'igralochka-family-pack', version: 1, created: new Date().toISOString().slice(0, 10), files });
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

app.listen(PORT, () => {
  console.log(`Family Editor Backend running at http://localhost:${PORT}`);
});
