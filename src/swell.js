// ---------- the swelling strands: the body's flesh on the steel ----------
// The rebuild, step 5 (8 Dec). Along each long line of the body's steel (a
// leg's edges, the body's corners, the head, the arms' chords) extra strands
// split off the line, swell outwards, away from the middle of that body
// part, and rejoin the same line further along, like muscle over bone. The
// busier the hour, the more of them and the further they swell. Every one
// starts and ends on its own steel, so none floats or ends in mid-air.
//
// chains: the lines of steel as they land on the page, each
//   { pts: [[x, y], ...] in order along the line, centre: [[x, y], ...] the
//   centre line of its body part, far: 0 (nearest the camera) to 1 }
// chance: this part's own random stream; load: 0 (4 a.m.) to 1 (10 p.m.)
// Returns the strands, each { pts, far }.

export var SWELL = {
  count: 5,        // strands that swell off each line at the busiest hour
  depth: 0.1,      // how far the furthest swells out, as a share of the line's length
  shortest: 0.3,   // the shortest stretch a strand swells along, as a share of the line
  curve: 2         // how late in the day they come (1: as the load; higher: later)
};

export function buildSwells(chains, chance, load) {
  var out = [], amount = Math.pow(load, SWELL.curve);
  chains.forEach(function (chain) {
    var line = resample(chain.pts, 0.5);
    if (line.length < 4) return;
    var length = line[line.length - 1].d;
    var n = Math.round(SWELL.count * amount);
    for (var k = 0; k < n; k++) {
      var span = chance.range(SWELL.shortest, 0.9) * length;
      var start = chance.range(0, length - span), end = start + span;
      var reach = SWELL.depth * length * amount * chance.range(0.3, 1);
      // which side is outwards: away from the part's centre line, where the strand is widest
      var mid = line[Math.min(line.length - 1, Math.round((start + end) / 2 / length * (line.length - 1)))];
      var c = nearest(chain.centre, [mid.x, mid.y]);
      if ((mid.x - c[0]) * mid.nx + (mid.y - c[1]) * mid.ny < 0) reach = -reach;
      var pts = [];
      line.forEach(function (p) {
        if (p.d < start || p.d > end) return;
        var t = (p.d - start) / span, b = reach * Math.pow(Math.sin(Math.PI * t), 1.5);
        pts.push([p.x + p.nx * b, p.y + p.ny * b]);
      });
      if (pts.length > 2) out.push({ pts: pts, far: chain.far });
    }
  });
  return out;
}

// the path split into even steps, each point knowing how far along it is
// (d) and which way is square to the path, smoothed over the joints (nx, ny)
function resample(pts, step) {
  var out = [], d = 0;
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!len) continue;
    var m = Math.max(1, Math.ceil(len / step));
    for (var k = 0; k < m; k++) out.push({ x: a[0] + (b[0] - a[0]) * k / m, y: a[1] + (b[1] - a[1]) * k / m, d: d + len * k / m });
    d += len;
  }
  var last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1], d: d });
  // the square direction at each point, from its neighbours a few steps away
  out.forEach(function (p, i) {
    var a = out[Math.max(0, i - 6)], b = out[Math.min(out.length - 1, i + 6)];
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    p.nx = -dy / l; p.ny = dx / l;
  });
  return out;
}

// the nearest point to q on a path
function nearest(path, q) {
  if (path.length === 1) return path[0];
  var best = path[0], bd = Infinity;
  for (var i = 0; i < path.length - 1; i++) {
    var a = path[i], b = path[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)) : 0;
    var p = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
