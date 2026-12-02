// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild, step 4 (starting): the lattice tower for the ward the seed
// chooses, drawn as bundles of thin strands, the busier the hour the more
// strands. Inside it, a plain skeleton of the figure to start from, drawn as
// a guide only: the ward chooses how it stands, the hour how far it slumps.
// No strays, people or wires yet.
//
// The drawing is split into parts, each in its own file:
//   place.js    which ward Atlas stands in (no randomness: it follows from the seed)
//   streams.js  one separate random stream for each part
//   scene.js    the paper, the ink and the pen
//   tower.js    the tower's proportions and every piece of its steel, in 3D
//   camera.js   the one fixed viewpoint, looking up at the tower from near its feet
//   load.js     how busy Atlas is at the time on the dial (no randomness)
//   figure.js   the figure's skeleton, in the same 3D space as the tower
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
import { buildSkeleton, figureFor } from "./figure.js";

// The skeleton is a guide for working out the figure, not part of the work:
// it has its own layer and a colour of its own so it can't be mistaken for steel.
var SHOW_SKELETON = true;
var GUIDE = "#47b8e0";

// How much of the weight each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

export function draw(pen, p, chance, page) {
  var place = placeFor(chance.seed);                            // the seed chooses the ward
  var scene = makeScene(streamFor(place.ward, "scene"));      // its own deck of cards
  var tower = buildTower(page, streamFor(place.ward, "tower")); // and another
  var camera = makeCamera(page);                                // the same for every ward
  var load = loadAt(p.minute);                                  // 0 at 4 a.m., 1 at 10 p.m.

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
    for (var k = 0; k < n; k++) {
      var i = k - (n - 1) / 2;
      pen.line(a[0] + nx * i * gapA, a[1] + ny * i * gapA, b[0] + nx * i * gapB, b[1] + ny * i * gapB);
    }
  });

  // the ward chooses the figure (its own deck of cards); the hour's load slumps it
  var fig = figureFor(streamFor(place.ward, "figure"), load);
  if (SHOW_SKELETON) drawSkeleton(pen, buildSkeleton(tower, fig.pose, fig.shape), camera);
}

// the skeleton: one thin line for each bone, a small circle on every joint,
// and a circle for the head, all through the same camera as the tower
function drawSkeleton(pen, sk, camera) {
  pen.layer("skeleton").stroke(GUIDE).weight(PEN).fill(null);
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
