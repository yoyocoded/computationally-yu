// ---------- the body: the tower's own lines of steel ----------
// The rebuild, step 2 (8 Dec): there is no separate figure. The tower's
// steel is the body, and this file says which steel is which part:
//
//   legL, legR   the tower's two separate legs, from the ground up to the
//                split (the hips), each with its outer and inner edges
//   spine        the corner lines from the split up to the shoulders
//   armL, armR   the shoulder cross-arm, each half from the body out to its tip
//   head         the corner lines between the shoulders and the beam: the
//                head bows between the arms, under the weight
//   beam         the top cross-arm, the weight the arms hold up
//   (none)       the bracing, the struts, the peak and any lower cross-arms:
//                they hold the body together and will follow the lines they join
//
// Each part also has a centre line: the path through the middle of its
// steel, from where it starts to where it ends. Step 3 bends these centre
// lines (a knee in a leg, a curl in the spine), and the steel follows.
// No randomness here: it only reads the tower.

import { bodyHalf } from "./tower.js";

// which part a piece of steel belongs to, or null for the frame that joins them
export function partOf(m, S) {
  if (m.role === "leg" && Math.max(m.a[1], m.b[1]) <= S.ground - S.split + 0.01) return m.a[0] < 0 ? "legL" : "legR";
  if (m.role === "leg") return "spine";
  if (m.role === "spine") return Math.max(m.a[1], m.b[1]) <= S.ground - S.shoulder + 0.01 ? "spine" : "head";
  if (m.role === "shoulder") return m.side < 0 ? "armL" : "armR";
  if (m.role === "arm" && m.level === 2) return "beam";
  return null;
}

// the centre line of every part, as 3D points [across, height, depth]
// (the same space as tower.js), in order from where the part starts
export function bodyLines(tower) {
  var S = tower.shape;
  function P(x, y, z) { return [x, S.ground - y, z]; }
  function half(y) { return bodyHalf(S, y); }
  function tip(level, side) {
    return tower.tips.filter(function (t) { return t.level === level && t.side === side; })[0].at;
  }
  var lines = {};
  // a leg runs up its middle, halfway between its outer and inner edges,
  // from the foot to the split
  [-1, 1].forEach(function (s) {
    lines[s < 0 ? "legL" : "legR"] = S.legPanels.map(function (y) {
      var f = (y - S.split) / (S.ground - S.split), inner = half(S.ground) * (1 - S.legFoot) * f;
      return P(s * (half(y) + inner) / 2, y, 0);
    });
  });
  // the spine runs up the tower's middle, from the split through the waist
  // to the shoulders, through every lower cross-arm on the way; the head
  // goes on up to the beam
  var ys = [S.split, S.waist].concat(S.extras.map(function (e) { return e.y; }).sort(function (a, b) { return b - a; }), [S.shoulder]);
  lines.spine = ys.map(function (y) { return P(0, y, 0); });
  lines.head = [P(0, S.shoulder, 0), P(0, S.beam, 0)];
  // each arm runs from the middle of its root on the body's side out to its tip
  [-1, 1].forEach(function (s) {
    var y = S.shoulder + S.depth / 2;
    lines[s < 0 ? "armL" : "armR"] = [P(s * half(y), y, 0), tip(1, s)];
  });
  lines.beam = [tip(2, -1), tip(2, 1)];
  return lines;
}
