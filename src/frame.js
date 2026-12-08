// ---------- the frame ----------
// A pen that draws everything larger, standing the tower's foot (foot, on
// the page) near the bottom of the page and keeping it centred across, so
// the figure fills more of the page and the wires sweep out of it. Line
// weights stay the same: it is still one pen. Used only when LOOK.frame is
// on (system.js).

export function framed(pen, page, foot, zoom) {
  var to = [page.width / 2, page.height * 0.96];
  function P(x, y) { return [to[0] + (x - foot[0]) * zoom, to[1] + (y - foot[1]) * zoom]; }
  var out = Object.create(pen);
  out.line = function (x1, y1, x2, y2) { var a = P(x1, y1), b = P(x2, y2); pen.line(a[0], a[1], b[0], b[1]); return out; };
  out.polyline = function (pts, closed) { pen.polyline(pts.map(function (q) { return P(q[0], q[1]); }), closed); return out; };
  out.circle = function (x, y, r) { var a = P(x, y); pen.circle(a[0], a[1], r * zoom); return out; };
  out.rect = function (x, y, w, h) { var a = P(x, y); pen.rect(a[0], a[1], w * zoom, h * zoom); return out; };
  ["stroke", "weight", "fill", "layer"].forEach(function (k) { out[k] = function (v) { pen[k](v); return out; }; });
  return out;
}
