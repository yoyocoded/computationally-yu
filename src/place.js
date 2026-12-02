// ---------- where Atlas stands: the seed decides ----------
// Bengaluru's 198 BBMP wards, [ward number, name, people per km², population], 2011 Census.
// Copied from data/bbmp-wards-2011.csv; data/SOURCES.md says where it comes from.
// Seed 1 stands Atlas in ward 1, seed 2 in ward 2, and so on; seed 199 starts again.
// Nothing here is random: everything follows straight from the ward.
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
export function placeFor(seed) {
  var w = WARDS[((Number(seed) - 1) % WARDS.length + WARDS.length) % WARDS.length];
  return {
    ward: w[0], name: w[1], density: w[2], population: w[3],
    people: Math.round(1400 * Math.sqrt(w[2] / MEDIAN_DENSITY)),
    coverage: 0.2 * Math.sqrt(MAX_DENSITY / w[2])   // km
  };
}
