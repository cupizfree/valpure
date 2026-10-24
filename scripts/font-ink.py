"""Measure ink boxes of the calibration sheet -> cap/x-height ratios per family.

Reads docs/mockups/measure/font-calibration.png + .json (produced by
scripts/font-metrics.mjs), finds the ink rows of every glyph cell and prints
ratio = ink_height / 100px font-size. Those ratios are what parity-map.md uses
to convert mockup ink heights into font sizes.
"""
import json
import numpy as np
from PIL import Image

D = 'docs/mockups/measure/'
A = np.asarray(Image.open(D + 'font-calibration.png').convert('L')).astype(np.int32)
boxes = json.load(open(D + 'font-calibration.json'))

def ink(x, y, w, h):
    win = A[y:y + h, x:x + w]
    m = win < 128
    ys, xs = np.where(m)
    if len(ys) == 0:
        return None
    return {'h': int(ys.max() - ys.min() + 1), 'w': int(xs.max() - xs.min() + 1),
            'top': int(y + ys.min()), 'bottom': int(y + ys.max())}

fams = ['fraunces', 'inter', 'caveat']
res = {}
for i, b in enumerate(boxes):
    fam = fams[i // 8]
    r = ink(b['x'], b['y'], b['w'], b['h'])
    res.setdefault(fam, {})[b['t']] = r
    print('%-9s %-3s ink h=%3d  ratio=%.3f' % (fam, b['t'], r['h'], r['h'] / 100))

summary = {}
for fam, d in res.items():
    summary[fam] = {
        'cap_ratio': round(d['H']['h'] / 100, 4),
        'x_ratio': round(d['x']['h'] / 100, 4),
        'digit_ratio': round(d['4']['h'] / 100, 4),
        'asc_ratio': round(d['d']['h'] / 100, 4),
        'desc_ratio': round(d['y']['h'] / 100, 4),
        'asc_desc_ratio': round(d['Ag']['h'] / 100, 4),
    }
json.dump(summary, open(D + 'font-ratios.json', 'w'), indent=1)
print(json.dumps(summary, indent=1))
