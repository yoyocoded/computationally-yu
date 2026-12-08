// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild, step 4 (starting): the lattice tower for the ward the seed
// chooses, drawn as bundles of thin strands, the busier the hour the more
// strands. Inside it, a plain skeleton of the figure to start from, drawn as
// a guide only: the ward chooses how it stands, the hour how far it slumps.
// The wires run through every cross-arm tip. On 3 Dec the body work after
// the skeleton was set aside (it is in the checkpoint commit 8bd7b38) to
// start the figure again the old build's way: the tower's own strands
// peeling off the steel. No figure strands, people or outages yet.
//
// The drawing is split into parts, each in its own file:
//   place.js    which ward Atlas stands in (no randomness: it follows from the seed)
//   streams.js  one separate random stream for each part
//   scene.js    the paper, the ink and the pen
//   tower.js    the tower's proportions and every piece of its steel, in 3D
//   camera.js   the one fixed viewpoint, looking up at the tower from near its feet
//   load.js     how busy Atlas is at the time on the dial (no randomness)
//   figure.js   the figure's skeleton, in the same 3D space as the tower
//   give.js     the steel near the body gives way with it as it slumps (media dial)
//   wires.js    the wires through the cross-arm tips, towards us
//   paths.js, targets.js, strands.js, head.js  the figure, made of strands peeling off the steel
//   limbs.js    each body part traced by its own strands, from the nearest steel
//   weight.js   the figure's line weight (the steel keeps one fine pen)
//   transfer.js where those strands leave, the steel they came from gets thinner
//
//   pen    draws in millimetres
//   p      the dials from config/params.json
//   chance the press's random stream (only its seed is used: see streams.js)
//   page   { width, height, margin } in millimetres

import { placeFor } from "./place.js";
import { streamFor } from "./streams.js";
import { makeScene, PEN } from "./scene.js";
import { buildTower } from "./tower.js";
import { makeCamera } from "./camera.js";
import { loadAt } from "./load.js";
import { buildSkeleton, figureFor, POSES } from "./figure.js";
import { buildWires } from "./wires.js";
import { buildPaths } from "./paths.js";
import { figureOutline, figureParts, figureLimbs } from "./targets.js";
import { buildStrands, buildBraceStrands, drawTapered } from "./strands.js";
import { giveWay } from "./give.js";
import { buildHead, headOutline, insideOf, outsideHead } from "./head.js";
import { departures, strandsTaken } from "./transfer.js";
import { buildLimbStrands, drawnRuns, blendWithSteel } from "./limbs.js";
import { weigh } from "./weight.js";

// The skeleton is a guide for working out the figure, not part of the work:
// it has its own layer and a colour of its own so it can't be mistaken for steel.
var SHOW_SKELETON = false;
var GUIDE = "#47b8e0";
// The paths the figure's strands will leave the steel along (paths.js), also
// a guide only: amber up the body to the beam, pink up to the peak; brighter
// for the two front corners, darker for the two at the back.
var SHOW_PATHS = false;
var PATH_COLOURS = { body: ["#ffb030", "#8a6420"], head: ["#ff6fb5", "#7a3258"] };
// the figure's outline the strands bend to (targets.js), dashed
var SHOW_TARGETS = false;

// How much of the weight each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
// switches for trying things side by side (only changed while testing)
var WIRE = 0.4;   // the wires' weight, as a share of the steel's pen
// C (Ayush, 8 Dec): weight, pressure and snapping onto steel are off, to see
// what the fan does on its own. One pen; tone comes from how close strands are.
export var TUNE = { transfer: true, skeleton: false, limbs: true, weight: false, blend: false, pose: null, give: false };   // give off (8 Dec): it tore the tower where the body sinks far

var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

