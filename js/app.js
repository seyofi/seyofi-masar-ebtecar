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

  /* stage "visualizer": pressing a project stage turns the camera of the 3D city (idea from a Studio D case study) */
  var scene = function () { return window.MasarScene; };
  var steps = $$('.steps .step');
  var yaws = [-1.15, -0.6, 0, 0.6, 1.15], pitches = [0.05, -0.08, 0.1, -0.08, 0.05];
  function clearSteps() {
    steps.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); x.parentNode.classList.remove('on'); });
  }
  steps.forEach(function (b, i) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') !== 'true';
      clearSteps();
      if (on) { b.setAttribute('aria-pressed', 'true'); b.parentNode.classList.add('on'); }
      if (scene()) scene().look(on ? yaws[i] : 0, on ? pitches[i] : 0);
    });
  });
  if (moreBtn && more) moreBtn.addEventListener('click', function () { if (more.hidden) { clearSteps(); if (scene()) scene().look(0, 0); } });

  /* 360-degree explore mode: the page fades out and the visitor drags to look around the 3D city */
  var exBtn = $('#explore-btn'), exUi = $('#explore-ui'), exClose = $('#explore-close');
  if (exBtn && exUi && exClose) {
    var fades = $$('.notice, .top, main, footer, .fab'), root = document.documentElement;
    var dragging = false, px = 0, py = 0, startPose = null;
    var dayBtn = $('#explore-day');
    var setDay = function (on) {
      dayBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (scene()) scene().day(on);
    };
    dayBtn.addEventListener('click', function () { setDay(dayBtn.getAttribute('aria-pressed') !== 'true'); });
    var setExplore = function (on) {
      root.classList.toggle('exploring', on);
      exUi.hidden = !on;
      fades.forEach(function (el) { if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
      if (on) { clearSteps(); exClose.focus(); }
      else { setDay(false); if (scene()) scene().look(0, 0); exBtn.focus({ preventScroll: true }); }
    };
    exBtn.addEventListener('click', function () { setExplore(true); });
    exClose.addEventListener('click', function () { setExplore(false); });
    exUi.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button')) return;
      dragging = true; px = e.clientX; py = e.clientY; exUi.classList.add('drag');
      try { exUi.setPointerCapture(e.pointerId); } catch (err) {}
    });
    exUi.addEventListener('pointermove', function (e) {
      if (!dragging || !scene()) return;
      scene().nudge((e.clientX - px) * 0.006, (e.clientY - py) * 0.003);
      px = e.clientX; py = e.clientY;
    });
    var endDrag = function () { dragging = false; exUi.classList.remove('drag'); };
    exUi.addEventListener('pointerup', endDrag);
    exUi.addEventListener('pointercancel', endDrag);
    addEventListener('keydown', function (e) {
      if (exUi.hidden || !scene()) return;
      var k = e.key;
      if (k === 'Escape') { setExplore(false); return; }
      var d = { ArrowLeft: [0.18, 0], ArrowRight: [-0.18, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[k];
      if (d) { e.preventDefault(); scene().nudge(d[0], d[1]); }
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

  /* client data: data/client.json fills the empty slots; empty values keep the "to be added by the client" placeholder.
     Everything is written with textContent, images only from img/. */
  (function () {
    var en = document.documentElement.lang === 'en', base = en ? '../' : '';
    var pick = function (v) {
      if (v && typeof v === 'object') v = v[en ? 'en' : 'ar'];
      return typeof v === 'string' ? v.trim() : (typeof v === 'number' ? String(v) : '');
    };
    var fill = function (sel, attr, src) {
      $$(sel).forEach(function (dd) {
        var t = pick(src && src[dd.getAttribute(attr)]);
        if (t) { dd.textContent = t; dd.classList.remove('tbd'); }
      });
    };
    var row = function (dl, label, value) {
      if (!value) return;
      var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      dt.textContent = label; dd.textContent = value; d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    };
    var L = en ? { name: 'Project name', loc: 'Location', scope: 'Scope of work', role: 'Company role', year: 'Year of execution', card: 'Project card' }
               : { name: 'اسم المشروع', loc: 'الموقع', scope: 'نطاق العمل', role: 'دور الشركة', year: 'سنة التنفيذ', card: 'بطاقة المشروع' };
    fetch(base + 'data/client.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      fill('[data-field]', 'data-field', d.company);
      fill('[data-pfield]', 'data-pfield', d.featuredProject);
      var host = $('#more-projects'), list = Array.isArray(d.moreProjects) ? d.moreProjects : [];
      list.forEach(function (pr) {
        var name = pick(pr && pr.name);
        if (!host || !name) return;
        var card = document.createElement('div'), h3 = document.createElement('h3'), dl = document.createElement('dl');
        card.className = 'panel pdetail'; dl.className = 'dl'; h3.textContent = name;
        var img = typeof pr.image === 'string' && /^img\/[\w\-\/]+\.(webp|jpg|jpeg|png)$/.test(pr.image) ? pr.image : '';
        if (img) {
          var fig = document.createElement('img');
          fig.src = base + img; fig.alt = pick(pr.imageAlt) || name; fig.loading = 'lazy'; fig.className = 'pimg';
          card.appendChild(fig);
        }
        card.appendChild(h3);
        row(dl, L.loc, pick(pr.location)); row(dl, L.scope, pick(pr.scope)); row(dl, L.role, pick(pr.role)); row(dl, L.year, pick(pr.year));
        card.appendChild(dl); host.appendChild(card);
      });
      if (host && host.children.length) { var slot = $('#proj-slot'); if (slot) slot.hidden = true; }
    }).catch(function () { /* offline or opened from disk: placeholders stay */ });
  })();
})();
