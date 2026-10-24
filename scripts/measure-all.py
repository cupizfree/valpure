"""One-shot measurement of every text/element region in the mockup.

Method: load the PNG once, build a median-filtered background estimate, mask
pixels that deviate from that background by > k, group mask pixels into lines by
vertical overlap, print one JSON object per named region. Same primitives as
scripts/measure-parity.py, batched so a full re-measure is one command:

    python scripts/measure-all.py            # all regions
    python scripts/measure-all.py hero_para  # one region

Regions are (y0, y1, x0, x1, mode, k) in mockup pixels (881x1786).
"""
import sys, json
import numpy as np
from PIL import Image, ImageFilter

IM = Image.open('docs/mockups/mockup-homepage.png').convert('RGB')
A = np.asarray(IM).astype(np.float32)
LUM = A @ np.array([0.299, 0.587, 0.114])
BGL = np.asarray(IM.filter(ImageFilter.MedianFilter(9)).convert('RGB')).astype(np.float32) @ np.array([0.299, 0.587, 0.114])

REGIONS = {
    # name: (y0, y1, x0, x1, mode, k)
    'header_logo':      (0, 60, 40, 160, 'dark', 22),
    'header_nav':       (16, 44, 160, 620, 'dark', 16),
    'header_icons':     (10, 46, 615, 790, 'dark', 14),
    'header_pill':      (5, 55, 770, 881, 'dark', 30),
    'hero_eyebrow':     (80, 100, 80, 300, 'dark', 18),
    'hero_h1_l1':       (100, 148, 80, 360, 'dark', 18),
    'hero_h1_l2':       (148, 198, 80, 360, 'dark', 18),
    'hero_h1_l3':       (198, 245, 80, 300, 'dark', 18),
    'hero_para':        (250, 300, 80, 375, 'dark', 14),
    'hero_buttons':     (305, 355, 60, 380, 'dark', 12),
    'hero_script':      (170, 320, 690, 860, 'dark', 20),
    'hero_strip_icons': (350, 400, 60, 450, 'dark', 10),
    'hero_strip_labels':(400, 435, 60, 450, 'dark', 14),
    'about_eyebrow':    (475, 492, 425, 600, 'dark', 14),
    'about_h2':         (495, 562, 425, 875, 'dark', 16),
    'about_para':       (563, 615, 425, 875, 'dark', 14),
    'about_link':       (620, 645, 425, 560, 'dark', 14),
    'about_stats':      (495, 620, 700, 881, 'dark', 14),
    'about_image':      (457, 660, 0, 420, 'dark', 40),
    'treat_eyebrow':    (675, 692, 30, 200, 'dark', 14),
    'treat_h2':         (692, 750, 30, 570, 'dark', 16),
    'treat_rpara':      (692, 745, 565, 860, 'dark', 14),
    'treat_link':       (750, 770, 565, 860, 'dark', 14),
    'card1_title':      (872, 900, 35, 150, 'dark', 16),
    'card1_desc':       (902, 925, 35, 180, 'dark', 14),
    'card1_arrow':      (870, 925, 140, 185, 'dark', 12),
    'band_eyebrow':     (988, 1002, 30, 220, 'light', 40),
    'band_h2':          (1005, 1072, 30, 470, 'light', 40),
    'band_para':        (1075, 1125, 30, 470, 'light', 30),
    'band_btn':         (1130, 1175, 30, 260, 'light', 30),
    'band_badges':      (985, 1170, 795, 875, 'light', 40),
    'band_rings':       (985, 1170, 730, 800, 'light', 45),
    'clinic_eyebrow':   (1210, 1225, 30, 200, 'dark', 14),
    'clinic_h2':        (1225, 1292, 30, 700, 'dark', 16),
    'clinic_btn':       (1225, 1255, 700, 860, 'light', 60),
    'clinic_card1':     (1295, 1395, 40, 235, 'dark', 14),
    'testi_eyebrow':    (1424, 1440, 30, 250, 'dark', 14),
    'testi_h2':         (1440, 1508, 30, 250, 'dark', 16),
    'testi_para':       (1508, 1535, 30, 250, 'dark', 14),
    'testi_link':       (1540, 1560, 30, 250, 'dark', 14),
    'testi_card1_text': (1455, 1560, 270, 460, 'dark', 14),
    'cta_h2':           (1583, 1612, 60, 600, 'dark', 16),
    'cta_sub':          (1612, 1632, 60, 600, 'dark', 14),
    'footer_heads':     (1650, 1670, 200, 660, 'dark', 14),
    'footer_links':     (1672, 1755, 200, 300, 'dark', 14),
    'footer_legal':     (1762, 1780, 30, 400, 'dark', 14),
}


def mask_of(y0, y1, x0, x1, mode, k):
    win, bg = LUM[y0:y1, x0:x1], BGL[y0:y1, x0:x1]
    return (win - bg) > k if mode == 'light' else (bg - win) > k


def comps(mask):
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
        if b is None:
            boxes[r] = [x0, x1, y, y]
        else:
            b[0] = min(b[0], x0); b[1] = max(b[1], x1); b[2] = min(b[2], y); b[3] = max(b[3], y)
    return list(boxes.values())


def lines(mask, y0, x0, ov=0.45):
    out = []
    for b in sorted(comps(mask), key=lambda b: b[2]):
        for ln in out:
            inter = min(ln['y1'], b[3]) - max(ln['y0'], b[2]) + 1
            if inter > 0 and inter >= ov * min(ln['y1'] - ln['y0'] + 1, b[3] - b[2] + 1):
                ln['y0'] = min(ln['y0'], b[2]); ln['y1'] = max(ln['y1'], b[3])
                ln['x0'] = min(ln['x0'], b[0]); ln['x1'] = max(ln['x1'], b[1])
                ln['g'].append(b); break
        else:
            out.append({'y0': b[2], 'y1': b[3], 'x0': b[0], 'x1': b[1], 'g': [b]})
    res = []
    for ln in out:
        hs = sorted(g[3] - g[2] + 1 for g in ln['g'])
        res.append({'y0': ln['y0'] + y0, 'y1': ln['y1'] + y0, 'h': ln['y1'] - ln['y0'] + 1,
                    'x0': ln['x0'] + x0, 'x1': ln['x1'] + x0, 'w': ln['x1'] - ln['x0'] + 1,
                    'n': len(hs), 'medH': int(np.median(hs)), 'maxH': hs[-1]})
    res.sort(key=lambda r: (r['y0'], r['x0']))
    return res


if __name__ == '__main__':
    names = sys.argv[1:] or list(REGIONS)
    for name in names:
        y0, y1, x0, x1, mode, k = REGIONS[name]
        print(name, json.dumps(lines(mask_of(y0, y1, x0, x1, mode, k), y0, x0)))
