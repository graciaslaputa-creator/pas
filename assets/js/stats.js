(() => {
  'use strict';
  const section = document.getElementById('statsSection');
  if (!section) return;
  const counters = [...section.querySelectorAll('.stat-number')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const format = (counter, value) => String(value).padStart(Number(counter.dataset.pad || 0), '0');
  let frame = 0;
  let played = false;
  let observer;
  function finish() {
    cancelAnimationFrame(frame);
    counters.forEach(counter => { counter.textContent = format(counter, Number(counter.dataset.target)); });
  }
  function animate() {
    if (played) return;
    played = true;
    observer?.disconnect();
    if (reducedMotion.matches) return finish();
    const began = performance.now();
    function update(now) {
      const progress = Math.min((now - began) / 1600, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counters.forEach(counter => {
        const start = Number(counter.dataset.start || 0);
        const target = Number(counter.dataset.target);
        counter.textContent = format(counter, Math.floor(start + eased * (target - start)));
      });
      if (progress < 1) frame = requestAnimationFrame(update);
      else finish();
    }
    frame = requestAnimationFrame(update);
  }
  // Final values are present in HTML for no-JS, assistive technology and reduced motion.
  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    played = true;
    finish();
  } else {
    observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) animate();
    }, {threshold:0.3});
    observer.observe(section);
  }
  reducedMotion.addEventListener('change', event => {
    if (event.matches) {
      played = true;
      observer?.disconnect();
      finish();
    }
  });
})();
