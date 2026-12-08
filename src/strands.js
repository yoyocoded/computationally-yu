// ---------- the figure's strands ----------
// The figure is made of the tower's own strands, the way the old build drew
// it (Ayush: "asymmetrical, tapering, basically part of the tower"). Some
// strands of each path's bundle leave the steel, bend out towards their
// target on the figure (targets.js), and come back to the steel at the end:
// fixed at both ends, free in between. This is the old build's method,
// fed now by the 3D tower and skeleton through the one camera, instead of
// flat outlines drawn by hand.
//
// For each strand:
//   - pull: how far it bends towards the target (0 = stays on the steel,
//     1 = lies on the target). In quiet hours most only lean away from the
//     steel; the busier the hour, the more of them go all the way, so the
//     figure sharpens gradually instead of switching on.
//   - it never bends more than REACH mm away from its steel
//   - each one sits a little apart from the others, and some stretches of
//     it stray further than others, so the bundle frays unevenly
//   - it is smoothed, so it sweeps rather than kinks
//   - it thins out at both ends (drawTapered)
//
// Paired by height: each point of a path bends sideways towards the
// figure's edge, on the path's own side, at the same height on the page
// (targets.js). Where there is no figure at that height, it stays on the steel.
// The two back corners aim a little inside the edge, so the front and back
// strands don't all land on one line.
//
// The randomness comes from the ward's own "strands" stream.

var COUNT = { body: 30, head: 12 };   // strands per path at the busiest hour
var N = 140;                          // points along each strand
var REACH = 110;                      // mm: the furthest a strand bends from its steel (raised a step at a time: 80, now 110)
var LOOSE = 1.5;                      // mm: how far apart strands sit (typically)

var BRACES = 10;                      // strands per brace at the busiest hour (raised from 4 for the legs, then for every part: Ayush, 3 Dec)
var BACK = 0.15;                      // how far inside the edge the back corners aim, as a share of the figure's half-width

export function buildStrands(paths, outline, camera, chance, load) {
  var out = [], reveal = Math.pow(load, 1.5);
  if (load <= 0) return out;
  paths.forEach(function (path) {
    var P = pairByHeight(resample(path.pts.map(camera.project), N), outline, path);
    var count = Math.round(COUNT[path.kind] * (0.3 + 0.7 * reveal) * load);
    for (var k = 0; k < count; k++) {
      var pull = Math.pow(chance.random(), 3 - 2.6 * reveal) * reveal;
      out.push(stray(P.path, P.target, pull, chance));
    }
  });
  return out;
}

// The braces' strands (Ayush, 3 Dec: "from the brace to another point
// inside the tower to define features like the knees and legs"). A few
// strands peel off a brace on the front or back face, follow the edge of a
// body part where that edge lies inside the tower on the page, and end on
// another piece of steel (a brace or a strut) near where the edge leaves off.
// Body parts outside the tower are left to the corner strands. The front
// face's braces go to the near side of the body, the back face's to the far
// side, so the two sides separate. The side faces are left alone: the camera
// sees them edge-on.
//
// Like the corner strands, each has a pull: at 0 it runs straight from steel
// to steel, at 1 it lies on the body's edge.
export function buildBraceStrands(tower, parts, camera, chance, load) {
  var out = [], reveal = Math.pow(load, 1.5);
  if (load <= 0) return out;
  var inside = towerInside(tower, camera);
  var mid = parts.reduce(function (s, q) { return s + q.depth; }, 0) / parts.length;   // the body's middle, front to back
  // the stretches of each part's edges that lie inside the tower
  var runs = [];
  parts.forEach(function (q) {
    q.edges.forEach(function (e) {
      var run = [];
      e.concat([null]).forEach(function (pt) {
        if (pt && inside(pt)) { run.push(pt); return; }
        if (run.length >= 3) runs.push({ pts: run, depth: q.depth });
        run = [];
      });
    });
  });
  // the steel a strand can end on: points along the front and back braces and struts
  var faceSteel = tower.members.filter(function (m) { return (m.role === "brace" || m.role === "strut") && m.a[2] * m.b[2] > 0; });
  function steelPoints(front) {
    var pts = [];
    faceSteel.forEach(function (m) {
      if ((m.a[2] > 0) !== front) return;
      var a = camera.project(m.a), b = camera.project(m.b);
      for (var k = 0; k <= 8; k++) pts.push([a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]);
    });
    return pts;
  }
  var steel = { true: steelPoints(true), false: steelPoints(false) };

  faceSteel.forEach(function (m) {
    if (m.role !== "brace") return;
    var front = m.a[2] > 0;
    var a = camera.project(m.a), b = camera.project(m.b), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    // the nearest stretch of edge on this face's side of the body
    var best = null, bestD = REACH;
    runs.forEach(function (r) {
      if (front ? r.depth < mid - 1 : r.depth > mid + 1) return;
      r.pts.forEach(function (pt) { var d = Math.hypot(pt[0] - c[0], pt[1] - c[1]); if (d < bestD) { bestD = d; best = r; } });
    });
    if (!best) return;
    var run = best.pts.slice();
    if (toSegment(run[0], a, b) > toSegment(run[run.length - 1], a, b)) run.reverse();   // start at the end nearer the brace
    var start = nearestOnSegment(run[0], a, b), end = nearest(run[run.length - 1], steel[front]);
    var path = resample([start, end], N), target = resample([start].concat(run, [end]), N);
    var count = Math.round(BRACES * (0.3 + 0.7 * reveal) * load);
    for (var k = 0; k < count; k++) {
      var pull = Math.pow(chance.random(), 3 - 2.6 * reveal) * reveal;
      out.push(stray(path, target, pull, chance));
    }
  });
  return out;
}

