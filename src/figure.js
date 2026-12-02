// ---------- the figure: a skeleton ----------
// A plain stick skeleton, joints and bones only, standing inside the tower.
// It lives in the same 3D space as the steel ([across, height, depth], 10
// units ≈ 1 m, depth towards the camera) and is drawn through the same
// camera, so its perspective always matches the tower's. No randomness.
//
// Whatever the pose, both hands stay pressed up under the top cross-arm
// (the beam): the beam never moves, so the body has to reach it. The
// figure's size is worked out so that it does.
//
// Two sets of numbers shape it, and every one is for Ayush to change:
//   BODY  the body's proportions, as shares of the figure's height
//   POSE  how it stands: knees, crouch, weight, spine, head, arms
// SHAPES and POSES (at the bottom) are named examples to try.

import { bodyHalf } from "./tower.js";

var BODY = {
  ankle: 0.04, knee: 0.28, hip: 0.52,      // heights of the joints, standing straight
  chest: 0.70, neck: 0.84, shoulder: 0.82, head: 0.93, headRadius: 0.065,
  hipHalf: 0.09,          // half the width between the hips
  shoulderHalf: 0.13,     // half the width between the shoulders
  feetHalf: 0.16,         // half the distance between the feet
  upperArm: 0.19, forearm: 0.16, hand: 0.05,
  handsHalf: 0.24         // half the distance between the hands on the beam
};

// the upright pose: every one of these at 0 (or 1 for the multipliers)
var UPRIGHT = {
  crouch: 0,      // 0 standing tall … 1 sunk as low as the knees allow
  kneesIn: 0,     // 0 knees over the feet … 1 knees buckled inwards (below 0: bowed outwards)
  weight: 0,      // -1 all on the left foot … 0 even … 1 all on the right foot
  stance: 1,      // how far apart the feet are (1 = normal)
  stride: 0,      // one foot ahead of the other, as a share of height (+ = left foot nearer us)
  kneel: null,    // "L" or "R": that knee down on the ground
  lean: 0,        // the whole spine leaning sideways, degrees (+ = towards R)
  bend: 0,        // bending forward at the hips, towards us, degrees
  slump: 0,       // the upper back curling further forward, degrees
  headBow: 0,     // the head dropping forward, degrees
  headTilt: 0,    // the head tipping sideways, degrees (+ = towards R)
  armBend: 0.85,  // how straight the arms are on the beam (1 = hanging straight from it)
  handsSpread: 1, // how far out along the beam the hands grip (1 = most of the way to the tips)
  handsShift: 0   // both hands slid sideways along the beam, as a share of its reach (+ = towards R)
};

// body shape: multipliers on BODY (1 = the standard proportions)
var STANDARD = { shoulders: 1, hips: 1, legs: 1, torso: 1, arms: 1, head: 1 };

// the skeleton for a built tower, in a given pose and body shape
// returns { joints: { name: [x, h, z] }, bones: [[name, name], ...], head: { at, r }, height }
export function buildSkeleton(tower, pose, shape) {
  var P = Object.assign({}, UPRIGHT, pose || {}), K = Object.assign({}, STANDARD, shape || {});
  var S = tower.shape;
  // The beam's underside slopes from where it leaves the body out to the tip,
  // so how high the hands are depends on how far out they are.
  var wl = bodyHalf(S, S.beam + S.depth);
  function underside(x) {
    var f = Math.max(0, Math.min(1, (Math.abs(x) - wl) / (S.beamReach - wl)));
    return S.ground - ((S.beam + S.depth) + (S.droop - S.depth) * f);
  }
  // Find the figure's height: the size at which its arms reach the beam with
  // the chosen bend. Too small and the hands can't reach; too big and the
  // arms fold up (or the shoulders rise past the hands). Halve the gap until it fits.
  var lo = 40, hi = 1500, body;
  for (var i = 0; i < 40; i++) {
    var H = (lo + hi) / 2;
    body = pose3D(H, P, K, underside, S);
    if (body.stretch > P.armBend && !body.overhead) lo = H; else hi = H;
  }
  return body;
}

