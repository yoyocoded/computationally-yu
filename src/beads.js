// ---------- the people: beads on the wires ----------
// (Ayush, 8 Dec: "keep the people as beads on the wires".) Everyone in
// Atlas's ward who has a phone is a bead threaded on the wires, one bead for
// every BEADS.per people (Ayush, 8 Dec: adults with a phone, not everyone). The people
// connected to Atlas right now are in the ward's own colour; everyone else
// is greyed out. How many are connected rises and falls with the hour, as
// in the old build: a fifth of the tower's people at 4 a.m., all of them at
// 10 p.m. Connected beads grow with the data per person dial (2× the data,
// 2× the area). The beads are spread evenly along the wires as they lie on
// the page, smaller the further away.
//
// wires: from buildWires; place: the ward (place.js); load: 0 to 1
// usage: the data per person dial; scene: paper and ink; chance: own stream
// view: the part of the page that ends up on the paper { x0, y0, x1, y1 }
// Returns the beads, each { x, y, r, colour, side } (side 1: the wire runs away behind the tower).

import { hsl, mix } from "./scene.js";
import { streamFor } from "./streams.js";

export var BEADS = {
  per: 25,          // people for each bead
  within: "reach",  // Ayush, 8 Dec. ward: everyone in the ward; reach: only the people living within Atlas's reach (place.js coverage)
  phones: 0.53,     // the share of the ward's people who are adults with a phone, roughly: about 70% are
                    // adults (Census 2011, urban Karnataka, approximate) and about 75% of urban adults own
                    // a phone (NFHS-5, 2019-21: 69% of urban women, more of men). An estimate, not a measurement.
  size: 1.0,        // a bead's radius at the tower's foot, mm
  largest: 4,       // and never larger than this, however near the camera
  smallest: 0.08,   // or smaller than this, however far
  grey: 0.45,       // the people not connected: the ink this far towards the paper
  hues: [80, 320],  // the ward's colour is somewhere in this range of hues, never the orange and red of the dropped calls
  deal: 15          // which deal of colours the wards get (Ayush, Day 14: "randomise the colours again").
                    // Change the number to deal every ward a new colour; nothing else in the drawing changes.
};

export function buildBeads(wires, place, load, usage, scene, chance, view) {
  // the ward's colour
  var colour = wardColour(place.ward);
  var grey = mix(scene.ink, scene.paper, BEADS.grey);
  // every stretch of wire on the page, weighted by its length there
  var bits = [], total = 0;
  wires.forEach(function (w) {
    w.sides.forEach(function (pts, side) {
      for (var k = 0; k < pts.length - 1; k++) {
        var a = pts[k], b = pts[k + 1];
        if (!onPage(a, view) && !onPage(b, view)) continue;
        var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        bits.push({ a: a, b: b, sa: w.scales[side][k], sb: w.scales[side][k + 1], side: side, len: len });
        total += len;
      }
    });
  });
  var everyone = BEADS.within === "reach" ? Math.PI * place.coverage * place.coverage * place.density : place.population;
  var count = Math.round(everyone * BEADS.phones / BEADS.per);
  var live = Math.round(place.people * (0.2 + 0.8 * load) / BEADS.per);
  var out = [];
  if (!bits.length) return out;
  for (var i = 0; i < count; i++) {
    // a place along all the wires on the page, evenly spread
    var u = chance.random() * total, bit = bits[0];
    for (var j = 0; j < bits.length; j++) { bit = bits[j]; if (u < bit.len) break; u -= bit.len; }
    var f = bit.len ? Math.min(1, u / bit.len) : 0, a = bit.a, b = bit.b;
    var s = bit.sa + (bit.sb - bit.sa) * f;
    var on = i < live;                                    // the first ones drawn are the connected ones
    var r = BEADS.size * s * (on ? Math.sqrt(usage) : 1);
    r = Math.max(BEADS.smallest, Math.min(BEADS.largest, r));
    out.push({ x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, r: r, colour: on ? colour : grey, on: on, side: bit.side });
  }
  return out;
}

// the ward's colour: the first thing drawn from the ward's "people" stream,
// so anything else that asks for it (the stars, traffic.js) gets the same one
// the ward's colour, from its own deck of cards, so a new deal changes nothing else
export function wardColour(ward) {
  var chance = streamFor(ward, "colour " + BEADS.deal);
  return hsl(chance.range(BEADS.hues[0], BEADS.hues[1]), chance.range(65, 90), chance.range(55, 68));
}

function onPage(q, view) { return q[0] >= view.x0 && q[0] <= view.x1 && q[1] >= view.y0 && q[1] <= view.y1; }
