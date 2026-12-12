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
  // 11 Aralık 2026, kullanıcı: "ikinci oyunun sonunda sticker yerleşirken öncekilerin tamamlanmış görünmesi gerek". Videolar sırayla izlenen bir dizi:
  // sayfa N'nin videosunda 1..N-1 bitmiş sayılır (oyunsuzda dinlenmiş, oyunluda oyunu da bitmiş), defterde stickerları yerinde durur.
  const onceki = {}, oncekiOyun = {}, gun = new Date().toLocaleDateString('sv');
  for (let n = 1; n < ayar.sayfa; n++) { onceki[n] = gun; if (!ayar.oyunsuz) oncekiOyun[n] = { t: gun }; }
  sahte.setItem('bisco-kitap', JSON.stringify({ mod, anaDil: ayar.dil, rehber: 'kapali', rehberYazi: false, sonSayfa: ayar.sayfa, tamam: onceki, oyun: oncekiOyun }));
  try { if (navigator.serviceWorker) navigator.serviceWorker.register = () => new Promise(() => { }); } catch (e) { }   // kayıt sırasında 48 MB inmesin
  { const s = document.createElement('style'); s.textContent = '.konus-atla{display:none!important}'; document.head.appendChild(s); }   // "Şimdi konuşamam" videoda görünmez
  // 11 Aralık 2026, kullanıcı: "gösteri modunu izleyenler ortada üstte Bisco English logomuzu görsün. çıkan ürünlere onu ekleyelim".
  // Logo gösterinin kendisinde: hangi stüdyoyla (Gösteri, Shorts) kaydedilirse kaydedilsin videoda görünür. Dokunmayı engellemez, parmağın altında kalır.
  {
    const s = document.createElement('style');
    s.textContent = '#gosteri-logo{position:fixed;left:50%;top:max(6px,env(safe-area-inset-top));transform:translateX(-50%);width:min(22vw,86px);height:auto;z-index:45990;pointer-events:none;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))}'
      + '#gosteri-logo.kosede{transform:none;width:58px}';
    document.head.appendChild(s);
    const logoKoy = () => { if (document.getElementById('gosteri-logo')) return; const i = document.createElement('img'); i.id = 'gosteri-logo'; i.alt = ''; i.draggable = false; i.src = 'icerik/gorseller/logo.png'; document.body.appendChild(i); logoYerlestir(); setInterval(logoYerlestir, 250); };
    // 11 Aralık 2026, kullanıcı: "logo için yer buldum, sol üstteki 4 renkli noktanın hemen altı". Sol üstteki (All pages) düğmesinin hemen altına;
    // o düğme yoksa (kapak, oyun ekranı) üstte ortada. Words'te aynı kod: BISCO ENGLISH WORDS\ortak\gosteri.js.
    function logoYerlestir() {
      const lg = document.getElementById('gosteri-logo'); if (!lg) return;
      const d = [...document.querySelectorAll('.sayfa-ust .ikon-dugme')].find(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.left < 80 && b.top >= 0 && b.top < 120; });
      if (d) { const b = d.getBoundingClientRect(); lg.classList.add('kosede'); lg.style.left = Math.round(b.left + b.width / 2 - 29) + 'px'; lg.style.top = Math.round(b.bottom + 3) + 'px'; }
      else { lg.classList.remove('kosede'); lg.style.left = ''; lg.style.top = ''; }
    }
    if (document.body) logoKoy(); else addEventListener('DOMContentLoaded', logoKoy);
  }

  const HIZ = ayar.hiz, w = ms => new Promise(r => setTimeout(r, ms / HIZ));
  const duraksa = (a, b) => w(a + Math.random() * (b - a));
  const ilet = (durum, ek) => { try { parent.postMessage(Object.assign({ bisco: 'gosteri', durum, bolge: ayar.sayfa, tur: 'kitap' }, ek || {}), '*'); } catch (e) { } };
  // ---- abone ol animasyonu (11 Aralık 2026, kullanıcı: "video içinde de subscribe butonunu seçmesi için bir animasyon çıksın aşağıda") ----
  // Altta kırmızı SUBSCRIBE düğmesi ve zil gelir, eldiven dokunur, düğme griye döner (SUBSCRIBED ✓), zil sallanır, sonra gider (~4,5 sn).
  // Videonun 8. saniyesinde bir kez (sürücüyü durdurmaz) ve bitişte bir kez. YouTube logosu yok. Dokunmayı engellemez. Words gösterisinde aynı kod: ortak/gosteri.js.
  const ABONE_EL = 'icerik/gorseller/rehber/eldiven.png';
  const bekleMs = ms => new Promise(r => setTimeout(r, ms));
  async function abone() {
    if (!document.getElementById('g-abone-stil')) {
      const s = document.createElement('style'); s.id = 'g-abone-stil';
      s.textContent = `.g-abone{position:fixed;left:50%;bottom:calc(112px + env(safe-area-inset-bottom));transform:translate(-50%,40px) scale(.8);opacity:0;z-index:2147483000;pointer-events:none;transition:transform .45s cubic-bezier(.3,1.5,.6,1),opacity .3s}
.g-abone.gel{transform:translate(-50%,0) scale(1);opacity:1}
.g-abone.git{transform:translate(-50%,30px) scale(.8);opacity:0}
.g-abone-dugme{display:flex;align-items:center;gap:8px;background:#E0392B;color:#fff;padding:11px 20px 11px 15px;border-radius:999px;font:800 19px/1 "Segoe UI",system-ui,sans-serif;letter-spacing:.6px;white-space:nowrap;box-shadow:0 4px 0 #A3261B,0 8px 18px rgba(0,0,0,.28);transition:background .25s,box-shadow .25s}
.g-abone-dugme svg{width:22px;height:22px;fill:#fff;transform-origin:50% 12%}
.g-abone.abone .g-abone-dugme{background:#8C8C8C;box-shadow:0 4px 0 #626262,0 8px 18px rgba(0,0,0,.22)}
.g-abone.abone svg{animation:gAboneZil .5s ease-in-out 3}
@keyframes gAboneZil{0%,100%{transform:rotate(0)}25%{transform:rotate(20deg)}75%{transform:rotate(-20deg)}}
.g-abone-el{position:absolute;left:50%;top:50%;width:34px;height:50px;transform:translate(70px,60px);opacity:0;transition:transform .55s cubic-bezier(.4,0,.2,1),opacity .25s;filter:drop-shadow(0 5px 4px rgba(0,0,0,.35))}
.g-abone.yaklas .g-abone-el{transform:translate(-6px,-3px);opacity:1}
.g-abone.bas .g-abone-el{transform:translate(-6px,-3px) scale(.86)}`;   /* eldiven %70 boy, tam görünür (11 Aralık 2026, kullanıcı: "elin küçük olması iyi oldu ama saydam olmasına gerek yok") */
      document.head.appendChild(s);
    }
    const k = document.createElement('div'); k.className = 'g-abone';
    k.innerHTML = '<div class="g-abone-dugme"><svg viewBox="0 0 24 24"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.84V3.5a1.5 1.5 0 0 0-3 0v.66A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg><span>SUBSCRIBE</span></div><img class="g-abone-el" alt="" draggable="false">';
    k.querySelector('img').src = ABONE_EL;
    document.body.appendChild(k);
    await bekleMs(60); k.classList.add('gel');
    await bekleMs(800); k.classList.add('yaklas');
    await bekleMs(700); k.classList.add('bas');
    await bekleMs(160); k.classList.add('abone'); k.querySelector('span').textContent = 'SUBSCRIBED ✓'; k.classList.remove('bas');
    await bekleMs(1900); k.classList.add('git');
    await bekleMs(500); k.remove();
  }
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
  // 11 Aralık 2026, kullanıcı: "elden dolayı bazı yazıların görünmediğini farkettim, eli hem biraz daha saydam, daha küçük yapıp deneyelim"
  // eski: 64×96 px, görünürlük .95 → yeni: %70 boy, .6 görünürlük (uç noktası orantılı küçülür)
  const EL_OLCEK = 0.7, EL_SAYDAM = 0.6;
  const UC = { x: Math.round(20 * EL_OLCEK), y: Math.round(3 * EL_OLCEK) };
  let parmak = null;
  function parmakKur() {
    if (parmak) return;
    const s = document.createElement('style');
    s.textContent = `#gosteri-parmak{position:fixed;left:0;top:0;width:${Math.round(64 * EL_OLCEK)}px;height:${Math.round(96 * EL_OLCEK)}px;z-index:46000;pointer-events:none;transition:transform .6s cubic-bezier(.4,0,.2,1),opacity .3s;filter:drop-shadow(0 6px 5px rgba(0,0,0,.35));opacity:0}
#gosteri-parmak img{display:block;width:100%;height:100%;transform-origin:${UC.x}px ${UC.y}px;transition:transform .14s}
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
    parmakKur(); parmak.style.opacity = String(EL_SAYDAM);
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
    setTimeout(() => { abone().catch(() => { }); }, 8000);                     // abone ol animasyonu: 8. saniyede (sürücü sürer)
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
    // bitişteki abone animasyonu kaldırıldı (11 Aralık 2026): abone çağrısı 8. saniyede ve sona eklenen indirme outro'sunda var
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
  const baslat = () => surucu().catch(e => { window.__gosteriHata = String(e && e.stack || e); ilet('takildi', { yer: 'hata: ' + (e && e.message || e) }); });
  // bekle=1 (Shorts stüdyosu, 11 Aralık 2026; kullanıcı: "intro son karesi çok fazla kalıyor ekranda, takılma gibi görünüyor"): sayfa yüklenince 'hazir' iletilir,
  // sürücü stüdyonun {bisco:'gosteri-basla'} iletisini bekler. Stüdyo kaydı sayfa hazırken başlatır; intro sonradan, kayıttan bağımsız eklenir.
  // 12 Aralık 2026 (Shorts deneme kaydı): sticker defteri açılırken 200–470 ms kare kaybı ölçüldü (defter kurulurken kapağın 5 karakter resmi
  // ve tema simgeleri o anda yükleniyor, kayıt kodlaması da aynı anda çalışıyor). Isınma: resimler önceden indirilip çözülür, defter ve kapak
  // bir kez görünmeden kurulup kaldırılır; böylece videoda defter açılırken her şey bellekte hazırdır.
  const isinma = async () => {
    const tut = window.__gosteriIsinma = [];
    const yollar = ['biscograndpa', 'biscograndma', 'biscocousin', 'biscoaunt', 'biscouncle'].map(a => 'icerik/gorseller/karakterler/' + a + '.png');
    const adet = (typeof VERI !== 'undefined' && VERI.length) || 100;
    for (let n = 1; n <= adet; n++) yollar.push(typeof simgeYolu === 'function' ? simgeYolu(n) : 'icerik/simge/' + n + '.png');
    const coz = src => { const i = new Image(); i.src = encodeURI(src); tut.push(i); return i.decode().catch(() => { }); };
    await Promise.race([Promise.all(yollar.map(coz)), new Promise(r => setTimeout(r, 6000))]);
    try {
      if (typeof defterIzgara === 'function' && typeof defterKapagi === 'function') {
        const kat = document.createElement('div'); kat.className = 'defter-kat'; kat.style.cssText = 'visibility:hidden;animation:none;pointer-events:none';
        const kutu = document.createElement('div'); kutu.className = 'defter-kutu'; kat.appendChild(kutu); defterIzgara(kutu);
        const kp = defterKapagi(); kp.style.visibility = 'hidden';
        document.body.append(kat, kp);
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); await new Promise(r => setTimeout(r, 150));
        kat.remove(); kp.remove();
      }
    } catch (e) { }
  };
  if (A.has('bekle')) {
    let basladi = false;
    addEventListener('message', e => { if (!basladi && e.data && e.data.bisco === 'gosteri-basla') { basladi = true; baslat(); } });
    addEventListener('load', () => setTimeout(() => isinma().then(() => ilet('hazir')), 300));
  } else addEventListener('load', () => setTimeout(() => isinma().then(baslat), 300));
})();
