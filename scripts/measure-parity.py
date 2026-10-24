"""Measure the board mockup (docs/mockups/mockup-homepage.png, 881x1786) robustly.

Why a new tool: the mockup has photographic backgrounds behind text, so a plain
luminance threshold merges hair/plants into "text". Here every window is
flattened against a median-filtered background estimate first, so only strokes
that are locally darker/lighter than their surroundings survive.

Usage:
  python scripts/measure-parity.py lines  y0 y1 x0 x1 [--light] [--k 30] [--minh 2]
  python scripts/measure-parity.py cols   y0 y1 [--thresh 0.06] [--minw 2]
  python scripts/measure-parity.py rows   x0 x1 [--thresh 0.06] [--minh 2]
  python scripts/measure-parity.py box    y0 y1 x0 x1 [--light] [--k 30]
  python scripts/measure-parity.py color  y x [--r 2]
  python scripts/measure-parity.py edges  y0 y1 x0 x1 [--axis x|y]
"""
import sys, json
import numpy as np
from PIL import Image, ImageFilter

SRC = 'docs/mockups/mockup-homepage.png'
IM = Image.open(SRC).convert('RGB')
A = np.asarray(IM).astype(np.float32)
LUM = A @ np.array([0.299, 0.587, 0.114])
BG = np.asarray(IM.filter(ImageFilter.MedianFilter(9)).convert('RGB')).astype(np.float32)
BGL = BG @ np.array([0.299, 0.587, 0.114])


def mask_of(y0, y1, x0, x1, light=False, k=30):
    win = LUM[y0:y1, x0:x1]
    bg = BGL[y0:y1, x0:x1]
    d = (win - bg) if light else (bg - win)
    return d > k


def comps(mask):
    """8-connected components via run union-find. Returns list of bboxes."""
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

    runs, prev, boxes = [], [], {}
    for y in range(h):
        idx = np.where(mask[y])[0]
        cur = []
        if idx.size:
            sp = np.where(np.diff(idx) > 1)[0]
            for s, e in zip(np.concatenate(([0], sp + 1)), np.concatenate((sp, [idx.size - 1]))):
                x0, x1 = int(idx[s]), int(idx[e])
                lab = len(parent); parent.append(lab)
                for (px0, px1, plab) in prev:
                    if px1 >= x0 - 1 and px0 <= x1 + 1:
                        union(lab, plab)
                cur.append((x0, x1, lab)); runs.append((y, x0, x1, lab))
        prev = cur
    for (y, x0, x1, lab) in runs:
        r = find(lab); b = boxes.get(r)
        if b is None: boxes[r] = [x0, x1, y, y]
        else:
            b[0] = min(b[0], x0); b[1] = max(b[1], x1); b[2] = min(b[2], y); b[3] = max(b[3], y)
    return [b for b in boxes.values() if (b[1]-b[0]+1) >= 1 and (b[3]-b[2]+1) >= 1]


def lines(mask, y0, x0, minh=2, ov=0.45):
    out = []
    for b in sorted(comps(mask), key=lambda b: b[2]):
        placed = False
        for ln in out:
            inter = min(ln['y1'], b[3]) - max(ln['y0'], b[2]) + 1
            if inter > 0 and inter >= ov * min(ln['y1']-ln['y0']+1, b[3]-b[2]+1):
                ln['y0'] = min(ln['y0'], b[2]); ln['y1'] = max(ln['y1'], b[3])
                ln['x0'] = min(ln['x0'], b[0]); ln['x1'] = max(ln['x1'], b[1])
                ln['g'].append(b); placed = True; break
        if not placed:
            out.append({'y0': b[2], 'y1': b[3], 'x0': b[0], 'x1': b[1], 'g': [b]})
    res = []
    for ln in out:
        hs = sorted(g[3]-g[2]+1 for g in ln['g'])
        res.append({'y0': ln['y0']+y0, 'y1': ln['y1']+y0,
                    'h': ln['y1']-ln['y0']+1, 'x0': ln['x0']+x0, 'x1': ln['x1']+x0,
                    'w': ln['x1']-ln['x0']+1, 'n': len(hs),
                    'medH': int(np.median(hs)), 'maxH': hs[-1]})
    res = [r for r in res if r['h'] >= minh]
    res.sort(key=lambda r: (r['y0'], r['x0']))
    return res


