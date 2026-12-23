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
