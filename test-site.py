"""Validate deployed static site. Run after node scripts/deploy.mjs."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET

root=Path(__file__).resolve().parent.parent/'dist'
class P(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=[]; self.refs=[]; self.links=[]; self.canon=[]; self.h1=0; self.noindex=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='h1': self.h1+=1
        if tag=='meta' and a.get('name')=='robots' and 'noindex' in a.get('content',''): self.noindex=True
        if 'id' in a: self.ids.append(a['id'])
        for attr in ('for','aria-describedby','aria-labelledby','aria-controls'):
            if attr in a: self.refs.extend(a[attr].split())
        for attr in ('href','src'):
            if attr in a: self.links.append(a[attr])
        if tag=='link' and a.get('rel')=='canonical': self.canon.append(a['href'])
pages={}
has_sitemap=(root/'sitemap.xml').exists()
for f in root.rglob('*.html'):
    p=P(); p.feed(f.read_text()); pages[f]=p
    assert p.h1==1,f
    assert len(p.ids)==len(set(p.ids)),f'Duplicate IDs: {f}'
    assert set(p.refs)<=set(p.ids),(f,set(p.refs)-set(p.ids))
    assert len(p.canon)==(1 if has_sitemap and f.name!='404.html' and not p.noindex else 0),f
for f,p in pages.items():
    for link in p.links:
        u=urlsplit(link)
        if u.scheme or u.netloc: continue
        rel=unquote(u.path)
        target=(root/rel.lstrip('/') if rel.startswith('/') else f.parent/rel).resolve() if rel else f
        if target.is_dir(): target=target/'index.html'
        assert target.exists(),(f,link,target)
        if u.fragment and target in pages: assert unquote(u.fragment) in pages[target].ids,(f,link)
assert len(pages)==131, len(pages)
assert sum(p.noindex for p in pages.values())==61
if has_sitemap:
    ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    urls={el.text for el in ET.parse(root/'sitemap.xml').findall('s:url/s:loc',ns)}
    canons={c for p in pages.values() for c in p.canon}
    assert len(urls)==69 and urls==canons
for f in (root/'assets').glob('*.svg'): ET.parse(f)
print('131 HTML pages; unique IDs, labels, ARIA references, local links, SVGs and headings checked.')
if has_sitemap: print('69 sitemap URLs match canonical links.')