// whether a point on the page lies inside the tower's outline: between the
// left- and rightmost steel of its legs and body at that height
function towerInside(tower, camera) {
  var left = {}, right = {};
  tower.members.forEach(function (m) {
    if (m.role !== "leg" && m.role !== "spine") return;
    var a = camera.project(m.a), b = camera.project(m.b), n = Math.max(1, Math.ceil(Math.abs(b[1] - a[1])));
    for (var i = 0; i <= n; i++) {
      var x = a[0] + (b[0] - a[0]) * i / n, k = Math.round(a[1] + (b[1] - a[1]) * i / n);
      if (!(k in left) || x < left[k]) left[k] = x;
      if (!(k in right) || x > right[k]) right[k] = x;
    }
  });
  return function (pt) { var k = Math.round(pt[1]); return (k in left) && pt[0] > left[k] && pt[0] < right[k]; };
}

function nearestOnSegment(c, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
  var t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l));
  return [a[0] + dx * t, a[1] + dy * t];
}

function nearest(c, pts) {
  var best = pts[0], d = Infinity;
  pts.forEach(function (p) { var e = Math.hypot(p[0] - c[0], p[1] - c[1]); if (e < d) { d = e; best = p; } });
  return best;
}

// how far the point c is from the line between a and b, on the page
function toSegment(c, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
  var t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l));
  return Math.hypot(c[0] - a[0] - dx * t, c[1] - a[1] - dy * t);
}

// one strand: from the steel towards the target and back
// (opts, for the limbs' strands: loose = how far apart they sit, in mm;
// even = how much less some stretches fall short, 0 as before to 1 not at all;
// reach = the furthest they bend from the steel, in mm)
export function stray(path, target, pull, chance, opts) {
  opts = opts || {};
  var loose = opts.loose === undefined ? LOOSE : opts.loose, even = opts.even || 0, reach = opts.reach || REACH;
  var spread = chance.gauss(0, loose), pts = [];
  var knots = [];                                   // some stretches stray further than others
  for (var j = 0; j <= 6; j++) knots.push(even + (1 - even) * (0.25 + 0.75 * chance.random()));
  for (var i = 0; i <= N; i++) {
    var t = i / N;
    var env = ease(t / 0.06) * (opts.freeEnd ? 1 : ease((1 - t) / 0.06));   // fixed at both ends (or only the start), free in between
    var f = t * 6, j0 = Math.min(5, Math.floor(f)), u = f - j0, s = u * u * (3 - 2 * u);
    env *= knots[j0] * (1 - s) + knots[j0 + 1] * s;
    var dx = target[i][0] - path[i][0], dy = target[i][1] - path[i][1], d = Math.hypot(dx, dy);
    if (d > reach) { dx *= reach / d; dy *= reach / d; }
    var a = target[Math.max(0, i - 1)], b = target[Math.min(N, i + 1)];
    var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
    var pl = opts.pullAt ? opts.pullAt(t) : pull;      // a pull that changes along the strand (limbs.js: anchor points)
    pts.push([path[i][0] + (dx * pl - ty / tl * spread) * env,
              path[i][1] + (dy * pl + tx / tl * spread) * env]);
  }
  for (var pass = 0; pass < 4; pass++) {             // smooth it, so it sweeps rather than kinks
    for (var q = 1; q < pts.length - 1; q++) {
      pts[q] = [(pts[q - 1][0] + 2 * pts[q][0] + pts[q + 1][0]) / 4, (pts[q - 1][1] + 2 * pts[q][1] + pts[q + 1][1]) / 4];
    }
  }
  pts.from = path;                                  // the steel it left from, so that steel can thin there (transfer.js)
  return pts;
}

