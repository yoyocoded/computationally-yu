// ATLAS UNDER LOAD · the rules Atlas's work obeys.
//
// Steps 3 and 4 of the plan: the ordinary tower, with every member drawn as a
// bundle of very thin strands. The busier the hour, the more strands, so a
// member looks thicker without any line getting thicker. Some strands stray
// from the tower's path and bend towards a hidden human figure standing
// unevenly inside the tower. At busy hours loose strokes come away
// altogether: the outages. The figure is never
// drawn itself: it only appears where enough strands have strayed towards it.
// Four wires hang from the tower, and the figure's arms reach out along them.
//
//   pen    draws in millimetres
//   p      the dials from config/params.json
//   chance seeded randomness (never Math.random)
//   page   { width, height, margin } in millimetres

var INK = "#f2efe6";   // white ink on black paper
var WARN = "#d9863a";  // amber: outages while dropped calls stay within the regulator's 2%
var FAIL = "#d23c32";  // red: outages past the 2% limit, when Atlas is failing
var LIMIT = 2;         // TRAI's benchmark for dropped calls, %
var LIVE = "#f2c230";  // yellow: a person in the ward using data right now
var IDLE = "#6d6858";  // muted: a person in the ward who isn't
var PER_DOT = 25;      // people for each dot

// ---------- the angle ----------
// Atlas seen face on from the ground, looking up a little: the top of the
// tower narrows away, and the line it carries runs across the page, coming
// in from the left and running away into the distance to the right, where
// every wire meets at one vanishing point.
// Set ANGLE to false to go back to the straight-on view.
var ANGLE = true;
var CAM_FROM = [[110, 70], [310, 70], [310, 550], [110, 550]];   // a box around the tower, straight on
var CAM_TO   = [[80, 64], [248, 64], [272, 556], [56, 556]];     // the same box, seen from below, a little left of centre
var TOWARDS  = [-420, 40];     // where the wires come in from, off the left
var VANISH   = [396, 372];     // where the line vanishes, on the page near the right edge
var STRAND = 0.25;   // every line is the same pen, 0.25 mm, so close strands merge into tone
var GAP = 0.35;      // distance between strands in a bundle (mm)
var HAIRLINE = 0.2;  // a quiet member is one single strand: Atlas is never empty (rule 1)
var REACH = 80;      // a stray strand can bend at most this far (mm) towards the figure

