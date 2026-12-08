# Counts what is in each of Bengaluru's 198 wards, from OpenStreetMap, and
# writes the counts into src/wardplaces.js for the press to read.
# Run from the project folder:  python tools/ward-places.py
# Reads data/bbmp-wards-2012.geojson and data/osm-bengaluru-places.csv
# (data/SOURCES.md says where both come from). Changes nothing in data/.
#
# Each place is one of four kinds, as in Xu et al. (2015):
#   home       housing areas and buildings marked as homes
#   office     offices, office and commercial buildings, commercial land
#   transport  railway, metro and bus stations
#   out        shops, restaurants, cafes, bars, cinemas, theatres (their "entertainment")
import json, csv, collections

wards = []
for f in json.load(open("data/bbmp-wards-2012.geojson", encoding="utf-8"))["features"]:
    polys = f["geometry"]["coordinates"]                   # a list of polygons, each [outer ring, holes...]
    xs = [p[0] for poly in polys for ring in poly for p in ring]
    ys = [p[1] for poly in polys for ring in poly for p in ring]
    wards.append((int(f["properties"]["WARD_NO"]), polys, (min(xs), min(ys), max(xs), max(ys))))

def inside(x, y, ring):                                    # is the point inside this ring? (count edge crossings)
    hit, j = False, len(ring) - 1
    for i in range(len(ring)):
        xi, yi, xj, yj = ring[i][0], ring[i][1], ring[j][0], ring[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            hit = not hit
        j = i
    return hit

def ward_of(x, y):
    for number, polys, (x0, y0, x1, y1) in wards:
        if x0 <= x <= x1 and y0 <= y <= y1:
            for poly in polys:
                if inside(x, y, poly[0]) and not any(inside(x, y, hole) for hole in poly[1:]):
                    return number
    return None

def kind_of(r):
    if r["railway"] in ("station", "halt") or r["public_transport"] == "station" or r["amenity"] == "bus_station":
        return "transport"
    if r["office"] or r["building"] in ("office", "commercial") or r["landuse"] == "commercial":
        return "office"
    if r["shop"] or r["amenity"] or r["landuse"] == "retail" or r["building"] == "retail":
        return "out"
    if r["landuse"] == "residential" or r["building"] in ("apartments", "residential", "house", "dormitory", "detached", "terrace"):
        return "home"
    return None

count = collections.defaultdict(collections.Counter)
for r in csv.DictReader(open("data/osm-bengaluru-places.csv", encoding="utf-8")):
    r = {k.lstrip("@"): v for k, v in r.items()}
    kind = kind_of(r)
    if not r["lat"] or not kind:
        continue
    w = ward_of(float(r["lon"]), float(r["lat"]))
    if w:
        count[w][kind] += 1

rows = []
for number, _, _ in sorted(wards):
    c = count[number]
    rows.append("  %d: [%d, %d, %d, %d]" % (number, c["home"], c["office"], c["transport"], c["out"]))
with open("src/wardplaces.js", "w", encoding="utf-8") as out:
    out.write("// ---------- what is in each ward ----------\n")
    out.write("// Places mapped on OpenStreetMap in each of the 198 wards: [homes, offices, transport, out].\n")
    out.write("// Written by tools/ward-places.py from data/osm-bengaluru-places.csv and\n")
    out.write("// data/bbmp-wards-2012.geojson. Don't edit by hand: run the script again.\n")
    out.write("export var PLACES = {\n" + ",\n".join(rows) + "\n};\n")
print("wrote src/wardplaces.js:", sum(sum(c.values()) for c in count.values()), "places in", len(count), "wards")
