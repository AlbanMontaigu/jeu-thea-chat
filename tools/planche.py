#!/usr/bin/env python3
"""Planches agrandies des cachettes, pour juger appuis et proportions à l'œil.

    python3 tools/planche.py DOSSIER [--loupe] [tableau[:l|p[:id,id…]] …]
    --loupe : vignettes plus grosses, avec d'abord le décor nu (pour mesurer où est vraiment le support)

Une vignette par cachette ET par pose permise (la robe la plus large de la pose), centrée sur le pied du chat.
Graduations sur les bords : % de l'image, tous les 1 % (trait long tous les 5). Repères rouges : x et y de la cachette.
Dépendances : Pillow, node.
"""
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
LOUPE = '--loupe' in sys.argv
ARGS = [a for a in sys.argv[1:] if a != '--loupe']
CELL, HEAD, COLS, ROWS = (300, 20, 6, 4) if LOUPE else (300, 20, 6, 5)

js = ("const fs=require('fs'),vm=require('vm');"
      "process.stdout.write(vm.runInNewContext(fs.readFileSync(process.argv[1],'utf8')+';JSON.stringify({CHATS,SCENES})'))")
data = json.loads(subprocess.check_output(['node', '-e', js, str(ROOT / 'content.js')]))
CHATS, SCENES = data['CHATS'], data['SCENES']
# robe la plus large à l'écran pour chaque pose : le cas le plus exigeant pour l'appui
WIDEST = {}
for n, c in CHATS.items():
    w = c['k'] * c['w'] / c['h']
    if c['pose'] not in WIDEST or w > WIDEST[c['pose']][1]:
        WIDEST[c['pose']] = (n, w)


def cell(bg, hide, pose):
    W, H = bg.size
    name = WIDEST[pose or 'sit'][0]   # pose None = décor nu
    c = CHATS[name]
    h = hide['s'] / 100 * H * c['k']
    w = h * c['w'] / c['h']
    fx, fy = hide['x'] / 100 * W, hide['y'] / 100 * H
    side = max(hide['s'] / 100 * H * (2.6 if LOUPE else 4.2), 110 if LOUPE else 190)
    x0, y0 = fx - side / 2, fy - side * .6
    z = CELL / side
    im = bg.crop([round(v) for v in (x0, y0, x0 + side, y0 + side)]).resize((CELL, CELL), Image.LANCZOS)
    if pose:
        cat = Image.open(ROOT / 'art/chats' / f'{name}.webp').convert('RGBA')
        cat = cat.resize((max(1, round(w * z)), max(1, round(h * z))), Image.LANCZOS)
        im.paste(cat, (round((fx - w / 2 - x0) * z), round((fy - h - y0) * z)), cat)
    d = ImageDraw.Draw(im)
    for axis, size, o in (('x', W, x0), ('y', H, y0)):
        for p in range(0, 101):
            t = (p / 100 * size - o) * z
            if 0 <= t < CELL:
                n = 14 if p % 5 == 0 else 7
                d.line((t, 0, t, n) if axis == 'x' else (0, t, n, t), fill='white', width=2)
                if p % 5 == 0:
                    d.text((t + 2, 12) if axis == 'x' else (15, t - 5), str(p), fill='white', stroke_width=2, stroke_fill='black')
    cx, cy = CELL / 2, (fy - y0) * z
    d.line((cx, CELL - 10, cx, CELL), fill='red', width=2)
    d.line((CELL - 10, cy, CELL, cy), fill='red', width=2)
    out = Image.new('RGB', (CELL, CELL + HEAD), 'black')
    out.paste(im, (0, HEAD))
    ImageDraw.Draw(out).text((4, 4), f"{hide['id']} {pose} {hide['x']},{hide['y']} s{hide['s']}", fill='yellow', font=ImageFont.load_default(13))
    return out


out_dir = Path(ARGS[0])
out_dir.mkdir(parents=True, exist_ok=True)
for want in ARGS[1:] or list(SCENES):
    key, o, ids = (want.split(':') + ['', ''])[:3]
    for ori in ([o] if o else ['l', 'p']):
        bg = Image.open(ROOT / f'art/{key}/bg-{ori}.webp').convert('RGB')
        cells = [cell(bg, h, p) for h in SCENES[key][ori]['hides'] if not ids or h['id'] in ids.split(',') for p in ([None] if LOUPE else []) + h['p'].split()]
        per = COLS * ROWS
        for i in range(0, len(cells), per):
            part = cells[i:i + per]
            rows = -(-len(part) // COLS)
            sheet = Image.new('RGB', (COLS * CELL, rows * (CELL + HEAD)))
            for j, c in enumerate(part):
                sheet.paste(c, (j % COLS * CELL, j // COLS * (CELL + HEAD)))
            f = out_dir / f'{key}-{ori}-{i // per + 1}.jpg'
            sheet.save(f, quality=88)
            print(f, len(part))
