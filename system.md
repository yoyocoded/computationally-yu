# System · Atlas under load

## A · Metaphor to rules

**The metaphor.** Stress, with the human figure. Since 8 Dec there is no separate figure: the tower is the body. Atlas is a lattice tower seen from below, always from the same viewpoint, built fresh for each ward (its height, breadth, waist, cross-arms, bracing and peak vary as real towers do). It stands on two split legs, and its own lines of steel are the body: the legs, the spine, the arms (the shoulder cross-arm), the head (the steel between the arms and the peak) and the beam it holds up (the top cross-arm). Each ward has its own skeleton and way of standing, never drawn, and the busier the hour, the further the steel bends from standing straight into that ward's pose: knees giving, hips dropping, back curling, about a quarter of the wards going down on one knee. The steel bends but never tears. The wires through the cross-arm tips are the load: the busier the hour and the more of it is media, the heavier they sag and the further they drag the arms down. Flesh swells off the steel: strands split off each limb's lines, bulge out most near the upper joint and rejoin the same line, pinching back at every knee, hip and shoulder. Those strands are the people Atlas connects, so a crowded ward is a fuller body, and the more data each person uses, the further the flesh swells. Dropped calls cut them: the cut ends peel away, the colour bleeding from the cut, orange within the 2% limit and red past it. The ward's people are also beads on the wires: grey for those not connected right now, the ward's own colour for those who are. In a quiet hour it is only a tower. At 10 p.m. a body carrying the wires has come out of the steel.

**The process, plainly.** Build the ward's tower in 3D and bend it, as one continuous movement so nothing tears, from its standing skeleton to its pose at this hour; the media dial sets how deep the bends go. Draw every member as a bundle of 0.25 mm strands, as many as its share of the hour's load; steel further from the camera gets fewer, finer strands. The bracing and struts that aren't part of the body are drawn a little quieter, and far steel and flesh fade slightly into the paper, so the body reads first. On every bone of the body's steel, add belly strands that swell outwards and rejoin it: how many from the people connected and the hour, how far from data per person. Cut a share of them for the dropped calls (15 times the dial, at the busiest hour) and colour the cuts. Run the wires through the arm tips, heavier the busier the hour; the ones running away behind the tower fade into the paper. Thread the ward's adults with a phone within Atlas's reach onto the wires as beads, one for every 25 people, the connected ones in colour. Frame it large on black, feet near the bottom of the page, with a faint glow rising from the ground.

**Manifesto lines that must become rules.**

- "I refuse to let anything stay still" → because data is always moving, the work must never be empty: even at 4 a.m. every member carries something and is drawn.
- "I have carried your voices since 2016" → because the structure is stationary, the work must always be from the same viewpoint, and the tower's outline never changes.
- "They don't see how much of their lives depend on me" → because people depend on it, the work must never show the tower as broken: however heavy the load, every member holds.

**What it must never do.** Change the tower's design or move its feet, cross-arms or peak. Change the viewpoint. Draw the tower empty or broken: every strand of the figure starts on the steel. Add or remove steel. Draw the human figure itself, instead of letting it come out of the strands.

**Settled (8 Dec).** The steel now bends with the body, so its outline changes. Ayush decided, on the plan for the rebuild: "the tower never breaks". Bends are fine; tears never are: every joint stays joined, the feet never move and nothing goes below the ground.

## B · The diagram

To be drawn by hand on A3 and photographed into `diagram/`.

- **Inputs:** a 24-hour load curve for Atlas, built from Opensignal's published speeds for 20 Indian cities: fastest at 4 a.m. (16.8 Mbps), slowest at 10 p.m. (about 3.7 Mbps, 2.8 Mbps under the 6.5 Mbps daily average), falling through the day and rising again overnight. The slower the network, the heavier the load. Hours between these points are filled in smoothly, and the minutes between hours are eased from one hour's value to the next; both are said openly in `data/SOURCES.md`
- **Each ward its own day (8 Dec, evening).** Every ward now has its own 24-hour curve instead of the city's one. It is mixed from what OpenStreetMap shows in the ward (homes, offices, stations, places to go out), using the shapes of day that Xu et al. (2015) found for towers near each in Shanghai, laid over the city's measured day. Office and shopping wards are busiest around 17:00, wards of homes around 21:00–22:00; all are quietest near 4:00. 37 wards are barely mapped (fewer than 30 places) and keep the city's day; the press says so under the ward's name, because the map is thinnest where the city is most crowded. Sources and steps in `data/SOURCES.md`.
- **Place:** the seed stands Atlas in one of Bengaluru's 198 BBMP wards (seed 1 is ward 1, seed 2 ward 2, and so on). The ward's 2011 population density sets how many people are connected and how far the signal covers: about 370 people and 1.7 km on the outskirts, about 3,100 people and 200 m in the densest ward. A simplified model, said openly in `data/SOURCES.md`
- **Rules:** one lattice per ward, built in 3D and seen through the same fixed camera; its lines of steel are the body, and they bend into the ward's pose as the hour gets busier, without ever tearing; each member drawn with as many strands as its share of the hour's load; belly strands swell off the body's steel bone by bone, rejoining it at every joint; dropped calls cut a share of them; the wires through the arm tips are the load, sagging and dragging the arms; the ward's people are beads on the wires
- **Parameters:** five dials, each in a real unit, plus two figures set by the place, in `config/params.json` (see E)
- **Chance:** each ward's tower (its proportions and bracing), the figure's body and way of standing, which strands stray, how far each one goes, where along its length it strays most, and where the outages fall. Each part draws from its own separate stream, set by the ward, so changing one part never reshuffles another. Never the load, and never anything that changes with the hour: a ward's tower and figure are the same at every time of day; only how far the figure slumps changes
- **Outputs:** Atlas in each of the 198 wards, seeds 1 to 198, at the time on the dial; the time dial moves in fifteen-minute steps, so the figure gathers gradually through the day

