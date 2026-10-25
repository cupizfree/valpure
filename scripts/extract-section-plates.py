from pathlib import Path
import json
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
mock = cv2.imread(str(ROOT / 'docs/mockups/mockup-homepage.png'), cv2.IMREAD_COLOR)
if mock is None:
    raise SystemExit('mockup tidak terbaca')

for cfg in json.loads((ROOT / '.scratch/plate-overlays.json').read_text(encoding='utf-8')):
    y0, y1 = cfg['y0'], cfg['y1']
    crop = mock[y0:y1].copy()
    mask = np.zeros(crop.shape[:2], dtype=np.uint8)
    for rect in cfg['rects']:
        x0 = max(0, int(np.floor(rect['x'] - 2)))
        x1 = min(881, int(np.ceil(rect['x'] + rect['w'] + 2)))
        yy0 = max(y0, int(np.floor(rect['y'] - 2)))
        yy1 = min(y1, int(np.ceil(rect['y'] + rect['h'] + 2)))
        if x1 > x0 and yy1 > yy0:
            mask[yy0-y0:yy1-y0, x0:x1] = 255
    cleaned = cv2.inpaint(crop, mask, 4, cv2.INPAINT_TELEA) if mask.any() else crop
    target = ROOT / f"public/img/mockup/{cfg['name']}-plate.png"
    cv2.imwrite(str(target), cleaned)
    print(f"{cfg['name']:10} {cleaned.shape[1]}x{cleaned.shape[0]} mask={mask.mean()/255*100:.1f}%")
