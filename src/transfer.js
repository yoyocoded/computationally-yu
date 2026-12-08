// ---------- transfer: the steel gives its strands to the body ----------
// The figure's strands are the tower's own strands (strands.js, head.js).
// Where one of them has left its steel and is bending through the body, the
// steel it came from is missing that strand, so the bundle there is a little
// thinner. Where the strand rejoins the steel, the bundle fills back up.
// (Ayush, 3 Dec: "I just want the steel to get a little thinner there".)
//
// How it works, on the page:
//   - every figure strand remembers the line of steel it leaves from (its
//     "from" line). Wherever the strand is more than LEFT mm away from that
//     line, it has left the steel at that point.
//   - for every point along a member, count how many strands have left from
//     right there (from within the bundle's width, plus NEAR mm).
//   - the bundle drops TRANSFER.take of a strand for each one that has left,
//     outermost strands first, but never below TRANSFER.keep of its strands. The middle hairline
//     always runs whole, so no steel ever disappears (rule 1).
//
// No randomness: it follows from the strands alone.

var LEFT = 1.0;   // mm: a strand has left its steel once it is this far from it
var NEAR = 1.5;   // mm: how close to a member a strand must leave from to count as its own
export var TRANSFER = {
  take: 1,        // a whole steel strand for each strand the body takes (Ayush, 8 Dec: "one for one"; was 0.25, "a little")
  keep: 0         // down to the hairline: where the body takes a lot, the steel almost disappears (was 0.5)
};
var SAME = 0.96;  // how nearly parallel a member must be to the line a strand came from to lose it
var CELL = 3;     // mm: the size of the grid used to find departures quickly

// Where every strand has left its steel, kept in a grid so nearby ones are quick to find.
export function departures(strands) {
  var grid = {};
  strands.forEach(function (s, id) {
    // a limb strand (limbs.js) says exactly which stretch of steel it was
    // taken from: the steel it rode along, from where it starts riding to
    // the end of that piece of steel
    if (s.leaves) {
      s.leaves.forEach(function (f, i) {
        var u = s.leavesDirs ? s.leavesDirs[i] : (s.leavesDir || [0, 0]);   // which way the steel runs there
        var key = Math.floor(f[0] / CELL) + "," + Math.floor(f[1] / CELL);
        (grid[key] = grid[key] || []).push([f[0], f[1], id, u[0], u[1]]);
      });
      return;
    }
    if (!s.from) return;
    for (var i = 0; i < s.length; i++) {
      var f = s.from[i];
      if (Math.hypot(s[i][0] - f[0], s[i][1] - f[1]) <= LEFT) continue;
      var key = Math.floor(f[0] / CELL) + "," + Math.floor(f[1] / CELL);
      (grid[key] = grid[key] || []).push([f[0], f[1], id]);
    }
  });
  return grid;
}

// How many strands a bundle of n strands loses at the point c, where it is
// halfWidth mm wide on each side of its centre.
// dir: the member's direction on the page. A strand taken from a line of
// steel only thins steel running along that same line, not steel that merely
// crosses it: otherwise every crossing member lost strands for a millimetre
// or two, and the steel broke into short choppy dashes (Ayush, 8 Dec: "it
// looks ugly").
export function strandsTaken(grid, c, halfWidth, n, dir) {
  var r = halfWidth + NEAR, seen = {}, count = 0;
  var i0 = Math.floor((c[0] - r) / CELL), i1 = Math.floor((c[0] + r) / CELL);
  var j0 = Math.floor((c[1] - r) / CELL), j1 = Math.floor((c[1] + r) / CELL);
  for (var i = i0; i <= i1; i++) for (var j = j0; j <= j1; j++) {
    (grid[i + "," + j] || []).forEach(function (d) {
      if (seen[d[2]] || Math.hypot(d[0] - c[0], d[1] - c[1]) > r) return;
      if (dir && d.length > 3 && Math.abs(d[3] * dir[0] + d[4] * dir[1]) < SAME) return;   // steel crossing the line, not along it
      seen[d[2]] = true; count++;
    });
  }
  return Math.min(Math.floor((n - 1) * (1 - TRANSFER.keep)), Math.round(count * TRANSFER.take));
}
