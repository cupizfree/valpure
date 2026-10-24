"""Measure docs/mockups/mockup-homepage.png (881x1786) — section bands, ink boxes, colours.

Usage:
  python scripts/measure-mockup.py rows        # background/ink profile per row
  python scripts/measure-mockup.py box y0 y1 x0 x1   # ink bbox inside a window
  python scripts/measure-mockup.py lines y0 y1 x0 x1 # per text line bbox
  python scripts/measure-mockup.py color y x
"""
import sys, json
from PIL import Image
import numpy as np

IM = Image.open('docs/mockups/mockup-homepage.png').convert('RGB')
A = np.asarray(IM).astype(np.int32)

def hexof(px): return '#%02X%02X%02X' % tuple(int(v) for v in px)

def rows():
    prev = None
    for y in range(A.shape[0]):
        row = A[y]
        # modal colour of the row = background guess
        flat = (row[:,0]//4*4)*65536 + (row[:,1]//4*4)*256 + (row[:,2]//4*4)
        vals, counts = np.unique(flat, return_counts=True)
        modal = vals[counts.argmax()]
        r, g, b = modal//65536, (modal//256) % 256, modal % 256
        m = '#%02X%02X%02X' % (r, g, b)
        if m != prev:
            print(y, m, 'coverage=%.2f' % (counts.max()/row.shape[0]))
            prev = m

def ink_mask(win, bg=None):
    if bg is None:
        flat = (win[:,:,0]//8*8)*65536 + (win[:,:,1]//8*8)*256 + (win[:,:,2]//8*8)
        vals, counts = np.unique(flat, return_counts=True)
        modal = vals[counts.argmax()]
        bg = np.array([modal//65536, (modal//256) % 256, modal % 256])
    d = np.abs(win - bg).sum(axis=2)
    return d > 40, bg

def box(y0, y1, x0, x1):
    win = A[int(y0):int(y1), int(x0):int(x1)]
    mask, bg = ink_mask(win)
    ys, xs = np.where(mask)
    if len(ys) == 0:
        print(json.dumps({'empty': True})); return
    print(json.dumps({
        'bg': hexof(bg),
        'x0': int(x0)+int(xs.min()), 'x1': int(x0)+int(xs.max()),
        'y0': int(y0)+int(ys.min()), 'y1': int(y0)+int(ys.max()),
        'w': int(xs.max()-xs.min()+1), 'h': int(ys.max()-ys.min()+1),
        'ink_px': int(mask.sum()),
    }))

def lines(y0, y1, x0, x1):
    win = A[int(y0):int(y1), int(x0):int(x1)]
    mask, bg = ink_mask(win)
    rowink = mask.sum(axis=1)
    runs, start = [], None
    for i, v in enumerate(rowink):
        if v > 0 and start is None: start = i
        elif v == 0 and start is not None:
            runs.append((start, i-1)); start = None
    if start is not None: runs.append((start, len(rowink)-1))
    out = []
    for a, b in runs:
        sub = mask[a:b+1]
        xs = np.where(sub.any(axis=0))[0]
        out.append({'y0': int(y0)+a, 'y1': int(y0)+b, 'h': b-a+1,
                    'x0': int(x0)+int(xs.min()), 'x1': int(x0)+int(xs.max()),
                    'w': int(xs.max()-xs.min()+1), 'ink': int(sub.sum())})
    print(json.dumps({'bg': hexof(bg), 'lines': out}, indent=0))


CREAMS = np.array([[251,248,246],[245,241,238],[244,240,236],[255,255,255],[247,242,238],[251,249,246],[248,248,240],[240,240,232]])
def noncream(win):
    """Ink = luminance deviating from the window's own border median."""
    lum = win @ np.array([0.299, 0.587, 0.114])
    border = np.concatenate([lum[0], lum[-1], lum[:, 0], lum[:, -1]])
    base = np.median(border)
    return np.abs(lum - base) > 22

def cols(y0, y1, thresh=0.15, minrun=3):
    """Runs of columns that contain non-background ink inside y0..y1."""
    win = A[int(y0):int(y1)]
    m = noncream(win)
    frac = m.mean(axis=0)
    on = frac > thresh
    runs, s = [], None
    for i, v in enumerate(on):
        if v and s is None: s = i
        elif not v and s is not None:
            if i-s >= minrun: runs.append((s, i-1, i-s))
            s = None
    if s is not None: runs.append((s, len(on)-1, len(on)-s))
    print(json.dumps(runs))

def rows(x0, x1, thresh=0.15, minrun=3):
    win = A[:, int(x0):int(x1)]
    m = noncream(win)
    frac = m.mean(axis=1)
    on = frac > thresh
    runs, s = [], None
    for i, v in enumerate(on):
        if v and s is None: s = i
        elif not v and s is not None:
            if i-s >= minrun: runs.append((s, i-1, i-s))
            s = None
    if s is not None: runs.append((s, len(on)-1, len(on)-s))
    print(json.dumps(runs))


def _runs(mask, y0, x0, minh=1):
    rowink = mask.sum(axis=1)
    runs, start = [], None
    for i, v in enumerate(rowink):
        if v > 0 and start is None: start = i
        elif v == 0 and start is not None:
            runs.append((start, i-1)); start = None
    if start is not None: runs.append((start, len(rowink)-1))
    out = []
    for a, b in runs:
        if b-a+1 < minh: continue
        sub = mask[a:b+1]
        xs = np.where(sub.any(axis=0))[0]
        out.append({'y0': int(y0)+a, 'y1': int(y0)+b, 'h': b-a+1,
                    'x0': int(x0)+int(xs.min()), 'x1': int(x0)+int(xs.max()),
                    'w': int(xs.max()-xs.min()+1), 'ink': int(sub.sum())})
    return out

def linesdark(y0, y1, x0, x1, T=110, minh=2):
    """Text lines found by absolute luminance threshold (dark text on light bg)."""
    win = A[int(y0):int(y1), int(x0):int(x1)]
    lum = win @ np.array([0.299, 0.587, 0.114])
    print(json.dumps({'mode': 'dark<%d' % T, 'lines': _runs(lum < T, int(y0), int(x0), minh)}, indent=0))

def lineslight(y0, y1, x0, x1, T=150, minh=2):
    """Text lines on a dark background."""
    win = A[int(y0):int(y1), int(x0):int(x1)]
    lum = win @ np.array([0.299, 0.587, 0.114])
    print(json.dumps({'mode': 'light>%d' % T, 'lines': _runs(lum > T, int(y0), int(x0), minh)}, indent=0))

def bands(edge=3):
    """Section bands from the page margins (left/right edge columns only)."""
    h, w, _ = A.shape
    prev = None
    for y in range(h):
        strip = np.concatenate([A[y, :edge], A[y, w-edge:]])
        med = np.median(strip, axis=0)
        m = '#%02X%02X%02X' % tuple(int(v) for v in med)
        if m != prev:
            print(y, m, 'left=%s right=%s' % (hexof(A[y, 2]), hexof(A[y, w-3])))
            prev = m

if __name__ == '__main__':
    cmd = sys.argv[1] if len(sys.argv) > 1 else 'rows'
    if cmd == 'rows': rows()
    elif cmd == 'box': box(*sys.argv[2:6])
    elif cmd == 'lines': lines(*sys.argv[2:6])
    elif cmd == 'bands': bands(int(sys.argv[2]) if len(sys.argv)>2 else 3)
    elif cmd == 'cols': cols(*[int(x) for x in sys.argv[2:4]], thresh=float(sys.argv[4]) if len(sys.argv)>4 else 0.15)
    elif cmd == 'vrows': rows(*[int(x) for x in sys.argv[2:4]], thresh=float(sys.argv[4]) if len(sys.argv)>4 else 0.15)
    elif cmd == 'linesdark': linesdark(*[int(x) for x in sys.argv[2:6]], T=int(sys.argv[6]) if len(sys.argv)>6 else 110)
    elif cmd == 'lineslight': lineslight(*[int(x) for x in sys.argv[2:6]], T=int(sys.argv[6]) if len(sys.argv)>6 else 150)
    elif cmd == 'color':
        y, x = int(sys.argv[2]), int(sys.argv[3]); print(hexof(A[y, x]))

