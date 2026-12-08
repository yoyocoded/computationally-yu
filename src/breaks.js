// ---------- the dropped calls: breaks in the flesh ----------
// The rebuild, step 7 (8 Dec, Ayush: "breaks in the flesh"). The swelling
// strands are the people a tower connects (swell.js), so a dropped call
// cuts one of them: a short gap opens in the strand, and both cut ends peel
// away from the body. The steel never breaks. The more calls drop and the
// busier the hour, the larger the share of strands cut. Each break has its own colour: orange
// while dropped calls stay under the regulator's 2%, turning red past it.
//
// strands: from buildSwells, each { pts, dir, far }
// chance: this part's own random stream; load: 0 to 1; dropped: the dial (%)
// ink: the scene's ink (or the paper, for cut strands that fade away)
// fadeOut: if true, the faintest stretch of each cut strand isn't drawn at all
// Returns the pieces to draw, each { pts, colours (one for each point), far }:
// the unbroken strands in ink, the broken ones cut in two and coloured.

export var BREAKS = {
  times: 15,        // the share of strands cut, as a multiple of the dial: at 2% dropped, 15× cuts 30% of them (at the busiest hour)
  gap: [2, 5],      // how wide each gap is, mm
  peel: [8, 20],    // how much of each cut end peels away, mm
  lift: [2, 6],     // how far the cut end lifts off, mm
  orange: "#ff9a1f",
  red: "#e3261c",
  from: 1.5, to: 2.5,   // the shades: all orange below 1.5% dropped, all red past 2.5%
  colour: "bleed",  // Ayush, 8 Dec. strand: the whole broken strand is coloured; bleed: strongest at the cut, fading back into ink
  weight: 2,        // the broken strands are drawn this many times heavier, so the colour carries
  bleed: 25         // bleed: how far the colour runs back along the strand, mm (in ten steps of shade)
};

export function buildBreaks(strands, chance, load, dropped, ink, fadeOut) {
  var share = Math.min(1, BREAKS.times * dropped / 100 * load * load);   // the same share in every ward
  var n = Math.round(share * strands.length);
  // which strands break: shuffle them and take the first n
  var order = strands.map(function (s, i) { return i; });
  for (var i = order.length - 1; i > 0; i--) {
    var j = chance.int(0, i), t = order[i]; order[i] = order[j]; order[j] = t;
  }
  var broken = {};
  order.slice(0, n).forEach(function (i) { broken[i] = true; });

  var out = [];
  strands.forEach(function (s, i) {
    if (!broken[i]) { out.push({ pts: s.pts, colours: null, far: s.far }); return; }
    // the shade of this break: the dial, a little different for every break
    var level = dropped * chance.range(0.75, 1.25);
    var colour = mix(BREAKS.orange, BREAKS.red, clamp((level - BREAKS.from) / (BREAKS.to - BREAKS.from)));
    var d = along(s.pts), length = d[d.length - 1];
    var gap = chance.range(BREAKS.gap[0], BREAKS.gap[1]);
    var at = chance.range(0.25, 0.75) * length, cutA = at - gap / 2, cutB = at + gap / 2;
    var peel = chance.range(BREAKS.peel[0], BREAKS.peel[1]), lift = chance.range(BREAKS.lift[0], BREAKS.lift[1]);
    [[0, cutA], [cutB, length]].forEach(function (span, half) {
      var pts = [], colours = [];
      s.pts.forEach(function (p, k) {
        if (d[k] < span[0] || d[k] > span[1]) return;
        var fromCut = half ? d[k] - cutB : cutA - d[k];          // how far this point is from its cut
        var f = Math.max(0, 1 - fromCut / peel), up = lift * f * f;
        pts.push([p[0] + s.dir[k][0] * up, p[1] + s.dir[k][1] * up]);
        var shade = Math.round(10 * Math.exp(-fromCut / BREAKS.bleed)) / 10;
        colours.push(BREAKS.colour === "strand" ? colour : fadeOut && shade < 0.2 ? null : mix(ink, colour, shade));
      });
      if (pts.length > 1) out.push({ pts: pts, colours: colours, far: s.far });
    });
  });
  return out;
}

// how far along the path each point is
function along(pts) {
  var d = [0];
  for (var i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return d;
}

function clamp(t) { return Math.max(0, Math.min(1, t)); }

// a colour part way between two "#rrggbb" colours
export function mix(a, b, t) {
  var out = "#";
  for (var i = 1; i < 7; i += 2) {
    var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16);
    out += Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  }
  return out;
}
