// ---------- the steel gives way ----------
// (Ayush, 8 Dec: "would it help if the tower was redrawn every single time
// the pose changed from standing to a slump?" He chose B: only the steel
// near the body gives.)
//
// The tower used to stand rigid while the body slumped inside it, so they
// read as two things. Now the steel near the body moves with it. For every
// joint of the body we know how far it has moved from where it stands when
// Atlas is quiet (4 a.m.) to where it is now. Every point of the steel moves
// by the movement of the joints near it: fully right by the body, less and
// less further off. So the tower legs bend where the knees bend and the
// waist sinks with the hips.
//
// The cross-arms never bend (a lower one moves down with the body as one
// piece) and the peak never moves: above the shoulder cross-arm the steel
// stays put, and so do the feet on the ground. So it still reads as a
// tower, under strain.
//
// How far the steel gives is the media dial: calls and messages leave it
// standing; a day of streaming bends it (as the dial's own description says).
// No randomness.

import { bodyHalf } from "./tower.js";

var GIVE = {
  reach: 0.16,   // how far the pull of a joint reaches, as a share of the figure's height
  full: 1.0      // at media 100%, the steel by the body moves this much of the joint's movement
};
var JOINTS = ["pelvis", "chest", "neck", "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR", "shoulderL", "shoulderR", "elbowL", "elbowR"];

// tower: as built; rest, now: the skeleton standing and as it is now;
// media: the dial, 0 to 100. Returns a tower whose steel has moved.
export function giveWay(tower, rest, now, media) {
  var amount = GIVE.full * Math.max(0, Math.min(1, media / 100));
  if (amount <= 0) return tower;
  var S = tower.shape, top = S.ground - S.shoulder;          // the shoulder cross-arm's height above the ground
  var R = GIVE.reach * now.height;
  var moves = JOINTS.filter(function (j) { return rest.joints[j] && now.joints[j]; }).map(function (j) {
    var a = rest.joints[j], b = now.joints[j];
    return { at: a, by: [b[0] - a[0], b[1] - a[1], b[2] - a[2]] };
  });
  function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  function move(p) {
    var sum = 0, d = [0, 0, 0];
    moves.forEach(function (m) {
      var r = Math.hypot(p[0] - m.at[0], p[1] - m.at[1], p[2] - m.at[2]) / R, w = Math.exp(-r * r);
      sum += w; d[0] += m.by[0] * w; d[1] += m.by[1] * w; d[2] += m.by[2] * w;
    });
    if (sum < 1e-6) return p;
    // the joints' average movement, fading out where no joint is near
    var k = Math.min(1, sum) / sum;
    // nothing moves at the ground, or at the shoulder cross-arm and above
    k *= ease(p[1] / (0.1 * top)) * ease((top - p[1]) / (0.15 * top)) * amount;
    return [p[0] + d[0] * k, p[1] + d[1] * k, p[2] + d[2] * k];
  }
  // A cross-arm moves as one rigid piece, by how far its root on the body
  // moves, so it never bends: only the lower extra cross-arms ever move (the
  // shoulder and top ones are above the line), and they ride down with the
  // body instead of drooping.
  function rigid(m) {
    var y = m.level === 2 ? S.beam : m.level === 1 ? S.shoulder : S.extras[-m.level].y;
    var root = [m.side * bodyHalf(S, y), S.ground - y, 0], to = move(root);
    var d = [to[0] - root[0], to[1] - root[1], to[2] - root[2]];
    return function (p) { return [p[0] + d[0], p[1] + d[1], p[2] + d[2]]; };
  }
  var members = tower.members.map(function (m) {
    var c = Object.assign({}, m), f = m.level !== undefined && m.side ? rigid(m) : move;
    c.a = f(m.a); c.b = f(m.b);
    return c;
  });
  // the wires hang from the cross-arm tips, so the tips move with their arms
  var tips = tower.tips.map(function (q) { return Object.assign({}, q, { at: rigid(q)(q.at) }); });
  return Object.assign({}, tower, { members: members, tips: tips });
}
