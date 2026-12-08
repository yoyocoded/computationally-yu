// ---------- the targets ----------
// Where the figure's strands bend to (strands.js). Paired by height (Ayush,
// 3 Dec): each bit of steel bends sideways towards whatever part of the
// figure is at its own height on the page. So a crouched figure shows as a
// low, wide mass in the lower tower, and above its head the strands stay on
// the steel. (The first try paired the tower's parts with the figure's parts
// by name, its waist with the hips and so on; when the figure crouched, the
// strands had to travel far up and down the page, and only bulged.)
//
// The figure's outline on the page: the skeleton's bones, each given a
// width (as a share of the figure's height), and the head, all seen through
// the camera. For every millimetre of height, its left and right edge.
// No randomness: it follows from the skeleton alone.
//
// Each part tapers (Ayush, 3 Dec: "we lost a lot of the pointiness"): it
// starts at its full width and narrows towards its far end, by TIP, so the
// legs come to points at the feet and the arms at the hands, as in the old
// build.

var WIDTH = {                     // half the thickness of each part, as a share of the figure's height
  thigh: 0.06, shin: 0.035, foot: 0.02, hips: 0.07, torso: 0.085, shoulders: 0.04,
  neck: 0.035, upperArm: 0.04, forearm: 0.03, hand: 0.02
};
var TIP = {                       // the width left at a part's far end, as a share of its full width (1 = no taper)
  thigh: 0.6, shin: 0.25, foot: 0, hips: 1, torso: 1, shoulders: 1,
  neck: 1, upperArm: 0.6, forearm: 0.3, hand: 0
};
var PARTS = [
  ["hipL", "kneeL", "thigh"], ["hipR", "kneeR", "thigh"], ["kneeL", "ankleL", "shin"], ["kneeR", "ankleR", "shin"],
  ["ankleL", "toeL", "foot"], ["ankleR", "toeR", "foot"], ["hipL", "hipR", "hips"], ["pelvis", "chest", "torso"],
  ["chest", "neck", "torso"], ["shoulderL", "shoulderR", "shoulders"], ["neck", "head", "neck"],
  ["shoulderL", "elbowL", "upperArm"], ["shoulderR", "elbowR", "upperArm"],
  ["elbowL", "wristL", "forearm"], ["elbowR", "wristR", "forearm"], ["wristL", "handL", "hand"], ["wristR", "handR", "hand"]
];

export function figureOutline(sk, camera) {
  var J = Object.assign({ head: sk.head.at }, sk.joints), H = sk.height;
  var left = {}, right = {};
  function mark(x, y) {
    var k = Math.round(y);
    if (!(k in left) || x < left[k]) left[k] = x;
    if (!(k in right) || x > right[k]) right[k] = x;
  }
  // a disc of radius r (in 3D) at q, as it lands on the page
  function disc(q, r) {
    var c = camera.project(q), e = camera.project([q[0] + r, q[1], q[2]]), R = Math.hypot(e[0] - c[0], e[1] - c[1]);
    for (var y = Math.ceil(c[1] - R); y <= c[1] + R; y++) {
      var w = Math.sqrt(Math.max(0, R * R - (y - c[1]) * (y - c[1])));
      mark(c[0] - w, y); mark(c[0] + w, y);
    }
  }
  PARTS.forEach(function (p) {
    var a = J[p[0]], b = J[p[1]], r = WIDTH[p[2]] * H, tip = TIP[p[2]], n = 24;
    for (var i = 0; i <= n; i++) {
      var f = i / n;                                   // 0 at the near end, 1 at the far end
      disc([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f], r * (1 - f + tip * f));
    }
  });
  disc(sk.head.at, sk.head.r);
  return {
    // the figure's edge on one side (-1 left, 1 right) at a height y on the
    // page, or null where there is no figure at that height
    edge: function (y, side) { var k = Math.round(y); return (k in left) ? (side < 0 ? left[k] : right[k]) : null; }
  };
}