## C · Technique

- [x] Data as material (the hourly traffic is the load)
- [x] Structure and load paths (the force in each member of a truss)

**Why, for this identity.** Atlas's whole life is carrying. A truss really does pass weight through its members down to the ground, so drawing the force in each member shows exactly what the tower is doing, hour by hour, without changing what it is.

**Avoiding the default.** The default for showing load is an engineering diagram in heat-map colours, red for stressed and blue for relaxed. Here there is no colour scale and no line gets thicker: one ink, one 0.25 mm pen (fine enough to keep the lattice crisp, thick enough that close strands merge into tone), and only the number of strands and how far they stray changes. There is no plotter: the work is printed from the PNG, so line weight could vary. It was tried on 8 Dec, but one pen read better; only the wires are finer. The figure is never drawn; it only appears where enough strands have strayed towards it. The wires follow a real conductor, ACSR "Zebra", the kind strung on 220 kV lines in India: a twisted steel core wrapped in three twisted layers of aluminium. Towards the edge of the page the outer layers let go first, each strand unwinding as it ends, until only the steel core runs out, so the wire tapers instead of stopping. The stray strands and outages taper too, thinning at both ends as if the pen were set down and lifted. Atlas stands a little left of centre, seen from below, from about a person's eye height 45 m away, turned slightly to the side; the steel further from the camera is drawn smaller, so the legs draw together as they rise and each bundle of strands tapers as it goes away; the line it carries runs almost straight towards us: its wires rise out of a vanishing point low behind the tower and sweep up over our heads. The next towers along it are still to come, drawn small and plain, one strand each. They are spaced by the ward's coverage: crowded together in dense wards, few and far apart on the outskirts.

## D · Architecture

**What the agent proposed.** A six-step build: the dials and the hourly data first; then the tower alone at one fixed thickness; then the load thickening each member by its share; then the wires; then a seeded hand-wobble; then rendering the day. One fixed lattice in `src/system.js`, every member labelled with a role (leg, spine, brace, strut, arm, peak) so the load could follow the paths a body would use.

**What changed, and why.**
- The thickening read as a heavier tower, not a person. Thick lines became bundles of fine strands, and a hidden figure was added for stray strands to bend towards.
- A figure built from the tower's own parts looked forced and symmetrical, like it was dancing. It became an uneven stance under the top cross-arm, holding it up like Atlas, with both arms on the same level.
- The hand-wobble dial became the strays themselves; outages became breakaway strokes, then their own dial (dropped calls).
- Abstract 0–100 dials were replaced with real units: steel thickness, share of media, dropped calls, data per person, and time.
- The seed stopped meaning the hour and started meaning the place: one of Bengaluru's 198 wards, whose density sets the people connected and the tower's coverage.
- Hours became a time dial in 15-minute steps, so the figure gathers gradually.
- The view moved from straight on to face on from below, with the line crossing through and running away to a vanishing point, and the next towers along it.
- The wires became a real ACSR Zebra conductor that tapers; strays and outages taper too.
- White on black, a 0.25 mm pen so strands merge into tone, amber outages that turn red past the 2% limit, and the ward's people as dots on the ground: yellow if connected, muted if not.

