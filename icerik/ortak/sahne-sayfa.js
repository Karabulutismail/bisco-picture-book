// Bisco sesli sayfa sahnesi: ortak kod (10 Aralık 2026).
// Kullanıcı: "biscoenglish ilk çalışma sayfalarımız aynı zamanda bizim picture book umuzu oluşturan 100 sayfamız olacak".
// Bisco English Words'ün sesli sayfası (ders\index.html, sayfaAc) ve Bisco Picture Book (PICTURE BOOK APP\UYGULAMA\index.html) sahneyi
// bu dosyayla çizer; görünüşü ortak\sahne-sayfa.css'tedir. Kitap ikisinin kopyasını kullanır (kopyala.ps1 icerik\ortak\'a kopyalar).
// Sahne, nokta, işaret ya da büyüteç kuralı değişince yalnızca bu iki dosya değişir; kitap kopyala.ps1 ile eşitlenir.
// Aşağıdaki tarihli kararlar ders\index.html'den buraya taşındı (önceki yeri sayfaAc ve buyutecKur).
// Sahne verisi: gorseller\sayfalar\sahneler.js (window.SAHNE_VERI). Bir bölge: { resim, noktalar: { anahtar: [x, y, işaretX, işaretY, çerçeveEn, çerçeveBoy] },
// boyut (dokunma alanı, resim eninin %'si; yoksa 13), isaret (işaret büyüklüğü katsayısı), mercekler [...], dikdortgen [anahtarlar] }.
(function () {
  'use strict';
  // 5 Aralık 2026 (ses ve görsel denetimi, Colors sayfası): dinlenen işaret rastgele renge dönüyordu (kırmızı kovada mor); renk kelimesinde kendi rengini alır
  const KELIME_RENGI = { red: '#E53935', blue: '#1E88E5', yellow: '#FDD835', green: '#43A047', orange: '#FB8C00', purple: '#8E24AA', pink: '#F48FB1', brown: '#8D5A2B', black: '#222222', white: '#F5F5F5', gray: '#9E9E9E', grey: '#9E9E9E' };
  const SES_RENK = ['#9C6ADE', '#4FA3E8', '#F29B38', '#E8557A', '#3DB46D'];
  function el(etiket, sinif) { const e = document.createElement(etiket); if (sinif) e.className = sinif; return e; }

  // 9 Aralık 2026, kullanıcı (28. sayfa): "en alttaki yazılar benim ekranıma sığmıyor". Çalan noktanın yazısı
  // resmin dışına taşıyorsa (alttaki ya da kenardaki nesneler) resmin içine kaydırılır.
  function yaziSigdir(nokta) {
    const ny = nokta && nokta.querySelector('.nokta-yazi'), kap = nokta && nokta.parentElement; if (!ny || !kap) return;
    ny.style.transform = '';
    const y = ny.getBoundingClientRect(), k = kap.getBoundingClientRect(), pay = 8;   // köşe yuvarlağı yazıyı kesmesin
    let dx = 0, dy = 0;
    if (y.bottom > k.bottom - pay) dy = (k.bottom - pay) - y.bottom;
    if (y.top + dy < k.top + pay) dy = (k.top + pay) - y.top;
    if (y.right > k.right - pay) dx = (k.right - pay) - y.right;
    if (y.left + dx < k.left + pay) dx = (k.left + pay) - y.left;
    if (dx || dy) ny.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
  }

  // 3 Aralık 2026: küçük nesne için büyüteç (BiscoCousin'in boynundaki gibi turuncu çerçeveli).
  // bu = { kaynak: [x, y], yer: [x, y], cap, olcek, kelimeler }: kaynağın çevresi olcek kat büyütülüp yer'deki camda görünür;
  // asıl yerdeki turuncu halka camda görünen alanın kendisidir (çapı cap / olcek).
  function buyutecKur(cerceve, rsm, bu, oranAl, yuklenince) {
    const n = bu.kaynak, k = bu.olcek || 4, c = bu.cap || 28, NS = 'http://www.w3.org/2000/svg', hc = Math.max(c / k, 5);
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'buyutec-cizgi');
    const alt = document.createElementNS(NS, 'line'), ust = document.createElementNS(NS, 'line');
    alt.setAttribute('class', 'alt'); svg.append(alt, ust);
    const halka = el('div', 'buyutec-halka'); halka.style.left = n[0] + '%'; halka.style.top = n[1] + '%'; halka.style.width = hc + '%';
    const b = el('div', 'buyutec'); b.style.left = bu.yer[0] + '%'; b.style.top = bu.yer[1] + '%'; b.style.width = c + '%';
    const cam = el('div', 'buyutec-cam'); cam.style.backgroundImage = `url("${rsm.src}")`;
    cam.style.backgroundSize = (k / c * 10000) + '% auto';                       // büyütülen resmin eni = k × çerçeve eni
    b.append(el('div', 'buyutec-sap'), cam); cerceve.append(svg, halka, b);
    yuklenince(() => {
      const o = oranAl(), cf = c / 100, sx = n[0] / 100, sy = n[1] / 100;
      // nesnenin noktası camın ortasına gelsin: background-position yüzdesi = (cam/2 − nokta × büyük) / (cam − büyük)
      cam.style.backgroundPosition = ((cf / 2 - sx * k) / (cf - k) * 100) + '% ' + ((cf / 2 - sy * k * o) / (cf - k * o) * 100) + '%';
      svg.setAttribute('viewBox', `0 0 100 ${100 * o}`);
      const S = [n[0], n[1] * o], M = [bu.yer[0], bu.yer[1] * o], dx = M[0] - S[0], dy = M[1] - S[1], u = Math.hypot(dx, dy) || 1, yx = dx / u, yy = dy / u;
      const bas = [S[0] + yx * hc / 2, S[1] + yy * hc / 2], son = [M[0] - yx * (c / 2 + 0.5), M[1] - yy * (c / 2 + 0.5)];
      for (const l of [alt, ust]) { l.setAttribute('x1', bas[0]); l.setAttribute('y1', bas[1]); l.setAttribute('x2', son[0]); l.setAttribute('y2', son[1]); }
      b.style.setProperty('--aci', (bu.sap != null ? bu.sap : Math.atan2(yy, yx) * 180 / Math.PI) + 'deg');   // sap, nesnenin ters yönünde (sap: elle açı, 0 = sağ, 90 = aşağı)
    });
  }

  // Sahneyi kagit'in içine çizer; her kelimenin dokunma düğmesini (kelimeler sırasıyla) döndürür.
  // ayar = { kok: sahne resimlerinin klasörü (sonu /), yazili: okuyan çocuk mu, ceviriEkle(kap, w): ana dil çevirisi, dokun(e, w, i): dokununca }
  function kur(kagit, sh, kelimeler, ayar) {
    // sahne resmi: temanın 10 kelimesi tek resimde; her kelimenin noktasına dokununca kelime söylenir ve çerçeve yanıp söner; yazılı modda küçük etiketler
    kagit.classList.add('sahneli');
    const cerceve = el('div', 'sahne-cerceve'); kagit.appendChild(cerceve);
    if (sh.isaret) cerceve.style.setProperty('--isaret-olcek', sh.isaret);   // 3 Aralık 2026: sahneye göre işaret büyüklüğü (11: "boyut bir tık büyüyebilir")
    const rsm = new Image(); rsm.alt = ''; rsm.draggable = false; rsm.src = encodeURI(ayar.kok + sh.resim); cerceve.appendChild(rsm);
    const oranAl = () => rsm.naturalWidth ? rsm.naturalHeight / rsm.naturalWidth : 1376 / 768;   // resmin boyu / eni
    const yuklenince = f => { if (rsm.complete && rsm.naturalWidth) f(); else rsm.addEventListener('load', f); };
    // 9 Aralık 2026 (kaydırmasız sayfa; kullanıcı: "telefon ekranı ile uyumuna bak, kişi kaydırmak zorunda kalmasın"): sahnenin eni,
    // boyu kalan alana sığacak kadar; noktalar ve mercekler yüzde olduğu için birlikte küçülür
    const sahneSigdir = () => { const en = kagit.clientWidth, boy = kagit.clientHeight; if (en && boy) cerceve.style.width = Math.floor(Math.min(en, boy / oranAl())) + 'px'; };
    sahneSigdir(); yuklenince(sahneSigdir);
    if (window.ResizeObserver) new ResizeObserver(sahneSigdir).observe(kagit);
    // 3 Aralık 2026, kullanıcı (12. tema, toe): "ekranda boş bir alanda biscocousinin boynundaki gibi turuncu çerçeveli bir magnifier içinde
    // o küçük objeleri gösterebiliriz ve nereye ait olduklarını da belli edebiliriz"; "finger ve hand de yukarıda tek mercek içinde olabilir".
    // sh.mercekler = [{ kaynak, yer, cap, olcek, boyut, kelimeler }]. Tek kelimeli mercekte dokunma alanı camın tamamı; çok kelimelide
    // her kelimenin noktası ([x, y], asıl resimde) cama taşınır ve `boyut` çapında dokunma alanı olur.
    const mercekler = sh.mercekler || [];
    mercekler.forEach(m => buyutecKur(cerceve, rsm, m, oranAl, yuklenince));
    const etiketler = kelimeler.map((w, i) => {
      const n = sh.noktalar[w.s] || [50, 50];
      const mk = mercekler.find(m => m.kelimeler.includes(w.s)), tek = mk && mk.kelimeler.length === 1;
      const yer = !mk ? n : tek ? mk.yer : [mk.yer[0] + (n[0] - mk.kaynak[0]) * mk.olcek, mk.yer[1] + (n[1] - mk.kaynak[1]) * mk.olcek];
      const gen = !mk ? (sh.boyut || 13) : tek ? mk.cap : (mk.boyut || 12);
      const e = el('button', 'nokta' + (mk ? ' nokta-buyutec' : '')); e.style.left = yer[0] + '%'; e.style.top = yer[1] + '%'; e.setAttribute('aria-label', 'word');
      // 5. ve 6. değer: çalarken yanıp sönen sarı kesik çerçevenin eni ve boyu (resim eninin yüzdesi); genel kelimede (garden, body) bütün alanı sarar
      const cEn = !mk && n.length > 4 ? n[4] : gen, cBoy = !mk && n.length > 5 ? n[5] : cEn;
      if (mk || sh.boyut || n.length > 4) e.style.width = cEn + '%';
      if (cBoy !== cEn) { e.style.aspectRatio = cEn + ' / ' + cBoy; e.style.borderRadius = '50%'; }
      // 10 Aralık 2026, kullanıcı (46. tema mevsimler): "mevsim isimlerinde sarı çizgi o mevsimin tamamını içeren dikdörtgen sarı çizgi olsun"
      if (!mk && (sh.dikdortgen || []).includes(w.s)) { e.classList.add('kutu'); e.style.borderRadius = ''; }
      e.style.setProperty('--renk', KELIME_RENGI[(w.en || '').toLowerCase()] || SES_RENK[i % SES_RENK.length]);
      // 3 Aralık 2026, kullanıcı (11. tema): "noktaların hayvanların üzerinde olması onları kapatabiliyor. Yanlarına almaya çalışalım."
      // Noktanın 3. ve 4. değeri verilirse görünen işaret oraya (resmin yüzdesi, son konum) konur; dokunma alanı nesnenin üstünde kalır.
      const isaret = el('span', 'isaret'); e.appendChild(isaret);
      if (n.length > 3) yuklenince(() => {
        isaret.style.left = (50 + (n[2] - yer[0]) / cEn * 100) + '%'; isaret.style.top = (50 + (n[3] - yer[1]) * oranAl() / cBoy * 100) + '%';
      });
      // yazılı modda kelime, yalnızca dokunulan ya da okunan noktada görünür (hepsi birden üst üste biniyordu); çeviri hep görünür (soru değil)
      // 20 Aralık 2026 (okuma desteği): İngilizce yazı ayrı span.oku içinde (data-oku); Words'te söylenirken soldan sağa boyanır, çeviri boyanmaz
      if (ayar.yazili) { const ny = el('span', 'nokta-yazi'), oy = el('span', 'oku'); oy.textContent = w.en; oy.dataset.oku = w.s; ny.appendChild(oy); if (ayar.ceviriEkle) ayar.ceviriEkle(ny, w); e.appendChild(ny); }
      cerceve.appendChild(e);
      e.addEventListener('click', () => (kagit._bul || ayar.dokun)(e, w, i));   // "Bul ve dokun" sürerken dokunuşu oyun alır
      return e;
    });
    return etiketler;
  }

  // ---------- Bul ve dokun (10 Aralık 2026, deneme) ----------
  // Kullanıcı: "sesli öğretim sayfamıza etkinlikler eklesek sence çok sıkıcı ve uzun olur mu" → öneri kabul edildi ("önerilerin mantıklı, deneyelim"):
  // tek tür etkinlik, 3 soru (yarım dakika kadar), kendiliğinden başlamaz (sayfa gezildikten sonra çıkan düğmeyle), cezasız; konuşma ve sürükleme yok.
  // Akış: yönerge ("Listen and find it in the picture.", cihazda bir kez) → kelime söylenir → çocuk sahnede işarete dokunur.
  // Doğru: çerçeve yeşil yanar, tını, sıradaki kelime. Yanlış: dokunulan nesnenin adı söylenir (o da öğretir), sonra aranan kelime yinelenir;
  // ikinci yanlışta aranan işaret hafifçe parlar (ipucu). Bitince sahne yeniden serbest gezilir.
  // ayar = { soru: 3, soyle(w): Promise, yonerge(): Promise, dogru(e, w), yanlis(e, w), bitti(): Promise, bekle(ms): Promise }
  // Döner: Promise (true: bitti, false: yarıda kaldı). kagit._bulIptal() oyunu keser.
  function bul(kagit, etiketler, kelimeler, ayar) {
    const bekle = ayar.bekle || (ms => new Promise(r => setTimeout(r, ms)));
    const n = Math.min(ayar.soru || 3, kelimeler.length);
    const sira = kelimeler.map((w, i) => i).sort(() => Math.random() - 0.5).slice(0, n);
    return new Promise(res => {
      let k = 0, hata = 0, kilit = true, bitti = false;
      const canli = () => !bitti && kagit.isConnected;
      const kapat = tam => {
        if (bitti) return; bitti = true; kagit._bul = null; kagit._bulIptal = null; kagit.classList.remove('bul-kipi');
        etiketler.forEach(e => e.classList.remove('bul-ipucu', 'bul-dogru')); res(tam);
      };
      const sor = () => { if (!canli()) return kapat(false); hata = 0; kilit = false; ayar.soyle(kelimeler[sira[k]]); };
      kagit._bulIptal = () => kapat(false);
      kagit.classList.add('bul-kipi');
      kagit._bul = async (e, w, i) => {
        if (kilit || !canli()) return;
        const h = sira[k]; kilit = true;
        if (i === h) {
          etiketler[h].classList.remove('bul-ipucu'); e.classList.add('bul-dogru'); if (ayar.dogru) ayar.dogru(e, w);
          await bekle(900); if (!canli()) return kapat(false); e.classList.remove('bul-dogru');
          if (++k >= n) { if (ayar.bitti) await ayar.bitti(); return kapat(true); }
          await bekle(250); return sor();
        }
        hata++; if (ayar.yanlis) ayar.yanlis(e, w);
        await ayar.soyle(w); if (!canli()) return kapat(false);           // dokunduğu şeyin adı
        await bekle(350); if (!canli()) return kapat(false);
        if (hata >= 2) etiketler[h].classList.add('bul-ipucu');
        kilit = false; ayar.soyle(kelimeler[h]);                          // aranan kelime yeniden
      };
      (async () => { if (ayar.yonerge) await ayar.yonerge(); if (canli()) { await bekle(200); sor(); } })();
    });
  }

  window.BiscoSahne = { kur, bul, yaziSigdir, KELIME_RENGI, SES_RENK };
})();
