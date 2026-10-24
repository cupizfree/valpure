"""Download a Commons file at a given width and record provenance.

Usage: python scripts/commons-get.py "File:Name.jpg" 1800 out.jpg
Writes the file plus a JSON sidecar with license/author/source (from the API).
"""
import json, subprocess, sys, urllib.parse, os

def api(title, width):
    q = urllib.parse.urlencode({'action': 'query', 'format': 'json', 'titles': title,
                                'prop': 'imageinfo', 'iiprop': 'url|size|extmetadata',
                                'iiurlwidth': width})
    out = subprocess.run(['curl', '-s', '-m', '45',
                          'https://commons.wikimedia.org/w/api.php?' + q],
                         capture_output=True, text=True).stdout
    d = json.loads(out)
    page = list(d['query']['pages'].values())[0]
    return page['imageinfo'][0]

def clean(s):
    import re
    return re.sub('<[^>]+>', '', str(s)).strip()

if __name__ == '__main__':
    title, width, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    ii = api(title, width)
    md = ii.get('extmetadata', {})
    url = ii.get('thumburl') or ii['url']
    os.makedirs(os.path.dirname(out), exist_ok=True)
    subprocess.run(['curl', '-sL', '-m', '120', '-A', 'ValpureDesign/1.0', '-o', out, url], check=True)
    meta = {'file': out, 'title': title, 'width': ii['width'], 'height': ii['height'],
            'license': clean(md.get('LicenseShortName', {}).get('value', '')),
            'licenseUrl': md.get('LicenseUrl', {}).get('value', ''),
            'artist': clean(md.get('Artist', {}).get('value', '')),
            'page': ii['descriptionurl'], 'downloadUrl': url,
            'bytes': os.path.getsize(out)}
    open(out + '.json', 'w', encoding='utf-8').write(json.dumps(meta, indent=1, ensure_ascii=False))
    print(json.dumps(meta, ensure_ascii=False))
