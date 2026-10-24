#!/usr/bin/env bash
# List files in a Commons category with license info.
# Usage: bash scripts/commons-cat.sh "Category:Beauty salons" [limit]
c=$(python -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$1")
lim=${2:-20}
curl -s -m 40 "https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=categorymembers&gcmtitle=${c}&gcmtype=file&gcmlimit=${lim}&prop=imageinfo&iiprop=url%7Csize%7Cextmetadata&iiurlwidth=1800" \
 | python -c "
import json,sys,re
d=json.load(sys.stdin)
pages=(d.get('query',{}) or {}).get('pages',{}) or {}
for p in pages.values():
    ii=p['imageinfo'][0]; md=ii.get('extmetadata',{})
    g=lambda k: re.sub('<[^>]+>','',str(md.get(k,{}).get('value',''))).strip()
    print(json.dumps({'t':p['title'],'w':ii['width'],'h':ii['height'],'lic':g('LicenseShortName'),'by':g('Artist')[:50],'url':ii.get('thumburl'),'page':ii['descriptionurl']},ensure_ascii=False))
"
