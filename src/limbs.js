// ---------- the limbs ----------
// Each part of the body is traced by its own strands (Ayush, 7 Dec: "let's
// try your recommendation", replacing the outline rule). Before, the strands
// only followed the figure's outer outline at each height, so the body came
// out as one bell round the tower: no legs, no gap between them, no arms.
//
// Now each limb is one piece that tapers to a point, like the old build's
// (Ayush, 7 Dec): a leg from hip to toe, an arm from shoulder to hand, and
// the torso (targets.js, figureLimbs). On each of its two edges, a few
// strands peel off the steel nearest the body end and run down that edge to
// the point, where they end (or join the steel, if it is right there). So the legs separate, the
// knees and elbows bend, and every limb thins to nothing at its end. The
// head keeps its own strands (head.js).
//
// Less noise than before (Ayush chose to fold this in): every strand goes
// most of the way onto its edge, instead of most of them only leaning off the
// steel; the stretches that fall short sweep inside the limb. A quiet hour gives fewer
// strands, not vaguer ones.
//
// The randomness comes from the ward's own "limbs" stream.

import { stray, resample } from "./strands.js";

export var LIMBS = {
  fan: true,          // A: strands fan out from the steel (true) or ride and peel off (false)
  perEdge: 20,           // strands along each edge at the busiest hour (tried 8: as light as the steel)
  loose: 1.4,            // mm: how far apart they sit (tried 0.6: stiff)
  even: 0.5,             // how evenly they follow the edge (1 = no stretch falls short)
  pull: [0.85, 1],       // how far onto the edge each one goes (1 = lies on it)
  drop: 0.5,             // the share of strands that drop out where they cross steel
  scrap: 25              // mm: a loose stretch shorter than this is left out
};
var REACH = 300;         // mm: no limit worth the name; the edge is always reached
var N = 140;             // points along each strand
var JOIN = 4;            // mm: a limb's point joins the steel only if steel is this close
var RIDE = [20, 40];     // mm: how far a strand rides along the steel before it peels off
var STRAIGHT = 0.97;     // how nearly two joined pieces of steel must point the same way to count as one line
var JOIN_AT = 0.15;      // how far along its edge a strand turns into the limb, as a share of the edge
var SNAP = 3;            // mm: a strand this close to steel, running along it, is drawn onto it
var ALONG = 0.85;        // how nearly along the steel it must run (1 = exactly parallel)
var SIDE = 1.2;          // mm: how far to either side of the steel's centre line it rides
var CROSS = 1.2;         // mm: how close to other steel a strand drops out
var GAPS = [0, 2];       // how many gaps of its own each strand has
var GAP = [0.08, 0.22];  // how long each gap is, as a share of the strand
var MIN_RUN = 4;         // points: shorter scraps are not drawn

// Depth (Ayush, 8 Dec: "make the far side fainter"). The limbs on the far
// side of the body, away from the camera, get fewer strands and finer ones,
// so the near side reads first and the far side sinks back into the tower.
// far is 0 for the nearest limb and 1 for the furthest. If the limbs are all
// about the same distance away (the figure facing us), little changes.
export var DEPTH = {
  fewer: 0.5,    // the furthest limb loses this share of its strands
  faint: 0.55,   // and its strands are drawn this much finer
  spread: 0.04   // how different in nearness two limbs must be for the full effect
};