**The rebuild, from 2 Dec.** The first build had grown hard to steer, so it was kept unchanged in `old-build/` and the system is being rebuilt in ten agreed steps, one at a time: 1 separate random streams, 2 the tower alone, 3 load to strands, 4 the figure, 5 the people, 6 the head, 7 the outages, 8 the wires, 9 more poses and the media dial, 10 all 198 wards at the extremes. That rebuild was itself replaced on 8 Dec (see below).
- The system is now split into small parts in `src/`, one job each: `place.js` (which ward), `streams.js` (a separate random stream for each part, set by the ward), `scene.js` (paper, ink, pen), `tower.js` (the steel, in 3D), `camera.js` (the one fixed viewpoint), `load.js` (how busy the hour is) and `figure.js` (the skeleton). `system.js` puts them together.
- The tower is built in true 3D: four legs, four braced faces, cross-arms as small trusses seen from beneath, and a pyramid peak. One pinhole camera, the same for every ward, looks up at it from about 1.7 m off the ground, 45 m away, tilted up 34° and turned 10° to the side to match the reference picture.
- Each member is a hairline plus steel × load × its share (legs 1, spine 0.7, shoulders 0.55, arms 0.4, peak 0.25, bracing 0.18, struts 0.12), built from more 0.25 mm strands, 0.3 to 0.4 mm apart. (Changed 8 Dec: the pen itself now also thickens with nearness, the nearest steel 1.5 times the pen and the furthest 0.3, so depth reads. The old rule, more strands and never a thicker pen, was for a plotter, and this work is not plotted.) The load comes from `data/hourly-load.csv`, eased between hours. Bundles taper: the strand count is set at the end nearest the camera and the strands close up towards the far end.
- The figure was started again, not taken from the old build: first a plain skeleton in the same 3D space as the tower, through the same camera, hands pressed under the top cross-arm. The ward chooses its body and pose; the hour sets how far it slumps, moving every part at once. Its height is worked out so its hands reach the beam, so a lower pose makes a bigger figure: 1.1 to 1.6 times its 4 a.m. size at 10 p.m. The skeleton is a guide on its own layer, in blue, never drawn in the work.
- Share of media no longer bends the figure; the hour does. Since 8 Dec the media dial sets how far the steel near the body gives way with it (see below).
- **Reset, 3 Dec.** After seeing the old build again, Ayush liked how it drew the figure best: asymmetrical, tapering, part of the tower. Everything past the skeleton (the fleshed-out body, the swelling, the strays from inside the body, the outages) was set aside in a checkpoint commit. The rule that every stray starts from steel passing through the body, and none inside the tower's outline, no longer applies.
- **The figure now (8 Dec).** Each limb (both legs, both arms, the torso) is traced as one piece that tapers to a point at the hand or foot (`targets.js`). Its strands (`limbs.js`) run along the line of steel nearest the limb, from the steel by its body end to the steel by its tip, and each one bows away from the steel towards the limb's edge by its own amount: some barely leave the steel, some go halfway, some reach the edge. This is the fan, and it is why there is no line where the tower ends and the body begins. How far they reach follows the load: at noon most only lean; at 10 p.m. most reach the body. At the knees, elbows, waist and neck nearly every strand reaches the edge (anchor points), so the eye can find a person.
- The body takes some of the tower's shape (`figure.js`, fit 0.6): its feet stand near the tower's feet and its hips and shoulders sit part of the way out to the tower's sides, so the legs run up the tower's legs and the arms out to the cross-arms.
- The head (`head.js`) is a rough circle round the skeleton's head, fanned the same way: strands spread from the steel around it to its outline, never across the face, so the ring is heavy in some places and light in others.
- Transfer (`transfer.js`): wherever a strand has left a line of steel, that steel loses one strand, one for one, down to its hairline, so where the body takes the load the tower's outline almost disappears.
- Depth: limbs further from the camera get fewer strands.
- The slump follows the hour's load directly, with its peak at 10 p.m. A ward that kneels goes down suddenly, only at the busiest hours, as data use spikes.
- **The steel gives (8 Dec, `give.js`).** The steel near the body moves with it as it slumps: each bit of steel moves with the joints near it, fully right by the body and fading further off, so the tower legs bow where the knees bend and the waist sinks with the hips. Cross-arms never bend, and the feet, the peak and everything from the shoulder cross-arm up never move. The media dial sets how far it gives: none at 0%, fully at 100%.
- The wires are drawn at 0.4 of the pen's weight, so they stay behind the tower.
- Tried on 8 Dec and switched off (still in the code, to be tidied away): line weight fading from the steel with a hand's pressure, gaps where strands cross steel, snapping strands onto nearby steel, and strands that ride the steel and peel off. Stacked together they fought each other and the drawing looked worse.
- **Rebuilt again, 8 Dec: the tower is the body** (plan: "Atlas: the tower is the body"). The strand figure (limbs, head, transfer, give) was cleared away. In seven agreed steps: the tower stands on two split legs (split 30 to 45% of its height, a knee halfway down each leg); `body.js` names which steel is which part; `figure.js` keeps each ward's skeleton and pose from the old build, not drawn; `bends.js` moves every point of the tower with that skeleton, as deep as the media dial says (the slump gathers late in the day, as the load cubed); the wires are the load and drag the arm tips straight down (`wires.js`, drawn bundled by `wirestyle.js`); `swell.js` grows the belly strands bone by bone (the "belly" style, chosen over spindles and fibres; swell 0.1); `breaks.js` cuts them for the dropped calls; `beads.js` threads the people on the wires. The head is left as the tower's own top. Depth: steel further back gets fewer, finer strands, measured front to back across the ground.
- **The look (8 Dec).** Framed large on black (`frame.js`, 1.3×, feet near the bottom), the bracing a little quieter (0.2), far steel and flesh fading slightly into the paper (haze 0.15), a faint glow rising from the ground. Indigo and street-lamp papers were tried and not kept.
- **The sky and the steel (8 Dec, evening).** The swelling strands were taken out: the empty sky carries the data instead. Stars, one for every 5 people connected right now, scattered, never touching, very faint and moonlight blue (`traffic.js`): dots are calls and texts, dashes are media. Dropped calls break stars up into knots of red-orange noise, every knot different (`noise.js`). Data per person brightens 15% of the stars. The steel takes the ward's colour, seeping down from the wire tips; the glow rises from 70% down the page, tinted with it; the face of the tower nearest you is bright and the face behind dim; nearer steel is drawn with a thicker pen (1.5×, down to 0.3× at the back); extra cross-bracing appears in the panels as the hour gets busier (`lattice.js`). The hour no longer thickens the steel, media no longer bends Atlas (the pose is fixed a quarter deeper than the figure's), and the steel dial no longer thickens the wires. Tried and not kept: rings of signal, stars in rows, white stars, and three ways of giving the head more depth.
- Still to do: in the deepest poses each leg's lattice folds into a block; the knots of noise may vary across reds, oranges and yellows; files are about 1 MB a drawing.

