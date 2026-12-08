// ---------- the lattice tightens under load ----------
// (Ayush, 8 Dec: "the lattice pattern could be a really powerful visual".)
// The busier the hour, the more cross-bracing appears in the tower's
// panels, so the lattice grows denser as Atlas carries more. Each panel
// (four corners, from tower.js) can gain:
//   1: its missing diagonal, so a single zigzag becomes a full X
//   2: a bar across its middle, and an X in each half as well
// How many panels gain how much follows the load, with a little chance so
// the pattern is uneven, like bracing added where it was needed.
//
// The new members are braces like any other: they are bent with the body
// (bends.js) and drawn as the lattice.

export var LATTICE = {
  most: 2,       // the most a panel can gain (see above)
  spread: 0.6    // how uneven: each panel's level is load × most, ± this
};

export function tightenLattice(tower, load, chance) {
  var have = {};
  function key(a, b) { return [a, b].map(function (q) { return q.map(function (v) { return v.toFixed(2); }).join(","); }).sort().join("|"); }
  tower.members.forEach(function (m) { have[key(m.a, m.b)] = true; });
  function add(a, b, role) {
    var k = key(a, b);
    if (have[k]) return;
    have[k] = true;
    tower.members.push({ a: a, b: b, role: role, added: true });
  }
  function mid(a, b) { return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; }
  tower.panels.forEach(function (c) {
    var level = Math.round(load * LATTICE.most + chance.range(-LATTICE.spread, LATTICE.spread));
    if (level >= 1) { add(c[0], c[3], "brace"); add(c[1], c[2], "brace"); }
    if (level >= 2) {
      var m0 = mid(c[0], c[2]), m1 = mid(c[1], c[3]);
      add(m0, m1, "strut");
      add(c[0], m1, "brace"); add(c[1], m0, "brace");
      add(m0, c[3], "brace"); add(m1, c[2], "brace");
    }
  });
  return tower;
}
