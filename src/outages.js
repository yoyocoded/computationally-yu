// ---------- the outages ----------
// When calls drop, strokes come away from the figure: a stretch of a stray
// that breaks off, drifts a little to one side and carries on past its end in
// a straight line, like a signal that has lost its tower. They belong to
// nothing and hold nothing up, so the tower itself is never broken.
//
// How many: OUTAGES strokes for every 1% of calls dropped, at the busiest
// hour; fewer as the hour gets quieter, none at 4 a.m. (or with no strays).
//
// Their colour: each stroke stands for a share of the dropped calls, from the
// first ones up to the dial's value. Strokes for calls within the regulator's
// 2% limit are orange; strokes for calls past it are red. In between, around
// 2%, they shade gradually from orange into red (from FADE[0] to FADE[1]),
// so there is no sudden jump. At 1.2% every stroke is orange; at 5% most are
// red, with the orange ones and the shades between still there.

var OUTAGES = 18;
var LIMIT = 2;                 // TRAI's limit, % of calls dropped
var FADE = [1.5, 2.5];         // % : where orange starts turning red, and where it is fully red
var ORANGE = [30, 95, 55];     // hue, saturation %, lightness %
var RED = [2, 85, 50];

export function buildOutages(strays, chance, load, dropped) {
  var out = [], usable = strays.filter(function (s) { return s.length >= 8; });
  var count = Math.round(OUTAGES * dropped * load * load);
  if (!usable.length) return out;
  for (var k = 0; k < count; k++) {
    var s = chance.pick(usable), n = s.length;
    // a stretch of the stray: between a sixth and two fifths of it
    var span = Math.max(4, Math.round(n * chance.range(0.15, 0.4)));
    var start = chance.int(0, n - span), pts = [];
    var drift = chance.gauss(0, 2.5);                  // mm to one side of the stray
    for (var i = start; i < start + span; i++) {
      var a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)];
      var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      pts.push([s[i][0] - ty / tl * drift, s[i][1] + tx / tl * drift]);
    }
    // the break: from its end it carries straight on, turned very slightly
    var p1 = pts[pts.length - 1], p0 = pts[pts.length - 4];
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1;
    var len = chance.range(15, 60), turn = chance.range(-0.12, 0.12);
    var ux = (dx * Math.cos(turn) - dy * Math.sin(turn)) / dl, uy = (dx * Math.sin(turn) + dy * Math.cos(turn)) / dl;
    pts.push([p1[0] + ux * len, p1[1] + uy * len]);
    // which share of the dropped calls this stroke stands for, and so its colour
    var level = dropped * (k + 0.5) / count;
    out.push({ points: pts, colour: colourFor(level) });
  }
  return out;
}

// orange up to FADE[0], red from FADE[1], and a smooth blend in between
function colourFor(level) {
  var f = Math.max(0, Math.min(1, (level - FADE[0]) / (FADE[1] - FADE[0])));
  f = f * f * (3 - 2 * f);
  var c = ORANGE.map(function (v, i) { return v + (RED[i] - v) * f; });
  return "hsl(" + c[0].toFixed(1) + ", " + c[1].toFixed(1) + "%, " + c[2].toFixed(1) + "%)";
}

export { LIMIT };
