(function () {
  'use strict';

  var root = document.documentElement;
  var lang = (root.lang || 'fr').slice(0, 2);
  var DICT = {
    fr: {
      share: 'Consultez le CV de Mamadou Alpha Baldé',
      shared: 'Lien partagé',
      copied: 'Lien copié dans le presse-papiers',
      copyFail: 'Impossible de copier le lien',
      prompt: 'Copiez le lien ci-dessous',
      print: 'Choisissez « Enregistrer au format PDF » dans la boîte d’impression',
      theme: { auto: 'Thème : automatique (système)', light: 'Thème : clair', dark: 'Thème : sombre' },
      themeBtn: function (cur, next) { return 'Thème actuel : ' + cur + '. Passer à : ' + next; },
      names: { auto: 'automatique', light: 'clair', dark: 'sombre' }
    },
    en: {
      share: 'Have a look at the resume of Mamadou Alpha Baldé',
      shared: 'Link shared',
      copied: 'Link copied to the clipboard',
      copyFail: 'Could not copy the link',
      prompt: 'Copy the link below',
      print: 'Choose “Save as PDF” in the print dialog',
      theme: { auto: 'Theme: automatic (system)', light: 'Theme: light', dark: 'Theme: dark' },
      themeBtn: function (cur, next) { return 'Current theme: ' + cur + '. Switch to: ' + next; },
      names: { auto: 'automatic', light: 'light', dark: 'dark' }
    }
  };
  var T = DICT[lang] || DICT.fr;
  var KEY = 'cv-theme';
  var toast = document.getElementById('toast');
  var toastTimer;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  /* ---------- Thème : automatique -> clair -> sombre ---------- */
  var order = ['auto', 'light', 'dark'];
  var colors = { light: '#f3efe6', dark: '#0a0b0e' };
  var themeBtn = document.getElementById('btn-theme');

  function current() {
    var v = root.getAttribute('data-theme');
    return v === 'light' || v === 'dark' ? v : 'auto';
  }
  function paintMeta(mode) {
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      var scheme = m.getAttribute('data-scheme');
      m.setAttribute('content', mode === 'auto' ? colors[scheme] : colors[mode]);
    });
  }
  function labelButton(mode) {
    if (!themeBtn) return;
    var next = order[(order.indexOf(mode) + 1) % order.length];
    var text = T.themeBtn(T.names[mode], T.names[next]);
    themeBtn.setAttribute('aria-label', text);
    themeBtn.setAttribute('title', text);
  }
  function applyTheme(mode) {
    if (mode === 'auto') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', mode);
    paintMeta(mode);
    labelButton(mode);
  }
  paintMeta(current());
  labelButton(current());
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = order[(order.indexOf(current()) + 1) % order.length];
      applyTheme(next);
      try {
        if (next === 'auto') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, next);
      } catch (e) { /* stockage indisponible */ }
      showToast(T.theme[next]);
    });
  }

  /* ---------- Partage et PDF ---------- */
  var shareBtn = document.getElementById('btn-share');
  var printBtn = document.getElementById('btn-print');

  function doShare() {
    var data = { title: document.title, text: T.share, url: window.location.href.split('#')[0] };
    if (navigator.share) {
      navigator.share(data).then(function () { showToast(T.shared); }, function () { /* annulé */ });
    } else if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(data.url).then(
        function () { showToast(T.copied); },
        function () { showToast(T.copyFail); }
      );
    } else {
      window.prompt(T.prompt, data.url);
    }
  }
  if (shareBtn) shareBtn.addEventListener('click', doShare);
  if (printBtn) printBtn.addEventListener('click', function () {
    showToast(T.print);
    setTimeout(function () { window.print(); }, 350);
  });

  /* ---------- Apparition au défilement ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Compteurs ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var to = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(to)) { el.textContent = to + suffix; return; }
    var start = null, dur = 1100;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  window.addEventListener('beforeprint', function () {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
    document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  });

  /* ---------- Halo qui suit le pointeur sur les cartes ---------- */
  if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('pointermove', function (e) {
      var card = e.target.closest ? e.target.closest('.card') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }

  /* ---------- Lien actif dans la navigation ---------- */
  var links = document.querySelectorAll('.nav-links a[href^="#"]');
  if (links.length) {
    var secs = [];
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute('href').slice(1));
      if (s) secs.push({ el: s, link: a });
    });
    var ticking = false;
    var updateActive = function () {
      ticking = false;
      var line = window.innerHeight * 0.38;
      var active = null;
      secs.forEach(function (o) { if (o.el.getBoundingClientRect().top <= line) active = o; });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = secs[secs.length - 1];
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (active) active.link.setAttribute('aria-current', 'true');
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(updateActive); }
    }, { passive: true });
    updateActive();
  }
})();