// ---------- where Atlas stands: the seed decides ----------
// Bengaluru's 198 BBMP wards, [ward number, name, people per km², population], 2011 Census.
// Copied from data/bbmp-wards-2011.csv; data/SOURCES.md says where it comes from.
// Seed 1 stands Atlas in ward 1, seed 2 in ward 2, and so on; seed 199 starts again.
var WARDS = [
  [1, "Kempegowda Ward", 3182, 34783], [2, "Chowdeshwari Ward", 5635, 36602], [3, "Attur", 6606, 58129],
  [4, "Yelahanka Satellite Town", 9224, 41986], [5, "Jakkur", 2215, 52025], [6, "Thanisandra", 7161, 71855],
  [7, "Byatarayanapura", 7198, 72154], [8, "Kodigehalli", 12369, 47546], [9, "Vidyaranyapura", 5753, 57195],
  [10, "Doddabommasandra", 8673, 36396], [11, "Kuvempunagar", 5207, 37128], [12, "Shettyhalli", 7521, 61071],
  [13, "Mallasandra", 31753, 41482], [14, "Bagalagunte", 15203, 65113], [15, "T. Dasarahalli", 37474, 33042],
  [16, "Jalahalli", 7354, 37959], [17, "J. P. Park", 24203, 49610], [18, "Radhakrishna Temple", 18014, 35122],
  [19, "Sanjaynagar", 21096, 32491], [20, "Ganganagar", 12096, 27361], [21, "Hebbala", 26455, 32516],
  [22, "Vishwanatha Nagenahalli", 34772, 51592], [23, "Nagavara", 29205, 60483], [24, "HBR Layout", 12717, 58967],
  [25, "Horamavu", 5437, 95368], [26, "Ramamurthynagar", 6523, 47358], [27, "Banaswadi", 14940, 51268],
  [28, "Kammanahalli", 45494, 47074], [29, "Kacharakanahalli", 19916, 33588], [30, "Kadugondanahalli", 65514, 45748],
  [31, "Kushalnagar", 65065, 41936], [32, "Kavalbyrasandra", 24771, 39334], [33, "Manorayanapalya", 59123, 47926],
  [34, "Gangenahalli", 22226, 24308], [35, "Aramanenagar", 4919, 36738], [36, "Mathikere", 41069, 37036],
  [37, "Yeshwanthpura", 53039, 41107], [38, "H. M. T.", 7053, 36879], [39, "Chokkasandra", 15752, 59289],
  [40, "Dodda Bidarkallu", 5649, 72794], [41, "Peenya Industrial Area", 10423, 57814], [42, "Lakshmidevinagar", 27235, 41352],
  [43, "Nandini Layout", 36191, 51200], [44, "Marappana Palya", 19785, 40212], [45, "Malleshwaram", 18939, 34196],
  [46, "Jayachamarajendranagar", 35246, 31449], [47, "Devarajeevanahalli", 30833, 42135], [48, "Muneshwaranagar", 74511, 35814],
  [49, "Lingarajapuram", 43274, 37955], [50, "Benniganahalli", 9980, 49094], [51, "Vijinapura", 22464, 46159],
  [52, "Krishnarajapuram", 7308, 35168], [53, "Basavanapura", 7740, 48585], [54, "Hoodi", 3349, 50191],
  [55, "Devasandra", 9754, 33946], [56, "A. Narayanapura", 20286, 43443], [57, "C. V. Raman Nagar", 16379, 58815],
  [58, "Hosathippasandra", 13085, 43983], [59, "Maruthisevanagar", 16942, 40362], [60, "Sagayarapuram", 45792, 35334],
  [61, "S. K. Garden", 29129, 38050], [62, "Ramaswamypalya", 41334, 34394], [63, "Jayamahal", 14986, 21728],
  [64, "Rajamahal", 43530, 31118], [65, "Kadumalleshwara", 26086, 35609], [66, "Subrahmanyanagar", 37919, 35709],
  [67, "Nagapura", 19260, 34575], [68, "Mahalakshmipuram", 47275, 44615], [69, "Laggere", 36245, 57077],
  [70, "Rajagopalanagar", 28249, 61479], [71, "Hegganahalli", 37639, 66314], [72, "Herohalli", 8035, 62272],
  [73, "Kottigepalya", 11784, 68922], [74, "Shakthiganapathinagar", 62588, 43844], [75, "Shankara Matha", 44963, 48734],
  [76, "Gayathrinagar", 51465, 33236], [77, "Dattathreya Temple", 46485, 33388], [78, "Pulakeshinagar", 16761, 28835],
  [79, "Sarvagnanagar", 10218, 37291], [80, "Hoysalanagar", 17131, 35228], [81, "Vignananagar", 9935, 57062],
  [82, "Garudacharpalya", 7316, 49631], [83, "Kadugudi", 3934, 43942], [84, "Hagadooru", 4003, 50556],
  [85, "Doddanekkundi", 5270, 63083], [86, "Marathahalli", 12679, 39768], [87, "HAL Airport", 5888, 39926],
  [88, "Jeevanabima Nagar", 20286, 38251], [89, "Jogupalya", 37452, 33793], [90, "Ulsoor", 20803, 35090],
  [91, "Bharathinagar", 41815, 32689], [92, "Shivajinagar", 87856, 37506], [93, "Vasanthnagar", 7286, 22815],
  [94, "Gandhinagar", 16334, 31208], [95, "Subhashnagar", 28599, 37693], [96, "Okalipuram", 46279, 38110],
  [97, "Dayanandanagar", 80035, 35721], [98, "Prakashnagar", 57730, 32913], [99, "Rajajinagar", 38388, 33084],
  [100, "Basaveshwaranagar", 36191, 30333], [101, "Kamakshipalya", 33135, 30051], [102, "Vrishabhavathi", 51187, 50893],
  [103, "Kaveripura", 32357, 53532], [104, "Govindarajanagar", 34956, 26873], [105, "Agrahara Dasarahalli", 35597, 28355],
  [106, "Dr. Rajkumar", 24492, 24181], [107, "Shivanagar", 46943, 36461], [108, "Srirama Mandir", 31973, 33866],
  [109, "Chickpete", 46929, 33292], [110, "Sampangiramanagar", 6185, 27504], [111, "Shanthalanagar", 5745, 22995],
  [112, "Domlur", 17557, 30638], [113, "Konena Agrahara", 17919, 38108], [114, "Agaram", 3345, 36916],
  [115, "Vannarpet", 48898, 37060], [116, "Neelasandra", 94287, 48534], [117, "Shanthinagar", 15494, 42095],
  [118, "Sudhamanagar", 28586, 28784], [119, "Dharmarayaswamy Temple", 24561, 27076], [120, "Cottonpet", 49463, 37344],
  [121, "Binnipete", 48081, 37354], [122, "Kempapura Agrahara", 113291, 40032], [123, "Vijaynagar", 55298, 40331],
  [124, "Hosahalli", 55298, 37347], [125, "Marenahalli", 30709, 21171], [126, "Maruthi Mandira", 37155, 29319],
  [127, "Moodalapalya", 45077, 43729], [128, "Nagarabhavi", 22406, 35780], [129, "Jnanabharathi", 5743, 68132],
  [130, "Ullalu", 6688, 58199], [131, "Nayandahalli", 20860, 42785], [132, "Attiguppe", 29971, 41487],
  [133, "Hampinagar", 31659, 35113], [134, "Bapujinagar", 72549, 49484], [135, "Padarayanapura", 118059, 37599],
  [136, "Jagjivanram Nagar", 60762, 38639], [137, "Rayapuram", 81770, 36039], [138, "Chalavadipalya", 62762, 24801],
  [139, "Krishnarajendra Market", 36068, 29344], [140, "Chamarajapet", 30976, 32213], [141, "Azadnagar", 57539, 38825],
  [142, "Sunkenahalli", 23137, 34666], [143, "Visvesvarapuram", 13186, 32462], [144, "Siddapura", 52299, 34879],
  [145, "Hombegowdanagar", 27202, 38309], [146, "Lakkasandra", 23689, 30667], [147, "Adugodi", 21559, 34299],
  [148, "Ejipura", 25093, 47004], [149, "Varthur", 1929, 54625], [150, "Bellandur", 3041, 80180],
  [151, "Koramangala", 10323, 38316], [152, "Suddaguntepalya", 23063, 39997], [153, "Jayanagar", 15288, 38151],
  [154, "Basavanagudi", 28071, 32640], [155, "Hanumanthanagar", 37440, 36982], [156, "Srinagar", 51685, 41379],
  [157, "Gali Anjaneya Temple", 30439, 34653], [158, "Deepanjalinagar", 21980, 45928], [159, "Kengeri", 7980, 40771],
  [160, "Rajarajeshwarinagar", 5112, 56897], [161, "Hosakerehalli", 34776, 46805], [162, "Girinagar", 24537, 43195],
  [163, "Kathriguppe", 41071, 45572], [164, "Vidyapeetha", 35279, 43483], [165, "Ganesh Mandira", 15979, 25998],
  [166, "Karisandra", 24444, 27040], [167, "Yediyur", 26683, 32756], [168, "Pattabhiramnagar", 16438, 28353],
  [169, "Byrasandra", 36971, 32066], [170, "Jayanagar East", 32869, 33927], [171, "Gurappanapalya", 72068, 42624],
  [172, "Madiwala", 36612, 42694], [173, "Jakkasandra", 22020, 33521], [174, "HSR Layout", 8879, 63033],
  [175, "Bommanahalli", 23819, 43585], [176, "BTM Layout", 24688, 52250], [177, "J. P. Nagar", 15915, 28846],
  [178, "Sarakki", 23305, 31034], [179, "Shakambarinagar", 13946, 25871], [180, "Banashankari Temple", 61696, 42171],
  [181, "Kumaraswamy Layout", 25514, 47182], [182, "Padmanabhanagar", 24311, 41037], [183, "Chikkalasandra", 39948, 43364],
  [184, "Uttarahalli", 5759, 57209], [185, "Yelachenahalli", 29234, 46943], [186, "Jaraganahalli", 29756, 38294],
  [187, "Puttenahalli", 17137, 49207], [188, "Bilekahalli", 11721, 49884], [189, "Hongasandra", 32066, 68554],
  [190, "Mangammanapalya", 18956, 65890], [191, "Singasandra", 7283, 71004], [192, "Begur", 4216, 80037],
  [193, "Arakere", 8810, 58355], [194, "Gottigere", 7049, 51911], [195, "Konanakunte", 16761, 57335],
  [196, "Anjanapura", 3997, 45608], [197, "Vasanthapura", 10852, 62057], [198, "Hemmigepura", 1652, 50440]
];
var MEDIAN_DENSITY = 23819;   // the middle ward, people per km²
var MAX_DENSITY = 118059;     // Padarayanapura, the densest ward

