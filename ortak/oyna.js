// Bilgisayarda oyunu sayfanın içinde açar; telefonda bağlantı oyunu tam sayfa açar.
(() => {
  const ad = document.currentScript.dataset.ad;
  const sahne = document.getElementById('oyna'), baslat = document.getElementById('baslat'), tam = document.getElementById('tam');
  if (!matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches) return;
  baslat.addEventListener('click', o => {
    if (o.ctrlKey || o.metaKey || o.shiftKey) return;
    o.preventDefault();
    const c = document.createElement('iframe');
    c.src = baslat.href; c.title = ad; c.allow = 'fullscreen; autoplay';
    c.addEventListener('load', () => c.focus());
    sahne.replaceChildren(c); sahne.classList.add('acik');
    if (sahne.requestFullscreen) {
      tam.hidden = false;
      tam.addEventListener('click', () => sahne.requestFullscreen().then(() => c.focus(), () => {}));
    }
    sahne.scrollIntoView({ block: 'center' });
  });
})();
