// ---------- the load ----------
// How busy Atlas is, 0 (its quietest moment) to 1 (its busiest). No
// randomness: it follows from the time dial and the ward alone.
//
// The city's day: one value for each hour, measured on the hour, copied from
// the "load" column of data/hourly-load.csv (Opensignal, 20 Indian cities).
// Quietest at 4 a.m., busiest at 10 p.m.
var CITY = [0.565, 0.35, 0.149, 0.045, 0.0, 0.083, 0.276, 0.448,
            0.565, 0.648, 0.686, 0.706, 0.727, 0.727, 0.749, 0.772,
            0.796, 0.821, 0.847, 0.875, 0.904, 0.966, 1.0, 0.772];

// Each ward's own day (Ayush, 8 Dec). Towers near homes, offices, stations
// and recreational spaces each have a differently shaped day (Wang et al. 2015,
// about 9,600 towers in Shanghai). These are their weekday curves, read hour
// by hour off the paper's Figure 6, each scaled so its busiest hour is 1.
// "mixed" is the paper's average tower, a mix of all four.
var KIND = {
  home:      [0.632, 0.428, 0.288, 0.188, 0.148, 0.214, 0.37, 0.459, 0.528, 0.589, 0.617, 0.617,
              0.618, 0.626, 0.644, 0.671, 0.738, 0.843, 0.909, 0.965, 0.997, 1.0, 0.985, 0.881],
  office:    [0.214, 0.152, 0.109, 0.08, 0.065, 0.09, 0.235, 0.568, 0.895, 0.987, 1.0, 0.996,
              0.983, 0.976, 0.971, 0.943, 0.851, 0.721, 0.521, 0.423, 0.387, 0.368, 0.34, 0.296],
  transport: [0.037, 0.025, 0.019, 0.018, 0.023, 0.126, 0.603, 0.981, 1.0, 0.822, 0.508, 0.399,
              0.405, 0.421, 0.466, 0.561, 0.768, 0.918, 0.916, 0.793, 0.508, 0.388, 0.297, 0.19],
  out:       [0.205, 0.151, 0.109, 0.084, 0.069, 0.102, 0.269, 0.463, 0.609, 0.806, 0.911, 0.926,
              0.933, 0.919, 0.923, 0.94, 0.969, 1.0, 0.998, 0.958, 0.838, 0.697, 0.521, 0.323],
  mixed:     [0.61, 0.411, 0.276, 0.181, 0.145, 0.206, 0.403, 0.637, 0.857, 0.963, 1.0, 0.998,
              0.997, 0.999, 0.999, 0.991, 0.963, 0.941, 0.945, 0.975, 0.984, 0.982, 0.948, 0.842]
};
import { PLACES } from "./wardplaces.js";   // [homes, offices, transport, out] mapped in each ward

// A ward with fewer places than this on OpenStreetMap is "barely mapped": we
// can't tell what kind of day it has, so it keeps the city's day.
export var MAPPED = 30;

function mean(v) { return v.reduce(function (a, b) { return a + b; }, 0) / v.length; }

// The ward's day, 24 values from 0 (its quietest hour) to 1 (its busiest).
// 1. Mix the four kinds of day in the ward's own proportions.
// 2. Start from the city's measured day and move it by however much that mix
//    differs from the paper's average tower: a ward like the average keeps
//    the city's day; a ward of offices gets busier at noon and quieter at night.
// 3. Stretch it so its quietest hour is 0 and its busiest is 1.
var days = {};
export function dayFor(ward) {
  if (days[ward]) return days[ward];
  var c = PLACES[ward] || [0, 0, 0, 0], total = c[0] + c[1] + c[2] + c[3];
  var share = { home: c[0] / total, office: c[1] / total, transport: c[2] / total, out: c[3] / total };
  var hours = CITY.slice(), mapped = total >= MAPPED;
  if (mapped) {
    var mix = CITY.map(function (_, h) {
      return share.home * KIND.home[h] + share.office * KIND.office[h] + share.transport * KIND.transport[h] + share.out * KIND.out[h];
    });
    var m = mean(mix), a = mean(KIND.mixed);
    hours = CITY.map(function (v, h) { return v + mix[h] / m - KIND.mixed[h] / a; });
    var lo = Math.min.apply(null, hours), hi = Math.max.apply(null, hours);
    hours = hours.map(function (v) { return (v - lo) / (hi - lo); });
  }
  var busiest = hours.indexOf(Math.max.apply(null, hours)), quietest = hours.indexOf(Math.min.apply(null, hours));
  return (days[ward] = { hours: hours, mapped: mapped, places: total, share: share, busiest: busiest, quietest: quietest });
}

// The load at any minute of the day, for a ward (no ward: the city's day).
// Between two hours it eases smoothly from one hour's value to the next (slow
// out, slow in). The minutes in between are filled in, not measured.
export function loadAt(minute, ward) {
  var day = ward == null ? CITY : dayFor(ward).hours;
  minute = ((Number(minute) || 0) % 1440 + 1440) % 1440;
  var h = Math.floor(minute / 60), f = (minute % 60) / 60;
  var a = day[h], b = day[(h + 1) % 24], ease = (1 - Math.cos(Math.PI * f)) / 2;
  return a + (b - a) * ease;
}