// A simplified model, said openly in data/SOURCES.md: towers stand closer
// together where people live closer together, so neither people nor reach
// grow as fast as density does. Both follow its square root.
//   people connected: 1,400 (the national average per tower) in the middle ward
//   coverage: 200 m in the densest ward, further out where the city thins
function placeFor(seed) {
  var w = WARDS[((Number(seed) - 1) % WARDS.length + WARDS.length) % WARDS.length];
  return {
    ward: w[0], name: w[1], density: w[2], population: w[3],
    people: Math.round(1400 * Math.sqrt(w[2] / MEDIAN_DENSITY)),
    coverage: 0.2 * Math.sqrt(MAX_DENSITY / w[2])   // km
  };
}

// How busy Atlas is in each hour, 0 (quietest) to 1 (busiest), measured on the hour.
// Copied from data/hourly-load.csv; data/SOURCES.md says where it comes from.
var LOAD = [0.565, 0.35, 0.149, 0.045, 0.0, 0.083, 0.276, 0.448,
            0.565, 0.648, 0.686, 0.706, 0.727, 0.727, 0.749, 0.772,
            0.796, 0.821, 0.847, 0.875, 0.904, 0.966, 1.0, 0.772];

// How much of the load each kind of member takes. The legs hold the most,
// then the spine, then the shoulders and arms; the bracing takes little.
var SHARE = { leg: 1.0, spine: 0.7, shoulder: 0.55, arm: 0.4, brace: 0.18, strut: 0.12, peak: 0.25 };

// the load at any minute: eased smoothly from one hour's value to the next
// (the minutes in between are filled in, not measured)
function loadAt(minute) {
  var h = Math.floor(minute / 60) % 24, f = (minute % 60) / 60;
  var a = LOAD[h], b = LOAD[(h + 1) % 24], e = (1 - Math.cos(Math.PI * f)) / 2;
  return a + (b - a) * e;
}

export { placeFor };

export function draw(pen, p, chance, page) {
  // where Atlas stands comes from the seed; the time of day is a dial
  var place = placeFor(chance.seed);
  p = Object.assign({}, p, { people: place.people, coverage: place.coverage });
  var minute = p.minute;
  if (!(minute >= 0)) minute = 0;
  var load = loadAt(minute);
  var tower = buildTower(page);
  var slump = p.media / 100;          // the more of the traffic is media (video, music, games), the heavier it sits
  var reveal = Math.pow(load, 1.5);                   // how far the figure has gathered
  var body = bodyShape(tower.cx, slump);

  if (ANGLE) pen = camera(pen, homography(CAM_FROM, CAM_TO));
  pen.stroke(INK).weight(STRAND);
  drawPeople(pen, place, load, chance, page, tower, p);
  if (ANGLE) drawTheLine(pen, tower, p, page);
  tower.members.forEach(function (m) {
    var share = SHARE[m.role] * (m.lift == null ? 1 : m.lift);
    if (m.role === "leg") share *= m.a[0] > tower.cx ? 1.15 : 0.8; // the figure stands on its right leg
    // steel that lies inside the hidden body takes on its weight, so even the
    // bracing in the middle thickens in the shape of the pose
    share = Math.min(1, share + BODY * insideBody(body, m) * reveal);
    var carried = load * share;                       // 0..1
    var width = HAIRLINE + (p.steel - HAIRLINE) * carried;
    var n = Math.max(1, Math.round(width / GAP));     // how many strands

    var dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], len = Math.hypot(dx, dy);
    var nx = -dy / len, ny = dx / len;                // across the member

    for (var k = 0; k < n; k++) {
      var off = (k - (n - 1) / 2) * GAP;
      var a = [m.a[0] + nx * off, m.a[1] + ny * off], b = [m.b[0] + nx * off, m.b[1] + ny * off];
      if (chance.random() < carried * 0.5) {
        pen.polyline(waver(a, b, nx, ny, 2.2 * load, chance));      // drifts a little off its path
      } else {
        pen.line(a[0], a[1], b[0], b[1]);
      }
    }
  });

  var wires = buildWires(tower, page);
  wires.forEach(function (w) {
    pen.line(w.tip[0], w.tip[1], w.hang[0], w.hang[1]);           // the insulator
    // wires thicken with the load; slumped over, both hands drag on the lower wires
    var weight = w.low ? 1 + 2 * slump : 1;
    var n = Math.max(1, Math.round((1 + 3 * load) * weight));
    drawConductor(pen, w.line, n, chance);
    if (w.back) drawConductor(pen, w.back, n, chance);   // the span on the other side of the tower
  });

  drawStrays(pen, tower, wires, load, p, chance);
  drawOutages(pen, tower, load, p, chance);
  pen.stroke(INK);
}

// a strand that drifts a little to either side of its member and back
function waver(a, b, nx, ny, amount, chance) {
  var pts = [], steps = 24, seedX = chance.range(0, 200), seedY = chance.range(0, 200);
  for (var i = 0; i <= steps; i++) {
    var t = i / steps, env = Math.sin(Math.PI * t);
    var d = (chance.noise(seedX + t * 3, seedY) - 0.5) * 2 * amount * env;
    pts.push([a[0] + (b[0] - a[0]) * t + nx * d, a[1] + (b[1] - a[1]) * t + ny * d]);
  }
  return pts;
}

// ---------- the people ----------
// The ward's people, as tiny dots on the ground along the line, gathered
// most thickly around Atlas's feet. One dot for every 25 people living in
// the ward (2011 Census). Yellow for the people connected to Atlas at this
// moment, muted for everyone else. People connected changes through the day
// with the load; the ward's population doesn't, so you see how many of its
// people are leaning on Atlas right now.

