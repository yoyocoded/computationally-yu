// ---------- the blend: where the steel meets the body ----------
// The body is never drawn in the work. It shows only through the steel. This
// part measures, for one member of the tower, how much of it the body touches.
// No randomness.
//
// Two measures, each from 0 (none of it) to 1 (all of it):
//   over     how much of the member lies over the body as the eye sees it,
//            from the camera, on the page
//   through  how much of it really passes through the body in 3D (steel
//            inside the flesh), which Ayush asked to be given priority
//
// Both are found the same way: walk along the member in small steps and count
// how many of the steps fall on the body.

var STEPS = 24;

export function measure(m, body, camera) {
  var over = 0, through = 0, steps = [];
  var page = flatBody(body, camera), flat = page.pieces, head = page.head;
  for (var i = 0; i < STEPS; i++) {
    var t = (i + 0.5) / STEPS;
    var q = [m.a[0] + (m.b[0] - m.a[0]) * t, m.a[1] + (m.b[1] - m.a[1]) * t, m.a[2] + (m.b[2] - m.a[2]) * t];
    // in 3D: is this point of the steel inside the flesh?
    var isThrough = inside(q, body.pieces, body.head) ? 1 : 0;
    // on the page: does it land on the body's shape?
    var isOver = inside(camera.project(q), flat, head) ? 1 : 0;
    through += isThrough; over += isOver;
    steps.push({ t: t, at: q, over: isOver, through: isThrough });
  }
  return { over: over / STEPS, through: through / STEPS, steps: steps };
}

// How far a member's bundle swells at each point along it, from what
// measure() found: weighted (through counts for more than over), then
// smoothed with its neighbours so the bundle opens and closes gradually
// instead of jumping. Returns [{ t, s }] from one end (t = 0) to the other
// (t = 1); s is 0 where the body doesn't touch the member.
export function swell(touch, wOver, wThrough) {
  var raw = touch.steps.map(function (p) { return wOver * p.over + wThrough * p.through; });
  var out = [{ t: 0, s: 0 }];
  raw.forEach(function (v, i) {
    var sum = 0, n = 0;
    for (var k = i - 2; k <= i + 2; k++) { sum += k >= 0 && k < raw.length ? raw[k] : 0; n++; }
    out.push({ t: touch.steps[i].t, s: sum / n });
  });
  out.push({ t: 1, s: 0 });
  return out;
}

// the body as it lands on the page: the same pieces and head, in millimetres
export function flatBody(body, camera) {
  return {
    pieces: body.pieces.map(function (p) { return { a: camera.project(p.a), b: camera.project(p.b), ra: onPage(p.a, p.ra, camera), rb: onPage(p.b, p.rb, camera) }; }),
    head: { at: camera.project(body.head.at), r: onPage(body.head.at, body.head.r, camera) }
  };
}

// is a point inside any piece (a tube, round at both ends, thicker at one end) or the head?
// works the same for 3D points and for points on the page
export function inside(q, pieces, head) {
  if (dist(q, head.at) < head.r) return true;
  return pieces.some(function (p) {
    var ab = sub(p.b, p.a), len2 = dot(ab, ab) || 1;
    var t = Math.max(0, Math.min(1, dot(sub(q, p.a), ab) / len2));
    var nearest = p.a.map(function (v, k) { return v + ab[k] * t; });
    return dist(q, nearest) < p.ra + (p.rb - p.ra) * t;
  });
}

// how thick a thickness r at a point comes out on the page
function onPage(q, r, camera) {
  var c = camera.project(q), e = camera.project([q[0] + r, q[1], q[2]]);
  return Math.hypot(e[0] - c[0], e[1] - c[1]);
}

// small helpers that work for points with two or three numbers
function sub(a, b) { return a.map(function (v, k) { return v - b[k]; }); }
function dot(a, b) { return a.reduce(function (s, v, k) { return s + v * b[k]; }, 0); }
function dist(a, b) { return Math.sqrt(dot(sub(a, b), sub(a, b))); }
