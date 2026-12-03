// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// The rebuild, step 4 (starting): the lattice tower for the ward the seed
// chooses, drawn as bundles of thin strands, the busier the hour the more
// strands. Behind it, the figure's body, filled in as a guide only (the
// skeleton inside it can be shown too): the ward chooses its build and how it
// stands, the hour how far it slumps. No blending, strays, people or wires yet.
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
import { buildSkeleton, buildBody, figureFor } from "./figure.js";
import { measure, swell } from "./blend.js";
import { buildStrays } from "./strays.js";
import { buildHead, buildHeadStrokes, buildHumanHead } from "./head.js";
import { buildLimbs } from "./limbs.js";
import { rough, sweep, drawTapered, BODY_PEN } from "./rough.js";
import { buildOutages } from "./outages.js";
import { buildWires } from "./wires.js";

// The skeleton is a guide for working out the figure, not part of the work:
// it has its own layer and a colour of its own so it can't be mistaken for steel.
var SHOW_SKELETON = false;
var GUIDE = "#47b8e0";
// The body (the flesh around the skeleton) is a guide too, filled in a dark
// blue behind the steel, until the steel itself is made to show it.
var SHOW_BODY = false;
var BODY_HUE = 197;   // the guide's blue; its parts are shaded lighter the nearer they are

// How much of the weight each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

// The extra share for steel the body touches, at each point along a member:
//   over     lying over the body, as seen from the camera
//   through  passing right through it in 3D, which counts for more
// The bundle swells only where the body touches it (see the blend, below).
var BLEND = { over: 0.5, through: 1.0 };   // turned down to a third (was 1.5 and 3.0)
var BLEND_WAS = { over: 1.5, through: 3.0 };
// How much of the line taken off the steel reaches the body (1 = all of it).
// The body's pen is finer than the steel's, so the same ink means more lines.
// Kept in TUNE so a test sheet can try other values; the press uses these.
export var TUNE = { transfer: 0.25, head: "human" };   // head: "human", or the earlier "rings" or "strokes", to compare

// The transfer (Ayush): the strength taken off the steel goes into the body.
// Every strand the turn-down removed is measured (its length on the page),
// and that same length of line is given to the head and the strays instead,
// so the drawing keeps about as much ink: it only moves from the steel into
// the figure. The head's 12 rings and the strays' 25 per edge set the balance
// between them; the transfer scales both together.