function drawPeople(pen, place, load, chance, page, tower, p) {
  var H = ANGLE ? homography(CAM_FROM, CAM_TO) : null;
  function onPage(q) {
    if (!H) return q[0] > page.margin && q[0] < page.width - page.margin && q[1] < page.height - page.margin;
    var w = H[6] * q[0] + H[7] * q[1] + 1;
    var x = (H[0] * q[0] + H[1] * q[1] + H[2]) / w, y = (H[3] * q[0] + H[4] * q[1] + H[5]) / w;
    return x > page.margin && x < page.width - page.margin && y > page.margin && y < page.height - page.margin;
  }
  var V = ANGLE ? away() : [tower.cx, tower.ground - 60];
  var total = Math.round(place.population / PER_DOT);
  // connected right now: the ward's people on Atlas, rising and falling with the load
  var live = Math.round(place.people * (0.2 + 0.8 * load) / PER_DOT);
  pen.fill(null);
  for (var i = 0; i < total; i++) {
    // depth along the line: most people close to Atlas, fewer as it runs away
    // nearly everyone stands around Atlas's feet; only a few are scattered back along the line
    var behind = chance.random() < 0.06;
    var k = behind ? chance.range(0.3, 0.9) : chance.range(0.97, 1.12);   // 1 is Atlas's feet; above 1 is nearer to us
    var across = behind ? chance.gauss(0, 60) : chance.gauss(0, 85);   // spread either side of Atlas
    var near = [tower.cx + across, tower.ground + (behind ? chance.range(-4, 8) : chance.gauss(4, 9))];
    var q = [V[0] + (near[0] - V[0]) * k, V[1] + (near[1] - V[1]) * k];
    if (!onPage(q)) continue;
    var colour = i < live ? LIVE : IDLE;
    pen.stroke(colour).fill(colour).weight(0.05);
    var r = 0.25 + 0.55 * Math.min(1.1, k);                     // nearer dots are larger
    if (i < live) r *= Math.sqrt(p.usage);                       // connected people grow with their data: 2× the data, 2× the area
    pen.circle(q[0], q[1], r);
  }
  pen.fill(null).stroke(INK).weight(STRAND);
}

// ---------- the line carrying on ----------
// Behind Atlas, the line runs on to the vanishing point, tower after tower,
// each a smaller copy standing under the same wires. They are spaced by the
// ward's coverage: crowded together where Atlas reaches only 200 m, far
// apart on the outskirts. One strand each: they carry nothing we can see.

function drawTheLine(pen, tower, p, page) {
  var H = homography(CAM_FROM, CAM_TO);
  function onPage(q) {
    var w = H[6] * q[0] + H[7] * q[1] + 1;
    var x = (H[0] * q[0] + H[1] * q[1] + H[2]) / w;
    return x < page.width - page.margin;
  }
  // equal steps on the ground shrink towards the vanishing point:
  // the nth tower sits at 1 / (1 + n·gap) of Atlas's size
  var V = away();
  var gap = 0.6 + 1.0 * Math.max(0, Math.min(1, (p.coverage - 0.2) / 1.5));
  for (var n = 1, drawn = 0; n < 40 && drawn < 7; n++) {
    var k = 1 / (1 + n * gap);                  // its size, against Atlas's
    if (k < 0.15) break;                        // too far off to see
    if (k > 0.55) continue;                     // so close it would stand inside Atlas: left out
    drawn++;
    function at(q) { return [V[0] + (q[0] - V[0]) * k, V[1] + (q[1] - V[1]) * k]; }
    var foot = at([tower.cx + 95, tower.ground]);
    if (!onPage(foot)) continue;                // still off to the left of the edge? keep going
    tower.members.forEach(function (m) {
      var a = at(m.a), b = at(m.b);
      if (onPage(a) && onPage(b)) pen.line(a[0], a[1], b[0], b[1]);
    });
  }
}

// ---------- tapering ----------
// Every stray strand and every outage thins out at both ends, as if the pen
// were set down gently and lifted again, instead of starting and stopping hard.

function taper(pen, pts) {
  var n = pts.length - 1;
  if (n < 6) { pen.polyline(pts); return; }
  var t = Math.max(3, Math.round(n * 0.12));
  for (var i = 0; i < t; i++) {                 // the pen coming down
    pen.weight(STRAND * (i + 1) / (t + 1));
    pen.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  pen.weight(STRAND);
  pen.polyline(pts.slice(t, n - t + 1));
  for (i = n - t; i < n; i++) {                 // the pen lifting off
    pen.weight(STRAND * (n - i) / (t + 1));
    pen.line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }
  pen.weight(STRAND);
}

// ---------- the conductor ----------
// Each wire is drawn as a real ACSR "Zebra" conductor, the kind strung on
// 220 kV lines in India: a steel core of 7 strands (1 in the centre, 6 around
// it) wrapped in three layers of aluminium (12, 18 and 24 strands), each
// layer twisted around the one inside it. The busier Atlas is, the more
// layers are drawn, from the core outwards. Towards the edge of the page the
// outer layers end first, each strand unwinding a little as it lets go, until
// only the steel core runs out to the edge: the wire tapers instead of stopping.

var LAYERS = [            // lines drawn for each layer, its radius (mm), where its strands end (0 to 1)
  { lines: 1, r: 0,    end: 1.0 },    // the central steel wire
  { lines: 2, r: 0.35, end: 0.96 },   // 6 steel strands
  { lines: 2, r: 0.7,  end: 0.86 },   // 12 aluminium strands
  { lines: 3, r: 1.05, end: 0.74 },   // 18 aluminium strands
  { lines: 3, r: 1.4,  end: 0.6 }     // 24 aluminium strands
];
var LAY = 16;             // mm along the wire for one full twist

function drawConductor(pen, line, n, chance) {
  var pts = resample(line, 200), len = [0];
  for (var i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  var total = len[len.length - 1], drawn = 0;
  LAYERS.forEach(function (layer, li) {
    for (var k = 0; k < layer.lines && drawn < n; k++, drawn++) {
      var phase = (k / layer.lines) * Math.PI * 2 + li * 0.9;
      var stop = li === 0 ? 1 : layer.end + chance.range(-0.04, 0.04);
      var last = Math.round(stop * (pts.length - 1)), fray = chance.range(-1, 1) || 0.5, out = [];
      for (var j = 0; j <= last; j++) {
        var a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)];
        var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
        var off = layer.r * Math.sin(len[j] / LAY * Math.PI * 2 + phase);
        // the last stretch of a strand unwinds away from the wire as it ends
        var left = (last - j) / (pts.length - 1);
        if (li > 0 && left < 0.05) off += fray * 1.6 * Math.pow(1 - left / 0.05, 2);
        out.push([pts[j][0] - ty / tl * off, pts[j][1] + tx / tl * off]);
      }
      pen.polyline(out);
    }
  });
}

// ---------- the wires ----------
// Four wires: the top pair and the middle pair. The figure holds the top
// cross-arm above its head like a beam, so the top wires fall away from its
// hands; the middle pair hang at its shoulders. The lowest arms carry
// nothing. Each side hangs a little differently, sagging out to the edge of
// the page from a short insulator.
// level: 0 = lowest arms, 1 = middle, 2 = top.

