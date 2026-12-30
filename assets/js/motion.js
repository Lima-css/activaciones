(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    var body = document.body;
    var cleanups = [];
    body.classList.add('motion-ready');

    var targets = document.querySelectorAll('.plantilla, section, .container__grid__item');
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('motion-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05 });
      targets.forEach(function (target) { observer.observe(target); });
      cleanups.push(function () { observer.disconnect(); });
    } else {
      targets.forEach(function (target) { target.classList.add('motion-visible'); });
    }

    var finePointer = window.matchMedia('(pointer: fine)');
    document.querySelectorAll('.plantilla').forEach(function (card) {
      var originalTransform = card.style.transform;
      var originalTransition = card.style.transition;
      function move(event) {
        if (!finePointer.matches) return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var x = (event.clientX - rect.left) / rect.width - 0.5;
        var y = (event.clientY - rect.top) / rect.height - 0.5;
        card.style.transition = 'transform 120ms ease-out';
        card.style.transform = 'perspective(900px) rotateX(' + (-y * 5) + 'deg) rotateY(' + (x * 5) + 'deg)';
      }
      function reset() {
        card.style.transition = 'transform 250ms ease-out';
        card.style.transform = originalTransform;
      }
      card.addEventListener('mousemove', move);
      card.addEventListener('mouseleave', reset);
      cleanups.push(function () {
        card.removeEventListener('mousemove', move);
        card.removeEventListener('mouseleave', reset);
        card.style.transform = originalTransform;
        card.style.transition = originalTransition;
      });
    });

    var style = document.createElement('style');
    style.textContent = '@keyframes motion-ripple{to{transform:translate(-50%,-50%) scale(4);opacity:0}}';
    document.head.appendChild(style);
    function ripple(event) {
      var button = event.target.closest('[class^="btn-"], [class*=" btn-"], [id^="btn-"], .header__link');
      if (!button) return;
      var rect = button.getBoundingClientRect();
      var wave = document.createElement('span');
      var size = Math.max(rect.width, rect.height);
      wave.setAttribute('aria-hidden', 'true');
      wave.style.cssText = 'position:fixed;pointer-events:none;z-index:9999;border-radius:50%;background:rgba(255,215,100,.45);width:' + size + 'px;height:' + size + 'px;left:' + event.clientX + 'px;top:' + event.clientY + 'px;transform:translate(-50%,-50%) scale(0);animation:motion-ripple 600ms ease-out forwards';
      body.appendChild(wave);
      wave.addEventListener('animationend', function () { wave.remove(); });
    }
    document.addEventListener('click', ripple);
    cleanups.push(function () { document.removeEventListener('click', ripple); style.remove(); });

    var progress = document.createElement('div');
    progress.id = 'motion-progreso';
    progress.setAttribute('aria-hidden', 'true');
    progress.style.cssText = 'position:fixed;top:0;left:0;z-index:9999;height:3px;width:100%;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#d6a23a,#ffe69a,#d6a23a);pointer-events:none';
    body.appendChild(progress);
    function updateProgress() {
      var root = document.documentElement;
      var distance = root.scrollHeight - root.clientHeight;
      progress.style.transform = 'scaleX(' + (distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0) + ')';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
    cleanups.push(function () {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      progress.remove();
    });

    function stopMotion(event) {
      if (!event.matches) return;
      cleanups.forEach(function (cleanup) { cleanup(); });
      body.classList.remove('motion-ready');
      document.querySelectorAll('[style*="motion-ripple"]').forEach(function (wave) { wave.remove(); });
      if (reduced.removeEventListener) reduced.removeEventListener('change', stopMotion);
    }
    if (reduced.addEventListener) reduced.addEventListener('change', stopMotion);
  });
}());
