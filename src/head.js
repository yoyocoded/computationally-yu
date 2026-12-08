// ---------- the head ----------
// The head (Ayush, 3 Dec: step 5, "the head is the most important part").
// Like the braces' strands, it is drawn by strands that peel off the steel
// nearest the head, run along part of its outline, and end on other steel
// nearby.
//
// Its shape: a rough circle round the skeleton's own head (Ayush, 3 Dec: "the
// head is way too large. keep it a rough circle around the skeleton"). It
// was skull, jaw and chin as three balls, which came out far bigger. The
// strands' own waviness keeps it rough.
//
// The light comes from the camera (Ayush, 3 Dec), so the head's outline,
// where it turns away from us, gets the strands, and the middle of the face is
// left empty: the empty space models it.
//
// Each strand takes a stretch of the outline (the crown, the back of the
// skull, the jaw...), between a quarter and a half of the way round. It
// starts and ends on the steel nearest the ends of that stretch, outside the
// head. Like the others it has a pull: at 0 it curves round the head at a
// distance, out on the steel around the head (8 Dec: the fan), at 1 it lies on the outline. So no
// strand cuts across the face (Ayush, 3 Dec), whatever its pull. The busier the hour, the more strands and the more of
// them go all the way. Its randomness comes from the ward's own "head" stream.

import { stray, resample } from "./strands.js";

var COUNT = 40;                        // strands at the busiest hour
var BALLS = [                          // [up, forward, radius, width], as shares of the skeleton head's radius
  [0, 0, 1, 1]                         // one ball, the skeleton's head
];

export function buildHead(sk, tower, camera, chance, load) {
  var out = [], reveal = Math.pow(load, 1.5);
  if (load <= 0) return out;
  var outline = headOutline(sk, camera);
  var inside = insideOf(outline), steel = steelPoints(tower, camera).filter(function (q) { return !inside(q); });
  var c = outline.slice(1).reduce(function (s, q) { return [s[0] + q[0] / (outline.length - 1), s[1] + q[1] / (outline.length - 1)]; }, [0, 0]);
  // for each point of the outline, the steel straight out from it: how far
  // a strand with no pull lies from the head there (the fan)
  var far = steelAround(outline, c, tower, camera, inside);
  var n = outline.length - 1, count = Math.round(COUNT * (0.3 + 0.7 * reveal) * load);
  for (var k = 0; k < count; k++) {
    var from = chance.int(0, n - 1), len = Math.round(n * chance.range(0.25, 0.5));
    var arc = [];
    for (var i = 0; i <= len; i++) arc.push(outline[(from + i) % n]);
    if (chance.random() < 0.5) { arc.reverse(); arc.reversed = true; }
    var start = nearest(arc[0], steel), end = nearest(arc[arc.length - 1], steel);
    // A. the fan (Ayush, 8 Dec: "the head is the same weight throughout").
    // With no pull, the strand lies out on the steel around this stretch of
    // the head (straight out from the head's centre, at each point); with
    // full pull, on the head's outline. So strands that only lean stay with
    // the tower and only those that go all the way make the ring. Every
    // point lies straight out from the outline, never inside it, so no
    // strand crosses the face.
    var out0 = [];
    for (i = 0; i <= len; i++) out0.push(far[(from + i) % n]);
    if (arc.reversed) out0.reverse();
    // spaced by point, not by length, so each point of the path stays level
    // with its own point on the outline
    var path = byPoint([start].concat(out0, [end]), 140);
    var target = byPoint([start].concat(arc, [end]), 140);
    var pull = Math.pow(chance.random(), 3 - 2.6 * reveal) * reveal;
    out.push(stray(path, target, pull, chance));
  }
  return out;
}

// n+1 points along a line, spaced evenly by its points rather than its length
function byPoint(line, n) {
  var out = [];
  for (var k = 0; k <= n; k++) {
    var f = k / n * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), u = f - i;
    out.push([line[i][0] + (line[i + 1][0] - line[i][0]) * u, line[i][1] + (line[i + 1][1] - line[i][1]) * u]);
  }
  return out;
}