var WIRES = [
  { side: -1, level: 2, edge: 196, sag: 12 },
  { side: 1,  level: 2, edge: 206, sag: 14 },
  { side: -1, level: 1, edge: 262, sag: 18, low: true },
  { side: 1,  level: 1, edge: 274, sag: 22, low: true }
];

function buildWires(tower, page) {
  return WIRES.map(function (spec) {
    var t = tower.tips.filter(function (q) { return q.side === spec.side && q.level === spec.level; })[0];
    var hang = [t.x, t.y + 9];
    var edge = [spec.side < 0 ? page.margin : page.width - page.margin, spec.edge];
    function span(to, sag) {
      var pts = [];
      for (var i = 0; i <= 40; i++) {
        var f = i / 40;
        pts.push([hang[0] + (to[0] - hang[0]) * f, hang[1] + (to[1] - hang[1]) * f + sag * 4 * f * (1 - f)]);
      }
      return pts;
    }
    var line, back;
    if (ANGLE) {
      // the span on the figure's own side is the one its arm reaches along
      var near = span(toEdge(hang, TOWARDS, page), spec.sag * 0.4);
      var far = span(away(), spec.sag * 0.6);   // runs all the way to the vanishing point
      // every wire passes through the tower: it comes in from the left and
      // runs on away to the right, crossing in front of the figure
      line = spec.side < 0 ? near : far;
      back = spec.side < 0 ? far : near;
    } else {
      line = span(edge, spec.sag);
    }
    return { tip: [t.x, t.y], hang: hang, line: line, back: back, side: spec.side, level: spec.level, low: !!spec.low };
  });
}

// where a straight line from a point towards a target leaves the page.
// With the angle on, this is worked out as the line will look on the page,
// so the wires run right out to the edge after the camera has moved them.
function toEdge(from, target, page) {
  var H = ANGLE ? homography(CAM_FROM, CAM_TO) : null, back = ANGLE ? homography(CAM_TO, CAM_FROM) : null;
  function map(M, q) {
    if (!M) return q;
    var w = M[6] * q[0] + M[7] * q[1] + 1;
    return [(M[0] * q[0] + M[1] * q[1] + M[2]) / w, (M[3] * q[0] + M[4] * q[1] + M[5]) / w];
  }
  var a = map(H, from), b = map(H, target);
  var dx = b[0] - a[0], dy = b[1] - a[1], t = Infinity, m = page.margin;
  if (dx < 0) t = Math.min(t, (m - a[0]) / dx);
  if (dx > 0) t = Math.min(t, (page.width - m - a[0]) / dx);
  if (dy < 0) t = Math.min(t, (m - a[1]) / dy);
  if (dy > 0) t = Math.min(t, (page.height - m - a[1]) / dy);
  return map(back, [a[0] + dx * t, a[1] + dy * t]);
}

// the vanishing point, worked back from where it sits on the page
function away() {
  var B = homography(CAM_TO, CAM_FROM), w = B[6] * VANISH[0] + B[7] * VANISH[1] + 1;
  return [(B[0] * VANISH[0] + B[1] * VANISH[1] + B[2]) / w, (B[3] * VANISH[0] + B[4] * VANISH[1] + B[5]) / w];
}

// a pen that draws everything through the camera: straight lines stay straight
function camera(pen, H) {
  function map(q) {
    var w = H[6] * q[0] + H[7] * q[1] + 1;
    return [(H[0] * q[0] + H[1] * q[1] + H[2]) / w, (H[3] * q[0] + H[4] * q[1] + H[5]) / w];
  }
  return {
    width: pen.width, height: pen.height,
    stroke: function (c) { pen.stroke(c); return this; },
    weight: function (w) { pen.weight(w); return this; },
    fill: function (c) { pen.fill(c); return this; },
    layer: function (l) { pen.layer(l); return this; },
    line: function (x1, y1, x2, y2) { var a = map([x1, y1]), b = map([x2, y2]); pen.line(a[0], a[1], b[0], b[1]); return this; },
    polyline: function (pts, closed) { pen.polyline(pts.map(map), closed); return this; },
    circle: function (x, y, r) { var a = map([x, y]); pen.circle(a[0], a[1], r); return this; },
    rect: function () { return this; }, path: function () { return this; },
    count: function () { return pen.count ? pen.count() : 0; }
  };
}

// the perspective that carries four points onto four others (solved once per drawing)
function homography(src, dst) {
  var A = [], b = [];
  for (var i = 0; i < 4; i++) {
    var x = src[i][0], y = src[i][1], u = dst[i][0], v = dst[i][1];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  for (var c = 0; c < 8; c++) {                     // Gaussian elimination
    var piv = c;
    for (var r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[piv][c])) piv = r;
    var t = A[c]; A[c] = A[piv]; A[piv] = t; t = b[c]; b[c] = b[piv]; b[piv] = t;
    for (r = c + 1; r < 8; r++) {
      var f = A[r][c] / A[c][c];
      for (var k = c; k < 8; k++) A[r][k] -= f * A[c][k];
      b[r] -= f * b[c];
    }
  }
  var h = new Array(8);
  for (c = 7; c >= 0; c--) {
    var sum = b[c];
    for (k = c + 1; k < 8; k++) sum -= A[c][k] * h[k];
    h[c] = sum / A[c][c];
  }
  return h;
}

// the point a fraction f of the way along a wire
function along(line, f) {
  var i = Math.min(line.length - 2, Math.floor(f * (line.length - 1)));
  var g = f * (line.length - 1) - i;
  return [line[i][0] + (line[i + 1][0] - line[i][0]) * g, line[i][1] + (line[i + 1][1] - line[i][1]) * g];
}

// ---------- the strays ----------
// A stray strand leaves the tower's path and bends towards the hidden figure.
// It runs the whole length of a chain of members (a foot up to the peak, a
// foot up to the waist, the body out along an arm), so the deviations join
// up into one outline. Both ends stay fixed to the tower's joints, so
// nothing ever breaks (rule 3).

var STRAYS = { outer: 30, inner: 18, arm: 20, head: 11 }; // strays at the busiest time
var SHADE = { "-1": 0.7, "1": 1.4 };               // the right side is in shadow: more strands there
var BODY = 0.6;                                     // extra share for steel inside the hidden body

