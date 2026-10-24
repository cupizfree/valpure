"""Crop + compress the parity asset set into public/img/parity/.

Every slot is defined by the mockup rectangle it fills (measured, see
docs/mockups/parity-map.md) so the delivered file has exactly the slot's aspect
ratio; the Coder then only has to place it with object-fit: cover and no crop
surprises. Focal point = where the subject sits in the SOURCE, as a fraction of
width/height, so a re-crop is reproducible.

Run: python scripts/build-parity-assets.py
Inputs: .tmp/src/<name>.jpg  (fetch with scripts/parity-assets.sh)
Output: public/img/parity/<name>.jpg + docs/parity-assets.json
"""
import json
import os
from PIL import Image

SRC = '.tmp/src'
OUT = 'public/img/parity'
# name: (slot_w, slot_h at 881, out_w, focal_x, focal_y)
SLOTS = {
    # hero is full-bleed 881x386 and the face must land at x=640 (72% of the
    # slot), so it gets an explicit crop window instead of a centre crop.
    # hero is full-bleed 881x386; the model's face must sit at x=0.72 of the
    # slot (measured 640/881) so the headline column keeps its clear space.
    'hero-portrait':        (881, 386, 1600, {'face': (0.56, 0.38), 'at': (0.70, 0.42), 'crop_w': 1350}),
    'about-clinic-lobby':   (390, 203, 1600, 0.50, 0.50),
    'skincare-still-life':  (881, 236, 1600, 0.55, 0.45),
    'treatment-facial':     (157, 107, 1200, 0.50, 0.42),
    'treatment-slimming':   (157, 107, 1200, 0.50, 0.45),
    'treatment-laser':      (157, 107, 1200, 0.55, 0.45),
    'treatment-eyelash':    (157, 107, 1200, 0.50, 0.42),
    'treatment-pmu':        (157, 107, 1200, 0.50, 0.50),
    'clinic-purwokerto':    (190, 65, 1600, 0.50, 0.55),
    'clinic-banyumas':      (190, 65, 1600, 0.50, 0.55),
    'clinic-karawang':      (190, 65, 1600, 0.50, 0.55),
    'clinic-solo':          (190, 65, 1600, 0.50, 0.55),
    # before/after: one source photo, two crops. 'before' is a tighter crop of
    # the same frame; nothing is retouched and no result is implied.
    'ba-salsa-before':      (88, 69, 1000, 0.50, 0.40),
    'ba-salsa-after':       (88, 69, 1000, 0.50, 0.46),
    'ba-rina-before':       (88, 69, 1000, 0.50, 0.40),
    'ba-rina-after':        (88, 69, 1000, 0.50, 0.46),
    'ba-dewi-before':       (88, 69, 1000, 0.50, 0.40),
    'ba-dewi-after':        (88, 69, 1000, 0.50, 0.46),
}

def crop_to_ratio(im, ratio, fx, fy):
    w, h = im.size
    if w / h > ratio:                     # too wide -> trim sides
        nw, nh = int(round(h * ratio)), h
    else:                                 # too tall -> trim top/bottom
        nw, nh = w, int(round(w / ratio))
    cx, cy = fx * w, fy * h
    x0 = min(max(0, int(cx - nw / 2)), w - nw)
    y0 = min(max(0, int(cy - nh / 2)), h - nh)
    return im.crop((x0, y0, x0 + nw, y0 + nh))

PEXELS_ID = {
    'hero-portrait': '7752623', 'skincare-still-life': '8102290',
    'treatment-facial': '3985354', 'treatment-slimming': '6628701',
    'treatment-laser': '16032305', 'treatment-eyelash': '5128234',
    'treatment-pmu': '3762434', 'ba-salsa-before': '3762405',
    'ba-salsa-after': '3762405', 'ba-rina-before': '6475978',
    'ba-rina-after': '6475978', 'ba-dewi-before': '9253774',
    'ba-dewi-after': '9253774',
}
PEXELS_ARTIST = {
    'hero-portrait': 'Arina Krasnikova', 'skincare-still-life': 'Polina Kovaleva',
    'treatment-facial': 'Gustavo Fring', 'treatment-slimming': 'KoolShooters',
    'treatment-laser': 'Kerim Eveyik', 'treatment-eyelash': 'N. Voitkevich',
    'treatment-pmu': 'Shiny Diamond', 'ba-salsa-before': 'Shiny Diamond',
    'ba-salsa-after': 'Shiny Diamond', 'ba-rina-before': 'Anna Nekrashevich',
    'ba-rina-after': 'Anna Nekrashevich', 'ba-dewi-before': 'Ron Lach',
    'ba-dewi-after': 'Ron Lach',
}

os.makedirs(OUT, exist_ok=True)
manifest = []
for name, slot in SLOTS.items():
    sw, sh, outw = int(slot[0]), int(slot[1]), int(slot[2])
    fx = slot[3]
    fy = slot[4] if len(slot) > 4 else 0.5
    src = f'{SRC}/{name}.jpg'
    if not os.path.exists(src):
        src = f"{SRC}/{name.rsplit('-', 1)[0]}.jpg"   # ba-x-before -> ba-x
    im = Image.open(src).convert('RGB')
    ratio = sw / sh
    if isinstance(fx, dict):
        # explicit face-anchored crop: put the source face point at `at`
        sfx, sfy = fx['face']
        dfx, dfy = fx['at']
        nw = min(fx['crop_w'], im.width, int(round(im.height * ratio)))
        nh = int(round(nw / ratio))
        x0 = int(round(sfx * im.width - dfx * nw))
        y0 = int(round(sfy * im.height - dfy * nh))
        x0 = min(max(0, x0), im.width - nw)
        y0 = min(max(0, y0), im.height - nh)
        c = im.crop((x0, y0, x0 + nw, y0 + nh))
    else:
        c = crop_to_ratio(im, ratio, fx, fy)
    outh = int(round(outw / ratio))
    c = c.resize((outw, outh), Image.LANCZOS)
    dst = f'{OUT}/{name}.jpg'
    c.save(dst, 'JPEG', quality=82, optimize=True, progressive=True)
    meta = json.load(open(src + '.json')) if os.path.exists(src + '.json') else {}
    manifest.append({
        'name': name, 'file': f'/img/parity/{name}.jpg',
        'slot': f'{sw}x{sh} @881 (ratio {ratio:.3f})',
        'size': f'{outw}x{outh}', 'bytes': os.path.getsize(dst),
        'source': meta.get('page') or 'https://www.pexels.com/photo/%s/' % PEXELS_ID.get(name, ''),
        'license': meta.get('license') or 'Pexels License',
        'artist': meta.get('artist') or PEXELS_ARTIST.get(name, ''),
    })
    kb = os.path.getsize(dst) // 1024
    print('%-22s %dx%d %4d KB' % (name, outw, outh, kb))

json.dump(manifest, open('docs/parity-assets.json', 'w'), indent=1, ensure_ascii=False)
print('total KB', sum(m['bytes'] for m in manifest) // 1024)