// the whole body at a given height H
function pose3D(H, P, K, underside, S) {
  var B = BODY, J = {}, deg = Math.PI / 180;
  var thigh = (B.hip - B.knee) * H * K.legs, shin = (B.knee - B.ankle) * H * K.legs;
  var ankleH = B.ankle * H * K.legs;
  var feet = Math.min(B.feetHalf * H * P.stance, S.baseHalf * 0.85);   // the feet stay inside the tower's legs

  // the feet
  [-1, 1].forEach(function (s) {
    var n = s < 0 ? "L" : "R";
    J["ankle" + n] = [s * feet, ankleH, -s * P.stride * H / 2];
  });

  // the pelvis: over the weighted foot, sunk by the crouch, sitting back a little as it sinks
  var px = P.weight * feet * 0.8 * (1 - 0.5 * P.crouch), pz = (J.ankleL[2] + J.ankleR[2]) / 2 - P.crouch * 0.12 * H;
  var ph = ankleH + (thigh + shin) * 0.99 * (1 - 0.6 * P.crouch);
  var tilt = -P.weight * 6 * deg;                     // the hip over the weighted leg rides higher

  if (P.kneel) {
    // one knee down: that knee rests on the ground, its foot behind it,
    // and the pelvis sits a thigh's length above the knee
    var ks = P.kneel === "L" ? -1 : 1, kn = P.kneel;
    var knee = [ks * feet * 0.8, 0.02 * H, J["ankle" + kn][2] + 0.04 * H];
    var back = Math.sqrt(Math.max(0, shin * shin - Math.pow(ankleH - knee[1], 2)));
    J["knee" + kn] = knee;
    J["ankle" + kn] = [knee[0], ankleH, knee[2] - back];
    var hipX = px + ks * B.hipHalf * H * K.hips;
    ph = knee[1] + Math.sqrt(Math.max(0, thigh * thigh * 0.98 - Math.pow(hipX - knee[0], 2) - Math.pow(pz - knee[2], 2)));
    // the other foot steps forward, flat on the ground, about a thigh ahead
    // of the hips, so its shin stands upright and its knee points ahead
    var up = J["ankle" + (kn === "L" ? "R" : "L")];
    up[0] = -ks * feet * 0.8;
    up[2] = pz + thigh * 0.9;
  }
  J.pelvis = [px, ph, pz];
  [-1, 1].forEach(function (s) {
    var n = s < 0 ? "L" : "R", w = B.hipHalf * H * K.hips;
    J["hip" + n] = [px + s * w * Math.cos(tilt), ph + s * w * Math.sin(tilt), pz];
  });
  // if a leg can't reach its foot from there, the pelvis comes down until it can
  for (var t = 0; t < 30; t++) {
    var far = Math.max(dist(J.hipL, J.ankleL) / (thigh + shin), dist(J.hipR, J.ankleR) / (thigh + shin));
    if (far <= 0.995 || P.kneel) break;
    J.pelvis[1] -= 0.01 * H; J.hipL[1] -= 0.01 * H; J.hipR[1] -= 0.01 * H;
  }

  // the legs: knees bend forward, towards us, and buckle inwards as kneesIn grows
  [-1, 1].forEach(function (s) {
    var n = s < 0 ? "L" : "R";
    if (P.kneel && n === P.kneel) return;
    // (the forward knee of a kneeling figure points up, over its foot)
    var pole = P.kneel ? [s * 0.15, 1, 0.3] : [-s * P.kneesIn + s * 0.15, 0.3, 1];
    J["knee" + n] = bend(J["hip" + n], J["ankle" + n], thigh, shin, pole);
  });
  // the toes point forward, towards us
  [-1, 1].forEach(function (s) {
    var n = s < 0 ? "L" : "R", a = J["ankle" + n];
    J["toe" + n] = P.kneel === n ? [a[0], 0, a[2] - 0.05 * H] : [a[0] + s * 0.02 * H, 0, a[2] + 0.06 * H];
  });

  // the spine: up from the pelvis, leaning sideways and bending forward;
  // the upper back curls further forward by the slump
  function frame(v, fwd, side) { return rotX(rotZ(v, side * deg), fwd * deg); }
  var low = frame([0, 1, 0], P.bend, P.lean), up = frame([0, 1, 0], P.bend + P.slump, P.lean);
  J.chest = add(J.pelvis, mul(low, (B.chest - B.hip) * H * K.torso));
  J.neck = add(J.chest, mul(up, (B.neck - B.chest) * H * K.torso));
  [-1, 1].forEach(function (s) {
    var n = s < 0 ? "L" : "R";
    J["shoulder" + n] = add(J.neck, frame([s * B.shoulderHalf * H * K.shoulders, (B.shoulder - B.neck) * H * K.torso, 0], P.bend + P.slump, P.lean));
  });
  var headDir = frame([0, 1, 0], P.bend + P.slump + P.headBow, P.lean + P.headTilt);
  var head = add(J.neck, mul(headDir, (B.head - B.neck) * H * K.head));

  // the hands on the beam, and the arms bending to reach them, elbows out
  var arm = (B.upperArm + B.forearm) * H * K.arms, stretch = 0, overhead = false;
  [-1, 1].forEach(function (s) {
    // the grip is measured along the beam itself, so the hands stay on the steel however big the figure is
    var n = s < 0 ? "L" : "R", x = (s * 0.8 * P.handsSpread + P.handsShift) * S.beamReach;
    x = Math.max(-0.97 * S.beamReach, Math.min(0.97 * S.beamReach, x));
    J["hand" + n] = [x, underside(x), 0];
    J["wrist" + n] = [x, underside(x) - B.hand * H, 0];
    stretch = Math.max(stretch, dist(J["shoulder" + n], J["wrist" + n]) / arm);
    if (J["shoulder" + n][1] > J["wrist" + n][1]) overhead = true;     // shoulders above the hands: far too big
    J["elbow" + n] = bend(J["shoulder" + n], J["wrist" + n], B.upperArm * H * K.arms, B.forearm * H * K.arms, [s, -0.4, -0.3]);
  });

  var bones = [
    ["pelvis", "chest"], ["chest", "neck"],
    ["pelvis", "hipL"], ["pelvis", "hipR"],
    ["hipL", "kneeL"], ["kneeL", "ankleL"], ["ankleL", "toeL"],
    ["hipR", "kneeR"], ["kneeR", "ankleR"], ["ankleR", "toeR"],
    ["neck", "shoulderL"], ["neck", "shoulderR"],
    ["shoulderL", "elbowL"], ["elbowL", "wristL"], ["wristL", "handL"],
    ["shoulderR", "elbowR"], ["elbowR", "wristR"], ["wristR", "handR"]
  ];
  return { joints: J, bones: bones, head: { at: head, r: B.headRadius * H * K.head }, height: H, shape: K, stretch: stretch, overhead: overhead };
}