export function buildLimbStrands(tower, parts, camera, chance, load) {
  var out = [], reveal = Math.pow(load, 1.5);
  if (load <= 0) return out;
  var steel = steelPoints(tower, camera), members = pageMembers(tower, camera);
  var count = Math.round(LIMBS.perEdge * (0.3 + 0.7 * reveal) * load);
  var nearOne = Math.max.apply(null, parts.map(function (q) { return q.near; }));
  var furthest = Math.min.apply(null, parts.map(function (q) { return q.near; }));
  var spread = Math.max(nearOne - furthest, DEPTH.spread);
  parts.forEach(function (q) {
    var far = (nearOne - q.near) / spread;
    var many = Math.round(count * (1 - DEPTH.fewer * far));
    q.edges.forEach(function (edge) {
      if (LIMBS.fan) { fan(edge, many, members, chance, reveal, out, anchorsFor(q)); return; }
      // at the point it simply ends, unless steel is right there (a hand on
      // the beam), where it joins it. (Going back to steel further off hooked
      // and knotted the hands and feet: Ayush, 7 Dec.)
      var tip = edge[edge.length - 1], near = nearest(tip, steel);
      var end = Math.hypot(near[0] - tip[0], near[1] - tip[1]) < JOIN ? near : tip;
      var tail = end === tip ? [] : [end];
      // the piece of steel nearest the body end of the edge, and the spot on it
      var k4 = edge[Math.min(edge.length - 1, 4)], sl = Math.hypot(k4[0] - edge[0][0], k4[1] - edge[0][1]) || 1;
      var home = nearestMember(edge[0], members, [(k4[0] - edge[0][0]) / sl, (k4[1] - edge[0][1]) / sl]);
      var line = takenFrom(home, members);   // the line of steel its strands are taken out of (transfer.js)
      var hl = Math.hypot(home.b[0] - home.a[0], home.b[1] - home.a[1]) || 1;
      var lineDir = [(home.b[0] - home.a[0]) / hl, (home.b[1] - home.a[1]) / hl];
      for (var k = 0; k < many; k++) {
        // A. it rides along that steel for a while first, then peels away
        // (Ayush, 8 Dec: the figure "seems like a separate entity from the
        // tower"). Each strand rides a different distance, so the steel
        // splits open gradually into the limb.
        var ride = rideIn(home, edge, chance.range(RIDE[0], RIDE[1]), chance.range(-SIDE, SIDE));
        var start = ride[ride.length - 1];
        // Each strand bends from the limb's own middle line out towards its
        // edge (the looser style Ayush prefers). It used to bend from a straight
        // line between its two ends, and where a knee or elbow folded, those
        // straight lines cut across the fold and crossed into a mess (7 Dec).
        // A strand that falls short stays inside its own limb.
        // It leaves the steel in a smooth curve, carrying on the way it was
        // riding and turning into the limb a little way along it, instead of
        // jumping sideways to the very start of the edge, which made a small
        // bump where every limb began (Ayush, 8 Dec).
        var u = [ride[ride.length - 1][0] - ride[0][0], ride[ride.length - 1][1] - ride[0][1]];
        var j = Math.round((edge.length - 1) * JOIN_AT);
        var path = resample(leadIn(start, u, q.mid, j).concat(q.mid.slice(j + 1), tail), N);
        var target = resample(leadIn(start, u, edge, j).concat(edge.slice(j + 1), tail), N);
        var pull = chance.range(LIMBS.pull[0], LIMBS.pull[1]);
        var limb = stray(path, target, pull, chance, { loose: LIMBS.loose, even: LIMBS.even, reach: REACH });
        var s = ride.slice(0, -1).concat(limb);
        s.from = ride.slice(0, -1).concat(resample([start, end], N));   // for the transfer: the steel it left from
        s.keep = lostAndFound(s, ride.length - 1, members, home.m, chance);
        s.rode = ride.length - 1;   // how many points lie along the steel (weight.js)
        s.leaves = line;   // the stretch of steel it was taken out of (transfer.js)
        s.leavesDir = lineDir;
        s.faint = DEPTH.faint * far;   // the far side is drawn finer (weight.js)
        out.push(s);
      }
    });
  });
  return out;
}

