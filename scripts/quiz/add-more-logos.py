"""Append reviewed logos to the Logo Quiz without rebuilding it (2026-12-25).

Usage: python3 scripts/quiz/add-more-logos.py <picks.json> <png-dir> <repo-root>
- picks.json: [{id, name, en, license, credit, page}]; png-dir: the reviewed <id>.png files.
A pick with no png, or already in the quiz (same id or name), is skipped. Rewrites the credits pages.
"""
import html, json, os, re, sys
from PIL import Image
picks, pngs, repo = sys.argv[1:4]
lp = os.path.join(repo, 'src', 'lib', 'logos.json')
qdir = os.path.join(repo, 'public', 'quiz')
logos = json.load(open(lp)); ids = {x['id'] for x in logos}; names = {x['name'].lower() for x in logos}; n = 0
for r in json.load(open(picks)):
    src = os.path.join(pngs, r['id'] + '.png')
    if not os.path.exists(src) or r['id'] in ids or r['name'].lower() in names:
        print('skipped', r['name']); continue
    im = Image.open(src).convert('RGBA'); im.thumbnail((480, 480), Image.LANCZOS)
    im.save(os.path.join(repo, 'public', 'logos', r['id'] + '.png'), 'PNG', optimize=True)
    credit = re.sub(r'\S+@\S+', '', html.unescape(r.get('credit') or '')).strip() or None
    e = {'id': r['id'], 'name': r['name'], 'file': r['id'] + '.png', 'source': 'commons', 'credit': credit, 'license': r['license'], 'url': r['page']}
    if r.get('en') and r['en'] != r['name']: e['alt'] = r['en']
    logos.append(e); ids.add(e['id']); names.add(e['name'].lower()); n += 1
json.dump(logos, open(lp, 'w'), ensure_ascii=False, indent=0)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build-pool.py')).read()
people = json.load(open(os.path.join(repo, 'src', 'lib', 'people.json')))
exec(src[src.index("json.dump(people, open(os.path.join(repo, 'src'"):src.index('print(json.dumps({k:')])
print('added', n, '| total', len(logos))