export function draw(pen, p, chance, page) {
  var place = placeFor(chance.seed);                            // the seed chooses the ward
  var scene = makeScene(streamFor(place.ward, "scene"));      // its own deck of cards
  var tower = buildTower(page, streamFor(place.ward, "tower")); // and another
  var camera = makeCamera(page);                                // the same for every ward
  var load = loadAt(p.minute);                                  // 0 at 4 a.m., 1 at 10 p.m.

  pen.layer("paper").stroke(scene.paper).fill(scene.paper).weight(0).rect(0, 0, page.width, page.height);

  // the ward chooses the figure (its own deck of cards); the hour's load slumps it
  var fig = figureFor(streamFor(place.ward, "figure"), load);
  var skeleton = buildSkeleton(tower, fig.pose, fig.shape);
  var body = buildBody(skeleton);

  // The figure stands inside the tower, its spine on the tower's centre line.
  // So that the guide shows this, the steel is drawn in two halves: first the
  // back half of the tower (everything further from us than the centre line),
  // then the body over it, then the front half over the body. A member that
  // runs from back to front is cut where it crosses the centre line.
  var removed = 0;     // mm of line taken off the steel by the turn-down (the transfer)
  pen.layer("tower").fill(null).stroke(scene.ink).weight(PEN);
  tower.members.forEach(function (m) { drawMember(m, "back"); });
  if (SHOW_BODY) {
    drawBody(pen, body, camera, scene.paper);
    pen.layer("tower (front)").fill(null).stroke(scene.ink).weight(PEN);
  }
  tower.members.forEach(function (m) { drawMember(m, "front"); });

  // one member, or just its back or front part (depth: + is towards us)
  function drawMember(m, half) {
    var za = m.a[2], zb = m.b[2], cut = (za === zb) ? null : -za / (zb - za);   // where it crosses the centre line
    var t0 = 0, t1 = 1;
    if (cut === null || cut <= 0 || cut >= 1) {              // all on one side
      var back = (za + zb) / 2 < 0;
      if ((half === "back") !== back) return;
    } else if ((half === "back") === (za < 0)) t1 = cut;     // the part from a to the centre line
    else t0 = cut;                                            // the part from the centre line to b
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
    //
    var sa = camera.scale(m.a), sb = camera.scale(m.b), near = Math.max(sa, sb);
    var n = 1 + Math.round(p.steel * load * SHARE[m.role] * near / scene.gap);   // the hairline, plus a strand for every gap's worth of load
    var gapA = scene.gap * sa / near, gapB = scene.gap * sb / near;

    // a point t of the way along the member (0 at one end, 1 at the other), on the page
    function at(t) { return camera.project([m.a[0] + (m.b[0] - m.a[0]) * t, m.a[1] + (m.b[1] - m.a[1]) * t, m.a[2] + (m.b[2] - m.a[2]) * t]); }
    function gap(t) { return gapA + (gapB - gapA) * t; }
    // the strands lie side by side, square to the member as it lands on the page
    var a = at(0), b = at(1), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    var nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len;
    function across(q, d) { return [q[0] + nx * d, q[1] + ny * d]; }

    for (var k = 0; k < n; k++) {
      var i = k - (n - 1) / 2, s = across(at(t0), i * gap(t0)), e = across(at(t1), i * gap(t1));
      pen.line(s[0], s[1], e[0], e[1]);
    }

    // The blend. Where the hidden body lies over the member (as the eye sees
    // it), and even more where the member passes right through the body,
    // extra strands join the bundle. They still run the member's whole length
    // from joint to joint, but they lie close against the bundle where the
    // body isn't, and fan out only where it is, so the bundle swells over the
    // body and closes again at the joints. At 4 a.m. there are none.
    var profile = swell(measure(m, body, camera), BLEND.over, BLEND.through);
    var most = Math.max.apply(null, profile.map(function (q) { return q.s; }));
    var more = Math.round(p.steel * load * most * near / scene.gap);
    // the transfer: how many strands the turn-down took off this member, and their length
    var was = Math.round(p.steel * load * most * (BLEND_WAS.through / BLEND.through) * near / scene.gap);
    removed += (was - more) * Math.hypot(at(t1)[0] - at(t0)[0], at(t1)[1] - at(t0)[1]);
    for (var j = 1; j <= more; j++) {
      var side = j % 2 ? 1 : -1, slot = Math.ceil(j / 2);
      var line = [];
      // only the points from t0 to t1, with both cut ends included
      var pts = [{ t: t0, s: sAt(t0) }].concat(profile.filter(function (q) { return q.t > t0 && q.t < t1; }), [{ t: t1, s: sAt(t1) }]);
      pts.forEach(function (q) {
        var edge = (n - 1) / 2 * gap(q.t);                     // the edge of the ordinary bundle
        line.push(across(at(q.t), side * (edge + slot * gap(q.t) * q.s / most)));
      });
      pen.polyline(line, false);
    }
    // how far the bundle swells at any point t, between the measured ones
    function sAt(t) {
      for (var u = 1; u < profile.length; u++) {
        var p0 = profile[u - 1], p1 = profile[u];
        if (t <= p1.t) return p0.s + (p1.s - p0.s) * (t - p0.t) / ((p1.t - p0.t) || 1);
      }
      return 0;
    }
  }

  // the wires: one from every cross-arm tip, a single strand each, so always
  // thinner than the steel
  pen.layer("wires").fill(null).stroke(scene.ink).weight(PEN);
  buildWires(tower, camera, page).forEach(function (w) {
    pen.line(w.insulator[0][0], w.insulator[0][1], w.insulator[1][0], w.insulator[1][1]);
    w.sides.forEach(function (pts) { pen.polyline(pts, false); });
  });

  // the strays: the body's outline outside the tower, growing from the steel
  // inside the body, more and further the busier the hour (its own deck of cards)
  pen.layer("strays").fill(null).stroke(scene.ink).weight(BODY_PEN);
  // the transfer: first measure the head and limbs at their usual strength,
  // then scale both so that together they use the line taken off the steel
  var strength = 1;
  if (removed > 0) {
    var usual = length(headLines(1)) +
                length(buildLimbs(tower, body, skeleton, camera, streamFor(place.ward, "limbs"), load, 1));
    if (usual > 0) strength = TUNE.transfer * (removed / usual) * (PEN / BODY_PEN);
  }
  // (since step 3 the strays are a few searching passes per edge, and take
  // none of the transfer: it goes to the head and the limbs)
  var strays = buildStrays(tower, body, camera, streamFor(place.ward, "strays"), load, place.people);
  // drawn by the rough hand: wandering, finer, thinning at the ends (rough.js)
  var hand = streamFor(place.ward, "rough");
  strays = strays.map(function (s) { return rough(sweep(s, hand), hand); });
  strays.forEach(function (s) { drawTapered(pen, s); });

  // the head: drawn even within the tower, as rings round a ball, stacked
  // along the neck, broken into short strokes (its own deck of cards)
  pen.layer("head").fill(null).stroke(scene.ink).weight(BODY_PEN);
  headLines(strength).forEach(function (s) { drawTapered(pen, rough(sweep(s, hand), hand)); });
  function headLines(k) {
    if (TUNE.head === "human") return buildHumanHead(skeleton, camera, streamFor(place.ward, "head"), load, k);
    return TUNE.head === "strokes" ? buildHeadStrokes(skeleton, camera, streamFor(place.ward, "head"), load, k)
                                   : buildHead(tower, body, skeleton, camera, streamFor(place.ward, "head"), load, k);
  }

  // the limbs: arms and legs where they lie outside the tower, in long loose
  // strokes along them, the sketchy way of the first build (limbs.js)
  pen.layer("limbs").fill(null).stroke(scene.ink).weight(BODY_PEN);
  buildLimbs(tower, body, skeleton, camera, streamFor(place.ward, "limbs"), load, strength).forEach(function (s) { drawTapered(pen, rough(sweep(s, hand), hand)); });

  // the outages: strokes breaking away from the strays as calls drop,
  // orange within the 2% limit, shading into red past it (its own deck of cards)
  pen.layer("outages").fill(null).weight(PEN);
  buildOutages(strays, streamFor(place.ward, "outages"), load, p.dropped).forEach(function (o) {
    pen.stroke(o.colour).polyline(o.points, false);
  });

  if (SHOW_SKELETON) drawSkeleton(pen, skeleton, camera);
}