// ---------- A. the fan (Ayush, 8 Dec: "see how the blending is effortless" in the old build) ----------
// Instead of riding a little way and peeling off, every strand of a limb
// runs along a line of steel: the steel nearest the limb, from the steel by
// the body end of the limb to the steel by its tip. It is fixed on the steel
// at the body end and bows away from it towards the limb's edge, each strand
// by its own amount. Some barely leave the steel, some go halfway, some reach
// the edge, so there is a smooth fan from steel to body and no line where the
// tower ends and the figure begins.
// How far they reach follows the load: in quiet hours most only lean away
// from the steel; as the load builds, more go all the way (as in the old build).
// At the tip it ends in the air, unless steel is right there (a hand on a
// beam), where it is fixed to the steel too.
var FAN = {
  smooth: 40,    // passes of smoothing on the steel route
  even: 0.8,     // how evenly a strand bows along its length (1: no wobble at all)
  loose: 1.0     // how far apart the strands sit from each other, mm
};
// Anchor points (Ayush, 8 Dec: "how do we make this look more like a human
// figure"). The eye finds a person from a few landmarks, so at those spots
// most strands reach the body's edge, whatever their own pull: the knees,
// the elbows, the waist and the neck. Between them the fan stays soft.
var ANCHOR = {
  at: { leg: ["knee"], arm: ["elbow"], torso: ["waist", "neck"] },
  reach: 0.95,   // how far towards the edge the strands go there (1: all the way), times the hour's load
  width: 0.07    // how long a stretch of the limb each anchor holds, as a share of its length
};
// where along a limb (0 to 1) its anchors are; the waist is halfway from the pelvis to the chest
function anchorsFor(q) {
  var m = q.marks || {};
  return (ANCHOR.at[q.name] || []).map(function (name) {
    if (name === "waist") return (m.pelvis + m.chest) / 2;
    if (name === "neck") return Math.min(m.neck, 0.92);     // just short of the end, where it's still free of the steel
    return m[name];
  }).filter(function (f) { return f > 0 && f < 1; });
}

function fan(edge, many, members, chance, reveal, out, anchors) {
  var tip = edge[edge.length - 1];
  var steelLine = steelBeside(edge, members);
  if (!steelLine) return;                  // (never in a whole tower: all its steel joins up)
  var free = Math.hypot(steelLine[steelLine.length - 1][0] - tip[0], steelLine[steelLine.length - 1][1] - tip[1]) > JOIN;
  // the steel route zigzags from joint to joint; the strands follow a
  // smoothed version of it, so they sweep instead of wobbling (Ayush, 8 Dec:
  // "the lines are too wobbly at points"). The ends stay where they were.
  var path = resample(steelLine, N), target = resample(edge, N);
  for (var pass = 0; pass < FAN.smooth; pass++) {
    path = path.map(function (c, i) { return i === 0 || i === N ? c : [(path[i - 1][0] + 2 * c[0] + path[i + 1][0]) / 4, (path[i - 1][1] + 2 * c[1] + path[i + 1][1]) / 4]; });
  }
  var skew = 3 - 2.4 * reveal;                       // high: most strands only lean; low: most go all the way
  for (var k = 0; k < many; k++) {
    var pull = Math.pow(chance.random(), skew) * reveal;
    var hold = Math.max(pull, ANCHOR.reach * reveal * chance.range(0.85, 1));   // this strand's reach at an anchor
    var pullAt = (function (pull, hold) {
      return function (t) {
        var b = 0;
        (anchors || []).forEach(function (f) { b = Math.max(b, Math.exp(-Math.pow((t - f) / ANCHOR.width, 2))); });
        return pull + (hold - pull) * b;
      };
    })(pull, hold);
    var s = stray(path, target, pull, chance, { loose: FAN.loose, even: FAN.even, reach: REACH, freeEnd: free, pullAt: pullAt });
    s.leaves = steelLine.pts;          // the steel it was taken out of (transfer.js)
    s.leavesDirs = steelLine.dirs;     // and which way that steel runs at each point
    out.push(s);
  }
}

