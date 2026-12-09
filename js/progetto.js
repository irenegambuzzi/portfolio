/* ==========================================================================
   progetto.js — movimenti del modello "pagina progetto".
   Funziona su ogni pagina che usa le sezioni .p-*: quelle che mancano
   vengono semplicemente saltate.
   ========================================================================== */
(function () {
  'use strict';

  var IG = window.IG || { motion: false };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Le parole della frase si avvolgono in <span>: il testo resta quello scritto nell'HTML.
  $$('[data-parole]').forEach(function (p) {
    var parole = p.textContent.trim().split(/\s+/);
    var frase = p.textContent.trim();
    p.innerHTML = '<span class="visually-hidden">' + frase + '</span>' +
      parole.map(function (w) { return '<span class="w" aria-hidden="true">' + w + '</span>'; }).join(' ');
  });

  /* ---------- Telefono: il carosello si sfoglia da solo ---------- */
  (function sfoglia() {
    var car = $('[data-sfoglia]');
    if (!car || !IG.motion) return;
    var nastro = $('.post__nastro', car);
    var punti = $$('.post__punti i');
    var n = nastro.children.length, k = 0, timer = null;
    function avanti() {
      k = (k + 1) % n;
      nastro.style.transform = 'translateX(' + (-100 * k) + '%)';
      punti.forEach(function (d, j) { d.classList.toggle('is-on', j === k); });
    }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!timer) timer = setInterval(avanti, 2200); }
      else { clearInterval(timer); timer = null; }
    }).observe(car);
  })();

  /* ---------- TV: si accende quando arrivi, l'audio parte solo se lo chiedi ---------- */
  $$('.tv').forEach(function (tv) {
    var v = tv.querySelector('video');
    var bottoni = $$('[data-audio]');
    v.removeAttribute('controls');
    v.muted = true;
    var aggiorna = function () {
      bottoni.forEach(function (b) {
        b.setAttribute('aria-pressed', String(!v.muted));
        var t = b.querySelector('[data-testo]');
        if (t) t.textContent = v.muted ? t.getAttribute('data-spento') : t.getAttribute('data-acceso');
      });
    };
    bottoni.forEach(function (b) {
      b.addEventListener('click', function () {
        v.muted = !v.muted;
        if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        aggiorna();
      });
    });
    aggiorna();
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) {
        tv.classList.add('is-accesa');
        // con il movimento ridotto il video parte solo se lo chiedi
        if (IG.motion || !v.muted) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else {
        v.pause();
      }
    }, { threshold: 0.45 }).observe(tv);
  });

  if (!IG.motion) return; // da qui in poi solo movimento

  var root = document.documentElement;
  var attesa = root.classList.contains('shutter-in') ? 0.85 : 0.2; // prima si apre l'otturatore

  /* ---------- 1 · Intro: prima il titolo, poi i dati ---------- */
  if ($('.p-intro')) {
    gsap.timeline({ delay: attesa })
      .from('.p-intro .riga > span', { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.1 })
      .from('.p-intro__dati > div', { opacity: 0, y: 20, duration: 0.7, stagger: 0.07 }, '-=0.3')
      .from('.p-intro__indietro', { opacity: 0, duration: 0.4 });
  }

  /* ---------- 2 · Logo: il cerchio si disegna, poi il disco si apre ---------- */
  if ($('.p-logo')) {
    gsap.timeline({ scrollTrigger: { trigger: '.p-logo', start: 'top top', end: 'bottom bottom', scrub: 1 } })
      .to('.p-logo__anello circle', { strokeDashoffset: 0, ease: 'none', duration: 1 })
      .to('.p-logo__disco', { clipPath: 'circle(50% at 50% 50%)', ease: 'power2.inOut', duration: 1 })
      .from('.p-logo__segno', { scale: 1.35, ease: 'power2.out', duration: 1 }, '<')
      .to('.p-logo__testo', { opacity: 1, duration: 0.4 }, '+=0.1')
      .to({}, { duration: 0.4 });
  }

  /* ---------- 3 · Colori: il nome sale mentre il campione copre il precedente ---------- */
  $$('.p-colori__campione').forEach(function (s) {
    gsap.from(s.querySelector('.p-colori__nome'), {
      yPercent: 60, opacity: 0, ease: 'none',
      scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 25%', scrub: true }
    });
  });

  /* ---------- 4 · Idea: una parola alla volta ---------- */
  $$('[data-parole]').forEach(function (p) {
    gsap.to(p.querySelectorAll('.w'), {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 40%', scrub: true }
    });
  });

  /* ---------- 5 · Carosello: il mazzo si apre a ventaglio ---------- */
  var mazzo = $('.p-carosello__mazzo');
  if (mazzo) {
    var carte = $$('li', mazzo), n = carte.length, mezzo = (n - 1) / 2;
    carte.forEach(function (c, i) {
      gsap.set(c, { zIndex: n - i, rotate: (i - mezzo) * 2.2, y: i * -4 });
    });
    // distanza tra le carte: la più larga che resta dentro lo schermo
    var passo = function () {
      var w = window.innerWidth, cw = mazzo.offsetWidth;
      var max = ((w / 2 - cw / 2 - 16) / mezzo) / cw * 100;
      return Math.min(112, max);
    };
    var ft = gsap.timeline({
      scrollTrigger: { trigger: '.p-carosello', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
    });
    carte.forEach(function (c, i) {
      var o = i - mezzo;
      ft.to(c, {
        xPercent: function () { return o * passo(); },
        y: Math.abs(o) * 26, rotate: o * 4, rotationY: o * -9, z: -Math.abs(o) * 60,
        ease: 'power3.inOut', duration: 1
      }, 0);
    });
    ft.fromTo('.p-carosello__testo', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3 })
      .to({}, { duration: 0.3 });
  }

  /* ---------- 6 · Telefoni ---------- */
  if ($('.p-telefoni')) {
    gsap.from('.telefono', {
      y: 120, rotate: function (i) { return i ? 5 : -5; }, opacity: 0,
      duration: 1.3, ease: 'expo.out', stagger: 0.25,
      scrollTrigger: { trigger: '.p-telefoni', start: 'top 70%', once: true }
    });
  }

  /* ---------- Fogli: arrivano sul tavolo uno alla volta ---------- */
  var tavolo = $('.p-fogli__tavolo');
  if (tavolo) {
    // posizione finale di ogni foglio: data-x / data-y in % del tavolo, data-r in gradi
    var posa = function (li) {
      var w = tavolo.clientWidth, telefono = w <= 820;
      return {
        x: (parseFloat(li.getAttribute('data-x')) || 0) / 100 * w * (telefono ? 0.55 : 1),
        y: (parseFloat(li.getAttribute('data-y')) || 0) / 100 * tavolo.clientHeight
      };
    };
    var tf = gsap.timeline({
      scrollTrigger: { trigger: '.p-fogli', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
    });
    $$('li', tavolo).forEach(function (li) {
      var r = parseFloat(li.getAttribute('data-r')) || 0;
      tf.fromTo(li,
        { xPercent: -50, yPercent: -50, x: function () { return posa(li).x; }, y: function () { return window.innerHeight; }, rotation: r * 3 },
        { xPercent: -50, yPercent: -50, x: function () { return posa(li).x; }, y: function () { return posa(li).y; }, rotation: r, ease: 'power3.out', duration: 1 });
    });
    tf.to({}, { duration: 0.4 });
  }

  /* ---------- Grande: prima la foto si apre, poi la didascalia ---------- */
  $$('.p-grande').forEach(function (s) {
    var tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top top', end: 'bottom bottom', scrub: 1 } });
    tl.fromTo(s.querySelector('.p-grande__cornice'), { clipPath: 'inset(22% 24% round 12px)' },
      { clipPath: 'inset(0% 0% round 0px)', ease: 'power2.inOut', duration: 1 })
      .fromTo(s.querySelector('.p-grande__cornice img'), { scale: 1.2 }, { scale: 1, ease: 'power2.out', duration: 1 }, '<');
    var cap = s.querySelector('figcaption');
    if (cap) tl.fromTo(cap, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    tl.to({}, { duration: 0.3 });
  });

  /* ---------- Sequenza: ogni foto si scopre quando arriva, poi scorre appena ---------- */
  $$('.p-sequenza__cornice').forEach(function (c) {
    var img = c.querySelector('img');
    gsap.timeline({ scrollTrigger: { trigger: c, start: 'top 85%', once: true } })
      .fromTo(c, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out' });
    gsap.fromTo(img, { scale: 1.12, yPercent: -4 }, {
      scale: 1.12, yPercent: 4, ease: 'none',
      scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true }
    });
  });

  /* ---------- Video: prima si allarga, poi la didascalia; parte solo quando si vede ---------- */
  $$('.p-video').forEach(function (s) {
    var pin = s.querySelector('.p-video__pin'), box = s.querySelector('.p-video__box'), v = s.querySelector('video');
    v.removeAttribute('controls');
    var margini = function () {
      var w = pin.clientWidth, h = pin.clientHeight, bw = w <= 720 ? w * 0.86 : w * 0.46, bh = bw * 9 / 16;
      return 'inset(' + Math.max(0, (h - bh) / 2) + 'px ' + (w - bw) / 2 + 'px round ' + (w <= 720 ? 14 : 18) + 'px)';
    };
    var tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true } })
      .fromTo(box, { clipPath: margini }, { clipPath: function () {
        var w = pin.clientWidth, h = pin.clientHeight;
        // sul telefono il video resta 16:9: si allarga ai bordi senza tagliarsi
        return w > 720 ? 'inset(0px 0px round 0px)' : 'inset(' + Math.max(0, (h - w * 9 / 16) / 2) + 'px 0px round 0px)';
      }, ease: 'power2.inOut', duration: 1 });
    var cap = s.querySelector('.p-video__didascalia');
    if (cap) tl.fromTo(cap, { opacity: 0 }, { opacity: 1, duration: 0.3 });
    tl.to({}, { duration: 0.3 });
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else v.pause();
    }, { threshold: 0.2 }).observe(box);
  });

  /* ---------- Capitolo: il titolo sale una volta ---------- */
  $$('.p-capitolo').forEach(function (s) {
    gsap.from(s.querySelectorAll('.p-capitolo__numero, h2, .p-capitolo__testo'), {
      y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.15,
      scrollTrigger: { trigger: s, start: 'top 70%', once: true }
    });
  });

  /* ---------- Galleria: lo scroll verticale la muove in orizzontale (solo computer) ---------- */
  if ($('.p-galleria__track')) {
    gsap.matchMedia().add('(min-width: 821px)', function () {
      var tr = $('.p-galleria__track');
      gsap.fromTo(tr, { x: 0 }, {
        x: function () { return -(tr.scrollWidth - window.innerWidth); },
        ease: 'none',
        scrollTrigger: { trigger: '.p-galleria', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
      });
    });
  }

  /* ---------- Soglia: una lettera alla volta, poi il sottotitolo, poi la dedica ---------- */
  $$('.p-soglia').forEach(function (s) {
    var h = s.querySelector('h1');
    var testo = h.textContent;
    h.setAttribute('aria-label', testo);
    // ogni parola resta intera (non va a capo a metà); la ß resta ß anche nel maiuscolo, come nel libro
    h.innerHTML = testo.split(' ').map(function (parola) {
      return '<span class="p-soglia__parola">' + parola.split('').map(function (c) {
        return '<span class="l' + (c === 'ß' ? ' l--ss' : '') + '" aria-hidden="true">' + c + '</span>';
      }).join('') + '</span>';
    }).join(' ');
    gsap.timeline({ delay: attesa + 0.3 })
      .to(s.querySelector('.p-soglia__sopra'), { opacity: 0.6, duration: 0.8 })
      .to(h.querySelectorAll('.l'), { opacity: 1, duration: 0.9, ease: 'power1.inOut', stagger: 0.11 })
      .to(s.querySelector('.p-soglia__sotto'), { opacity: 0.75, duration: 1.2 }, '+=0.3')
      .to(s.querySelector('.p-soglia__dedica'), { opacity: 0.5, duration: 1.2 }, '+=0.4');
  });

  /* ---------- Nebbia: ogni foto si schiarisce quando arriva al centro ---------- */
  $$('.p-nebbia img').forEach(function (img) {
    gsap.fromTo(img, { filter: 'blur(16px) brightness(1.18)', opacity: 0.35 }, {
      filter: 'blur(0px) brightness(1)', opacity: 1, ease: 'none',
      scrollTrigger: { trigger: img, start: 'top 95%', end: 'center 55%', scrub: true }
    });
  });

  /* ---------- Reperti: compaiono uno dopo l'altro ---------- */
  if ($('.p-reperti')) {
    ScrollTrigger.batch('.p-reperti li', {
      start: 'top 88%', once: true,
      onEnter: function (lotto) {
        gsap.fromTo(lotto, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.18 });
      }
    });
  }

  /* ---------- Velina: il foglio traslucido si solleva dal ritratto ---------- */
  $$('.p-velina__foglio').forEach(function (f) {
    var fig = f.parentElement;
    gsap.fromTo(f, { yPercent: 0, rotation: 0, opacity: 1 }, {
      yPercent: -105, rotation: -2.5, opacity: 0.0, ease: 'power1.in',
      scrollTrigger: { trigger: fig, start: 'top 70%', end: 'center 40%', scrub: true }
    });
  });

  /* ---------- 7 · Piano: due file di copertine in direzioni opposte ---------- */
  if ($('.p-piano')) {
    var st = { trigger: '.p-piano', start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo('.p-piano__fila--1', { xPercent: 0 }, { xPercent: -30, ease: 'none', scrollTrigger: st });
    gsap.fromTo('.p-piano__fila--2', { xPercent: -30 }, { xPercent: 0, ease: 'none', scrollTrigger: Object.assign({}, st) });
  }

  /* ---------- 8 · Rubriche ---------- */
  if ($('.p-rubriche')) {
    gsap.from('.p-rubriche li', {
      y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.15,
      scrollTrigger: { trigger: '.p-rubriche', start: 'top 75%', once: true }
    });
  }
})();
