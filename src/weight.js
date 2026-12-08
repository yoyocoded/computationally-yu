// ---------- the figure's line weight ----------
// There is no plotter (Ayush, 8 Dec), so a line can change weight along its
// length. The steel keeps its single fine pen (Ayush: "steel should not use
// weight"); only the figure's strands use it, in two ways he chose:
//
//   A. weight from the steel: a strand is as heavy as the steel while it
//      rides along it, then thins as it travels out into the body, down to a
//      hairline. So the figure grows out of the tower and fades into
//      vagueness the further it gets from the steel.
//   C. pressure: on top of that, each strand swells and eases off slowly
//      along its length, like a hand pressing and lifting, so its edge comes
//      and goes without hard gaps. Every strand presses differently.
//
// Each point of a strand gets its weight as a third number, [x, y, weight],
// which travels with the point when the strand is cut (head, gaps) and is
// used when it is drawn (strands.js, drawTapered).
//
// The randomness (the pressure) comes from the stream the strand was made with.

export var WEIGHT = {
  steel: 0.25,     // mm: the weight at the steel, the same as the steel's own strands
  hair: 0.06,      // mm: the finest it thins to, far out in the body
  fade: 35,        // mm along the strand: how quickly it thins (after this far, it's two thirds of the way to a hairline)
  press: 0.6,      // how much the pressure changes the weight (0 none, 1 down to nothing in places)
  waves: [2, 5],   // how many times it presses and eases off along its length
  peak: 2.4,       // strength: at the busiest hour the figure is drawn this much heavier than the steel (Ayush, 8 Dec:
                   // "at peak hours, the figure should have more strength than the tower"). At quiet hours, no heavier.
  reach: 2.5,      // and its weight carries this much further out into the body before thinning
  ramp: 10         // mm: how far from the steel that extra strength takes to build up
};

// rode: how many points at the start of the strand lie along the steel
// load: how busy the hour is, 0 to 1 (load.js)
export function weigh(s, rode, chance, load) {
  var W = WEIGHT, n = s.length;
  // strength grows with the load, gently at first and fastest near the peak
  var busy = Math.pow(load || 0, 2), strength = 1 + (W.peak - 1) * busy, fade = W.fade * (1 + (W.reach - 1) * busy);
  // C. the pressure: a few random knots along the strand, eased smoothly between
  var waves = chance.int(W.waves[0], W.waves[1]), knots = [];
  for (var k = 0; k <= waves; k++) knots.push(1 - W.press * chance.random());
  // depth: a strand on the far side of the body is drawn finer all along
  // (limbs.js sets s.faint: 0 for the nearest limb, more for the far ones)
  var depth = 1 - (s.faint || 0);
  var d = 0;
  for (var i = 0; i < n; i++) {
    if (i > rode) d += Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]);   // how far out from the steel it has come
    var away = W.hair + (W.steel - W.hair) * Math.exp(-d / fade);               // A
    // the extra strength builds up over the first few mm after the strand
    // leaves the steel: on the steel it matches the steel, so where it rides
    // it doesn't show as a bright bar (Ayush, 8 Dec: "it's the bumps again")
    var grow = Math.min(1, d / W.ramp), strong = 1 + (strength - 1) * grow * grow * (3 - 2 * grow);
    var f = i / (n - 1) * waves, j = Math.min(waves - 1, Math.floor(f)), u = f - j, e = u * u * (3 - 2 * u);
    var pressure = knots[j] * (1 - e) + knots[j + 1] * e;                           // C
    s[i][2] = Math.max(W.hair * 0.5, away * pressure) * depth * strong;
  }
  return s;
}