// ---------- the flesh ----------
// The body around the skeleton, as rounded pieces: each one is a tube from
// one joint to another, round at both ends, thicker at one end than the
// other (a thigh is thick at the hip and narrow at the knee). Where pieces
// overlap they merge into one body. It is never drawn in the work itself:
// later, the steel inside it gets heavier and the stray strands bend towards it.
//
// Each line: from joint, to joint, thickness at each end (as shares of the
// figure's height, like BODY), and which body-shape multiplier widens it.
var FLESH = [
  ["hipL", "kneeL", 0.060, 0.038, "hips"], ["hipR", "kneeR", 0.060, 0.038, "hips"],   // thighs
  ["kneeL", "ankleL", 0.036, 0.022], ["kneeR", "ankleR", 0.036, 0.022],             // shins
  ["ankleL", "toeL", 0.022, 0.016], ["ankleR", "toeR", 0.022, 0.016],               // feet
  ["hipL", "hipR", 0.055, 0.055, "hips"],                                            // pelvis
  ["pelvis", "chest", 0.075, 0.085],                                                 // belly
  ["chest", "neck", 0.085, 0.050],                                                   // ribs
  ["chest", "shoulderL", 0.075, 0.040, "shoulders"], ["chest", "shoulderR", 0.075, 0.040, "shoulders"],  // the width of the chest
  ["shoulderL", "shoulderR", 0.040, 0.040, "shoulders"],                             // across the shoulders
  ["neck", "head", 0.035, 0.035],                                                    // neck
  ["shoulderL", "elbowL", 0.040, 0.030], ["shoulderR", "elbowR", 0.040, 0.030],     // upper arms
  ["elbowL", "wristL", 0.030, 0.020], ["elbowR", "wristR", 0.030, 0.020],           // forearms
  ["wristL", "handL", 0.022, 0.018], ["wristR", "handR", 0.022, 0.018]              // hands
];

