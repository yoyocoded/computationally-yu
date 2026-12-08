// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild again (8 Dec): "the tower is the body". There is no separate
// figure. The lattice tower for the ward the seed chooses, standing on two
// split legs, is drawn as bundles of thin strands, the busier the hour the
// more strands; its own lines of steel are the body's legs, spine, arms and
// head, and under the hour's weight they bend like a body slumping. The
// wires run from every cross-arm tip.
//
// The drawing is split into parts, each in its own file:
//   place.js    which ward Atlas stands in (no randomness: it follows from the seed)
//   streams.js  one separate random stream for each part
//   scene.js    the paper, the ink and the pen
//   tower.js    the tower's proportions and every piece of its steel, in 3D
//   camera.js   the one fixed viewpoint, looking up at the tower from near its feet
//   load.js     how busy Atlas is at the time on the dial (no randomness)
//   body.js     which of the tower's lines of steel are the legs, spine, arms and head
//   figure.js   each ward's skeleton: how it stands, and how the hour slumps it (not drawn)
//   bends.js    the tower's lines take the skeleton's pose, as deep as the media dial says
//   wires.js    the wires through the cross-arm tips, towards us
//   wirestyle.js how a wire is drawn, so it stands apart from the steel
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
import { partOf, bodyLines } from "./body.js";
import { figureFor, buildSkeleton } from "./figure.js";
import { bendTower } from "./bends.js";
import { drawWire } from "./wirestyle.js";

// A guide, not part of the work: GUIDE.body colours each body part's steel
// and draws its centre line on top (its own layer, so it can't be mistaken
// for the drawing). Off on the press.
export var GUIDE = { body: false };
var PART_COLOURS = { legL: "#4aa3ff", legR: "#2fd1b5", spine: "#ffb030", head: "#ff6fb5",
                     armL: "#ff5a4a", armR: "#c77dff", beam: "#b8b8b8" };

// Depth (Ayush, 8 Dec: "visual prominence based on closeness to the
// camera"). The steel nearest the camera is drawn in full; the further
// away, the fewer strands it has and the finer they are drawn, down to
// these shares at the furthest steel. The same for the wires: the side
// running towards us is full, the side running away behind the tower faint.
// by: "camera" measures straight from the camera, so the top of the tower,
// high above us, fades too; "ground" measures only across the ground, front
// to back, so the back of the tower fades but the head stays as strong.
export var DEPTH = { fewer: 0.5, finer: 0.55, by: "ground" };   // B (Ayush, 8 Dec)

var EYE = 17;         // the camera's height (camera.js), for measuring across the ground
var WIRE = 0.4;       // each wire strand's weight, as a share of the steel's pen (Ayush, 8 Dec: fainter)
var WIRE_LOAD = 0.5;  // how thick the wires get at their heaviest, as a share of the steel dial

// How much of the weight each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

export function draw(pen, p, chance, page) {
  var place = placeFor(chance.seed);                            // the seed chooses the ward
  var scene = makeScene(streamFor(place.ward, "scene"));      // its own deck of cards
  var tower = buildTower(page, streamFor(place.ward, "tower")); // and another
  var camera = makeCamera(page);                                // the same for every ward
  var load = loadAt(p.minute);                                  // 0 at 4 a.m., 1 at 10 p.m.
  // the body parts are named on the straight tower (body.js), then the
  // tower bends as a body under the hour's weight (bends.js)
  var parts = tower.members.map(function (m) { return partOf(m, tower.shape); });
  var lines = bodyLines(tower);
  // the ward's skeleton standing at 4 a.m. and posed at this hour (figure.js);
  // the steel follows it from the one to the other (bends.js)
  var fig = figureFor(streamFor(place.ward, "figure"), load);
  var rest = buildSkeleton(tower, figureFor(streamFor(place.ward, "figure"), 0).pose, fig.shape);
  var posed = buildSkeleton(tower, fig.pose, fig.shape);
  tower = bendTower(tower, rest, posed, load, p.media);

  pen.layer("paper").stroke(scene.paper).fill(scene.paper).weight(0).rect(0, 0, page.width, page.height);
  pen.layer("tower").fill(null).stroke(scene.ink).weight(PEN);

  // how far each piece of steel is from the camera, 0 the nearest, 1 the furthest
  var dist = tower.members.map(function (m) {
    var h = DEPTH.by === "ground" ? EYE : (m.a[1] + m.b[1]) / 2;
    return camera.depth([(m.a[0] + m.b[0]) / 2, h, (m.a[2] + m.b[2]) / 2]);
  });
  var dNear = Math.min.apply(null, dist), dFar = Math.max.apply(null, dist);

  tower.members.forEach(function (m, mi) {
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
    var far = (dist[mi] - dNear) / Math.max(1e-6, dFar - dNear);
    extra *= 1 - DEPTH.fewer * far;                 // depth: fewer strands further away...
    pen.weight(PEN * (1 - DEPTH.finer * far));      // ...and finer ones
    var n = 1 + Math.round(extra / scene.gap);      // the hairline, plus a strand for every gap's worth of load
    var gapA = scene.gap * sa / near, gapB = scene.gap * sb / near;

    // where the member's two ends land on the page
    var a = camera.project(m.a), b = camera.project(m.b);
    // lay the strands side by side across the member
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var part = GUIDE.body ? parts[mi] : null;
    pen.stroke(part ? PART_COLOURS[part] : scene.ink);
    for (var k = 0; k < n; k++) {
      var i = k - (n - 1) / 2;
      pen.line(a[0] + nx * i * gapA, a[1] + ny * i * gapA, b[0] + nx * i * gapB, b[1] + ny * i * gapB);
    }
  });

  // the wires: one from every cross-arm tip, fainter than the steel. They
  // are the load Atlas carries (Ayush, 8 Dec): the busier the hour and the
  // more of it is media, the heavier they are, built from more strands side
  // by side and sagging deeper, and the heavier they drag its arms (bends.js)
  var heavy = load * p.media / 100;
  var wireStrands = 1 + Math.round(p.steel * heavy * WIRE_LOAD / scene.gap);
  pen.layer("wires").fill(null).stroke(scene.ink);
  buildWires(tower, camera, page, null, heavy).forEach(function (w) {
    w.sides.forEach(function (pts, side) {          // side 0 runs towards us, side 1 away behind the tower
      var count = side ? 1 + Math.round((wireStrands - 1) * (1 - DEPTH.fewer)) : wireStrands;
      pen.weight(PEN * WIRE * (side ? 1 - DEPTH.finer : 1));
      drawWire(pen, pts, count, heavy, scene.gap, page);   // in its own style (wirestyle.js)
    });
  });

  if (GUIDE.body) {
    Object.keys(lines).forEach(function (k) { lines[k] = lines[k].map(tower.move); });   // bent with the steel
    drawBodyLines(pen, lines, camera);
  }
}

// the guide: each part's centre line, bold, with a dot at every point
function drawBodyLines(pen, lines, camera) {
  pen.layer("body guide").fill(null).weight(1.4);
  Object.keys(lines).forEach(function (name) {
    var pts = lines[name].map(camera.project);
    pen.stroke(PART_COLOURS[name]).polyline(pts, false);
    pts.forEach(function (q) { pen.circle(q[0], q[1], 1.6); });
  });
}

export { placeFor };
