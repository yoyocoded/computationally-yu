// ---------- the tower ----------
// Atlas's lattice, built fresh for each ward from the tower's own random
// stream: how tall, how broad, how sharply it narrows at the waist, how many
// cross-arms and how far they reach, which bracing pattern fills it, how tall
// the peak is. Real towers vary in all of these. Whatever it draws, it always
// keeps the parts that make a body: two legs, a waist, shoulders (the second
// cross-arm), a beam to hold up (the top cross-arm) and a head (the peak).
//
// The tower is built in 3D, with four legs, front and back faces and
// cross-arms with depth, so the camera (camera.js) can look up at it as you
// would standing near its feet. Every piece of steel is a "member", a straight
// line from one joint (a) to another (b), labelled with its role (and, for
// the long lines of steel a strand can follow from end to end, its line:
// which corner, leg edge or cross-arm chord it is part of):
//   leg       the four corner lines from the ground up to the waist, and
//             below the split, the inner edges of the two separate legs
//   spine     the four corner lines from the waist up to the top of the body
//   shoulder  the second cross-arm
//   arm       the top cross-arm (the beam) and any cross-arms below the shoulders
//   brace     the diagonals that stiffen each panel
//   strut     the level bars across the body
//   peak      the earth peak at the very top

// Towers come in families, like real tower types, so two wards can look as
// different as a tall double-circuit tower and a squat broad one. Within a
// family every measurement still varies. [low, high] ranges, in mm.
var FAMILIES = {
  tall:    { waist: [235, 265], neck: [95, 125], beamGap: [44, 60], peak: [55, 85], base: [62, 82],
             waistHalf: [14, 19], beamReach: [56, 72], shoulderReach: [70, 88], extras: [1, 2], panels: [6, 8] },
  stocky:  { waist: [305, 345], neck: [58, 78], beamGap: [30, 40], peak: [30, 48], base: [84, 102],
             waistHalf: [22, 30], beamReach: [66, 84], shoulderReach: [78, 96], extras: [0, 1], panels: [3, 4] },
  broad:   { waist: [275, 305], neck: [70, 90], beamGap: [30, 42], peak: [42, 64], base: [76, 92],
             waistHalf: [18, 24], beamReach: [76, 96], shoulderReach: [72, 88], extras: [0, 0], panels: [4, 5] },
  slender: { waist: [255, 290], neck: [80, 100], beamGap: [40, 55], peak: [70, 110], base: [72, 92],
             waistHalf: [12, 16], beamReach: [70, 90], shoulderReach: [86, 110], extras: [1, 2], panels: [5, 7] }
};

// the tower's proportions, all from its own random stream
function makeShape(page, chance) {
  var family = chance.pick(["tall", "stocky", "broad", "slender"]), F = FAMILIES[family];
  function pick(r) { return chance.range(r[0], r[1]); }
  var ground = page.height - 45;
  var waist = pick(F.waist);
  var shoulder = waist - pick(F.neck);
  var beam = shoulder - pick(F.beamGap);
  var top = beam - chance.range(14, 30);
  var peak = Math.max(30, top - pick(F.peak));
  var waistHalf = pick(F.waistHalf);
  var S = {
    family: family, ground: ground, waist: waist, top: top, peak: peak, beam: beam, shoulder: shoulder,
    baseHalf: pick(F.base), waistHalf: waistHalf, topHalf: Math.max(9, waistHalf * chance.range(0.55, 0.9)),
    beamReach: pick(F.beamReach), shoulderReach: pick(F.shoulderReach),
    droop: chance.range(-6, 16),                    // cross-arm tips angled up or down
    depth: chance.range(9, 26),                     // how deep each cross-arm is at its root
    crossbar: chance.random() < 0.4,                // a little bar across the peak, or not
    lowerBrace: chance.pick(["X", "X", "K", "W"]), upperBrace: chance.pick(["X", "K", "W"]),
    extras: []
  };
  // sometimes one or two more cross-arms below the shoulders
  var more = chance.int(F.extras[0], F.extras[1]);
  for (var e = 1; e <= more; e++) {
    S.extras.push({ y: shoulder + (waist - shoulder) * e / (more + 1) * 0.9, reach: chance.range(0.7, 1.05) * S.shoulderReach });
  }
  // the steel below the waist is split into panels that get shorter as they rise
  var n = chance.int(F.panels[0], F.panels[1]), r = chance.range(0.78, 0.95);

  // The split (Ayush, 8 Dec, from a photo of a real tower): low down, the
  // tower's middle opens and each side stands on its own leg, with sky
  // between them. The split sits 30-45% of the way up the tower (the hips),
  // never more than 80% of the way up to the waist. Drawn last from the stream, so
  // the rest of each ward's tower is the same as before.
  var height = ground - peak;
  S.split = Math.max(ground - chance.range(0.30, 0.45) * height, ground - (ground - waist) * 0.8);
  // the same panels as before, shared out between the legs and the hips,
  // each part's panels getting shorter as they rise
  function panels(y0, y1, count) {
    var t = 0, w = [], out = [y0], yy = y0;
    for (var k = 0; k < count; k++) { w.push(Math.pow(r, k)); t += w[k]; }
    w.forEach(function (h) { yy -= (y0 - y1) * h / t; out.push(yy); });
    out[out.length - 1] = y1;
    return out;
  }
  var legs = Math.max(2, Math.round(n * (ground - S.split) / (ground - waist)));
  // the legs always have a joint halfway up, the knee, so a leg can bend
  // there and not at whichever panel joint happens to be nearest (Ayush,
  // 8 Dec: ward 2's knee looked too low)
  S.knee = ground - KNEE * (ground - S.split);
  var below = Math.ceil(legs / 2);
  S.legPanels = panels(ground, S.knee, below).concat(panels(S.knee, S.split, Math.max(1, legs - below)).slice(1));
  S.lower = panels(S.split, waist, Math.max(1, n - legs));   // the split up to the waist: the hips and belly
  S.legFoot = LEG_FOOT;
  return S;
}