// people connected (from the ward) adds strays and lets more of them reach the figure.
// coverage (from the ward, in km) is how far along the wires the arms stretch:
// 200 m in the densest ward, about 1.7 km on the outskirts.
function drawStrays(pen, tower, wires, load, p, chance) {
  var cx = tower.cx, like = peopleShare(p), reach = Math.max(0, Math.min(1, (p.coverage - 0.2) / 1.5)), slump = p.media / 100;
  var more = 0.5 + 1.5 * like, reveal = Math.pow(load, 1.5);
  function abs(list) { return list.map(function (q) { return [cx + q[0], q[1]]; }); }

  function bundle(path, outline, howMany, floor, far, calm) {
    var count = Math.round(howMany * (0.3 + 0.7 * reveal) * load * more);
    for (var k = 0; k < count; k++) {
      // In quiet hours most strays only lean away from the steel. As the
      // load builds, more and more of them go all the way, so the figure
      // sharpens gradually instead of switching on.
      var skew = (3 - 2.6 * reveal) * (1.3 - 0.6 * like);
      var u = Math.pow(chance.random(), skew);
      if (floor) u = floor + (1 - floor) * u;
      taper(pen, stray(path, outline, u * reveal, (2.5 * (1 - like) + 0.6) * (calm || 1), chance, far, !!floor));
    }
  }

  // an arm runs on past the hand, along the wire that hand holds
  function withWire(path, outline, w) {
    path = path.slice(); outline = outline.slice();
    path.push(w.hang);                    // the strand passes the insulator...
    outline.push(along(w.line, 0.04));    // ...but the arm flows straight on into the wire, without a peak
    var steps = Math.round(10 * reach);
    for (var i = 1; i <= steps; i++) {
      var q = along(w.line, reach * i / steps);
      path.push(q);
      outline.push([q[0], q[1] - 7 * (1 - i / steps)]);      // the forearm tapers into the wire
    }
    return [path, outline];
  }
  function wire(side, level) { return wires.filter(function (w) { return w.side === side && w.level === level; })[0]; }

  [-1, 1].forEach(function (side) {
    bundle(tower.chains.outer(side), abs(figure("outer", side, slump)), STRAYS.outer * SHADE[side]);
    bundle(tower.chains.inner(side), abs(figure("inner", side, slump)), STRAYS.inner * SHADE[side]);
  });

  // both arms reach up to hold the top cross-arm by its tips, and carry on
  // into the wires that fall from them
  [-1, 1].forEach(function (side) {
    var up = withWire(tower.chains.arm(side), abs(figure("arm", side, slump)), wire(side, 2));
    bundle(up[0], up[1], STRAYS.arm * SHADE[side] * 0.6, 0.78, null, 0.5);   // the outside of the arm
    var inside = withWire(tower.chains.arm(side), abs(figure("armIn", side, slump)), wire(side, 2));
    bundle(inside[0], inside[1], STRAYS.arm * SHADE[side] * 0.6, 0.78, null, 0.5); // the inside of the arm
    // arm strays go most of the way and spread half as wide as the rest,
    // so the two edges read as an arm with only a little wobble
  });

  // the head, gathered from the peak and the top of the body: fewer strays than
  // the body, and only some go the whole way, so it is suggested rather than drawn
  bundle(tower.chains.head(), abs(headOutline(slump)), STRAYS.head, 0.5, 140);
}

// does a member run through the hidden body? (0 = not at all, 1 = all of it)
// how heavily people lean on Atlas, 0 to 1: from 100 people connected to 3,000
// (set by the ward: about 370 on the outskirts, about 3,100 in the densest ward)
function peopleShare(p) { return Math.max(0, Math.min(1, (p.people - 100) / 2900)); }

function insideBody(body, m) {
  var hits = 0;
  for (var i = 0; i <= 8; i++) {
    var t = i / 8, x = m.a[0] + (m.b[0] - m.a[0]) * t, y = m.a[1] + (m.b[1] - m.a[1]) * t;
    if (inPoly(body.trunk, x, y) || inPoly(body.head, x, y) || nearLine(body.arms, x, y, 10)) hits++;
  }
  return hits / 9;
}

function inPoly(poly, x, y) {
  var inside = false;
  for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    var a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}

function nearLine(lines, x, y, r) {
  return lines.some(function (line) {
    for (var i = 0; i < line.length - 1; i++) {
      var p0 = line[i], p1 = line[i + 1], vx = p1[0] - p0[0], vy = p1[1] - p0[1];
      var t = Math.max(0, Math.min(1, ((x - p0[0]) * vx + (y - p0[1]) * vy) / (vx * vx + vy * vy)));
      if (Math.hypot(p0[0] + vx * t - x, p0[1] + vy * t - y) < r) return true;
    }
    return false;
  });
}

// the hidden body as shapes: the trunk and legs as one outline, the head, the arms
function bodyShape(cx, slump) {
  function abs(list) { return list.map(function (q) { return [cx + q[0], q[1]]; }); }
  var L = figure("outer", -1, slump), R = figure("outer", 1, slump);
  var li = figure("inner", -1, slump), ri = figure("inner", 1, slump);
  var trunk = L.concat(R.slice().reverse())
    .concat([ri[0], ri[1], ri[2], li[1], li[0]]);   // up the inside of the right leg, down the left
  var arms = [figure("arm", -1, slump), figure("arm", 1, slump)];
  return { trunk: abs(trunk), head: abs(headOutline(slump)), arms: arms.map(abs) };
}

// ---------- the outages ----------
// Long strokes that have come away from the structure: a stretch of the
// figure's outline that carries on past its ends and shoots off in a
// straight line, like a signal that has lost its tower. They belong to
// nothing and hold nothing up, so the tower itself is never broken.
// They only come when the network is congested, so they grow with the load.

var OUTAGES = 18;   // breakaway strokes per 1% of calls dropped, at the busiest hour

