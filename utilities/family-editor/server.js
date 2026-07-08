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

app.use('/toddler-game', express.static(GAME_ROOT));
if (EDITOR_ENABLED) {
  app.use(express.static(path.join(__dirname))); // editor UI at /
} else {
  app.get('/', (req, res) => res.redirect(302, '/toddler-game/')); // root -> game
}

if (EDITOR_ENABLED) {

// 1x1 transparent PNG — the game treats any image <=8px as a placeholder and
// shows the emoji instead. Writing this back = "revert to default (emoji)".
const PLACEHOLDER_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAAC0lEQVR4nGNgAAIAAAUAAXpeqz8AAAAASUVORK5CYII=',
  'base64'
);

app.get('/data.js', (req, res) => {
  res.sendFile(path.join(__dirname, '../../data.js'));
});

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

    // Two slots the game may load for a key: <key>.png (button icon) and
    // <key>_photo.png (opened pop-up). `slot` picks which to reset to placeholder.
    const groups = {
      button: { png: `${key}.png`, strays: [`${key}.jpeg`, `${key}.jpg`, `${key}.webp`] },
      opened: { png: `${key}_photo.png`, strays: [`${key}_photo.jpeg`, `${key}_photo.jpg`, `${key}_photo.webp`] },
    };
    const which = slot === 'button' ? ['button'] : slot === 'opened' ? ['opened'] : ['button', 'opened'];

    const restored = [], removed = [];
    which.forEach((g) => {
      fs.writeFileSync(path.join(dir, groups[g].png), PLACEHOLDER_PNG);
      restored.push(groups[g].png);
      groups[g].strays.forEach((f) => {
        const p = path.join(dir, f);
        if (fs.existsSync(p)) { fs.unlinkSync(p); removed.push(f); }
      });
    });

    console.log(`Reverted ${category}/${key} [${slot}] -> placeholder. Removed:`, removed);
    res.status(200).json({ message: 'Reverted to default', restored, removed });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to revert.', error: error.message });
  }
});

} // if (EDITOR_ENABLED)

app.listen(PORT, () => {
  console.log(`Family Editor Backend running at http://localhost:${PORT}`);
});
