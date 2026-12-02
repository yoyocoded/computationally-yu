// ---------- the load ----------
// How busy Atlas is, 0 (the quietest moment, 4 a.m.) to 1 (the busiest,
// 10 p.m.). No randomness: it follows from the time dial alone.
//
// One value for each hour, measured on the hour, copied from the "load"
// column of data/hourly-load.csv; data/SOURCES.md says where it comes from.
var LOAD = [0.565, 0.35, 0.149, 0.045, 0.0, 0.083, 0.276, 0.448,
            0.565, 0.648, 0.686, 0.706, 0.727, 0.727, 0.749, 0.772,
            0.796, 0.821, 0.847, 0.875, 0.904, 0.966, 1.0, 0.772];

// The load at any minute of the day. Between two hours it eases smoothly
// from one hour's value to the next (slow out, slow in), so the drawing
// changes gradually as the dial moves in fifteen-minute steps. The minutes
// in between are filled in, not measured.
export function loadAt(minute) {
  minute = ((Number(minute) || 0) % 1440 + 1440) % 1440;
  var h = Math.floor(minute / 60), f = (minute % 60) / 60;
  var a = LOAD[h], b = LOAD[(h + 1) % 24], ease = (1 - Math.cos(Math.PI * f)) / 2;
  return a + (b - a) * ease;
}
