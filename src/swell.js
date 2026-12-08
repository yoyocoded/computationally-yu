// ---------- the swelling strands: the body's flesh on the steel ----------
// The rebuild, step 5 (8 Dec). Along each long line of the body's steel (a
// leg's edges, the body's corners, the head, the arms' chords) extra strands
// split off the line, swell outwards, away from the middle of that body
// part, and rejoin the same line, like muscle over bone. Each strand keeps
// to one "bone", from one joint to the next (foot to knee, knee to hip, hip
// to waist, waist to shoulders, shoulders to beam, beam to top, along an
// arm), so the flesh pinches back to the steel at every joint and the limbs
// stay pointed (Ayush, 8 Dec: "tapering at the joints and then fanning out
// again, instead of one big cloak"). The busier the hour, the more of them
// and the further they swell.
//
// chains: the lines of steel as they land on the page, each
//   { pts: [[x, y], ...] in order along the line, joint: [true/false, ...]
//   for each point, whether a joint is there (the two ends always are),
//   centre: [[x, y], ...] the centre line of its body part,
//   far: 0 (nearest the camera) to 1 }
// chance: this part's own random stream; load: 0 (4 a.m.) to 1 (10 p.m.)
// people: how many people this ward's tower connects (place.js), the more
//   of them the more strands: the body carries its people as flesh
// usage: the data per person dial (1 = the average), the more each person
//   uses the further the strands swell (Ayush, 8 Dec)
// Returns the strands, each { pts, dir (which way is outwards at each point), far }.

export var SWELL = {
  style: "belly",  // Ayush, 8 Dec. spindle: nested lenses; belly: fullest near the upper joint; fibre: fanning and crossing
  count: 4,        // strands on each bone at the busiest hour, for a ward of 1,400 people (the middle ward)
  most: 10,        // never more than this many on a bone, however crowded the ward
  depth: 0.1,      // how far the furthest swells out at 1× data per person, as a share of the whole line's length (Ayush: 0.1)
  usage: 0.5,      // how much further for each 1× more data per person (at 3×: 0.1 × 2 = 0.2)
  belly: 0.35,     // belly: where the fullest part sits, as a share of the way down from the upper joint
  curve: 2         // how late in the day they come (1: as the load; higher: later)
};

export function buildSwells(chains, chance, load, people, usage) {
  var out = [], amount = Math.pow(load, SWELL.curve);
  var n = Math.min(SWELL.most, Math.round(SWELL.count * amount * people / 1400));
  var depth = SWELL.depth * (1 + SWELL.usage * (usage - 1));
  if (!n) return out;
  chains.forEach(function (chain) {
    var line = resample(chain.pts, chain.joint, 0.5);
    if (line.length < 4) return;
    var reach = depth * line[line.length - 1].d * amount;
    // cut the line into bones at its joints
    var cuts = line.filter(function (p) { return p.joint; }).map(function (p) { return p.d; });
    for (var j = 0; j < cuts.length - 1; j++) {
      var from = cuts[j], to = cuts[j + 1], span = to - from;
      var bone = line.filter(function (p) { return p.d >= from && p.d <= to; });
      if (bone.length < 4) continue;
      // which side is outwards: away from the part's centre line, at the bone's middle
      var mid = bone[Math.floor(bone.length / 2)], c = nearest(chain.centre, [mid.x, mid.y]);
      var side = (mid.x - c[0]) * mid.nx + (mid.y - c[1]) * mid.ny < 0 ? -1 : 1;
      for (var k = 0; k < n; k++) {
        var shape = strand(k, n, chance);
        var pts = bone.map(function (p) {
          var b = side * reach * shape((p.d - from) / span);
          return [p.x + p.nx * b, p.y + p.ny * b];
        });
        var dir = bone.map(function (p) { return [p.nx * side, p.ny * side]; });   // outwards, at each point
        out.push({ pts: pts, dir: dir, far: chain.far });
      }
    }
  });
  return out;
}

// One strand's swell along its bone: t runs from 0 (the lower joint) to 1
// (the upper one), and the answer is how far out it sits there (0 on the
// steel, 1 the full reach). Every style is 0 at both joints.
function strand(k, n, chance) {
  var share = (k + 1) / n;                          // nested: the first close in, the last furthest out
  if (SWELL.style === "spindle") {
    return function (t) { return share * Math.pow(Math.sin(Math.PI * t), 1.3); };
  }
  if (SWELL.style === "belly") {
    // the fullest part sits near the upper joint, a little different on each strand
    var at = 1 - SWELL.belly * chance.range(0.8, 1.2), bend = Math.log(0.5) / Math.log(at);
    var size = share * chance.range(0.75, 1);
    return function (t) { return size * Math.pow(Math.sin(Math.PI * Math.pow(t, bend)), 1.4); };
  }
  // fibre: leaves one joint on one side, crosses over and arrives on the other
  var a = chance.range(-0.4, 1), b = chance.range(-0.4, 1);
  if (k % 2) { var s = a; a = b; b = s; }
  return function (t) { return Math.sin(Math.PI * t) * (a * (1 - t) + b * t) * 1.3; };
}

// the path split into even steps, each point knowing how far along it is
// (d), whether it is a joint, and which way is square to the path (nx, ny),
// smoothed over the bends in between
function resample(pts, joint, step) {
  var out = [], d = 0;
  for (var i = 0; i < pts.length - 1; i++) {
    var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    var m = Math.max(1, Math.ceil(len / step));
    for (var k = 0; k < m; k++) {
      out.push({ x: a[0] + (b[0] - a[0]) * k / m, y: a[1] + (b[1] - a[1]) * k / m, d: d + len * k / m,
                 joint: k === 0 && (i === 0 || joint[i]) });
    }
    d += len;
  }
  var last = pts[pts.length - 1];
  out.push({ x: last[0], y: last[1], d: d, joint: true });
  out.forEach(function (p, i) {
    var a = out[Math.max(0, i - 6)], b = out[Math.min(out.length - 1, i + 6)];
    var dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
    p.nx = -dy / l; p.ny = dx / l;
  });
  return out;
}

// the nearest point to q on a path
function nearest(path, q) {
  if (path.length === 1) return path[0];
  var best = path[0], bd = Infinity;
  for (var i = 0; i < path.length - 1; i++) {
    var a = path[i], b = path[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
    var t = l2 ? Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / l2)) : 0;
    var p = [a[0] + dx * t, a[1] + dy * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