// The line of steel running beside a limb edge, from the steel nearest its
// body end to the steel nearest its tip: the way through the tower's joints
// that stays closest to the edge (a shortest route, where a piece of steel
// counts as longer the further it lies from the limb). Returns its corners,
// plus .pts and .dirs: points 1 mm apart along it and the steel's direction
// at each, for the transfer.
export function steelBeside(edge, members) {
  var nodes = [], links = [];
  function node(p) {
    for (var i = 0; i < nodes.length; i++) if (Math.hypot(nodes[i][0] - p[0], nodes[i][1] - p[1]) < 0.5) return i;
    nodes.push(p); links.push([]); return nodes.length - 1;
  }
  function off(p) { var d = Infinity; edge.forEach(function (e) { d = Math.min(d, Math.hypot(e[0] - p[0], e[1] - p[1])); }); return d; }
  members.forEach(function (m) {
    var a = node(m.a), b = node(m.b), len = Math.hypot(m.b[0] - m.a[0], m.b[1] - m.a[1]);
    var mid = [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2];
    var cost = len * (1 + Math.min(off(m.a), off(mid), off(m.b)) / 10);
    links[a].push([b, cost]); links[b].push([a, cost]);
  });
  function closest(p) { var best = 0, bd = Infinity; nodes.forEach(function (q, i) { var d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = i; } }); return best; }
  var from = closest(edge[0]), to = closest(edge[edge.length - 1]);
  // shortest route (Dijkstra's method: always carry on from the nearest unfinished joint)
  var dist = nodes.map(function () { return Infinity; }), back = nodes.map(function () { return -1; }), done = nodes.map(function () { return false; });
  dist[from] = 0;
  for (;;) {
    var u = -1;
    for (var i = 0; i < nodes.length; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0 || u === to) break;
    done[u] = true;
    links[u].forEach(function (l) { if (dist[u] + l[1] < dist[l[0]]) { dist[l[0]] = dist[u] + l[1]; back[l[0]] = u; } });
  }
  var route = [to];
  while (route[0] !== from && back[route[0]] >= 0) route.unshift(back[route[0]]);
  if (route[0] !== from) return null;      // no way through the steel from one end to the other
  var line = route.map(function (i) { return nodes[i]; });
  if (line.length < 2) line = [nodes[from], edge[edge.length - 1]];
  line.pts = []; line.dirs = [];
  for (var k = 1; k < line.length; k++) {
    var a = line[k - 1], b = line[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, steps = Math.max(1, Math.round(l));
    for (var j = 0; j < steps; j++) { line.pts.push([a[0] + (b[0] - a[0]) * j / steps, a[1] + (b[1] - a[1]) * j / steps]); line.dirs.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]); }
  }
  return line;
}

// B. Lost and found edges (Ayush, 8 Dec, to make the figure vaguer and part
// of the tower): a strand is not drawn all the way. Where it crosses a piece
// of steel, it drops out for a moment and the steel carries on instead; and
// it has a gap or two of its own, in a different place on every strand, so
// the edge comes and goes and the eye fills in the rest. Its ride along the
// steel is always drawn. Returns, for every point, whether it is drawn.
function lostAndFound(s, rode, members, home, chance, noGaps) {
  var keep = s.map(function () { return true; }), n = s.length;
  // where it crosses steel (other than the steel it rode along): only some
  // strands do this, so an edge thins where it crosses rather than vanishing
  var drops = chance.random() < LIMBS.drop;
  for (var i = rode; drops && i < n; i++) {
    for (var j = 0; j < members.length; j++) {
      if (members[j] === home) continue;
      if (toSegment(s[i], members[j].a, members[j].b) < CROSS) { keep[i] = false; break; }
    }
  }
  // and its own gaps
  var gaps = noGaps ? 0 : chance.int(GAPS[0], GAPS[1]), free = n - rode;
  for (var g = 0; g < gaps; g++) {
    var len = Math.round(free * chance.range(GAP[0], GAP[1])), at = rode + chance.int(0, Math.max(0, free - len));
    for (var t = at; t < at + len && t < n; t++) keep[t] = false;
  }
  return keep;
}

// a smooth curve from p, setting off in direction u, to line[j], arriving
// along the line's own direction there
function leadIn(p, u, line, j) {
  var e = line[j], f = line[Math.min(line.length - 1, j + 1)], g = line[Math.max(0, j - 1)];
  var L = Math.hypot(e[0] - p[0], e[1] - p[1]), ul = Math.hypot(u[0], u[1]) || 1;
  var tx = f[0] - g[0], ty = f[1] - g[1], tl = Math.hypot(tx, ty) || 1;
  var c1 = [p[0] + u[0] / ul * L / 3, p[1] + u[1] / ul * L / 3], c2 = [e[0] - tx / tl * L / 3, e[1] - ty / tl * L / 3];
  var pts = [];
  for (var i = 0; i <= 20; i++) {
    var t = i / 20, a = (1 - t) * (1 - t) * (1 - t), b = 3 * (1 - t) * (1 - t) * t, c = 3 * (1 - t) * t * t, d = t * t * t;
    pts.push([a * p[0] + b * c1[0] + c * c2[0] + d * e[0], a * p[1] + b * c1[1] + c * c2[1] + d * e[1]]);
  }
  return pts;
}

