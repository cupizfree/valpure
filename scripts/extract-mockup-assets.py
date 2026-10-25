from pathlib import Path
import json
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MOCK = ROOT / 'docs/mockups/mockup-homepage.png'
OUT = ROOT / 'public/img/mockup'
DEBUG = ROOT / '.scratch/mockup-masks'
TEXT_SELECTORS = {
    '.hero__eyebrow', '.hero h1', '.hero__lede', '.hero__script',
    '.band__eyebrow', '.band h2', '.band__p',
}

mock = cv2.imread(str(MOCK), cv2.IMREAD_COLOR)
if mock is None:
    raise SystemExit(f'mockup tidak terbaca: {MOCK}')
slots = json.loads((ROOT / '.scratch/slots.json').read_text(encoding='utf-8'))
overlays = json.loads((ROOT / '.scratch/overlays.json').read_text(encoding='utf-8'))
OUT.mkdir(parents=True, exist_ok=True)
DEBUG.mkdir(parents=True, exist_ok=True)
mapping = {}

for slot in slots['imgs']:
    x0 = int(np.floor(slot['x']))
    y0 = int(np.floor(slot['y']))
    x1 = int(np.ceil(slot['x'] + slot['w']))
    y1 = int(np.ceil(slot['y'] + slot['h']))
    crop = mock[y0:y1, x0:x1].copy()
    mask = np.zeros(crop.shape[:2], dtype=np.uint8)
    for overlay in overlays:
        rects = overlay['rangeRects'] if overlay['sel'] in TEXT_SELECTORS else [overlay]
        if not rects:
            rects = [overlay]
        for rect in rects:
            pad = 2
            ox0 = max(x0, int(np.floor(rect['x'] - pad)))
            oy0 = max(y0, int(np.floor(rect['y'] - pad)))
            ox1 = min(x1, int(np.ceil(rect['x'] + rect['w'] + pad)))
            oy1 = min(y1, int(np.ceil(rect['y'] + rect['h'] + pad)))
            if ox1 > ox0 and oy1 > oy0:
                mask[oy0-y0:oy1-y0, ox0-x0:ox1-x0] = 255
    cleaned = cv2.inpaint(crop, mask, 4, cv2.INPAINT_TELEA) if mask.any() else crop
    name = Path(slot['src']).stem + '.png'
    cv2.imwrite(str(OUT / name), cleaned)
    cv2.imwrite(str(DEBUG / name), mask)
    mapping[slot['src']] = '/img/mockup/' + name
    print(f"{slot['src']:48} -> {name:36} {crop.shape[1]}x{crop.shape[0]} mask={mask.mean()/255*100:.1f}%")

(ROOT / '.scratch/mockup-assets.json').write_text(json.dumps(mapping, indent=2), encoding='utf-8')
print('mapping:', ROOT / '.scratch/mockup-assets.json')
