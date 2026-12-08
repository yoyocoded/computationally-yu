// ---------- the traffic: what Atlas carries, in the empty sky ----------
// (8 Dec, trying ways to use the negative space.) Tiny marks drift along the
// wires and through the sky around them, towards the tower: what the wires
// are carrying right now. Calls and texts are dots; media (video, music,
// games) are longer dashes, so the media dial changes the mix. How many
// there are follows the people connected right now, so the busier the hour,
// the more crowded the sky. Nearer the camera they are larger and spread
// further from the wire.
//
// wires: from buildWires; people: the ward's people connected (place.js)
// load: 0 to 1; media: the dial (%); view: the part of the page on the paper
// chance: own stream
// Returns the marks, each { a: [x, y], b: [x, y] or null for a dot, r, fade }.

export var TRAFFIC = {
  per: 5,         // people for each mark
  spread: 9,      // mm a mark strays from its wire, at the tower's foot (grows nearer the camera)
  dash: 5,        // mm long, a media dash at the tower's foot
  dot: 0.35       // mm, a call's dot at the tower's foot
};

export function buildTraffic(wires, people, load, media, view, chance) {
  var bits = [], total = 0;
  wires.forEach(function (w) {
    w.sides.forEach(function (pts, side) {
      for (var k = 0; k < pts.length - 1; k++) {
        var a = pts[k], b = pts[k + 1];
        if (!inside(a, view) && !inside(b, view)) continue;
        var len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        bits.push({ a: a, b: b, sa: w.scales[side][k], sb: w.scales[side][k + 1], len: len, side: side });
        total += len;
      }
    });
  });
  var out = [], n = Math.round(people * (0.2 + 0.8 * load) / TRAFFIC.per);
  if (!bits.length) return out;
  for (var i = 0; i < n; i++) {
    var u = chance.random() * total, bit = bits[0];
    for (var j = 0; j < bits.length; j++) { bit = bits[j]; if (u < bit.len) break; u -= bit.len; }
    var f = bit.len ? Math.min(1, u / bit.len) : 0, s = Math.min(4, bit.sa + (bit.sb - bit.sa) * f);
    var dx = bit.b[0] - bit.a[0], dy = bit.b[1] - bit.a[1], l = Math.hypot(dx, dy) || 1;
    var tx = dx / l, ty = dy / l, off = chance.gauss(0, TRAFFIC.spread * s);
    var x = bit.a[0] + dx * f - ty * off, y = bit.a[1] + dy * f + tx * off;
    var isMedia = chance.random() < media / 100;
    var len = TRAFFIC.dash * s * chance.range(0.6, 1.4);
    out.push(isMedia ? { a: [x, y], b: [x + tx * len, y + ty * len], r: 0, side: bit.side }
                     : { a: [x, y], b: null, r: TRAFFIC.dot * s, side: bit.side });
  }
  return out;
}

function inside(q, v) { return q[0] >= v.x0 && q[0] <= v.x1 && q[1] >= v.y0 && q[1] <= v.y1; }