// Blending into the steel (Ayush, 8 Dec: the figure "seems to go through the
// steel instead of blending into it"). For every figure strand, limbs and
// head alike:
//   - where it runs close to a piece of steel and roughly along it, it is
//     drawn onto that steel, so it merges with it for a stretch and then
//     leaves again, instead of passing just beside it;
//   - the head's strands also drop out where they cross steel, as the
//     limbs' already do (lost and found), so the steel carries on through.
export function blendWithSteel(strands, tower, camera, chance) {
  var members = pageMembers(tower, camera);
  strands.forEach(function (s) {
    var from = s.rode || 0;
    for (var i = from + 1; i < s.length - 1; i++) {
      var p = s[i], tx = s[i + 1][0] - s[i - 1][0], ty = s[i + 1][1] - s[i - 1][1], tl = Math.hypot(tx, ty) || 1;
      var best = null, bd = SNAP;
      for (var m = 0; m < members.length; m++) {
        var q = members[m], dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], l = Math.hypot(dx, dy) || 1;
        if (Math.abs((tx * dx + ty * dy) / (tl * l)) < ALONG) continue;   // crossing, not running along
        var t = Math.max(0, Math.min(1, ((p[0] - q.a[0]) * dx + (p[1] - q.a[1]) * dy) / (l * l)));
        var fx = q.a[0] + dx * t, fy = q.a[1] + dy * t, d = Math.hypot(p[0] - fx, p[1] - fy);
        if (d < bd) { bd = d; best = [fx, fy]; }
      }
      if (best) { var w = Math.pow(1 - bd / SNAP, 1.5); p[0] += (best[0] - p[0]) * w; p[1] += (best[1] - p[1]) * w; }
    }
    if (!s.keep) s.keep = lostAndFound(s, 0, members, null, chance, true);   // the head: only where it crosses steel
  });
}

// the stretches of a strand that are drawn. A stretch that has come loose
// from the steel (not the first, which grows out of it) is only drawn if it
// is long enough to read as part of a limb: short loose scraps floating in
// the lattice were confusing (Ayush, 8 Dec: "these are best left out").
export function drawnRuns(s) {
  if (!s.keep) return [s];
  var runs = [], run = [], first = true;
  function close() {
    if (run.length > MIN_RUN && (first && s.keep[0] || length(run) >= LIMBS.scrap)) runs.push(run);
    if (run.length) first = false;
    run = [];
  }
  s.forEach(function (p, i) { if (s.keep[i]) run.push(p); else close(); });
  close();
  return runs;
}

function length(pts) {
  var d = 0;
  for (var i = 1; i < pts.length; i++) d += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return d;
}

// the ride: from a spot on the steel, along it towards where the limb
// starts, ending at the spot nearest the limb. Points about 1 mm apart.
// It sits a little to one side of the steel's centre line (by "side" mm),
// so the strands lie side by side in the bundle instead of all on one line
// (the plotter would go over the same line twenty times).
function rideIn(home, edge, length, side) {
  var a = home.a, b = home.b, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
  var ux = dx / L, uy = dy / L;
  // ride in the direction the limb sets off in, so the strand comes along the steel and turns into it
  var lx = edge[Math.min(edge.length - 1, 4)][0] - edge[0][0], ly = edge[Math.min(edge.length - 1, 4)][1] - edge[0][1];
  if (ux * lx + uy * ly < 0) { ux = -ux; uy = -uy; }
  // the more the steel lies across the limb, the shorter the ride, so the
  // strand leaves it almost at once instead of riding and then turning hard
  var ll = Math.hypot(lx, ly) || 1, along = Math.abs(ux * lx + uy * ly) / ll;
  length *= along * along;
  var f = home.t * L;                                       // how far along the steel the peel spot is
  var back = ux === dx / L ? Math.min(length, f) : Math.min(length, L - f);   // stay on this piece of steel
  var p = [home.p[0] - uy * side, home.p[1] + ux * side], from = [p[0] - ux * back, p[1] - uy * back], n = Math.max(1, Math.round(back)), pts = [];
  for (var i = 0; i <= n; i++) pts.push([from[0] + ux * back * i / n, from[1] + uy * back * i / n]);
  return pts;
}

