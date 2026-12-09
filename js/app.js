/* SEYOFI concept for masaralebtecar.sa: small page helpers (menu, active link, reveal, tilt, click-to-load map). No libraries. */
(function () {
  'use strict';
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* mobile menu */
  var btn = $('.menu-btn'), nav = $('#nav');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
  });

  /* active link while scrolling */
  var links = $$('.nav a');
  var map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  function setActive(id) {
    links.forEach(function (a) {
      if (a === map[id]) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && map[en.target.id]) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    ['home', 'about', 'services', 'works', 'projects', 'qualified', 'contact-box'].forEach(function (id) {
      var el = document.getElementById(id); if (el) secIO.observe(el);
    });
  }

  /* reveal on scroll */
  var rv = $$('.rv');
  if (reduced || !('IntersectionObserver' in window)) {
    rv.forEach(function (el) { el.classList.add('in'); });
  } else {
    var rvIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('in');
        rvIO.unobserve(el);
        if (el.classList.contains('tilt')) setTimeout(function () { el.classList.add('done'); }, 1300);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { rvIO.observe(el); });
  }

  /* pointer tilt (mouse only, never with reduced motion) */
  if (fine && !reduced) {
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (x * 12).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (-y * 9).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', function () {
        el.style.setProperty('--ry', '0deg');
        el.style.setProperty('--rx', '0deg');
      });
    });

    /* hero stack tilts back a little while it scrolls out */
    var stack = $('.hero-stack'), hero = $('#home'), ticking = false;
    if (stack && hero) {
      var upd = function () {
        var p = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight * 0.8)));
        stack.style.setProperty('--hp', p.toFixed(3));
        ticking = false;
      };
      addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    }
  }

  /* services: the "more" button opens the project stages */
  var moreBtn = $('#svc-more-btn'), more = $('#svc-more');
  if (moreBtn && more) {
    moreBtn.addEventListener('click', function () {
      var open = more.hidden;
      more.hidden = !open;
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) { more.focus({ preventScroll: true }); more.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' }); }
    });
  }

  /* contact box: builds a ready message for WhatsApp or e-mail; nothing is sent or stored by this page */
  var form = $('#cform');
  if (form) {
    var en = document.documentElement.lang === 'en';
    var T = en ? {
      hello: 'Hello,', name: 'Name: ', phone: 'Phone: ', type: 'Request: ', subject: 'Enquiry',
      wa: 'Your message is ready in WhatsApp. If the app did not open, copy the text and send it to 0555588065.',
      mail: 'Your message is ready in your mail program. If it did not open, write to '
    } : {
      hello: 'مرحبًا،', name: 'الاسم: ', phone: 'الجوال: ', type: 'نوع الطلب: ', subject: 'استفسار',
      wa: 'جُهّزت رسالتك في واتساب. إن لم يُفتح التطبيق فانسخ النص وأرسله على 0555588065.',
      mail: 'جُهّزت رسالتك في برنامج البريد. إن لم يُفتح فاكتب إلى '
    };
    var fType = $('#cf-type'), fName = $('#cf-name'), fPhone = $('#cf-phone'), fMsg = $('#cf-msg'), err = $('#cf-err'), status = $('#cf-status');
    var WA = '966555588065', MAIL = 'info@masaralebtecar.sa';
    var compose = function () {
      var lines = [T.hello, T.type + fType.value];
      if (fName.value.trim()) lines.push(T.name + fName.value.trim());
      if (fPhone.value.trim()) lines.push(T.phone + fPhone.value.trim());
      lines.push(fMsg.value.trim());
      return lines.join(String.fromCharCode(10));
    };
    var valid = function () {
      var ok = fMsg.value.trim().length > 0;
      err.hidden = ok;
      fMsg.setAttribute('aria-invalid', ok ? 'false' : 'true');
      if (!ok) { status.textContent = ''; fMsg.focus(); }
      return ok;
    };
    fMsg.addEventListener('input', function () { if (!err.hidden && fMsg.value.trim()) valid(); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!valid()) return;
      var url = 'https://api.whatsapp.com/send/?phone=%2B' + WA + '&text=' + encodeURIComponent(compose()) + '&type=phone_number&app_absent=0';
      window.open(url, '_blank', 'noopener');
      status.textContent = T.wa;
    });
    $('#cf-mail').addEventListener('click', function () {
      if (!valid()) return;
      location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(T.subject) + '&body=' + encodeURIComponent(compose());
      status.textContent = T.mail + MAIL + '.';
    });
  }

  /* map: the photo is shown first; the Google map loads only when asked */
  var mapBtn = $('#mapBtn'), mapCard = $('#mapCard');
  if (mapBtn && mapCard) {
    mapBtn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.title = document.documentElement.lang === 'en' ? 'Location map' : 'خريطة الموقع';
      f.src = 'https://maps-api-ssl.google.com/maps?hl=ar&ll=21.559204,39.21367&output=embed&q=21.559131,39.213349&z=18';
      f.loading = 'lazy';
      f.referrerPolicy = 'no-referrer-when-downgrade';
      f.allowFullscreen = true;
      mapCard.innerHTML = '';
      mapCard.appendChild(f);
      mapCard.style.setProperty('--rx', '0deg');
      mapCard.style.setProperty('--ry', '0deg');
      f.focus();
    });
  }
})();
