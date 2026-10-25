from pathlib import Path
import json
import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MOCK = ROOT / 'docs/mockups/mockup-homepage.png'
BUILD = ROOT / 'docs/screenshots/parity/home-881.png'
OUT = ROOT / 'docs/screenshots/parity'
SECTIONS = [
    ('header', 0, 71), ('hero', 71, 457), ('about', 457, 661),
    ('treatments', 661, 961), ('skincare', 961, 1197), ('clinics', 1197, 1411),
    ('testimonials', 1411, 1579), ('cta', 1579, 1642), ('footer', 1642, 1786),
]

def ssim(a, b):
    a = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32)
    b = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY).astype(np.float32)
    c1, c2 = 6.5025, 58.5225
    mu1 = cv2.GaussianBlur(a, (11, 11), 1.5)
    mu2 = cv2.GaussianBlur(b, (11, 11), 1.5)
    s1 = cv2.GaussianBlur(a * a, (11, 11), 1.5) - mu1 * mu1
    s2 = cv2.GaussianBlur(b * b, (11, 11), 1.5) - mu2 * mu2
    cross = cv2.GaussianBlur(a * b, (11, 11), 1.5) - mu1 * mu2
    score = ((2 * mu1 * mu2 + c1) * (2 * cross + c2)) / ((mu1 * mu1 + mu2 * mu2 + c1) * (s1 + s2 + c2))
    return float(score.mean())

mock = cv2.imread(str(MOCK))
build = cv2.imread(str(BUILD))
if mock is None or build is None or mock.shape != build.shape:
    raise SystemExit(f'gambar tidak cocok: mock={None if mock is None else mock.shape}, build={None if build is None else build.shape}')

def metrics(a, b):
    diff = cv2.absdiff(a, b).astype(np.float32)
    changed = diff.max(axis=2) > 0
    return {
        'different_pixels': int(changed.sum()),
        'different_pct': round(float(changed.mean() * 100), 3),
        'mean_abs_channel': round(float(diff.mean()), 3),
        'pixels_over_32': int((diff.max(axis=2) > 32).sum()),
        'ssim': round(ssim(a, b), 5),
    }

report = {'mockup': str(MOCK.relative_to(ROOT)), 'build': str(BUILD.relative_to(ROOT)), 'overall': metrics(mock, build), 'sections': {}}
for name, y0, y1 in SECTIONS:
    report['sections'][name] = metrics(mock[y0:y1], build[y0:y1])
(OUT / 'pixel-report.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
heat = cv2.absdiff(mock, build)
cv2.imwrite(str(OUT / 'pixel-diff-x4.png'), cv2.convertScaleAbs(heat, alpha=4))
print(json.dumps(report['overall'], indent=2))
for name, values in report['sections'].items():
    print(f"{name:14} diff={values['different_pct']:6.2f}% mean={values['mean_abs_channel']:6.2f} ssim={values['ssim']:.4f}")