// the body for a skeleton: a list of pieces { a, b, ra, rb } in the tower's
// 3D space, plus the head as a ball { at, r }
export function buildBody(sk) {
  var H = sk.height, K = sk.shape, build = K.build || 1;
  var J = Object.assign({ head: sk.head.at }, sk.joints);
  var pieces = FLESH.map(function (f) {
    var widen = (f[4] ? K[f[4]] : 1) * build;
    return { a: J[f[0]], b: J[f[1]], ra: f[2] * H * widen, rb: f[3] * H * widen };
  });
  return { pieces: pieces, head: sk.head };
}

// A two-bone limb (thigh and shin, or upper arm and forearm): the middle
// joint is the one point a bones from the root and b bones from the end,
// bent towards the "towards" direction. If the end is out of reach, the
// limb is simply straight, pointing at it.
function bend(root, end, a, b, towards) {
  var d = dist(root, end), u = mul(sub(end, root), 1 / (d || 1));
  if (d >= a + b) return add(root, mul(u, a));
  var along = (a * a - b * b + d * d) / (2 * d), out = Math.sqrt(Math.max(0, a * a - along * along));
  var p = sub(towards, mul(u, dot(towards, u)));       // the bend direction, square to the limb
  var pl = Math.hypot(p[0], p[1], p[2]) || 1;
  return add(add(root, mul(u, along)), mul(p, out / pl));
}

// small 3D helpers
function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
function mul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
function rotX(v, a) { return [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)]; }  // tip forward, towards us
function rotZ(v, a) { return [v[0] * Math.cos(a) + v[1] * Math.sin(a), -v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]]; }  // tip sideways, towards R

// ---------- each ward's figure, and how the hour slumps it ----------
// The ward chooses the figure: its body shape and the way it stands (which
// leg takes the weight, which way it leans, how its knees go, where its
// hands grip). Each ward draws these from its own random stream, across
// wide ranges, so no two wards stand alike.
//
// The hour chooses how far it slumps. The load (0 at 4 a.m., 1 at 10 p.m.)
// moves every part of the body at once: the knees bend and give, the hips
// sink, the back bends and curls, the head drops, the lean and the weight
// shift both grow, the feet spread, and the arms straighten until it hangs
// from the beam. Each ward gives way by its own amount. At the busiest hour
// the figure is unmistakably low: folded under the beam, head down between
// its arms, legs deeply bent or a knee on the ground.

// how far each part goes at the busiest hour, for a ward that gives an average amount
var SLUMP = {
  crouch: 0.85,     // added to the crouch
  weight: 0.6,      // how far the weight moves over onto its leg
  stance: 0.3,      // the feet spread this much wider
  stride: 0.5,      // the stride grows this much
  kneelAfter: 0.8,  // a kneeling ward goes down on its knee once it is this far slumped
  lean: 0.5,        // the lean grows this much
  bend: 14,         // degrees added to the forward bend
  slump: 20,        // degrees added to the curl of the upper back
  headBow: 70,      // degrees added to the head's drop
  headTilt: 1.0     // the head's tilt grows this much
};

