# Atlas

*Atlas is a transmission and cell tower in Bengaluru that carries a different weight every hour, and is judged only at its busiest.*

Made by Ayush in Computationally Yours: Out of One's Place,
Srishti Manipal Institute, Interim 2026.

**The press:** https://yoyocoded.github.io/computationally-yu/ — choose a ward and a time, set the dials, download.

## The work

Atlas draws a latticed transmission tower in any of Bengaluru's 198 wards, at any minute of that ward's own day. The busier the hour, the further its steel bends into a body holding up the wires, and the more its sky fills with the people it connects. 

## Manifesto

[manifesto.md](manifesto.md), 131 words. How it changed: [manifesto-versions.md](manifesto-versions.md).

## How the system works

Each ward has its own day, read from what is mapped in it: homes, offices, stations, recreational spaces. The time on the dial picks how busy Atlas is. The load bends the tower from standing straight towards a pose that belongs to that ward, adds bracing, and drags the wires down. The ward's people are beads on the wires, and the people connected right now become stars. Dropped calls break stars into knots of noise. The full account is in [process.md](process.md).

## Parameters

| Parameter | What it controls | Range | Set at | Atlas's reason |
| --- | --- | --- | --- | --- |
| Ward (seed) | which ward Atlas stands in, and so its tower, pose, colour, people and day | 1 to 198 (a ward or neighbourhood name can be typed) | 1 | Which of Bengaluru's 198 wards Atlas stands in. The seed is the ward: seed 1 is ward 1, and after 198 it starts again. |
| Steel thickness | how thick the steel is drawn | 0.5 to 8 mm | 0.5 mm | How thick Atlas's steel is drawn, built up from fine strands. A tower is never "switched off". It carries weight at 4 a.m. and 10 p.m., no matter what the weight is. |
| Media | how heavy the wires hang and how far they drag the arms down; dots or dashes in the sky | 0 to 100% | 0% | Calls and messages are light and media (video, music, games) is heavy. Video alone is about three quarters of all mobile data. The more media consumed in a day, the heavier the wires hang, the further they drag Atlas's arms down, and the more of its stars stretch into long dashes. |
| Dropped calls | how many stars break into knots of noise, yellow to red | 0 to 5% | 0% | The regulator allows no more than 2% of calls to drop (TRAI). Among the stars, dropped calls become knots of noise: yellow while under 1% drop, orange by the 2% limit, red past it. Past 2% the sky crowds with them, and Atlas is failing. |
| Data per person | how large the connected people's beads are | 1× to 3× the average | 1× | An average Indian smartphone uses about 36 GB a month. The people a tower connects are represented as beads on its wires. At 1× each person uses the average amount of data, and up to 3× every connected bead swells with how much data its person consumes. |
| Time | which minute of the ward's own day is drawn | 0:00 to 0:00, by the minute | 4:00 | The regulator judges Atlas at one busy hour, but it carries something in every minute of the day. Each ward keeps its own day, read from what is mapped in it. |

## Run it

Open the press link above. To work on it locally, ask Claude to "preview".
The rules are in `src/system.js`; the dials are in `config/params.json`.

## Left open

- The print itself, the test strip and the proof, and every photograph of them
- Peer feedback and the critiques' notes
- The label's QR code, scanned on three phones

## Credits

Ward boundaries: DataMeet, Municipal Spatial Data (CC BY-SA 2.5 IN). Places and neighbourhood names: © OpenStreetMap contributors, ODbL. Ward populations and areas: 2011 Census, by way of Wikipedia. The city's day: Opensignal. Each ward's day: Wang et al., 2015. Towers, subscribers and dropped calls: TRAI and DoT. Data per smartphone and video's share: Ericsson Mobility Report. Phones per adult: NFHS-5. The conductor: UPPTCL. Type: Archivo and IBM Plex Mono (SIL Open Font License). Press: the Computationally Yours starter. Details in [data/SOURCES.md](data/SOURCES.md) and [references.md](references.md).
