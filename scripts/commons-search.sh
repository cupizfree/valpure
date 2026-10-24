#!/usr/bin/env bash
# Search Wikimedia Commons (curl; python urllib is blocked in this env).
# Usage: bash scripts/commons-search.sh "query" [limit]
q=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1")
lim=${2:-10}
curl -s -m 40 "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrsearch=${q}%20filemime%3Aimage%2Fjpeg&gsrnamespace=6&gsrlimit=${lim}&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiurlwidth=1600" \
 | python -c "
import json,sys,re
d=json.load(sys.stdin)
for p in (d.get('query',{}).get('pages',{}) or {}).values():
    ii=p['imageinfo'][0]; md=ii.get('extmetadata',{})
    g=lambda k: re.sub('<[^>]+>','',str(md.get(k,{}).get('value',''))).strip()
    print(json.dumps({'t':p['title'],'w':ii['width'],'h':ii['height'],'lic':g('LicenseShortName'),'by':g('Artist')[:60],'url':ii.get('thumburl'),'page':ii['descriptionurl']},ensure_ascii=False))
"
