// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild again (8 Dec): "the tower is the body". There is no separate
// figure. The lattice tower for the ward the seed chooses, standing on two
// split legs, is drawn as bundles of thin strands; its own lines of steel are
// the body's legs, spine, arms and head, and under the hour's weight they
// bend like a body slumping. The wires run from every cross-arm tip, strung
// with the ward's people as beads, and the empty sky fills with stars: what
// the wires carry right now, some of them broken up by dropped calls.
//
// The drawing is split into parts, each in its own file:
//   place.js    which ward Atlas stands in (no randomness: it follows from the seed)
//   streams.js  one separate random stream for each part
//   scene.js    the paper, the ink and the pen
//   tower.js    the tower's proportions and every piece of its steel, in 3D
//   camera.js   the one fixed viewpoint, looking up at the tower from near its feet
//   load.js     how busy Atlas is at the time on the dial, in this ward's own day (no randomness)
//   body.js     which of the tower's lines of steel are the legs, spine, arms and head
//   figure.js   each ward's skeleton: how it stands, and how the hour slumps it (not drawn)
//   lattice.js  more cross-bracing in the panels the busier the hour
//   bends.js    the tower's lines take the skeleton's pose
//   frame.js    stands the whole tower as large as fits on the page
//   wires.js    the wires through the cross-arm tips, towards us
//   wirestyle.js how a wire is drawn, so it stands apart from the steel
//   beads.js    the ward's people, as beads on the wires
//   traffic.js  what the wires carry right now, as stars in the empty sky
//   noise.js    the dropped calls: stars broken up into knots of red noise
//
//   pen    draws in millimetres
//   p      the dials from config/params.json
//   chance the press's random stream (only its seed is used: see streams.js)
//   page   { width, height, margin } in millimetres

import { placeFor } from "./place.js";
import { streamFor } from "./streams.js";
import { makeScene, PEN, mix } from "./scene.js";
import { framed } from "./frame.js";
import { buildTower } from "./tower.js";
import { makeCamera } from "./camera.js";
import { loadAt, dayFor } from "./load.js";
import { buildWires } from "./wires.js";
import { partOf, bodyLines } from "./body.js";
import { figureFor, buildSkeleton } from "./figure.js";
import { bendTower } from "./bends.js";
import { drawWire } from "./wirestyle.js";
import { buildBeads, wardColour } from "./beads.js";
import { buildTraffic, TRAFFIC } from "./traffic.js";
import { tightenLattice } from "./lattice.js";
import { buildNoise } from "./noise.js";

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

// The look (Ayush, 8 Dec). quiet: the frame that isn't the body (bracing,
// struts, peak, lower arms) fades this far into the paper and is drawn this
// much finer; haze: the further steel fades this far into the paper; sky: the
// paper glows this much towards the ink near the bottom of the page, starting
// skyFrom of the way down; tint: the glow takes this much of the ward's colour
// (the colour of its connected beads); frame: null, or { zoom } to stand the
// tower larger, its feet near the bottom of the page, up to that zoom but
// only as far as the tower still fits.
// soak: the ward's colour seeps into the steel from where the wires hang:
//   strength, at the tips; reach, how far down it goes (share of the tower's height)
// faces: the face of the tower nearest you stays bright, and the face behind
//   fades this much further into the paper, so the two lattices cross in depth
// thick: steel nearest the camera is drawn with a pen this many times the
//   usual, the furthest this many (null: thinner with distance, DEPTH.finer)
// lattice: more cross-bracing appears in the panels as the load grows (lattice.js)
// stars: what the wires carry, as stars in the empty sky (traffic.js)
// noise: the dropped calls, as stars broken up into knots of red noise (noise.js)
// (Tried on 8 Dec and taken out, still in the history: swelling strands with
// breaks where calls dropped, rings of signal, indigo and street-lamp papers,
// dimming the head's back face, gaps where steel crosses steel, and fading the
// shoulders behind the head.)
export var LOOK = { quiet: 0.2, haze: 0.15, sky: 0.12, skyFrom: 0.7, tint: 0.35, frame: { zoom: 1.3 },
                    soak: { strength: 0.7, reach: 0.6 }, faces: 0.5, thick: { near: 1.5, far: 0.3 },
                    lattice: true, stars: true, noise: true };

