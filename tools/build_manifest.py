#!/usr/bin/env python3
"""Build assets/manifest.json — the list of real pop-up images per item.

Scans every asset category for files named  <key>_photo.<ext>  or
<key>_photo_<n>.<ext>  (png/jpg/jpeg/webp) that are real images (>1 KB, i.e.
not the 1x1 placeholders) and writes them, sorted, into a manifest the game
loads to know which pictures exist — including up to 5 random "variants" per
word. The editor's Node server rebuilds the same manifest after every save.

Run:  python3 tools/build_manifest.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"

CATEGORIES = [
    "animals", "colors", "shapes", "weather", "fruits",
    "toys", "transport", "food", "emotions",
]

PHOTO_RE = re.compile(r"^(?P<key>.+?)_photo(?:_(?P<n>\d+))?\.(?:png|jpe?g|webp)$", re.I)


def build():
    manifest = {}
    total = 0
    for cat in CATEGORIES:
        d = ASSETS / cat
        if not d.is_dir():
            continue
        per_key = {}
        for f in sorted(d.iterdir()):
            m = PHOTO_RE.match(f.name)
            if not m or f.stat().st_size <= 1024:
                continue  # placeholder or unrelated file
            n = int(m.group("n") or 0)
            per_key.setdefault(m.group("key"), []).append((n, f.name))
        if per_key:
            manifest[cat] = {
                key: [name for _, name in sorted(entries)]
                for key, entries in sorted(per_key.items())
            }
            total += sum(len(v) for v in manifest[cat].values())
    out = ASSETS / "manifest.json"
    out.write_text(json.dumps(manifest, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"manifest.json: {total} images across {sum(len(v) for v in manifest.values())} items in {len(manifest)} categories")


if __name__ == "__main__":
    build()