// For each point of the outline, the first steel met going straight out
// from the head's centre through it (looking at most WIDE_MAX times the
// head's size out; where there is none, close round the head). Smoothed round the head, so the
// strands lying out there sweep rather than jump from one bar to the next.
var WIDE_MAX = 2.0;   // the furthest out a strand with no pull lies, as a share of the head's size
var OPEN = 1.35;      // where there's no steel near, a strand with no pull goes round at this share of the head's size
var ROUND = 200;      // passes of smoothing round the head, so the fan's outer edge is a gentle curve, not lumps
function steelAround(outline, c, tower, camera, inside) {
  var grid = {}, CELL = 2;
  tower.members.forEach(function (m) {
    var a = camera.project(m.a), b = camera.project(m.b), n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (var k = 0; k <= n; k++) {
      var p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
      if (inside(p)) continue;
      var key = Math.floor(p[0] / CELL) + "," + Math.floor(p[1] / CELL);
      (grid[key] = grid[key] || []).push(p);
    }
  });
  function onSteel(q) {
    var i = Math.floor(q[0] / CELL), j = Math.floor(q[1] / CELL);
    for (var a = i - 1; a <= i + 1; a++) for (var b = j - 1; b <= j + 1; b++) {
      var cell = grid[a + "," + b];
      if (cell) for (var k = 0; k < cell.length; k++) if (Math.hypot(cell[k][0] - q[0], cell[k][1] - q[1]) < 1) return true;
    }
    return false;
  }
  var reach = outline.map(function (q) {
    var dx = q[0] - c[0], dy = q[1] - c[1], r = Math.hypot(dx, dy) || 1, ux = dx / r, uy = dy / r;
    for (var d = 0; d <= r * (WIDE_MAX - 1); d += 0.5) if (onSteel([q[0] + ux * d, q[1] + uy * d])) return d;
    return r * (OPEN - 1);     // no steel out there (the head is out in the open): stay close round the head, as it used to
  });
  var m = reach.length - 1;                     // (the outline is closed: its last point is its first)
  for (var pass = 0; pass < ROUND; pass++) {
    reach = reach.map(function (d, i) { var a = reach[(i - 1 + m) % m], b = reach[(i + 1) % m]; return (a + 2 * d + b) / 4; });
    reach[m] = reach[0];
  }
  return outline.map(function (q, i) {
    var dx = q[0] - c[0], dy = q[1] - c[1], r = Math.hypot(dx, dy) || 1;
    return [q[0] + dx / r * reach[i], q[1] + dy / r * reach[i]];
  });
}

// the head's outline on the page, as 200 points evenly round it (closed)
export function headOutline(sk, camera) {
  var J = sk.joints, r = sk.head.r, at = sk.head.at;
  var up = unit(sub(at, J.neck));
  var side = unit(sub(J.shoulderR, J.shoulderL));
  var fwd = unit(cross(side, up));
  if (fwd[2] < 0) fwd = mul(fwd, -1);                  // the face looks towards us
  side = cross(up, fwd);
  var pts = [];
  BALLS.forEach(function (b) {
    var c = add(at, add(mul(up, b[0] * r), mul(fwd, b[1] * r))), R = b[2] * r;
    for (var i = 0; i < 24; i++) for (var j = 1; j < 12; j++) {
      var th = i / 24 * 2 * Math.PI, ph = j / 12 * Math.PI;
      var q = add(c, add(mul(side, R * b[3] * Math.sin(ph) * Math.cos(th)),
                     add(mul(fwd, R * Math.sin(ph) * Math.sin(th)), mul(up, R * Math.cos(ph)))));
      pts.push(camera.project(q));
    }
  });
  var hull = convexHull(pts);
  return resample(hull.concat([hull[0]]), 200);
}

// Keeping the head clear (Ayush, 3 Dec): the brace strands and the steel's
// extra strands are cut where they cross the head's outline, so the head's
// own strands are not lost among them. Only each member's single hairline
// still runs across it.

// whether a point on the page is inside the head's outline
export function insideOf(outline) {
  return function (pt) {
    var inside = false;
    for (var i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      var a = outline[i], b = outline[j];
      if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
    }
    return inside;
  };
}

// a line, as the pieces of it that lie outside the head (points about every
// half millimetre along straight lines; strands keep their own points)
export function outsideHead(pts, inside) {
  var runs = [], run = [];
  pts.forEach(function (pt) {
    if (inside(pt)) { if (run.length > 1) runs.push(run); run = []; }
    else run.push(pt);
  });
  if (run.length > 1) runs.push(run);
  return runs;
}

// points along the steel the strands can start and end on
function steelPoints(tower, camera) {
  var pts = [];
  tower.members.forEach(function (m) {
    var a = camera.project(m.a), b = camera.project(m.b);
    for (var k = 0; k <= 8; k++) pts.push([a[0] + (b[0] - a[0]) * k / 8, a[1] + (b[1] - a[1]) * k / 8]);
  });
  return pts;
}

function nearest(c, pts) {
  var best = pts[0], d = Infinity;
  pts.forEach(function (p) { var e = Math.hypot(p[0] - c[0], p[1] - c[1]); if (e < d) { d = e; best = p; } });
  return best;
}

// the outline round a cloud of points: the smallest shape with no dents that holds them all
function convexHull(pts) {
  pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function turn(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  var lower = [], upper = [];
  pts.forEach(function (p) { while (lower.length >= 2 && turn(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); });
  for (var i = pts.length - 1; i >= 0; i--) { var p = pts[i]; while (upper.length >= 2 && turn(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return mul(a, 1 / l); }
