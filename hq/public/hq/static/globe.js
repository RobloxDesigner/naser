// Spinning dotted globe with NASER HQ businesses. No outside libraries. Drag to turn it; tap a glowing dot to open a business.
(function () {
  var canvas = document.getElementById("globe-canvas");
  var list = document.getElementById("globe-list");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var size = 640;
  canvas.width = size * dpr; canvas.height = size * dpr; ctx.scale(dpr, dpr);
  var R = size * 0.44, cx = size / 2, cy = size / 2, rad = Math.PI / 180;
  var land = [];
  try {
    var bin = atob(window.NASER_LAND || "");
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    var arr = new Int16Array(bytes.buffer);
    for (var j = 0; j + 1 < arr.length; j += 2) land.push([arr[j] / 10, arr[j + 1] / 10]);
  } catch (e) { land = []; }
  var places = [];
  var lambda0 = 60, phi0 = 25, dragging = false, lastX = 0, lastY = 0, moved = 0;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function project(lat, lng) {
    var phi = lat * rad, lam = (lng + lambda0) * rad, p0 = phi0 * rad;
    var cosc = Math.sin(p0) * Math.sin(phi) + Math.cos(p0) * Math.cos(phi) * Math.cos(lam);
    return { x: cx + R * Math.cos(phi) * Math.sin(lam), y: cy - R * (Math.cos(p0) * Math.sin(phi) - Math.sin(p0) * Math.cos(phi) * Math.cos(lam)), v: cosc };
  }
  var t = 0;
  function draw() {
    ctx.clearRect(0, 0, size, size);
    var g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
    g.addColorStop(0, "#1d3d5c"); g.addColorStop(1, "#0a1826");
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = "rgba(124,242,195,.35)"; ctx.lineWidth = 1.2; ctx.stroke();
    for (var i = 0; i < land.length; i++) {
      var p = project(land[i][0], land[i][1]);
      if (p.v <= 0) continue;
      ctx.fillStyle = "rgba(138,180,255," + (0.25 + 0.6 * p.v) + ")";
      ctx.fillRect(p.x - 1.1, p.y - 1.1, 2.2, 2.2);
    }
    t += 0.05;
    for (var k = 0; k < places.length; k++) {
      var q = project(places[k].lat, places[k].lng);
      places[k].screen = q;
      if (q.v <= 0) continue;
      var pulse = 6 + 3 * Math.sin(t + k);
      ctx.beginPath(); ctx.arc(q.x, q.y, pulse, 0, Math.PI * 2); ctx.fillStyle = "rgba(124,242,195,.18)"; ctx.fill();
      ctx.beginPath(); ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2); ctx.fillStyle = k === 0 ? "#ff5f7e" : "#7cf2c3"; ctx.fill();
    }
    if (!dragging && !reduce) lambda0 = (lambda0 + 0.12) % 360;
    requestAnimationFrame(draw);
  }
  function pos(e) { var r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * size / r.width, y: (e.clientY - r.top) * size / r.height }; }
  canvas.addEventListener("pointerdown", function (e) { dragging = true; moved = 0; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", function (e) {
    if (!dragging) return;
    var dx = e.clientX - lastX, dy = e.clientY - lastY; moved += Math.abs(dx) + Math.abs(dy);
    lambda0 += dx * 0.4; phi0 = Math.max(-80, Math.min(80, phi0 + dy * 0.4)); lastX = e.clientX; lastY = e.clientY;
  });
  canvas.addEventListener("pointerup", function (e) {
    dragging = false;
    if (moved > 6) return;
    var m = pos(e), best = null, bestD = 18;
    for (var k = 1; k < places.length; k++) {
      var s = places[k].screen; if (!s || s.v <= 0) continue;
      var d = Math.hypot(s.x - m.x, s.y - m.y); if (d < bestD) { bestD = d; best = places[k]; }
    }
    if (best) location.href = "/hq/b/" + encodeURIComponent(best.id);
  });
  fetch("/hq/api/places", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (data) {
    places = (data.places || []).filter(function (p) { return isFinite(p.lat) && isFinite(p.lng); });
    if (places.length) { lambda0 = -places[0].lng; phi0 = 30; }
    if (!list) return;
    places.slice(1).forEach(function (p) {
      var li = document.createElement("li"); var a = document.createElement("a");
      a.href = "/hq/b/" + encodeURIComponent(p.id); a.textContent = p.name;
      li.appendChild(a); li.appendChild(document.createTextNode(" · " + p.category + " · " + p.area)); list.appendChild(li);
    });
  }).catch(function () {});
  requestAnimationFrame(draw);
})();
