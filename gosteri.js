// Bisco English Picture Book · gösteri modu (11 Aralık 2026).
// Kullanıcı: "app yanısıra youtube videolarını da düşünüyorum gösteri modundan alacağımız ... tema başına 2 farklı videodan toplam 200 adet farklı zengin
// içerikli video" + "eğer ki sesli sayfa + etkinlik her iki videoda olursa çok benzer görünür diye düşünüyorum. kitap için gösteri modunu da kur sen".
// Tema başına iki video: (1) Interactive Picture Book: bu dosya; (2) App Theme Walkthrough: Bisco English Words'ün gösteri modu (ortak/gosteri.js).
// Kitap bir sayfayı kendi kendine oynar: parmak (rehber eldiveni) 10 noktaya sırayla dokunur, kelimeler söylenir; sonra turuncu büyüteçle oyun başlar,
// her turda kelime söylenir, izleyiciye bulması için birkaç saniye verilir, parmak nesneye dokunur; "söyle" adımında mikrofon açılmaz, çocuğun yerine
// Puck söyler. Oyun "You did it!" ile bitince video biter.
// 11 Aralık 2026, kullanıcı: "sayfa değiştirirken gerçek kitap sayfası değişir gibi bir animasyon ile diğer sayfaya geçsin ... önce 2 sesli (yetişkin + puck)
// tekrar olacak tuşlara yani noktalara basarak, sonra da alıştırmalar yine aynı sayfada olacak ve tema bitecek. kısa olacağı içiin 1 videoda 5 ya da 10 tema olabilir."
// &adet=5: sayfa, sayfa+1 … art arda oynanır; her temanın oyunu bitince parmak sonraki oka dokunur, sayfa çevrilir. Video son temanın oyunuyla biter.
// Adres: index.html?gosteri=1&sayfa=6  İsteğe bağlı: &adet=1..10, &mod=yazili|yazisiz, &dil=tr, &yanlis=0.1 (bulmada ara sıra yanlış dokunuş),
//   &yardim=0.2 (söylemede ara sıra "duyup tekrar etti"), &hiz=1 (düşünme ve parmak hızı; sesler değişmez).
// 11 Aralık 2026, Shorts (PICTURE BOOK APP\SHORTS STÜDYOSU; kullanıcı: "sesli kitabın uygulamasından shorts yapmak isterim, oyunlu ve oyunsuz seçenekler olsun"):
//   &oyunsuz      oyun yok: 10 nokta dinlenir, altın sticker soyulur ve deftere uçar, video biter
//   &tekrar       (oyunsuzda) sticker'dan sonra 10 kelime yetişkin sesle art arda bir kez daha söylenir, nokta parlar
//   &nokta=N      dinleme bölümünde yukarıdan aşağı ilk N nokta (1–10); oyun önce bu kelimelerden sorar
//   &tur=N        oyunda N tur (1–10; index.html OYUN_TUR)
//   &yalnizOyun   dinleme atlanır, sayfa açılınca oyun başlar
// Kayıt: Bisco English Words gosteri\ (Gösteri stüdyosu), "Video türü: Picture Book"; Shorts için PICTURE BOOK APP\SHORTS STÜDYOSU. Stüdyoya iletiler: {bisco: 'gosteri', durum: 'basladi' | 'bitti' | 'takildi', bolge}.
// Gösteri cihazın gerçek kitap kaydına (localStorage bisco-kitap) DOKUNMAZ: kayıt bellekte geçicidir. Çevrimdışı indirme (sw.js) gösteride başlatılmaz.
// Adreste "gosteri" yoksa bu dosya hiçbir şey yapmaz.
(function () {
  'use strict';
  const A = new URLSearchParams(location.search);
  if (!A.has('gosteri')) return;
  const sinir = (x, a, b, v) => { x = parseFloat(x); return isFinite(x) ? Math.min(b, Math.max(a, x)) : v; };
  const mod = A.get('mod') === 'yazili' ? 'yazili' : 'yazisiz';
  const ayar = { sayfa: Math.max(1, +(A.get('sayfa') || 1) | 0), adet: Math.round(sinir(A.get('adet'), 1, 10, 1)), mod, dil: A.get('dil') || (mod === 'yazili' ? 'en' : 'tr'),
    yanlis: sinir(A.get('yanlis'), 0, .5, .1), yardim: sinir(A.get('yardim'), 0, .5, .2), hiz: sinir(A.get('hiz'), .3, 3, 1),
    oyunsuz: A.has('oyunsuz'), tekrar: A.has('tekrar'), nokta: Math.round(sinir(A.get('nokta'), 1, 10, 10)), yalnizOyun: A.has('yalnizOyun') };
  window.BISCO_GOSTERI = true;

  // ---- 1) geçici kayıt: gerçek ilerleme korunur; rehber eli kapalı (parmak onun yerine), veli yazıları kapalı ----
  const bellek = new Map();
  const sahte = {
    getItem: k => bellek.has(String(k)) ? bellek.get(String(k)) : null, setItem: (k, v) => { bellek.set(String(k), String(v)); },
    removeItem: k => { bellek.delete(String(k)); }, clear: () => bellek.clear(), key: i => [...bellek.keys()][i] ?? null, get length() { return bellek.size; }
  };
  try { Object.defineProperty(window, 'localStorage', { configurable: true, get: () => sahte }); } catch (e) { }
  sahte.setItem('bisco-kitap', JSON.stringify({ mod, anaDil: ayar.dil, rehber: 'kapali', rehberYazi: false, sonSayfa: ayar.sayfa, tamam: {}, oyun: {} }));
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => { }); } catch (e) { }   // kayıt sırasında 48 MB inmesin
  { const s = document.createElement('style'); s.textContent = '.konus-atla{display:none!important}'; document.head.appendChild(s); }   // "Şimdi konuşamam" videoda görünmez

  const HIZ = ayar.hiz, w = ms => new Promise(r => setTimeout(r, ms / HIZ));
  const duraksa = (a, b) => w(a + Math.random() * (b - a));
  const ilet = (durum, ek) => { try { parent.postMessage(Object.assign({ bisco: 'gosteri', durum, bolge: ayar.sayfa, tur: 'kitap' }, ek || {}), '*'); } catch (e) { } };
  // kitabın genel adları (cal, calan, kelimeSesi, sayfaBul) index.html'in betiğindedir; çalışma anında okunur
  let simdiki = ayar.sayfa;                                                   // oynanan sayfa (adet > 1 ise ilerler)
  const sayfaKelimeleri = () => { try { return (sayfaBul(simdiki) || {}).kelimeler || []; } catch (e) { return []; } };
  const calanVar = () => { try { return !!calan; } catch (e) { return false; } };

  // ---- 2) konuşma: mikrofon açılmaz; çocuğun yerine Puck söyler (Words gösterisindeki konuşma durağı gibi) ----
  const gercek = window.BiscoKonus;
  const sozFn = gercek && gercek.soz ? gercek.soz : (x => String((x && x.en) || '').toLowerCase());
  let dusurulen = null;                                                       // "duyup tekrar etti" için ilk denemesi düşürülen kelime
  async function puckSoyler(hedef, canli, gos) {
    const k = sayfaKelimeleri().find(x => sozFn(x) === hedef);
    if (dusurulen !== hedef && Math.random() < ayar.yardim) {                  // ilk deneme: çocuk düşünür, söyleyemez → kitap söyler, çocuk tekrar eder
      dusurulen = hedef; const t = Date.now();
      while (Date.now() - t < 2600 / HIZ) { if (canli && !canli()) return false; if (gos) gos(Math.random() * .15); await w(120); }
      if (gos) gos(0); return false;
    }
    dusurulen = null;
    await duraksa(500, 900); if (canli && !canli()) return false;
    let url = null; try { url = k && (kelimeSesi(k, 'Puck') || kelimeSesi(k, 'Heart')); } catch (e) { }
    let acik = true; const dalga = (async () => { while (acik) { if (gos) gos(.45 + Math.random() * .55); await new Promise(r => setTimeout(r, 110)); } if (gos) gos(0); })();
    try { await cal(url); } catch (e) { }
    acik = false; await dalga; await w(250);
    return true;
  }
  window.BiscoKonus = {
    ac: async () => true, kapat: () => { }, modelYukle: () => Promise.resolve(), hazir: () => true, bagla: () => true, coz: () => { }, soz: sozFn,
    taniDinle: (ms, canli, hedef, gos) => puckSoyler(hedef, canli, gos),
    dinle: async (ms, canli, gos) => { await w(1500); return true; }, tabanOlc: async () => 0, duzey: () => 0
  };

  // ---- 3) parmak: rehberin eldiveni; gider, basar, halka çıkar, sonra öğeye tıklanır (Words gösterisiyle aynı) ----
  const UC = { x: 20, y: 3 };
  let parmak = null;
  function parmakKur() {
    if (parmak) return;
    const s = document.createElement('style');
    s.textContent = `#gosteri-parmak{position:fixed;left:0;top:0;width:64px;height:96px;z-index:46000;pointer-events:none;transition:transform .6s cubic-bezier(.4,0,.2,1),opacity .3s;filter:drop-shadow(0 6px 5px rgba(0,0,0,.35));opacity:0}
#gosteri-parmak img{display:block;width:100%;height:100%;transform-origin:20px 3px;transition:transform .14s}
#gosteri-parmak.bas img{transform:scale(.86)}
.gosteri-halka{position:fixed;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:4px solid #FFD23F;z-index:45999;pointer-events:none;animation:gosteriHalka .6s ease-out forwards}
@keyframes gosteriHalka{from{transform:scale(.3);opacity:1}to{transform:scale(1.5);opacity:0}}`;
    document.head.appendChild(s);
    parmak = document.createElement('div'); parmak.id = 'gosteri-parmak';
    parmak.innerHTML = '<img src="icerik/gorseller/rehber/eldiven.png" alt="" draggable="false">';
    document.body.appendChild(parmak);
    parmak.style.transition = 'none'; parmak.style.transform = `translate(${innerWidth * .72}px,${innerHeight * .82}px)`; void parmak.offsetWidth; parmak.style.transition = '';
  }
  const gorunur = e => { if (!e || !e.isConnected || e.hidden) return false; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
    const c = getComputedStyle(e); return c.visibility !== 'hidden' && c.display !== 'none'; };
  async function dokun(e, sonra) {
    if (!gorunur(e)) return false;
    parmakKur(); parmak.style.opacity = '.95';
    const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    parmak.style.transform = `translate(${x - UC.x}px,${y - UC.y}px)`;
    await w(620); if (!e.isConnected) return false;
    parmak.classList.add('bas');
    const h = document.createElement('div'); h.className = 'gosteri-halka'; h.style.left = x + 'px'; h.style.top = y + 'px'; document.body.appendChild(h); setTimeout(() => h.remove(), 700);
    await w(120); e.click(); await w(150); parmak.classList.remove('bas');
    await w(sonra == null ? 300 : sonra);
    return true;
  }
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  async function kilitAc() { const k = $('.ses-kilit-dugme'); if (gorunur(k)) await dokun(k, 200); }   // tarayıcı sesi engellediyse
  const sesBitsin = async ms => { const t = Date.now(); while (Date.now() - t < (ms || 8000)) { await kilitAc(); if (!calanVar()) return; await w(60); } };
  const isaret = n => n.querySelector('.isaret') || n;

  // ---- 4) sürücü ----
  let sonUrl = null, urlSay = 0;
  const t0 = Date.now(), sn = () => Math.round((Date.now() - t0) / 1000);
  async function surucu() {
    // her söz kaydedilir: oyunda aranan kelime, söylenen sesin hangi kelimenin olduğundan anlaşılır
    try { const eski = window.cal; window.cal = url => { sonUrl = url; urlSay++; return eski(url); }; } catch (e) { }
    ilet('basladi');
    await w(1400); await sesBitsin();                                         // ilk sayfada "Tap and listen!"
    let son = ayar.sayfa;
    try { son = Math.min(ayar.sayfa + ayar.adet - 1, VERI.length); } catch (e) { }
    for (simdiki = ayar.sayfa; simdiki <= son; simdiki++) {
      if (simdiki > ayar.sayfa) {                                             // sonraki tema: parmak sonraki oka dokunur, sayfa çevrilir
        await w(900);
        const ok = $('.cevir.sonraki');
        if (!ok || ok.disabled || !await dokun(ok, 0)) { ilet('takildi', { sn: sn(), yer: 'sayfa çevrilemedi' }); return; }
        await w(1400 * HIZ);                                                  // çevirme animasyonu (hızdan bağımsız) ve yeni sayfanın gelişi
      }
      if (!await sayfaOyna()) return;
    }
    // 4d) son temanın "You did it!", yıldız ve rozeti; birkaç saniye sonra video biter
    await w(2000);
    if (parmak) parmak.style.opacity = '0';
    await w(500); ilet('bitti', { sn: sn(), sayfa: ayar.sayfa, son });
  }
  async function sayfaOyna() {
    // 4a) sesli sayfa: 10 nokta, resimde yukarıdan aşağı (çocuk gibi: aynı sırada değil, satır satır). Her dokunuşta önce yetişkin, sonra Puck söyler.
    const noktalar = () => $$('.sayfa-ekran .nokta');
    const sira = noktalar().map(n => ({ n, r: n.getBoundingClientRect() })).sort((a, b) => (a.r.top - b.r.top) || (a.r.left - b.r.left)).map(x => x.n);
    const dinlenecek = ayar.yalnizOyun ? [] : sira.slice(0, ayar.oyunsuz ? sira.length : ayar.nokta);   // oyunsuzda sticker için 10'u da
    for (let tur = 0; tur < 2; tur++) {
      for (const n of dinlenecek) {
        if (n.classList.contains('dinlendi') || !n.isConnected) continue;
        await dokun(isaret(n), 150);
        const t = Date.now(); while (n.classList.contains('caliyor') && Date.now() - t < 7000) { await kilitAc(); await w(60); }
        await duraksa(250, 550);
      }
    }
    if (ayar.oyunsuz) {
      // oyunsuz: 10. noktada sticker soyulur, köşeye yapışır, defter açılır, sticker yerine uçar, defter kapanır
      await w(400); if (parmak) parmak.style.opacity = '0';
      await sesBitsin();
      { const t1 = Date.now(); while (!$('.defter-kat') && Date.now() - t1 < 6000) await new Promise(r => setTimeout(r, 80)); }
      { const t1 = Date.now(); while ($('.defter-kat') && Date.now() - t1 < 12000) await new Promise(r => setTimeout(r, 80)); }
      if (ayar.tekrar) {                                                      // hızlı tekrar: 10 kelime yetişkin sesle, nokta parlar
        await w(700); const dizi = noktalar(), kel = sayfaKelimeleri();
        for (const n of sira) {
          const i = dizi.indexOf(n); if (i < 0 || !kel[i]) continue;
          let url = null; try { url = kelimeSesi(kel[i], 'Heart') || kelimeSesi(kel[i], 'Puck'); } catch (e) { }
          n.classList.add('caliyor'); try { await cal(url); } catch (e) { } n.classList.remove('caliyor');
          await w(220);
        }
      }
      await w(600);
      return true;
    }
    // 4b) oyun düğmesi (sayfa dinlenince çıkar; Shorts'ta sayfanın bir kısmı dinlendiyse ya da dinleme atlandıysa gösteri açar)
    if (ayar.yalnizOyun || ayar.nokta < sira.length) { const o = $('.oyun-dugme'); if (o && o.hidden) { await w(ayar.yalnizOyun ? 300 : 500); o.hidden = false; o.classList.add('gel', 'parla'); } }
    let t = Date.now(), od; while (!gorunur(od = $('.oyun-dugme')) && Date.now() - t < 6000) await w(80);
    await sesBitsin(); await w(1300);
    // ilk soru oyun düğmesine dokunur dokunmaz gelebilir (yönerge cihazda bir kez söylenir; 2. sayfadan sonra hemen soru): sayaç dokunuştan önce alınır
    const oyunOncesi = urlSay;
    if (!await dokun(od, 400)) { ilet('takildi', { sn: sn(), yer: simdiki + '. sayfa: oyun düğmesi yok' }); return false; }
    // 4c) oyun: söylenen kelimeyi bul; yanlış dokunuştan sonra söylenen ad (dokunulan nesne) atlanır, aranan yeniden söylenince sıra gelir
    const kel = sayfaKelimeleri(), noktaDizi = noktalar();
    const urlKelime = u => { if (!u) return -1; for (let i = 0; i < kel.length; i++) { let a = null; try { a = kelimeSesi(kel[i], 'Heart') || kelimeSesi(kel[i], 'Puck'); } catch (e) { } if (a && a === u) return i; } return -1; };
    let islenen = oyunOncesi, sonYanlis = -1, sonDegisim = Date.now(), sonImza = '';
    const yanlisYapilan = new Set();
    for (;;) {
      await w(100); await kilitAc();
      const c = $('.sahne-cerceve');
      const imza = urlSay + '-' + $$('.nokta.s-kendi,.nokta.s-yardim,.nokta.s-gecti,.nokta.s-bilinmez').length;
      if (imza !== sonImza) { sonImza = imza; sonDegisim = Date.now(); }
      else if (Date.now() - sonDegisim > 60000) { ilet('takildi', { sn: sn(), yer: simdiki + '. sayfa: oyun' }); return false; }
      if (!c || !c.classList.contains('oyun-modu')) break;                    // oyun bitti
      if (c.classList.contains('secimli')) { islenen = urlSay; continue; }     // söyle adımı: kendiliğinden (Puck)
      if (urlSay === islenen) continue;
      islenen = urlSay; const i = urlKelime(sonUrl);
      if (i < 0 || i === sonYanlis) continue;                                 // söz ya da yanlış dokunulan nesnenin adı
      await sesBitsin(); if (urlSay !== islenen) continue;                    // bu arada başka bir ses geldiyse onu işle
      await duraksa(1500, 2600);                                              // izleyiciye bulma payı
      if (urlSay !== islenen || !c.classList.contains('oyun-modu') || c.classList.contains('secimli')) continue;
      if (!yanlisYapilan.has(i) && Math.random() < ayar.yanlis) {             // ara sıra yanlış: kitap dokunulanın adını söyler, arananı yineler
        yanlisYapilan.add(i);
        const adaylar = noktaDizi.map((n, j) => j).filter(j => j !== i); const j = adaylar[Math.random() * adaylar.length | 0];
        sonYanlis = j; await dokun(isaret(noktaDizi[j]), 200); continue;
      }
      sonYanlis = -1; await dokun(isaret(noktaDizi[i]), 300);
    }
    // oyun sonu: "You did it!", yıldız, köşeye altın sticker; sticker defteri açılır, sticker yerine uçar, defter kapanır
    await w(600); if (parmak) parmak.style.opacity = '0';                    // sticker ve defter anında parmak görünmez; sonraki dokunuşta geri gelir
    await sesBitsin();
    // 11 Aralık 2026: sticker önce soyulup köşeye yapışıyor (yaklaşık 2,4 sn), defter kapağı açılıyor, dolan sayfada kutlama var: bekleme süreleri uzadı
    { const t1 = Date.now(); while (!$('.defter-kat') && Date.now() - t1 < 5000) await new Promise(r => setTimeout(r, 80)); }
    { const t1 = Date.now(); while ($('.defter-kat') && Date.now() - t1 < 12000) await new Promise(r => setTimeout(r, 80)); }
    await w(900);
    return true;
  }
  addEventListener('load', () => setTimeout(() => surucu().catch(e => { window.__gosteriHata = String(e && e.stack || e); ilet('takildi', { yer: 'hata: ' + (e && e.message || e) }); }), 300));
})();
