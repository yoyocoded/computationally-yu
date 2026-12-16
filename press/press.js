// The press: controls built from config/params.json, a live preview, the
// ward's day along the bottom, a contact sheet, and downloads. Your rules
// live in src/system.js and your dials in config/params.json.
// Redesigned 8 Dec (Ayush): the drawing first, the day as a timeline you
// can play, the dials in a drawer in groups, a tower control panel's look.
import { render, defaults, fileName } from "./core.js";
import { placeFor, dayFor } from "../src/system.js";
import { loadAt } from "../src/load.js";
import { TRAFFIC } from "../src/traffic.js";
import { NOISE } from "../src/noise.js";
import { AREAS } from "../src/wardareas.js";   // neighbourhood names, so "Whitefield" finds its ward

var $ = function (id) { return document.getElementById(id); };
var config, values, seed, sheetStart = 1, timer, group = "Place", playing = null;
var timeParam;   // the dial of type "time": it lives on the timeline, not in the drawer

// ---------- the link carries the drawing ----------
function readHash() {
  var h = new URLSearchParams(location.hash.slice(1)), v = {};
  h.forEach(function (val, key) { v[key] = val; });
  return v;
}
function coerce(p, raw) {
  if (p.type === "toggle") return raw === true || raw === "true" || raw === "1";
  if (p.type === "range" || p.type === "number") { var n = parseFloat(raw); return isNaN(n) ? p.value : n; }
  if (p.type === "time") {                       // minutes after midnight, from the slider or "HH:MM"
    if (/^\d{1,2}:\d{2}/.test(String(raw))) { var t = String(raw).split(":"); return (+t[0]) * 60 + (+t[1]); }
    var m = parseFloat(raw); return isNaN(m) ? p.value : m;
  }
  return raw;
}
function writeHash() {
  var h = new URLSearchParams();
  h.set("seed", seed);
  config.params.forEach(function (p) { if (String(values[p.key]) !== String(p.value)) h.set(p.key, values[p.key]); });
  history.replaceState(null, "", "#" + h.toString());
}

// ---------- clock ----------
function hhmm(minute) {
  minute = ((Math.round(minute) % 1440) + 1440) % 1440;
  return String(Math.floor(minute / 60)).padStart(2, "0") + ":" + String(minute % 60).padStart(2, "0");
}
function clock(minute) { var t = hhmm(minute); return t[0] === "0" ? t.slice(1) : t; }
function now() { return timeParam ? values[timeParam.key] : 0; }