// ---------- the body's parts, for the braces ----------
// The strands from the braces peel off and run along the edges of the body
// parts inside the tower (Ayush, 3 Dec: "the strands from the braces could
// peel off to define the body parts inside it", "only its edges"). For each
// part: its two edges as lines on the page (tapering like the outline), where
// its middle lands on the page, and how near the camera it is.
export function figureParts(sk, camera) {
  var J = Object.assign({ head: sk.head.at }, sk.joints), H = sk.height, n = 16;
  return PARTS.map(function (p) {
    var a = J[p[0]], b = J[p[1]], r = WIDTH[p[2]] * H, tip = TIP[p[2]];
    var pa = camera.project(a), pb = camera.project(b);
    var dx = pb[0] - pa[0], dy = pb[1] - pa[1], len = Math.hypot(dx, dy) || 1;
    var nx = -dy / len, ny = dx / len, one = [], two = [];
    for (var i = 0; i <= n; i++) {
      var f = i / n, q = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      var c = camera.project(q), e = camera.project([q[0] + r * (1 - f + tip * f), q[1], q[2]]);
      var R = Math.hypot(e[0] - c[0], e[1] - c[1]);
      one.push([c[0] + nx * R, c[1] + ny * R]); two.push([c[0] - nx * R, c[1] - ny * R]);
    }
    return { name: p[2], edges: [one, two], a: pa, b: pb, depth: (a[2] + b[2]) / 2 };
  });
}


// ---------- whole limbs, tapering to a point ----------
// (Ayush, 7 Dec: "the limbs should taper at the end like in the previous
// build".) Each leg runs as one piece from the hip, past the knee and ankle,
// to the toe; each arm from the shoulder, past the elbow and wrist, to the
// hand. Its width starts full at the body and narrows steadily all the way
// to nothing at the far end, so the two edges meet in a point, as the old
// build's limbs did. The torso runs from the pelvis to the neck, a little
// narrower at the neck. For each: its two edges as lines on the page.
var LIMBS = [
  { name: "leg",   joints: ["hipL", "kneeL", "ankleL"],               width: 0.065, end: 0 },   // to the ankle: the turn into the foot
  { name: "leg",   joints: ["hipR", "kneeR", "ankleR"],               width: 0.065, end: 0 },   // tangled the point (Ayush, 7 Dec)
  { name: "arm",   joints: ["shoulderL", "elbowL", "wristL", "handL"], width: 0.042, end: 0 },
  { name: "arm",   joints: ["shoulderR", "elbowR", "wristR", "handR"], width: 0.042, end: 0 },
  { name: "torso", joints: ["pelvis", "chest", "neck"],               width: 0.085, end: 0.6 }
];
// Feet and hands instead of a taper (Ayush, 8 Dec: "i want to see what it
// looks like with feet and arms instead of a taper"). The leg stops at the
// ankle still a little wide, and a foot runs on from the ankle to the toe;
// the arm stops at the wrist, and a hand runs on to where it grips the beam.
// ENDS.feet false keeps the tapered points.
export var ENDS = { feet: false };
var FEET = [
  { name: "leg",   joints: ["hipL", "kneeL", "ankleL"],             width: 0.065, end: 0.4 },
  { name: "leg",   joints: ["hipR", "kneeR", "ankleR"],             width: 0.065, end: 0.4 },
  { name: "foot",  joints: ["ankleL", "toeL"],                      width: 0.028, end: 0.55 },
  { name: "foot",  joints: ["ankleR", "toeR"],                      width: 0.028, end: 0.55 },
  { name: "arm",   joints: ["shoulderL", "elbowL", "wristL"],       width: 0.042, end: 0.45 },
  { name: "arm",   joints: ["shoulderR", "elbowR", "wristR"],       width: 0.042, end: 0.45 },
  { name: "hand",  joints: ["wristL", "handL"],                     width: 0.024, end: 0.8 },
  { name: "hand",  joints: ["wristR", "handR"],                     width: 0.024, end: 0.8 },
  { name: "torso", joints: ["pelvis", "chest", "neck"],             width: 0.085, end: 0.6 }
];
var ROUND = 30;     // how much the bends are rounded off (passes of smoothing)
var POINT = 0.75;   // how the width falls away: below 1 the limb stays fuller for longer, then comes to its point

