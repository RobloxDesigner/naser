// The turning metal N on the home page. The still picture (n.svg) stays for people who turn off motion,
// save data, or have a phone that can't draw 3D.
(function () {
  var box = document.querySelector("[data-hero]");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  var saving = navigator.connection && navigator.connection.saveData;
  if (!box || calm.matches || saving) return;
  function build() {
    var canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    // Reflections: a dark room with one red strip, one green strip and white light between them.
    var room = document.createElement("canvas");
    room.width = 512; room.height = 256;
    var c = room.getContext("2d");
    c.fillStyle = "#0b0d0f"; c.fillRect(0, 0, 512, 256);
    [[40, 46, "#ff2038"], [300, 46, "#10e070"], [170, 60, "#ffffff"], [430, 20, "#9fb0ba"]].forEach(function (s) {
      c.fillStyle = s[2]; c.fillRect(s[0], 40, s[1], 150);
    });
    c.fillStyle = "#59636a"; c.fillRect(0, 0, 512, 22);
    var texture = new THREE.CanvasTexture(room);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.encoding = THREE.sRGBEncoding;
    scene.environment = new THREE.PMREMGenerator(renderer).fromEquirectangular(texture).texture;
    var shape = new THREE.Shape();
    [[-1, -1.2], [-1, 1.2], [-0.42, 1.2], [0.46, -0.24], [0.46, 1.2], [1, 1.2], [1, -1.2], [0.42, -1.2], [-0.46, 0.24], [-0.46, -1.2]].forEach(function (p, i) {
      if (i) shape.lineTo(p[0], p[1]); else shape.moveTo(p[0], p[1]);
    });
    var letter = new THREE.Mesh(
      new THREE.ExtrudeGeometry(shape, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 5 }).center(),
      new THREE.MeshStandardMaterial({ color: 0xcfd5d9, metalness: 1, roughness: 0.24 })
    );
    var deck = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.25, 0.22, 72), new THREE.MeshStandardMaterial({ color: 0x4a5156, metalness: 1, roughness: 0.42 }));
    deck.position.y = -1.62;
    scene.add(letter, deck, new THREE.AmbientLight(0xffffff, 0.25));
    function lamp(color, x) {
      var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), new THREE.MeshBasicMaterial({ color: color }));
      bulb.position.set(x, -1.36, 0.7);
      var light = new THREE.PointLight(color, 5, 9, 2);
      light.position.set(x * 1.15, -0.5, 1.7);
      scene.add(bulb, light);
      return light;
    }
    var red = lamp(0xff2038, -1.7), green = lamp(0x10e070, 1.7);
    camera.position.set(0, 0.5, 9.6);
    camera.lookAt(0, -0.2, 0);
    var turnX = 0, turnY = 0, seen = true, running = false;
    function draw(ms) {
      var t = ms / 1000;
      letter.rotation.y = -0.5 + Math.sin(t * 0.7) * 0.55 + turnX * 0.5;
      letter.rotation.x = turnY * 0.2;
      letter.position.y = Math.sin(t * 1.3) * 0.06;
      red.intensity = 5 + Math.sin(t * 2) * 1.6;
      green.intensity = 5 - Math.sin(t * 2) * 1.6;
      renderer.render(scene, camera);
    }
    function loop(ms) {
      if (!seen || document.hidden || calm.matches) { running = false; return; }
      draw(ms);
      requestAnimationFrame(loop);
    }
    function start() { if (!running) { running = true; requestAnimationFrame(loop); } }
    box.appendChild(canvas);
    new ResizeObserver(function () {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw(performance.now());
      box.classList.add("live");
    }).observe(box);
    new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) start(); }).observe(box);
    document.addEventListener("visibilitychange", start);
    calm.addEventListener("change", start);
    box.parentElement.addEventListener("pointermove", function (e) {
      var r = box.getBoundingClientRect();
      turnX = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width - 0.5));
      turnY = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height - 0.5));
    });
    canvas.addEventListener("webglcontextlost", function () { box.classList.remove("live"); canvas.remove(); });
    start();
  }
  function load() {
    var s = document.createElement("script");
    s.src = "/hq/static/three-r128.min.js";
    s.onload = function () { try { build(); } catch (e) { box.classList.remove("live"); var c = box.querySelector("canvas"); if (c) c.remove(); } };
    document.head.appendChild(s);
  }
  if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 1500 }); else setTimeout(load, 300);
})();
