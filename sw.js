// Bisco Picture Book · service worker (30 Kasım 2026). Kullanıcı: "PWA yap, kurulabilir ve çevrimdışı çalışsın".
// BISCOENGLISH APP\paket-kaynak\sw.js'in yöntemi: kopyala.ps1 icerik/dosyalar.js'i yazar (self.SURUM, self.DOSYA = {yol: içerik özeti}, self.KABUK = [önce inenler]).
// Önbellek anahtarı = yol + "?h=" + özet. Değişmeyen dosya yeni sürümde yeniden inmez; değişenin özeti değişir, yenisi iner, eskisi silinir.
// Kurulumda kabuk iner (sayfa, betikler, veri, küçük resimler); sayfa açılınca ('durum' mesajı) sahneler, sesler ve çeviriler arka planda iner, sayfaya ilerleme iletilir.
// Ses (Range isteği): önbellekteki tam dosyadan istenen parça 206 olarak verilir (Safari sesi ancak böyle çalar).
// dosyalar.js değişince tarayıcı bu worker'ı yeniler (kayıtta updateViaCache: 'none').
// 10 Aralık 2026 (Söyle adımı): self.ISTEGE = {yol: özet} toplu indirmeye girmez (konuşma modeli 41 MB, vosk.js 5,8 MB); ilk istekte iner ve önbellekte kalır.
importScripts('icerik/dosyalar.js');
self.ISTEGE = self.ISTEGE || {};
const ONBELLEK = 'bisco-kitap';
const KOK = new URL('./', self.registration.scope);
const anahtar = yol => new URL(yol, KOK).href + '?h=' + (self.DOSYA[yol] || self.ISTEGE[yol]);
const dosyaUrl = yol => new URL(yol.split('/').map(encodeURIComponent).join('/'), KOK).href;

// 30 Kasım 2026 (GitHub'da denendi): toplu indirmede birkaç dosya ağdan gelmeyebiliyor. İnmeyenler 3 tura kadar yeniden denenir;
// ilerleme yalnızca gerçekten önbelleğe girenleri sayar (önceden denenenleri sayıyordu ve eksikken "hazır" görünüyordu).
async function indir(yollar, bildir) {
  const c = await caches.open(ONBELLEK);
  const var_ = new Set((await c.keys()).map(r => r.url));
  let eksik = yollar.filter(y => !var_.has(anahtar(y))), tamam = yollar.length - eksik.length;
  if (bildir) bildir(tamam, yollar.length);
  for (let tur = 0; tur < 3 && eksik.length; tur++) {
    if (tur) await new Promise(r => setTimeout(r, 3000 * tur));
    const kalan = [];
    for (let i = 0; i < eksik.length; i += 8) {
      await Promise.all(eksik.slice(i, i + 8).map(async yol => {
        try { const r = await fetch(dosyaUrl(yol), { cache: 'no-store' }); if (r.ok && r.status === 200) { await c.put(anahtar(yol), r); tamam++; return; } } catch (e) { }
        kalan.push(yol);
      }));
      if (bildir && (i % 64 === 0 || i + 8 >= eksik.length)) bildir(tamam, yollar.length);
    }
    eksik = kalan;
  }
  return eksik.length;
}
// tam indirme (sahneler, sesler, çeviriler) aynı anda bir kez çalışır
let tumIndirme = null;
function tumunuIndir() {
  if (!tumIndirme) tumIndirme = indir(Object.keys(self.DOSYA), (n, t) => yay({ tur: 'indirme', n, t })).finally(() => { tumIndirme = null; });
  return tumIndirme;
}
async function yay(m) { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage(m); }
async function sayim() {
  const c = await caches.open(ONBELLEK), var_ = new Set((await c.keys()).map(r => r.url));
  const hepsi = Object.keys(self.DOSYA);
  return { tur: 'durum', n: hepsi.filter(y => var_.has(anahtar(y))).length, t: hepsi.length, surum: self.SURUM };
}

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(indir(self.KABUK)); });
// Etkinleşme kısa tutulur: worker etkinleşmeden sayfanın istekleri bekler. Tam indirme etkinleşmede değil, sayfanın 'durum' mesajında başlar.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const gecerli = new Set(Object.keys(self.DOSYA).concat(Object.keys(self.ISTEGE)).map(anahtar)), c = await caches.open(ONBELLEK);
    for (const r of await c.keys()) if (!gecerli.has(r.url)) await c.delete(r);
    await self.clients.claim();
  })());
});
// sayfa her açılışta 'durum' sorar: sayım gönderilir; eksik dosya varsa (ilk kurulum, yeni sürüm, yarım kalan indirme) arka planda indirilir
self.addEventListener('message', e => {
  if (e.data !== 'durum') return;
  e.waitUntil((async () => {
    const m = await sayim(); if (e.source) e.source.postMessage(m);
    if (m.n < m.t) { await tumunuIndir(); yay(await sayim()); }
  })());
});

// Range isteği: tam yanıttan parça (206)
async function parca(istek, yanit) {
  const aralik = istek.headers.get('range'); const m = aralik && /^bytes=(\d*)-(\d*)$/.exec(aralik.trim());
  if (!m || yanit.status !== 200) return yanit;
  const veri = await yanit.arrayBuffer(), boy = veri.byteLength;
  let bas, son;
  if (m[1] !== '') { bas = +m[1]; son = m[2] !== '' ? Math.min(+m[2], boy - 1) : boy - 1; }
  else { bas = Math.max(0, boy - +m[2]); son = boy - 1; }
  if (bas > son || bas >= boy) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${boy}` } });
  return new Response(veri.slice(bas, son + 1), { status: 206, headers: {
    'Content-Type': yanit.headers.get('Content-Type') || 'application/octet-stream', 'Content-Range': `bytes ${bas}-${son}/${boy}`,
    'Content-Length': String(son - bas + 1), 'Accept-Ranges': 'bytes' } });
}

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== KOK.origin || !u.pathname.startsWith(KOK.pathname)) return;
  let yol = decodeURIComponent(u.pathname.slice(KOK.pathname.length));
  if (yol === '' || yol.endsWith('/')) yol += 'index.html';
  if (!self.DOSYA[yol] && !self.ISTEGE[yol]) return;                             // listede olmayan dosya: tarayıcı kendisi ister
  const k = anahtar(yol);
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK), var_ = await c.match(k);
    if (var_) return parca(e.request, var_);
    try {
      const r = await fetch(dosyaUrl(yol), { cache: 'no-store' });
      if (r.ok && r.status === 200) { await c.put(k, r.clone()); return parca(e.request, r); }
      return r;
    } catch (err) { return new Response('Çevrimdışı ve bu dosya henüz indirilmedi.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }); }
  })());
});
