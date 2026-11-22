/* ==========================================================================
   home.js — movimenti della homepage. Una cosa alla volta.
   ========================================================================== */
(function () {
  'use strict';

  var IG = window.IG || { motion: false, fine: false };
  var motion = IG.motion;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- 1 · Il cerchio: i lavori si alternano lentamente ---------- */
  (function cerchio() {
    var box = $('[data-giro]');
    if (!box || !motion) return;
    var imgs = $$('img', box);
    var cap = $('.apertura__didascalia');
    var k = 0, timer = null, visibile = true;

    function mostra() {
      imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === k); });
      cap.textContent = imgs[k].getAttribute('data-didascalia');
    }
    function avvia() {
      if (timer) return;
      timer = setInterval(function () { k = (k + 1) % imgs.length; mostra(); }, 2800);
    }
    function ferma() { clearInterval(timer); timer = null; }

    new IntersectionObserver(function (es) {
      visibile = es[0].isIntersecting;
      visibile && !document.hidden ? avvia() : ferma();
    }).observe(box);
    document.addEventListener('visibilitychange', function () {
      visibile && !document.hidden ? avvia() : ferma();
    });
  })();

  /* ---------- 2 · Provino: la matita cerchia, poi barra, poi la scritta ---------- */
  var sez = $('.provino');
  var sheet = $('.provino__sheet');
  var segni = $$('.segno *', sheet);

  function visibili(sel) {
    return $$(sel, sheet).filter(function (svg) { return getComputedStyle(svg).display !== 'none'; });
  }

  if (motion && sez) {
    var finito = false;
    ScrollTrigger.create({
      trigger: sez,
      start: 'top 45%',
      once: true,
      onEnter: function () {
        var tl = gsap.timeline({ onComplete: function () { finito = true; } });
        visibili('.segno--cerchio').forEach(function (svg) {
          tl.to(svg.querySelector('ellipse'), { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' });
        });
        visibili('.segno--croce').forEach(function (svg) {
          $$('line', svg).forEach(function (l) {
            tl.to(l, { strokeDashoffset: 0, duration: 0.22, ease: 'power1.in' }, '+=0.08');
          });
        });
        tl.fromTo('.provino__mano', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, '+=0.2')
          .to('.provino__testo', { opacity: 1, duration: 0.5 });
      }
    });
    // se la finestra cambia (computer ↔ telefono) a disegno finito, tutti i segni restano tracciati
    window.addEventListener('resize', function () {
      if (finito) gsap.set(segni, { strokeDashoffset: 0 });
    });
  }

  /* ---------- 2b · La lente: solo con il mouse ---------- */
  (function lente() {
    if (!sez || !IG.fine) return;
    var lente = $('.provino__lente');
    var dentro = $('.provino__lente-dentro');
    var Z = 2.4, pronta = false;
    document.documentElement.classList.add('has-loupe');

    function costruisci() {
      dentro.innerHTML = '';
      var a = sez.getBoundingClientRect();
      var s = sheet.getBoundingClientRect();
      var fondo = document.createElement('div');
      fondo.style.cssText = 'position:absolute;left:0;top:0;background:var(--crema);width:' + a.width + 'px;height:' + a.height + 'px';
      var copia = sheet.cloneNode(true);
      copia.removeAttribute('role');
      copia.removeAttribute('aria-label');
      copia.style.cssText = 'position:absolute;margin:0;min-width:0;left:' + (s.left - a.left) + 'px;top:' + (s.top - a.top) + 'px;width:' + s.width + 'px';
      $$('img', copia).forEach(function (im) { im.loading = 'eager'; });
      fondo.appendChild(copia);
      dentro.appendChild(fondo);
      dentro.style.transform = 'scale(' + Z + ')';
      pronta = true;
    }

    sez.addEventListener('pointerenter', function (e) {
      if (e.pointerType !== 'mouse') return;
      costruisci();
      lente.classList.add('is-on');
      if (IG.cursor) IG.cursor.classList.add('is-hidden');
    });
    sez.addEventListener('pointerleave', function () {
      lente.classList.remove('is-on');
      if (IG.cursor) IG.cursor.classList.remove('is-hidden');
    });
    sez.addEventListener('pointermove', function (e) {
      if (!pronta || e.pointerType !== 'mouse') return;
      var a = sez.getBoundingClientRect();
      var x = e.clientX - a.left, y = e.clientY - a.top, r = lente.clientWidth / 2;
      lente.style.transform = 'translate(' + (x - r - 3) + 'px,' + (y - r - 3) + 'px)';
      dentro.style.left = (r - x * Z) + 'px';
      dentro.style.top = (r - y * Z) + 'px';
    });
    window.addEventListener('resize', function () { pronta = false; lente.classList.remove('is-on'); });
  })();

  /* ---------- 3 · Reel: prima si allarga, poi passa la scritta ---------- */
  var reel = $('.reel');
  var video = $('.reel__video');
  if (reel && video && motion) {
    video.removeAttribute('controls');
    var box = $('.reel__box'), parola = $('.reel__parola'), pin = $('.reel__pin');
    var margini = function () {
      var w = pin.clientWidth, h = pin.clientHeight;
      var bw = w <= 720 ? w * 0.86 : w * 0.46;
      var bh = bw * 9 / 16;
      return 'inset(' + Math.max(0, (h - bh) / 2) + 'px ' + (w - bw) / 2 + 'px round ' + (w <= 720 ? 14 : 18) + 'px)';
    };
    // sul telefono il video si allarga fino ai bordi ma resta 16:9, così non si taglia
    var pieno = function () {
      var w = pin.clientWidth, h = pin.clientHeight;
      if (w > 720) return 'inset(0px 0px round 0px)';
      return 'inset(' + Math.max(0, (h - w * 9 / 16) / 2) + 'px 0px round 0px)';
    };
    gsap.timeline({
      scrollTrigger: { trigger: reel, start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
    })
      .fromTo(box, { clipPath: margini }, { clipPath: pieno, ease: 'power2.inOut', duration: 1 })
      .fromTo(parola, { x: function () { return pin.clientWidth; }, yPercent: -50 },
        { x: function () { return -parola.offsetWidth; }, yPercent: -50, ease: 'none', duration: 1.3 })
      .fromTo('.reel__didascalia', { opacity: 0 }, { opacity: 1, duration: 0.3 })
      .to({}, { duration: 0.3 });

    // il video parte solo quando si vede
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    }, { threshold: 0.2 }).observe(box);
  }

  if (!motion) return; // da qui in poi solo movimento

  /* ---------- 4 · Lavori: le schede si aprono a tendina ---------- */
  ScrollTrigger.batch('.card__media', {
    start: 'top 88%',
    once: true,
    onEnter: function (lotto) {
      gsap.fromTo(lotto, { clipPath: 'inset(0% 0% 100% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: 0.25 });
      gsap.fromTo(lotto.map(function (m) { return m.querySelector('.card__a'); }), { scale: 1.18 },
        { scale: 1, duration: 1.6, ease: 'expo.out', stagger: 0.25, clearProps: 'transform' });
    }
  });

  /* ---------- 5 · Cosa faccio ---------- */
  gsap.from('.svc', {
    y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.12,
    scrollTrigger: { trigger: '.servizi__lista', start: 'top 75%', once: true }
  });

  /* ---------- 6 · Chi sono ---------- */
  gsap.from('.chi__testo > *', {
    y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.15,
    scrollTrigger: { trigger: '.chi', start: 'top 70%', once: true }
  });

  /* ---------- 7 · Fuori orario: lo scroll verticale muove la galleria (solo computer) ---------- */
  gsap.matchMedia().add('(min-width: 821px)', function () {
    var track = $('.fuori__track');
    gsap.fromTo(track, { x: 0 }, {
      x: function () { return -(track.scrollWidth - window.innerWidth); },
      ease: 'none',
      scrollTrigger: { trigger: '.fuori', start: 'top top', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
    });
  });

  /* ---------- 8 · Contatti ---------- */
  gsap.from('.contatti h2', {
    yPercent: 25, opacity: 0, duration: 1.2, ease: 'expo.out',
    scrollTrigger: { trigger: '.contatti', start: 'top 70%', once: true }
  });
})();