function drawOutages(pen, tower, load, p, chance) {
  var cx = tower.cx;
  var count = Math.round(OUTAGES * p.dropped * load * load);
  // within the limit every outage is amber; past it, the strokes for the
  // calls beyond 2% turn red, so a failing ward visibly burns
  var redShare = p.dropped > LIMIT ? (p.dropped - LIMIT) / p.dropped : 0;
  var parts = [];
  [-1, 1].forEach(function (side) {
    ["outer", "inner", "arm"].forEach(function (kind) {
      var line = resample(figure(kind, side, p.media / 100).map(function (q) { return [cx + q[0], q[1]]; }), 200);
      for (var r = 0; r < SHADE[side] * 2; r++) parts.push(line); // more on the shadow side
    });
  });
  for (var k = 0; k < count; k++) {
    var line = chance.pick(parts), n = line.length - 1;
    var span = Math.round(n * chance.range(0.15, 0.4));
    var start = chance.int(0, n - span), pts = [];
    var drift = chance.gauss(0, 2.5);
    for (var i = start; i <= start + span; i += 2) {
      var a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)];
      var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      pts.push([line[i][0] - ty / tl * drift, line[i][1] + tx / tl * drift]);
    }
    // the break: one end carries straight on, away from the figure
    var end = chance.random() < 0.5;
    var p1 = end ? pts[pts.length - 1] : pts[0], p0 = end ? pts[pts.length - 4] : pts[3];
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1;
    var len = chance.range(15, 60), turn = chance.range(-0.12, 0.12);
    var ux = (dx * Math.cos(turn) - dy * Math.sin(turn)) / dl, uy = (dx * Math.sin(turn) + dy * Math.cos(turn)) / dl;
    var tip = [p1[0] + ux * len, p1[1] + uy * len];
    if (end) pts.push(tip); else pts.unshift(tip);
    pen.stroke(chance.random() < redShare ? FAIL : WARN);
    taper(pen, pts);
  }
}

function stray(path, outline, pull, loose, chance, far, steady) {
  var reachMax = far || REACH;
  var N = 140, P = resample(path, N), C = resample(outline, N), pts = [];
  var spread = chance.gauss(0, loose);              // each stray sits a little apart from the others
  var nx0 = chance.range(0, 200), ny0 = chance.range(0, 200);
  for (var i = 0; i <= N; i++) {
    var t = i / N;
    var env = ease(t / 0.06) * ease((1 - t) / 0.06); // fixed at both ends, free in between
    env *= steady ? 0.85 + 0.15 * chance.noise(nx0 + t * 4, ny0)   // head and arms hold their shape
                  : 0.25 + 0.75 * chance.noise(nx0 + t * 4, ny0); // some stretches stray further than others
    var dx = C[i][0] - P[i][0], dy = C[i][1] - P[i][1], d = Math.hypot(dx, dy);
    if (d > reachMax) { dx *= reachMax / d; dy *= reachMax / d; }
    var j = Math.min(N, i + 1), h = Math.max(0, i - 1);
    var tx = C[j][0] - C[h][0], ty = C[j][1] - C[h][1], tl = Math.hypot(tx, ty) || 1;
    pts.push([P[i][0] + (dx * pull - ty / tl * spread) * env,
              P[i][1] + (dy * pull + tx / tl * spread) * env]);
  }
  for (var pass = 0; pass < 4; pass++) {
    for (var q = 1; q < pts.length - 1; q++) {
      pts[q] = [(pts[q - 1][0] + 2 * pts[q][0] + pts[q + 1][0]) / 4,
                (pts[q - 1][1] + 2 * pts[q][1] + pts[q + 1][1]) / 4];
    }
  }
  return pts;
}

