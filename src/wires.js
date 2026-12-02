// ---------- the wires ----------
// Every cross-arm tip carries a wire. The line runs almost straight towards
// us: each wire comes from far behind the tower, passes through the short
// insulator hanging under its tip, and carries on out in front, sweeping up
// and off the top of the page over our heads. Behind the tower all the wires
// run together into one vanishing point, low down near its base (the camera
// looks steeply up, so the horizon is low). Each sags between towers.
//
// A wire is a single strand of the pen, so it is always thinner than the
// steel, which is a bundle of strands. No randomness: the wires follow from
// the tower alone.
//
// All lengths in drawing units (10 units ≈ 1 metre).

var INSULATOR = 22;    // how far below the tip the wire hangs (about 2 m)
var LINE = 80;         // degrees: how far the line turns from running straight across (0)
                       // towards running straight at us (90); Ayush chose 80: the wires come
                       // from behind the tower, through the arms, and out towards us
var SPAN = 3000;       // the distance to the next tower along the line (about 300 m)
var SAG = 90;          // how far the wire dips halfway along a span (about 9 m)
var STEPS = 300;       // points along each side of a wire

export function buildWires(tower, camera, page, line) {
  var a = (line == null ? LINE : line) * Math.PI / 180, d = [Math.cos(a), 0, -Math.sin(a)];   // the way the line runs, level
  return tower.tips.map(function (tip) {
    var hang = [tip.at[0], tip.at[1] - INSULATOR, tip.at[2]];
    var sides = [-1, 1].map(function (dir) {          // towards us on the left (-1), away to the right (+1)
      var pts = [camera.project(hang)];
      for (var i = 1; i <= STEPS; i++) {
        var s = SPAN * 6 * i / STEPS;                 // up to six spans along the line
        var f = (s % SPAN) / SPAN;                    // how far along the current span
        var q = [hang[0] + d[0] * dir * s, hang[1] - SAG * 4 * f * (1 - f), hang[2] + d[2] * dir * s];
        if (camera.depth(q) < 20) break;              // it has passed the camera
        var p = camera.project(q);
        pts.push(p);
        if (far(p, page)) break;                      // well off the page: stop
      }
      return pts;
    });
    return { insulator: [camera.project(tip.at), camera.project(hang)], sides: sides };
  });
}

function far(p, page) {
  return p[0] < -page.width || p[0] > 2 * page.width || p[1] < -page.height || p[1] > 2 * page.height;
}
