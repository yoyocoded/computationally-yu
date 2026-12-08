// ---------- each ward's way of giving under the weight ----------
// The ward chooses how its tower gives way, from its own random stream, so
// no two wards slump alike. These are only choices; bends.js turns them
// into bends in the steel, as far as the hour and the media dial say.
// (The skeleton that used to live here went in the rebuild: commit 261a8c3.)

export function figureFor(chance) {
  function R(a, b) { return chance.range(a, b); }
  function side() { return chance.random() < 0.5 ? -1 : 1; }
  return {
    weight: side() * R(0.4, 1),      // which leg takes the weight (-1 left … 1 right), and how much
    lean: side() * R(0.5, 1),        // which way, and how far, the body leans over (-1 left … 1 right)
    twist: R(-1, 1),                 // the body turning on its hips (-1 … 1)
    bow: R(0.6, 1.2),                // how far the back curls forward, towards us
    head: R(0.6, 1.3),               // how far the head drops
    headTilt: side() * R(0.5, 1),    // the head falling to one side
    buckle: side() < 0 ? R(-0.3, 0) : R(0.2, 1),   // knees buckling inwards (or, less often, bowing out)
    give: R(0.85, 1.15),             // how much this ward gives in all
    kneels: chance.random() < 0.3 ? (side() < 0 ? "L" : "R") : null   // some go down on a knee (step 4)
  };
}
