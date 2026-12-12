/* motion.js — reveal-on-scroll + button ripple. No dependencies.
   Progressive enhancement: without JS everything stays visible. */
(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  document.documentElement.classList.add('js-motion');

  /* Reveal: tag section-level blocks, stagger siblings, observe once. */
  var targets = document.querySelectorAll(
    '.section-header,.showcase-header,.categories-filter,.library-filters,.search-box,.social-btn,.hero-trust>*'
  );
  if ('IntersectionObserver' in window && targets.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    targets.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.setProperty('--rd', String(i % 4));
      io.observe(el);
    });
    /* Safety: never leave content hidden if observer stalls. */
    setTimeout(function () {
      document.querySelectorAll('.reveal:not(.in)').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight) el.classList.add('in');
      });
    }, 2500);
  }

  /* Ripple on primary actions (delegated, works for dynamic cards too). */
  document.addEventListener('pointerdown', function (ev) {
    var btn = ev.target.closest('.btn,.filter-btn,.btn-download-big');
    if (!btn) return;
    var rect = btn.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height);
    var span = document.createElement('span');
    span.className = 'ripple';
    span.style.width = span.style.height = size + 'px';
    span.style.left = (ev.clientX - rect.left - size / 2) + 'px';
    span.style.top = (ev.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(span);
    setTimeout(function () { span.remove(); }, 600);
  }, { passive: true });
})();
