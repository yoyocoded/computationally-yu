// ---------- the head ----------
// The head is the one part of the hidden body drawn even within the tower
// (Ayush: it matters most). It is drawn as a volume, not an outline: the
// head is a ball in the same 3D space as the tower, cut into evenly spaced
// slices stacked along the neck, so they tilt as the head bows. Each slice
// is a ring. Through the camera the rings come out close together near the
// head's edge and far apart across its middle, and that change in spacing
// is what makes it read as round.
//
// Only the near half of each ring is drawn (the half facing us), broken
// into short strokes with gaps, so the head stays vague. The busier the
// hour, the more rings and the smaller the gaps; at 4 a.m. there is none.
// Each ring starts at its point nearest the steel that passes through the
// body (Ayush's rule: strays start from the steel).
//
// The randomness (dash and gap lengths) comes from the ward's own "head" stream.

import { measure } from "./blend.js";
import { convexHull, inPolygon } from "./strays.js";

var RINGS = 12;          // rings at the busiest hour (Ayush: start with 12)
var STEPS = 96;          // points round each ring
var DASH = [4, 12];      // mm: how long each stroke is on the page
var GAP = [1, 3];        // mm: how long each gap is at the busiest hour (wider when quieter)

export function buildHead(tower, body, skeleton, camera, chance, load, strength) {
  if (strength == null) strength = 1;   // the transfer from the steel (system.js) scales how many
  var rings = [];
  var count = Math.round(RINGS * load * strength);
  if (count < 1) return rings;

  var c = skeleton.head.at, r = skeleton.head.r;
  var u = unit(sub(c, skeleton.joints.neck));                 // along the neck
  var v = unit(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
  var w = cross(u, v);
  var near = camera.depth(c);

  // the steel that passes through the body, in 3D
  var roots = [];
  tower.members.forEach(function (m) {
    measure(m, body, camera).steps.forEach(function (s) { if (s.through) roots.push(s.at); });
  });

  for (var k = 0; k < count; k++) {
    var h = r * (-1 + 2 * (k + 0.5) / count);                 // evenly spaced slices
    var rho = Math.sqrt(r * r - h * h), mid = add(c, mul(u, h));
    var ring = [];
    for (var i = 0; i < STEPS; i++) {
      var t = 2 * Math.PI * i / STEPS;
      ring.push(add(mid, add(mul(v, rho * Math.cos(t)), mul(w, rho * Math.sin(t)))));
    }
    // start the ring at its point nearest the steel
    var first = 0;
    if (roots.length) {
      var best = Infinity;
      ring.forEach(function (q, i) { roots.forEach(function (s) { var d = dist(q, s); if (d < best) { best = d; first = i; } }); });
    }
    ring = ring.slice(first).concat(ring.slice(0, first + 1));
    // keep only the near half, as page points, in unbroken runs
    var runs = [], run = [];
    ring.forEach(function (q) {
      if (camera.depth(q) <= near) run.push(camera.project(q));
      else if (run.length) { runs.push(run); run = []; }
    });
    if (run.length) runs.push(run);
    runs.forEach(function (run) { broken(run, chance, load).forEach(function (d) { rings.push(d); }); });
  }
  return rings;
}

// ---------- or: the head in loose strokes (to compare with the rings) ----------
// The same ball, but drawn like the limbs: loose strokes running over it
// from the neck towards the crown, each at its own place round the head and
// stopping at its own point, most part of the way and a few all the way.
// Only the near half is drawn; seen through the camera, strokes near the
// head's edge crowd together, which is what makes it read as round.
var STROKES = 30;        // strokes at the busiest hour

export function buildHeadStrokes(skeleton, camera, chance, load, strength) {
  if (strength == null) strength = 1;
  var out = [], count = Math.round(STROKES * load * strength);
  var c = skeleton.head.at, r = skeleton.head.r;
  var u = unit(sub(c, skeleton.joints.neck));
  var v = unit(cross(u, Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), w = cross(u, v);
  var near = camera.depth(c), hold = 1.5 + 2.5 * (1 - load);
  for (var k = 0; k < count; k++) {
    var phi = chance.range(0, 2 * Math.PI), reach = Math.pow(chance.random(), hold);
    var run = [];
    for (var i = 0; i <= 40 * reach; i++) {
      var th = Math.PI * i / 40;                           // from under the head (the neck) over the crown
      var q = add(c, add(mul(u, -r * Math.cos(th)), mul(add(mul(v, Math.cos(phi)), mul(w, Math.sin(phi))), r * Math.sin(th))));
      if (camera.depth(q) <= near) run.push(camera.project(q));
      else if (run.length) break;
    }
    if (run.length > 1) out.push(run);
  }
  return out;
}

// ---------- or: a human head (Ayush: "it needs to look like a real human") ----------
// Not a ball: an egg-shaped skull, longer front to back than side to side,
// with a narrower jaw and face below it and in front, set on the neck and
// turned and bowed with it. The face looks the way the figure faces: towards
// us, tipped down by the bow.
//
// It is drawn the way the reference sketches draw a head:
//   - searching contours: the outline is gone over several times, each pass
//     starting somewhere else, slightly off, and running a little past where
//     it began
//   - few details, chosen well: a quick dark accent at the brow and along
//     the underside of the jaw, and the rest left open
// The busier the hour (and the more line moved off the steel), the more passes.

var PASSES = 4;          // passes round the outline at the busiest hour
var ACCENTS = 5;         // short strokes in each accent at the busiest hour

export function buildHumanHead(skeleton, camera, chance, load, strength) {
  if (strength == null) strength = 1;
  var out = [];
  if (load <= 0) return out;
  var c = skeleton.head.at, r = skeleton.head.r;
  var up = unit(sub(c, skeleton.joints.neck));
  // the face turns with the shoulders and tips down with the bow: square to
  // the neck and to the line across the shoulders, on the side facing us
  var side = unit(sub(skeleton.joints.shoulderR, skeleton.joints.shoulderL));
  if (cross(side, [0, 1, 0])[2] < 0) side = mul(side, -1);        // so that "forward" is towards us
  var fwd = unit(cross(side, up));
  side = cross(up, fwd);
  function at(u, f, s) { return add(c, add(mul(up, u * r), add(mul(fwd, f * r), mul(side, s * r)))); }

  // the skull: an egg, its middle a little up and back from the head's centre
  var skull = [], jaw = [];
  for (var i = 0; i < 18; i++) for (var j = 1; j < 12; j++) {
    var a = 2 * Math.PI * i / 18, b = Math.PI * j / 12;
    skull.push(camera.project(at(0.2 + 0.8 * Math.cos(b), -0.05 + 0.95 * Math.sin(b) * Math.cos(a), 0.75 * Math.sin(b) * Math.sin(a))));
  }
  // the jaw and face: narrowing from under the skull's front down to the chin
  for (var k = 0; k <= 8; k++) {
    var t = k / 8, u = -0.2 - 0.8 * t, f = 0.15 + 0.35 * t, w = 0.62 - 0.4 * t, d = 0.45 - 0.2 * t;
    for (var i = 0; i < 16; i++) { var a = 2 * Math.PI * i / 16; jaw.push(camera.project(at(u, f + d * Math.cos(a), w * Math.sin(a)))); }
  }
  var skullLine = convexHull(skull), jawLine = convexHull(jaw);
  // the head's outline: the skull's outline where it isn't inside the jaw, then the jaw's where it isn't inside the skull
  var outline = [];
  dense(skullLine).forEach(function (q) { if (!inPolygon(q, jawLine)) outline.push(q); });
  var jawPart = dense(jawLine).filter(function (q) { return !inPolygon(q, skullLine); });
  outline = order(outline.concat(jawPart));

  // searching contours
  // step 4: nearer heads are drawn heavier, and the light comes from the
  // right, so most passes keep to the left (shadow) side and leave the right
  // side of the head to the paper
  var near = camera.scale(c), cx = camera.project(c)[0];
  var passes = Math.max(1, Math.round(PASSES * load * strength * near * near));
  for (var p = 0; p < passes; p++) {
    var start = chance.int(0, outline.length - 1), span = Math.round(outline.length * chance.range(0.55, 1.1));
    var dark = chance.random() < 0.8, pass = [];
    for (var i = 0; i < span; i++) {
      var q = outline[(start + i) % outline.length];
      if (dark && q[0] > cx) { if (pass.length > 2) out.push(pass); pass = []; continue; }   // shadow side only
      pass.push(q);
    }
    if (pass.length > 2) out.push(pass);
  }
  // accents: the brow, and the underside of the jaw
  var accents = Math.max(1, Math.round(ACCENTS * load * strength));
  for (var n = 0; n < accents; n++) {
    var brow = [], jl = [], lean = chance.range(-0.06, 0.06);
    for (var i = 0; i <= 12; i++) {
      var s = -0.55 + 1.1 * i / 12;
      brow.push(camera.project(at(0.05 + lean + chance.range(-0.03, 0.03), Math.sqrt(Math.max(0, 0.9 - s * s)) * 0.95, s)));
      jl.push(camera.project(at(-0.55 - 0.45 * (1 - Math.abs(s) / 0.55) + lean, 0.35 + 0.25 * (1 - Math.abs(s) / 0.55), s * 1.05)));
    }
    var cut = chance.int(3, 9);       // each accent stroke only covers part of the way
    out.push(chance.random() < 0.5 ? brow.slice(0, cut + 3) : brow.slice(12 - cut - 3));
    out.push(jl.slice(chance.int(0, 4), chance.int(8, 13)));
  }
  return out;
}

// a closed outline with a point every mm or so
function dense(poly) {
  var out = [];
  for (var i = 0; i < poly.length; i++) {
    var a = poly[i], b = poly[(i + 1) % poly.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (var k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
// put outline points back in order round their middle
function order(pts) {
  var cx = 0, cy = 0;
  pts.forEach(function (q) { cx += q[0]; cy += q[1]; });
  cx /= pts.length; cy /= pts.length;
  return pts.sort(function (a, b) { return Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx); });
}

// cut a run of page points into strokes with gaps between them
function broken(run, chance, load) {
  var out = [], piece = [run[0]], drawing = true;
  var left = chance.range(DASH[0], DASH[1]);
  for (var i = 1; i < run.length; i++) {
    left -= Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]);
    if (drawing) piece.push(run[i]);
    if (left <= 0) {
      if (drawing && piece.length > 1) out.push(piece);
      drawing = !drawing;
      piece = [run[i]];
      left = drawing ? chance.range(DASH[0], DASH[1]) : chance.range(GAP[0], GAP[1]) * (1 + 3 * (1 - load));
    }
  }
  if (drawing && piece.length > 1) out.push(piece);
  return out;
}

// small 3D helpers
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
function unit(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return mul(a, 1 / l); }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
