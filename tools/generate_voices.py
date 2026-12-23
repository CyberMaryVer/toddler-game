#!/usr/bin/env python3
"""Generate real voice WAVs for all word audio using macOS `say`.

Why: the game falls back to the device's speech synthesis for placeholder
sounds, but on phones TTS voices may be unavailable offline (e.g. in-flight).
Baking real WAVs makes every word cacheable and flight-proof.

- RU: Milena, EN: Samantha, slightly slowed for toddlers.
- Only writes where the current file is a placeholder (< 10 KB) — real
  recordings (animals, family, or your own re-recordings) are never touched.
- Output: WAV PCM 16-bit, 22.05 kHz mono (small; ~40 KB/word).

Run:  python3 tools/generate_voices.py
"""
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import generate_placeholders as G  # reuse the word tables

RU_VOICE = "Milena"
EN_VOICE = "Samantha"
RATE = 150  # a touch slower than default, clearer for little ears
PLACEHOLDER_MAX = 10_000  # bytes; our silent placeholders are ~4.5 KB

A = G.ASSETS
MONSTER_PITCH = 1.25  # monster lines are played this much faster = higher, cartoonish
jobs = []  # (text, voice, path)

for ch in G.EN_LETTERS:
    jobs.append((ch, EN_VOICE, A / "letters" / "en" / f"{ch.lower()}.wav"))
for i, (ch, translit, name) in enumerate(G.RU_LETTERS, 1):
    jobs.append((name, RU_VOICE, A / "letters" / "ru" / f"{i:02d}_{translit}.wav"))
for i, (en, ru) in enumerate(G.NUMBERS, 1):
    jobs.append((en, EN_VOICE, A / "numbers" / f"en_{i:02d}.wav"))
    jobs.append((ru, RU_VOICE, A / "numbers" / f"ru_{i:02d}.wav"))
for key, en, ru in G.COLORS:
    jobs.append((en, EN_VOICE, A / "colors" / f"en_{key}.wav"))
    jobs.append((ru, RU_VOICE, A / "colors" / f"ru_{key}.wav"))
for key, en, ru in G.SHAPES:
    jobs.append((en, EN_VOICE, A / "shapes" / f"en_{key}.wav"))
    jobs.append((ru, RU_VOICE, A / "shapes" / f"ru_{key}.wav"))
for topic, items in G.TOPICS.items():
    for key, en, ru, emoji, subject in items:
        jobs.append((en, EN_VOICE, A / topic / f"en_{key}.wav"))
        jobs.append((ru, RU_VOICE, A / topic / f"ru_{key}.wav"))
for key, en, ru in G.UI_NAMES:
    jobs.append((en, EN_VOICE, A / "ui" / f"en_{key}.wav"))
    jobs.append((ru, RU_VOICE, A / "ui" / f"ru_{key}.wav"))
for key, en, ru in G.MONSTER_LINES:
    jobs.append((en, EN_VOICE, A / "monsters" / f"en_{key}.wav"))
    jobs.append((ru, RU_VOICE, A / "monsters" / f"ru_{key}.wav"))
# animals/<key>.wav (real sounds) and family/ (private recordings): intentionally not touched

made = kept = failed = 0
for text, voice, out in jobs:
    if out.exists() and out.stat().st_size > PLACEHOLDER_MAX:
        kept += 1
        continue
    try:
        with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as t:
            tmp = Path(t.name)
        subprocess.run(["say", "-v", voice, "-r", str(RATE), "-o", str(tmp), text],
                       check=True, capture_output=True)
        subprocess.run(["afconvert", str(tmp), str(out), "-d", "LEI16@22050", "-c", "1", "-f", "WAVE"],
                       check=True, capture_output=True)
        tmp.unlink(missing_ok=True)
        if out.parent.name == "monsters":
            with wave.open(str(out), "rb") as w:
                params, frames = w.getparams(), w.readframes(w.getnframes())
            with wave.open(str(out), "wb") as w:
                w.setparams(params._replace(framerate=round(params.framerate * MONSTER_PITCH)))
                w.writeframes(frames)
        made += 1
    except subprocess.CalledProcessError as e:
        failed += 1
        print(f"  FAILED {out.name}: {e}", file=sys.stderr)

print(f"voices: {made} generated, {kept} kept (already real), {failed} failed of {len(jobs)}")