export function figureFor(chance, load) {
  function R(a, b) { return chance.range(a, b); }
  function side() { return chance.random() < 0.5 ? -1 : 1; }
  // the body
  var shape = { shoulders: R(0.8, 1.35), hips: R(0.8, 1.3), legs: R(0.78, 1.15),
                torso: R(0.88, 1.18), arms: R(0.88, 1.14), head: R(0.82, 1.18) };
  // how it stands when Atlas is quiet
  var fresh = {
    weight: R(-0.9, 0.9), stance: R(0.6, 1.6), stride: R(-0.3, 0.3),
    kneesIn: R(-0.15, 0.5), crouch: R(0, 0.2),
    lean: R(-12, 12), bend: R(0, 10), slump: R(0, 8),
    headBow: R(-5, 15), headTilt: R(-18, 18),
    armBend: R(0.68, 0.9), handsSpread: R(0.45, 1.2), handsShift: R(-0.15, 0.15)
  };
  // how it gives way under load
  var give = R(0.95, 1.3);                     // how much this ward's figure gives in all
  var kneels = chance.random() < 0.3 ? (side() < 0 ? "L" : "R") : null;   // some go down on a knee
  var buckle = side() * R(0.3, 0.8);           // knees buckle in, or (sometimes) bow out
  if (buckle < 0) buckle *= 0.3;                 // bowing out stays slight

  var s = Math.min(1, load * give), e = s * s * (3 - 2 * s);   // eased, so the sinking gathers pace
  var M = SLUMP;
  var pose = {
    crouch: Math.min(0.97, fresh.crouch + M.crouch * e),
    kneesIn: fresh.kneesIn + buckle * e,
    weight: fresh.weight + (Math.sign(fresh.weight || 1) - fresh.weight) * M.weight * e,
    stance: fresh.stance * (1 + M.stance * e),
    stride: fresh.stride * (1 + M.stride * e),
    kneel: kneels && e > M.kneelAfter ? kneels : null,
    lean: fresh.lean * (1 + M.lean * e),
    bend: fresh.bend + M.bend * e,
    slump: fresh.slump + M.slump * e,
    headBow: fresh.headBow + M.headBow * e,
    headTilt: fresh.headTilt * (1 + M.headTilt * e),
    armBend: fresh.armBend + (1 - fresh.armBend) * e,
    handsSpread: fresh.handsSpread,
    handsShift: fresh.handsShift
  };
  // down on one knee, the body sits upright over it: most of the sideways lean goes
  if (pose.kneel) pose.lean *= 0.3;
  // how heavily built the body is, from slight to heavy (drawn last, so that
  // adding it changed nothing about how any ward already stands)
  shape.build = R(0.85, 1.2);
  return { pose: pose, shape: shape, give: give };
}

// ---------- named examples, to try and to change ----------
export var SHAPES = {
  standard: {},
  broad:    { shoulders: 1.3, hips: 1.2, legs: 0.92, torso: 1.05, arms: 1.0, head: 0.92 },
  slender:  { shoulders: 0.85, hips: 0.85, legs: 1.1, torso: 0.97, arms: 1.08, head: 1.0 },
  shortLegged: { shoulders: 1.05, hips: 1.1, legs: 0.82, torso: 1.15, arms: 0.95, head: 1.12 }
};

export var POSES = {
  upright:        {},
  kneesBuckling:  { crouch: 0.25, kneesIn: 0.8 },
  slumpedLow:     { crouch: 0.6, bend: 20, slump: 25, headBow: 35, armBend: 1.0 },
  weightRight:    { weight: 0.8, lean: -6, headTilt: 10 },
  weightLeftBuckling: { weight: -0.8, kneesIn: 0.5, crouch: 0.2, headTilt: -12 },
  deepSquat:      { crouch: 0.85, stance: 1.4, bend: 15, armBend: 1.0 },
  kneelingRight:  { kneel: "R", bend: 10, slump: 10, headBow: 20, armBend: 1.0 },
  leaningAside:   { lean: 14, weight: -0.5, headTilt: -15, crouch: 0.2 },
  headDown:       { crouch: 0.35, bend: 25, slump: 30, headBow: 50, armBend: 0.97 },
  bracedStride:   { stride: 0.25, crouch: 0.3, bend: 12 },
  armsLocked:     { armBend: 1.0, crouch: 0.1 },
  elbowsWide:     { armBend: 0.7 },
  handsWide:      { handsSpread: 1.2, crouch: 0.3, kneesIn: 0.3 }
};