// The steel a strand was taken out of: the whole line of steel it rides
// along, every piece of steel lying on that same straight line (a tower leg
// from the ground up, a brace from end to end). The strand is one of that
// line's strands, so all along it the bundle is one strand short: where the
// body takes many, the tower's outline almost disappears (Ayush, 8 Dec).
// (It was first taken only from the ride to the end of the one piece of
// steel; the long legs, built of many pieces, hardly thinned.) Points 1 mm apart.
function takenFrom(home, members) {
  // start from the piece it rides along, and keep adding pieces that carry
  // straight on from one already in (they share an end and point nearly the
  // same way), so a leg that bends slightly at the waist still counts as one
  // line. (Taking only pieces on one exact straight line stopped at the bend,
  // and the steel jumped from thin to full there.)
  var line = [home.m], grew = true;
  function dir(q) { var dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }
  function meets(p, q) { return [p.a, p.b].some(function (e) { return [q.a, q.b].some(function (f) { return Math.hypot(e[0] - f[0], e[1] - f[1]) < 0.5; }); }); }
  while (grew) {
    grew = false;
    members.forEach(function (q) {
      if (line.indexOf(q) >= 0) return;
      var dq = dir(q);
      if (line.some(function (p) { var dp = dir(p); return meets(p, q) && Math.abs(dp[0] * dq[0] + dp[1] * dq[1]) > STRAIGHT; })) { line.push(q); grew = true; }
    });
  }
  var pts = [];
  line.forEach(function (q) {
    var l = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), n = Math.max(1, Math.round(l));
    for (var i = 0; i <= n; i++) pts.push([q.a[0] + (q.b[0] - q.a[0]) * i / n, q.a[1] + (q.b[1] - q.a[1]) * i / n]);
  });
  return pts;
}

// every piece of steel as a line on the page
export function pageMembers(tower, camera) {
  return tower.members.map(function (m) { return { a: camera.project(m.a), b: camera.project(m.b) }; });
}

// the piece of steel nearest c, and the spot on it
// dir (optional): the way the limb sets off. A piece of steel lying across
// that way counts as if it were TURN mm further off, so a limb prefers to
// grow out of steel already heading its way. (Riding along a crossbar and
// then turning sharply down into the limb made a zigzag bump where the limb
// began: Ayush, 8 Dec, "it's the bumps again".)
var TURN = 0;   // off for now: at 10 it moved limbs off the tower legs, so the legs stopped thinning
function nearestMember(c, members, dir) {
  var best = null, bd = Infinity;
  members.forEach(function (q) {
    var dx = q.b[0] - q.a[0], dy = q.b[1] - q.a[1], l = dx * dx + dy * dy || 1;
    var t = Math.max(0, Math.min(1, ((c[0] - q.a[0]) * dx + (c[1] - q.a[1]) * dy) / l));
    var p = [q.a[0] + dx * t, q.a[1] + dy * t], d = Math.hypot(p[0] - c[0], p[1] - c[1]);
    if (dir) d += TURN * (1 - Math.abs(dx * dir[0] + dy * dir[1]) / Math.sqrt(l));
    if (d < bd) { bd = d; best = { a: q.a, b: q.b, t: t, p: p, m: q }; }
  });
  return best;
}

function toSegment(c, a, b) {
  var dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy || 1;
  var t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / l));
  return Math.hypot(c[0] - a[0] - dx * t, c[1] - a[1] - dy * t);
}

// points along every piece of steel, every few millimetres on the page
function steelPoints(tower, camera) {
  var pts = [];
  tower.members.forEach(function (m) {
    var a = camera.project(m.a), b = camera.project(m.b), n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (var k = 0; k <= n; k++) pts.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  });
  return pts;
}

function nearest(c, pts) {
  var best = pts[0], d = Infinity;
  pts.forEach(function (p) { var e = Math.hypot(p[0] - c[0], p[1] - c[1]); if (e < d) { d = e; best = p; } });
  return best;
}
