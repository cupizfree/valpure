#!/usr/bin/env bash
# Search Openverse (commercially usable: cc0, by, by-sa, pdm). Optional: source filter.
# Usage: bash scripts/openverse-search.sh "query" [n] [aspect] [source]
q=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1")
n=${2:-8}; asp=${3:-}; src=${4:-}
extra=""
[ -n "$asp" ] && extra="${extra}&aspect_ratio=${asp}"
[ -n "$src" ] && extra="${extra}&source=${src}"
curl -s -m 45 "https://api.openverse.org/v1/images/?q=${q}&license=cc0,by,by-sa,pdm&page_size=${n}${extra}" \
 | python -c "
import json,sys
try:
    d=json.load(sys.stdin)
except Exception:
    print('# ERROR'); sys.exit()
print('# result_count', d.get('result_count'))
for r in d.get('results',[]):
    print(json.dumps({'t':(r.get('title') or '')[:60],'lic':r.get('license'),'by':(r.get('creator') or '')[:40],
      'w':r.get('width'),'h':r.get('height'),'url':r.get('url'),'page':r.get('foreign_landing_url'),'src':r.get('source')},ensure_ascii=False))
"
