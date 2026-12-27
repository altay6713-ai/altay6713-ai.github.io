#!/usr/bin/env python3
"""site.json'dan bütün sayfaları, site haritasını ve robots.txt'yi üretir.
Yeni oyun: dosyalarını oyunlar/<kod>/oyna/ içine, kapağını gorsel/ içine koy,
site.json'a bir kayıt ekle, sonra çalıştır: python3 yapim/kur.py"""
import json, pathlib, html
K = pathlib.Path(__file__).resolve().parent.parent
S = json.loads((K/"yapim/site.json").read_text("utf-8")); O = S["oyunlar"]; A = S["adres"]
e = lambda s: html.escape(s, quote=True)

def ld(d): return '<script type="application/ld+json">'+json.dumps(d, ensure_ascii=False).replace("<", "\\u003c")+'</script>'

def sayfa(yol, baslik, aciklama, govde, kok, resim=None, ek="", tur="website", dizin=True):
    adres = A+yol
    dog = f'<meta name="google-site-verification" content="{e(S["google_dogrulama"])}">\n' if S["google_dogrulama"] else ""
    ust = (f'<link rel="canonical" href="{adres}">\n<meta property="og:url" content="{adres}">\n' if dizin else '<meta name="robots" content="noindex">\n')
    r = A+"gorsel/"+(resim or O[0]["kod"])+"-paylasim.jpg"
    return f'''<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(baslik)}</title>
<meta name="description" content="{e(aciklama)}">
{dog}{ust}<meta property="og:type" content="{tur}">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="{e(S["ad"])}">
<meta property="og:title" content="{e(baslik)}">
<meta property="og:description" content="{e(aciklama)}">
<meta property="og:image" content="{r}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#c8281e">
<link rel="icon" href="{kok}ikon.svg" type="image/svg+xml">
<link rel="icon" href="{kok}ikon.png" sizes="96x96" type="image/png">
<link rel="apple-touch-icon" href="{kok}ikon.png">
<link rel="preload" href="{kok}ortak/yazi/bricolage-grotesque-latin-standard-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{kok}ortak/yazi/yazi.css">
<link rel="stylesheet" href="{kok}ortak/site.css">
{ek}</head>
<body>
<a class="atla" href="#icerik">İçeriğe geç</a>
<header class="ust"><div class="ic"><a class="ad" href="{kok or './'}">{e(S["ad"])}</a><nav aria-label="Ana menü"><a href="{kok or './'}#oyunlar">Oyunlar</a><a href="{kok}hakkinda/">Hakkında</a></nav></div></header>
<main id="icerik">
{govde}
</main>
<footer class="alt"><div class="ic"><p>{e(S["ad"])}</p><p>Oyunlar ücretsizdir, reklam ve üyelik yoktur.</p></div></footer>
</body>
</html>
'''

def yaz(yol, metin):
    p = K/yol; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(metin, "utf-8")

def resim(g, kok, boy, oncelik):
    return (f'<img src="{kok}gorsel/{g["kod"]}.webp" srcset="{kok}gorsel/{g["kod"]}-kucuk.webp 720w, {kok}gorsel/{g["kod"]}.webp 1280w" sizes="{boy}" '
            f'width="1280" height="720" alt="{e(g["kapak"])}"'+(' fetchpriority="high"' if oncelik else ' loading="lazy"')+'>')

# Ana sayfa
ilk, kalan = O[0], O[1:]
kart = "".join(f'''<li><article class="oyun">
<a class="resim" href="oyunlar/{g["kod"]}/" tabindex="-1" aria-hidden="true">{resim(g, "", "(max-width:760px) 100vw, 640px", False)}</a>
<div><h2><a href="oyunlar/{g["kod"]}/">{e(g["ad"])}</a></h2><p>{e(g["kisa"])}</p><a class="dugme" href="oyunlar/{g["kod"]}/#oyna" aria-label="{e(g["ad"])} oyununu oyna">Oyna</a></div>
</article></li>
''' for g in kalan)
yaz("index.html", sayfa("", f'{S["ad"]}: ücretsiz 3D tarayıcı oyunları', S["aciklama"], f'''<section class="vitrin">
{resim(ilk, "", "100vw", True)}
<div class="ic"><div class="tabela"><h2><a href="oyunlar/{ilk["kod"]}/">{e(ilk["ad"])}</a></h2><p>{e(ilk["kisa"])}</p><a class="dugme" href="oyunlar/{ilk["kod"]}/#oyna" aria-label="{e(ilk["ad"])} oyununu oyna">Oyna</a></div></div>
</section>
<div class="ic">
<h1>Kendi tasarladığımız 3D oyunlar. İndirmeden, tarayıcında oyna.</h1>
<ul class="liste" id="oyunlar">
{kart}</ul>
</div>''', "", ek=ld({"@context":"https://schema.org","@graph":[
  {"@type":"WebSite","name":S["ad"],"url":A,"inLanguage":"tr","description":S["aciklama"]},
  {"@type":"ItemList","itemListElement":[{"@type":"ListItem","position":i+1,"name":g["ad"],"url":f'{A}oyunlar/{g["kod"]}/'} for i,g in enumerate(O)]}]})+"\n"))

