// ---------- the strays ----------
// Stray strands draw the parts of the hidden body that lie outside the
// tower, where there is no steel to show them: the arms, the shoulders, the
// knees, the head. Ayush's rules for them:
//   - they start from where the steel passes through the body
//   - none are drawn within the tower
// The randomness (how far each stray goes, how far to the side) comes from
// the ward's own "strays" stream.
//
// The edges: walk round the outline of every piece of the body, as it lands on the
// page, keeping only the stretches that are on the body's outer edge (not
// hidden inside another piece) and outside the tower. Each stretch becomes
// one stray, but only if one of its ends is close to a point where the steel
// passes through the body; it starts there, from the steel.

import { measure, flatBody, inside } from "./blend.js";

var ANCHOR = 12;   // mm: how close a stretch must come to steel inside the body to grow from it
var STEP = 1;      // mm between the points of a stray

// ---------- 3b: many strays, leaning out by different amounts ----------
// Each edge (see edges(), below) is followed by a handful of strays. Every
// stray starts from the same point on the steel and runs out along the edge,
// but only part of the way: most only lean out a little, and a few go the
// whole way. The busier the hour, the more strays there are and the further
// they go, so the outline gathers gradually. At 4 a.m. there are none.
// Each stray also sits a little to one side of the edge, more the further it
// gets from the steel, so they don't all fall on one line.

var PER_EDGE = 10;   // strays along each edge at the busiest hour
var SPREAD = 1.2;    // mm: how far to the side of the edge a stray may sit (typically)

// 3c, people connected (set by the ward): the more people lean on Atlas, the
// more strays there are and the closer they hold to the body. "lean" runs
// from 0 (100 people) to 1 (3,000 people); the outskirts have about 370
// connected, the densest ward about 3,100. At 0 there are half of PER_EDGE
// strays, spreading twice as wide; at 1, twice PER_EDGE, spreading half as wide.
function leaning(people) { return Math.max(0, Math.min(1, (people - 100) / 2900)); }

export function buildStrays(tower, body, camera, chance, load, people) {
  var strays = [];
  if (load <= 0) return strays;
  var lean = leaning(people);
  var more = 0.5 + 1.5 * lean, close = 2 - 1.5 * lean;
  // a lower number lets more of them go further: at 10 p.m. about a third go
  // more than half way; in a quiet hour almost all stop short
  var hold = 1.5 + 2.5 * (1 - load);
  edges(tower, body, camera).forEach(function (edge) {
    var along = lengths(edge), total = along[along.length - 1];
    var count = Math.round(PER_EDGE * load * more);
    for (var k = 0; k < count; k++) {
      var reach = total * Math.pow(chance.random(), hold);   // how far along the edge this one gets
      var side = chance.gauss(0, SPREAD * close);             // and how far to one side
      var line = [];
      for (var i = 0; i < edge.length && along[i] <= reach; i++) {
        var grow = Math.min(1, along[i] / 10);               // no sideways shift at the steel, full after 10 mm
        var n = normal(edge, i);
        line.push([edge[i][0] + n[0] * side * grow, edge[i][1] + n[1] * side * grow]);
      }
      if (line.length > 1) strays.push(line);
    }
  });
  return strays;
}

// distance along a path to each of its points
function lengths(path) {
  var d = [0];
  for (var i = 1; i < path.length; i++) d.push(d[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  return d;
}
// the direction square to a path at one of its points
function normal(path, i) {
  var a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
  var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  return [-dy / len, dx / len];
}

// ---------- the edges the strays follow (3a) ----------
function edges(tower, body, camera) {
  var flat = flatBody(body, camera);

  // the roots: every point, on the page, where the steel is inside the body in 3D
  var roots = [];
  tower.members.forEach(function (m) {
    measure(m, body, camera).steps.forEach(function (s) { if (s.through) roots.push(camera.project(s.at)); });
  });
  if (!roots.length) return [];

  // the tower's own outline on the page: drawn round its legs and its peak
  var hull = convexHull([].concat.apply([], tower.members
    .filter(function (m) { return m.role === "leg" || m.role === "peak"; })
    .map(function (m) { return [camera.project(m.a), camera.project(m.b)]; })));

  // the body's outer edge, one piece at a time (the head is a piece too)
  var shapes = flat.pieces.map(function (p, i) { return { ring: tube(p), i: i }; });
  shapes.push({ ring: circle(flat.head), i: -1 });
  var nowhere = { at: [1e9, 1e9], r: 0 };
  var strays = [];
  shapes.forEach(function (sh) {
    var others = flat.pieces.filter(function (p, k) { return k !== sh.i; });
    var keep = sh.ring.map(function (q) {
      return !inside(q, others, sh.i < 0 ? nowhere : flat.head) && !inPolygon(q, hull);
    });
    stretches(sh.ring, keep).forEach(function (run) {
      if (run.length < 3) return;
      var s = nearest(roots, run[0]), e = nearest(roots, run[run.length - 1]);
      if (Math.min(s.d, e.d) > ANCHOR) return;            // not near any steel inside the body
      if (e.d < s.d) { run.reverse(); s = e; }            // start at the end that touches the steel
      strays.push([s.q].concat(run));
    });
  });
  return strays;
}

// the outline of one piece on the page (round at both ends), a point every STEP mm
function tube(p) {
  var dx = p.b[0] - p.a[0], dy = p.b[1] - p.a[1], len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, pts = [];
  function arc(c, r, from) {
    var n = Math.max(6, Math.ceil(Math.PI * r / STEP));
    for (var i = 0; i <= n; i++) {
      var t = from + Math.PI * i / n;
      pts.push([c[0] + r * (ux * Math.cos(t) - uy * Math.sin(t)), c[1] + r * (uy * Math.cos(t) + ux * Math.sin(t))]);
    }
  }
  arc(p.b, p.rb, -Math.PI / 2);       // round the far end
  arc(p.a, p.ra, Math.PI / 2);        // and back round the near end
  return densify(pts.concat([pts[0]]));
}
function circle(h) {
  var n = Math.max(12, Math.ceil(2 * Math.PI * h.r / STEP)), pts = [];
  for (var i = 0; i <= n; i++) pts.push([h.at[0] + h.r * Math.cos(2 * Math.PI * i / n), h.at[1] + h.r * Math.sin(2 * Math.PI * i / n)]);
  return pts;
}
// add points along long straight sides so there is one every STEP mm
function densify(pts) {
  var out = [pts[0]];
  for (var i = 1; i < pts.length; i++) {
    var a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / STEP));
    for (var k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}

// the unbroken stretches of a closed outline where keep is true
function stretches(ring, keep) {
  var n = ring.length - 1;                     // the last point repeats the first
  var start = keep.slice(0, n).indexOf(false);
  if (start < 0) return [ring];                // all of it: one closed stray
  var runs = [], run = [];
  for (var k = 1; k <= n; k++) {
    var i = (start + k) % n;
    if (keep[i]) run.push(ring[i]);
    else if (run.length) { runs.push(run); run = []; }
  }
  if (run.length) runs.push(run);
  return runs;
}

function nearest(points, q) {
  var best = null, d = Infinity;
  points.forEach(function (p) { var e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e < d) { d = e; best = p; } });
  return { q: best, d: d };
}

// the smallest outline with no dents that goes round all the points
function convexHull(pts) {
  pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  var lower = [], upper = [];
  pts.forEach(function (p) { while (lower.length > 1 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); });
  pts.slice().reverse().forEach(function (p) { while (upper.length > 1 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); });
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

function inPolygon(q, poly) {
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var a = poly[i], b = poly[j];
    if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