// ---------- the dials, in groups, in the drawer ----------
function control(p) {
  var wrap = document.createElement("div"); wrap.className = "param"; wrap.dataset.group = p.group || "More";
  var id = "p-" + p.key, v = values[p.key], html = "";
  var unit = /\((.*)\)\s*$/.exec(p.label || ""), name = (p.label || p.key).replace(/\s*\(.*\)\s*$/, "");
  var show = function (x) { return x + (unit ? (unit[1] === "%" ? "%" : unit[1] === "mm" ? " mm" : unit[1].indexOf("×") === 0 ? "×" : "") : ""); };
  var lab = '<label for="' + id + '"><span>' + name + "</span><b>" + (p.type === "range" || p.type === "number" ? show(v) : "") + "</b>";
  if (p.type === "range") {
    html = lab + '</label><div class="row"><input type="range" id="' + id + '" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 1) + '" value="' + v + '"><input type="number" aria-label="' + name + ' value" min="' + p.min + '" max="' + p.max + '" step="' + (p.step || 1) + '" value="' + v + '"></div>';
  } else if (p.type === "number") {
    html = lab + '</label><div class="row"><input type="number" id="' + id + '" value="' + v + '"' + (p.min != null ? ' min="' + p.min + '"' : "") + (p.max != null ? ' max="' + p.max + '"' : "") + ' step="' + (p.step || 1) + '"></div>';
  } else if (p.type === "toggle") {
    html = lab + '<input type="checkbox" id="' + id + '"' + (v ? " checked" : "") + "></label>";
  } else if (p.type === "select") {
    html = lab + '</label><div class="row"><select id="' + id + '">' + (p.options || []).map(function (o) { return "<option" + (o === v ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>";
  } else if (p.type === "color") {
    html = lab + '<input type="color" id="' + id + '" value="' + v + '"></label>';
  } else {
    html = lab + '</label><div class="row"><input type="text" id="' + id + '" value="' + String(v).replace(/"/g, "&quot;") + '"></div>';
  }
  if (p.reason) html += '<p class="reason">' + p.reason + "</p>";
  wrap.innerHTML = html;
  var inputs = wrap.querySelectorAll("input, select"), badge = wrap.querySelector("label b");
  inputs.forEach(function (inp) {
    inp.addEventListener("input", function () {
      values[p.key] = coerce(p, inp.type === "checkbox" ? inp.checked : inp.value);
      inputs.forEach(function (o) { if (o !== inp && o.type !== "checkbox") o.value = values[p.key]; });
      if (badge && (p.type === "range" || p.type === "number")) badge.textContent = show(values[p.key]);
      schedule();
    });
  });
  return wrap;
}
function buildControls() {
  var box = $("params"); box.innerHTML = "";
  var groups = ["Place"];
  config.params.forEach(function (p) {
    if (p.type === "time") { timeParam = p; return; }
    var g = p.group || "More"; if (groups.indexOf(g) < 0) groups.push(g);
    box.appendChild(control(p));
  });
  $("gtabs").innerHTML = groups.map(function (g) { return '<button type="button" role="tab" data-g="' + g + '">' + g + "</button>"; }).join("");
  $("gtabs").querySelectorAll("button").forEach(function (b) { b.addEventListener("click", function () { showGroup(b.dataset.g); }); });
  if (groups.indexOf(group) < 0) group = "Place";
  showGroup(group);
  $("timeline").hidden = !timeParam;
}
function showGroup(g) {
  group = g;
  $("gtabs").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.g === g ? "true" : "false"); });
  document.querySelectorAll("#drawer [data-group]").forEach(function (el) { el.hidden = el.dataset.group !== g; });
}

// ---------- render ----------
function schedule() { clearTimeout(timer); timer = setTimeout(draw, 30); }
function draw() {
  var t0 = performance.now(), r;
  try { r = render(config, values, seed); }
  catch (e) { $("stage").innerHTML = '<p class="status">The system stopped with an error: ' + e.message + "</p>"; console.error(e); return; }
  $("stage").innerHTML = r.svg;
  var ms = Math.round(performance.now() - t0);
  $("status").textContent = "seed " + seed + " · " + r.count + " marks · " + r.page.width + " × " + r.page.height + " mm · " + ms + " ms";
  $("seed").value = seed;
  side(); timeline();
  writeHash();
  return ms;
}

// ---------- the left side: where, when, and what Atlas is carrying ----------
function side() {
  var place = placeFor(seed), m = now(), load = loadAt(m, place.ward), d = dayFor(place.ward);
  var where = $("where"); where.textContent = place.name; where.style.fontSize = "";
  for (var f = 40; f > 16 && where.scrollWidth > where.clientWidth; f--) where.style.fontSize = f + "px";   // the name always fits on one line
  $("when").innerHTML = "Ward " + place.ward + " · Bengaluru · <b>" + clock(m) + "</b>";
  $("where-float").innerHTML = place.name.replace(/</g, "&lt;") + "<span>WARD " + place.ward + " · BENGALURU · " + clock(m) + "</span>";
  $("day").innerHTML = dayNote(place);
  $("ward").value = place.name; $("ward-no").textContent = place.ward;

  // the same sums the drawing makes (traffic.js, noise.js); the sky may fit a few fewer
  var connected = Math.round(place.people * (0.2 + 0.8 * load));
  var marks = Math.round(connected / TRAFFIC.per), dropped = values.dropped || 0;
  var knots = Math.min(marks, Math.round(marks * dropped / 100 * NOISE.times));
  $("readout").innerHTML = [
    ["Connected now", connected.toLocaleString("en-IN"), "of " + place.people.toLocaleString("en-IN") + " at its busiest"],
    ["Stars in the sky", (marks - knots).toLocaleString("en-IN"), "one for every " + TRAFFIC.per + " people"],
    ["Dropped calls", dropped + "%", knots + (knots === 1 ? " star" : " stars") + " broken into noise", dropped >= 2],
    ["Load", Math.round(load * 100) + "%", d.mapped ? "of this ward's busiest hour" : "of the city's busiest hour"]
  ].map(function (r) { return "<div><dt>" + r[0] + '</dt><dd class="' + (r[3] ? "warn" : "") + '">' + r[1] + "<small>" + r[2] + "</small></dd></div>"; }).join("");
}
// where this ward's day comes from (Ayush, 8 Dec)
function dayNote(place) {
  var d = dayFor(place.ward), pc = function (x) { return Math.round(x * 100) + "%"; };
  if (!d.mapped) return "<b>Barely mapped.</b> Only " + d.places + (d.places === 1 ? " place" : " places") +
    " in this ward " + (d.places === 1 ? "is" : "are") + " on OpenStreetMap, the volunteer map Atlas reads to learn what a ward is made of," +
    " so it can't tell with accuracy what a typical day in this ward looks like. It follows the city's average day instead: quietest at 4:00, busiest at 22:00.";
  return "<b>Its own day:</b> quietest at " + clock(d.quietest * 60) + ", busiest at " + clock(d.busiest * 60) +
    ". Read from the " + d.places.toLocaleString("en-IN") + " places mapped here: " + pc(d.share.home) + " homes, " + pc(d.share.office) +
    " offices, " + pc(d.share.out) + " shops and recreational spaces" + (d.share.transport >= 0.005 ? ", " + pc(d.share.transport) + " stations" : "") + ".";
}

// ---------- the day along the bottom ----------
function timeline() {
  if (!timeParam) return;
  var place = placeFor(seed), d = dayFor(place.ward), m = now(), W = 1000, top = 14, h = 44, base = top + h;
  var y = function (v) { return (base - v * h).toFixed(1); }, x = function (mm) { return (mm / 1440 * W).toFixed(1); };
  var path = "";
  for (var t = 0; t <= 1440; t += 10) path += (t ? "L" : "M") + x(t) + "," + y(loadAt(t, place.ward));
  var s = '<line x1="0" x2="' + W + '" y1="' + base + '" y2="' + base + '" stroke="#23262c" vector-effect="non-scaling-stroke"/>' +
    '<path d="' + path + " L" + W + "," + base + " L0," + base + ' Z" fill="#a9c4e8" fill-opacity=".06"/>' +
    '<path d="' + path + '" fill="none" stroke="#e3e8ee" stroke-opacity=".55" stroke-width="1.5" vector-effect="non-scaling-stroke"/>';
  for (var hr = 0; hr <= 24; hr++) {
    var big = hr % 6 === 0;
    s += '<line x1="' + x(hr * 60) + '" x2="' + x(hr * 60) + '" y1="' + (big ? base - 4 : base) + '" y2="' + (base + 4) + '" stroke="#5f6771" vector-effect="non-scaling-stroke"/>';
  }
  var mark = function (mm, label, anchorEnd) {
    return '<line x1="' + x(mm) + '" x2="' + x(mm) + '" y1="' + top + '" y2="' + base + '" stroke="#a9c4e8" stroke-opacity=".7" stroke-dasharray="2 3" vector-effect="non-scaling-stroke"/>';
  };
  s += mark(d.quietest * 60) + mark(d.busiest * 60);
  s += '<line class="head" x1="' + x(m) + '" x2="' + x(m) + '" y1="2" y2="' + (base + 4) + '" stroke="#e3e8ee" stroke-width="2" vector-effect="non-scaling-stroke"/>';
  $("track").innerHTML = s;
  // labels as HTML, so the stretched drawing doesn't squash the letters
  var track = $("track").parentNode, old = track.querySelectorAll(".lbl"); old.forEach(function (o) { o.remove(); });
  var label = function (mm, text, cls) {
    var el = document.createElement("span"); el.className = "lbl " + (cls || ""); el.textContent = text;
    el.style.left = (mm / 1440 * 100) + "%"; track.appendChild(el); return el;
  };
  [0, 6, 12, 18].forEach(function (hr) { label(hr * 60, hr + ":00", "hour"); }); label(1440, "0:00", "hour end");
  label(d.quietest * 60, clock(d.quietest * 60) + " quietest", "moment");
  var busy = label(d.busiest * 60, clock(d.busiest * 60) + " busiest", "moment" + (d.busiest >= 20 ? " left" : ""));
  // on a narrow screen the label can run off the right edge: then it sits to the left of its line instead
  var fit = function () { if (busy.getBoundingClientRect().right > track.getBoundingClientRect().right) busy.classList.add("left"); };
  fit(); if (document.fonts) document.fonts.ready.then(fit);   // check again once the typeface has loaded
  var dot = document.createElement("span"); dot.className = "lbl dot";
  dot.style.left = (m / 1440 * 100) + "%"; dot.style.top = (base - loadAt(m, place.ward) * h) / 76 * 100 + "%"; track.appendChild(dot);

  $("scrub").value = m; $("clock").value = hhmm(m);
  var hour = Math.round(m / 60) % 24, note = $("clock-note");
  note.textContent = Math.abs(m - d.busiest * 60) < 30 ? "busiest" : Math.abs(m - d.quietest * 60) < 30 ? "quietest" : "";
  note.className = note.textContent === "busiest" ? "busy" : "";
}
function setTime(m) { values[timeParam.key] = ((Math.round(m) % 1440) + 1440) % 1440; schedule(); }

// play the day: a quarter of an hour at a time, as fast as the drawing allows
function play() {
  if (playing) { stop(); return; }
  $("play").textContent = "❚❚"; $("play").setAttribute("aria-label", "Pause the day");
  playing = true;
  (function step() {
    if (!playing) return;
    values[timeParam.key] = (Math.floor(now() / 15) * 15 + 15) % 1440;
    var ms = draw() || 0;
    playing = setTimeout(step, Math.max(60, 120 - ms));
  })();
}
function stop() {
  clearTimeout(playing); playing = null;
  $("play").textContent = "▶"; $("play").setAttribute("aria-label", "Play the day");
}

// every dial to a random value along its range (and a random seed)
function randomiseAll() {
  config.params.forEach(function (p) {
    if (p.type !== "range" && p.type !== "number" && p.type !== "time") return;
    if (p.min == null || p.max == null) return;
    var step = p.step || 1, n = Math.floor((p.max - p.min) / step);
    values[p.key] = +(p.min + step * Math.floor(Math.random() * (n + 1))).toFixed(6) % (p.type === "time" ? 1440 : Infinity);
  });
  buildControls();
  setSeed(1 + Math.floor(Math.random() * 99999));
}

function setSeed(s) { $("ward-hint").textContent = ""; seed = String(s); draw(); if (!$("tab-sheet").hidden) sheet(); }

// ---------- downloads ----------
function save(blob, name) {
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
}
// The caption: the place and the time, small and grey in the bottom-left
// corner, sized to read at card size. Ticked or not in the Download menu.
function caption(svg, pg) {
  if (!$("caption").checked) return svg;
  var words = placeFor(seed).name + " \u00b7 " + clock(now());
  words = words.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  var t = '<text x="' + pg.margin + '" y="' + (pg.height - pg.margin * 0.55) + '" font-family="IBM Plex Mono, Consolas, monospace" font-size="9" letter-spacing="0.4" fill="#8f8f8f">' + words + "</text>";
  var end = svg.lastIndexOf("</svg>");
  return svg.slice(0, end) + t + "\n" + svg.slice(end);
}
// The file's name: the press's usual name, plus the time drawn
function downloadName() { return fileName(config, values, seed, 1) + "_time-" + hhmm(now()).replace(":", ""); }
function downloadSVG() {
  var r = render(config, values, seed);
  save(new Blob([caption(r.plotSVG, r.page)], { type: "image/svg+xml" }), downloadName() + ".svg");
}
// Write the resolution into the PNG (its pHYs chunk), so print software reads it as 300 PPI and not 72
var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(bytes) { var c = 0xffffffff; for (var i = 0; i < bytes.length; i++) c = CRC[(c ^ bytes[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function withPPI(blob, ppi, done) {
  blob.arrayBuffer().then(function (buf) {
    var png = new Uint8Array(buf), ppm = Math.round(ppi / 0.0254);
    var chunk = new Uint8Array(21), v = new DataView(chunk.buffer);
    v.setUint32(0, 9); chunk.set([112, 72, 89, 115], 4);          // length 9, "pHYs"
    v.setUint32(8, ppm); v.setUint32(12, ppm); chunk[16] = 1;       // pixels per metre, both ways
    v.setUint32(17, crc32(chunk.subarray(4, 17)));
    var out = new Uint8Array(png.length + 21);
    out.set(png.subarray(0, 33)); out.set(chunk, 33); out.set(png.subarray(33), 54);   // straight after the header
    done(new Blob([out], { type: "image/png" }));
  });
}
function downloadPNG() {
  var r = render(config, values, seed), ppi = +$("ppi").value;
  var w = Math.round(r.page.width / 25.4 * ppi), h = Math.round(r.page.height / 25.4 * ppi);
  if (w * h > 60e6 && !confirm("That's " + Math.round(w * h / 1e6) + " megapixels and may take a while. Continue?")) return;
  var btn = $("dl-png"), old = btn.innerHTML; btn.textContent = "Rendering…";
  var img = new Image(), url = URL.createObjectURL(new Blob([caption(r.svg, r.page)], { type: "image/svg+xml" }));
  img.onload = function () {
    var c = document.createElement("canvas"); c.width = w; c.height = h;
    var cx = c.getContext("2d"); cx.drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
    c.toBlob(function (b) { btn.innerHTML = old; if (b) withPPI(b, ppi, function (f) { save(f, downloadName() + "_" + ppi + "ppi.png"); }); else alert("This browser couldn't make an image that large. Try a lower resolution."); }, "image/png");
  };
  img.onerror = function () { btn.innerHTML = old; alert("Couldn't render the PNG."); };
  img.src = url;
}

// ---------- sheet: twenty wards at the same moment ----------
function sheet() {
  var grid = $("grid"); grid.innerHTML = "";
  for (var i = 0; i < 20; i++) {
    (function (s) {
      var b = document.createElement("button"); b.type = "button";
      var place = placeFor(s), name = String(place.name).replace(/</g, "&lt;");
      try { b.innerHTML = render(config, values, s).svg + "<small><b>" + name + "</b>Ward " + place.ward + " · " + clock(now()) + "</small>"; }
      catch (e) { b.textContent = "seed " + s + ": error"; }
      b.addEventListener("click", function () { tab("press"); setSeed(s); });
      grid.appendChild(b);
    })(sheetStart + i);
  }
}

// ---------- about ----------
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function md(text) {
  var out = [], list = false;
  esc(text).split(/\n/).forEach(function (line) {
    var l = line.trim();
    var inline = function (s) { return s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\*(.+?)\*/g, "<i>$1</i>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>'); };
    if (/^- /.test(l)) { if (!list) { out.push("<ul>"); list = true; } out.push("<li>" + inline(l.slice(2)) + "</li>"); return; }
    if (list) { out.push("</ul>"); list = false; }
    if (/^#{1,6} /.test(l)) return; // headings in the file are replaced by the page's own
    if (/^<!--/.test(l) || !l) { out.push(""); return; }
    out.push("<p>" + inline(l) + "</p>");
  });
  if (list) out.push("</ul>");
  return out.join("\n").replace(/<\/p>\n<p>/g, "</p><p>");
}
function repoURL() {
  if (config.repository) return config.repository;
  var host = location.hostname, path = location.pathname.split("/").filter(Boolean);
  if (/\.github\.io$/.test(host)) return "https://github.com/" + host.split(".")[0] + "/" + (path[0] || host);
  return null;
}
function about() {
  var a = $("about"), repo = repoURL();
  var rows = config.params.map(function (p) { return "<tr><td>" + esc(p.group || "") + "</td><td>" + esc(p.label || p.key) + "</td><td>" + (p.type === "range" ? esc(p.min + "–" + p.max) : p.type === "time" ? "0:00–0:00" : esc(p.type)) + "</td><td>" + esc(p.reason || "") + "</td></tr>"; }).join("");
  a.innerHTML = "<h1>" + esc(config.identity || "") + "</h1><p>" + esc(config.title || "") + "</p><h2>Manifesto</h2><div class=\"manifesto\" id=\"manifesto\">…</div><h2>The dials</h2><table><thead><tr><th>Group</th><th>Dial</th><th>Range</th><th>The identity's reason</th></tr></thead><tbody>" + rows + "</tbody></table><h2>How it's made</h2><div id=\"process\">…</div>" +
    '<p class="credit">A generative press · Computationally Yours · Srishti Manipal Institute · Interim 2026' + (repo ? ' · <a href="' + repo + '">Repository</a>' : "") + "</p>";
  fetch("manifesto.md", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { $("manifesto").innerHTML = md(t) || "<p>Not written yet.</p>"; });
  fetch("process.md", { cache: "no-store" }).then(function (r) { return r.ok ? r.text() : ""; }).then(function (t) { $("process").innerHTML = md(t) || "<p>Not written yet.</p>"; });
}

// ---------- tabs, drawer, present, menu ----------
function tab(name) {
  document.querySelectorAll(".tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.tab === name ? "true" : "false"); });
  ["press", "sheet", "about"].forEach(function (t) { $("tab-" + t).hidden = t !== name; });
  $("timeline").hidden = !timeParam || name !== "press";   // the time is set in the press; the sheet uses it
  if (name !== "press") stop();
  if (name === "sheet") sheet();
  if (name === "about") about();
}
function adjust(open) {
  open = open == null ? !$("drawer").classList.contains("open") : open;
  $("drawer").classList.toggle("open", open); $("adjust").classList.toggle("on", open);
  $("adjust").setAttribute("aria-expanded", open ? "true" : "false");
}
function present(on) {
  on = on == null ? !document.body.classList.contains("presenting") : on;
  document.body.classList.toggle("presenting", on);
  if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
  if (!on && document.fullscreenElement) document.exitFullscreen().catch(function () {});
}
function menu(open) {
  open = open == null ? $("download-menu").hidden : open;
  $("download-menu").hidden = !open; $("download").setAttribute("aria-expanded", open ? "true" : "false");
}

// ---------- start ----------
fetch("config/params.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(function (c) {
  config = c; config.params = config.params || [];
  values = defaults(config);
  var h = readHash();
  config.params.forEach(function (p) { if (h[p.key] != null) values[p.key] = coerce(p, h[p.key]); });
  seed = String(h.seed || config.seed || 1);
  $("identity").textContent = config.identity || "Untitled identity";
  document.title = (config.identity || "Press") + " · " + (config.title || "Computationally Yours");
  // the ward search: every ward by name, and every neighbourhood by the ward it is in
  var list = "", lookup = [];
  for (var w = 1; w <= 198; w++) {
    var pl = placeFor(w); lookup.push([pl.name.toLowerCase(), w]);
    list += '<option value="' + esc(pl.name) + '" label="' + esc(pl.name) + " · ward " + w + '"></option>';
    (AREAS[w] || []).forEach(function (a) {
      if (a.toLowerCase() === pl.name.toLowerCase()) return;
      lookup.push([a.toLowerCase(), w]);
      list += '<option value="' + esc(a) + '" label="' + esc(a) + " · in " + esc(pl.name) + ", ward " + w + '"></option>';
    });
  }
  $("wards").innerHTML = list;
  buildControls(); draw();
  if (h.adjust) adjust(true);

  $("ward").addEventListener("change", function () {
    var q = $("ward").value.trim().toLowerCase(), n = parseInt(q, 10);
    if (!isNaN(n) && n >= 1 && n <= 198) { $("ward-hint").textContent = ""; return setSeed(n); }
    var found = function (i) {   // say where a neighbourhood is, then draw its ward
      var w = lookup[i][1], name = placeFor(w).name;
      var typed = $("ward").value.trim();
      setSeed(w);   // (this clears the old hint)
      $("ward-hint").textContent = lookup[i][0] === name.toLowerCase() ? "" : typed + " is in " + name + ", ward " + w + ".";
    };
    for (var i = 0; i < lookup.length; i++) if (lookup[i][0] === q) return found(i);
    for (i = 0; i < lookup.length; i++) if (q && lookup[i][0].indexOf(q) >= 0) return found(i);
    $("ward").value = placeFor(seed).name;
  });
  $("ward").addEventListener("focus", function () { $("ward").select(); });
  $("seed").addEventListener("change", function () { setSeed($("seed").value.trim() || "1"); });
  $("seed-prev").addEventListener("click", function () { var n = parseInt(seed, 10); setSeed(isNaN(n) ? 1 : Math.max(1, n - 1)); });
  $("seed-next").addEventListener("click", function () { var n = parseInt(seed, 10); setSeed(isNaN(n) ? 1 : n + 1); });
  $("seed-rand").addEventListener("click", function () { setSeed(1 + Math.floor(Math.random() * 99999)); });
  $("rand-all").addEventListener("click", randomiseAll);
  $("reset").addEventListener("click", function () { stop(); values = defaults(config); buildControls(); draw(); });
  $("scrub").addEventListener("input", function () { stop(); setTime(+$("scrub").value); });
  $("clock").addEventListener("change", function () { if ($("clock").value) { stop(); setTime(coerce(timeParam, $("clock").value)); } });
  $("play").addEventListener("click", play);
  $("adjust").addEventListener("click", function () { adjust(); });
  $("present").addEventListener("click", function () { present(); });
  $("download").addEventListener("click", function (e) { e.stopPropagation(); menu(); });
  document.addEventListener("click", function (e) { if (!e.target.closest(".menu")) menu(false); });
  $("dl-svg").addEventListener("click", function () { menu(false); downloadSVG(); });
  $("dl-png").addEventListener("click", function () { downloadPNG(); });
  $("copy-link").addEventListener("click", function () {
    var b = this, old = b.innerHTML;
    navigator.clipboard && navigator.clipboard.writeText(location.href).then(function () { b.textContent = "Copied"; setTimeout(function () { b.innerHTML = old; }, 1500); });
  });
  $("sheet-prev").addEventListener("click", function () { sheetStart = Math.max(1, sheetStart - 20); sheet(); });
  $("sheet-next").addEventListener("click", function () { sheetStart += 20; sheet(); });
  document.querySelectorAll(".tabs button").forEach(function (b) { b.addEventListener("click", function () { tab(b.dataset.tab); }); });
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) present(false); });
  window.addEventListener("resize", function () { side(); });
  document.addEventListener("keydown", function (e) {
    if (e.target.matches("input, select, textarea")) return;
    if (e.key === "Escape") { present(false); menu(false); }
    if (e.key === "ArrowRight") $("seed-next").click();
    if (e.key === "ArrowLeft") $("seed-prev").click();
    if (e.key === " " && timeParam) { e.preventDefault(); play(); }
  });
}).catch(function (e) {
  $("stage").innerHTML = '<p class="status">Couldn\'t load config/params.json: ' + e.message + ". Open the press through a local web server (say \"preview\").</p>";
});
