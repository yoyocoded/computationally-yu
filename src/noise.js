// ---------- dropped calls: knots of red noise among the stars ----------
// (Ayush, 8 Dec: "little bundles of noise in bright red among the stars,
// squiggles instead of lines".) Every dropped call is a connection that
// broke up in the air, so some of the stars (traffic.js) turn into small
// knots of red squiggles instead: they replace stars, they are not added.
// How many: the stars × the dropped calls dial × NOISE.times, so at the
// regulator's 2% limit a fifth of the sky has broken up, and past it more.
//
// No two knots look alike: each has its own number of squiggles, length,
// tilt, how much it wavers or tangles, weight, and shade between red and
// orange, and each fades a little into the paper.
//
// marks: the stars, from buildTraffic (the chosen ones get .dropped = true)
// dropped: the dial (%); chance: own stream
// Returns the knots, each { lines: [[x, y], ...] list, fade 0 to 1, weight, warm 0 to 1 }.

export var NOISE = {
  times: 10,          // stars broken up for each 1% of dropped calls (10%)
  lines: [1, 4],      // squiggles in a knot
  long: [1.5, 6],     // mm, how long a squiggle runs
  wave: [0.15, 1.0],  // mm, how far it wavers either side
  step: 0.3,          // mm between the points along a squiggle
  apart: [0.3, 0.8],  // mm between the squiggles of a knot
  weight: [0.6, 1.4], // × the pen
  fade: [0.3, 0.65],  // how far each knot fades into the paper
  warm: [0, 0.45],    // how far each knot leans from red towards orange
  red: "#e3261c",
  orange: "#ff9a1f"
};

export function buildNoise(marks, dropped, chance) {
  var k = Math.min(marks.length, Math.round(marks.length * dropped / 100 * NOISE.times)), out = [];
  var order = marks.map(function (m, i) { return i; });
  for (var i = 0; i < k; i++) {
    var j = i + Math.floor(chance.random() * (order.length - i)), t = order[i]; order[i] = order[j]; order[j] = t;
    var m = marks[order[i]];
    m.dropped = true;
    out.push(knot(m.a[0], m.a[1], chance));
  }
  return out;
}

function knot(cx, cy, chance) {
  var turn = chance.range(-Math.PI, Math.PI), dx = Math.cos(turn), dy = Math.sin(turn);
  var tangle = chance.random() < 0.4;               // some waver, some tangle
  var n = chance.int(NOISE.lines[0], NOISE.lines[1]), apart = chance.range(NOISE.apart[0], NOISE.apart[1]);
  var lines = [];
  for (var j = 0; j < n; j++) {
    var len = chance.range(NOISE.long[0], NOISE.long[1]), amp = chance.range(NOISE.wave[0], NOISE.wave[1]);
    var off = (j - (n - 1) / 2) * apart + chance.gauss(0, 0.2), shift = chance.range(-1, 1);
    var wiggles = chance.range(1, 5), phase = chance.range(0, 2 * Math.PI), drift = 0, pts = [];
    for (var s = 0; s <= len; s += NOISE.step * chance.range(0.6, 1.4)) {
      var w = tangle ? (drift += chance.gauss(0, amp * 0.5)) * 0.6
                     : amp * Math.sin(phase + wiggles * 2 * Math.PI * s / len) + chance.gauss(0, amp * 0.2);
      var a = s - len / 2 + shift;
      pts.push([cx + dx * a - dy * (off + w), cy + dy * a + dx * (off + w)]);
    }
    if (pts.length > 1) lines.push(pts);
  }
  return { lines: lines, fade: chance.range(NOISE.fade[0], NOISE.fade[1]),
           weight: chance.range(NOISE.weight[0], NOISE.weight[1]), warm: chance.range(NOISE.warm[0], NOISE.warm[1]) };
}
