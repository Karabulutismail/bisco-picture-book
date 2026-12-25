// Bisco Picture Book: BISCO ENGLISH WORDS\ortak\dil.js kopyası (kopyala.ps1; kayıt anahtarı bisco-kitap). Elle düzeltilmez.
// Bisco English Words · okuma ve ana dil seçimi (29 Kasım 2026).
// Kullanıcı: "okuyorsa ana dili seç diye seçenek çıksın, sonra da yazılı etkinliklere anadil çevirisi olanları ekleriz".
// CLAUDE.md: uygulamada kolu "okuma biliyor musun?" sorusu seçer. Okuyan çocuk (yazılı kol) ardından ana dilini seçer.
// Seçim ders kaydına yazılır (bisco-words-ilerleme: mod 'yazisiz' | 'yazili', anaDil dil kodu). Veri cihazda kalır.
// BiscoEnglish ana dil listesi: aşağıdaki 26 dil (kullanıcı, 29 Kasım 2026: "Uygulamaya koyduğum 26 dil bizim anadil listemiz olsun artık").
// Eski projenin 21 dilinin hepsi (ar bn de es fa fr hi id it ja ko ms pl pt ru th uk ur uz vi zh) + tr, en, nl, az, kk.
// Çevirisi şimdilik yalnızca Türkçede var (ders verisindeki tr alanı); öteki diller doğrulanmış çeviri gelince CEVIRILI listesine eklenir.
// Ekranlar veli için: küçük Türkçe etiket + İngilizce. Dil adları kendi dillerinde yazılır. Bayrak kullanılmaz.
window.BiscoDil = (function () {
  'use strict';
  const KAYIT = 'bisco-kitap';
  const DILLER = [
    ['tr', 'Türkçe'], ['en', 'English'], ['de', 'Deutsch'], ['fr', 'Français'], ['es', 'Español'], ['pt', 'Português'],
    ['it', 'Italiano'], ['nl', 'Nederlands'], ['pl', 'Polski'], ['ru', 'Русский'], ['uk', 'Українська'], ['az', 'Azərbaycanca'],
    ['kk', 'Қазақша'], ['uz', 'Oʻzbekcha'], ['ar', 'العربية'], ['fa', 'فارسی'], ['ur', 'اردو'], ['hi', 'हिन्दी'],
    ['bn', 'বাংলা'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['vi', 'Tiếng Việt'], ['th', 'ไทย'],
    ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어']];
  const SAG_SOL = new Set(['ar', 'fa', 'ur']);
  // Çevirisi olan diller. Türkçe ders verisindeki 'tr' alanından gelir (500 kelime, Liste 4 kaynağı).
  // Başka bir dil eklenecekse çevirisi denetlenmiş dosya ceviriler/<kod>.js olarak konur (window.CEVIRI[kod] = {ses anahtarı: çeviri}) ve kodu buraya yazılır.
  const CEVIRILI = ['tr', 'de', 'fr', 'es', 'pt', 'it', 'nl', 'pl', 'ru', 'uk', 'az', 'kk', 'uz', 'ar', 'fa', 'ur', 'hi', 'bn', 'id', 'ms', 'vi', 'th', 'zh', 'ja', 'ko'];
  // 29 Kasım 2026: 24 dilin çevirisi Claude taslağı (ceviriler\kaynak\ceviri-yap.ps1); ana dili konuşan biri denetleyince buradan çıkarılır.
  // 12 Aralık 2026'dan beri dil listesinde "taslak" etiketi gösterilmiyor (kullanıcının kararı); liste yalnızca kayıt için.
  const TASLAK = new Set(['de', 'fr', 'es', 'pt', 'it', 'nl', 'pl', 'ru', 'uk', 'az', 'kk', 'uz', 'ar', 'fa', 'ur', 'hi', 'bn', 'id', 'ms', 'vi', 'th', 'zh', 'ja', 'ko']);
  const ceviriVar = kod => CEVIRILI.includes(kod);
  // kelimenin ana dildeki karşılığı; yoksa null. English seçilmişse çeviri gösterilmez.
  function ceviri(w, kod) {
    kod = kod || oku().anaDil; if (!kod || kod === 'en' || !w) return null;
    if (kod === 'tr') return w.tr || null;
    const C = window.CEVIRI && window.CEVIRI[kod]; return (C && C[w.s]) || null;
  }
  // çeviri dosyası daha yüklenmemişse true (Türkçe veride hazır, İngilizcede çeviri yok)
  function ceviriGerek(kod) { kod = kod || oku().anaDil; return !(!kod || kod === 'tr' || kod === 'en' || !ceviriVar(kod) || (window.CEVIRI && window.CEVIRI[kod])); }
  // seçilen dilin çeviri dosyası gerekiyorsa yüklenir
  function ceviriYukle(kod, kok) {
    return new Promise(res => {
      kod = kod || oku().anaDil; if (!ceviriGerek(kod)) return res();
      const s = document.createElement('script'); s.src = (kok || '../') + 'ceviriler/' + kod + '.js'; s.onload = s.onerror = () => res(); document.head.appendChild(s);
    });
  }
  function oku() { try { return JSON.parse(localStorage.getItem(KAYIT)) || {}; } catch (e) { return {}; } }
  function yaz(k) { try { localStorage.setItem(KAYIT, JSON.stringify(k)); } catch (e) {} }
  const ad = kod => (DILLER.find(d => d[0] === kod) || [kod, kod])[1];
  // veli için küçük arayüz yazıları (3 Aralık 2026, kullanıcı: "almancayı seçtim ama küçük yazı ile gelen açıklamalar hala türkçe"): ortak/arayuz-yazilari.js.
  // Dil: seçilen ana dil; seçilmemişse cihazın dili (listedeyse); o da yoksa İngilizce.
  const cihazDili = () => String(navigator.language || '').toLowerCase().split('-')[0];
  function arayuzDili() {
    const A = window.BISCO_ARAYUZ || {}, d = oku().anaDil;
    if (d && A[d]) return d;
    const n = cihazDili();
    return A[n] ? n : A.en ? 'en' : 'tr';
  }
  function yazi(anahtar, degerler) {
    const A = window.BISCO_ARAYUZ || {}, d = arayuzDili();
    let s = (A[d] && A[d][anahtar]) || (A.en && A.en[anahtar]) || (A.tr && A.tr[anahtar]) || '';
    if (degerler) s = s.replace(/\{(\w+)\}/g, (m, k) => (k in degerler ? degerler[k] : m));
    return s;
  }
  // belirli bir dilin yazısı (dil seçicide her dilin kendi notu); o dilde yoksa İngilizcesi
  const yaziDilde = (anahtar, kod) => { const A = window.BISCO_ARAYUZ || {}; return (A[kod] && A[kod][anahtar]) || (A.en && A.en[anahtar]) || ''; };
  const sayiYazi = n => (yazi('sayilar').split('|')[n - 1]) || String(n);
  const yaziYonu = () => (SAG_SOL.has(arayuzDili()) ? 'rtl' : 'ltr');
  // stiller bir kez eklenir
  function stil() {
    if (document.getElementById('bisco-dil-stil')) return;
    const s = document.createElement('style'); s.id = 'bisco-dil-stil';
    s.textContent = `
.bd-ortu{position:fixed;inset:0;z-index:40000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(20,40,70,.55);backdrop-filter:blur(3px);animation:bdGir .25s ease-out}
@keyframes bdGir{from{opacity:0}to{opacity:1}}
.bd-kutu{width:min(100%,440px);max-height:calc(100% - 20px);display:flex;flex-direction:column;background:#FFF8EA;border:4px solid #fff;border-radius:28px;box-shadow:0 10px 0 #E2B871,0 18px 40px rgba(0,0,0,.35);padding:18px 16px 16px;font-family:"Arial Rounded MT Bold","Nunito","Segoe UI",system-ui,sans-serif;color:#5B2F1C;animation:bdKutu .35s cubic-bezier(.3,1.5,.5,1)}
@keyframes bdKutu{from{transform:scale(.8)}to{transform:none}}
.bd-baslik{display:flex;align-items:center;gap:10px;justify-content:center;margin:0 0 4px}
.bd-baslik svg{width:40px;height:40px;flex:none}
.bd-baslik b{font-size:21px}
.bd-alt{text-align:center;font-size:13px;opacity:.7;margin:0 0 14px}
.bd-iki{display:flex;gap:12px}
.bd-kart{flex:1;border:3px solid transparent;border-radius:22px;background:#fff;box-shadow:0 6px 0 #E8C98F;padding:16px 8px 12px;display:flex;flex-direction:column;align-items:center;gap:8px;cursor:pointer;font:inherit;color:inherit;-webkit-tap-highlight-color:transparent}
.bd-kart:active{transform:translateY(4px);box-shadow:0 2px 0 #E8C98F}
.bd-kart .bd-simge{height:64px;display:flex;align-items:center;justify-content:center;gap:4px;font-size:44px;font-weight:900;color:#3C8DDE}
.bd-kart .bd-simge svg{width:48px;height:48px}
.bd-kart small{font-size:13px;opacity:.75}
.bd-kart .bd-ad{font-size:15px;line-height:1.2;text-align:center}
.bd-kart .bd-acik{font-size:12.5px;line-height:1.4;opacity:.8;text-align:center;padding:0 2px}
.bd-ing{margin:-2px 0 12px;font-size:12px}
.bd-not{text-align:center;font-size:12.5px;opacity:.7;margin:14px 4px 0}
.bd-baslik b{text-align:center;line-height:1.2}
.bd-kutu{overflow-y:auto;-webkit-overflow-scrolling:touch}
.bd-liste{overflow-y:auto;display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:max-content;align-content:start;gap:8px;padding:2px 2px 6px;-webkit-overflow-scrolling:touch}
.bd-dil{border:3px solid transparent;border-radius:16px;background:#fff;box-shadow:0 4px 0 #E8C98F;padding:12px 8px;font:inherit;font-size:17px;color:inherit;cursor:pointer;min-height:52px}
.bd-dil.secili{border-color:#3FBF2A;background:#F0FFE9}
.bd-dil small{display:block;font-size:11px;opacity:.6;margin-top:2px}
.bd-dil.yok{opacity:.8}
.bd-dil:active{transform:translateY(3px);box-shadow:0 1px 0 #E8C98F}
.bd-yok{margin-top:10px;border:3px solid transparent;border-radius:16px;background:#F3E3C3;padding:9px 10px;font:inherit;font-size:15px;color:inherit;cursor:pointer;flex:none}
.bd-yok.secili{border-color:#3FBF2A;background:#F0FFE9}
.bd-yok small{display:block;font-size:12px;opacity:.7;margin-top:1px}
.bd-kapat{margin-top:12px;align-self:center;border:0;background:none;color:#5B2F1C;opacity:.6;font:inherit;font-size:14px;cursor:pointer;padding:6px 12px}`;
    document.head.appendChild(s);
  }
  function kutu() {
    stil();
    const o = document.createElement('div'); o.className = 'bd-ortu';
    const k = document.createElement('div'); k.className = 'bd-kutu'; o.appendChild(k);
    document.body.appendChild(o); return { o, k };
  }
  const KITAP = '<svg viewBox="0 0 48 48"><path d="M6 10c7-3 13-2 18 2v28c-5-4-11-5-18-2z" fill="#FFD23F" stroke="#5B2F1C" stroke-width="2.6" stroke-linejoin="round"/><path d="M42 10c-7-3-13-2-18 2v28c5-4 11-5 18-2z" fill="#7CC6F2" stroke="#5B2F1C" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  const KURE = '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#7CC6F2" stroke="#5B2F1C" stroke-width="2.6"/><path d="M12 14c5 2 6 6 4 9s1 6 4 7M30 7c-2 4 0 7 4 8s5 6 3 10M22 42c1-4 5-5 8-3" fill="none" stroke="#3FA24A" stroke-width="4" stroke-linecap="round"/></svg>';
  const RESIM = '<svg viewBox="0 0 48 48"><rect x="5" y="9" width="38" height="30" rx="5" fill="#fff" stroke="#5B2F1C" stroke-width="2.6"/><circle cx="17" cy="19" r="4" fill="#FFD23F"/><path d="M8 36l11-11 8 8 5-5 9 8" fill="#7BC86C" stroke="#5B2F1C" stroke-width="2.2" stroke-linejoin="round"/></svg>';
  const SES = '<svg viewBox="0 0 48 48"><path d="M8 18h8l10-8v28l-10-8H8z" fill="#FFD23F" stroke="#5B2F1C" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 17q5 7 0 14M37 12q9 12 0 24" fill="none" stroke="#5B2F1C" stroke-width="2.6" stroke-linecap="round"/></svg>';
  // Okuma sorusu: sonuç 'yazisiz' ya da 'yazili'. cb(mod, anaDil)
  // 3 Aralık 2026, kullanıcı: "önce anadil seçimi gelsin ondan sonra yazı olsun mu sorusu gelsin ki veli kendi anadilinde ne seçtiğini anlasın ingilizce
  // bilmese bile". Ana dil seçilmemişse önce o sorulur (her iki kolda; veli yazıları da bu dilde), sonra yazılış sorusu seçilen dilde açıklamayla gelir.
  function okumaSor(cb, kapatilabilir) {
    if (!oku().anaDil) return dilSec(() => yazilisSor(cb, kapatilabilir), false);
    yazilisSor(cb, kapatilabilir);
  }
  function yazilisSor(cb, kapatilabilir) {
    const { o, k } = kutu();
    // 2 Aralık 2026, kullanıcı: "'çocuğunuz okuyor mu' değil de, 'yazılışını da öğrensin mi' diye soralım". Seçenekler ve kayıt (yazisiz / yazili) aynı.
    const yon = yaziYonu();
    // 4 Aralık 2026, kullanıcı: "'Learn The spelling too' da, anadilde yazsın ve çok güzel bir açıklama olsun orada" → başlık ana dilde (İngilizcesi
    // küçük, altında), her seçeneğin altında kime uygun olduğu ve neyi değiştirdiği, en altta "Ayarlardan değiştirilebilir" notu.
    const ing = arayuzDili() === 'en' ? '' : `<p class="bd-alt bd-ing" dir="ltr" lang="en">Learn the spelling too?</p>`;
    k.innerHTML = `<div class="bd-baslik" dir="${yon}">${KITAP}<b>${yazi('yazilisSoru')}</b></div>${ing}
      <div class="bd-iki"><button class="bd-kart" data-m="yazisiz" aria-label="Pictures and sounds"><span class="bd-simge">${RESIM}${SES}</span><b class="bd-ad" dir="${yon}">${yazi('hayirResimSes')}</b><span class="bd-acik" dir="${yon}">${yazi('resimSesAciklama')}</span></button>
      <button class="bd-kart" data-m="yazili" aria-label="With spelling"><span class="bd-simge">Abc</span><b class="bd-ad" dir="${yon}">${yazi('evetYazilisiyla')}</b><span class="bd-acik" dir="${yon}">${yazi('yazilisAciklama')}</span></button></div>
      <p class="bd-not" dir="${yon}">${yazi('yazilisSonradan')}</p>` +
      (kapatilabilir ? `<button class="bd-kapat">${yazi('kapat')}</button>` : '');
    k.querySelectorAll('.bd-kart').forEach(b => b.addEventListener('click', () => {
      const m = b.dataset.m, kay = oku(); kay.mod = m; yaz(kay); o.remove();
      if (m === 'yazili' && !kay.anaDil) dilSec(d => cb && cb(m, d), false); else cb && cb(m, kay.anaDil || null);
    }));
    const kp = k.querySelector('.bd-kapat'); if (kp) kp.addEventListener('click', () => o.remove());
  }
  // Ana dil seçimi. cb(dilKodu)
  function dilSec(cb, kapatilabilir) {
    const { o, k } = kutu(), simdiki = oku().anaDil;
    k.innerHTML = `<div class="bd-baslik">${KURE}<b dir="${yaziYonu()}">${yazi('anaDil')}</b></div>` +
      (arayuzDili() === 'en' ? '' : '<p class="bd-alt bd-ing" dir="ltr" lang="en">Your language</p>') +
      `<p class="bd-alt" dir="${yaziYonu()}">${yazi('dilSecNot')}</p><div class="bd-liste"></div><button class="bd-yok${simdiki === 'en' ? ' secili' : ''}" lang="en" dir="ltr">My language is not here<small>Continue without translation</small></button>` +
      (kapatilabilir ? `<button class="bd-kapat">${yazi('kapat')}</button>` : '');
    const liste = k.querySelector('.bd-liste');
    // 29 Kasım 2026: English seçicide yok (kullanıcı: "your lang kısmından english seçeneğini kaldıralım, kullanıcı bunu hedef dil olarak düşünebilir").
    // DILLER'de kalır (ad() ve eski kayıtlar için); seçicide 25 dil görünür.
    // 22 Aralık 2026 (yabancı veli denemesi): seçili dil, seçim yoksa telefonun dili en üstte ve yeşil çerçeveli (Alman veli önce "Türkçe" görüyordu).
    // Dili listede olmayan veli alttaki düğmeyle geçer; kayıtta anaDil 'en' olur: çeviri gösterilmez, veli yazıları İngilizcedir. Düğmede "English" yazmaz.
    const one = simdiki || cihazDili();
    const sec = kod => { const kay = oku(); kay.anaDil = kod; yaz(kay); o.remove(); cb && cb(kod); };
    k.querySelector('.bd-yok').addEventListener('click', () => sec('en'));
    DILLER.filter(([kod]) => kod !== 'en').sort((a, b) => (b[0] === one) - (a[0] === one)).forEach(([kod, isim]) => {
      const b = document.createElement('button'); b.className = 'bd-dil' + (kod === one ? ' secili' : '') + (ceviriVar(kod) || kod === 'en' ? '' : ' yok'); b.lang = kod;
      // 13 Aralık 2026, kullanıcı: "dil seçiminde her dilin altındaki küçük açıklama o dilde olsun" (önceden arayüz dilindeydi)
      b.textContent = isim; const not = document.createElement('small'); not.lang = kod; not.dir = SAG_SOL.has(kod) ? 'rtl' : 'ltr';
      // 12 Aralık 2026, kullanıcı: "taslak çevirilerin etiketini kaldır". Taslak diller de "✓ çeviri hazır" görünür; hangilerinin denetlenmediği TASLAK'ta kayıtlı kalır.
      not.textContent = yaziDilde(kod === 'en' ? 'ceviriYok' : ceviriVar(kod) ? 'ceviriHazir' : 'yakinda', kod); b.appendChild(not);
      if (SAG_SOL.has(kod)) b.dir = 'rtl';
      b.addEventListener('click', () => sec(kod));
      liste.appendChild(b);
    });
    const kp = k.querySelector('.bd-kapat'); if (kp) kp.addEventListener('click', () => o.remove());
  }
  return { DILLER, ad, okumaSor, dilSec, yazi, sayiYazi, arayuzDili, yaziYonu, ceviri, ceviriYukle, ceviriGerek, ceviriVar, taslak: kod => TASLAK.has(kod), sagSol: kod => SAG_SOL.has(kod), secildi: () => { const k = oku(); return k.mod === 'yazili' || k.mod === 'yazisiz'; } };
})();