// the total length on the page of a set of lines, in mm
function length(lines) {
  var total = 0;
  lines.forEach(function (l) { for (var i = 1; i < l.length; i++) total += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); });
  return total;
}

// the body, as a guide, shaded by distance so overlapping parts can be told
// apart: the pieces are drawn from the furthest to the nearest, each one over
// the ones behind it, darker the further away and lighter the nearer, with a
// thin outline in the paper's colour. A knee coming towards us is drawn light,
// over the darker belly behind it.
function drawBody(pen, body, camera, paper) {
  pen.layer("body").stroke(paper).weight(0.6);
  function onPage(q, r) {           // a point and a thickness, as they land on the page
    var c = camera.project(q), e = camera.project([q[0] + r, q[1], q[2]]);
    return { x: c[0], y: c[1], r: Math.hypot(e[0] - c[0], e[1] - c[1]) };
  }
  // each piece's outline: a half circle round one end, a half circle round the other
  function outline(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, pts = [];
    for (var i = 0; i <= 12; i++) {
      var t = Math.PI * (i / 12 - 0.5);
      pts.push([b.x + b.r * (ux * Math.cos(t) - uy * Math.sin(t)), b.y + b.r * (uy * Math.cos(t) + ux * Math.sin(t))]);
    }
    for (var j = 0; j <= 12; j++) {
      var s = Math.PI * (j / 12 + 0.5);
      pts.push([a.x + a.r * (ux * Math.cos(s) - uy * Math.sin(s)), a.y + a.r * (uy * Math.cos(s) + ux * Math.sin(s))]);
    }
    return pts;
  }
  // how near each piece is (the head too): bigger = nearer the camera
  var all = body.pieces.map(function (p) {
    return { p: p, near: camera.scale([(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2, (p.a[2] + p.b[2]) / 2]) };
  });
  all.push({ head: body.head, near: camera.scale(body.head.at) });
  var lo = Math.min.apply(null, all.map(function (o) { return o.near; }));
  var hi = Math.max.apply(null, all.map(function (o) { return o.near; }));
  all.sort(function (x, y) { return x.near - y.near; });       // furthest first
  all.forEach(function (o) {
    var f = (o.near - lo) / ((hi - lo) || 1);                     // 0 furthest … 1 nearest
    pen.fill("hsl(" + BODY_HUE + ", 45%, " + Math.round(20 + 38 * f) + "%)");
    if (o.head) { var h = onPage(o.head.at, o.head.r); pen.circle(h.x, h.y, h.r); return; }
    pen.polyline(outline(onPage(o.p.a, o.p.ra), onPage(o.p.b, o.p.rb)), true);
  });
  pen.fill(null);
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
