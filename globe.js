// COBE globe for the About section (decorative). build.mjs puts the vendored cobe@2 module (vendor/cobe.js, MIT)
// in front of this file, so `createGlobe` is already in scope. Nothing is drawn until the section is near the screen.
(() => {
  const wrap = document.getElementById("globe-wrap");
  const canvas = document.getElementById("globe");
  if (!wrap || !canvas || typeof createGlobe !== "function" || !("IntersectionObserver" in window)) return;
  wrap.classList.add("on");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOME = [36.98, -76.43]; // Newport News, VA: already shown in the hero label, so nothing new is published
  const START_PHI = -0.2368;    // COBE's phi is -(longitude + 90°) in radians, so this turns the globe to face HOME
  const SPEED = 0.00018;        // radians per millisecond, about one turn every 35 seconds
  let globe = null, failed = false, onScreen = false, raf = 0, last = 0, phi = START_PHI, width = 0;

  const build = () => {
    width = Math.round(canvas.clientWidth);
    if (!width) return;
    try {
      globe = createGlobe(canvas, {
        width, height: width, devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
        phi, theta: 0.28, dark: 1, diffuse: 1.2, mapSamples: 16000, mapBrightness: 6,
        baseColor: [0.22, 0.2, 0.4], markerColor: [0.66, 0.62, 1], glowColor: [0.25, 0.2, 0.55],
        markers: [{ location: HOME, size: 0.05 }]
      });
    } catch {
      // No WebGL (or it was blocked): the section simply has no globe.
      failed = true;
      wrap.classList.remove("on");
      return;
    }
    wrap.classList.add("ready");
  };

  const frame = (now) => {
    raf = 0;
    if (!globe || !onScreen) return;
    phi += Math.min(now - last, 50) * SPEED;
    last = now;
    globe.update({ phi });
    raf = requestAnimationFrame(frame);
  };
  const run = () => { if (raf || reduceMotion || !globe) return; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { if (raf) cancelAnimationFrame(raf); raf = 0; };

  // COBE paints the land dots once its map image has loaded, and it only repaints on update().
  // With reduced motion there is no spin loop, so repaint a few times at the start position.
  const settle = () => { if (reduceMotion) [150, 500, 1200].forEach((ms) => setTimeout(() => globe && globe.update({ phi }), ms)); };

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen && !globe && !failed) { build(); settle(); }
    if (onScreen) run(); else stop();
  }, { rootMargin: "200px" }).observe(wrap);

  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const next = Math.round(canvas.clientWidth);
      if (globe && next && next !== width) { width = next; globe.update({ width: next, height: next }); }
    }, 150);
  });
})();
