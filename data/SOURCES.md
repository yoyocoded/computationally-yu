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
