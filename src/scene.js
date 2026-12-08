// ---------- the scene ----------
// The paper, the ink and the pen. One pen for everything: 0.25 mm, fine
// enough to keep the lattice crisp, thick enough that close strands merge
// into tone. The scene's own random stream picks the paper and ink colours
// (white ink on near-black paper, never quite the same twice) and how far
// apart the strands in a bundle sit.

export var PEN = 0.25;   // mm: every line in the drawing is this one pen

export function makeScene(chance) {
  return {
    paper: hsl(chance.range(0, 360), chance.range(0, 14), chance.range(4, 8)),
    ink: hsl(chance.range(0, 360), chance.range(0, 12), chance.range(88, 96)),
    gap: chance.range(0.3, 0.4)     // mm between the strands of one member
  };
}

// a colour from hue (0 to 360), saturation and lightness (0 to 100)
export function hsl(h, s, l) {
  s /= 100; l /= 100;
  var a = s * Math.min(l, 1 - l);
  function f(n) {
    var k = (n + h / 30) % 12, c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(255 * c).toString(16).padStart(2, "0");
  }
  return "#" + f(0) + f(8) + f(4);
}

// a colour t of the way from colour a to colour b (both "#rrggbb")
export function mix(a, b, t) {
  var out = "#";
  for (var i = 1; i < 7; i += 2) {
    var x = parseInt(a.substr(i, 2), 16), y = parseInt(b.substr(i, 2), 16);
    out += Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  }
  return out;
}