# Oyun sayfaları
for g in O:
    y = f'oyunlar/{g["kod"]}/'; kok = "../../"
    tus = "".join(f"<div><dt>{e(a)}</dt><dd>{e(b)}</dd></div>" for a, b in g["tuslar"])
    diger = "".join(f'<li><a href="../{d["kod"]}/">{resim(d, kok, "320px", False)}<span>{e(d["ad"])}</span></a></li>' for d in O if d is not g)
    yaz(y+"index.html", sayfa(y, f'{g["ad"]} oyna: ücretsiz 3D oyun | {S["ad"]}', g["arama"], f'''<div class="ic">
<div class="baslik"><h1>{e(g["ad"])}</h1><button type="button" class="ikinci" id="tam" hidden>Tam ekran</button></div>
<div class="sahne" id="oyna">{resim(g, kok, "(max-width:1160px) 100vw, 1120px", True)}<a class="dugme buyuk" id="baslat" href="oyna/">Oyna</a></div>
<div class="bilgi">
<section><h2>Oyun hakkında</h2>{"".join(f"<p>{e(m)}</p>" for m in g["metin"])}<p>Oyun 3D çalışır; ilk açılış birkaç saniye sürebilir. Yavaşlarsa diğer sekmeleri kapat.</p></section>
<section><h2>Nasıl oynanır?</h2><dl>{tus}</dl><h3>Telefonda</h3><p>{e(g["telefon"])}</p></section>
</div>
<section class="diger"><h2>Diğer oyunlar</h2><ul>{diger}</ul></section>
</div>
<script src="{kok}ortak/oyna.js" data-ad="{e(g["ad"])}"></script>''', kok, g["kod"], ld({"@context":"https://schema.org","@type":["VideoGame","WebApplication"],
      "name":g["ad"],"url":A+y,"image":f'{A}gorsel/{g["kod"]}-paylasim.jpg',"description":g["arama"],"inLanguage":"tr","genre":g["tur"],
      "datePublished":g["tarih"],"applicationCategory":"GameApplication","operatingSystem":"Web tarayıcısı","gamePlatform":"Web tarayıcısı",
      "playMode":"SinglePlayer","isAccessibleForFree":True,"offers":{"@type":"Offer","price":"0","priceCurrency":"TRY"}})+"\n"))

yaz("hakkinda/index.html", sayfa("hakkinda/", f'Hakkında | {S["ad"]}', "Bu sitedeki oyunları kim yapıyor, nasıl çalışıyorlar ve hangi bilgileri saklıyorlar.", '''<div class="ic yazi">
<h1>Hakkında</h1>
<p>Bu sitede kendi tasarladığımız oyunları paylaşıyoruz. Hepsi tarayıcıda çalışır; bir şey indirmen ya da üye olman gerekmez.</p>
<h2>Hangi cihazda çalışır?</h2>
<p>Güncel bir tarayıcısı olan bilgisayar, tablet ve telefonlarda çalışır. Oyunlar 3D olduğu için eski cihazlarda yavaşlayabilir.</p>
<h2>Bilgilerin</h2>
<p>Site senden bilgi istemez, reklam göstermez ve seni izleyen bir araç kullanmaz. Oyun ayarların ve ilerlemen yalnızca kendi tarayıcında saklanır; tarayıcı verilerini silersen onlar da silinir. Site GitHub Pages üzerinde yayınlanır ve GitHub, güvenlik için ziyaretçilerin IP adresini kaydedebilir.</p>
</div>''', "../"))
yaz("404.html", sayfa("404.html", f'Sayfa bulunamadı | {S["ad"]}', "Aradığın sayfa burada yok.", f'''<div class="ic yazi"><h1>Bu sayfa yok</h1><p>Adres değişmiş ya da yanlış yazılmış olabilir.</p><p><a class="dugme" href="/">Oyunlara git</a></p></div>''', "/", dizin=False))
yollar = [("", max(g["tarih"] for g in O)), *[(f'oyunlar/{g["kod"]}/', g["tarih"]) for g in O], ("hakkinda/", None)]
yaz("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"<url><loc>{A}{y}</loc>{f'<lastmod>{t}</lastmod>' if t else ''}</url>\n" for y,t in yollar)+"</urlset>\n")
yaz("robots.txt", f"User-agent: *\nAllow: /\n\nSitemap: {A}sitemap.xml\n")
yaz(".nojekyll", "")
print("Hazır:", len(O), "oyun")