def main():
    cmd = sys.argv[1]
    if cmd == 'lines':
        y0, y1, x0, x1 = map(int, sys.argv[2:6])
        args = sys.argv[6:]
        light = '--light' in args
        k = int(args[args.index('--k')+1]) if '--k' in args else 30
        mh = int(args[args.index('--minh')+1]) if '--minh' in args else 2
        for r in lines(mask_of(y0, y1, x0, x1, light, k), y0, x0, mh):
            print('y %4d-%4d h=%3d  x %4d-%4d w=%4d  n=%3d medH=%2d maxH=%2d'
                  % (r['y0'], r['y1'], r['h'], r['x0'], r['x1'], r['w'], r['n'], r['medH'], r['maxH']))
    elif cmd in ('cols', 'rows'):
        a0, a1 = map(int, sys.argv[2:4])
        args = sys.argv[4:]
        th = float(args[args.index('--thresh')+1]) if '--thresh' in args else 0.06
        mw = int(args[args.index('--minw')+1]) if '--minw' in args else 2
        light = '--light' in args
        if cmd == 'cols':
            m = mask_of(a0, a1, 0, A.shape[1], light)
            frac = m.mean(axis=0)
        else:
            m = mask_of(0, A.shape[0], a0, a1, light)
            frac = m.mean(axis=1)
        on = frac > th; runs = []; s = None
        for i, v in enumerate(on):
            if v and s is None: s = i
            elif not v and s is not None:
                if i - s >= mw: runs.append([s, i-1, i-s])
                s = None
        if s is not None and len(on)-s >= mw: runs.append([s, len(on)-1, len(on)-s])
        print(json.dumps(runs))
    elif cmd == 'glyphs':
        y0, y1, x0, x1 = map(int, sys.argv[2:6])
        args = sys.argv[6:]
        light = '--light' in args
        k = int(args[args.index('--k')+1]) if '--k' in args else 30
        m = mask_of(y0, y1, x0, x1, light, k)
        out = []
        for b in sorted(comps(m), key=lambda b: (b[2], b[0])):
            if (b[1]-b[0]+1) < 1: continue
            out.append([int(b[0]+x0), int(b[2]+y0), int(b[1]-b[0]+1), int(b[3]-b[2]+1)])
        print(json.dumps(out))
    elif cmd == 'box':
        y0, y1, x0, x1 = map(int, sys.argv[2:6])
        args = sys.argv[6:]
        light = '--light' in args
        k = int(args[args.index('--k')+1]) if '--k' in args else 30
        m = mask_of(y0, y1, x0, x1, light, k)
        ys, xs = np.where(m)
        if len(ys) == 0: print('{"empty":true}'); return
        print(json.dumps({'x0': int(x0+xs.min()), 'x1': int(x0+xs.max()),
                          'y0': int(y0+ys.min()), 'y1': int(y0+ys.max()),
                          'w': int(xs.max()-xs.min()+1), 'h': int(ys.max()-ys.min()+1),
                          'ink': int(m.sum())}))
    elif cmd == 'inkcolor':
        y0, y1, x0, x1 = map(int, sys.argv[2:6])
        args = sys.argv[6:]
        light = '--light' in args
        k = int(args[args.index('--k')+1]) if '--k' in args else 30
        m = mask_of(y0, y1, x0, x1, light, k)
        px = A[y0:y1, x0:x1][m]
        if len(px) == 0: print('{"empty":true}'); return
        lum = px @ np.array([0.299, 0.587, 0.114])
        order = np.argsort(lum)
        def at(pct):
            i = order[min(len(order)-1, int(len(order)*pct/100))]
            return '#%02X%02X%02X' % tuple(int(v) for v in px[i])
        med = np.median(px[order[int(len(order)*0.05):int(len(order)*0.25)]] if len(order) > 20 else px, axis=0)
        print(json.dumps({'p2': at(2), 'p5': at(5), 'p10': at(10), 'core_median': '#%02X%02X%02X' % tuple(int(v) for v in med), 'n': int(len(px))}))
    elif cmd == 'color':
        y, x = int(sys.argv[2]), int(sys.argv[3])
        r = int(sys.argv[sys.argv.index('--r')+1]) if '--r' in sys.argv else 2
        patch = A[y-r:y+r+1, x-r:x+r+1].reshape(-1, 3)
        med = np.median(patch, axis=0)
        print('#%02X%02X%02X' % tuple(int(v) for v in med), 'mode=%s' % ('median %dx%d' % (2*r+1, 2*r+1)))
    elif cmd == 'edges':
        y0, y1, x0, x1 = map(int, sys.argv[2:6])
        axis = 'x'
        if '--axis' in sys.argv: axis = sys.argv[sys.argv.index('--axis')+1]
        win = A[y0:y1, x0:x1]
        if axis == 'x':
            prof = win.mean(axis=0); off = x0
        else:
            prof = win.mean(axis=1); off = y0
        d = np.abs(np.diff(prof, axis=0)).sum(axis=1)
        print(json.dumps([[int(i+off+1), round(float(d[i]), 1)] for i in np.argsort(d)[-14:][::-1]]))


if __name__ == '__main__':
    main()
