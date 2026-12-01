#!/usr/bin/env python3
"""Turns a character picture into a game-ready PNG for the comic:

    python3 tools/prepare_expression.py <picture.jpeg|png> [more…]

For each picture it
  1. scales it down to 760 px high (macOS `sips`),
  2. removes the background around the character: white / light grey and the grey-and-white
     checkerboard that some exports paint into JPEGs (flood fill from the edges, so whites
     inside the character's outline — eyes, clothes — are kept),
  3. crops to the character and writes assets/character/expressions/<same name>.png
The originals are not modified. Pure Python (no numpy / PIL).
"""
import os, struct, subprocess, sys, tempfile, zlib
from collections import deque

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'character', 'expressions')
HEIGHT = 760

def decode_png(path):
    d = open(path, 'rb').read(); i = 8; idat = b''
    while i < len(d):
        n = struct.unpack('>I', d[i:i + 4])[0]; t = d[i + 4:i + 8]; c = d[i + 8:i + 8 + n]; i += 12 + n
        if t == b'IHDR': w, h, bd, ct, _, _, il = struct.unpack('>IIBBBBB', c)
        elif t == b'IDAT': idat += c
    assert bd == 8 and il == 0, 'unsupported PNG'
    bpp = {6: 4, 2: 3, 4: 2, 0: 1}[ct]; raw = zlib.decompress(idat); stride = w * bpp
    prev = bytearray(stride); px = []; p = 0
    for _ in range(h):
        f = raw[p]; line = bytearray(raw[p + 1:p + 1 + stride]); p += 1 + stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0; b = prev[x]; c = prev[x - bpp] if x >= bpp else 0
            if f == 1: line[x] = (line[x] + a) & 255
            elif f == 2: line[x] = (line[x] + b) & 255
            elif f == 3: line[x] = (line[x] + ((a + b) >> 1)) & 255
            elif f == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        prev = line
        row = []
        for x in range(w):
            q = line[x * bpp:x * bpp + bpp]
            if bpp >= 3: row.append((q[0], q[1], q[2], q[3] if bpp == 4 else 255))
            else: row.append((q[0], q[0], q[0], q[1] if bpp == 2 else 255))
        px.append(row)
    return w, h, px

def encode_png(path, w, h, px):
    raw = b''.join(b'\x00' + bytes(v for p in row for v in p) for row in px)
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    open(path, 'wb').write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(raw, 9)) + chunk(b'IEND', b''))

# background = grey-ish pixels on the light side (white, light checkerboard) or, when the picture's
# edges are dark, on the dark side (black / dark-grey checkerboard), or already transparent
def background_test(dark):
    def light(p): r, g, b, a = p; return a < 20 or (min(r, g, b) > 145 and max(r, g, b) - min(r, g, b) < 24)
    def darkbg(p): r, g, b, a = p; return a < 20 or (max(r, g, b) < 125 and max(r, g, b) - min(r, g, b) < 24)
    return darkbg if dark else light

def prepare(src):
    name = os.path.splitext(os.path.basename(src))[0]
    with tempfile.TemporaryDirectory() as tmp:
        small = os.path.join(tmp, 'small.png')
        subprocess.run(['sips', '--resampleHeight', str(HEIGHT), '-s', 'format', 'png', src, '--out', small], check=True, capture_output=True)
        w, h, px = decode_png(small)
    edge_px = [px[y][x] for x in range(w) for y in (0, h - 1)] + [px[y][x] for y in range(h) for x in (0, w - 1)]
    dark = sum(sum(p[:3]) for p in edge_px) / (3 * len(edge_px)) < 128
    is_background = background_test(dark)
    bg = [[False] * w for _ in range(h)]
    q = deque([(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)])
    while q:
        x, y = q.popleft()
        if bg[y][x] or not is_background(px[y][x]): continue
        bg[y][x] = True
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and not bg[ny][nx]: q.append((nx, ny))
    # dark background: the character's black outline was removed with it — put back a thin outline
    if dark:
        keep = [[not bg[y][x] for x in range(w)] for y in range(h)]
        for y in range(h):
            for x in range(w):
                if bg[y][x] and max(px[y][x][:3]) < 70 and any(0 <= x + dx < w and 0 <= y + dy < h and keep[y + dy][x + dx] for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2)):
                    bg[y][x] = False; px[y][x] = (14, 10, 16, 255)
    # soften: light pixels touching the removed background become half transparent
    out = []
    for y in range(h):
        row = []
        for x in range(w):
            r, g, b, a = px[y][x]
            if bg[y][x]: row.append((0, 0, 0, 0)); continue
            edge = any(0 <= x + dx < w and 0 <= y + dy < h and bg[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            row.append((r, g, b, 110 if edge and min(r, g, b) > 140 else a))
        out.append(row)
    ys = [y for y in range(h) if any(p[3] for p in out[y])]; xs = [x for x in range(w) if any(out[y][x][3] for y in range(h))]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    crop = [row[x0:x1 + 1] for row in out[y0:y1 + 1]]
    os.makedirs(OUT, exist_ok=True)
    dest = os.path.join(OUT, name + '.png')
    encode_png(dest, x1 - x0 + 1, y1 - y0 + 1, crop)
    print(f'{name}: {x1 - x0 + 1}×{y1 - y0 + 1} → {os.path.relpath(dest)}')

if __name__ == '__main__':
    for f in sys.argv[1:]: prepare(f)