export function figureLimbs(sk, camera) {
  var J = sk.joints, H = sk.height, n = 48;
  return (ENDS.feet ? FEET : LIMBS).map(function (L) {
    // the limb's middle line in 3D, n+1 points spaced evenly along it
    var pts3 = [], lens = [0];
    for (var i = 1; i < L.joints.length; i++) lens.push(lens[i - 1] + dist3(J[L.joints[i - 1]], J[L.joints[i]]));
    var total = lens[lens.length - 1] || 1, seg = 1;
    for (var k = 0; k <= n; k++) {
      var want = total * k / n;
      while (seg < L.joints.length - 1 && lens[seg] < want) seg++;
      var a = J[L.joints[seg - 1]], b = J[L.joints[seg]], f = (want - lens[seg - 1]) / ((lens[seg] - lens[seg - 1]) || 1);
      pts3.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]);
    }
    // round off the bends (knees, elbows) on the page, so a sharply folded
    // limb doesn't fold its inside edge over itself into a knot (Ayush, 7 Dec)
    var mid = pts3.map(camera.project), one = [], two = [];
    for (var pass = 0; pass < ROUND; pass++) {
      mid = mid.map(function (c, k) {
        if (k === 0 || k === n) return c;
        return [(mid[k - 1][0] + 2 * c[0] + mid[k + 1][0]) / 4, (mid[k - 1][1] + 2 * c[1] + mid[k + 1][1]) / 4];
      });
    }
    mid.forEach(function (c, k) {
      var f = k / n, r = H * L.width * (L.end + (1 - L.end) * Math.pow(1 - f, POINT));
      // how wide r is on the page there: measured both across and up, so a
      // limb lying along either direction still gets its full width
      var ex = camera.project([pts3[k][0] + r, pts3[k][1], pts3[k][2]]), ey = camera.project([pts3[k][0], pts3[k][1] + r, pts3[k][2]]);
      var R = (Math.hypot(ex[0] - c[0], ex[1] - c[1]) + Math.hypot(ey[0] - c[0], ey[1] - c[1])) / 2;
      var p = mid[Math.max(0, k - 1)], q = mid[Math.min(n, k + 1)];
      var dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1;
      one.push([c[0] - dy / len * R, c[1] + dx / len * R]); two.push([c[0] + dy / len * R, c[1] - dx / len * R]);
    });
    var depth = pts3.reduce(function (s, q) { return s + q[2]; }, 0) / pts3.length;
    // how near the camera the limb is: above 1 nearer than the tower's
    // centre, below 1 further away (used to fade the far side: limbs.js)
    var near = pts3.reduce(function (s, q) { return s + camera.scale(q); }, 0) / pts3.length;
    // where each joint falls along the limb, 0 at its start to 1 at its end
    // (by its 3D length), for the anchor points (limbs.js)
    var marks = {};
    L.joints.forEach(function (j, i) { marks[j.replace(/[LR]$/, "")] = lens[i] / total; });
    return { name: L.name, edges: [unloop(one), unloop(two)], mid: mid, depth: depth, near: near, marks: marks };
  });
}

// where an edge still crosses over itself on the inside of a bend, cut out
// the little loop, so it turns the corner instead of knotting
function unloop(pts) {
  var out = pts.slice();
  for (var i = 0; i < out.length - 3; i++) {
    for (var j = out.length - 2; j > i + 1; j--) {
      var x = cross2(out[i], out[i + 1], out[j], out[j + 1]);
      if (x) { out.splice(i + 1, j - i, x); break; }
    }
  }
  return out;
}

// where the segment a-b crosses the segment c-d, or null
function cross2(a, b, c, d) {
  var r = [b[0] - a[0], b[1] - a[1]], q = [d[0] - c[0], d[1] - c[1]], den = r[0] * q[1] - r[1] * q[0];
  if (Math.abs(den) < 1e-9) return null;
  var t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t > 0 && t < 1 && u > 0 && u < 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
}

function dist3(a, b) { return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); }
