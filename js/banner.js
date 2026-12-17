// Welcome banner: the portrait flies in from the left as clusters of pixels
// that join up into the picture, then the real <img> takes over.
(() => {
  const portrait = document.querySelector('.welcome-portrait');
  const img = portrait?.querySelector('img');
  if (!portrait || !img) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    portrait.classList.add('is-assembled');
    return;
  }

  const CELL = 9; // size of one pixel block, in CSS pixels
  const GROUP = 4; // blocks per side of a cluster that travels together
  const FLIGHT = 1100; // ms for one cluster to fly into place
  const SPREAD = 1300; // ms between the first and last cluster leaving

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  // Where the image sits inside the box, matching object-fit / object-position.
  function fitRect(width, height) {
    const style = getComputedStyle(img);
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale =
      style.objectFit === 'contain'
        ? Math.min(width / iw, height / ih)
        : Math.max(width / iw, height / ih);
    const [px, py] = style.objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const dw = iw * scale;
    const dh = ih * scale;
    return { x: (width - dw) * (px || 0), y: (height - dh) * (py || 0), w: dw, h: dh };
  }

  function start() {
    const width = portrait.clientWidth;
    const height = portrait.clientHeight;
    if (!width || !height || !img.naturalWidth) {
      portrait.classList.add('is-assembled');
      return;
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Picture drawn once off-screen; the blocks are copied from it.
    const source = document.createElement('canvas');
    source.width = Math.round(width * dpr);
    source.height = Math.round(height * dpr);
    const sctx = source.getContext('2d');
    sctx.scale(dpr, dpr);
    const fit = fitRect(width, height);
    sctx.drawImage(img, fit.x, fit.y, fit.w, fit.h);
    const alpha = sctx.getImageData(0, 0, source.width, source.height).data;

    const canvas = document.createElement('canvas');
    canvas.className = 'portrait-pixels';
    canvas.setAttribute('aria-hidden', 'true');
    canvas.width = source.width;
    canvas.height = source.height;
    portrait.append(canvas);
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = false;

    // Clusters leave left to right, each with its own path, then blocks settle.
    const clusters = new Map();
    const blocks = [];
    for (let y = 0; y < height; y += CELL) {
      for (let x = 0; x < width; x += CELL) {
        const cx = Math.min(source.width - 1, Math.round((x + CELL / 2) * dpr));
        const cy = Math.min(source.height - 1, Math.round((y + CELL / 2) * dpr));
        if (alpha[(cy * source.width + cx) * 4 + 3] < 8) continue;
        const key = `${Math.floor(x / CELL / GROUP)},${Math.floor(y / CELL / GROUP)}`;
        if (!clusters.has(key)) {
          clusters.set(key, {
            dx: -(width * 0.45 + x * 0.6 + Math.random() * width * 0.5),
            dy: (Math.random() - 0.5) * height * 0.5,
            delay: (x / width) * SPREAD * 0.7 + Math.random() * SPREAD * 0.3,
          });
        }
        const group = clusters.get(key);
        blocks.push({
          x,
          y,
          dx: group.dx + (Math.random() - 0.5) * CELL * 6,
          dy: group.dy + (Math.random() - 0.5) * CELL * 6,
          delay: group.delay + Math.random() * 140,
        });
      }
    }

    const sCell = CELL * dpr;
    const total = SPREAD + FLIGHT + 160;
    let begin;
    function frame(now) {
      begin ??= now;
      const elapsed = now - begin;
      ctx.clearRect(0, 0, width, height);
      for (const b of blocks) {
        const t = (elapsed - b.delay) / FLIGHT;
        if (t <= 0) continue;
        const k = easeOut(Math.min(1, t));
        const size = CELL * (0.45 + 0.55 * k);
        const x = b.x + b.dx * (1 - k);
        const y = b.y + b.dy * (1 - k);
        ctx.globalAlpha = Math.min(1, t * 2.5);
        ctx.drawImage(source, b.x * dpr, b.y * dpr, sCell, sCell, x, y, size + 0.5, size + 0.5);
      }
      if (elapsed < total) {
        requestAnimationFrame(frame);
        return;
      }
      portrait.classList.add('is-assembled');
      canvas.classList.add('is-done');
      setTimeout(() => canvas.remove(), 700);
    }
    portrait.classList.add('is-assembling');
    requestAnimationFrame(frame);
  }

  const ready = img.complete ? Promise.resolve() : img.decode();
  ready.then(start, () => portrait.classList.add('is-assembled'));
})();
