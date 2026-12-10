// Bisco konuşma: mikrofon ve cihazda konuşma tanıma (Vosk). Ortak modül (10 Aralık 2026).
// Kod Bisco English Words ders\index.html'deki konuşma durağından (mikrofonAc, tanimaYukle, tanimaBagla, hizliYokla, taniDinle, dinle, tabanOlc)
// buraya alındı; ayar geçmişi ve kullanıcı notları aşağıda aynen duruyor. İlk kullanan Bisco Picture Book (kitap, "Söyle" adımı).
// Words şimdilik ders\index.html'deki kendi kopyasını kullanıyor; bir sonraki değişiklikte o da buna geçmeli (iki kopya ayrı gelişmesin).
//
// 2 Aralık 2026, kullanıcı: "cihazda tanımayı dene". vosk-browser 0.0.8 (Apache-2.0) + vosk-model-small-en-us-0.15; kaynak ve sağlama:
// ARŞİVLER\ARAÇ ARŞİVİ\KONUŞMA TANIMA (Vosk). Tanıma telefonun içinde (WebAssembly, ayrı işçi) yapılır: ses kaydedilmez, hiçbir sunucuya gönderilmez.
// Model (41 MB) yalnızca konuşma ekranı açılınca iner. Dilbilgisi: yalnızca o ekranın kelimeleri + [unk]. Model, söyleneni bu kelimelerden en yakınına
// eşler; aksanlı ya da yarım söyleyiş de kabul edilir, başka bir kelime söylenirse kabul edilmez. Kısmi sonuçlara bakılmaz, yalnızca kesin sonuç sayılır.
// Model yüklenemezse ya da hazır değilse ses düzeyi yolu (dinle) kullanılır.
//
// API: window.BiscoKonus
//   ac(sureMs) → Promise<bool>     mikrofonu açar (izin sorusu cevapsız kalırsa sureMs sonra false)
//   kapat()                         mikrofonu ve tanıyıcıyı kapatır
//   modelYukle(kok) → Promise<model|null>   kok: vosk.js ve model-en-small.tar.gz'nin klasörü (sayfaya göre)
//   hazir() → bool                  model inmiş mi
//   bagla(sozler) → bool            tanıyıcıyı mikrofona bağlar (dilbilgisi: sozler + [unk])
//   coz()                           tanıyıcıyı ayırır (dilbilgisi değişecekse)
//   soz(w) → 'ice cream'            kelimenin tanıma biçimi
//   taniDinle(ms, canli, hedef, gosterge) → Promise<bool>   hedef söylenirse true
//   dinle(ms, canli, gosterge, taban) → Promise<bool>       yalnızca ses düzeyi (ne söylendiğini anlamaz)
//   tabanOlc(ms) → Promise<number|null>                     bekler; mikrofon açıksa ortam gürültüsünü ölçer
//   canli: () => bool, false olunca dinleme biter (ekrandan çıkıldı)
(function () {
  'use strict';
  const bekle = ms => new Promise(r => setTimeout(r, ms));
  const Mikrofon = { akis: null, ac: null, an: null, kaynak: null, buf: null };
  const Tanima = { model: null, yukle: null, rec: null, dugum: null, sifir: null, dinliyor: false, isle: null, kayit: null };

  // izin sorusu cevapsız kalırsa (ya da tarayıcı engellerse) en çok `sure` ms beklenir, sonra mikrofonsuz sürer; geç gelen izin kapatılır
  async function ac(sure) {
    if (Mikrofon.an) return true;
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return false;
      let gec = false;
      // 2 Aralık 2026, kullanıcı telefonda: "konuşan sesi çok çıkıyor, telefon sesini minimuma getirdim ama yine de çok yüksek" ve "tüm cevaplarımı doğru saydı".
      // Yankı engelleme açıkken Android tarayıcısı sesi "görüşme" moduna alabiliyor; otomatik kazanç da ortam gürültüsünü büyütüyordu. Üçü kapalı: ham ses düzeyi.
      const istek = navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
      const akis = await Promise.race([istek, bekle(sure || 8000).then(() => null)]);
      if (!akis) { gec = true; istek.then(a => { if (gec) a.getTracks().forEach(t => t.stop()); }).catch(() => { }); return false; }
      const Ctx = window.AudioContext || window.webkitAudioContext, ac = new Ctx();
      const an = ac.createAnalyser(); an.fftSize = 1024; const kaynak = ac.createMediaStreamSource(akis); kaynak.connect(an);   // yalnızca ölçer: hoparlöre bağlanmaz, kaydedilmez
      Object.assign(Mikrofon, { akis, ac, an, kaynak, buf: new Float32Array(an.fftSize) }); return true;
    } catch (e) { return false; }
  }
  function kapat() {
    coz();
    try { if (Mikrofon.akis) Mikrofon.akis.getTracks().forEach(t => t.stop()); if (Mikrofon.ac) Mikrofon.ac.close(); } catch (e) { }
    Object.assign(Mikrofon, { akis: null, ac: null, an: null, kaynak: null, buf: null });
  }
  addEventListener('pagehide', kapat);
  const duzey = () => { const { an, buf } = Mikrofon; if (!an) return 0; an.getFloatTimeDomainData(buf); let t = 0; for (let i = 0; i < buf.length; i++) t += buf[i] * buf[i]; return Math.sqrt(t / buf.length); };

  const soz = w => String(w.en || w.s).toLowerCase().replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim();
  function modelYukle(kok) {
    if (Tanima.yukle) return Tanima.yukle;
    kok = kok || '';
    Tanima.yukle = new Promise(res => {
      const bit = v => { clearTimeout(zaman); if (!v) Tanima.yukle = null; res(v); };   // başarısızsa sonraki açılışta yeniden denenir
      const zaman = setTimeout(() => bit(null), 90000);
      const yap = () => {
        try { Vosk.createModel(new URL(kok + 'model-en-small.tar.gz', location.href).href).then(m => { Tanima.model = m; bit(m); }, () => bit(null)); }
        catch (e) { bit(null); }
      };
      if (window.Vosk) return yap();
      const s = document.createElement('script'); s.src = kok + 'vosk.js'; s.onload = yap; s.onerror = () => bit(null); document.head.appendChild(s);
    });
    return Tanima.yukle;
  }
  // mikrofon açık ve model hazırsa tanıyıcıyı mikrofona bağlar; bağlıysa ya da bağlanırsa true
  function bagla(sozler) {
    if (Tanima.rec) return true;
    if (!Tanima.model || !Mikrofon.ac || !Mikrofon.kaynak) return false;
    try {
      const ac = Mikrofon.ac, oran = ac.sampleRate;
      const gramer = JSON.stringify([...new Set(sozler), '[unk]']);
      const rec = new Tanima.model.KaldiRecognizer(oran, gramer);
      rec.on('result', m => { if (Tanima.isle) Tanima.isle((m.result && m.result.text) || ''); });
      const sp = ac.createScriptProcessor(4096, 1, 1), sifir = ac.createGain(); sifir.gain.value = 0;
      // 10 Aralık 2026 (yavaş söyleyiş): dinlenen ses bu tur için bellekte de tutulur (Tanima.kayit; kaydedilmez, gönderilmez, tur bitince atılır)
      sp.onaudioprocess = e => { if (Tanima.dinliyor) { const d = e.inputBuffer.getChannelData(0).slice(); try { rec.acceptWaveformFloat(d, oran); } catch (x) { } if (Tanima.kayit) Tanima.kayit.push(d); } };
      Mikrofon.kaynak.connect(sp); sp.connect(sifir); sifir.connect(ac.destination);   // işlemcinin çalışması için çıkışa bağlı; kazanç 0, hoparlöre ses gitmez
      Object.assign(Tanima, { rec, dugum: sp, sifir, oran, gramer, sozler: new Set(sozler.join(' ').split(' ')) }); return true;
    } catch (e) { coz(); return false; }
  }
  function coz() {
    Tanima.dinliyor = false; Tanima.isle = null;
    try { if (Tanima.dugum) { Tanima.dugum.onaudioprocess = null; Tanima.dugum.disconnect(); } if (Tanima.sifir) Tanima.sifir.disconnect(); } catch (e) { }
    try { if (Tanima.rec) Tanima.rec.remove(); } catch (e) { }
    Object.assign(Tanima, { rec: null, dugum: null, sifir: null, kayit: null });
  }
  // 10 Aralık 2026, kullanıcı: "kızım doğru ama yavaş telaffuz edince kabul etmiyor". Ölçümde yavaş söyleyişte model çoğunlukla boş ya da [unk] veriyor.
  // Çare: tanınmazsa aynı ses perdesi bozulmadan 1,6 kat hızlandırılıp (WSOLA) ikinci kez tanınır. Denemede en yavaş hızda 49/59 → 58/59; yeni yanlış kabul 0.
  function hizlandir(x, kat) {   // 16 kHz tek kanal; 40 ms pencere, yarı örtüşme, ±10 ms benzerlik araması
    const N = 640, H = N / 2, ara = 160, Ha = Math.round(H * kat), cikis = new Float32Array(Math.ceil(x.length / kat) + N), w = new Float32Array(N);
    for (let i = 0; i < N; i++) w[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    let yaz = 0, oku = 0, onceki = 0;
    while (oku + N + ara < x.length && yaz + N < cikis.length) {
      let en = 0, enD = -Infinity;
      if (yaz > 0) for (let d = -ara; d <= ara; d += 4) { const p = oku + d; if (p < 0) continue; let s = 0; for (let i = 0; i < H; i += 2) s += x[p + i] * x[onceki + H + i]; if (s > enD) { enD = s; en = d; } }
      const p = Math.max(0, oku + en); for (let i = 0; i < N; i++) cikis[yaz + i] += x[p + i] * w[i];
      onceki = p; yaz += H; oku += Ha;
    }
    return cikis.subarray(0, yaz + H);
  }
  // ikinci bakış: bu turun sesi 16 kHz'e indirilir, 1,6 kat hızlandırılır, ayrı bir tanıyıcıyla aynı dilbilgisinde tanınır.
  async function hizliYokla(hedef, kayit) {
    if (!Tanima.model || !kayit || !kayit.length) return false;
    const oran = Tanima.oran || 48000, n = kayit.reduce((t, d) => t + d.length, 0), ham = new Float32Array(n); let o = 0;
    for (const d of kayit) { ham.set(d, o); o += d.length; }
    let tepe = 0; for (let i = 0; i + 960 <= n; i += 960) { let e = 0; for (let j = i; j < i + 960; j++) e += ham[j] * ham[j]; tepe = Math.max(tepe, Math.sqrt(e / 960)); }
    if (tepe < .012) return false;
    const oc = new OfflineAudioContext(1, Math.ceil(n * 16000 / oran), 16000), b = oc.createBuffer(1, n, oran); b.copyToChannel(ham, 0);
    const kay = oc.createBufferSource(); kay.buffer = b; kay.connect(oc.destination); kay.start();
    const x = hizlandir((await oc.startRendering()).getChannelData(0), 1.6);
    return new Promise(res => {
      let rec, bitti = false, zaman;
      const son = v => { if (bitti) return; bitti = true; clearTimeout(zaman); try { rec && rec.remove(); } catch (e) { } res(v); };
      try { rec = new Tanima.model.KaldiRecognizer(16000, Tanima.gramer); } catch (e) { return son(false); }
      rec.on('result', m => { const t = (m.result && m.result.text) || '';
        if ((' ' + t + ' ').includes(' ' + hedef + ' ')) return son(true);
        if (t.split(' ').some(k => k && k !== '[unk]' && Tanima.sozler && Tanima.sozler.has(k))) return son(false); });
      const tam = new Float32Array(x.length + 6400); tam.set(x, 0);
      try { for (let i = 0; i < tam.length; i += 4096) rec.acceptWaveformFloat(tam.slice(i, i + 4096), 16000); rec.retrieveFinalResult(); } catch (e) { return son(false); }
      zaman = setTimeout(() => son(false), 900);
    });
  }
  // taniDinle: ses biter bitmez dinlemeye başlar. Kesin sonuçta hedef kelime varsa true. [unk] ya da boş sonuçta dinlemeye devam eder.
  // Süre bitince son sonuç 600 ms beklenir; hedef çıkmadıysa ikinci bakış (hizliYokla) yapılır. Başka bir kelime duyulunca 1,2 sn daha dinlenir.
  function taniDinle(ms, canli, hedef, gosterge) {
    return new Promise(res => {
      if (Mikrofon.ac.state === 'suspended') Mikrofon.ac.resume();
      const t0 = performance.now(); let bitti = false, sondaBekle = false, yedekte = false, yanlisZaman = null;
      Tanima.kayit = []; Tanima.dinliyor = true;
      const uyar = t => (' ' + t + ' ').includes(' ' + hedef + ' ');
      const son = v => {
        if (bitti) return; bitti = true; clearInterval(id); clearTimeout(yanlisZaman); Tanima.dinliyor = false; Tanima.isle = null; Tanima.kayit = null;
        if (!sondaBekle) try { Tanima.rec && Tanima.rec.retrieveFinalResult(); } catch (e) { }   // tanıyıcıyı sıfırlar; sonucu dinlenmez
        res(v);
      };
      const yedek = async () => {
        if (bitti || yedekte) return; yedekte = true; clearInterval(id); clearTimeout(yanlisZaman); Tanima.dinliyor = false;
        const kayit = Tanima.kayit; Tanima.kayit = null;
        let ok = false; try { ok = await hizliYokla(hedef, kayit); } catch (e) { }
        son(ok && canli());
      };
      let arada = false;
      const araBak = () => {
        if (arada || bitti || yedekte || !Tanima.kayit || !Tanima.kayit.length) return; arada = true;
        hizliYokla(hedef, Tanima.kayit.slice()).then(ok => { arada = false; if (ok && !yedekte && canli()) son(true); }, () => { arada = false; });
      };
      Tanima.isle = t => {
        if (uyar(t)) return son(true);
        if (t && t.split(' ').some(k => k !== '[unk]' && Tanima.sozler && Tanima.sozler.has(k))) { if (sondaBekle) return yedek(); if (!yanlisZaman) yanlisZaman = setTimeout(yedek, 1200); return; }
        if (sondaBekle) return yedek();
        if (!yanlisZaman) araBak();
      };
      // kendi konuşma sonu bulucumuz: ses yükselip 0,7 sn düşük kalınca ikinci bakış hemen yapılır
      let sesVar = false, tepeSes = 0, sessizMs = 0, onceki = t0;
      const id = setInterval(() => {
        if (!canli()) return son(false);
        const simdi = performance.now(), gecen = simdi - t0, adim = simdi - onceki, d = duzey(); onceki = simdi;
        if (gosterge) gosterge(Math.min(1, d / .05));
        if (d > .03) { sesVar = true; tepeSes = Math.max(tepeSes, d); sessizMs = 0; }
        else if (sesVar && d < Math.max(.012, tepeSes * .15) && (sessizMs += adim) >= 700) { sesVar = false; tepeSes = 0; sessizMs = 0; if (!yanlisZaman && !sondaBekle) araBak(); }
        if (gecen > ms && !sondaBekle) {
          sondaBekle = true; Tanima.dinliyor = false;
          try { Tanima.rec.retrieveFinalResult(); } catch (e) { return yedek(); }
          setTimeout(yedek, 600);
        }
      }, 40);
    });
  }
  // tabanOlc: bekle(ms) gibi bekler; mikrofon açıksa bu sürede ortam gürültüsünü ölçer. Mikrofon yoksa null.
  function tabanOlc(ms) {
    if (!Mikrofon.an) return bekle(ms).then(() => null);
    return new Promise(res => {
      const t0 = performance.now(); let top = 0, n = 0;
      const id = setInterval(() => { top += duzey(); n++; if (performance.now() - t0 >= ms) { clearInterval(id); res(n ? top / n : null); } }, 40);
    });
  }
  // dinle: yalnızca SES DÜZEYİ (ne söylendiğini anlamaz). Eşik ortam gürültüsünün 2,2 katı (en az 0,012); eşiğin üstünde toplam 180 ms ses = söyledi.
  // Ayar geçmişi (2 Aralık 2026): 2,5 kat + otomatik kazanç → her şey duyuldu; 3 kat / 400 ms → doğru söylenen kelimeler kaçtı. Şimdiki ayar arada.
  function dinle(ms, canli, gosterge, onTaban) {
    return new Promise(res => {
      if (!Mikrofon.an) return res(false);
      if (Mikrofon.ac.state === 'suspended') Mikrofon.ac.resume();
      const hazir = onTaban != null;
      const t0 = performance.now(); let taban = hazir ? onTaban : 0, n = hazir ? 1 : 0, ustte = 0, son = t0;
      const id = setInterval(() => {
        if (!canli()) { clearInterval(id); return res(false); }
        const now = performance.now(), d = duzey(), gecen = now - t0;
        if (!hazir && gecen < 200) { son = now; return; }
        if (!hazir && gecen < 600) { taban += d; n++; son = now; return; }
        const esik = Math.max(.012, (n ? taban / n : 0) * 2.2);
        if (gosterge) gosterge(Math.min(1, d / (esik * 2)));
        ustte = d > esik ? ustte + (now - son) : Math.max(0, ustte - (now - son) * .5); son = now;
        if (ustte >= 180) { clearInterval(id); return res(true); }
        if (gecen > ms) { clearInterval(id); return res(false); }
      }, 40);
    });
  }

  window.BiscoKonus = { ac, kapat, modelYukle, hazir: () => !!Tanima.model, bagla, coz, soz, taniDinle, dinle, tabanOlc, duzey };
})();
