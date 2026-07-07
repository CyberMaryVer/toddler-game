#!/usr/bin/env python3
"""Generate PWA / home-screen icons for Игралочка · Playtime with no image libs.

Draws a rounded-square gradient with three playful primary-colour balls, at 2x
supersampling for smooth edges, and writes real RGBA PNGs by hand (zlib + chunks).

Run: python3 tools/make_icons.py   -> icon-512.png, icon-192.png, apple-touch-icon.png
"""
import struct
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def render(size):
    """Return size*size RGBA bytes."""
    ss = 2  # supersample factor
    S = size * ss
    top, bot = (0x5e, 0xb6, 0xff), (0xc9, 0xa7, 0xff)   # blue -> purple
    radius = 0.22 * S                                    # rounded corner radius
    ring = 0.022 * S                                     # white ring width
    balls = [  # (cx, cy, r, color) in 0..1 of S, drawn back-to-front
        (0.50, 0.66, 0.205, (0xff, 0xd4, 0x3b)),  # yellow
        (0.37, 0.41, 0.190, (0xff, 0x6b, 0x6b)),  # red
        (0.64, 0.39, 0.170, (0x4d, 0xab, 0xf7)),  # blue
    ]
    balls = [(cx * S, cy * S, r * S, col) for (cx, cy, r, col) in balls]

    # render supersampled RGB + coverage, then box-downsample to `size`
    px = bytearray(size * size * 4)
    for y in range(size):
        for x in range(size):
            r_acc = g_acc = b_acc = a_acc = 0
            for sy in range(ss):
                for sx in range(ss):
                    fx = x * ss + sx + 0.5
                    fy = y * ss + sy + 0.5
                    # inside rounded square?
                    inside = True
                    for (rx, ry) in ((radius, radius), (S - radius, radius),
                                     (radius, S - radius), (S - radius, S - radius)):
                        pass
                    ix = min(max(fx, radius), S - radius)
                    iy = min(max(fy, radius), S - radius)
                    inside = (fx - ix) ** 2 + (fy - iy) ** 2 <= radius * radius
                    if not inside:
                        continue
                    col = lerp(top, bot, fy / S)
                    for (cx, cy, rr, bcol) in balls:
                        d = ((fx - cx) ** 2 + (fy - cy) ** 2) ** 0.5
                        if d <= rr + ring:
                            col = (0xff, 0xff, 0xff) if d > rr else bcol
                    r_acc += col[0]; g_acc += col[1]; b_acc += col[2]; a_acc += 255
            n = ss * ss
            i = (y * size + x) * 4
            if a_acc:
                px[i] = r_acc // n
                px[i + 1] = g_acc // n
                px[i + 2] = b_acc // n
                px[i + 3] = a_acc // n
            # else stays transparent (0,0,0,0)
    return bytes(px)


def write_png(path, size, rgba):
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    raw = bytearray()
    for y in range(size):
        raw.append(0)  # filter: none
        raw += rgba[y * size * 4:(y + 1) * size * 4]
    png = (b"\x89PNG\r\n\x1a\n"
           + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
           + chunk(b"IDAT", zlib.compress(bytes(raw), 9))
           + chunk(b"IEND", b""))
    path.write_bytes(png)
    print(f"wrote {path.name} ({size}x{size}, {len(png)//1024} KB)")


for name, size in [("icon-512.png", 512), ("icon-192.png", 192), ("apple-touch-icon.png", 180)]:
    write_png(ROOT / name, size, render(size))