// how wide each leg stands on the ground, as a share of half the tower's base
var LEG_FOOT = 0.38;
// where the knee is, as a share of the way from the ground up to the split
var KNEE = 0.5;

// half the body's width at a height
export function bodyHalf(S, y) {
  if (y >= S.waist) return S.waistHalf + (S.baseHalf - S.waistHalf) * (y - S.waist) / (S.ground - S.waist);
  if (y >= S.top) return S.topHalf + (S.waistHalf - S.topHalf) * (y - S.top) / (S.waist - S.top);
  return S.topHalf;
}

export function buildTower(page, chance) {
  var S = makeShape(page, chance);
  var members = [], panels = [];   // panels: every braced face, by its four corners (for lattice.js)
  // A point of the tower in 3D: x across (0 is the tower's centre line),
  // y down the page as in makeShape, z towards the camera (0 is the tower's
  // middle). It is stored as [across, height above the ground, depth].
  function P(x, y, z) { return [x, S.ground - y, z]; }
  function add(a, b, role, extra) {
    var m = { a: a, b: b, role: role };
    if (extra) for (var k in extra) m[k] = extra[k];
    members.push(m);
  }
  function half(y) { return bodyHalf(S, y); }   // the tower is square: as deep as it is wide

  // The four faces of the tower. Each gives the point s of the way across it
  // (-1 one corner, 0 the middle, 1 the other corner) at a height y.
  var FACES = [
    function (s, y) { return P(s * half(y), y, half(y)); },     // front, nearest the camera
    function (s, y) { return P(s * half(y), y, -half(y)); },    // back
    function (s, y) { return P(-half(y), y, s * half(y)); },    // left side
    function (s, y) { return P(half(y), y, s * half(y)); }      // right side
  ];

  // one braced panel between a lower and an upper height: the four corner
  // lines, and the same bracing pattern on all four faces
  function panel(y0, y1, chord, pattern, i) {
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
      add(P(c[0] * half(y0), y0, c[1] * half(y0)), P(c[0] * half(y1), y1, c[1] * half(y1)), chord, { line: "corner" + c[0] + c[1] });
    });
    FACES.forEach(function (F) {
      panels.push([F(-1, y0), F(1, y0), F(-1, y1), F(1, y1)]);
      if (pattern === "X") {
        add(F(-1, y0), F(1, y1), "brace");
        add(F(1, y0), F(-1, y1), "brace");
      } else if (pattern === "K") {
        add(F(-1, y0), F(0, y1), "brace");
        add(F(1, y0), F(0, y1), "brace");
      } else {                                   // W: a zigzag, one diagonal a panel
        if (i % 2) add(F(-1, y0), F(1, y1), "brace");
        else add(F(1, y0), F(-1, y1), "brace");
      }
      add(F(-1, y1), F(1, y1), "strut");
    });
  }

  // the legs: below the split each side is its own column. Its outer edge
  // is the tower's corner; its inner edge runs from the middle of the split
  // down to a foot of its own, so the two inner edges make an upside-down V
  // with open sky under it. Each leg is braced on all four of its faces.
  function outer(s, zs, y) { return P(s * half(y), y, zs * half(y)); }
  function inner(s, zs, y) {
    var f = (y - S.split) / (S.ground - S.split);           // 0 at the split, 1 on the ground
    return P(s * half(S.ground) * (1 - S.legFoot) * f, y, zs * half(y));
  }
  var L = S.legPanels;
  [-1, 1].forEach(function (s) {
    [-1, 1].forEach(function (zs) {
      add(outer(s, zs, S.ground), inner(s, zs, S.ground), "strut");   // the foot
    });
    add(outer(s, 1, S.ground), outer(s, -1, S.ground), "strut");
    add(inner(s, 1, S.ground), inner(s, -1, S.ground), "strut");
    for (var i = 0; i < L.length - 1; i++) {
      var y0 = L[i], y1 = L[i + 1], top = i === L.length - 2;
      [-1, 1].forEach(function (zs) {
        add(outer(s, zs, y0), outer(s, zs, y1), "leg", { line: "outer" + s + zs });
        add(inner(s, zs, y0), inner(s, zs, y1), "leg", { line: "inner" + s + zs });
        // front and back faces of the leg: a zigzag between its two edges
        panels.push([outer(s, zs, y0), inner(s, zs, y0), outer(s, zs, y1), inner(s, zs, y1)]);
        if (i % 2) add(outer(s, zs, y0), inner(s, zs, y1), "brace");
        else add(inner(s, zs, y0), outer(s, zs, y1), "brace");
        if (!top) add(outer(s, zs, y1), inner(s, zs, y1), "strut");
      });
      // the outer face (the tower's own side) keeps the tower's bracing; the inner face a zigzag
      var side = s < 0 ? FACES[2] : FACES[3];
      panels.push([side(-1, y0), side(1, y0), side(-1, y1), side(1, y1)]);
      panels.push([inner(s, 1, y0), inner(s, -1, y0), inner(s, 1, y1), inner(s, -1, y1)]);
      if (S.lowerBrace === "X") { add(side(-1, y0), side(1, y1), "brace"); add(side(1, y0), side(-1, y1), "brace"); }
      else if (S.lowerBrace === "K") { add(side(-1, y0), side(0, y1), "brace"); add(side(1, y0), side(0, y1), "brace"); }
      else if (i % 2) add(side(-1, y0), side(1, y1), "brace"); else add(side(1, y0), side(-1, y1), "brace");
      add(side(-1, y1), side(1, y1), "strut");
      if (i % 2) add(inner(s, 1, y0), inner(s, -1, y1), "brace"); else add(inner(s, -1, y0), inner(s, 1, y1), "brace");
      if (!top) add(inner(s, 1, y1), inner(s, -1, y1), "strut");
    }
  });
  // the split itself: a bar across every face, where the two legs meet the body
  FACES.forEach(function (F) { add(F(-1, S.split), F(1, S.split), "strut"); });

  // the hips and belly, from the split up to the waist
  for (var i = 0; i < S.lower.length - 1; i++) panel(S.lower[i], S.lower[i + 1], "leg", S.lowerBrace, i);

  // the body above the waist (the spine), split at every cross-arm,
  // with an extra panel wherever a gap is tall
  var marks = [S.waist].concat(S.extras.map(function (e) { return e.y; }).sort(function (a, b) { return b - a; }))
    .concat([S.shoulder, S.beam, S.top]);
  var upper = [marks[0]];
  for (var m = 1; m < marks.length; m++) {
    if (marks[m - 1] - marks[m] > 58) upper.push((marks[m - 1] + marks[m]) / 2);
    upper.push(marks[m]);
  }
  for (var j = 0; j < upper.length - 1; j++) panel(upper[j], upper[j + 1], "spine", S.upperBrace, j);

  // The cross-arms: the beam (top), the shoulders (second), and any below.
  // Each is a small truss that leaves the body's whole side face (front and
  // back corners, top and bottom) and narrows to one point at its tip, so
  // seen from below you look up into its underside.
  var arms = [{ y: S.beam, reach: S.beamReach, level: 2, role: "arm" },
              { y: S.shoulder, reach: S.shoulderReach, level: 1, role: "shoulder" }]
    .concat(S.extras.map(function (e, n) { return { y: e.y, reach: e.reach, level: -n, role: "arm" }; }));
  var tips = [];
  arms.forEach(function (arm) {
    var yLow = arm.y + S.depth, w = half(arm.y), wl = half(yLow);
    [-1, 1].forEach(function (side) {
      var tip = P(side * arm.reach, arm.y + S.droop, 0);
      var info = { side: side, level: arm.level };
      [-1, 1].forEach(function (zs) {            // the back and the front of the arm
        var root = P(side * w, arm.y, zs * w), rootLow = P(side * wl, yLow, zs * wl);
        add(root, tip, arm.role, Object.assign({ line: "top" + zs }, info));
        add(rootLow, tip, arm.role, Object.assign({ under: true, line: "under" + zs }, info));
        var mid = P(side * (w + (arm.reach - w) / 2), arm.y + S.droop / 2, zs * w / 2);
        add(rootLow, mid, "brace", info);
      });
      // a bar across the underside, halfway out
      var f = 0.5, x = side * (wl + (arm.reach - wl) * f), y = yLow + (arm.y + S.droop - yLow) * f;
      add(P(x, y, wl * (1 - f)), P(x, y, -wl * (1 - f)), "strut", info);
      tips.push({ at: tip, side: side, level: arm.level });   // every tip will carry a wire (step 8)
    });
  });

  // the head: the earth peak, a pyramid from the top of the body to one point
  var apex = P(0, S.peak, 0);
  [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (c) {
    add(P(c[0] * S.topHalf, S.top, c[1] * S.topHalf), apex, "peak");
  });
  if (S.crossbar) {                              // sometimes a little crossbar across it
    var yb = S.top - (S.top - S.peak) * 0.4, wb = S.topHalf * 0.6 + 6, zb = S.topHalf * 0.6;
    add(P(-wb, yb, zb), P(wb, yb, zb), "strut");
    add(P(-wb, yb, -zb), P(wb, yb, -zb), "strut");
  }

  return { shape: S, members: members, tips: tips, panels: panels, height: S.ground - S.peak };
}
