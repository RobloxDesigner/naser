// Embers rising behind the profile: a burst when the page opens, then a slow drift.
(function () {
  var canvas = document.querySelector("[data-embers]");
  if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var draw = canvas.getContext("2d");
  var colors = ["#ff7a1a", "#ffb347", "#e01d33"];
  var embers = [], width = 0, height = 0, last = 0, frame = 0;

  function resize() {
    var scale = Math.min(devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * scale;
    canvas.height = height * scale;
    draw.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function add(burst) {
    embers.push({
      x: Math.random() * width,
      y: burst ? 190 + Math.random() * 120 : height * (0.4 + Math.random() * 0.6),
      up: (burst ? 60 : 18) + Math.random() * (burst ? 150 : 30),
      sway: Math.random() * 6.3,
      size: 0.8 + Math.random() * (burst ? 2.6 : 1.6),
      life: 0,
      span: (burst ? 1.4 : 5) + Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
  function tick(now) {
    var step = Math.min((now - last) / 1000, 0.05);
    last = now;
    draw.clearRect(0, 0, width, height);
    if (embers.length < width / 22 && Math.random() < 0.3) add(false);
    embers = embers.filter(function (e) { return (e.life += step) < e.span; });
    embers.forEach(function (e) {
      e.y -= e.up * step;
      e.x += Math.sin(e.sway + e.life * 2) * 14 * step;
      draw.globalAlpha = Math.sin(Math.PI * e.life / e.span) * 0.85;
      draw.fillStyle = e.color;
      draw.beginPath();
      draw.arc(e.x, e.y, e.size, 0, 6.3);
      draw.fill();
    });
    frame = requestAnimationFrame(tick);
  }
  function start() {
    cancelAnimationFrame(frame);
    if (document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  resize();
  for (var i = 0; i < 90; i++) add(true);
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", start);
  start();
})();
