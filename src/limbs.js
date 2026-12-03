// ---------- the limbs ----------
// The arms and legs, where they lie outside the tower's outline, drawn the
// sketchy way of the first build: long, loose strokes running ALONG the
// limb, not across it. Each stroke leaves the steel where the limb comes out
// of the tower and runs out along the limb, stopping at a different point:
// most only part of the way, a few all the way. They are spread across the
// limb's width, more near its edges than across its middle, so the limb
// reads as round. Inside the tower nothing is drawn (only the head is).
// The rough hand (rough.js) then makes each one wander and taper.
//
// Step 4, weight (Ayush: shadow, depth, and negative space):
//   - shadow: the light comes from the right, the same in every ward, so the
//     strokes crowd to the left (shadow) side of each limb, and on the lit
//     side they stop short of the edge, so the paper finishes the form
//   - depth: nearer parts get more strokes, running further; far parts fewer
//   - negative space: where a nearer part of the body crosses in front, a
//     stroke stops short of it, leaving a strip of empty paper as the edge
//
// The randomness comes from the ward's own "limbs" stream.

import { towerOutline, inPolygon } from "./strays.js";
import { flatBody, inside } from "./blend.js";

var SHADOW = 0.8;     // the share of strokes on the shadow (left) side
var LIT = 0.55;       // how far towards the lit edge a stroke may go (1 = the edge)
var CLEAR = 2;        // mm of empty paper left round a nearer part crossing in front

var CHAINS = [
  ["shoulderL", "elbowL", "wristL", "handL"], ["shoulderR", "elbowR", "wristR", "handR"],
  ["hipL", "kneeL", "ankleL", "toeL"], ["hipR", "kneeR", "ankleR", "toeR"]
];
var DENSITY = 0.15;   // strokes per mm of limb outside the tower, at the busiest hour
var SAMPLES = 80;     // points along each limb

export function buildLimbs(tower, body, skeleton, camera, chance, load, strength) {
  var out = [];
  if (load <= 0) return out;
  if (strength == null) strength = 1;
  var hull = towerOutline(tower, camera);
  var hold = 1.5 + 2.5 * (1 - load);      // as the strays: the busier, the further they go
  var radius = radii(body, skeleton);
  // every piece of the body on the page, with how far it is from the camera
  var flat = flatBody(body, camera).pieces.map(function (f, i) {
    var p = body.pieces[i], mid = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2];
    return { a: f.a, b: f.b, ra: f.ra + CLEAR, rb: f.rb + CLEAR, depth: camera.depth(mid), own: p };
  });
  var nowhere = { at: [1e9, 1e9], r: 0 };

  CHAINS.forEach(function (names) {
    // the limb's middle line and half-width on the page, from its root outwards
    var line = [];
    for (var j = 0; j < names.length - 1; j++) {
      var a = skeleton.joints[names[j]], b = skeleton.joints[names[j + 1]];
      var ra = radius[names[j] + ">" + names[j + 1]];
      for (var i = 0; i < SAMPLES / 3; i++) {
        var t = i / (SAMPLES / 3), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        var r = ra[0] + (ra[1] - ra[0]) * t;
        var c = camera.project(q), e = camera.project([q[0] + r, q[1], q[2]]);
        line.push({ at: c, w: Math.hypot(e[0] - c[0], e[1] - c[1]), depth: camera.depth(q), near: camera.scale(q), bone: [a, b] });
      }
    }
    // the stretches of it outside the tower, each starting from the tower's side
    runs(line, function (p) { return !inPolygon(p.at, hull); }).forEach(function (run) {
      var len = 0;
      for (var i = 1; i < run.length; i++) len += Math.hypot(run[i].at[0] - run[i - 1].at[0], run[i].at[1] - run[i - 1].at[1]);
      // depth: nearer limbs get more strokes, running further
      var near = run.reduce(function (s, p) { return s + p.near; }, 0) / run.length;
      var count = Math.round(DENSITY * len * load * strength * near * near);
      // which way across the limb (+ or -) is its left, shadow side, on the page
      var mid = Math.floor(run.length / 2), shade = normal(run, mid)[0] < 0 ? 1 : -1;
      for (var k = 0; k < count; k++) {
        // shadow: most strokes on the shadow side, more near its edge; on the
        // lit side they keep away from the edge
        var dark = chance.random() < SHADOW;
        var across = (dark ? shade : -shade) * Math.sqrt(chance.random()) * (dark ? 1 : LIT);
        // step 2, sweeping: each stroke drifts across the limb as it goes,
        // ending somewhere else across it (a little past the edge at most),
        // so no two strokes run parallel
        var to = across + chance.gauss(0, 0.6);
        to = shade > 0 ? Math.max(-LIT, Math.min(1.15, to)) : Math.max(-1.15, Math.min(LIT, to));
        var reach = Math.max(2, Math.round(run.length * Math.pow(chance.random(), hold / near)));
        var stroke = [];
        for (var i = 0; i < reach && i < run.length; i++) {
          var n = normal(run, i), f = i / Math.max(1, reach - 1), c = across + (to - across) * f * f * (3 - 2 * f);
          var q = [run[i].at[0] + n[0] * run[i].w * c, run[i].at[1] + n[1] * run[i].w * c];
          // negative space: stop short of any nearer part of the body crossing in front
          var bone = run[i].bone, d = run[i].depth;
          var front = flat.filter(function (f) { return f.depth < d - 5 && f.own.a !== bone[0] && f.own.b !== bone[1] && f.own.a !== bone[1] && f.own.b !== bone[0]; });
          if (inside(q, front, nowhere)) break;
          stroke.push(q);
        }
        if (stroke.length > 1) out.push(stroke);
      }
    });
  });
  return out;
}

// the thickness of each bone's piece of flesh, at both ends
function radii(body, skeleton) {
  var map = {}, J = skeleton.joints, names = Object.keys(J);
  body.pieces.forEach(function (p) {
    var from = names.filter(function (n) { return J[n] === p.a; })[0], to = names.filter(function (n) { return J[n] === p.b; })[0];
    if (from && to) map[from + ">" + to] = [p.ra, p.rb];
  });
  return map;
}

// unbroken stretches of a line where keep is true (in order)
function runs(line, keep) {
  var out = [], run = [];
  line.forEach(function (p) { if (keep(p)) run.push(p); else if (run.length) { out.push(run); run = []; } });
  if (run.length) out.push(run);
  return out.filter(function (r) { return r.length > 2; });
}

// the direction square to the line at one of its points, on the page
function normal(run, i) {
  var a = run[Math.max(0, i - 1)].at, b = run[Math.min(run.length - 1, i + 1)].at;
  var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  return [-dy / len, dx / len];
}
