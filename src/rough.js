// ---------- the rough hand ----------
// The tower is drawn clean; the body is drawn rough (Ayush: "the tower is
// what should look polished, the body looks rough"). As in the old build,
// every line of the body (the strays and the head's rings):
//   - is drawn with a finer pen than the steel (BODY_PEN), on its own layers,
//     so on the plotter those layers simply take a finer pen
//   - wanders a little to either side along its length, more in some
//     stretches than others, so no two lines are quite parallel
//   - thins out at both ends, as if the pen were set down gently and lifted
//     again (in the SVG; a plotter pen can't change width, so there it just
//     starts and stops)
// The randomness comes from the ward's own "rough" stream.

export var BODY_PEN = 0.13;   // mm (the steel is 0.25)
var WANDER = 1.5;             // mm: how far a line may drift to one side (typically)
var KNOT = 14;                // mm: how often the drift changes its mind (long, so it sweeps rather than jitters)
var TAPER = 0.12;             // the share of a line, at each end, over which it thins

// a line, wandering a little to either side (its first point stays put)
export function rough(line, chance) {
  if (line.length < 3) return line;
  var along = [0];
  for (var i = 1; i < line.length; i++) along.push(along[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  var total = along[along.length - 1], knots = [];
  for (var k = 0; k <= Math.ceil(total / KNOT) + 1; k++) {
    knots.push(chance.gauss(0, WANDER) * (0.25 + 0.75 * chance.random()));   // some stretches drift further
  }
  return line.map(function (q, i) {
    var f = along[i] / KNOT, k = Math.floor(f), u = f - k;
    var s = (1 - Math.cos(Math.PI * u)) / 2;                       // ease from one knot to the next
    var d = (knots[k] * (1 - s) + knots[k + 1] * s) * Math.min(1, along[i] / 5);   // held at the start
    var a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    return [q[0] - dy / len * d, q[1] + dx / len * d];
  });
}

// ---------- sweeping (step 2, from Ayush's reference sketches) ----------
// A sketched stroke doesn't stop where the form stops: the hand carries on a
// little, curving as it lifts off, and now and then it loops back on itself
// before leaving the paper.
var OVERSHOOT = [3, 12];   // mm the stroke carries on past its end
var LOOP = 0;              // the chance that it ends in a small loop (Ayush: no loops; was 0.15)
var LOOP_SIZE = [1.5, 4];  // mm: the loop's radius

export function sweep(line, chance) {
  var n = line.length;
  if (n < 3) return line;
  var a = line[Math.max(0, n - 4)], b = line[n - 1];
  var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  var ang = Math.atan2(dy, dx), turn = chance.range(-0.08, 0.08);   // it curves one way or the other
  var out = line.slice(), q = b, more = chance.range(OVERSHOOT[0], OVERSHOOT[1]);
  for (var d = 1; d <= more; d++) {
    ang += turn;
    q = [q[0] + Math.cos(ang), q[1] + Math.sin(ang)];
    out.push(q);
  }
  if (chance.random() < LOOP) {                     // a small loop, turning the way it was curving
    var r = chance.range(LOOP_SIZE[0], LOOP_SIZE[1]), dir = turn < 0 ? -1 : 1;
    var cx = q[0] - Math.sin(ang) * r * dir, cy = q[1] + Math.cos(ang) * r * dir;
    for (var k = 1; k <= 24; k++) {
      var t = ang - dir * Math.PI / 2 + dir * 2.3 * Math.PI * k / 24;
      out.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]);
    }
  }
  return out;
}

// draw a line with the body's pen, thinning at both ends
export function drawTapered(pen, pts) {
  var n = pts.length - 1;
  if (n < 6) { pen.weight(BODY_PEN).polyline(pts, false); return; }
  var t = Math.max(2, Math.round(n * TAPER));
  for (var i = 0; i < t; i++) {                       // the pen coming down
    pen.weight(BODY_PEN * (i + 1) / (t + 1)).line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  pen.weight(BODY_PEN).polyline(pts.slice(t, n - t + 1), false);
  for (i = n - t; i < n; i++) {                       // the pen lifting off
    pen.weight(BODY_PEN * (n - i) / (t + 1)).line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  pen.weight(BODY_PEN);
}
