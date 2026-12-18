// Scroll reveal: sections animate in as they scroll into view.
//   data-reveal="up|left|right|zoom"        animates that element
//   data-reveal-group="up|left|right|zoom"  animates each child, one after another
//
// Accessibility (Section 508): content is never hidden by CSS. Everything is fully visible
// by default, so screen readers, magnifiers, accessibility checkers, print and full-page
// captures always see it. The entrance animation only plays at the moment an element scrolls
// into view, and not at all when the visitor prefers reduced motion.
(() => {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const STAGGER = 120; // ms between children of a group
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const FROM = {
    up: { translate: '0 3rem' },
    left: { translate: '-4rem 0' },
    right: { translate: '4rem 0' },
    zoom: { scale: '0.92', filter: 'blur(4px)' },
  };
  const TO = { translate: '0 0', scale: '1', filter: 'blur(0)' };

  for (const group of document.querySelectorAll('[data-reveal-group]')) {
    [...group.children].forEach((child, index) => {
      child.dataset.reveal ||= group.dataset.revealGroup;
      child.dataset.revealDelay = String(index * STAGGER);
    });
  }

  function play(item) {
    const from = FROM[item.dataset.reveal] ?? FROM.up;
    const to = Object.fromEntries(Object.keys(from).map((key) => [key, TO[key]]));
    item.animate(
      [
        { opacity: 0, ...from },
        { opacity: 1, ...to },
      ],
      {
        duration: 900,
        delay: Number(item.dataset.revealDelay) || 0,
        easing: EASE,
        fill: 'backwards', // hidden only while waiting for its stagger delay, never before
      },
    );
    item.classList.add('is-in-view'); // lets CSS start effects such as the flowing connectors
    drawIcons(item, Number(item.dataset.revealDelay) || 0);
  }

  // Line icons (svg.icon-draw, paths with pathLength="1") draw themselves stroke by stroke.
  function drawIcons(item, delay) {
    item.querySelectorAll('svg.icon-draw path').forEach((path, i) => {
      path.animate(
        [
          { strokeDasharray: '1 1', strokeDashoffset: 1 },
          { strokeDasharray: '1 1', strokeDashoffset: 0 },
        ],
        { duration: 900, delay: delay + 250 + i * 120, easing: 'ease-out', fill: 'backwards' },
      );
    });
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        play(entry.target);
      }
    },
    { threshold: 0 },
  );

  // Items already on screen when the page opens are left as they are.
  requestAnimationFrame(() => {
    for (const item of document.querySelectorAll('[data-reveal]')) {
      const box = item.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) continue;
      observer.observe(item);
    }
  });
})();
