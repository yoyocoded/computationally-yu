// ---------- the paths ----------
// The figure is made of the tower's own strands (as in the old build): some
// strands leave the steel, bend through the figure, and rejoin it. They
// leave along the tower's main lines of steel, its paths, found here.
//
// Each of the tower's four corners gives one path, from the ground up the
// leg and the body to the top cross-arm (the beam the figure's hands press
// on), then out along that cross-arm to its tip, on the corner's own side.
// The top of the tower gives four more, up from the beam to the peak, where
// the head will gather.
//
// The paths are in the tower's 3D space, so they go through the same camera
// as everything else. No randomness: they follow from the tower alone.

import { bodyHalf } from "./tower.js";

var STEP = 4;   // drawing units between the points of a path (about 40 cm)

export function buildPaths(tower) {
  var S = tower.shape, paths = [];
  function P(x, y, z) { return [x, S.ground - y, z]; }
  // a point on a corner line at height y (y down the page, as in tower.js)
  function corner(cx, cz, y) { var h = bodyHalf(S, y); return P(cx * h, y, cz * h); }

  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
    var cx = c[0], cz = c[1];
    // up the corner, from the ground to the beam
    var up = [], waist = 0;
    for (var y = S.ground; y > S.beam; y -= STEP) { if (y >= S.waist) waist = up.length; up.push(corner(cx, cz, y)); }
    var root = corner(cx, cz, S.beam);
    up.push(root);
    // then out along the top of the beam to its tip, on this corner's side
    var tip = P(cx * S.beamReach, S.beam + S.droop, 0), out = line(root, tip);
    var pts = up.concat(out.slice(1));
    // marks: where the path passes the ground, the waist, the beam and the tip
    // (they line up with the target's foot, hip, shoulder and hand)
    paths.push({ kind: "body", side: cx, front: cz > 0, pts: pts, marks: [0, waist, up.length - 1, pts.length - 1] });

    // and from the beam up to the top of the body, then the peak
    var top = [];
    for (var y2 = S.beam; y2 > S.top; y2 -= STEP) top.push(corner(cx, cz, y2));
    var head = corner(cx, cz, S.top);
    top.push(head);
    var hp = top.concat(line(P(cx * S.topHalf, S.top, cz * S.topHalf), P(0, S.peak, 0)).slice(1));
    // marks: the beam, the top of the body, the peak (shoulder, side of the head, crown)
    paths.push({ kind: "head", side: cx, front: cz > 0, pts: hp, marks: [0, top.length - 1, hp.length - 1] });
  });
  return paths;
}

// points along a straight line, about STEP apart
function line(a, b) {
  var d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(d / STEP)), pts = [];
  for (var i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n]);
  return pts;
}