**First run.** The first render (step 2) was the plain tower at 0.35 mm: 66 lines, recognisably a double-circuit lattice tower, nothing else. The first load test showed 9 a.m., 2 p.m. and 10 p.m. looking almost the same, because the data is flat through the day, and none of them looked like a person.

## E · Parameter table

| Dial | Type | What it does | Reason |
|---|---|---|---|
| Time | slider, 0 to 1439 minutes after midnight, in steps of 15 | which moment of the day is drawn | The regulator judges Atlas at one busy hour, but it carries something in every minute of the day. Starts at 10 p.m., the busiest. |
| Steel thickness | slider, 0.5 to 8 mm | how thick the steel is drawn, built up from fine strands, the same at every hour | How thick Atlas's steel is drawn, built up from fine strands. A tower is never off: it is as heavy at 4 a.m. as at 10 p.m., whatever is passing through it. |
| People connected | set by the ward, about 370 to 3,100 | how many stars fill the sky (one for every 5 people connected right now) and how many beads are coloured | 1,400 people lean on an average tower in India (1,170 million mobile subscribers over 840,167 towers, DoT); denser wards have more, the outskirts fewer. |
| Coverage | set by the ward, 200 m to about 1.7 km | how many people live within Atlas's reach, threaded on the wires as beads (adults with a phone, about 53%, one bead for every 25) | In a dense Indian city a tower's signal reaches only 200–300 m; where the city thins, it reaches further. |
| Share of media | slider, 0 to 100% | how heavy the wires hang and how far they drag the arms down, and how many stars are dashes rather than dots | Calls and messages are light; media (video, music, games) is heavy, and video alone is about three quarters of all mobile data (Ericsson, end of 2025). The more of the day is media, the heavier the wires hang, the further they drag Atlas's arms down, and the more of its stars stretch into long dashes. |
| Dropped calls | slider, 0 to 5% | how many stars break up into knots of red noise (10 × the dial: a fifth of them at 2%) | The regulator allows no more than 2% of calls to drop (TRAI). A dropped call is a connection that broke up in the air: among the stars it becomes a knot of red noise. Past 2% the sky crowds with them, and Atlas is failing. Starts at 1.2%, Airtel's average reported in the Rajya Sabha. |
| Data per person | slider, 1× to 3× the average | how large the connected people's beads are, and how bright 15% of the stars are | An average Indian smartphone uses about 36 GB a month. The people a tower connects hang on its wires as beads; at 1× each person uses the average, and up to 3× every connected bead swells with what its person takes. |

## F · Twenty-four variations

**Where it stays itself.** [Day 10]

**Where it breaks.** [Day 9]

**The three strongest.** [Day 10]

## G · The agent as critic

**Suggested.** [Day 9]

**Kept.** [Day 9]

**Rejected.** [Day 9]

## H · Toward a material

[Day 10: pigment print or pen plot, still to decide]
