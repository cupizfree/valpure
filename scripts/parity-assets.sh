#!/usr/bin/env bash
# Download the licensed source photos for the parity asset set.
# Re-runnable: skips files that already exist in .tmp/src/.
# Pexels licence: free for commercial use, attribution not required (but recorded).
set -u
mkdir -p .tmp/src
px() { # px <id> <width> <name>
  local f=".tmp/src/$3.jpg"
  [ -f "$f" ] || curl -sL -m 60 -A "Mozilla/5.0" -o "$f" \
    "https://images.pexels.com/photos/$1/pexels-photo-$1.jpeg?auto=compress&cs=tinysrgb&w=$2"
  python -c "from PIL import Image;im=Image.open('$f');print('$3',im.size)" 2>/dev/null || echo "$3 FAIL"
}
cm() { # cm <File title> <width> <name>
  [ -f ".tmp/src/$3.jpg" ] || python scripts/commons-get.py "$1" "$2" ".tmp/src/$3.jpg" >/dev/null
  python -c "from PIL import Image;im=Image.open('.tmp/src/$3.jpg');print('$3',im.size)" 2>/dev/null || echo "$3 FAIL"
}

px 7752623 2000 hero-portrait
cm "File:Reception lounge of the spa at Amantaka luxury Resort & Hotel in Luang Prabang Laos.jpg" 1800 about-clinic-lobby
px 8102290 1800 skincare-still-life
px 3985354 1200 treatment-facial
px 6628701 1200 treatment-slimming
px 16032305 1200 treatment-laser
px 5128234 1200 treatment-eyelash
px 3762434 1200 treatment-pmu
cm "File:Interior of Snow Clinic Ansan branch in March 2026.jpg" 1600 clinic-purwokerto
cm "File:Interior of Snow Clinic Ansan branch in March 2026.jpg 01.jpg" 1600 clinic-banyumas
cm "File:Interior of Snow Clinic Ansan branch in March 2026.jpg 03.jpg" 1600 clinic-karawang
cm "File:Interior of Snow Clinic Ansan branch in March 2026.jpg 04.jpg" 1600 clinic-solo
# Before/after: ONE source photo per testimonial, two crops (see parity-map.md
# section 7 — repo rule forbids showing two different faces as one patient).
px 3762405 1400 ba-salsa
px 6475978 1400 ba-rina
px 9253774 1400 ba-dewi
