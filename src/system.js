// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild again, step 1 (8 Dec): "the tower is the body". The figure
// that was a skeleton posed inside the tower, and every patch that forced
// the two together, has been taken out (it is in commit 261a8c3). What is
// left is the lattice tower for the ward the seed chooses, drawn as bundles
// of thin strands, the busier the hour the more strands, and the wires.
// Next, the tower's own lines of steel become the body's legs, spine and
// arms, and the hour bends them.
//
// The drawing is split into parts, each in its own file:
//   place.js    which ward Atlas stands in (no randomness: it follows from the seed)
//   streams.js  one separate random stream for each part
//   scene.js    the paper, the ink and the pen
//   tower.js    the tower's proportions and every piece of its steel, in 3D
//   camera.js   the one fixed viewpoint, looking up at the tower from near its feet
//   load.js     how busy Atlas is at the time on the dial (no randomness)
//   figure.js   each ward's way of standing and slumping (not drawn yet: step 3)
//   wires.js    the wires through the cross-arm tips, towards us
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
import { buildWires } from "./wires.js";

var WIRE = 0.4;   // the wires' weight, as a share of the steel's pen (Ayush, 8 Dec: fainter)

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
    // end, by exactly as much as the camera shrinks it there.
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

  // the wires: one from every cross-arm tip, a single fine line each, fainter
  // than the steel so they stay in the background (Ayush, 8 Dec)
  pen.layer("wires").fill(null).stroke(scene.ink).weight(PEN * WIRE);
  buildWires(tower, camera, page).forEach(function (w) {
    pen.line(w.insulator[0][0], w.insulator[0][1], w.insulator[1][0], w.insulator[1][1]);
    w.sides.forEach(function (pts) { pen.polyline(pts, false); });
  });

}

export { placeFor };
