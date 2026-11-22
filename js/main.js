/* ==========================================================================
   main.js — condiviso da tutte le pagine.
   Scroll morbido (Lenis), cursore a punto, otturatore tra le pagine.
   Nessun testo visibile vive qui: tutti i testi stanno nell'HTML.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';

  // Senza GSAP niente animazioni: si torna alla pagina statica, già completa.
  if (!hasGsap) root.classList.remove('motion');

  var motion = root.classList.contains('motion');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  var IG = (window.IG = { motion: motion, fine: finePointer, lenis: null });

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Scroll morbido ---------- */
  if (motion && window.Lenis) {
    var lenis = new Lenis({ lerp: 0.09 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    IG.lenis = lenis;
  }

  // Link interni alla stessa pagina (#lavori, #contatti…): scorrono morbidi.
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    var target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    if (IG.lenis) IG.lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView();
    // il focus segue lo scorrimento, per chi usa la tastiera
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });

  /* ---------- Otturatore: due tendine nere tra una pagina e l'altra ---------- */
  var shutters = document.querySelectorAll('.shutter');
  if (shutters.length) {
    shutters[1].addEventListener('animationend', function () { root.classList.remove('shutter-in'); });
  }
  if (motion) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target && a.target !== '_self') return;
      if (a.hasAttribute('download')) return;
      var url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // stessa pagina: ci pensa lo scroll
      e.preventDefault();
      root.classList.add('is-leaving');
      try { sessionStorage.setItem('ig-shutter', '1'); } catch (err) {}
      setTimeout(function () { location.href = url.href; }, 600);
    });
    // tornando indietro con la cache del browser, la pagina deve riaprirsi
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) root.classList.remove('is-leaving', 'shutter-in');
    });
  }

  /* ---------- Cursore a punto, solo con mouse ---------- */
  var cursor = document.querySelector('.cursor');
  if (cursor && motion && finePointer) {
    root.classList.add('has-cursor');
    var label = cursor.querySelector('span');
    var cx = gsap.quickTo(cursor, 'x', { duration: 0.18, ease: 'power3' });
    var cy = gsap.quickTo(cursor, 'y', { duration: 0.18, ease: 'power3' });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      cursor.classList.add('is-visible');
      cx(e.clientX); cy(e.clientY);
    });
    document.documentElement.addEventListener('pointerleave', function () { cursor.classList.remove('is-visible'); });
    document.addEventListener('pointerover', function (e) {
      var open = e.target.closest('[data-cursor]');
      var link = e.target.closest('a, button, [role="button"]');
      if (open) label.textContent = open.getAttribute('data-cursor');
      cursor.classList.toggle('is-open', !!open);
      cursor.classList.toggle('is-link', !open && !!link);
    });
    IG.cursor = cursor;
  }

  /* ---------- Barra: sul telefono si nasconde scorrendo giù, torna scorrendo su ---------- */
  var bar = document.querySelector('.bar');
  if (bar) {
    var ultimo = window.scrollY, piccolo = window.matchMedia('(max-width: 820px)');
    var guarda = function () {
      var y = window.scrollY;
      if (!piccolo.matches || y < 80 || y < ultimo - 4) bar.classList.remove('bar--via');
      else if (y > ultimo + 4) bar.classList.add('bar--via');
      ultimo = y;
    };
    window.addEventListener('scroll', guarda, { passive: true });
    bar.addEventListener('focusin', function () { bar.classList.remove('bar--via'); });
  }

  /* ---------- Ricalcolo dopo font e immagini ---------- */
  if (hasGsap) {
    var refresh = function () { ScrollTrigger.refresh(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
    window.addEventListener('load', refresh);
  }
})();
