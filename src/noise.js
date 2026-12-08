// ---------- dropped calls: bundles of red noise among the stars ----------
// (Ayush, 8 Dec: "little bundles of noise in bright red among the stars,
// squiggles instead of lines".) Every dropped call is a call that broke up
// in the air, so it shows in the sky as a small knot of red squiggles. How
// many there are: the stars' count (people connected right now, traffic.js)
// × the dropped calls dial × NOISE.times, so at the regulator's 2% limit a
// busy sky is speckled with them, and past it they crowd in.
//
// stars: how many stars the sky has (before spacing); dropped: the dial (%)
// view: the part of the page on the paper; margin: the page's margin (mm)
// chance: own stream
// Returns the bundles, each a list of squiggles, each a list of [x, y] points.

export var NOISE = {
  times: 10,          // bundles for each 1% of the stars
  lines: [2, 4],      // squiggles in a bundle
  long: [2.5, 5],     // mm, how long a squiggle runs
  wave: [0.35, 0.8],  // mm, how far it wavers either side
  step: 0.35,         // mm between the points along a squiggle
  apart: 0.5,         // mm between the squiggles of a bundle
  sky: 0.75           // the same top part of the paper as the stars
};

export function buildNoise(stars, dropped, view, margin, chance) {
  var n = Math.round(stars * dropped / 100 * NOISE.times), out = [];
  var x0 = view.x0 + margin, x1 = view.x1 - margin, y0 = view.y0 + margin;
  var y1 = view.y0 + (view.y1 - view.y0) * NOISE.sky;
  for (var i = 0; i < n; i++) {
    var cx = chance.range(x0, x1), cy = y0 + (y1 - y0) * Math.pow(chance.random(), 1.6);
    var turn = chance.range(-0.6, 0.6), dx = Math.cos(turn), dy = Math.sin(turn);
    var k = chance.int(NOISE.lines[0], NOISE.lines[1]), bundle = [];
    for (var j = 0; j < k; j++) {
      var len = chance.range(NOISE.long[0], NOISE.long[1]), amp = chance.range(NOISE.wave[0], NOISE.wave[1]);
      var off = (j - (k - 1) / 2) * NOISE.apart + chance.gauss(0, 0.15), shift = chance.range(-0.8, 0.8);
      var wiggles = chance.range(1.5, 3.5), phase = chance.range(0, 6.283), pts = [];
      for (var s = 0; s <= len; s += NOISE.step) {
        var w = amp * Math.sin(phase + wiggles * 6.283 * s / len) + chance.gauss(0, amp * 0.25);
        var a = s - len / 2 + shift;
        pts.push([Math.min(x1, Math.max(x0, cx + dx * a - dy * (off + w))), cy + dy * a + dx * (off + w)]);
      }
      bundle.push(pts);
    }
    out.push(bundle);
  }
  return out;
}