// Data per person lights some of the stars (Ayush, 8 Dec: "but not all of
// them, since that would create too much noise"): this share of the stars,
// the same ones at every setting, grow brighter as each person uses more,
// fading this much less into the paper at 3× the average.
var LIT = { share: 0.15, most: 0.55 };

var EYE = 17;         // the camera's height (camera.js), for measuring across the ground
var WIRE = 0.4;       // each wire strand's weight, as a share of the steel's pen (Ayush, 8 Dec: fainter)
var BACK = 0.55;      // the wires running away behind the tower fade this far into the paper (Ayush, 8 Dec: less noise)
var WIRE_STEEL = 4;   // the wires are built as if the steel dial were at 4 mm, whatever it is
var WIRE_LOAD = 0.5;  // how thick the wires get at their heaviest, as a share of the steel dial

// How much of the weight each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

export function draw(pen, p, chance, page) {
  var place = placeFor(chance.seed);                            // the seed chooses the ward
  var scene = makeScene(streamFor(place.ward, "scene"));      // its own deck of cards
  var tower = buildTower(page, streamFor(place.ward, "tower")); // and another
  var camera = makeCamera(page);                                // the same for every ward
  var load = loadAt(p.minute, place.ward);                      // 0 at the ward's quietest hour, 1 at its busiest (load.js)
  if (LOOK.lattice) tightenLattice(tower, load, streamFor(place.ward, "lattice"));   // the lattice tightens under load
  var ward = wardColour(streamFor(place.ward, "people"));       // the ward's colour, as its beads have it
  // the body parts are named on the straight tower (body.js), then the
  // tower bends as a body under the hour's weight (bends.js)
  var parts = tower.members.map(function (m) { return partOf(m, tower.shape); });
  var straight = tower.members;                                 // the tower before it bends (for which face each piece is on)
  var lines = bodyLines(tower);                                 // for the guide only
  // the ward's skeleton standing at 4 a.m. and posed at this hour (figure.js);
  // the steel follows it from the one to the other (bends.js)
  var fig = figureFor(streamFor(place.ward, "figure"), load);
  var rest = buildSkeleton(tower, figureFor(streamFor(place.ward, "figure"), 0).pose, fig.shape);
  var posed = buildSkeleton(tower, fig.pose, fig.shape);
  tower = bendTower(tower, rest, posed, load, p.media);

  pen.layer("paper").stroke(scene.paper).fill(scene.paper).weight(0).rect(0, 0, page.width, page.height);
  if (LOOK.sky) {                                   // the glow, in bands from skyFrom down the page
    for (var band = 0; band < 40; band++) {
      var glow = LOOK.tint ? mix(scene.ink, ward, LOOK.tint) : scene.ink;
      var c = mix(scene.paper, glow, LOOK.sky * Math.pow((band + 1) / 40, 2));
      var y0 = page.height * (LOOK.skyFrom + (1 - LOOK.skyFrom) * band / 40);
      pen.stroke(c).fill(c).rect(0, y0, page.width, page.height - y0);
    }
  }

  // how far each piece of steel is from the camera, 0 the nearest, 1 the furthest
  var dist = tower.members.map(function (m) {
    var h = DEPTH.by === "ground" ? EYE : (m.a[1] + m.b[1]) / 2;
    return camera.depth([(m.a[0] + m.b[0]) / 2, h, (m.a[2] + m.b[2]) / 2]);
  });
  var dNear = Math.min.apply(null, dist), dFar = Math.max.apply(null, dist);
  var farOf = dist.map(function (d) { return (d - dNear) / Math.max(1e-6, dFar - dNear); });

  // the frame: everything after this is drawn larger (frame.js), up to
  // LOOK.frame.zoom but never past what fits: the whole tower, standing
  // straight and bent as it is now, sits inside
  // the page's margins, centred across and resting on the bottom margin
  // (Ayush, 8 Dec: "frame each drawing so the whole tower always fits").
  // view: the part of the drawing that lands on the paper, before framing
  var view = { x0: 0, y0: 0, x1: page.width, y1: page.height };
  if (LOOK.frame) {
    var edge = page.margin + 2 + p.steel / 2;   // the margin, plus room for the thickest bundles
    var box = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    function inBox(q) {
      box.x0 = Math.min(box.x0, q[0]); box.x1 = Math.max(box.x1, q[0]);
      box.y0 = Math.min(box.y0, q[1]); box.y1 = Math.max(box.y1, q[1]);
    }
    straight.concat(tower.members).forEach(function (m) { inBox(camera.project(m.a)); inBox(camera.project(m.b)); });
    var zoom = Math.min(LOOK.frame.zoom,
                        (page.width - 2 * edge) / (box.x1 - box.x0),
                        (page.height - 2 * edge) / (box.y1 - box.y0));
    var from = [(box.x0 + box.x1) / 2, box.y1], to = [page.width / 2, page.height - edge];
    pen = framed(pen, from, to, zoom);
    view = { x0: from[0] - to[0] / zoom, y0: from[1] - to[1] / zoom,
             x1: from[0] + (page.width - to[0]) / zoom, y1: from[1] + (page.height - to[1]) / zoom };
  }
  // the empty sky, behind everything: the stars and the dropped calls (traffic.js, noise.js)
  var heavy = load * p.media / 100;
  var wires = buildWires(tower, camera, page, null, heavy);
  if (LOOK.stars) {
    pen.layer("stars").weight(PEN * 2.5);
    var star = TRAFFIC.colour === "white" ? scene.ink
             : TRAFFIC.colour === "ward" ? wardColour(streamFor(place.ward, "people")) : TRAFFIC.colour;
    var marks = buildTraffic(place.people, load, p.media, view, page.margin, streamFor(place.ward, "traffic"));
    // the dropped calls: some stars break up into knots of red noise (noise.js)
    var knots = LOOK.noise ? buildNoise(marks, p.dropped, streamFor(place.ward, "noise")) : [];
    var lit = streamFor(place.ward, "lit");          // which stars data per person lights
    marks.forEach(function (t) {
      var isLit = lit.random() < LIT.share;          // drawn for every star, so the same ones stay lit
      if (t.dropped) return;                        // this one broke up: drawn as noise below
      // faint, some brighter than others, and the lit ones brighter with data per person
      var faint = TRAFFIC.faint[0] + (TRAFFIC.faint[1] - TRAFFIC.faint[0]) * t.glow;
      if (isLit) faint = Math.max(0, faint - LIT.most * (p.usage - 1) / 2);
      var c = mix(star, scene.paper, faint);
      if (t.b) pen.fill(null).stroke(c).line(t.a[0], t.a[1], t.b[0], t.b[1]);
      else pen.stroke(c).fill(c).circle(t.a[0], t.a[1], t.r);
    });
    pen.fill(null).layer("dropped calls");
    knots.forEach(function (k) {
      pen.weight(PEN * k.weight);
      k.lines.forEach(function (pts, j) { pen.stroke(mix(k.colours[j], scene.paper, k.fade)).polyline(pts, false); });
    });
  }

  pen.layer("tower").fill(null).stroke(scene.ink).weight(PEN);
  tower.members.forEach(function (m, mi) {
    // Each member is a hairline (one strand) plus its share of the steel:
    //   width = hairline + steel dial × share
    // (Until 8 Dec this was × the hour's load too; Ayush took the hour out,
    // so the steel is as thick at 4 a.m. as at 10 p.m.) It is
    // never fewer than one strand, so Atlas is never empty (rule 1). The
    // width is built from more 0.25 mm strands side by side. (Until 8 Dec it
    // was never a thicker pen, a plotter's rule; now LOOK.thick also thickens
    // the pen for the nearest steel, so depth reads. Not plotted, Ayush, 8 Dec.)
    //
    // Further from the camera, steel looks thinner, so each bundle tapers:
    // the number of strands is set at the end nearest the camera, where they
    // sit the scene's gap apart, and they draw closer together towards the far
    // end, by exactly as much as the camera shrinks it there.
    var sa = camera.scale(m.a), sb = camera.scale(m.b), near = Math.max(sa, sb);
    var extra = p.steel * SHARE[m.role] * near;     // (Ayush, 8 Dec: the hour no longer thickens the steel)
    var far = farOf[mi];
    extra *= 1 - DEPTH.fewer * far;                 // depth: fewer strands further away...
    var quiet = parts[mi] ? 0 : LOOK.quiet;         // the look: the frame that isn't the body goes quiet
    // which face of the tower it is on: 0 the face nearest you, 1 the face behind
    var sm = straight[mi], wide = Math.max(1e-6, Math.abs(sm.a[0]), Math.abs(sm.a[2]), Math.abs(sm.b[0]), Math.abs(sm.b[2]));
    var back = (1 - (sm.a[2] + sm.b[2]) / 2 / wide) / 2;
    if (LOOK.faces) quiet *= Math.min(1, 2 * back);  // the near face's lattice is not quiet at all
    var fade = Math.min(0.9, quiet + LOOK.haze * far + (LOOK.faces || 0) * Math.pow(back, 1.5));
    var weight = LOOK.thick ? PEN * (LOOK.thick.near + (LOOK.thick.far - LOOK.thick.near) * far) * (1 - 0.5 * quiet)
                            : PEN * (1 - DEPTH.finer * far) * (1 - 0.5 * quiet);      // ...and finer ones
    var n = 1 + Math.round(extra / scene.gap);      // the hairline, plus a strand for every gap's worth of load
    var gapA = scene.gap * sa / near, gapB = scene.gap * sb / near;

    // where the member's two ends land on the page
    var a = camera.project(m.a), b = camera.project(m.b);
    // lay the strands side by side across the member
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len;
    var part = GUIDE.body ? parts[mi] : null;
    var colour = mix(scene.ink, scene.paper, fade);
    if (LOOK.soak) {                                // the ward's colour, seeping down from the wires
      var mm = [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2, (m.a[2] + m.b[2]) / 2], d = Infinity;
      tower.tips.forEach(function (t) { d = Math.min(d, Math.hypot(mm[0] - t.at[0], mm[1] - t.at[1], mm[2] - t.at[2])); });
      var soak = LOOK.soak.strength * Math.pow(Math.max(0, 1 - d / (LOOK.soak.reach * tower.height)), 1.5);
      colour = mix(colour, mix(ward, scene.paper, fade), soak);
    }
    if (quiet) n = 1 + Math.round((n - 1) * (1 - quiet));
    pen.weight(weight).stroke(part ? PART_COLOURS[part] : colour);
    for (var k = 0; k < n; k++) {
      var i = k - (n - 1) / 2;
      pen.line(a[0] + nx * i * gapA, a[1] + ny * i * gapA, b[0] + nx * i * gapB, b[1] + ny * i * gapB);
    }
  });


  // the wires: one from every cross-arm tip, fainter than the steel. They
  // are the load Atlas carries (Ayush, 8 Dec): the busier the hour and the
  // more of it is media, the heavier they are, built from more strands side
  // by side and sagging deeper, and the heavier they drag its arms (bends.js)
  var wireStrands = 1 + Math.round(WIRE_STEEL * heavy * WIRE_LOAD / scene.gap);   // not the steel dial (Ayush, 8 Dec)
  pen.layer("wires").fill(null);
  wires.forEach(function (w) {
    w.sides.forEach(function (pts, side) {          // side 0 runs towards us, side 1 away behind the tower
      var count = side ? 1 + Math.round((wireStrands - 1) * (1 - DEPTH.fewer)) : wireStrands;
      pen.weight(PEN * WIRE * (side ? 1 - DEPTH.finer : 1));
      pen.stroke(side ? mix(scene.ink, scene.paper, BACK) : scene.ink);   // the wires behind fade into the paper
      drawWire(pen, pts, count, heavy, scene.gap, view);   // in its own style (wirestyle.js)
    });
  });

  // the ward's people, as beads on the wires (beads.js): greyed out, and
  // the ones connected right now in the ward's colour, on top
  var beads = buildBeads(wires, place, load, p.usage, scene, streamFor(place.ward, "people"), view);
  pen.layer("people").weight(0);
  [false, true].forEach(function (on) {
    beads.forEach(function (b) {
      if (b.on !== on || b.x < view.x0 || b.x > view.x1 || b.y < view.y0 || b.y > view.y1) return;
      var c = b.side ? mix(b.colour, scene.paper, BACK * 0.6) : b.colour;
      pen.stroke(c).fill(c).circle(b.x, b.y, b.r);
    });
  });
  pen.fill(null);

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

export { placeFor, dayFor };
