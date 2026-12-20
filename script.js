(function () {
  'use strict';

  var root = document.documentElement;
  var lang = (root.lang || 'fr').slice(0, 2);
  var DICT = {
    fr: {
      share: 'Consultez le CV de Mamadou Alpha Baldé', shared: 'Lien partagé', copied: 'Lien copié dans le presse-papiers',
      copyFail: 'Impossible de copier le lien', prompt: 'Copiez le lien ci-dessous',
      print: 'Choisissez « Enregistrer au format PDF » dans la boîte d’impression',
      theme: { auto: 'Thème : automatique (système)', light: 'Thème : clair', dark: 'Thème : sombre' },
      themeBtn: function (cur, next) { return 'Thème actuel : ' + cur + '. Passer à : ' + next; },
      names: { auto: 'automatique', light: 'clair', dark: 'sombre' }
    },
    en: {
      share: 'Have a look at the resume of Mamadou Alpha Baldé', shared: 'Link shared', copied: 'Link copied to the clipboard',
      copyFail: 'Could not copy the link', prompt: 'Copy the link below',
      print: 'Choose “Save as PDF” in the print dialog',
      theme: { auto: 'Theme: automatic (system)', light: 'Theme: light', dark: 'Theme: dark' },
      themeBtn: function (cur, next) { return 'Current theme: ' + cur + '. Switch to: ' + next; },
      names: { auto: 'automatic', light: 'light', dark: 'dark' }
    }
  };
  var T = DICT[lang] || DICT.fr;
  var KEY = 'cv-theme';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
  var toast = document.getElementById('toast');
  var toastTimer;
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2400);
  }

  /* ---------- Thème : automatique -> clair -> sombre ---------- */
  var order = ['auto', 'light', 'dark'];
  var colors = { light: '#f4f8fc', dark: '#08192b' };
  var themeBtn = document.getElementById('btn-theme');

  function current() {
    var v = root.getAttribute('data-theme');
    return v === 'light' || v === 'dark' ? v : 'auto';
  }
  function paintMeta(mode) {
    $$('meta[name="theme-color"]').forEach(function (m) {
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
      try {
        if (next === 'auto') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, next);
      } catch (e) { /* stockage indisponible */ }
      if (!document.startViewTransition || reduce) {
        applyTheme(next);
      } else {
        var r = themeBtn.getBoundingClientRect();
        var x = r.left + r.width / 2, y = r.top + r.height / 2;
        var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        var vt = document.startViewTransition(function () { applyTheme(next); });
        vt.ready.then(function () {
          root.animate(
            { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + rad + 'px at ' + x + 'px ' + y + 'px)'] },
            { duration: 750, easing: 'cubic-bezier(0.7, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
          );
        }).catch(function () {});
      }
      showToast(T.theme[next]);
    });
  }

  /* ---------- Partage et PDF ---------- */
  var shareBtn = document.getElementById('btn-share');
  var printBtn = document.getElementById('btn-print');
  function doShare() {
    var data = { title: document.title, text: T.share, url: location.href.split('#')[0] };
    if (navigator.share) {
      navigator.share(data).then(function () { showToast(T.shared); }, function () {});
    } else if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(data.url).then(function () { showToast(T.copied); }, function () { showToast(T.copyFail); });
    } else {
      window.prompt(T.prompt, data.url);
    }
  }
  if (shareBtn) shareBtn.addEventListener('click', doShare);
  if (printBtn) printBtn.addEventListener('click', function () {
    showToast(T.print);
    setTimeout(function () { window.print(); }, 350);
  });

  /* ---------- Compteurs ---------- */
  var counters = $$('[data-count]');
  function runCounter(el) {
    var to = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    if (reduce || isNaN(to)) { el.textContent = to + suffix; return; }
    var start = null, dur = 1400;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = '0' + suffix;
    requestAnimationFrame(step);
  }

  /* ---------- Entrée : compteur puis rideau ---------- */
  var introDone = false;
  function intro() {
    if (introDone) return;
    introDone = true;
    root.classList.remove('loading');
    root.classList.add('intro');
    try { sessionStorage.setItem('cv-seen', '1'); } catch (e) {}
    setTimeout(function () { root.classList.add('ready'); }, 2600);
    startCounters();
  }
  var counted = false;
  function startCounters() {
    if (counted) return;
    counted = true;
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); co.unobserve(e.target); } });
      }, { threshold: 0.5 });
      counters.forEach(function (el) { co.observe(el); });
    }
  }
  var ldNum = document.querySelector('.ld-n');
  if (root.classList.contains('loading') && ldNum) {
    var t0 = null, total = 1100;
    var tick = function (ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / total, 1);
      var e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      ldNum.textContent = ('00' + Math.round(e * 100)).slice(-3);
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(intro, 220);
    };
    requestAnimationFrame(tick);
  } else {
    requestAnimationFrame(function () { requestAnimationFrame(intro); });
  }

  /* ---------- Apparitions au défilement ---------- */
  var revealEls = $$('.rv, .hl, .sec-idx');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.05 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Heure à Conakry ---------- */
  var clock = document.querySelector('.clock-t');
  function tickClock() {
    if (!clock) return;
    try {
      clock.textContent = new Intl.DateTimeFormat(lang === 'fr' ? 'fr-FR' : 'en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Conakry' }).format(new Date());
    } catch (e) {
      var d = new Date();
      clock.textContent = ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2);
    }
  }
  tickClock();
  setInterval(tickClock, 15000);

  /* ---------- Nom du héros : les lettres réagissent au pointeur ---------- */
  var chars = $$('.hero-name .ch');
  var hero = document.querySelector('.hero');
  if (finePointer && !reduce && chars.length && hero) {
    var state = chars.map(function () { return { s: 0, t: 0 }; });
    var mx = -9999, my = -9999, raf = 0;
    var loop = function () {
      raf = 0;
      var busy = false;
      chars.forEach(function (el, i) {
        var r = el.getBoundingClientRect();
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var d = Math.hypot(mx - cx, (my - cy) * 0.8);
        var st = state[i];
        st.t = Math.max(0, 1 - d / 230);
        st.s += (st.t - st.s) * 0.14;
        if (Math.abs(st.t - st.s) > 0.004 || st.s > 0.004) busy = true;
        else st.s = 0;
        el.style.setProperty('--hot', st.s.toFixed(3));
        el.style.setProperty('--dy', (-st.s * 0.07).toFixed(3) + 'em');
      });
      if (busy) raf = requestAnimationFrame(loop);
    };
    hero.addEventListener('pointermove', function (e) {
      mx = e.clientX; my = e.clientY;
      if (!raf && root.classList.contains('ready')) raf = requestAnimationFrame(loop);
    }, { passive: true });
    hero.addEventListener('pointerleave', function () {
      mx = -9999; my = -9999;
      if (!raf) raf = requestAnimationFrame(loop);
    });
  }

  /* ---------- Bouton magnétique ---------- */
  if (finePointer && !reduce) {
    $$('.magnet').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        el.style.translate = (dx * 14).toFixed(1) + 'px ' + (dy * 10).toFixed(1) + 'px';
      });
      el.addEventListener('pointerleave', function () { el.style.translate = '0 0'; });
    });
  }

  /* ---------- Défilement : progression, mots du profil, inclinaison du bandeau, navigation ---------- */
  var bar = document.querySelector('.progress i');
  var wordBlocks = $$('[data-words]').map(function (el) { return { el: el, words: $$('.rw', el), on: -1 }; });
  var track = document.querySelector('.marquee-track');
  var links = $$('.nav-links a[href^="#"]');
  var secs = links.map(function (a) { return { el: document.getElementById(a.getAttribute('href').slice(1)), link: a }; }).filter(function (o) { return o.el; });
  var lastY = window.scrollY, skewTimer, ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY, vh = window.innerHeight;
    var max = document.documentElement.scrollHeight - vh;
    if (bar) bar.parentNode.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);

    wordBlocks.forEach(function (b) {
      var r = b.el.getBoundingClientRect();
      var p = (vh * 0.82 - r.top) / (r.height + vh * 0.35);
      p = Math.max(0, Math.min(1, p));
      var n = reduce ? b.words.length : Math.round(p * b.words.length * 1.04);
      if (n === b.on) return;
      b.words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
      b.on = n;
    });

    if (track && !reduce) {
      var v = y - lastY;
      track.style.setProperty('--skew', Math.max(-7, Math.min(7, -v * 0.18)).toFixed(2) + 'deg');
      clearTimeout(skewTimer);
      skewTimer = setTimeout(function () { track.style.setProperty('--skew', '0deg'); }, 120);
    }
    lastY = y;

    if (secs.length) {
      var line = vh * 0.38, active = null;
      secs.forEach(function (o) { if (o.el.getBoundingClientRect().top <= line) active = o; });
      if (vh + y >= document.documentElement.scrollHeight - 4) active = secs[secs.length - 1];
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (active) active.link.setAttribute('aria-current', 'true');
    }
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Impression : tout visible, valeurs finales ---------- */
  window.addEventListener('beforeprint', function () {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
    revealEls.forEach(function (el) { el.classList.add('in'); });
    wordBlocks.forEach(function (b) { b.words.forEach(function (w) { w.classList.add('on'); }); });
  });
})();