// n+1 points spaced evenly along a line of joined segments
function resample(line, n) {
  var lens = [0];
  for (var i = 1; i < line.length; i++) {
    lens.push(lens[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  }
  var total = lens[lens.length - 1], out = [], seg = 1;
  for (var k = 0; k <= n; k++) {
    var want = total * k / n;
    while (seg < line.length - 1 && lens[seg] < want) seg++;
    var f = (want - lens[seg - 1]) / ((lens[seg] - lens[seg - 1]) || 1);
    out.push([line[seg - 1][0] + (line[seg][0] - line[seg - 1][0]) * f,
              line[seg - 1][1] + (line[seg][1] - line[seg - 1][1]) * f]);
  }
  return out;
}

function ease(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }

// ---------- the hidden figure (never drawn) ----------
// A person standing inside the tower, unevenly, the way people stand: weight
// on the right leg, head tipped to the right. The top cross-arm is the weight
// it holds up: it stands beneath it with both arms raised, hands gripping its
// tips, like Atlas holding up the sky. The slump dial bends this person
// from standing upright to slumped over like Atlas under the sky: knees giving
// way, hips sinking, shoulders hunched, head bowed below the tower's peak, the
// raised elbow pushing up against the weight.
// Points are [mm from the centre line (left is negative), height in mm].
// Each upright point has a slumped partner; the dial moves between them.

var UPRIGHT = {
  outer: {   // ankle, knee, hip, waist, ribs, armpit, shoulder, shoulder top, neck, beside the head, top of the body
    "-1": [[-102, 549], [-82, 408], [-44, 306], [-40, 290], [-34, 262], [-42, 228], [-50, 214],
           [-48, 204], [-16, 196], [-22, 160], [-18, 125]],
    "1":  [[98, 549], [62, 420], [52, 296], [46, 284], [32, 262], [40, 228], [48, 216],
           [46, 206], [16, 198], [22, 160], [18, 125]]
  },
  inner: {   // ankle, knee, crotch, back to the tower's waist
    "-1": [[-82, 549], [-58, 418], [6, 302], [-22, 285]],
    "1":  [[80, 549], [40, 425], [6, 300], [22, 285]]
  },
  arm: {     // outside edge, like Atlas carrying the globe: neck, top of the shoulder,
             // the elbow pushed out wide and low, up the outside of the forearm, hand on the beam
    "-1": [[-20, 195], [-48, 204], [-104, 216], [-96, 184], [-76, 154]],
    "1":  [[20, 195], [48, 206], [102, 218], [95, 186], [75, 155]]
  },
  armIn: {   // inside edge: neck, top of the upper arm, the crook of the elbow, inside the forearm, wrist
    "-1": [[-20, 195], [-40, 202], [-84, 200], [-80, 176], [-70, 156]],
    "1":  [[20, 195], [40, 204], [83, 202], [79, 178], [70, 157]]
  },
  head: { x: 4, y: 182, tilt: 0.18 }   // bowed a little under the beam, between the raised arms
};

var SLUMPED = {
  outer: {   // the beam stays put; the body sinks beneath it, knees giving, hips dropping,
             // the shoulders hunched up by the arms so the chest stays full
    "-1": [[-104, 549], [-100, 440], [-48, 352], [-40, 332], [-34, 296], [-44, 244], [-52, 226],
           [-48, 216], [-20, 210], [-24, 170], [-18, 125]],
    "1":  [[98, 549], [86, 444], [54, 348], [42, 328], [36, 296], [46, 246], [54, 228],
           [50, 218], [22, 212], [24, 170], [18, 125]]
  },
  inner: {
    "-1": [[-84, 549], [-80, 440], [10, 352], [-22, 285]],
    "1":  [[80, 549], [58, 446], [10, 350], [22, 285]]
  },
  arm: {     // the body sinks but the hands can't let go: the elbows drop, still out wide,
             // and the forearms stretch up to keep hold of the beam
    "-1": [[-20, 195], [-50, 240], [-106, 252], [-98, 202], [-76, 156]],
    "1":  [[20, 195], [54, 244], [104, 254], [97, 204], [75, 157]]
  },
  armIn: {
    "-1": [[-20, 195], [-40, 236], [-86, 236], [-82, 194], [-70, 158]],
    "1":  [[20, 195], [42, 240], [85, 238], [81, 196], [70, 159]]
  },
  head: { x: 6, y: 214, tilt: 0.25 }  // bowed down between the shoulders
};

// the head's outline: from the left of the neck, up over the top, down to the
// right of the neck. Always the same head; only where it sits and how it tips
// changes, so it reads as a head at every slump.
function headOutline(slump) {
  var a = UPRIGHT.head, b = SLUMPED.head;
  var hx = a.x + (b.x - a.x) * slump, hy = a.y + (b.y - a.y) * slump, tilt = a.tilt + (b.tilt - a.tilt) * slump;
  var rx = 24, ry = 20, pts = [[-20, 195]];   // a little wider than the tower's body, so it shows
  for (var k = 0; k <= 20; k++) {
    var f = -0.2 * Math.PI - 1.6 * Math.PI * k / 20;
    var x = rx * Math.sin(f), y = ry * Math.cos(f);
    pts.push([hx + x * Math.cos(tilt) - y * Math.sin(tilt), hy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  pts.push([20, 195]);
  return pts;
}

// the figure's outline for one part and side, slump 0 (upright) to 1 (slumped)
function figure(kind, side, slump) {
  var a = UPRIGHT[kind][side], b = SLUMPED[kind][side];
  return a.map(function (q, i) {
    return [q[0] + (b[i][0] - q[0]) * slump, q[1] + (b[i][1] - q[1]) * slump];
  });
}

// ---------- the tower: the same every time (rule 2) ----------
// A front view of a double-circuit lattice tower: two legs, a tapering body
// braced with crosses, a waist, an upper body with three pairs of arms,
// and an earth peak on top. Every member has a "role" so the load can be
// passed along the paths a body would use.

function buildTower(page) {
  var cx = page.width / 2;
  var members = [];
  function add(a, b, role, lift, extra) {
    var m = { a: a, b: b, role: role, lift: lift };
    if (extra) for (var k in extra) m[k] = extra[k];
    members.push(m);
  }

  var ground = page.height - 45, waist = 285, top = 125, peak = 75;
  var baseHalf = 95, waistHalf = 22, topHalf = 18;

  var levels = [ground, 470, 400, 345, 305, waist];
  function halfAt(y) { return waistHalf + (baseHalf - waistHalf) * (y - waist) / (ground - waist); }
  for (var i = 0; i < levels.length - 1; i++) {
    var y0 = levels[i], y1 = levels[i + 1], h0 = halfAt(y0), h1 = halfAt(y1);
    var lift = 1 - 0.25 * i / (levels.length - 2); // lower panels carry more
    add([cx - h0, y0], [cx - h1, y1], "leg", lift);
    add([cx + h0, y0], [cx + h1, y1], "leg", lift);
    add([cx - h0, y0], [cx + h1, y1], "brace");
    add([cx + h0, y0], [cx - h1, y1], "brace");
    add([cx - h1, y1], [cx + h1, y1], "strut");
  }

  var arms = [
    { y: 245, reach: 78 },   // lowest pair: the shoulders
    { y: 195, reach: 92 },   // middle pair
    { y: 150, reach: 74 }    // top pair
  ];
  var upper = [waist, 245, 195, 150, top];
  function upperHalf(y) { return topHalf + (waistHalf - topHalf) * (y - top) / (waist - top); }
  for (var j = 0; j < upper.length - 1; j++) {
    var u0 = upper[j], u1 = upper[j + 1], w0 = upperHalf(u0), w1 = upperHalf(u1);
    add([cx - w0, u0], [cx - w1, u1], "spine");
    add([cx + w0, u0], [cx + w1, u1], "spine");
    add([cx - w0, u0], [cx + w1, u1], "brace");
    add([cx + w0, u0], [cx - w1, u1], "brace");
    add([cx - w1, u1], [cx + w1, u1], "strut");
  }

  var tips = [];
  arms.forEach(function (arm, k) {
    var w = upperHalf(arm.y), depth = 14;
    [-1, 1].forEach(function (side) {
      var root = [cx + side * w, arm.y], rootLow = [cx + side * upperHalf(arm.y + depth), arm.y + depth];
      var tip = [cx + side * arm.reach, arm.y];
      var role = k === 0 ? "shoulder" : "arm";
      add(root, tip, role);
      add(rootLow, tip, role, null, { under: true });
      var mid = [cx + side * (w + (arm.reach - w) / 2), arm.y];
      add(rootLow, mid, "brace");
      tips.push({ x: tip[0], y: tip[1], side: side, level: k });
    });
  });

  add([cx - topHalf, top], [cx, peak], "peak");
  add([cx + topHalf, top], [cx, peak], "peak");
  add([cx, top], [cx, peak], "peak", null, { centre: true });

  // the long paths the strays follow
  var chains = {
    outer: function (side) {
      var pts = levels.map(function (y) { return [cx + side * halfAt(y), y]; });
      upper.slice(1).forEach(function (y) { pts.push([cx + side * upperHalf(y), y]); });
      return pts;   // ends at the top of the body; the head has its own strays
    },
    inner: function (side) { return levels.map(function (y) { return [cx + side * halfAt(y), y]; }); },
    arm: function (side) {      // up the body to the underside of the top arm, out to its tip
      return [[cx + side * upperHalf(195), 195], [cx + side * upperHalf(164), 164], [cx + side * 74, 150]];
    },
    armDropped: function (side) { // straight out along the middle arm
      return [[cx + side * upperHalf(195), 195], [cx + side * 92, 195]];
    },
    head: function () {         // up the body, over the peak, and down again
      return [[cx - upperHalf(195), 195], [cx - upperHalf(150), 150], [cx - topHalf, top], [cx, peak],
              [cx + topHalf, top], [cx + upperHalf(150), 150], [cx + upperHalf(195), 195]];
    }
  };

  return { cx: cx, members: members, tips: tips, chains: chains, peak: [cx, peak], ground: ground };
}
