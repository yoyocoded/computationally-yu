// ---------- each ward's figure: the choices only ----------
// The rebuild, step 1 (8 Dec): the skeleton that used to live here is gone.
// The figure is now the tower's own steel (step 2 names its lines as legs,
// spine and arms). What stays is each ward's way of standing and how the
// hour slumps it; step 3 turns these numbers into bends in the steel.
// Nothing draws from this file yet.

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
  kneelAfter: 0.95, // a kneeling ward goes down on its knee only at the peak, once the load is above this (9 and 10 p.m.)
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

  // How far it has slumped follows the hour's load directly (Ayush, 8 Dec:
  // "there are peak hours"), so the busier the hour, the lower it is, and
  // the busiest hour (10 p.m.) is the lowest of all. The ward's "give"
  // makes every movement bigger or smaller, but never stops it at a limit.
  // (It used to be capped: load × give stopped at 1, so most wards were
  // fully slumped from late morning, and 2 p.m. looked like 10 p.m.)
  var e = load * give;
  var M = SLUMP;
  var pose = {
    crouch: Math.min(0.97, fresh.crouch + M.crouch * e),
    kneesIn: fresh.kneesIn + buckle * e,
    weight: fresh.weight + (Math.sign(fresh.weight || 1) - fresh.weight) * M.weight * e,
    stance: fresh.stance * (1 + M.stance * e),
    stride: fresh.stride * (1 + M.stride * e),
    kneel: kneels && load > M.kneelAfter ? kneels : null,
    lean: fresh.lean * (1 + M.lean * e),
    bend: fresh.bend + M.bend * e,
    slump: fresh.slump + M.slump * e,
    headBow: fresh.headBow + M.headBow * e,
    headTilt: fresh.headTilt * (1 + M.headTilt * e),
    armBend: fresh.armBend + (1 - fresh.armBend) * Math.min(1, e),
    handsSpread: fresh.handsSpread,
    handsShift: fresh.handsShift
  };
  // down on one knee, the body sits upright over it: most of the sideways lean goes
  if (pose.kneel) pose.lean *= 0.3;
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