export function draw(pen, p, chance, page) {
  var place = placeFor(chance.seed);                            // the seed chooses the ward
  var scene = makeScene(streamFor(place.ward, "scene"));      // its own deck of cards
  var tower = buildTower(page, streamFor(place.ward, "tower")); // and another
  var camera = makeCamera(page);                                // the same for every ward
  var load = loadAt(p.minute);                                  // 0 at 4 a.m., 1 at 10 p.m.

  // the ward chooses the figure (its own deck of cards); the hour's load slumps it
  var fig = figureFor(streamFor(place.ward, "figure"), load);
  // TUNE.pose: a named pose (figure.js POSES) in place of the ward's own, to compare poses
  var pose = TUNE.pose ? POSES[TUNE.pose] : fig.pose;
  var skeleton = buildSkeleton(tower, pose, fig.shape);
  // the steel near the body gives way with it, as far as the media dial says
  // (give.js): measured against the same figure standing at 4 a.m.
  if (TUNE.give) {
    var rest = TUNE.pose ? skeleton : buildSkeleton(tower, figureFor(streamFor(place.ward, "figure"), 0).pose, fig.shape);
    tower = giveWay(tower, rest, skeleton, p.media);
  }
  // the head is kept clear of the steel's extra strands and the brace strands (head.js)
  var inHead = insideOf(headOutline(skeleton, camera));

  // the figure's strands are worked out first, because the steel they leave
  // from gets thinner where they have left it (transfer.js); they are drawn
  // after the tower, further down
  var paths = buildPaths(tower);
  var outline = figureOutline(skeleton, camera);
  var parts = figureParts(skeleton, camera);
  // each body part traced by its own strands (limbs.js); before 7 Dec, the
  // corner strands followed the outer outline and the braces' strands the
  // parts inside the tower (TUNE.limbs false brings that back, for comparing)
  var bodyStrands = TUNE.limbs ? buildLimbStrands(tower, figureLimbs(skeleton, camera), camera, streamFor(place.ward, "limbs"), load)
                               : buildStrands(paths, outline, camera, streamFor(place.ward, "strands"), load);
  var braceStrands = TUNE.limbs ? [] : buildBraceStrands(tower, parts, camera, streamFor(place.ward, "braces"), load);
  var headStrands = buildHead(skeleton, tower, camera, streamFor(place.ward, "head"), load);
  // the figure's line weight: heavy at the steel, thinning into the body, with
  // a hand's pressure along each strand (weight.js). The steel keeps one pen.
  // the figure blends into the steel: drawn onto it where it runs alongside,
  // gaps where the head crosses it (limbs.js)
  if (TUNE.blend) blendWithSteel(bodyStrands.concat(headStrands), tower, camera, streamFor(place.ward, "blend"));
  if (TUNE.weight) {
    var pressure = streamFor(place.ward, "weight");
    bodyStrands.forEach(function (s) { weigh(s, s.rode || 0, pressure, load); });
    headStrands.forEach(function (s) { weigh(s, 0, pressure, load); });
  }
  var left = TUNE.transfer ? departures(bodyStrands.concat(braceStrands, headStrands)) : {};

  pen.layer("paper").stroke(scene.paper).fill(scene.paper).weight(0).rect(0, 0, page.width, page.height);
  pen.layer("tower").fill(null).stroke(scene.ink).weight(PEN);

  tower.members.forEach(function (m) {
    // Each member is a hairline (one strand) plus its share of the load:
    //   width = hairline + steel dial × load × share
    // At 4 a.m. the load is 0 and every member is a single hairline; it is
    // never fewer than one strand, so Atlas is never empty (rule 1). The
    // width is only ever built from more 0.25 mm strands side by side, never
    // a thicker pen.
    //
    // Further from the camera, steel looks thinner, so each bundle tapers:
    // the number of strands is set at the end nearest the camera, where they
    // sit the scene's gap apart, and they draw closer together towards the far
    // end, by exactly as much as the camera shrinks it there. A leg narrows as
    // it rises; the strands never get thicker or fewer.
    var sa = camera.scale(m.a), sb = camera.scale(m.b), near = Math.max(sa, sb);
    var extra = p.steel * load * SHARE[m.role] * near;
    var n = 1 + Math.round(extra / scene.gap);      // the hairline, plus a strand for every gap's worth of load
    var gapA = scene.gap * sa / near, gapB = scene.gap * sb / near;

    // where the member's two ends land on the page
    var a = camera.project(m.a), b = camera.project(m.b);
    // lay the strands side by side across the member
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var mid = Math.floor((n - 1) / 2);

    // Transfer: at every half-millimetre along the member, how many of its
    // strands have left it for the body there (transfer.js). The outermost
    // strands go first, so the bundle narrows from its edges.
    var steps = Math.max(1, Math.ceil(len * 2)), taken = [];
    for (var t = 0; t <= steps; t++) {
      var f = t / steps, c = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      taken.push(strandsTaken(left, c, (n - 1) / 2 * (gapA + (gapB - gapA) * f), n, [dx / len, dy / len]));
    }
    // the order the strands leave in: outermost first
    var order = [];
    for (var k0 = 0; k0 < n; k0++) if (k0 !== mid) order.push(k0);
    order.sort(function (u, v) { return Math.abs(v - (n - 1) / 2) - Math.abs(u - (n - 1) / 2); });

    for (var k = 0; k < n; k++) {
      var i = k - (n - 1) / 2;
      var s0 = [a[0] + nx * i * gapA, a[1] + ny * i * gapA], s1 = [b[0] + nx * i * gapB, b[1] + ny * i * gapB];
      if (k === mid) { pen.line(s0[0], s0[1], s1[0], s1[1]); continue; }   // the hairline runs whole
      var rank = order.indexOf(k);
      // the stretches where this strand is still in the steel...
      var runs = [], run = [];
      for (t = 0; t <= steps; t++) {
        if (rank >= taken[t]) { run.push([s0[0] + (s1[0] - s0[0]) * t / steps, s0[1] + (s1[1] - s0[1]) * t / steps]); continue; }
        if (run.length > 1) runs.push(run);
        run = [];
      }
      if (run.length > 1) runs.push(run);
      // ...and outside the head's outline, where the extra strands stop
      runs.forEach(function (r0) {
        outsideHead(r0, inHead).forEach(function (r) { pen.line(r[0][0], r[0][1], r[r.length - 1][0], r[r.length - 1][1]); });
      });
    }
  });

  // the wires: one from every cross-arm tip, a single fine line each, fainter
  // than the steel so they stay in the background (Ayush, 8 Dec)
  pen.layer("wires").fill(null).stroke(scene.ink).weight(PEN * WIRE);
  buildWires(tower, camera, page).forEach(function (w) {
    pen.line(w.insulator[0][0], w.insulator[0][1], w.insulator[1][0], w.insulator[1][1]);
    w.sides.forEach(function (pts) { pen.polyline(pts, false); });
  });

  if (SHOW_SKELETON || TUNE.skeleton) drawSkeleton(pen, skeleton, camera);
  // the figure: strands leaving the steel along each path, bending towards
  // its target on the figure and back (strands.js)
  pen.layer("figure").fill(null).stroke(scene.ink).weight(PEN);
  bodyStrands.forEach(function (s) {
    if (!TUNE.limbs) { drawTapered(pen, s, PEN); return; }
    drawnRuns(s).forEach(function (run) {        // the stretches it is drawn along (limbs.js: lost and found)
      outsideHead(run, inHead).forEach(function (r) { if (r.length > 8) drawTapered(pen, r, PEN); });   // cut at the head
    });
  });
  // and the braces' strands, along the edges of the body parts inside the tower
  braceStrands.forEach(function (s) {
    outsideHead(s, inHead).forEach(function (r) { if (r.length > 8) drawTapered(pen, r, PEN); });   // cut at the head
  });
  // and the head, strands from the nearest steel along its outline (head.js)
  headStrands.forEach(function (s) { drawnRuns(s).forEach(function (r) { drawTapered(pen, r, PEN); }); });

  if (SHOW_PATHS) {
    pen.layer("paths").fill(null).weight(0.6);
    paths.forEach(function (path) {
      pen.stroke(PATH_COLOURS[path.kind][path.front ? 0 : 1]).polyline(path.pts.map(camera.project), false);
    });
  }
  if (SHOW_TARGETS) {                     // the figure's outline, a short dash at each edge every 2 mm
    pen.layer("targets").fill(null).weight(0.6).stroke(PATH_COLOURS.body[0]);
    for (var y = 0; y < page.height; y += 2) [-1, 1].forEach(function (side) {
      var x = outline.edge(y, side);
      if (x !== null) pen.line(x, y, x, y + 1);
    });
  }
}

// the skeleton: one thin line for each bone, a small circle on every joint,
// and a circle for the head, all through the same camera as the tower
function drawSkeleton(pen, sk, camera) {
  pen.layer("skeleton").stroke(GUIDE).weight(1.2).fill(null);   // bold, so it shows under the strands
  sk.bones.forEach(function (b) {
    var a = camera.project(sk.joints[b[0]]), c = camera.project(sk.joints[b[1]]);
    pen.line(a[0], a[1], c[0], c[1]);
  });
  Object.keys(sk.joints).forEach(function (k) {
    var q = camera.project(sk.joints[k]);
    pen.circle(q[0], q[1], 1.2);
  });
  var h = sk.head.at, c = camera.project(h), top = camera.project([h[0], h[1] + sk.head.r, h[2]]);
  pen.circle(c[0], c[1], Math.hypot(top[0] - c[0], top[1] - c[1]));
}


export { placeFor };