// each point of the path, and the figure's edge level with it on the path's side
function pairByHeight(path, outline, side) {
  var target = path.map(function (q) {
    var e = outline.edge(q[1], side.side);
    if (e === null) return q;                                  // no figure at this height: stay on the steel
    if (!side.front) {                                         // the back corners aim a little inside
      var o = outline.edge(q[1], -side.side);
      e = e + (o - e) * BACK / 2;
    }
    return [e, q[1]];
  });
  return { path: path, target: target };
}

// n+1 points spaced evenly along a line
export function resample(line, n) {
  if (line.length < 2) { var o = []; for (var z = 0; z <= n; z++) o.push(line[0]); return o; }
  var lens = [0];
  for (var i = 1; i < line.length; i++) lens.push(lens[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  var total = lens[lens.length - 1], out = [], seg = 1;
  for (var k = 0; k <= n; k++) {
    var want = total * k / n;
    while (seg < line.length - 1 && lens[seg] < want) seg++;
    var f = (want - lens[seg - 1]) / ((lens[seg] - lens[seg - 1]) || 1);
    out.push([line[seg - 1][0] + (line[seg][0] - line[seg - 1][0]) * f, line[seg - 1][1] + (line[seg][1] - line[seg - 1][1]) * f]);
  }
  return out;
}

function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }

// draw a strand thinning out at both ends, as if the pen were set down
// gently and lifted again. If its points carry their own weight (weight.js,
// [x, y, weight]), that weight is used along the way instead of one weight.
export function drawTapered(pen, pts, weight) {
  var n = pts.length - 1, t = Math.max(3, Math.round(n * 0.12));
  if (pts[0].length > 2) return drawWeighted(pen, pts, t);
  for (var i = 0; i < t; i++) pen.weight(weight * (i + 1) / (t + 1)).line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  pen.weight(weight).polyline(pts.slice(t, n - t + 1), false);
  for (i = n - t; i < n; i++) pen.weight(weight * (n - i) / (t + 1)).line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  pen.weight(weight);
}

// each little stretch at its own weight (rounded to 0.01 mm, so stretches of
// the same weight join into one line and the file stays small). Both ends
// fade out over FADE_END mm (or a third of the strand, if it is short), so
// where a strand is cut, at a gap or where it crosses steel, it thins away
// instead of stopping bluntly (Ayush, 8 Dec: "why are some strands breaking
// off abruptly?").
var FADE_END = 8;
function drawWeighted(pen, pts, t) {
  var n = pts.length - 1, along = [0];
  for (var k = 1; k <= n; k++) along.push(along[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
  var total = along[n], fade = Math.min(FADE_END, total / 3) || 1;
  var run = [pts[0]], current = null;
  for (var i = 0; i < n; i++) {
    var mid = (along[i] + along[i + 1]) / 2, end = Math.min(1, mid / fade, (total - mid) / fade);
    end = end * end * (3 - 2 * end);                                       // eased, so it thins smoothly
    var w = Math.round((pts[i][2] + pts[i + 1][2]) / 2 * end * 100) / 100;
    if (w !== current && run.length > 1) { if (current > 0) pen.weight(current).polyline(run, false); run = [pts[i]]; }
    current = w; run.push(pts[i + 1]);
  }
  if (run.length > 1 && current > 0) pen.weight(current).polyline(run, false);
  return pen;
}
