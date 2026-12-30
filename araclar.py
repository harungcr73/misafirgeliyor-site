# en/index.html dosyasını index.html içindeki data-en karşılıklarından üretir: python araclar.py
import re, pathlib
K = pathlib.Path(__file__).parent; T = "https://misafirgeliyor.vercel.app/"
s = (K / "index.html").read_text(encoding="utf8")
def meta(m):
    e = m.group(0); d = re.search(r' data-en="([^"]*)"', e).group(1)
    return re.sub(r' data-en="[^"]*"', "", re.sub(r'content="[^"]*"', lambda _: 'content="%s"' % d, e, count=1))
s = re.sub(r'<meta [^>]*data-en="[^>]*>', meta, s)
s = re.sub(r'<(\w+)([^>]*?) data-en="([^"]*)"([^>]*)>([^<]*)</\1>', lambda m: '<%s%s data-tr="%s" data-en="%s"%s>%s</%s>' % (m[1], m[2], m[5].replace('"', "&quot;"), m[3], m[4], m[3], m[1]), s)
s = s.replace('<html lang="tr">', '<html lang="en">').replace('rel="canonical" href="%s"' % T, 'rel="canonical" href="%sen/"' % T).replace('og:url" content="%s"' % T, 'og:url" content="%sen/"' % T)
s = s.replace('"url":"%s"' % T, '"url":"%sen/"' % T).replace("logo_tr.webp", "logo_en.webp").replace('alt="Misafir Geliyor!"', 'alt="Guests Are Coming!"')
s = s.replace('"name":"Misafir Geliyor!","alternateName":["Guests Are Coming!","Guests Are Coming: Hide It!"]', '"name":"Guests Are Coming: Hide It!","alternateName":["Guests Are Coming!","Misafir Geliyor!"]')
s = s.replace("Misafir gelmeden dağınıklığı dolaba, halının ve koltuğun altına sakladığın komik fizik oyunu: 30 bölüm, 5 misafir, 7 dolap türü.", "A funny physics game where you hide the mess in the cupboard, under the rug and under the sofa before the guests arrive: 30 levels, 5 guests, 7 kinds of cupboard.")
(K / "en").mkdir(exist_ok=True); (K / "en/index.html").write_text(s, encoding="utf8", newline="\n")
