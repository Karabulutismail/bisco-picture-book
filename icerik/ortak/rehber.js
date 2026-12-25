// Bisco Picture Book: BISCO ENGLISH WORDS\ortak\rehber.js kopyası (kopyala.ps1; kayıt anahtarı bisco-kitap). Elle düzeltilmez.
// Bisco English Words · rehber (yardım) modu (30 Kasım 2026).
// Kullanıcı: "4 yaşındaki çocuk bile ne yapması gerektiğini anlamalı. yönergeler çok çok önemli", "parmak işareti ilk basamağı göstersin ve sonra da
// kelime sayfasında da noktaları göstersin", "ilk 3 temada ne yapılacağını göstersin; ilkinde tümünde, ikincide daha az, 3.de daha az, her yeni
// etkinlikte mutlaka nasıl yapılacağını göster", "ekranda sürekli yardım/guide mode butonu olabilir. guide mode açık olunca el ve yazı ne yapılacağını gösterir".
// Ne yapar: ekranda bir el belirir, dokunulacak yere gider ve dokunur; hedef parlar; altta veli için kısa bir yazı çıkar (ana dilde: Türkçe asıl,
// öteki 24 dil 2 Aralık 2026'dan beri ortak/veli-yazilari.js taslağından; yoksa İngilizce). Gösterim yalnızca görseldir: hiçbir şeye tıklamaz, çocuk her an dokunabilir (katman dokunmayı geçirir).
// Ayarlar ders kaydında (bisco-words-ilerleme): rehber 'oto' | 'acik' | 'kapali' (varsayılan oto), rehberYazi true/false, rehberTur {tür: true} (görülen türler).
window.BiscoRehber = (function () {
  'use strict';
  const KAYIT = 'bisco-kitap';
  const oku = () => { try { return JSON.parse(localStorage.getItem(KAYIT)) || {}; } catch (e) { return {}; } };
  const yaz = k => { try { localStorage.setItem(KAYIT, JSON.stringify(k)); } catch (e) {} };
  const ayar = () => { const k = oku(); return { mod: k.rehber || 'oto', yazi: k.rehberYazi !== false }; };
  // veli yazısının dili (2 Aralık 2026, kullanıcı: "diğer dillerin çevirilerini de hazırla"): Türkçe → REHBER_YAZI.tr; öteki 24 dil → ortak/veli-yazilari.js
  // (Claude taslağı, denetlenmedi; yönergenin ses anahtarıyla bulunur); bulunamazsa İngilizce.
  function yaziMetni(y) {
    const d = oku().anaDil;
    if (d === 'tr' && y.tr) return [y.tr, 'tr'];
    const V = window.BISCO_VELI_YAZI;
    if (d && d !== 'en' && y.ses && V && V[d] && V[d][y.ses]) return [V[d][y.ses], d];
    return [y.en, 'en'];
  }
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  // 30 Kasım 2026, kullanıcı: "kılavuz parmak işaretini değiştirelim, beyaz hafif saydam bir eldiven olsun" → "Flow'da gerçek eldiven resmi üret".
  // Eldiven: Flow, Nano Banana 2.1, yeşil zeminde üretildi, zemin saydam yapıldı (gorseller/rehber/eldiven.png, 118×192; asıl eldiven-asil-yesil.jpg).
  // Yol bu dosyanın yerinden bulunur (ortak/rehber.js → gorseller/rehber/eldiven.png); yerelde ve yayında aynı çalışır.
  const KOK = ((document.currentScript && document.currentScript.src) || '').replace(/ortak\/rehber\.js.*$/, '');
  const EL = `<img class="rehber-eldiven" src="${KOK}gorseller/rehber/eldiven.png" alt="" draggable="false">`;
  // 1 Aralık 2026, kullanıcı: "elin diğer tarafı görünsün ve sağ el olmasına dikkat edelim" → sağ el, elin sırtı (Flow, Nano Banana; eski: eldiven-ilk-sol-avuc.png)
  const UC = { x: 20, y: 3 };                                                     // parmak ucunun eldiven resmindeki yeri (64×96 gösterimde, piksel)
  function stil() {
    if (document.getElementById('rehber-stil')) return;
    const s = document.createElement('style'); s.id = 'rehber-stil';
    s.textContent = `
#rehber-kok{position:fixed;inset:0;pointer-events:none;z-index:39000}
#rehber-el{position:absolute;width:64px;height:96px;left:0;top:0;opacity:0;transition:transform .65s cubic-bezier(.4,0,.2,1),opacity .25s;filter:drop-shadow(0 6px 5px rgba(0,0,0,.35))}
#rehber-el img{display:block;width:100%;height:100%;transform-origin:20px 3px;transition:transform .15s;pointer-events:none;-webkit-user-drag:none}
#rehber-el.bas img{transform:scale(.88)}
.rehber-halka{position:absolute;width:56px;height:56px;margin:-28px 0 0 -28px;border-radius:50%;border:4px solid #FFD23F;animation:rehberHalka .7s ease-out forwards}
@keyframes rehberHalka{from{transform:scale(.3);opacity:1}to{transform:scale(1.6);opacity:0}}
#rehber-yazi{position:absolute;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:min(92vw,440px);padding:8px 14px 8px 10px;border-radius:16px;background:rgba(255,253,246,.96);border:2px solid #F2C14E;box-shadow:0 4px 12px rgba(0,0,0,.18);color:#5B2F1C;font:600 15px/1.3 "Arial Rounded MT Bold","Nunito","Segoe UI",system-ui,sans-serif;display:flex;align-items:center;gap:8px;opacity:0;transition:opacity .3s}
#rehber-yazi.var{opacity:1}
#rehber-yazi.ustte{bottom:auto;top:max(76px,calc(env(safe-area-inset-top) + 70px))}
#rehber-yazi img{height:30px;width:auto;flex:none}
.rehber-parla{animation:rehberParla 1.1s ease-in-out 2!important}
@keyframes rehberParla{0%,100%{box-shadow:0 0 0 0 rgba(255,210,63,0)}50%{box-shadow:0 0 0 8px rgba(255,210,63,.75)}}
.rehber-dugme{display:flex!important;align-items:center;justify-content:center;overflow:hidden}
.rehber-dugme img{height:80%;width:auto;max-width:90%;object-fit:contain;flex:none;pointer-events:none}
@media (prefers-reduced-motion:reduce){#rehber-el{transition:opacity .25s}.rehber-halka{animation:none;display:none}}`;
    document.head.appendChild(s);
  }
  let kok = null, el = null, yaziEl = null, sira = 0;
  function kur() {
    stil(); if (kok && document.body.contains(kok)) return;
    kok = document.createElement('div'); kok.id = 'rehber-kok';
    el = document.createElement('div'); el.id = 'rehber-el'; el.innerHTML = EL; kok.appendChild(el);
    yaziEl = document.createElement('div'); yaziEl.id = 'rehber-yazi'; kok.appendChild(yaziEl);
    document.body.appendChild(kok);
  }
  const gorunur = e => { if (!e || !e.isConnected) return false; const r = e.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight)) return false;
    const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > .05; };
  // 22 Aralık 2026 (bot denemesi): "Dinle…" yazısı dokunulacak hoparlörün, "Sonra ✓" yazısı ✓ düğmesinin, sesli sayfada yeşil okun üstüne geliyordu.
  // Yazı hedefi ya da bu düğmelerden birini örterse ekranda en az şey örten yüksekliğe taşınır; örtmüyorsa yeri değişmez.
  const KRITIK = '.hoparlor,.onay,.devam,.oynat,.dy';
  function yaziTasi(r) {
    const y0 = yaziEl.getBoundingClientRect(), H = y0.height;
    const kutular = s => [...document.querySelectorAll(s)].filter(gorunur).map(e => e.getBoundingClientRect());
    const alan = (t, b) => Math.max(0, Math.min(y0.right, b.right) - Math.max(y0.left, b.left)) * Math.max(0, Math.min(t + H, b.bottom) - Math.max(t, b.top));
    const kritik = [r, ...kutular(KRITIK)]; if (!kritik.some(b => alan(y0.top, b) > 0)) return;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const orta = [...kutular('button'), { left: x - UC.x, right: x + 44, top: y, bottom: y + 93 }], resim = kutular('.soru img');   // ikinci: elin kendisi
    const topla = (t, d) => d.reduce((n, b) => n + alan(t, b), 0);
    let iyi = y0.top, enAz = Infinity;
    for (let t = 70; t <= innerHeight - H - 14; t += 6) {
      const p = 8 * topla(t, kritik) + 2 * topla(t, orta) + topla(t, resim) + Math.abs(t - y0.top) * .5;
      if (p < enAz) { enAz = p; iyi = t; }
    }
    yaziEl.style.top = iyi + 'px'; yaziEl.style.bottom = 'auto';
  }
  function yaziGoster(y, r) {
    if (!y || !ayar().yazi) { yaziEl.classList.remove('var'); return; }
    yaziEl.style.top = yaziEl.style.bottom = '';
    yaziEl.classList.toggle('ustte', r.top + r.height / 2 > innerHeight * .55);   // hedef aşağıdaysa yazı üstte durur, hedefi örtmez
    yaziEl.innerHTML = EL + '<span></span>'; const sp = yaziEl.querySelector('span'); const [m, d] = yaziMetni(y); sp.textContent = m; sp.lang = d; sp.dir = 'auto';
    // 5 Aralık 2026 (ses ve görsel denetimi): B2 sesli sayfasında yazı ileri düğmesini (hedefin kendisini) örtüyordu; örterse öbür kenara geçer
    const y0 = yaziEl.getBoundingClientRect(), orter = b => b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top;
    if (orter(y0)) yaziEl.classList.toggle('ustte');
    yaziTasi(r);
    yaziEl.classList.add('var');
  }
  function elKoy(x, y) { el.style.transform = `translate(${x - UC.x}px,${y - UC.y}px)`; }
  // adimlar: [{hedef: () => Element, yazi: {tr, en}}]; ses: () => Promise (isteğe bağlı, ilk adımda çalar)
  // 30 Kasım 2026, kullanıcı: "kılavuz el işareti çocuk ekrana dokunana kadar kalsın. Eğer ilk birkaç saniyeyi kaçırırsa sorun yaşayabilir".
  // El adımları gösterdikten sonra kaybolmaz: çocuk ekranın herhangi bir yerine dokunana kadar adımları sırayla yinelemeye devam eder, yazı da kalır.
  // Dokununca el ve yazı kalkar (dokunuş yine işler: katman dokunmayı geçirir). Ekran değişirse (iptal) de kalkar. Söz yalnızca baştaki dokunuşta çalar.
  // 2 Aralık 2026, kullanıcı: "rehber yazılarını da seslendir". Adımın yazısında ses anahtarı varsa (yazi.ses, ör. 'rehber-tur1'), el o adıma ilk geldiğinde
  // Frankie yönergeyi İngilizce söyler (ARŞİVLER\SES ARŞİVİ\Bisco English Words sözleri\Frankie\rehber-*.m4a). Her gösterimde her yönerge bir kez söylenir;
  // el turları yinelerken susar. Ses, sayfanın verdiği işlevle çalar (sesAyarla): sayfanın ses açık/kapalı ayarına ve ses kanalına uyar. Veli yazısı kapalı olsa da söylenir.
  let soyleFn = null;
  function sesAyarla(fn) { soyleFn = typeof fn === 'function' ? fn : null; }
  // 2 Aralık 2026, deneyenlerin yorumu (kullanıcı iletti): "her yönergeden başta 1 kere söylesin (çok konuşuyor). feedbackler kalsın ama instructionlar
  // sadece 1 kere okunsun toplamda oyun ilk kez oynanırken". Her yönerge sesi bu cihazda yalnızca bir kez çalar (kayıtta yonergeSes); övgü ve "Try again" gibi
  // geri bildirimler bunun dışında. İstisna: çocuk ya da veli el (yardım) düğmesine basarsa yönerge yine söylenir.
  let elle = false;
  function birKez(anahtar) {
    if (!anahtar) return false; const k = oku(); k.yonergeSes = k.yonergeSes || {};
    if (k.yonergeSes[anahtar]) return false; k.yonergeSes[anahtar] = new Date().toLocaleDateString('sv'); yaz(k); return true;
  }
  // bu yönerge bu cihazda henüz söylenmedi mi? (kaydetmez; ör. "Let's go!" yönergeden önce söylenmesin diye)
  function bekliyor(anahtar) { return !!anahtar && !!soyleFn && !(oku().yonergeSes || {})[anahtar]; }
  // yönergeyi el olmadan, cihazda ilk kez söyler (sonra sessiz geçer); söz bitince çözülür
  function yonerge(anahtar) {
    if (!soyleFn || !birKez(anahtar)) return Promise.resolve();
    try { return Promise.resolve(soyleFn(anahtar)).catch(() => {}); } catch (e) { return Promise.resolve(); }
  }
  async function goster(adimlar, ses) {
    kur(); const no = ++sira; const soylendi = new Set(); const elleMi = elle; elle = false;
    const ilk = adimlar.map(a => a.hedef()).find(gorunur); if (!ilk) return false;
    let dokundu = false; const dinle = () => { dokundu = true; };
    document.addEventListener('pointerdown', dinle, true);
    const bitir = () => { document.removeEventListener('pointerdown', dinle, true); if (no === sira) { el.style.opacity = '0'; yaziEl.classList.remove('var'); } };
    const r0 = ilk.getBoundingClientRect();
    el.style.transition = 'none'; elKoy(Math.min(innerWidth - 40, r0.left + r0.width / 2 + 90), Math.min(innerHeight - 70, r0.top + r0.height / 2 + 120)); void el.offsetWidth;
    el.style.transition = ''; el.style.opacity = '.9';
    if (ses) ses();
    const durmali = () => no !== sira || dokundu;
    for (let tur = 0; tur < 60; tur++) {                                             // en çok ~3 dakika; sonra kendiliğinden kalkar
      let gosterildi = false;
      for (const a of adimlar) {
        if (durmali()) { bitir(); return no === sira; }
        const h = a.hedef(); if (!gorunur(h)) continue; gosterildi = true;
        const r = h.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        yaziGoster(a.yazi, r);
        elKoy(x, y); await bekle(700); if (durmali()) { bitir(); return no === sira; }
        const sk = a.yazi && a.yazi.ses; let sp = null;
        if (sk && soyleFn && !soylendi.has(sk) && (elleMi | birKez(sk))) { soylendi.add(sk); try { sp = Promise.resolve(soyleFn(sk)); } catch (e) { sp = null; } }
        el.classList.add('bas'); const hl = document.createElement('div'); hl.className = 'rehber-halka'; hl.style.left = x + 'px'; hl.style.top = y + 'px'; kok.appendChild(hl); setTimeout(() => hl.remove(), 800);
        h.classList.remove('rehber-parla'); void h.offsetWidth; h.classList.add('rehber-parla'); setTimeout(() => h.classList.remove('rehber-parla'), 2300);
        await bekle(220); el.classList.remove('bas'); await bekle(650);
        if (sp) { await Promise.race([sp.catch(() => {}), bekle(6000)]); if (durmali()) { bitir(); return no === sira; } }   // yönerge bitmeden sonraki adıma geçilmez
      }
      if (!gosterildi) break;                                                        // hedefler ekrandan gittiyse
      for (let i = 0; i < 8; i++) { if (durmali()) { bitir(); return no === sira; } await bekle(100); }   // turlar arasında kısa ara
    }
    bitir(); return no === sira;
  }
  function iptal() { sira++; if (el) el.style.opacity = '0'; if (yaziEl) yaziEl.classList.remove('var'); bostaDur(); }
  // dokunulmazsa sn saniye sonra gösterim (bir kez); ekrana dokunulunca sayaç yeniden başlar
  let bostaZ = null, bostaDinle = null;
  // engel (isteğe bağlı): true döndürdüğü sürece el çıkmaz, bekleme yeniden başlar (haritada açık pencere)
  function bosta(adimlar, sn, engel) {
    bostaDur(); if (ayar().mod === 'kapali') return;
    const kurZ = () => { clearTimeout(bostaZ); bostaZ = setTimeout(async () => { if (engel && engel()) return kurZ(); bostaDur(); await goster(adimlar); }, sn * 1000); };
    bostaDinle = () => kurZ(); document.addEventListener('pointerdown', bostaDinle, true); kurZ();
  }
  function bostaDur() { clearTimeout(bostaZ); bostaZ = null; if (bostaDinle) document.removeEventListener('pointerdown', bostaDinle, true); bostaDinle = null; }
  // Azalan yardım. bolge: oynanan bölge no; anahtar: ekran ya da soru türü; ilkMi: bu derste bu türün ilk sorusu mu.
  // Dönüş: 'goster' (baştan gösterim + bekleyince el), 'bosta' (yalnızca bekleyince el, sn saniye), null (yok)
  function karar(bolge, anahtar, ilkMi) {
    const a = ayar(); if (a.mod === 'kapali') return null;
    const k = oku(); const gorulmus = !!(k.rehberTur || {})[anahtar];
    if (a.mod === 'acik') return { tur: ilkMi ? 'goster' : 'bosta', sn: 4 };
    // 2 Aralık 2026, deneyenlerin yorumu (kullanıcı iletti): "el işareti çok fazla çıkıyor, sadece haritadaki ilk ve ikinci spotları gösterirken ve sadece
    // ilk öğretim ekranında çıksın". Otomatik el artık yalnızca: ilk sesli sayfa ('sayfa') ve haritanın ilk iki durağı ('harita-0', 'harita-1'), her biri bir kez.
    // Soru türlerinde, cümlelerde, bitiş ve hızlı turda otomatik el yok (yönergeleri ses bir kez söyler); el düğmesi her zaman çalışır. Eski azalan yardım
    // (1. tema hepsi, 2. tema daha az, 3. tema bekleyince) bununla kalktı.
    if (anahtar === 'sayfa' || anahtar === 'harita-0' || anahtar === 'harita-1') return gorulmus ? null : { tur: 'goster', sn: 4 };
    return null;
  }
  function gordu(anahtar) { const k = oku(); k.rehberTur = k.rehberTur || {}; if (!k.rehberTur[anahtar]) { k.rehberTur[anahtar] = new Date().toLocaleDateString('sv'); yaz(k); } }
  // yardım düğmesi (her ekranda aynı simge): basınca o ekranın gösterimi
  function dugme(sinif, fn) {
    stil(); const b = document.createElement('button'); b.className = (sinif || '') + ' rehber-dugme'; b.setAttribute('aria-label', 'Show me how'); b.type = 'button';
    b.innerHTML = EL; b.addEventListener('click', e => { e.stopPropagation(); elle = true; fn(); setTimeout(() => { elle = false; }, 0); }); return b;
  }
  // veli ayarı penceresi (haritadaki Veli düğmesi; veli kapısından sonra açılır): Otomatik / Hep açık / Kapalı, yazılar açık / kapalı
  function ayarAc() {
    stil();
    if (!document.getElementById('rehber-ayar-stil')) { const s = document.createElement('style'); s.id = 'rehber-ayar-stil'; s.textContent = `
.ra-ortu{position:fixed;inset:0;z-index:40500;display:grid;place-items:center;padding:16px;background:rgba(20,40,70,.55)}
.ra-kutu{width:min(100%,380px);background:#FFF8EA;border:4px solid #fff;border-radius:24px;box-shadow:0 10px 0 #E2B871,0 18px 40px rgba(0,0,0,.35);padding:18px 16px;color:#5B2F1C;font:15px/1.4 "Arial Rounded MT Bold","Nunito","Segoe UI",system-ui,sans-serif;display:flex;flex-direction:column;gap:10px}
.ra-kutu b{font-size:19px}.ra-kutu p{margin:0;font-size:13px;opacity:.8}
.ra-sec{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}
.ra-sec button{height:44px;border:0;border-radius:14px;font:inherit;font-weight:800;cursor:pointer;background:#EFE2C8;color:#8A6A44;box-shadow:0 3px 0 #D9C39A}
.ra-sec button.secili{background:#3DB46D;color:#fff;box-shadow:0 4px 0 #2A8A50}
.ra-sec button.genis{grid-column:1 / -1}
.ra-kapat{border:0;background:none;font:inherit;color:#5B2F1C;opacity:.7;cursor:pointer;padding:6px}`; document.head.appendChild(s); }
    const o = document.createElement('div'); o.className = 'ra-ortu';
    // yazılar seçilen ana dilde (ortak/arayuz-yazilari.js, 3 Aralık 2026)
    const Y = a => (window.BiscoDil && BiscoDil.yazi ? BiscoDil.yazi(a) : a), yon = window.BiscoDil && BiscoDil.yaziYonu ? BiscoDil.yaziYonu() : 'ltr';
    o.innerHTML = `<div class="ra-kutu" dir="${yon}"><b></b><p></p><div class="ra-sec"></div><button class="ra-kapat"></button></div>`;
    o.querySelector('b').textContent = Y('rehberBaslik'); o.querySelector('p').textContent = Y('rehberAciklama'); o.querySelector('.ra-kapat').textContent = Y('kapat');
    const sec = o.querySelector('.ra-sec');
    const ciz = () => { const a = ayar(); sec.innerHTML = '';
      for (const [m, ad] of [['oto', Y('otomatik')], ['acik', Y('hepAcik')], ['kapali', Y('kapali')]]) { const b = document.createElement('button'); b.textContent = ad; if (a.mod === m) b.className = 'secili'; b.onclick = () => { const k = oku(); k.rehber = m; yaz(k); ciz(); }; sec.appendChild(b); }
      const y = document.createElement('button'); y.className = 'genis' + (a.yazi ? ' secili' : ''); y.textContent = Y(a.yazi ? 'yazilarAcik' : 'yazilarKapali'); y.onclick = () => { const k = oku(); k.rehberYazi = !a.yazi; yaz(k); ciz(); }; sec.appendChild(y);
    };
    ciz(); o.querySelector('.ra-kapat').onclick = () => o.remove(); document.body.appendChild(o);
  }
  return { goster, iptal, bosta, bostaDur, karar, gordu, dugme, ayar, ayarAc, sesAyarla, yonerge, bekliyor, EL };
})();
