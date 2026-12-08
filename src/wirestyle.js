// ---------- how a wire is drawn, so it stands apart from the steel ----------
// (Ayush, 8 Dec: "some kind of effect on the wires that'd make it stand out
// from the steel of the tower".) The steel is straight strands lying side by
// side; a wire is drawn differently, in one of these styles:
//
//   plain   strands side by side, like the steel
//   twist   a cable: its strands wind round each other in a long spiral
//   bundle  at a busy hour the wire splits into 2 to 4 lines held apart by
//           small spacers, as real high-voltage lines are
//   hum     a fine ripple along the wire that grows with the load
//
// pts: the wire's path on the page (mm); count: how many strands it has;
// heavy: 0 (light) to 1 (heaviest); gap: the space between strands (mm);
// view: the part of the page that ends up on the paper { x0, y0, x1, y1 },
// so only what lands on it is drawn.
// No randomness.

export var WIRESTYLE = {
  style: "bundle",   // B (Ayush, 8 Dec)
  twist: 14,       // mm along the wire for one full turn of the spiral
  apart: 2.2,      // mm between the lines of a bundle
  spacer: 18,      // mm between the spacers that hold a bundle apart
  hum: 1.0,        // mm the ripple swings to each side at the heaviest
  wave: 3.5        // mm from one ripple to the next
};

export function drawWire(pen, pts, count, heavy, gap, view) {
  var W = WIRESTYLE, s = W.style;
  // only the part on the page (and a little beyond) is drawn
  var line = resample(pts, 0.4).filter(function (p) {
    return p.x > view.x0 - 10 && p.x < view.x1 + 10 && p.y > view.y0 - 10 && p.y < view.y1 + 10;
  });
  if (line.length < 2) return;
  if (s === "twist") {
    var n = Math.max(3, count), r = Math.max(3 * gap, (n - 1) / 2 * gap);
    for (var k = 0; k < n; k++) {
      pen.polyline(along(line, function (d) { return r * Math.sin(2 * Math.PI * (d / W.twist + k / n)); }), false);
    }
  } else if (s === "bundle") {
    var c = 1 + Math.round(3 * heavy), per = Math.max(1, Math.round(count / c));
    var offs = [];
    for (var j = 0; j < c; j++) for (var q = 0; q < per; q++) offs.push((j - (c - 1) / 2) * W.apart + (q - (per - 1) / 2) * gap);
    offs.forEach(function (o) { pen.polyline(along(line, function () { return o; }), false); });
    if (c > 1) {                                   // the spacers, across the bundle
      var half = (c - 1) / 2 * W.apart + gap, next = W.spacer;
      line.forEach(function (p) {
        if (p.d < next) return;
        next += W.spacer;
        pen.line(p.x - p.nx * half, p.y - p.ny * half, p.x + p.nx * half, p.y + p.ny * half);
      });
    }
  } else if (s === "hum") {
    var a = W.hum * heavy;
    for (var h = 0; h < count; h++) {
      var off = (h - (count - 1) / 2) * gap;
      pen.polyline(along(line, function (d) { return off + a * Math.sin(2 * Math.PI * d / W.wave); }), false);
    }
  } else {
    for (var i = 0; i < count; i++) {
      var o2 = (i - (count - 1) / 2) * gap;
      pen.polyline(along(line, function () { return o2; }), false);
    }
  }
}

// the path split into even steps, each point knowing how far along it is
// (d) and which way is square to the path (nx, ny)
function resample(pts, step) {
  var out = [], d = 0;
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!len) continue;
    var nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    var m = Math.max(1, Math.ceil(len / step));
    for (var k = 0; k < m; k++) out.push({ x: a[0] + (b[0] - a[0]) * k / m, y: a[1] + (b[1] - a[1]) * k / m, nx: nx, ny: ny, d: d + len * k / m });
    d += len;
  }
  var last = pts[pts.length - 1], prev = out[out.length - 1] || { nx: 0, ny: 0 };
  out.push({ x: last[0], y: last[1], nx: prev.nx, ny: prev.ny, d: d });
  return out;
}

// the path moved to one side by offset(d) at each point
function along(line, offset) {
  return line.map(function (p) { var o = offset(p.d); return [p.x + p.nx * o, p.y + p.ny * o]; });
}
