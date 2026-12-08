# Data sources

For every file in data/: what it is, who published it, where you got it, and the date you downloaded it.

## hourly-load.csv

**What it is.** Atlas's load for each hour of a day, from 0 (the emptiest hour) to 1 (the heaviest). There is no public data for a single tower, so the load is read from how fast the mobile network is at each hour: the slower the network, the heavier the load.

**Who published it.** Opensignal, "India's 4G download speeds are up to 4.5 times faster at night", 23 January 2019, measured across 20 Indian cities. https://opensignal.com/2019/01/23/indias-4g-download-speeds-are-up-to-45-times-faster-at-night

**What comes from the source.** Three numbers and a shape: the fastest hour is 4 a.m. at 16.8 Mbps; the daily average is 6.5 Mbps; at the busiest hours speed drops 2.8 Mbps below that average, about 3.7 Mbps, and the slowest hour is 10 p.m. Speeds fall through the day after people wake up, reach their slowest at 10 p.m., and rise sharply to the 4 a.m. peak.

**What was filled in.** Opensignal gives no number for the other 22 hours. They were filled in by hand to follow that shape, and checked so that the day averages about 6.5 Mbps (it averages 6.47). The "source" column says which is which.

**How load is worked out.** load = (1/speed − 1/16.8) ÷ (1/3.7 − 1/16.8), so 4 a.m. is 0 and 10 p.m. is 1.

**Downloaded.** Read on 1 December 2026.

**Between the hours.** The drawings go in fifteen-minute steps, but the data is hourly. The load at, say, 7.30 a.m. is eased smoothly from the 7 a.m. value to the 8 a.m. value. Those in-between values are filled in, not measured.

## Bengaluru's wards

**File.** `bbmp-wards-2011.csv`: the 198 BBMP wards (the 2009–2023 map), with ward number, name, area in km², 2011 Census population, and people per km².

**Source.** Wikipedia, "List of wards in Bangalore (2009–2023)", which gives each ward's 2011 Census population and area. Read on 1 December 2026. Ward 124 (Hosahalli) and ward 171 (Gurappanapalya) have densities that don't match their population divided by area; the code uses the density column as given.

**How a ward becomes a tower.** A simplified model, not a measurement. Towers stand closer together where people live closer together, so neither the people on one tower nor its reach grow as fast as density does. Both follow the square root of density:
- people connected = 1,400 × √(ward density ÷ 23,819), where 1,400 is the national average per tower (1,170 million mobile subscribers over 840,167 towers, DoT) and 23,819 is the middle ward's density
- coverage = 200 m × √(118,059 ÷ ward density), where 200 m is how far a tower reaches in a dense Indian city and 118,059 is the densest ward (Padarayanapura)

**The dots.** One dot per 25 people of the ward's 2011 population. The yellow share is people connected × (0.2 + 0.8 × load): a fifth of them at the quietest moment, all of them at the busiest. A simplified model, not a measurement.

## Ward boundaries

**File.** `bbmp-wards-2012.geojson`: the outlines of the same 198 BBMP wards (the 2012 ward map), with ward number, name, area and 2011 population.

**Who published it.** DataMeet, Municipal_Spatial_Data repository, `Bangalore/BBMP_oldWards.geojson`. https://github.com/datameet/Municipal_Spatial_Data/tree/master/Bangalore. Licence: Creative Commons Attribution-ShareAlike 2.5 India (credit DataMeet).

**Downloaded.** 8 December 2026.

## What is in each ward (OpenStreetMap)

**File.** `osm-bengaluru-places.csv`: one row per mapped place in and around Bengaluru (latitude 12.83–13.15, longitude 77.46–77.79): offices, shops, restaurants, cafés, cinemas and other places to go out, railway, metro and bus stations, housing areas and buildings marked as homes. Each row has the place's centre and the OpenStreetMap tags that say what it is.

**Who published it.** © OpenStreetMap contributors, through the Overpass API (https://overpass-api.de). Licence: Open Database License 1.0 (credit OpenStreetMap).

**Downloaded.** 8 December 2026.

**Why.** To sort each ward's places into homes, offices, transport and places to go out, the way Wang et al. sorted mobile towers in Shanghai ("Understanding Mobile Traffic Patterns of Large Scale Cellular Towers in Urban Environment", IMC 2015, https://arxiv.org/abs/1510.04026). Their towers near homes, offices, stations and entertainment each had a differently shaped day.

**Limits.** OpenStreetMap is drawn by volunteers. Bengaluru's centre and its IT districts are mapped in detail; many crowded and poorer wards are barely mapped, and many homes are drawn without being marked as homes. A count of places is not a count of people.

## Each ward's own day

**The four kinds of day.** Read off Figure 6 of Wang et al. (2015): the weekday traffic of towers near homes, offices, stations and places to go out, and their average ("comprehensive") tower. Each curve was read hour by hour from the published picture, averaged over Monday to Friday, and scaled so its busiest hour is 1. Read on 8 December 2026. These are Shanghai in August 2014, not Bengaluru: no study of Bengaluru's towers by hour was found. Their peaks match the paper's Table 5: homes about 21:30, stations 8:00 and 18:00, places to go out 18:00, all quietest around 4:00–5:00.

**How a ward's day is made** (src/load.js; counts by tools/ward-places.py into src/wardplaces.js). A simplified model, not a measurement:
1. Mix the four kinds of day in the proportions of the ward's mapped places (homes, offices, stations, places to go out). The paper itself reads its average tower as a mix of the four.
2. Start from the city's measured day (Opensignal, above) and move it by however much that mix differs from the paper's average tower.
3. Stretch it so the ward's quietest hour is 0 and its busiest is 1.

**Barely mapped wards.** A ward with fewer than 30 places on OpenStreetMap keeps the city's day, and the press says so. In December 2026 that was 37 of the 198 wards, among them Padarayanapura, the densest.

## Neighbourhood names

**File.** `osm-bengaluru-areas.csv`: every place OpenStreetMap marks as a suburb, quarter or neighbourhood in and around Bengaluru (1,246 of them), with its name and centre. Used only by the press's ward search, so that typing a name people use (Whitefield, Indiranagar) finds the ward its centre falls in on the 2012 ward map. Some neighbourhoods spread over several wards; the search goes to the one holding its centre.

**Who published it.** © OpenStreetMap contributors, through the Overpass API. Licence: Open Database License 1.0. **Downloaded.** 8 December 2026.
