(() => {
  "use strict";
  // Keep the compact Home visible immediately, without entrance animations.
  if (document.body.dataset.page === "home") return;
  if (!window.Motion || !("IntersectionObserver" in window)) return;
  const { animate } = window.Motion;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
  const active = new Map();
  const ease = [0.22, 1, 0.36, 1];
  function reset(element) {
    active.get(element)?.stop();
    active.delete(element);
    element.style.removeProperty("opacity");
    element.style.removeProperty("transform");
  }
  function play(element, keyframes, options = {}) {
    if (reduced.matches || element.hidden) return;
    reset(element);
    active.set(element, animate(element, keyframes, { duration: 0.5, ease, ...options }));
  }
  // Elements remain visible without JavaScript or if motion is disabled.
  const reveal = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting);
    visible.forEach(({ target }, index) => {
      reveal.unobserve(target);
      if (target.contains(document.activeElement)) return;
      play(target, { opacity: [0.3, 1], y: [20, 0] }, { delay: Math.min(index * 0.055, 0.22) });
    });
  }, { threshold: 0.08 });
  const targets = document.querySelectorAll([
    ".section-heading", ".company-profile", ".company-hubs", ".company-detail",
    ".company-photo", ".service-card", ".office-card", ".home-service-card",
    ".home-stats .stat", ".gallery-card", ".clients-viewport", ".inquiry-banner",
  ].join(","));
  targets.forEach(element => reveal.observe(element));
  // Stagger the hero text without moving or resizing the background image.
  document.querySelectorAll(".hero-intro > *, .hero-signature").forEach((element, index) => {
    play(element, { opacity: [0.3, 1], y: [18, 0] }, { duration: 0.65, delay: index * 0.07 });
  });
  const toggle = document.getElementById("menu-toggle");
  const navigation = document.getElementById("main-nav");
  let wasOpen = false;
  new MutationObserver(() => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    if (open && !wasOpen) {
      play(navigation, { opacity: [0.4, 1], y: [-8, 0], scale: [0.98, 1] }, { duration: 0.24 });
    } else if (!open) reset(navigation);
    wasOpen = open;
  }).observe(toggle, { attributes: true, attributeFilter: ["aria-expanded"] });
  document.querySelectorAll("dialog").forEach(dialog => {
    new MutationObserver(() => {
      if (dialog.open) play(dialog, { opacity: [0.4, 1], scale: [0.97, 1] }, { duration: 0.24 });
      else reset(dialog);
    }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
  });
  const gallery = document.getElementById("gallery-grid");
  if (gallery) {
    new MutationObserver(records => {
      records.filter(record => !record.target.hidden).forEach(({ target }, index) => {
        play(target, { opacity: [0.4, 1], y: [12, 0] }, { duration: 0.32, delay: Math.min(index * 0.035, 0.14) });
      });
    }).observe(gallery, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
  }
  // Keyboard focus and preference changes never wait for an animation.
  document.addEventListener("focusin", event => {
    for (const element of active.keys()) {
      if (element.contains(event.target)) reset(element);
    }
  });
  reduced.addEventListener("change", () => {
    if (reduced.matches) {
      reveal.disconnect();
      for (const element of active.keys()) reset(element);
    }
  });
})();
