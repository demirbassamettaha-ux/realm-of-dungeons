"""Yayın klasörünü kurar: python3 araclar/site_yap.py
site/ -> docs/. Adreslere içerikten üretilen sürüm damgası eklenir (?v=...), böylece tarayıcı eski dosyayla yenisini karıştırmaz.
docs/ elle değiştirilmez, her seferinde baştan kurulur."""
import os, re, shutil, hashlib
K = os.path.abspath(os.path.join(os.path.dirname(__file__), '..')); S, D = K + '/site', K + '/docs'
L = sorted(os.path.relpath(os.path.join(a, f), S) for a, _, b in os.walk(S) for f in b)
h = hashlib.sha256()
for f in L: h.update(f.encode()); h.update(open(f'{S}/{f}', 'rb').read())
V = h.hexdigest()[:10]
if os.path.isdir(D): shutil.rmtree(D)
for f in L:
    os.makedirs(os.path.dirname(f'{D}/{f}'), exist_ok=True); shutil.copyfile(f'{S}/{f}', f'{D}/{f}')
    if f.endswith('.js'):
        s = open(f'{D}/{f}', encoding='utf-8').read(); s = re.sub(r"""(from\s*['"])(\.[^'"?]+\.js)(['"])""", rf'\1\2?v={V}\3', s); open(f'{D}/{f}', 'w', encoding='utf-8').write(s)
p = D + '/index.html'; s = open(p, encoding='utf-8').read(); s = re.sub(r'((?:href|src)=")((?:stil\.css|js/|g/)[^"?]*)"', rf'\1\2?v={V}"', s); open(p, 'w', encoding='utf-8').write(s)
open(D + '/surum.txt', 'w').write(V); open(D + '/.nojekyll', 'w').close()
print('sürüm', V, '·', len(L), 'dosya ·', sum(os.path.getsize(f'{S}/{f}') for f in L) // 1024, 'KB')
