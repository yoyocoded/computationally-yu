// ---------- the bends: the tower gives way as a body ----------
// The rebuild, step 3 (8 Dec). Under the hour's weight the tower's own
// lines bend like a body bearing a load: the wires it carries grow heavy
// and drag its arms down (Ayush, 8 Dec: "the wires could turn into the load
// it's carrying"), the hips sink and shift over the leg taking the weight,
// the knees buckle, the shoulders hunch and the head drops.
//
// Every point of the steel is moved by one smooth rule, so two pieces of
// steel that meet at a joint always move together there: the tower bends,
// but it can never tear ("the tower never breaks", Ayush, 8 Dec). The feet
// never leave the ground. Each cross-arm moves with the shoulders it leaves
// from and droops towards its tip under the wire's weight; the tips only
// ever move straight down. The peak bows with the head.
//
// How far it goes: the ward's own choices (figure.js) × the hour's load ×
// the media dial (Ayush, 8 Dec: "media driving how deep the bends go"). At
// 4 a.m., or with no media, every line is straight steel.
//
// Heights here are above the ground; x is across (minus is left), z is
// towards the camera.

import { bodyHalf } from "./tower.js";

// how far each part moves at the busiest hour with the media dial at 100%,
// as a share of that part's own length ("somewhere in between", Ayush, 8 Dec).
// Most of it is sideways and up and down, which the camera sees; a curl
// towards us mostly disappears from this low viewpoint ("i want it to read
// more", Ayush, 8 Dec)
export var BEND = {
  sink: 0.3,       // the hips sink, a share of the legs' height
  shift: 0.35,     // the hips shift over the weighted leg, a share of the hips' half-width
  tilt: 0.3,       // the hip over the weighted leg rides higher
  knee: 0.2,       // the knees come forward, a share of the legs' height
  buckle: 0.2,     // and buckle inwards
  lean: 0.15,      // the shoulders lean over, a share of the body's length (split to shoulders)
  bow: 0.2,        // the back curls forward, towards us
  drop: 0.25,      // and the shoulders drop as it curls
  twist: 12,       // degrees the shoulders turn on the hips
  head: 0.3,       // the head comes forward, a share of the neck's length (shoulders to the top)
  headDrop: 0.9,   // and down
  headTilt: 0.4,   // and falls to one side
  shrug: 0.15,     // the shoulder on the side it leans to drops, the other rises
  droop: 0.5       // each cross-arm droops under its wire, the tip lower by this share of the arm's length
};

// The kneel (step 4): about a third of the wards (figure.js) go down on one
// knee at the busiest hours. The kneeling leg folds at the knee: its shin
// runs back along the ground, away from us, so the knee rests just above the
// ground under the body, and the hips drop and tip towards it. Its foot
// never moves. (With the shin coming towards us instead, it read as a leg
// kicked out sideways.)
export var KNEEL = {
  from: 0.8,       // the load it starts going down at (1 is the busiest hour)
  media: 60,       // the media share (%) at which it goes all the way down
  knee: 0.5,       // where the knee is, as a share of the leg's height
  rest: 0.07,      // how high the knee rests above the ground, a share of the leg's height
  out: -0.05,      // how far the knee turns outwards (minus: inwards), a share of the leg's height
  back: -0.95,     // the shin's length along the ground, as a share of the lower leg (minus: away from us)
  drop: 0.45,      // how much further the hips drop, a share of the leg's height
  tip: 0.15        // how far the hips tip down towards the kneeling side
};

