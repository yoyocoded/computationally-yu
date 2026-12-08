// ---------- the signal: rings in the empty sky ----------
// (8 Dec, trying ways to use the negative space.) Faint rings ripple out
// from the top of the tower, the way its signal spreads. They are spaced by
// the ward's reach (place.js coverage): tight in dense wards, where a tower
// reaches only 200 m, wide on the outskirts. The busier the hour, the more
// rings reach out. Dropped calls open gaps in them.
//
// centre: where the rings start, on the page; coverage: the ward's reach (km)
// load: 0 to 1; dropped: the dial (%); chance: own stream
// Returns the arcs to draw, each { pts, fade } (fade: 0 nearest, 1 furthest).

export var SIGNAL = {
  gap: 14,        // mm between rings for a 200 m reach...
  per: 0.25,      // ...growing by this share for every 100 m more
  fewest: 3,      // rings at 4 a.m.
  most: 26,       // rings at 10 p.m.
  breaks: 15      // the share of each ring lost to dropped calls, as a multiple of the dial (%), at the busiest hour
};

export function buildSignal(centre, coverage, load, dropped, chance) {
  var gap = SIGNAL.gap * (1 + SIGNAL.per * (coverage * 1000 - 200) / 100);
  var n = Math.round(SIGNAL.fewest + (SIGNAL.most - SIGNAL.fewest) * load);
  var lost = Math.min(0.8, SIGNAL.breaks * dropped / 100 * load * load);
  var out = [];
  for (var k = 1; k <= n; k++) {
    var r = gap * k, steps = Math.max(24, Math.round(r * 1.2));
    // the gaps in this ring: a few at random, together this share of it
    var holes = [], count = lost > 0 ? 1 + chance.int(0, 3) : 0;
    for (var h = 0; h < count; h++) holes.push({ at: chance.random(), size: lost / count });
    var run = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps, open = holes.some(function (o) { var d = Math.abs(t - o.at); return Math.min(d, 1 - d) < o.size / 2; });
      if (open) { if (run.length > 1) out.push({ pts: run, fade: k / n }); run = []; continue; }
      var a = 2 * Math.PI * t;
      run.push([centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a)]);
    }
    if (run.length > 1) out.push({ pts: run, fade: k / n });
  }
  return out;
}
