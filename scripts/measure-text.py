"""Per-line text measurement from a flat PNG region.

Method: threshold -> connected components (8-connectivity, run-based union-find)
-> cluster components into text lines by vertical overlap -> report per-line
bbox, letter count, median/max glyph height, and cap/x-height estimates.

Usage:
  python scripts/measure-text.py <y0> <y1> <x0> <x1> [--dark T] [--light T]
"""
import sys, json
import numpy as np
from PIL import Image

A = np.asarray(Image.open('docs/mockups/mockup-homepage.png').convert('RGB')).astype(np.float32)
LUM = A @ np.array([0.299, 0.587, 0.114])


def components(mask):
    """Run-based union-find labelling, 8-connectivity."""
    h, w = mask.shape
    parent = []

    def find(a):
        while parent[a] != a:
            parent[a] = parent[parent[a]]
            a = parent[a]
        return a

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    runs = []           # (y, x0, x1, label)
    prev_row = []
    for y in range(h):
        row = mask[y]
        idx = np.where(row)[0]
        cur = []
        if idx.size:
            splits = np.where(np.diff(idx) > 1)[0]
            starts = np.concatenate(([0], splits + 1))
            ends = np.concatenate((splits, [idx.size - 1]))
            for s, e in zip(starts, ends):
                x0, x1 = int(idx[s]), int(idx[e])
                lab = len(parent); parent.append(lab)
                for (px0, px1, plab) in prev_row:          # 8-connectivity: +/-1
                    if px1 >= x0 - 1 and px0 <= x1 + 1:
                        union(lab, plab)
                cur.append((x0, x1, lab))
                runs.append((y, x0, x1, lab))
        prev_row = cur

    boxes = {}
    for (y, x0, x1, lab) in runs:
        r = find(lab)
        b = boxes.get(r)
        if b is None:
            boxes[r] = [x0, x1, y, y]
        else:
            b[0] = min(b[0], x0); b[1] = max(b[1], x1)
            b[2] = min(b[2], y);  b[3] = max(b[3], y)
    return [b for b in boxes.values() if (b[1]-b[0]+1) * (b[3]-b[2]+1) >= 4]


def lines(comps, y_off, x_off, ov=0.5):
    comps = sorted(comps, key=lambda b: b[2])
    out = []
    for b in comps:
        placed = False
        for ln in out:
            a0, a1 = ln['y0'], ln['y1']
            inter = min(a1, b[3]) - max(a0, b[2]) + 1
            if inter > 0 and inter >= ov * min(a1 - a0 + 1, b[3] - b[2] + 1):
                ln['y0'] = min(a0, b[2]); ln['y1'] = max(a1, b[3])
                ln['x0'] = min(ln['x0'], b[0]); ln['x1'] = max(ln['x1'], b[1])
                ln['glyphs'].append((b[0], b[1], b[2], b[3]))
                placed = True
                break
        if not placed:
            out.append({'y0': b[2], 'y1': b[3], 'x0': b[0], 'x1': b[1],
                        'glyphs': [(b[0], b[1], b[2], b[3])]})
    for ln in out:
        hs = sorted(g[3] - g[2] + 1 for g in ln['glyphs'])
        ln['y0'] += y_off; ln['y1'] += y_off; ln['x0'] += x_off; ln['x1'] += x_off
        ln['h'] = ln['y1'] - ln['y0'] + 1
        ln['w'] = ln['x1'] - ln['x0'] + 1
        ln['n'] = len(hs)
        ln['med_h'] = int(np.median(hs))
        ln['max_h'] = hs[-1]
        ln['glyphs'] = [(g[0]+x_off, g[1]+x_off, g[2]+y_off, g[3]+y_off) for g in ln['glyphs']]
    out.sort(key=lambda l: l['y0'])
    return out


if __name__ == '__main__':
    y0, y1, x0, x1 = (int(v) for v in sys.argv[1:5])
    args = sys.argv[5:]
    mode, T = ('dark', 110)
    if '--light' in args:
        mode, T = ('light', int(args[args.index('--light') + 1]))
    elif '--dark' in args:
        T = int(args[args.index('--dark') + 1])
    win = LUM[y0:y1, x0:x1]
    mask = win < T if mode == 'dark' else win > T
    for ln in lines(components(mask), y0, x0):
        print('y %4d-%4d h=%3d  x %4d-%4d w=%4d  glyphs=%3d medH=%2d maxH=%2d'
              % (ln['y0'], ln['y1'], ln['h'], ln['x0'], ln['x1'], ln['w'], ln['n'], ln['med_h'], ln['max_h']))
