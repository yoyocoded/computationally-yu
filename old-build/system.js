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

// Nothing here is fixed. These are the middle values; makeScene() (below)
// moves every one of them a little, differently for every seed, so no two
// renders share a paper colour, a pen, a viewpoint or a light.
var BG = "#111110";    // the paper
var INK = "#f2efe6";   // white ink on black paper
var WIRE = "#b9b4a8";  // the wires: a slightly muted colour of their own, on their own layer
var WARN = "#e0b72e";  // yellow: outages while dropped calls stay within the regulator's 2%
var FAIL = "#d23c32";  // red: outages once dropped calls pass the 2% limit, when Atlas is failing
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
var FAR_TOWERS = false;   // the other towers running away along the line; true brings them back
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

// ---------- the scene: nothing stays the same ----------
// Every render moves everything that could have stayed fixed: the colour of the
// paper and of every ink, the width of the pen and the gaps in a bundle, how
// far strands may stray and how many, which side the light falls from, how
// much the steel wobbles, how the conductor is twisted, the size of the people
// dots and how they scatter, the viewpoint (how high and wide Atlas stands on
// the page, how much it narrows overhead, which way the line runs away,
// whether the whole scene is mirrored) and the proportions of the hidden body.
// Only the paper size, the dials and the data behind them (the hourly load,
// the wards, one dot per 25 people) stay as they are, because they are the
// measurements the drawing is made from.

var MIRROR = false;
var Z = { head: 1, limb: 1, shoulder: 47, armLen: 124, wobble: 2.2, taper: 0.12, dot: 1, spread: 85, behind: 0.06, far: 1, towers: 7 };

function hsl(h, s, l) {
  s /= 100; l /= 100;
  var a = s * Math.min(l, 1 - l);
  function f(n) {
    var k = (n + h / 30) % 12, c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return ("0" + Math.round(255 * c).toString(16)).slice(-2);
  }
  return "#" + f(0) + f(8) + f(4);
}

function makeScene(chance, page, p) {
  function R(a, b) { return chance.range(a, b); }
  // paper and inks
  BG = hsl(R(0, 360), R(0, 14), R(4, 8));
  INK = hsl(R(0, 360), R(0, 12), R(88, 96));
  LIVE = hsl(R(38, 54), R(80, 96), R(50, 60));
  IDLE = hsl(R(0, 360), R(8, 22), R(46, 58));     // the muted colour of people who aren't connected...
  WIRE = IDLE;                                    // ...and of the wires: one muted colour for both
  WARN = hsl(R(44, 54), R(78, 92), R(52, 60));    // dropped calls within the 2% limit: yellow
  FAIL = hsl(R(0, 9), R(62, 76), R(46, 54));
  // the pen and its bundles
  STRAND = R(0.21, 0.29);
  GAP = R(0.3, 0.42);
  HAIRLINE = R(0.15, 0.24);
  REACH = R(65, 100);
  var more = 1 + 0.8 * (p.usage - 1);              // more data per person: more strands on the head
  STRAYS = { outer: 38 * R(0.8, 1.25), inner: 23 * R(0.8, 1.25), arm: 26 * R(0.8, 1.25), head: 14 * R(0.8, 1.3) * more };
  var heavy = chance.random() < 0.5 ? -1 : 1;                 // the side the light leaves in shadow
  SHADE = {}; SHADE[heavy] = R(1.2, 1.65); SHADE[-heavy] = R(0.6, 0.85);
  BODY = R(0.8, 1.4);
  OUTAGES = R(14, 24);
  LAY = R(12, 22);
  LAYERS.forEach(function (l, i) { l.r = LAYER_R0[i] * R(0.85, 1.2); });
  Z.wobble = R(1.5, 3); Z.taper = R(0.08, 0.18);
  Z.dot = R(0.8, 1.3); Z.spread = R(70, 110); Z.behind = R(0.03, 0.1);
  Z.far = R(0.6, 1.3); Z.crowd = R(-70, 70); Z.hole = R(10, 35); Z.towers = chance.int(4, 9);
  // the hidden body
  Z.head = R(0.9, 1.12);                        // the head never grows with data; it is only drawn more strongly Z.limb = R(0.88, 1.18); Z.shoulder = R(42, 54); Z.armLen = R(108, 140);
  // the viewpoint
  MIRROR = chance.random() < 0.5;
  var by = R(540, 572), ty = R(50, 86), cxp = R(140, 235);
  var bw = Math.min(R(190, 250), 2 * (cxp - 34)), tw = bw * R(0.6, 0.95), skew = R(-24, 24);
  CAM_TO = [[cxp + skew - tw / 2, ty], [cxp + skew + tw / 2, ty], [cxp + bw / 2, by], [cxp - bw / 2, by]];
  TOWARDS = [-R(380, 480), R(0, 90)];
  // the line runs away at about the height of its own wires, so they slope
  // gently, as a line seen along its length does, instead of shooting upwards
  var Hc = homography(CAM_FROM, CAM_TO), mid = [page.width / 2, (SHAPE.beam + SHAPE.shoulder) / 2];
  var wy = (Hc[3] * mid[0] + Hc[4] * mid[1] + Hc[5]) / (Hc[6] * mid[0] + Hc[7] * mid[1] + 1);
  VANISH = [R(335, 412), Math.max(120, Math.min(430, wy + R(-30, 70)))];
}

