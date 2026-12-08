// ---------- the traffic: what Atlas carries, as stars in the empty sky ----------
// (8 Dec, using the negative space. Ayush: "it's our version of stars".)
// Small white marks fill the sky behind Atlas: what the wires are carrying
// right now. Calls and texts are dots; media (video, music, games) are
// dashes, so the media dial changes the mix. How many there are follows the
// people connected right now, so the busier the hour, the fuller the sky.
// Atlas is drawn over them.
//
// Two ways to lay them out (TRAFFIC.style), to compare:
//   "stars": scattered over the sky, like stars
//   "rows":  read left to right in lines across the top, like a message
//
// people: the ward's people connected (place.js); load: 0 to 1
// media: the dial (%); view: the part of the page on the paper
// chance: own stream
// Returns the marks, each { a: [x, y], b: [x, y] or null for a dot, r, glow }.

export var TRAFFIC = {
  style: "stars",
  per: 5,          // people for each mark
  dash: [2, 7],    // mm long, a media dash (shortest, longest)
  dot: 0.45,       // mm, a call's dot
  sky: 0.75,       // stars only fill the top part of the paper (share of its height)
  row: 7,          // rows: mm between lines
  gap: [2, 6],     // rows: mm between marks along a line
  apart: 1.5,      // stars: mm kept clear around every mark, so none touch
  faint: [0.72, 0.92],  // (Ayush, 8 Dec: "fainter still") how far each mark fades into the paper (brightest, faintest)
  colour: "#a9c4e8"  // moonlight blue (Ayush, 8 Dec); or "white", "ward" (the ward's bead colour), or a colour such as "#9fb8d8"
};

export function buildTraffic(people, load, media, view, margin, chance) {
  var n = Math.round(people * (0.2 + 0.8 * load) / TRAFFIC.per), out = [];
  var x0 = view.x0 + margin, x1 = view.x1 - margin, y0 = view.y0 + margin;
  var y1 = view.y0 + (view.y1 - view.y0) * TRAFFIC.sky;
  function mark(x, y) {
    var isMedia = chance.random() < media / 100;
    var len = chance.range(TRAFFIC.dash[0], TRAFFIC.dash[1]);
    return isMedia ? { a: [x, y], b: [x + len, y], r: 0, glow: chance.random() }
                   : { a: [x, y], b: null, r: TRAFFIC.dot, glow: chance.random() };
  }
  if (TRAFFIC.style === "rows") {
    var x = x0, y = y0;
    for (var i = 0; i < n && y < y1; i++) {
      var m = mark(x, y);
      if (m.b && m.b[0] > x1) { x = x0; y += TRAFFIC.row; i--; continue; }
      out.push(m);
      x = (m.b ? m.b[0] : x + m.r) + chance.range(TRAFFIC.gap[0], TRAFFIC.gap[1]);
      if (x > x1) { x = x0; y += TRAFFIC.row; }
    }
    return out;
  }
  for (var k = 0; k < n; k++) {
    // more of them higher up, thinning towards the tower; a few tries to
    // find a spot clear of every other mark, otherwise this one is left out
    for (var tries = 0; tries < 12; tries++) {
      var h = Math.pow(chance.random(), 1.6);
      var m = mark(chance.range(x0, x1), y0 + (y1 - y0) * h);
      if (m.b && m.b[0] > x1) m.b[0] = x1;
      if (out.every(function (o) { return clear(m, o); })) { out.push(m); break; }
    }
  }
  return out;
}

// two marks are clear when their boxes, grown by TRAFFIC.apart, don't overlap
function clear(m, o) {
  var g = TRAFFIC.apart + m.r + o.r;
  var mx1 = m.b ? m.b[0] : m.a[0], ox1 = o.b ? o.b[0] : o.a[0];
  return m.a[0] > ox1 + g || o.a[0] > mx1 + g || Math.abs(m.a[1] - o.a[1]) > g;
}
