/* ===========================================================
   Fzt. Hasan Hüseyin Ördek — etkileşim ve hareket
   Üç sayfada da aynı dosya çalışır; olmayan bileşenler atlanır.
   Kütüphane yok; tüm hareket transform üzerinden, tek rAF döngüsünde.
   =========================================================== */
(function () {
  'use strict';

  var webOrtami = /^https?:$/.test(window.location.protocol);

  // Yayında .html uzantısını kaldır; ana sayfa bölüm adreslerini kök adreste göster.
  if (webOrtami) {
    var temizYol = window.location.pathname.replace(/\.html$/, '');
    if (/\/index$/.test(temizYol) && window.location.hash) temizYol = temizYol.slice(0, -5);
    if (temizYol !== window.location.pathname) {
      window.history.replaceState(
        null,
        '',
        temizYol + window.location.search + window.location.hash
      );
    }
  }

  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var secH = function (s) { return document.querySelector(s); };
  var secT = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  // Dosyaya çift tıklayarak açıldığında .html bağlantıları çalışır.
  // GitHub Pages üzerinde aynı bağlantılar uzantısız görünür.
  if (webOrtami) {
    var siteSayfasi = /^(index|sss|iletisim|gizlilik-kvkk|kullanim-kosullari|cerez-politikasi)\.html(?=([?#]|$))/;
    var anaSayfaBolumu = /^(?:index\.html)?#(hakkinda|hizmetler|pilates|klinik)$/;
    secT('a[href]').forEach(function (baglanti) {
      var adres = baglanti.getAttribute('href');
      if (anaSayfaBolumu.test(adres)) {
        baglanti.setAttribute('href', './' + adres.slice(adres.indexOf('#')));
      } else if (siteSayfasi.test(adres)) {
        baglanti.setAttribute('href', adres.replace('.html', ''));
      }
    });
  }

  /* -----------------------------------------------------------
     1) Üst bar — kaydırma yönüne göre gizlen, koyu bölümde beyaz
     ----------------------------------------------------------- */
  var bar = secH('.bar');
  var tersBolgeler = secT('[data-bar="ters"]');
  var sonY = 0;

  function barGuncelle(y) {
    if (!bar) return;

    bar.classList.toggle('dolu', y > 40);

    // Aşağı kaydırırken gizle, yukarı kaydırırken göster
    if (y > 260 && y > sonY + 4) bar.classList.add('gizli');
    else if (y < sonY - 4 || y < 120) bar.classList.remove('gizli');
    sonY = y;

    // Barın hizasında koyu bir bölüm var mı?
    var h = bar.offsetHeight / 2;
    var ters = tersBolgeler.some(function (el) {
      var k = el.getBoundingClientRect();
      return k.top <= h && k.bottom >= h;
    });
    bar.classList.toggle('ters', ters && !bar.classList.contains('dolu'));
  }

  /* -----------------------------------------------------------
     2) Parallax — kabından taşan görseller kaydırmayla kayar
     ----------------------------------------------------------- */
  var paralakslar = azHareket ? [] : secT('[data-paralaks]');

  function paralaksGuncelle() {
    var vh = window.innerHeight;
    for (var i = 0; i < paralakslar.length; i++) {
      var el = paralakslar[i];
      var k = el.getBoundingClientRect();
      if (k.bottom < -200 || k.top > vh + 200) continue;
      // -1 .. 1 arası ilerleme (0 = tam ortada)
      var ilerleme = (k.top + k.height / 2 - vh / 2) / (vh / 2 + k.height / 2);
      // data-paralaks = kabın yüksekliğinin yüzdesi. Piksel yerine yüzde kullanmak şart:
      // görselin taşma payı da yüksekliğe oranlı, sabit piksel dar ekranlarda boşluk açardı.
      var oran = (parseFloat(el.getAttribute('data-paralaks')) || 8) / 100;
      el.style.setProperty('--px', (ilerleme * k.height * oran).toFixed(2));
    }
  }

  /* -----------------------------------------------------------
     3) Manifesto — kaydırdıkça kelimeler koyulaşır
     ----------------------------------------------------------- */
  var manifesto = secH('[data-manifesto]');
  var kelimeler = [];

  if (manifesto) {
    // Metni kelimelere böl (boşlukları koru)
    var metin = manifesto.textContent.trim();
    manifesto.textContent = '';
    metin.split(/\s+/).forEach(function (k, i, dizi) {
      var s = document.createElement('span');
      s.className = 'kelime';
      s.textContent = k + (i < dizi.length - 1 ? ' ' : '');
      manifesto.appendChild(s);
      kelimeler.push(s);
    });
    if (azHareket) kelimeler.forEach(function (s) { s.classList.add('yanik'); });
  }

  function manifestoGuncelle() {
    if (!manifesto || azHareket || !kelimeler.length) return;
    var k = manifesto.getBoundingClientRect();
    var vh = window.innerHeight;
    // Blok ekranın alt %85'inden üst %30'una gelirken 0 -> 1
    var ilerleme = (vh * 0.85 - k.top) / (vh * 0.55 + k.height * 0.6);
    ilerleme = Math.max(0, Math.min(1, ilerleme));
    var esik = Math.floor(ilerleme * kelimeler.length * 1.12);
    for (var i = 0; i < kelimeler.length; i++) {
      kelimeler[i].classList.toggle('yanik', i < esik);
    }
  }

  /* -----------------------------------------------------------
     Tek rAF döngüsü — tüm kaydırma işleri burada
     ----------------------------------------------------------- */
  var beklemede = false;
  function dongu() {
    var y = window.scrollY || window.pageYOffset;
    barGuncelle(y);
    paralaksGuncelle();
    manifestoGuncelle();
    beklemede = false;
  }
  function kaydirmaOldu() {
    if (beklemede) return;
    beklemede = true;
    window.requestAnimationFrame(dongu);
  }
  window.addEventListener('scroll', kaydirmaOldu, { passive: true });
  window.addEventListener('resize', kaydirmaOldu, { passive: true });
  dongu();

  /* -----------------------------------------------------------
     4) Belirme — görünür olunca yukarı doğru yerleşir
     ----------------------------------------------------------- */
  var belirenler = secT('.bel');
  if ('IntersectionObserver' in window && !azHareket) {
    var gozcu = new IntersectionObserver(function (kayitlar) {
      kayitlar.forEach(function (kayit) {
        if (kayit.isIntersecting) {
          kayit.target.classList.add('gorunur');
          gozcu.unobserve(kayit.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
    belirenler.forEach(function (el) { gozcu.observe(el); });

    // Güvenlik ağı: gözcü tetiklenmezse içerik gizli kalmasın
    setTimeout(function () {
      belirenler.forEach(function (el) { el.classList.add('gorunur'); });
    }, 3000);
  } else {
    belirenler.forEach(function (el) { el.classList.add('gorunur'); });
  }

  /* -----------------------------------------------------------
     5) Menü — tam ekran perde
     ----------------------------------------------------------- */
  var menuDugme = secH('.menu-ac');
  var perde = secH('.menu-perde');

  if (menuDugme && perde) {
    var perdeAyar = function (ac) {
      perde.classList.toggle('acik', ac);
      menuDugme.setAttribute('aria-expanded', String(ac));
      menuDugme.setAttribute('aria-label', ac ? 'Menüyü kapat' : 'Menüyü aç');
      document.body.style.overflow = ac ? 'hidden' : '';
    };
    menuDugme.addEventListener('click', function () {
      perdeAyar(!perde.classList.contains('acik'));
    });
    perde.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') perdeAyar(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && perde.classList.contains('acik')) perdeAyar(false);
    });
  }

  /* -----------------------------------------------------------
     6) Yatay raylar — oklar, sürükleme, tekerlek
     ----------------------------------------------------------- */
  secT('[data-ray]').forEach(function (ray) {
    var kap = ray.closest('section') || document;
    var geri = kap.querySelector('[data-ray-geri]');
    var ileri = kap.querySelector('[data-ray-ileri]');

    var adim = function () {
      var ilk = ray.firstElementChild;
      return ilk ? ilk.getBoundingClientRect().width + 20 : 320;
    };
    var oklariGuncelle = function () {
      if (!geri || !ileri) return;
      var son = ray.scrollWidth - ray.clientWidth - 2;
      geri.disabled = ray.scrollLeft <= 2;
      ileri.disabled = ray.scrollLeft >= son;
    };

    if (geri) geri.addEventListener('click', function () { ray.scrollBy({ left: -adim(), behavior: 'smooth' }); });
    if (ileri) ileri.addEventListener('click', function () { ray.scrollBy({ left: adim(), behavior: 'smooth' }); });
    ray.addEventListener('scroll', oklariGuncelle, { passive: true });
    window.addEventListener('resize', oklariGuncelle, { passive: true });
    oklariGuncelle();

    // Fare ile sürükleyerek kaydırma (masaüstü)
    var suruklaniyor = false, baslangicX = 0, baslangicKaydirma = 0, mesafe = 0;
    ray.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      suruklaniyor = true; mesafe = 0;
      baslangicX = e.clientX; baslangicKaydirma = ray.scrollLeft;
    });
    ray.addEventListener('pointermove', function (e) {
      if (!suruklaniyor) return;
      var fark = e.clientX - baslangicX;
      if (Math.abs(fark) > 4) {
        ray.classList.add('suruklenirken');
        // Normal tıklamayı bozmamak için işaretçiyi ancak gerçek sürükleme
        // başladıktan sonra raya bağla.
        if (!ray.hasPointerCapture(e.pointerId)) ray.setPointerCapture(e.pointerId);
      }
      mesafe = Math.max(mesafe, Math.abs(fark));
      ray.scrollLeft = baslangicKaydirma - fark;
    });
    var birak = function (e) {
      if (!suruklaniyor) return;
      suruklaniyor = false;
      ray.classList.remove('suruklenirken');
      if (e && e.pointerId != null && ray.hasPointerCapture(e.pointerId)) ray.releasePointerCapture(e.pointerId);
    };
    ray.addEventListener('pointerup', birak);
    ray.addEventListener('pointercancel', birak);
    ray.addEventListener('dragstart', function (e) { e.preventDefault(); });
    ray.addEventListener('click', function (e) {
      if (mesafe > 6) { e.preventDefault(); e.stopPropagation(); mesafe = 0; }
    }, true);
  });

  /* -----------------------------------------------------------
     7) Galeri büyüteci
     ----------------------------------------------------------- */
  var buyutec = secH('.buyutec');
  var kareler = secT('.kare');

  if (buyutec && kareler.length) {
    var btGorsel = buyutec.querySelector('img');
    var btYazi = buyutec.querySelector('figcaption');
    var btKapat = buyutec.querySelector('.bt-kapat');
    var sira = 0, oncekiOdak = null;

    var goster = function (i) {
      sira = (i + kareler.length) % kareler.length;
      var k = kareler[sira];
      btGorsel.src = k.getAttribute('data-tam');
      btGorsel.alt = k.querySelector('img').alt;
      btYazi.textContent = k.getAttribute('data-yazi') || '';
    };
    var ac = function (i) {
      oncekiOdak = document.activeElement;
      goster(i);
      buyutec.classList.add('acik');
      buyutec.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      btKapat.focus();
    };
    var kapat = function () {
      buyutec.classList.remove('acik');
      buyutec.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (oncekiOdak) oncekiOdak.focus();
      setTimeout(function () { if (!buyutec.classList.contains('acik')) btGorsel.removeAttribute('src'); }, 420);
    };

    kareler.forEach(function (k, i) {
      k.addEventListener('click', function (e) {
        e.preventDefault();
        ac(i);
      });
      k.addEventListener('keydown', function (e) {
        if (e.key !== ' ') return;
        e.preventDefault();
        ac(i);
      });
    });
    btKapat.addEventListener('click', kapat);
    buyutec.querySelector('.bt-ok.geri').addEventListener('click', function () { goster(sira - 1); });
    buyutec.querySelector('.bt-ok.ileri').addEventListener('click', function () { goster(sira + 1); });
    buyutec.addEventListener('click', function (e) { if (e.target === buyutec) kapat(); });
    document.addEventListener('keydown', function (e) {
      if (!buyutec.classList.contains('acik')) return;
      if (e.key === 'Escape') kapat();
      if (e.key === 'ArrowLeft') goster(sira - 1);
      if (e.key === 'ArrowRight') goster(sira + 1);
    });

    var dokX = null;
    buyutec.addEventListener('touchstart', function (e) { dokX = e.touches[0].clientX; }, { passive: true });
    buyutec.addEventListener('touchend', function (e) {
      if (dokX === null) return;
      var f = e.changedTouches[0].clientX - dokX;
      if (Math.abs(f) > 55) goster(f > 0 ? sira - 1 : sira + 1);
      dokX = null;
    }, { passive: true });
  }

  /* -----------------------------------------------------------
     8) S.S.S. — yumuşak açılıp kapanma
     ----------------------------------------------------------- */
  var acikAnimasyonlar = [];

  secT('.soru').forEach(function (soru) {
    var ozet = soru.querySelector('summary');
    var cevap = soru.querySelector('.cevap');
    if (!ozet || !cevap || azHareket) return;

    var animasyon = null;
    var kapatmaSaati = null;

    var temizle = function () {
      if (animasyon) {
        var i = acikAnimasyonlar.indexOf(animasyon);
        if (i > -1) acikAnimasyonlar.splice(i, 1);
        animasyon = null;
      }
      if (kapatmaSaati) { clearTimeout(kapatmaSaati); kapatmaSaati = null; }
    };

    ozet.addEventListener('click', function (e) {
      e.preventDefault();
      var acilacak = !soru.open;

      // Sekme arka plandayken tarayıcı animasyonları dondurur; o durumda
      // animasyonsuz açıp kapatıyoruz, yoksa içerik yarı yolda kilitli kalır.
      if (document.hidden) {
        temizle();
        cevap.style.height = '';
        soru.open = acilacak;
        return;
      }

      if (animasyon) { animasyon.cancel(); temizle(); cevap.style.height = ''; }

      if (acilacak) soru.open = true;
      var hedef = cevap.scrollHeight;
      var bas = acilacak ? 0 : hedef;
      var bit = acilacak ? hedef : 0;

      animasyon = cevap.animate(
        { height: [bas + 'px', bit + 'px'], opacity: [acilacak ? 0 : 1, acilacak ? 1 : 0] },
        { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' }
      );
      acikAnimasyonlar.push(animasyon);

      var bitir = function () {
        cevap.style.height = '';
        if (!acilacak) soru.open = false;
        temizle();
      };
      animasyon.onfinish = bitir;
      animasyon.oncancel = temizle;
      // Güvenlik ağı: onfinish herhangi bir sebeple gelmezse durum yine de doğrulansın
      kapatmaSaati = setTimeout(bitir, 700);
    });
  });

  // Sekmeye geri dönüldüğünde donmuş animasyonları tamamla
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) return;
    acikAnimasyonlar.slice().forEach(function (a) {
      try { a.finish(); } catch (e) { /* zaten bitmiş olabilir */ }
    });
  });

  /* -----------------------------------------------------------
     9) Masaüstünde telefon numarası tıklanmasın
        Dokunmatik olmayan cihazda "tel:" bir işe yaramıyor.
     ----------------------------------------------------------- */
  var dokunmatikMQ = window.matchMedia('(hover: none), (pointer: coarse)');

  function telDurumu() {
    var dokunmatik = dokunmatikMQ.matches;
    secT('a[href^="tel:"], a[data-tel]').forEach(function (a) {
      if (dokunmatik) {
        if (a.getAttribute('data-tel')) {
          a.setAttribute('href', a.getAttribute('data-tel'));
          a.removeAttribute('data-tel');
          a.style.cursor = '';
        }
      } else if (a.getAttribute('href')) {
        a.setAttribute('data-tel', a.getAttribute('href'));
        a.removeAttribute('href');
        a.style.cursor = 'default';
      }
      var masaustuMetin = a.getAttribute('data-tel-metin');
      if (masaustuMetin) {
        var hedef = a.querySelector('[data-tel-yazi]') || a;
        if (!dokunmatik && !a.getAttribute('data-tel-eski')) {
          a.setAttribute('data-tel-eski', hedef.textContent.trim());
          hedef.textContent = masaustuMetin;
        } else if (dokunmatik && a.getAttribute('data-tel-eski')) {
          hedef.textContent = a.getAttribute('data-tel-eski');
          a.removeAttribute('data-tel-eski');
        }
      }
    });
  }
  telDurumu();
  if (dokunmatikMQ.addEventListener) dokunmatikMQ.addEventListener('change', telDurumu);
  else if (dokunmatikMQ.addListener) dokunmatikMQ.addListener(telDurumu);

  /* -----------------------------------------------------------
     10) Çerez ve dış hizmet tercihleri
         Google Haritalar açık izin verilmeden yüklenmez.
     ----------------------------------------------------------- */
  var cerezAnahtari = 'hho-cookie-consent-v1';
  var cerezSuresi = 180 * 24 * 60 * 60 * 1000;
  var cerezTercihi = null;

  function cerezOku() {
    try {
      var ham = window.localStorage.getItem(cerezAnahtari);
      if (!ham) return null;
      var kayit = JSON.parse(ham);
      if (kayit.surum !== 1 || !kayit.son || kayit.son < Date.now()) {
        window.localStorage.removeItem(cerezAnahtari);
        return null;
      }
      return kayit;
    } catch (e) {
      return null;
    }
  }

  function cerezYaz(disHizmetler) {
    cerezTercihi = {
      surum: 1,
      disHizmetler: Boolean(disHizmetler),
      tarih: new Date().toISOString(),
      son: Date.now() + cerezSuresi
    };
    try { window.localStorage.setItem(cerezAnahtari, JSON.stringify(cerezTercihi)); }
    catch (e) { /* Tercih bu oturum boyunca bellekte kalır. */ }
  }

  var cerezBant = document.createElement('aside');
  cerezBant.className = 'cerez-bant';
  cerezBant.setAttribute('aria-label', 'Çerez tercihleri');
  cerezBant.innerHTML =
    '<div class="cerez-metin">' +
      '<strong>Gizliliğiniz sizin kontrolünüzde</strong>' +
      '<p>Tercihinizi hatırlamak için zorunlu yerel depolama kullanıyoruz. Google Haritalar yalnızca izin verirseniz yüklenir. <a href="' + (webOrtami ? 'cerez-politikasi' : 'cerez-politikasi.html') + '">Ayrıntılı bilgi</a></p>' +
    '</div>' +
    '<div class="cerez-eylemler">' +
      '<button type="button" class="cerez-eylem" data-cerez-kabul>Tümünü kabul et</button>' +
      '<button type="button" class="cerez-eylem" data-cerez-reddet>Tümünü reddet</button>' +
      '<button type="button" class="cerez-eylem" data-cerez-ayarla>Tercihler</button>' +
    '</div>';

  var cerezKatman = document.createElement('div');
  cerezKatman.className = 'cerez-katman';
  cerezKatman.hidden = true;
  cerezKatman.innerHTML =
    '<section class="cerez-panel" role="dialog" aria-modal="true" aria-labelledby="cerez-baslik">' +
      '<div class="cerez-panel-bas">' +
        '<div><span class="etiket">Gizlilik</span><h2 id="cerez-baslik">Çerez tercihleri</h2></div>' +
        '<button type="button" class="cerez-kapat" aria-label="Tercihleri kapat" data-cerez-kapat>&times;</button>' +
      '</div>' +
      '<p>Sitenin çalışması için gerekli depolama daima açıktır. Dış hizmetleri dilediğiniz zaman açıp kapatabilirsiniz.</p>' +
      '<div class="cerez-secim">' +
        '<div><strong>Zorunlu depolama</strong><small>Seçiminizi altı ay süreyle hatırlar. Reklam veya analiz amacıyla kullanılmaz.</small></div>' +
        '<span class="cerez-sabit-etiket">Her zaman açık</span>' +
      '</div>' +
      '<div class="cerez-secim">' +
        '<div><strong>Google Haritalar</strong><small>İletişim sayfasındaki haritayı yükler. Google teknik verileri ve kendi çerezlerini işleyebilir.</small></div>' +
        '<label class="cerez-anahtar"><span class="gizle-gorsel">Google Haritalar izni</span><input type="checkbox" data-cerez-harita><span aria-hidden="true"></span></label>' +
      '</div>' +
      '<div class="cerez-panel-alt">' +
        '<button type="button" class="dugme hayalet" data-cerez-panel-reddet>Tümünü reddet</button>' +
        '<button type="button" class="dugme" data-cerez-kaydet>Tercihleri kaydet</button>' +
      '</div>' +
    '</section>';

  document.body.appendChild(cerezBant);
  document.body.appendChild(cerezKatman);

  var cerezHarita = cerezKatman.querySelector('[data-cerez-harita]');
  var cerezOncekiOdak = null;

  function haritalariUygula(izinli) {
    secT('[data-harita]').forEach(function (kap) {
      var cerceve = kap.querySelector('iframe[data-cerez-src]');
      if (!cerceve) return;
      if (izinli) {
        if (!cerceve.getAttribute('src')) cerceve.setAttribute('src', cerceve.getAttribute('data-cerez-src'));
        cerceve.hidden = false;
        kap.classList.add('harita-aktif');
      } else {
        cerceve.removeAttribute('src');
        cerceve.hidden = true;
        kap.classList.remove('harita-aktif');
      }
    });
  }

  function cerezKaydet(disHizmetler) {
    cerezYaz(disHizmetler);
    haritalariUygula(disHizmetler);
    cerezBant.classList.remove('goster');
    cerezKapat();
  }

  function cerezAc() {
    cerezOncekiOdak = document.activeElement;
    cerezHarita.checked = Boolean(cerezTercihi && cerezTercihi.disHizmetler);
    cerezKatman.hidden = false;
    window.requestAnimationFrame(function () { cerezKatman.querySelector('[data-cerez-kapat]').focus(); });
  }

  function cerezKapat() {
    if (cerezKatman.hidden) return;
    cerezKatman.hidden = true;
    if (cerezOncekiOdak && cerezOncekiOdak.focus) cerezOncekiOdak.focus();
  }

  cerezBant.querySelector('[data-cerez-kabul]').addEventListener('click', function () { cerezKaydet(true); });
  cerezBant.querySelector('[data-cerez-reddet]').addEventListener('click', function () { cerezKaydet(false); });
  cerezBant.querySelector('[data-cerez-ayarla]').addEventListener('click', cerezAc);
  cerezKatman.querySelector('[data-cerez-kapat]').addEventListener('click', cerezKapat);
  cerezKatman.querySelector('[data-cerez-panel-reddet]').addEventListener('click', function () { cerezKaydet(false); });
  cerezKatman.querySelector('[data-cerez-kaydet]').addEventListener('click', function () { cerezKaydet(cerezHarita.checked); });
  cerezKatman.addEventListener('click', function (e) { if (e.target === cerezKatman) cerezKapat(); });

  secT('[data-cerez-tercihleri]').forEach(function (dugme) { dugme.addEventListener('click', cerezAc); });
  secT('[data-harita-ac]').forEach(function (dugme) {
    dugme.addEventListener('click', function () { cerezKaydet(true); });
  });

  document.addEventListener('keydown', function (e) {
    if (cerezKatman.hidden) return;
    if (e.key === 'Escape') { cerezKapat(); return; }
    if (e.key !== 'Tab') return;
    var odaklar = secT('.cerez-panel button,.cerez-panel input').filter(function (el) { return !el.disabled; });
    if (!odaklar.length) return;
    var ilk = odaklar[0], son = odaklar[odaklar.length - 1];
    if (e.shiftKey && document.activeElement === ilk) { e.preventDefault(); son.focus(); }
    else if (!e.shiftKey && document.activeElement === son) { e.preventDefault(); ilk.focus(); }
  });

  cerezTercihi = cerezOku();
  haritalariUygula(Boolean(cerezTercihi && cerezTercihi.disHizmetler));
  if (!cerezTercihi) window.requestAnimationFrame(function () { cerezBant.classList.add('goster'); });

  /* ---------- Alt bilgi yılı ---------- */
  var yil = secH('[data-yil]');
  if (yil) yil.textContent = new Date().getFullYear();
})();