export function draw(pen, p, chance, page) {
  CURRENT_SEED = chance.seed;
  // where Atlas stands comes from the seed; the time of day is a dial
  var place = placeFor(chance.seed);
  p = Object.assign({}, p, { people: place.people, coverage: place.coverage });
  var minute = p.minute;
  if (!(minute >= 0)) minute = 0;
  var load = loadAt(minute);
  var tower = buildTower(page, chance);
  var slump = p.media / 100;          // the more of the traffic is media (video, music, games), the heavier it sits
  if (POSES) makePose(tower, chance, slump);   // which way the hidden figure stands, kneels, reaches or folds
  makeScene(chance, page, p);                      // paper, inks, pen, light and viewpoint, all new
  pen.layer("paper").stroke(BG).fill(BG).weight(0).rect(0, 0, page.width, page.height);
  pen.layer("ink").fill(null);
  var reveal = Math.pow(load, 1.5);                   // how far the figure has gathered
  var body = bodyShape(tower.cx, slump);

  if (ANGLE) pen = camera(pen, homography(CAM_FROM, CAM_TO), MIRROR);
  pen.stroke(INK).weight(STRAND);
  drawPeople(pen, place, load, chance, page, tower, p);
  if (ANGLE && FAR_TOWERS) drawTheLine(pen, tower, p, page);
  tower.members.forEach(function (m) {
    var share = SHARE[m.role] * (m.lift == null ? 1 : m.lift);
    if (m.role === "leg") share *= leaning(m.a[0] > tower.cx ? 1 : -1);   // the figure puts its weight on one leg
    if (m.level != null && POSES) share *= holding(m.side, m.level);     // a cross-arm a hand grips takes more of the load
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
        pen.polyline(waver(a, b, nx, ny, Z.wobble * load, chance));      // drifts a little off its path
      } else {
        pen.line(a[0], a[1], b[0], b[1]);
      }
    }
  });

  var wires = buildWires(tower, page);
  var wp = WIRES_ON ? pen : nullPen();                   // with the wires off they are still worked out (so nothing else moves) but nothing is drawn
  wp.layer("wires").stroke(WIRE).weight(STRAND);     // wires have their own layer and colour, so they can be moved, hidden or recoloured
  wires.forEach(function (w) {
    if (w.earth) {                                                 // the earth wire: a single plain strand
      drawConductor(wp, w.line, 1, chance);
      if (w.back && WIRES_CROSS) drawConductor(wp, w.back, 1, chance);
      return;
    }
    wp.line(w.tip[0], w.tip[1], w.hang[0], w.hang[1]);           // the insulator
    // wires thicken with the load; slumped over, both hands drag on the lower wires
    var weight = w.low ? 1 + 0.8 * slump : 1;
    var n = Math.max(1, Math.round((1 + 1.2 * load) * weight));      // the wires stay light: the density belongs to the figure
    // a twin or triple bundle: the same span drawn again a few mm below
    for (var b = 0; b < SHAPE.bundle; b++) {
      var off = b * 3.2, nb = b ? Math.max(1, Math.round(n * 0.6)) : n;
      function shift(line) { return line.map(function (q, k) { return [q[0], q[1] + off * Math.min(1, k / 4)]; }); }
      drawConductor(wp, shift(w.line), nb, chance);
      if (w.back && WIRES_CROSS) drawConductor(wp, shift(w.back), nb, chance);   // the span on the other side of the tower
    }
  });

  pen.layer("ink").stroke(INK);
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
    // everyone stands in a ring around Atlas's feet: to either side, in front
    // and behind, never under the tower itself
    var theta = chance.range(0, Math.PI * 2);
    var out = Math.abs(chance.gauss(0, Z.spread * 0.45));        // how far out from the tower's edge
    var across = Math.cos(theta) * (tower.baseHalf + Z.hole + out);
    var k = 1 + Math.sin(theta) * (0.03 + 0.22 * out / (Z.spread + tower.baseHalf));   // 1 is Atlas's feet; above 1 is nearer to us
    var near = [tower.cx + across, tower.ground + chance.gauss(4, 6)];
    var q = [V[0] + (near[0] - V[0]) * k, V[1] + (near[1] - V[1]) * k];
    if (!onPage(q)) continue;
    var colour = i < live ? LIVE : IDLE;
    pen.stroke(colour).fill(colour).weight(0.05);
    var r = (0.25 + 0.55 * Math.min(1.1, k)) * Z.dot;                     // nearer dots are larger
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
  pen.weight(STRAND * Z.far);                    // the far towers are drawn with a lighter or heavier hand each time
  var gap = 0.6 + 1.0 * Math.max(0, Math.min(1, (p.coverage - 0.2) / 1.5));
  for (var n = 1, drawn = 0; n < 40 && drawn < Z.towers; n++) {
    var k = 1 / (1 + n * gap);                  // its size, against Atlas's
    if (k < 0.15) break;                        // too far off to see
    if (k > 0.55) continue;                     // so close it would stand inside Atlas: left out
    drawn++;
    function at(q) { return [V[0] + (q[0] - V[0]) * k, V[1] + (q[1] - V[1]) * k]; }
    var foot = at([tower.cx + tower.baseHalf, tower.ground]);
    if (!onPage(foot)) continue;                // still off to the left of the edge? keep going
    tower.members.forEach(function (m) {
      var a = at(m.a), b = at(m.b);
      if (onPage(a) && onPage(b)) pen.line(a[0], a[1], b[0], b[1]);
    });
  }
  pen.weight(STRAND);
}

// ---------- tapering ----------
// Every stray strand and every outage thins out at both ends, as if the pen
// were set down gently and lifted again, instead of starting and stopping hard.

