// ---------- the bends: the tower takes the figure's pose ----------
// Each ward's skeleton (figure.js) stands its own way and slumps by the hour:
// it crouches, leans, buckles, kneels, drops its head between its arms. It
// is not drawn. Instead the tower's own lines of steel follow its joints
// (Ayush, 8 Dec: "the poses from before were much more dynamic"):
//
//   the legs       follow the skeleton's knee and hip on their side (the feet stay put)
//   the body       follows its hips, chest and shoulders
//   the head       follows its head, and the peak goes with it
//   the cross-arms move with the shoulders and droop under the wires, which
//                  are the load Atlas carries ("the wires could turn into the
//                  load it's carrying"): the tips only ever move straight down
//
// How it works: the skeleton is built twice, standing at 4 a.m. and posed at
// this hour, and each joint's move from one to the other is handed to the
// steel near it. Between joints the move blends smoothly, and every point
// of the steel is moved by the same rule, so two pieces of steel that meet
// at a joint always move together: the tower bends, but it never tears
// ("the tower never breaks"). The feet never leave the ground.
//
// The media dial sets how deep it goes (Ayush, 8 Dec: "media driving how
// deep the bends go"): at 60% the steel takes the figure's pose in full;
// at 0% it stays straight; above 60% it goes further than the figure, so at
// the dial's default (75%) the pose is exaggerated by a quarter (Ayush, 8 Dec:
// "we need to exaggerate it more").
//
// Heights here are above the ground; x is across (minus is left), z is
// towards the camera.

import { bodyHalf } from "./tower.js";

export var BEND = {
  full: 60,        // the media share (%) at which the steel takes the pose in full (above it, further)
  pose: 1.25,      // how far the steel takes the pose, now the same for every media share
                   // (Ayush, 8 Dec: media no longer bends Atlas; 1.25 is how far it went at 75%)
  droop: 0.5       // each cross-arm droops under its wire, the tip lower by this
                   // share of the arm's length, at the heaviest
};

export function bendTower(tower, rest, posed, load, media) {
  var S = tower.shape;
  var depth = BEND.pose, heavy = load * media / 100;   // media still weighs on the wires (heavy)
  if (depth <= 0 || load <= 0) return Object.assign({}, tower, { move: function (q) { return q; } });
  var hs = S.ground - S.split, hsh = S.ground - S.shoulder, htop = S.ground - S.top;
  var body = hsh - hs, neck = htop - hsh;

  // how far each joint has moved since 4 a.m., scaled by the media dial
  function moveOf(a, b) { return [(b[0] - a[0]) * depth, (b[1] - a[1]) * depth, (b[2] - a[2]) * depth]; }
  var J = {};
  Object.keys(rest.joints).forEach(function (k) { J[k] = moveOf(rest.joints[k], posed.joints[k]); });
  J.head = moveOf(rest.head.at, posed.head.at);
  // where the knee is along each leg, and the chest along the body, on the standing skeleton
  function share(a, b, c) { return Math.max(0.25, Math.min(0.75, (rest.joints[b][1] - rest.joints[a][1]) / ((rest.joints[c][1] - rest.joints[a][1]) || 1))); }
  var kneeAt = { L: (S.ground - S.knee) / hs, R: (S.ground - S.knee) / hs };   // the tower's own knee joint (tower.js)
  var chestAt = share("pelvis", "chest", "neck");

  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // across the body, from the left joint to the right one
  function across(x, h, left, right) {
    var half = bodyHalf(S, S.ground - h) || 1;
    return mix(J[left], J[right], Math.max(0, Math.min(1, (x / half + 1) / 2)));
  }

  // how far any point of the body moves
  function inBody(x, h, z) {
    if (h <= 0.001) return [0, 0, 0];                                   // the feet stay on the ground
    var hips = across(x, hs, "hipL", "hipR");
    if (h <= hs) {                                                      // a leg: foot (which stays put), knee, hip
      var n = x < 0 ? "L" : "R", u = h / hs, k = kneeAt[n];
      return u <= k ? mix([0, 0, 0], J["knee" + n], u / k) : mix(J["knee" + n], hips, (u - k) / (1 - k));
    }
    var shoulders = across(x, hsh, "shoulderL", "shoulderR");
    if (h <= hsh) {                                                     // the body: hips, chest, shoulders
      var t = (h - hs) / body;
      return t <= chestAt ? mix(hips, J.chest, t / chestAt) : mix(J.chest, shoulders, (t - chestAt) / (1 - chestAt));
    }
    if (h >= htop) return J.head;                                       // the peak goes with the head
    return mix(shoulders, J.head, (h - hsh) / neck);                    // the neck and head
  }

  // the cross-arms, each with the height it sits at and how far it reaches
  var arms = [{ h: S.ground - S.beam, reach: S.beamReach, level: 2 }, { h: hsh, reach: S.shoulderReach, level: 1 }]
    .concat(S.extras.map(function (x, n) { return { h: S.ground - x.y, reach: x.reach, level: -n }; }));
  // how far a point moves. Out on a cross-arm (level: which one, from the
  // steel it belongs to) it goes down with the body where the arm leaves it,
  // droops further the further out it is, and moves less sideways: the tip
  // goes straight down.
  function moved(q, level) {
    var x = q[0], h = q[1], z = q[2], edge = bodyHalf(S, S.ground - h), d;
    if (Math.abs(x) > edge + 0.01 && h > 0) {
      var arm = arms.filter(function (a) { return a.level === level; })[0] ||
                arms.reduce(function (a, b) { return Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a; });
      var f = Math.min(1, (Math.abs(x) - edge) / Math.max(1, arm.reach - edge));
      var root = inBody(Math.sign(x) * edge, h, z);
      d = [root[0] * (1 - f), root[1] - BEND.droop * (arm.reach - edge) * heavy * f, root[2] * (1 - f)];
    } else d = inBody(x, h, z);
    return [x + d[0], Math.max(0, h + d[1]), z + d[2]];   // nothing goes below the ground
  }

  var members = tower.members.map(function (m) {
    return Object.assign({}, m, { a: moved(m.a, m.level), b: moved(m.b, m.level) });
  });
  var tips = tower.tips.map(function (t) { return Object.assign({}, t, { at: moved(t.at, t.level) }); });
  return Object.assign({}, tower, { members: members, tips: tips, move: moved });   // move: for the guide
}
