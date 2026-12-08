// ---------- the frame ----------
// A pen that draws everything larger: the point "from" on the page lands on
// the point "to", and everything else spreads out from it by "zoom". The
// system uses it to stand the tower large on the page with the wires
// sweeping out of it, while the whole tower still fits. Line weights stay
// the same: it is still one pen. Used only when LOOK.frame is on (system.js).

export function framed(pen, from, to, zoom) {
  function P(x, y) { return [to[0] + (x - from[0]) * zoom, to[1] + (y - from[1]) * zoom]; }
  var out = Object.create(pen);
  out.line = function (x1, y1, x2, y2) { var a = P(x1, y1), b = P(x2, y2); pen.line(a[0], a[1], b[0], b[1]); return out; };
  out.polyline = function (pts, closed) { pen.polyline(pts.map(function (q) { return P(q[0], q[1]); }), closed); return out; };
  out.circle = function (x, y, r) { var a = P(x, y); pen.circle(a[0], a[1], r * zoom); return out; };
  out.rect = function (x, y, w, h) { var a = P(x, y); pen.rect(a[0], a[1], w * zoom, h * zoom); return out; };
  ["stroke", "weight", "fill", "layer"].forEach(function (k) { out[k] = function (v) { pen[k](v); return out; }; });
  return out;
}