function taper(pen, pts) {
  var n = pts.length - 1;
  if (n < 6) { pen.polyline(pts); return; }
  var t = Math.max(3, Math.round(n * Z.taper));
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
var LAYER_R0 = LAYERS.map(function (l) { return l.r; });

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

function buildWires(tower, page) {
  var S = SHAPE;
  return S.wires.map(function (spec) {
    var t = spec.peak ? { x: tower.peak[0], y: tower.peak[1], side: 1 }
                      : tower.tips.filter(function (q) { return q.side === spec.side && q.level === spec.level; })[0];
    if (!t) return null;
    var hang = spec.peak ? [t.x, t.y] : [t.x, t.y + S.insulator];
    var side = spec.peak ? 1 : spec.side;
    var edge = [side < 0 ? page.margin : page.width - page.margin, hang[1] + 60];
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
      // one straight line through the bottom of the insulator, carried right out
      // to the page edge in both directions. Every wire points at the same
      // vanishing point, which sits well off the page, so they cross the tower
      // at fixed points (their insulators) and run nearly parallel, as in a photograph.
      var V = away(wireVanish(page));
      var toV = span(toEdge(hang, V, page), spec.sag * 0.08);
      var fromV = span(toEdge(hang, [hang[0] + (hang[0] - V[0]) * 3, hang[1] + (hang[1] - V[1]) * 3], page), spec.sag * 0.08);
      var vEnd = toV[toV.length - 1][0], oEnd = fromV[fromV.length - 1][0];
      var outward = (side < 0) === (oEnd < vEnd) ? fromV : toV;   // the span that runs out on the wire's own side
      line = outward;
      back = outward === toV ? fromV : toV;
    } else {
      line = span(edge, spec.sag);
    }
    return { tip: [t.x, t.y], hang: hang, line: line, back: back, side: side, level: spec.peak ? 3 : spec.level,
             low: !!spec.low, earth: !!spec.peak };
  }).filter(Boolean);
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
function away(v) {
  v = v || VANISH;
  var B = homography(CAM_TO, CAM_FROM), w = B[6] * v[0] + B[7] * v[1] + 1;
  return [(B[0] * v[0] + B[1] * v[1] + B[2]) / w, (B[3] * v[0] + B[4] * v[1] + B[5]) / w];
}

// where the wires vanish: well off the page, to one side, a little above or below
// the height of the wires. It comes from the ward's number alone (not from the
// random stream), so putting it here moves nothing else in the drawing.
function wireVanish(page) {
  function unit(k) { var h = (Number(CURRENT_SEED) * 2654435761 + k * 40503 + 12345) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489917) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var dir = unit(1) < 0.5 ? -1 : 1, reach = page.width * (1.3 + 1.4 * unit(2));      // 1.3 to 2.7 page-widths away
  var rise = (unit(3) < 0.5 ? -1 : 1) * (0.12 + 0.25 * unit(4));                      // how steeply the wires slope across the page
  var y0 = (SHAPE.beam + SHAPE.shoulder) / 2;
  return [page.width / 2 + dir * reach, y0 + rise * reach];
}

// a pen that draws everything through the camera: straight lines stay straight
function camera(pen, H, mirror) {
  function map(q) {
    var w = H[6] * q[0] + H[7] * q[1] + 1;
    var x = (H[0] * q[0] + H[1] * q[1] + H[2]) / w;
    return [mirror ? pen.width - x : x, (H[3] * q[0] + H[4] * q[1] + H[5]) / w];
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
function shade(side) { return SHADE[side]; }
function leaning(side) { return POSES && POSE ? POSE.weight[side] : (side > 0 ? 1.15 : 0.8); }
// a cross-arm that a hand grips carries more; one the figure lets go of carries less
function holding(side, level) {
  var g = POSE.grip[side];
  return g && g.level === level ? 1.5 : 0.8;
}
var BODY = 1.1;                                     // extra share for steel inside the hidden body

// people connected (from the ward) adds strays and lets more of them reach the figure.
// coverage (from the ward, in km) is how far along the wires the arms stretch:
// 200 m in the densest ward, about 1.7 km on the outskirts.
function drawStrays(pen, tower, wires, load, p, chance) {
  var cx = tower.cx, like = peopleShare(p), reach = Math.max(0, Math.min(1, (p.coverage - 0.2) / 1.5)), slump = p.media / 100;
  var more = 0.5 + 1.5 * like, reveal = Math.pow(load, 1.5);
  function abs(list) { return list.map(function (q) { return [cx + q[0], q[1]]; }); }

  function bundle(path, outline, howMany, floor, far, calm, marks, redShare) {
    var count = Math.round(howMany * (0.3 + 0.7 * reveal) * load * more);
    for (var k = 0; k < count; k++) {
      // In quiet hours most strays only lean away from the steel. As the
      // load builds, more and more of them go all the way, so the figure
      // sharpens gradually instead of switching on.
      var skew = (3 - 2.6 * reveal) * (1.3 - 0.6 * like);
      var u = Math.pow(chance.random(), skew);
      if (floor) u = floor + (1 - floor) * u;
      if (redShare) pen.stroke(chance.random() < redShare ? FAIL : INK);
      taper(pen, stray(path, outline, u * reveal, (2.5 * (1 - like) + 0.6) * (calm || 1), chance, far, !!floor, marks));
    }
    if (redShare) pen.stroke(INK);
  }

  // an arm runs on past the hand, along the wire that hand holds
  function withWire(path, outline, w) {
    path = path.slice(); outline = outline.slice();
    if (!w || !ARMS_ON_WIRES) return [path, outline];   // the arm ends at the hand; it no longer runs on along the wire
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
    bundle(tower.chains.outer(side), abs(figure("outer", side, slump)), STRAYS.outer * shade(side), 0, POSES ? 150 : 0, 0, POSES ? { p: tower.chains.outer(side).marks, o: [0, 2, 6, 10] } : null);
    bundle(tower.chains.inner(side), abs(figure("inner", side, slump)), STRAYS.inner * shade(side), 0, POSES ? 150 : 0);
  });

  // both arms reach up to hold the top cross-arm by its tips, and carry on
  // into the wires that fall from them
  [-1, 1].forEach(function (side) {
    var grip = POSES ? POSE.grip[side] : { level: 2 };
    var path = tower.chains.arm(side, grip);
    var w = grip && grip.level != null ? wire(side, grip.level) : null;   // a hand on a cross-arm carries on into its wire
    var up = withWire(path, abs(figure("arm", side, slump)), w);
    bundle(up[0], up[1], STRAYS.arm * shade(side) * 0.6, 0.78, null, 0.5);   // the outside of the arm
    var inside = withWire(path, abs(figure("armIn", side, slump)), w);
    bundle(inside[0], inside[1], STRAYS.arm * shade(side) * 0.6, 0.78, null, 0.5); // the inside of the arm
    // arm strays go most of the way and spread half as wide as the rest,
    // so the two edges read as an arm with only a little wobble
  });

  // the head, gathered from the peak and the top of the body: fewer strays than
  // the body, and only some go the whole way, so it is suggested rather than drawn
  // more data per person makes the head more pronounced: more strands, and a growing share of them in the red of the dropped calls
  // when the head sinks, the tower's peak is far above it; strays reaching back up there
  // would run as long vertical bands, so the head's own path is lowered to the top of the head
  var headOut = abs(headOutline(slump)), headTop = Math.min.apply(null, headOut.map(function (q) { return q[1]; }));
  var headPath = tower.chains.head().map(function (q) { return [q[0], Math.max(q[1], headTop - 3)]; });
  bundle(headPath, headOut, STRAYS.head, 0.5, POSES ? 190 : 140, 0, null, Math.min(0.85, (p.usage - 1) * 0.45));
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
  var failing = p.dropped > LIMIT;                 // yellow up to 2%, red above it
  var parts = [];
  [-1, 1].forEach(function (side) {
    ["outer", "arm"].forEach(function (kind) {        // not the inner line: it runs straight down the steel, and its strokes read as vertical bars
      var line = resample(figure(kind, side, p.media / 100).map(function (q) { return [cx + q[0], q[1]]; }), 200);
      for (var r = 0; r < shade(side) * 2; r++) parts.push(line); // more on the shadow side
    });
  });
  // a breakaway has to leave the steel: stretches that lie on the tower's own
  // members would only trace them as red bars, so those are never chosen
  function offSteel(q) {
    for (var m = 0; m < tower.members.length; m++) {
      var a = tower.members[m].a, b = tower.members[m].b, abx = b[0] - a[0], aby = b[1] - a[1];
      var t = Math.max(0, Math.min(1, ((q[0] - a[0]) * abx + (q[1] - a[1]) * aby) / ((abx * abx + aby * aby) || 1)));
      if (Math.hypot(q[0] - a[0] - abx * t, q[1] - a[1] - aby * t) < 9) return false;
    }
    return true;
  }
  var free = new Map(), taken = new Map();
  parts.forEach(function (l) { if (!free.has(l)) free.set(l, l.map(offSteel)); });
  for (var k = 0; k < count; k++) {
    var line = chance.pick(parts), n = line.length - 1, mask = free.get(line);
    var span = Math.round(n * chance.range(0.15, 0.4));
    var start = -1, pts = [];
    var used = taken.get(line) || (taken.set(line, new Array(n + 1).fill(0)), taken.get(line));
    function covered(s0) {           // how much of this stretch earlier outages already lie on
      var hit = 0;
      for (var c = s0; c <= s0 + span; c++) if (used[c]) hit++;
      return hit / (span + 1);
    }
    // A breakaway should leave the steel from a stretch of the figure that is clear of it. Where there is
    // none left (the body crouched or folded inside the steel, or the clear stretches already taken), the
    // outage peels away from the steel as it goes, and one on ground that is already taken fans out wider,
    // so they spread around the figure instead of piling up into a lump.
    var peel = 0, peelEnd = chance.random() < 0.5, fan = 0;
    for (var tries = 0; tries < 16 && start < 0; tries++) {
      var s0 = chance.int(0, n - span), ok = true;
      for (var c = s0; c <= s0 + span; c += 2) if (!mask[c]) { ok = false; break; }
      if (ok && covered(s0) < 0.5) start = s0;
    }
    if (start >= 0) fan = covered(start);
    else {
      var best = 2;
      for (var again = 0; again < 10; again++) { var s1 = chance.int(0, n - span), cv = covered(s1); if (cv < best) { best = cv; start = s1; } }
      fan = Math.min(1, best);
      peel = chance.range(10, 26) * (1 + 0.6 * fan);
    }
    for (var u = start; u <= start + span; u++) used[u] = 1;
    var drift = chance.gauss(0, 2.5 + (peel ? 5 : 7) * fan);
    for (var i = start; i <= start + span; i += 2) {
      var a = line[Math.max(0, i - 1)], b = line[Math.min(n, i + 1)];
      var tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1;
      var out = 0;
      if (peel) { var f = (i - start) / span; out = peel * f * f * (3 - 2 * f); if (peelEnd) out = peel * (1 - f) * (1 - f) * (1 + 2 * f); }
      var side = line[i][0] >= cx ? 1 : -1;
      pts.push([line[i][0] - ty / tl * drift + side * out, line[i][1] + tx / tl * drift]);
    }
    // the break: one end carries straight on, away from the figure
    var end = chance.random() < 0.5;
    var p1 = end ? pts[pts.length - 1] : pts[0], p0 = end ? pts[pts.length - 4] : pts[3];
    var dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1;
    var len = chance.range(15, 60), turn = chance.range(-0.12, 0.12);
    // a break never carries on straight up or down: a near-vertical one swings outwards, away from the tower
    if (Math.abs(dx) < dl * 0.5) turn += (p1[0] >= cx ? -1 : 1) * Math.sign(dy || 1) * chance.range(0.7, 1.1);
    var ux = (dx * Math.cos(turn) - dy * Math.sin(turn)) / dl, uy = (dx * Math.sin(turn) + dy * Math.cos(turn)) / dl;
    var tip = [p1[0] + ux * len, p1[1] + uy * len];
    if (end) pts.push(tip); else pts.unshift(tip);
    pen.stroke(failing ? FAIL : WARN);
    taper(pen, pts);
  }
}

function stray(path, outline, pull, loose, chance, far, steady, marks) {
  var reachMax = far || REACH;
  var N = 140, P = resample(path, N), pts = [];
  var C = marks ? resampleMarked(outline, marks.o, shares(path, marks.p), N) : resample(outline, N);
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

// the share of a line's length that lies between each pair of marked vertices
function shares(line, marks) {
  var lens = [0];
  for (var i = 1; i < line.length; i++) lens.push(lens[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  var total = lens[lens.length - 1] || 1;
  return marks.slice(1).map(function (m, k) { return (lens[m] - lens[marks[k]]) / total; });
}

// n+1 points along a line, spaced so that each stretch between marked vertices
// gets the given share: the knee lines up with the knee, the shoulder with the shoulder
function resampleMarked(line, marks, share, n) {
  var out = [], done = 0, last = 0;
  for (var s = 0; s < share.length; s++) {
    var part = line.slice(marks[s], marks[s + 1] + 1);
    var end = s === share.length - 1 ? n : Math.round((done + share[s]) * n);
    var count = Math.max(1, end - last);
    var pts = resample(part, count);
    for (var k = (s === 0 ? 0 : 1); k < pts.length; k++) out.push(pts[k]);
    last = end; done += share[s];
  }
  while (out.length < n + 1) out.push(out[out.length - 1]);
  return out.slice(0, n + 1);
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
  if (POSES) return poseHead(slump);
  var a = UPRIGHT.head, b = SLUMPED.head;
  var hx = a.x + (b.x - a.x) * slump, hy = a.y + (b.y - a.y) * slump, tilt = a.tilt + (b.tilt - a.tilt) * slump;
  var rx = 24, ry = 20, pts = [[-20, 195]];   // a little wider than the tower's body, so it shows
  for (var k = 0; k <= 20; k++) {
    var f = -0.2 * Math.PI - 1.6 * Math.PI * k / 20;
    var x = rx * Math.sin(f), y = ry * Math.cos(f);
    pts.push([hx + x * Math.cos(tilt) - y * Math.sin(tilt), hy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  pts.push([20, 195]);
  return pts.map(warp);
}

// the figure's outline for one part and side, slump 0 (upright) to 1 (slumped)
function figure(kind, side, slump) {
  if (POSES) return poseFigure(kind, side, slump);
  var a = UPRIGHT[kind][side], b = SLUMPED[kind][side];
  return a.map(function (q, i) {
    return warp([q[0] + (b[i][0] - q[0]) * slump, q[1] + (b[i][1] - q[1]) * slump]);
  });
}

// ---------- the pose: different every time ----------
// The hidden figure is a body made of joints (hips, knees, ankles, shoulders,
// elbows, hands, a head), set into the tower anew for every seed. Each pose
// says what the two hands are doing and how the body is carrying itself:
// both hands up on the beam; one reaching and the other on a knee; arms out
// along the shoulder arm; folded in on itself; kneeling; bent right over;
// hands on the head. The tower's lines then show it: strands bend towards
// wherever the limbs are, and the braces and cross-arms the hands grip, the
// leg that takes the weight and the steel the body lies across all thicken.
// Set POSES to false to go back to the one fixed pose.
//
//   hands   what each hand holds: "beam" (top cross-arm), "shoulder" (the
//           second), "low" (the lowest), "knee", "hang", "chest", "head"
//   bend    the arm's length against its natural length: 0 = held straight
//   crouch  how far the hips sink (0 to 0.5 of the leg)
//   bow     how far the torso folds forward (0 to 1)
//   lean    the torso tips towards the first hand's side (−1 to 1)
//   tilt    the first hand's shoulder rides higher than the other
//   stance  how wide the feet stand, against the tower's base
//   knee    how much a standing knee bends even before the hips sink
//   kneel   which hand's side has a knee on the ground (1 first, 2 second)
//   headTilt  how far the head tips
// Ranges are [low, high]; a pair of ranges is one for each hand.

var CURRENT_SEED = 1;
var WIRES_ON = true;         // set to false to switch the wires off
function nullPen() { var n = { width: 0, height: 0 }; ["stroke", "weight", "fill", "layer", "line", "polyline", "circle", "rect", "path"].forEach(function (m) { n[m] = function () { return n; }; }); n.count = function () { return 0; }; return n; }
var WIRES_CROSS = true;     // true: each wire also runs on through the tower to the far side; false: it only runs out from its own cross-arm
var ARMS_ON_WIRES = false;   // true: a gripping arm carries on past the insulator and along the wire
var POSES = true;
var POSE = null;

var PRESETS = {
  atlas:    { w: 3,   hands: ["beam", "beam"], bend: [[0.95, 1.2], [0.95, 1.2]], crouch: [0, 0.1], bow: [0, 0.15], lean: [-0.1, 0.1], tilt: [-0.05, 0.05], stance: [0.95, 1.05], knee: [0.05, 0.25], headTilt: [0.1, 0.3] },
  overhead: { w: 1,   hands: ["beam", "beam"], bend: [0, 0], crouch: [0, 0.04], bow: 0, lean: [-0.05, 0.05], tilt: 0, stance: [0.7, 0.85], knee: [0, 0.05], headTilt: [-0.3, -0.1] },
  reach:    { w: 2,   hands: ["beam", "knee"], bend: [[0.4, 0.9], [0.9, 1.1]], crouch: [0.15, 0.3], bow: [0.2, 0.4], lean: [0.28, 0.42], tilt: [0.5, 0.8], stance: [1.0, 1.2], knee: [0.15, 0.35], headTilt: [0.2, 0.4] },
  balance:  { w: 1.5, hands: ["shoulder", "shoulder"], bend: [0, 0], crouch: [0.05, 0.2], bow: [0.3, 0.5], lean: [-0.05, 0.05], tilt: [-0.1, 0.1], stance: [0.95, 1.1], knee: [0.05, 0.2], headTilt: [0.15, 0.35] },
  fold:     { w: 1.5, hands: ["chest", "chest"], bend: [[0.9, 1.1], [0.9, 1.1]], crouch: [0.5, 0.6], bow: [0.55, 0.85], lean: [-0.15, 0.15], tilt: [-0.1, 0.1], stance: [0.7, 0.9], knee: [0.1, 0.3], headTilt: [0.3, 0.5] },
  kneel:    { w: 1.5, hands: ["beam", "knee"], bend: [[0.5, 1.0], [0.9, 1.1]], crouch: [0.3, 0.38], bow: [0.25, 0.45], lean: [0.15, 0.3], tilt: [0.4, 0.7], stance: [1.0, 1.15], knee: [0.1, 0.25], kneel: 2, headTilt: [0.2, 0.4] },
  stoop:    { w: 1.5, hands: ["knee", "knee"], bend: [[0.8, 1.0], [0.8, 1.0]], crouch: [0.3, 0.42], bow: [0.9, 1], lean: [-0.2, 0.2], tilt: [-0.2, 0.2], stance: [1.1, 1.3], knee: [0.1, 0.3], headTilt: [0.2, 0.4] },
  sling:    { w: 1.5, hands: ["beam", "hang"], bend: [[0.4, 0.9], [0, 0.3]], crouch: [0.05, 0.2], bow: [0.1, 0.3], lean: [0.15, 0.3], tilt: [0.6, 1.0], stance: [0.9, 1.1], knee: [0.1, 0.3], headTilt: [0.1, 0.3] },
  cradle:   { w: 1,   hands: ["head", "head"], bend: [[0.9, 1.1], [0.9, 1.1]], crouch: [0.25, 0.4], bow: [0.4, 0.7], lean: [-0.1, 0.1], tilt: [-0.1, 0.1], stance: [0.8, 1.0], knee: [0.1, 0.3], headTilt: [0.3, 0.5] },
  stride:   { w: 1.5, hands: ["beam", "low"], bend: [[0.6, 1.0], [0.6, 1.0]], crouch: [0.15, 0.3], bow: [0.1, 0.3], lean: [-0.3, -0.15], tilt: [0.3, 0.6], stance: [[1.25, 1.4], [0.55, 0.75]], knee: [[0.1, 0.2], [0.2, 0.4]], headTilt: [0.1, 0.3] }
};

function makePose(tower, chance, slump) {
  var names = Object.keys(PRESETS), total = 0, name = names[0];
  names.forEach(function (n) { total += PRESETS[n].w; });
  var t = chance.random() * total;
  for (var i = 0; i < names.length; i++) { t -= PRESETS[names[i]].w; if (t <= 0) { name = names[i]; break; } }
  var P = PRESETS[name], first = chance.random() < 0.5 ? -1 : 1;
  function R(v) { return Array.isArray(v) ? chance.range(v[0], v[1]) : v; }
  function per(field, i) { return Array.isArray(field[0]) ? R(field[i]) : R(field); }
  var pose = { name: name, first: first, cx: tower.cx, tips: tower.tips, cache: {}, grip: {}, hands: {}, bend: {}, stance: {}, knee: {}, weight: {}, kneel: 0 };
  var shared = { stance: R(P.stance[0] !== undefined && !Array.isArray(P.stance[0]) ? P.stance : P.stance[0]) };
  [0, 1].forEach(function (i) {
    var s = i === 0 ? first : -first;
    pose.hands[s] = P.hands[i];
    pose.bend[s] = R(P.bend[i]);
    pose.stance[s] = Array.isArray(P.stance[0]) ? R(P.stance[i]) : shared.stance;
    pose.knee[s] = per(P.knee, i);
    var lows = tower.tips.filter(function (q) { return q.side === s; }).map(function (q) { return q.level; });
    var kind = P.hands[i];
    pose.grip[s] = kind === "beam" ? { level: 2 } : kind === "shoulder" ? { level: 1 } : kind === "low" ? { level: Math.min.apply(null, lows) } : {};
    if (P.kneel === i + 1) pose.kneel = s;
  });
  pose.crouch = R(P.crouch); pose.bow = R(P.bow);
  pose.lean = R(P.lean) * first; pose.tilt = R(P.tilt);
  pose.headTilt = R(P.headTilt) * first;
  var heavy = chance.random() < 0.5 ? first : -first;       // the leg that takes the weight
  pose.weight[heavy] = 1.25; pose.weight[-heavy] = 0.75;
  POSE = pose;
  return pose;
}

// the joints, as [mm from the centre line, height in mm], for a given slump
function poseJoints(slump) {
  var P = POSE;
  if (P.cache[slump]) return P.cache[slump];
  var S = SHAPE, cx = P.cx;
  var legLen = S.ground - S.waist;
  var k = Z.limb * Math.max(0.8, Math.min(1.2, (S.ground - S.shoulder) / (REF.ground - REF.shoulder)));
  var sink = Math.min(0.5, P.crouch + 0.17 * slump), bow = Math.min(1, P.bow + 0.45 * slump);
  var hipY0 = S.waist + 0.05 * legLen, T0 = hipY0 - S.shoulder;
  var pelvisY = hipY0 + sink * legLen, T = T0 * (1 - 0.5 * bow), neckY = pelvisY - T;
  var px = -P.lean * 0.2 * T0, nx = px + P.lean * 1.2 * T;
  var shHalf = Z.shoulder * k * (1 - 0.06 * slump), shY = neckY + 10 * k;
  var hb = Math.min(1, P.bow * 1.1 + slump * 0.9);
  var J = { k: k, px: px, nx: nx, pelvisY: pelvisY, neckY: neckY, T: T, head: [nx + 4 * k + P.headTilt * 8, neckY + k * (-13 + 19 * hb)],
            sh: {}, hip: {}, knee: {}, ankle: {}, hand: {}, elbow: {}, c: {} };
  var tips = P.tips;
  function tipOf(level, s) {
    var q = tips.filter(function (t) { return t.side === s && t.level === level; })[0];
    return q ? [q.x - cx, q.y] : null;
  }
  function away(u, s) {                        // a direction at right angles to u, pointing outwards (or down)
    var n = [-u[1], u[0]];
    if (n[0] * s < 0) n = [-n[0], -n[1]];
    if (Math.abs(n[0]) < 0.25 && n[1] < 0) n = [-n[0], -n[1]];
    return n;
  }
  [-1, 1].forEach(function (s) {
    var H = [px + s * 20 * k, pelvisY];
    var A = [s * S.baseHalf * 0.97 * P.stance[s], S.ground], K;
    if (P.kneel === s) {                       // a knee on the ground, the foot trailing out behind
      K = [H[0] + s * 14 * k, S.ground - 9 * k];
      A = [K[0] + s * 28 * k, S.ground - 5 * k];
    } else {
      var dx = A[0] - H[0], dy = A[1] - H[1], d = Math.max(1, Math.hypot(dx, dy));
      var L = Math.max(d * 1.02, (S.ground - hipY0) * (1.04 + P.knee[s]));
      var h = 0.4 * Math.sqrt(Math.max(0, (L / 2) * (L / 2) - (d / 2) * (d / 2)));   // knees bow out, less than the hips' drop would say
      var n = away([dx / d, dy / d], s);
      K = [(H[0] + A[0]) / 2 + n[0] * h, (H[1] + A[1]) / 2 + n[1] * h];
    }
    J.hip[s] = H; J.ankle[s] = A; J.knee[s] = K;
  });
  [-1, 1].forEach(function (s) {
    var side = s === P.first ? -1 : 1;
    var Sh = [nx + s * shHalf, shY + side * P.tilt * 30 * k];
    J.sh[s] = Sh;
    var kind = P.hands[s], T2;
    if (kind === "beam") T2 = tipOf(2, s);
    else if (kind === "shoulder") T2 = tipOf(1, s);
    else if (kind === "low") T2 = tipOf(P.grip[s].level, s);
    else if (kind === "knee") T2 = [J.knee[s][0] + s * 2 * k, J.knee[s][1] - 4 * k];
    else if (kind === "hang") T2 = [Sh[0] + s * 6 * k, pelvisY + 10 * k];
    else if (kind === "chest") T2 = [nx + s * 9 * k, neckY + 0.5 * T];
    else T2 = [J.head[0] + s * 26 * k, J.head[1] + 3 * k];          // head
    if (!T2) T2 = tipOf(1, s);
    var dx2 = T2[0] - Sh[0], dy2 = T2[1] - Sh[1], d2 = Math.max(1, Math.hypot(dx2, dy2));
    var L2 = P.bend[s] === 0 ? d2 * 1.03 : Math.max(d2 * 1.03, Z.armLen * k * P.bend[s]);
    var h2 = Math.sqrt(Math.max(0, (L2 / 2) * (L2 / 2) - (d2 / 2) * (d2 / 2)));
    var n2 = away([dx2 / d2, dy2 / d2], s);
    J.hand[s] = T2; J.c[s] = n2;
    J.elbow[s] = [(Sh[0] + T2[0]) / 2 + n2[0] * h2, (Sh[1] + T2[1]) / 2 + n2[1] * h2];
  });
  P.cache[slump] = J;
  return J;
}

function poseFigure(kind, s, slump) {
  var J = poseJoints(slump), k = J.k, S = SHAPE;
  var A = J.ankle[s], K = J.knee[s], H = J.hip[s], Sh = J.sh[s], E = J.elbow[s], T = J.hand[s], c = J.c[s];
  function torso(u, half) { return [J.px + (J.nx - J.px) * u + s * half * k, J.pelvisY + (J.neckY - J.pelvisY) * u]; }
  function off(q, d, f) { return [q[0] + c[0] * d * k * f, q[1] + c[1] * d * k * f]; }
  if (kind === "outer") {
    return [[A[0] + s * 10 * k, A[1]], [K[0] + s * 15 * k, K[1]], [H[0] + s * 22 * k, H[1]],
            torso(0.22, 30), torso(0.55, 33), torso(0.85, 37),
            [Sh[0] + s * 3 * k, Sh[1] + 5 * k], [Sh[0], Sh[1] - 5 * k], [J.nx + s * 14 * k, J.neckY - 2 * k],
            [J.head[0] + s * 20 * k, J.head[1] - 6 * k], [s * S.topHalf, S.top]];
  }
  if (kind === "inner") {
    return [[A[0] - s * 10 * k, A[1]], [K[0] - s * 13 * k, K[1]], [J.px, J.pelvisY + 3 * k], [s * S.waistHalf, S.waist]];
  }
  var neck = [J.nx + s * 20 * k, J.neckY];
  var mid = [(E[0] + T[0]) / 2, (E[1] + T[1]) / 2], up = [Sh[0] + (E[0] - Sh[0]) * 0.25, Sh[1] + (E[1] - Sh[1]) * 0.25];
  if (kind === "arm") {      // the outside of the bend: shoulder, elbow, forearm, hand
    return [neck, off(Sh, 7, 1), off(E, 8, 1), off(mid, 6, 1), [T[0] + c[0] * 4 * k, T[1] + c[1] * 4 * k + 3]];
  }
  return [neck, off(up, 7, -1), off(E, 6, -1), off(mid, 6, -1), [T[0] - c[0] * 4 * k, T[1] - c[1] * 4 * k + 3]];   // armIn: the inside of the bend
}

function poseHead(slump) {
  var J = poseJoints(slump), k = Z.head * Math.max(0.9, Math.min(1.1, J.k / Z.limb));
  var hx = J.head[0], hy = J.head[1], tilt = POSE.headTilt * 0.6 + 0.1 * slump * POSE.first;
  var rx = 24 * k, ry = 20 * k, pts = [[J.nx - 18 * J.k, J.neckY]];
  for (var i = 0; i <= 20; i++) {
    var f = -0.2 * Math.PI - 1.6 * Math.PI * i / 20;
    var x = rx * Math.sin(f), y = ry * Math.cos(f);
    pts.push([hx + x * Math.cos(tilt) - y * Math.sin(tilt), hy + x * Math.sin(tilt) + y * Math.cos(tilt)]);
  }
  pts.push([J.nx + 18 * J.k, J.neckY]);
  return pts;
}

// ---------- the tower: different every time ----------
// A front view of a lattice transmission tower, built fresh from the seed:
// how tall, how broad, how sharply it narrows at the waist, how many
// cross-arm levels and how long they reach, which bracing pattern fills it,
// how tall the peak. Real towers vary in all of these. Whatever it draws, it
// keeps the parts that make a body: two legs, a waist, shoulders (the second
// cross-arm), a beam to hold up (the top cross-arm) and a head (the peak).
// Set GENERATIVE to false to go back to the one fixed tower.

var GENERATIVE = true;

// the fixed tower the hidden figure was first drawn on; the figure is
// stretched from this onto whatever tower is built
var REF = {
  ground: 549, waist: 285, top: 125, peak: 75, beam: 150, shoulder: 195,
  baseHalf: 95, waistHalf: 22, topHalf: 18, beamReach: 74, shoulderReach: 92, droop: 0,
  insulator: 9, bundle: 1, towardsY: 40,
  wires: [{ side: -1, level: 2, sag: 12 }, { side: 1, level: 2, sag: 14 },
          { side: -1, level: 1, sag: 18, low: true }, { side: 1, level: 1, sag: 22, low: true }],
  extras: [{ y: 245, reach: 78 }], lower: [549, 470, 400, 345, 305, 285],
  lowerBrace: "X", upperBrace: "X", depth: 14, crossbar: false
};
var SHAPE = REF;

// Towers come in families, like real tower types, so two seeds can look as
// different as a tall double-circuit tower and a squat broad one. Within a
// family every measurement still varies. [low, high] ranges, in mm.
var FAMILIES = {
  tall:    { waist: [235, 265], neck: [95, 125], beamGap: [44, 60], peak: [55, 85], base: [62, 82],
             waistHalf: [14, 19], beamReach: [56, 72], shoulderReach: [70, 88], extras: [1, 2], panels: [6, 8] },
  stocky:  { waist: [305, 345], neck: [58, 78], beamGap: [30, 40], peak: [30, 48], base: [84, 102],
             waistHalf: [22, 30], beamReach: [66, 84], shoulderReach: [78, 96], extras: [0, 1], panels: [3, 4] },
  broad:   { waist: [275, 305], neck: [70, 90], beamGap: [30, 42], peak: [42, 64], base: [76, 92],
             waistHalf: [18, 24], beamReach: [76, 96], shoulderReach: [72, 88], extras: [0, 0], panels: [4, 5] },
  slender: { waist: [255, 290], neck: [80, 100], beamGap: [40, 55], peak: [70, 110], base: [72, 92],
             waistHalf: [12, 16], beamReach: [70, 90], shoulderReach: [86, 110], extras: [1, 2], panels: [5, 7] }
};

function makeShape(page, chance) {
  if (!GENERATIVE) return REF;
  var F = FAMILIES[chance.pick(["tall", "stocky", "broad", "slender"])];
  function pick(r) { return chance.range(r[0], r[1]); }
  var ground = page.height - 45;
  var waist = pick(F.waist);
  var shoulder = waist - pick(F.neck);
  var beam = shoulder - pick(F.beamGap);
  var top = beam - chance.range(14, 30);
  var peak = Math.max(30, top - pick(F.peak));
  var waistHalf = pick(F.waistHalf), topHalf = Math.max(9, waistHalf * chance.range(0.55, 0.9));
  var shape = {
    ground: ground, waist: waist, top: top, peak: peak, beam: beam, shoulder: shoulder,
    baseHalf: pick(F.base), waistHalf: waistHalf, topHalf: topHalf,
    beamReach: pick(F.beamReach), shoulderReach: pick(F.shoulderReach),
    droop: chance.range(-6, 16),                  // cross-arm tips angled up or down
    extras: [], depth: chance.range(9, 26), crossbar: chance.random() < 0.4,
    lowerBrace: chance.pick(["X", "X", "K", "W"]), upperBrace: chance.pick(["X", "K", "W"])
  };
  // the wires: always the top pair (the figure's hands hold them), usually the
  // shoulder pair, sometimes only one side of it, sometimes the arms below,
  // sometimes an earth wire off the peak. Each sags its own amount; a real
  // line strung tight in winter barely dips, a hot afternoon line droops.
  shape.insulator = chance.range(5, 16);
  shape.bundle = chance.pick([1, 1, 2, 2]);       // conductors per phase: single, twin or triple
  shape.towardsY = chance.range(-40, 110);          // how steeply the line comes in from the left
  var slack = chance.range(4, 18);
  function sag() { return slack * chance.range(0.75, 1.3); }
  shape.wires = [{ side: -1, level: 2, sag: sag() }, { side: 1, level: 2, sag: sag() }];
  var sh = chance.random();
  if (sh < 0.75) shape.wires.push({ side: -1, level: 1, sag: sag(), low: true }, { side: 1, level: 1, sag: sag(), low: true });
  else if (sh < 0.9) shape.wires.push({ side: chance.pick([-1, 1]), level: 1, sag: sag(), low: true });
  if (chance.random() < 0.45) shape.wires.push({ peak: true, sag: sag() * 0.7 });
  var more = chance.int(F.extras[0], F.extras[1]);
  for (var e = 1; e <= more; e++) {
    shape.extras.push({ y: shoulder + (waist - shoulder) * e / (more + 1) * 0.9, reach: chance.range(0.7, 1.05) * shape.shoulderReach });
    if (chance.random() < 0.5) shape.wires.push({ side: -1, level: 1 - e, sag: sag() }, { side: 1, level: 1 - e, sag: sag() });
  }
  var n = chance.int(F.panels[0], F.panels[1]), r = chance.range(0.78, 0.95), sum = 0, hs = [];
  for (var k = 0; k < n; k++) { hs.push(Math.pow(r, k)); sum += hs[k]; }
  var y = ground; shape.lower = [ground];
  hs.forEach(function (h) { y -= (ground - waist) * h / sum; shape.lower.push(y); });
  shape.lower[shape.lower.length - 1] = waist;
  return shape;
}

// half the body's width at a height, on a given shape
function bodyHalf(S, y) {
  if (y >= S.waist) return S.waistHalf + (S.baseHalf - S.waistHalf) * (y - S.waist) / (S.ground - S.waist);
  if (y >= S.top) return S.topHalf + (S.waistHalf - S.topHalf) * (y - S.top) / (S.waist - S.top);
  return S.topHalf;
}

// stretch a point of the figure (x from the centre line, y down the page)
// from the reference tower onto this one, landmark by landmark, so the
// shoulders stay on the shoulders and the hands stay on the beam
function warp(q) {
  var R = REF, S = SHAPE;
  if (S === R) return q;
  var ry = [R.peak, R.top, R.beam, R.shoulder, R.waist, R.ground];
  var sy = [S.peak, S.top, S.beam, S.shoulder, S.waist, S.ground];
  var y = q[1], k = 0;
  while (k < ry.length - 2 && y > ry[k + 1]) k++;
  var y2 = sy[k] + (sy[k + 1] - sy[k]) * (y - ry[k]) / (ry[k + 1] - ry[k]);
  var ax = Math.abs(q[0]), sign = q[0] < 0 ? -1 : 1;
  var rh = bodyHalf(R, y), nh = bodyHalf(S, y2), x2;
  if (ax <= rh || y >= R.waist) {
    x2 = ax * nh / rh;
  } else {
    var beamR = (S.beamReach - bodyHalf(S, S.beam)) / (R.beamReach - bodyHalf(R, R.beam));
    var shR = (S.shoulderReach - bodyHalf(S, S.shoulder)) / (R.shoulderReach - bodyHalf(R, R.shoulder));
    var t = Math.max(0, Math.min(1, (y - R.beam) / (R.shoulder - R.beam)));
    var armR = beamR + (shR - beamR) * t;
    var toWaist = Math.max(0, Math.min(1, (y - R.shoulder) / (R.waist - R.shoulder)));
    x2 = nh + (ax - rh) * (armR + (1 - armR) * toWaist);
  }
  return [sign * x2, y2];
}

function buildTower(page, chance) {
  var S = SHAPE = makeShape(page, chance);
  var cx = page.width / 2;
  var members = [];
  function add(a, b, role, lift, extra) {
    var m = { a: a, b: b, role: role, lift: lift };
    if (extra) for (var k in extra) m[k] = extra[k];
    members.push(m);
  }
  function half(y) { return bodyHalf(S, y); }
  // one braced panel between a lower and an upper height
  function panel(y0, y1, chord, pattern, i, lift) {
    var h0 = half(y0), h1 = half(y1);
    add([cx - h0, y0], [cx - h1, y1], chord, lift);
    add([cx + h0, y0], [cx + h1, y1], chord, lift);
    if (pattern === "X") {
      add([cx - h0, y0], [cx + h1, y1], "brace");
      add([cx + h0, y0], [cx - h1, y1], "brace");
    } else if (pattern === "K") {
      add([cx - h0, y0], [cx, y1], "brace");
      add([cx + h0, y0], [cx, y1], "brace");
    } else {                                   // W: a zigzag, one diagonal a panel
      if (i % 2) add([cx - h0, y0], [cx + h1, y1], "brace");
      else add([cx + h0, y0], [cx - h1, y1], "brace");
    }
    add([cx - h1, y1], [cx + h1, y1], "strut");
  }

  // the legs
  var levels = S.lower;
  add([cx - S.baseHalf, S.ground], [cx + S.baseHalf, S.ground], "strut");
  for (var i = 0; i < levels.length - 1; i++) {
    panel(levels[i], levels[i + 1], "leg", S.lowerBrace, i, 1 - 0.25 * i / Math.max(1, levels.length - 2));
  }

  // the upper body, split at every cross-arm, with an extra panel where a gap is tall
  var marks = [S.waist].concat(S.extras.map(function (e) { return e.y; }).sort(function (a, b) { return b - a; }))
    .concat([S.shoulder, S.beam, S.top]);
  var upper = [marks[0]];
  for (var m = 1; m < marks.length; m++) {
    if (marks[m - 1] - marks[m] > 58) upper.push((marks[m - 1] + marks[m]) / 2);
    upper.push(marks[m]);
  }
  for (var j = 0; j < upper.length - 1; j++) panel(upper[j], upper[j + 1], "spine", S.upperBrace, j);

  // the cross-arms: the beam (top), the shoulders (second), and any below
  var arms = [{ y: S.beam, reach: S.beamReach, level: 2, role: "arm" },
              { y: S.shoulder, reach: S.shoulderReach, level: 1, role: "shoulder" }]
    .concat(S.extras.map(function (e, n) { return { y: e.y, reach: e.reach, level: -n, role: "arm" }; }));
  var tips = [];
  arms.forEach(function (arm) {
    var w = half(arm.y);
    [-1, 1].forEach(function (side) {
      var root = [cx + side * w, arm.y], rootLow = [cx + side * half(arm.y + S.depth), arm.y + S.depth];
      var tip = [cx + side * arm.reach, arm.y + (S.droop || 0)];
      add(root, tip, arm.role, null, { side: side, level: arm.level });
      add(rootLow, tip, arm.role, null, { under: true, side: side, level: arm.level });
      add(rootLow, [cx + side * (w + (arm.reach - w) / 2), arm.y], "brace", null, { side: side, level: arm.level });
      tips.push({ x: tip[0], y: tip[1], side: side, level: arm.level });
    });
  });

  // the head: the earth peak, sometimes with a little crossbar
  add([cx - S.topHalf, S.top], [cx, S.peak], "peak");
  add([cx + S.topHalf, S.top], [cx, S.peak], "peak");
  add([cx, S.top], [cx, S.peak], "peak", null, { centre: true });
  if (S.crossbar) {
    var yb = S.top - (S.top - S.peak) * 0.4, wb = S.topHalf * 0.6 + 6;
    add([cx - wb, yb], [cx + wb, yb], "strut");
  }

  // the long paths the strays follow
  var chains = {
    outer: function (side) {
      var pts = levels.map(function (y) { return [cx + side * half(y), y]; });
      var marks = [0, levels.length - 1];       // the foot, the hip (the tower's waist), the shoulder, the top
      upper.slice(1).forEach(function (y) { pts.push([cx + side * half(y), y]); if (y === S.shoulder) marks.push(pts.length - 1); });
      marks.push(pts.length - 1);
      pts.marks = marks;
      return pts;   // ends at the top of the body; the head has its own strays
    },
    inner: function (side) { return levels.map(function (y) { return [cx + side * half(y), y]; }); },
    arm: function (side, grip) {   // from the shoulder to whatever the hand holds, or down the body if it holds nothing
      if (grip && grip.level != null) {
        var tip = tips.filter(function (q) { return q.side === side && q.level === grip.level; })[0];
        if (tip) {
          var y0 = grip.level === 2 ? S.shoulder : tip.y;      // the beam is reached up the body; the others straight out
          var under = S.beam + (S.shoulder - S.beam) * 0.3;
          if (grip.level === 2) return [[cx + side * half(S.shoulder), S.shoulder], [cx + side * half(under), under], [tip.x, tip.y]];
          return [[cx + side * half(y0), y0], [cx + side * (half(y0) + (Math.abs(tip.x - cx) - half(y0)) * 0.5), tip.y], [tip.x, tip.y]];
        }
      }
      var low = S.shoulder + (S.waist - S.shoulder) * 0.55;       // a free arm hangs from the shoulder, down the body
      return [[cx + side * half(S.shoulder), S.shoulder], [cx + side * half(low), low], [cx + side * half(S.waist), S.waist]];
    },
    armDropped: function (side) { // straight out along the shoulder arm
      return [[cx + side * half(S.shoulder), S.shoulder], [cx + side * S.shoulderReach, S.shoulder]];
    },
    head: function () {         // up the body, over the peak, and down again
      return [[cx - half(S.shoulder), S.shoulder], [cx - half(S.beam), S.beam], [cx - S.topHalf, S.top], [cx, S.peak],
              [cx + S.topHalf, S.top], [cx + half(S.beam), S.beam], [cx + half(S.shoulder), S.shoulder]];
    }
  };

  return { cx: cx, members: members, tips: tips, chains: chains, peak: [cx, S.peak], ground: S.ground, baseHalf: S.baseHalf };
}
