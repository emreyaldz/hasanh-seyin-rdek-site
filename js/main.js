/* =======================================================
   Fzt. Hasan Hüseyin Ördek — site etkileşimleri
   Üç sayfada da aynı dosya kullanılır (index / sss / iletisim).
   Bir sayfada olmayan bileşenler sessizce atlanır.
   ======================================================= */
(function () {
  'use strict';

  /* ---------- Mobil menü ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('navToggle');

  if (nav && toggle) {
    var menuKapat = function () {
      nav.classList.remove('acik');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Menüyü aç');
    };

    toggle.addEventListener('click', function () {
      var acik = nav.classList.toggle('acik');
      toggle.setAttribute('aria-expanded', String(acik));
      toggle.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') menuKapat();
    });

    document.addEventListener('click', function (e) {
      if (!nav.contains(e.target) && !toggle.contains(e.target)) menuKapat();
    });
  }

  /* ---------- Kaydırınca üst bara çizgi + aktif bölüm ---------- */
  var header = document.getElementById('header');
  var bolumler = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  // Sadece ayni sayfa icindeki cipa baglantilari izlenir (alt sayfa linkleri haric).
  var navLinkler = nav
    ? Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'))
    : [];

  function scrollDurumu() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 10);
    if (!navLinkler.length || !bolumler.length) return;

    var y = window.scrollY + 140;
    var aktif = null;
    for (var i = 0; i < bolumler.length; i++) {
      if (bolumler[i].offsetTop <= y) aktif = bolumler[i].id;
    }
    navLinkler.forEach(function (a) {
      a.classList.toggle('aktif', a.getAttribute('href') === '#' + aktif);
    });
  }

  var tik = false;
  window.addEventListener('scroll', function () {
    if (tik) return;
    tik = true;
    window.requestAnimationFrame(function () { scrollDurumu(); tik = false; });
  }, { passive: true });
  scrollDurumu();

  /* ---------- Scroll ile beliren bölümler ---------- */
  var hedefler = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var gozlemci = new IntersectionObserver(function (girisler) {
      girisler.forEach(function (giris) {
        if (giris.isIntersecting) {
          giris.target.classList.add('gorunur');
          gozlemci.unobserve(giris.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    hedefler.forEach(function (el, i) {
      el.style.transitionDelay = (i % 4) * 70 + 'ms';
      gozlemci.observe(el);
    });

    // Guvenlik agi: gozlemci herhangi bir sebeple tetiklenmezse
    // (sekme arka planda acildi, tarayici desteklemedi vb.) icerik gizli kalmasin.
    setTimeout(function () {
      hedefler.forEach(function (el) { el.classList.add('gorunur'); });
    }, 2500);
  } else {
    hedefler.forEach(function (el) { el.classList.add('gorunur'); });
  }

  /* ---------- Galeri lightbox (yalnızca ana sayfada) ---------- */
  var lightbox = document.getElementById('lightbox');
  var parcalar = Array.prototype.slice.call(document.querySelectorAll('.g-item'));

  if (lightbox && parcalar.length) {
    var lbImg = document.getElementById('lbImg');
    var lbCap = document.getElementById('lbCap');
    var lbClose = document.getElementById('lbClose');
    var sira = 0;
    var sonOdak = null;

    var goster = function (i) {
      sira = (i + parcalar.length) % parcalar.length;
      var el = parcalar[sira];
      lbImg.src = el.dataset.full;
      lbImg.alt = el.querySelector('img').alt;
      lbCap.textContent = el.dataset.caption || '';
    };

    var ac = function (i) {
      sonOdak = document.activeElement;
      goster(i);
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };

    var kapat = function () {
      lightbox.hidden = true;
      lbImg.removeAttribute('src');
      document.body.style.overflow = '';
      if (sonOdak) sonOdak.focus();
    };

    parcalar.forEach(function (el, i) {
      el.addEventListener('click', function () { ac(i); });
    });

    lbClose.addEventListener('click', kapat);
    document.getElementById('lbPrev').addEventListener('click', function () { goster(sira - 1); });
    document.getElementById('lbNext').addEventListener('click', function () { goster(sira + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) kapat();
    });

    document.addEventListener('keydown', function (e) {
      if (lightbox.hidden) return;
      if (e.key === 'Escape') kapat();
      if (e.key === 'ArrowLeft') goster(sira - 1);
      if (e.key === 'ArrowRight') goster(sira + 1);
    });

    // Telefonda sağa/sola kaydırma
    var dokunusX = null;
    lightbox.addEventListener('touchstart', function (e) { dokunusX = e.touches[0].clientX; }, { passive: true });
    lightbox.addEventListener('touchend', function (e) {
      if (dokunusX === null) return;
      var fark = e.changedTouches[0].clientX - dokunusX;
      if (Math.abs(fark) > 55) goster(fark > 0 ? sira - 1 : sira + 1);
      dokunusX = null;
    }, { passive: true });
  }

  /* ---------- Masaüstünde telefon numarası tıklanmasın ----------
     Dokunmatik olmayan cihazlarda "tel:" bağlantısını karşılayacak bir arama
     uygulaması genelde yok; tıklayınca hiçbir şey olmuyor ve bu kafa karıştırıyor.
     Masaüstünde bağlantıyı kaldırıp numarayı düz metin olarak bırakıyoruz,
     mobilde olduğu gibi tıklanabilir kalıyor. */
  var dokunmatikMQ = window.matchMedia('(hover: none), (pointer: coarse)');

  function telDurumu() {
    var dokunmatik = dokunmatikMQ.matches;
    var linkler = document.querySelectorAll('a[href^="tel:"], a[data-tel]');

    Array.prototype.forEach.call(linkler, function (a) {
      if (dokunmatik) {
        // Mobil / tablet: bağlantıyı geri ver
        if (a.getAttribute('data-tel')) {
          a.setAttribute('href', a.getAttribute('data-tel'));
          a.removeAttribute('data-tel');
          a.classList.remove('tel-pasif');
        }
      } else if (a.getAttribute('href')) {
        // Masaüstü: bağlantıyı kaldır, numara ekranda kalsın
        a.setAttribute('data-tel', a.getAttribute('href'));
        a.removeAttribute('href');
        a.classList.add('tel-pasif');
      }

      // "Hemen Ara" gibi eylem adı taşıyan butonlar masaüstünde ölü buton gibi
      // görünmesin diye numaraya dönüşür; mobilde eski yazısına geri döner.
      var masaustuMetin = a.getAttribute('data-tel-metin');
      if (masaustuMetin) {
        if (!dokunmatik && !a.getAttribute('data-tel-eski')) {
          a.setAttribute('data-tel-eski', a.textContent.trim());
          a.textContent = masaustuMetin;
        } else if (dokunmatik && a.getAttribute('data-tel-eski')) {
          a.textContent = a.getAttribute('data-tel-eski');
          a.removeAttribute('data-tel-eski');
        }
      }
    });
  }

  telDurumu();
  // Cihaz tipi değişirse (tablet klavyeye takıldı, geliştirici aracı vb.) yeniden değerlendir
  if (dokunmatikMQ.addEventListener) dokunmatikMQ.addEventListener('change', telDurumu);
  else if (dokunmatikMQ.addListener) dokunmatikMQ.addListener(telDurumu);

  /* ---------- Footer yılı ---------- */
  var yil = document.getElementById('yil');
  if (yil) yil.textContent = new Date().getFullYear();
})();
