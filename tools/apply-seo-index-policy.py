"""Apply the indexed-locale policy to already-built static pages and the sitemap.

Idempotent and content-preserving: only the robots meta, hreflang alternates and
sitemap entries change. Run after every page generator (see package.json build:seo).
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
ORIGIN = 'https://chats.polyease.app'
INDEXED = json.loads((ROOT / 'tools/reference/seo-index-locales.json').read_text())['indexed']
LOCALES = json.loads(re.search(r'LOCALE_NAMES=Object\.freeze\((\{.*?\})\)', (PUBLIC / 'i18n/locales.mjs').read_text()).group(1))
INDEX_META = re.compile(r'<meta name="robots" content="[^"]*">')
ALT = re.compile(r'<link rel="alternate" hreflang="([^"]+)" href="[^"]+">\n?')

def page(text, locale):
    want = 'index,follow,max-image-preview:large' if locale in INDEXED else 'noindex,follow'
    text = INDEX_META.sub(lambda m: m[0] if (locale in INDEXED and 'content="index' in m[0]) else f'<meta name="robots" content="{want}">', text, count=1)
    if locale in INDEXED:
        return ALT.sub(lambda m: m[0] if m[1] in INDEXED or m[1] == 'x-default' else '', text)
    # A noindex page must not take part in the hreflang cluster.
    return ALT.sub('', text)

def sitemap(text):
    loc = re.compile(re.escape(ORIGIN) + r'/([^/<]+)/')
    def url(m):
        block = m[0]
        hit = loc.search(re.search(r'<loc>([^<]+)</loc>', block)[1])
        if hit and hit[1] in LOCALES and hit[1] not in INDEXED:
            return ''
        return re.sub(r'<xhtml:link rel="alternate" hreflang="([^"]+)" href="[^"]+"\s*/>',
                      lambda a: a[0] if a[1] in INDEXED or a[1] == 'x-default' else '', block)
    return re.sub(r'<url>.*?</url>', url, text, flags=re.S)

def main(check=False):
    changed = []
    for locale in LOCALES:
        for p in (PUBLIC / locale).rglob('index.html'):
            old = p.read_text(); new = page(old, locale)
            if new != old:
                changed.append(p)
                if not check: p.write_text(new)
    p = PUBLIC / 'sitemap.xml'; old = p.read_text(); new = sitemap(old)
    if new != old:
        changed.append(p)
        if not check: p.write_text(new)
    if check and changed:
        sys.exit(f'SEO index policy not applied to {len(changed)} files, e.g. {changed[0].relative_to(ROOT)}')
    print(f'SEO index policy: {len(changed)} files {"stale" if check else "updated"}')

if __name__ == '__main__':
    main('--check' in sys.argv)