function smooth(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

export function bendTower(tower, choice, load, media) {
  var S = tower.shape, B = BEND;
  var e = load * choice.give * media / 100;           // how far, from 0 (straight) up
  if (e <= 0) return Object.assign({}, tower, { move: function (q) { return q; } });
  var hs = S.ground - S.split, hsh = S.ground - S.shoulder, htop = S.ground - S.top;
  var body = hsh - hs, neck = htop - hsh, hips = bodyHalf(S, S.split);
  var w = choice.weight;
  var turn = choice.twist * B.twist * e * Math.PI / 180;
  // the cross-arms, each with the height it sits at and how far it reaches
  var arms = [{ h: S.ground - S.beam, reach: S.beamReach, level: 2 }, { h: hsh, reach: S.shoulderReach, level: 1 }]
    .concat(S.extras.map(function (x, n) { return { h: S.ground - x.y, reach: x.reach, level: -n }; }));

  // how far down on one knee, 0 (standing) to 1 (knee on the ground), and which knee
  var ks = choice.kneels === "L" ? -1 : choice.kneels === "R" ? 1 : 0;
  var kneel = ks ? smooth((load - KNEEL.from) / (1 - KNEEL.from)) * Math.min(1, media / KNEEL.media) : 0;

  // the hips: sunk, shifted over the weighted leg, tipped (and lower still, tipped
  // towards the kneeling side, for a ward going down on one knee)
  function pelvis(x, z) {
    return [w * B.shift * hips * e,
            -B.sink * hs * e + x * w * B.tilt * e - kneel * (KNEEL.drop * hs + ks * x * KNEEL.tip),
            0];
  }
  // where the middle of a leg is across, at a height, as body.js has it
  function legMiddle(s, h) {
    var y = S.ground - h, f = (y - S.split) / (S.ground - S.split);
    return s * (bodyHalf(S, y) + bodyHalf(S, S.ground) * (1 - S.legFoot) * f) / 2;
  }
  // a point of the kneeling leg: the leg's middle line folds at the knee
  // (foot, knee resting on the ground, hip) and every cross-section of the
  // leg moves with it, kept level, so nothing goes below the ground and the
  // leg's steel stays joined all along it
  function kneeling(x, h, z, s) {
    var K = KNEEL, u = h / hs, uk = K.knee;
    var foot = [legMiddle(s, 0), 0, 0];
    var knee = [foot[0] + s * K.out * hs, K.rest * hs, uk * hs * K.back];
    var top = legMiddle(s, hs), pt = pelvis(top, 0);
    var hip = [top + pt[0], hs + pt[1], pt[2]];
    var at = u <= uk ? mix(foot, knee, u / uk) : mix(knee, hip, (u - uk) / (1 - uk));
    var c = legMiddle(s, h), ox = x - c;
    var px = pelvis(c + ox, 0), pc = pelvis(c, 0);     // the hips' tip, across the leg's width
    return [at[0] + ox + (px[0] - pc[0]) * u - x,
            at[1] + (px[1] - pc[1]) * u - h,
            at[2] + (px[2] - pc[2]) * u];
  }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  // the body between the split and the shoulders, t from 0 (split) to 1 (shoulders)
  function trunk(x, z, t) {
    var p = pelvis(x, z), t2 = t * t, a = turn * t;
    return [p[0] + choice.lean * B.lean * body * e * Math.pow(t, 1.5) + (x * Math.cos(a) - z * Math.sin(a) - x),
            p[1] - choice.bow * B.drop * body * e * t2 - x * choice.lean * B.shrug * e * t2,
            p[2] + choice.bow * B.bow * body * e * t2 + (x * Math.sin(a) + z * Math.cos(a) - z)];
  }
  // how far any point of the body moves
  function inBody(x, h, z) {
    if (h <= 0.001) return [0, 0, 0];                                 // the feet stay on the ground
    if (h <= hs) {                                                    // a leg
      var u = h / hs, s = x < 0 ? -1 : 1, p = pelvis(x, z), k = Math.sin(Math.PI * u);
      var stand = [p[0] * u - s * choice.buckle * B.buckle * hs * e * k,
                   p[1] * u,
                   p[2] * u + B.knee * hs * e * (1 - 0.4 * w * s) * k + (s !== ks ? kneel * 0.1 * hs * k : 0)];
      if (s !== ks || !kneel) return stand;            // (the other knee comes up, forward)
      var down = kneeling(x, h, z, s);
      return [stand[0] + (down[0] - stand[0]) * kneel, stand[1] + (down[1] - stand[1]) * kneel, stand[2] + (down[2] - stand[2]) * kneel];
    }
    if (h <= hsh) return trunk(x, z, (h - hs) / body);                // the body
    // the neck and head, from the shoulders up, the peak with it: it carries
    // on from the shoulders and bows further forward and down the higher it is
    var v = Math.min(1, (h - hsh) / neck), lift = v * v;
    var d = trunk(x, z, 1);
    return [d[0] + choice.headTilt * B.headTilt * neck * e * lift,
            d[1] - choice.head * B.headDrop * neck * e * lift,
            d[2] + choice.head * B.head * neck * e * lift];
  }
  // how far a point moves. Out on a cross-arm (level: which one, from the
  // steel it belongs to) it goes down with the shoulders, droops further the
  // further out it is, and moves less sideways: the tip goes straight down.
  function moved(q, level) {
    var x = q[0], h = q[1], z = q[2], edge = bodyHalf(S, S.ground - h), d;
    if (Math.abs(x) > edge + 0.01 && h > 0) {
      var arm = arms.filter(function (a) { return a.level === level; })[0] ||
                arms.reduce(function (a, b) { return Math.abs(b.h - h) < Math.abs(a.h - h) ? b : a; });
      var f = Math.min(1, (Math.abs(x) - edge) / Math.max(1, arm.reach - edge));
      var root = inBody(Math.sign(x) * edge, h, z);
      d = [root[0] * (1 - f), root[1] - B.droop * (arm.reach - edge) * e * f, root[2] * (1 - f)];
    } else d = inBody(x, h, z);
    return [x + d[0], h + d[1], z + d[2]];
  }

  var members = tower.members.map(function (m) {
    return Object.assign({}, m, { a: moved(m.a, m.level), b: moved(m.b, m.level) });
  });
  var tips = tower.tips.map(function (t) { return Object.assign({}, t, { at: moved(t.at, t.level) }); });
  return Object.assign({}, tower, { members: members, tips: tips, move: moved });   // move: for the guide
}
