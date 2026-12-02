// ---------- the camera ----------
// One fixed viewpoint for every ward (rule 2: "the work must always be from
// the same viewpoint"). Only the tower changes; the camera never moves.
//
// It is a simple pinhole camera, the way a photograph works. It stands on
// the ground near the tower at about a person's eye height, a little off to
// one side so the tower is seen slightly turned (as in the reference photo),
// and tilts up to look at it. Everything in 3D (the tower now, the figure
// later) goes through this same camera, so the figure's perspective always
// matches the steel. Straight lines stay straight; things further away come
// out smaller, so the legs come together as they rise, the cross-arms are
// seen from beneath, and the arm turned towards us looks longer than the
// one turned away.
//
// The tower is measured in drawing units: 10 units is about 1 metre.

var VIEW = {
  eye: 17,          // camera height above the ground: about 1.7 m, a person's eyes
  distance: 450,    // how far from the tower's centre it stands: about 45 m
  turn: 10,         // how far the tower is turned to the side, in degrees
  tilt: 34,         // how far the camera tips up from level, in degrees
  lens: 493,        // how strongly it magnifies (a longer lens = a bigger tower)
  centre: [0.448, 0.319]   // where the camera points, as a share of the page's width and height
};

export function makeCamera(page, view) {
  var V = view || VIEW;
  var t = V.tilt * Math.PI / 180, c = Math.cos(t), s = Math.sin(t);
  var r = V.turn * Math.PI / 180, rc = Math.cos(r), rs = Math.sin(r);
  var ox = page.width * V.centre[0], oy = page.height * V.centre[1];
  // the tower turned to the side: the left (minus) side swings towards us
  function turned(q) { return [q[0] * rc + q[2] * rs, q[1], q[2] * rc - q[0] * rs]; }
  // how far a point is in front of the camera, along the way it is looking
  function depth(q) { q = turned(q); return (q[1] - V.eye) * s - (q[2] - V.distance) * c; }
  return {
    // a 3D point [across, height, depth] to a point on the page, in mm
    project: function (q) {
      var d = depth(q); q = turned(q);
      var up = (q[1] - V.eye) * c + (q[2] - V.distance) * s;
      return [ox + V.lens * q[0] / d, oy - V.lens * up / d];
    },
    // how much bigger or smaller something at this point is drawn (1 at the
    // middle of the tower's foot; less the further away it is)
    scale: function (q) { return depth([0, 0, 0]) / depth(q); },
    // how far in front of the camera a point is (below 0: behind it)
    depth: depth
  };
}
