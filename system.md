# System · Atlas under load

## A · Metaphor to rules

**The metaphor.** Stress, with the human figure. Atlas is drawn as a lattice tower from the same viewpoint every time, but the tower itself is built fresh from the seed: its height, breadth, waist, number and reach of cross-arms, bracing pattern and peak all vary, as real towers do, while it always keeps two legs, a waist, shoulders, a beam to hold up and a head. The wires come with it: every cross-arm tip carries one, hanging from a short insulator, and each runs from far behind the tower, through its arm, and out over our heads towards us, sagging between towers. A wire is a single strand of the pen, so it is always finer than the steel. Every member is drawn in the same fine pen, and the more load it carries, the more strands it is drawn with, so it looks heavier without any line getting thicker. Some strands stray from the steel, and every stray bends towards a person standing hidden inside the tower, unevenly, the way people stand. Each ward gives this person its own body (broad or slight shoulders, wide or narrow hips, long or short legs, a larger or smaller head) and its own way of standing: which leg takes the weight, how far apart the feet are, which way it leans and tips its head, how its knees give and where along the beam its hands press. The tower's top cross-arm is the weight it holds up: it stands beneath it carrying it, like the Atlas who carries the globe, arms raised and hands pressed up under the beam. The hard horizontal of the steel reads as the beam, and the top wires pass through it just beyond its hands. The hour bends this person: the busier the hour, the further it goes from standing nearly upright to slumped low like the Atlas of the myth, and every part gives at once: the knees bend and buckle, the weight sinks onto one leg, the feet spread, the hips drop, the back bends and curls, the head bows down between the shoulders. In about a third of the wards it goes down on one knee at the busiest hours. The beam never moves, so as the body sinks the hands can't let go: the arms straighten to keep hold of it, and the lower it sinks, the bigger it has to be to still reach the beam. Slumped over, the middle wires at its shoulders grow heavier. Where it stands matters: the more people are connected in its ward, the more strands stray and the closer they hold the figure; the further its signal covers, the further the arms run out along the wires; and the more calls drop, the more strokes break away. In a quiet hour it is only a tower. The busier the hour, the more strands stray and the further they go, until a figure carrying the wires gathers out of the steel.

**The process, plainly.** Draw the tower's lattice, with a wire through every cross-arm tip, coming from behind the tower and running out towards us. The figure's hands press up under the top cross-arm. Take how much traffic Atlas carries in a given hour. Give each member a share of that load (the legs the most, then the body, then the shoulders and arms, the bracing very little) and draw it with that many strands. Steel that runs through the hidden body takes on extra weight, so even the bracing in the middle thickens in the shape of the pose, and the pattern of heavy steel changes as the figure slumps. Let some of those strands drift a little off their path. Then let stray strands grow out of the steel where it passes through the hidden body and run along the body's outline wherever it lies outside the tower; none are drawn within the tower's outline. Most strays only lean a little way out from the steel; a few go all the way. The head is always the same shape, so it reads as a head however far it bows. The right side is in shadow, so more strands gather there. When the network is congested, strokes come away altogether: a stretch of the figure's outline that carries on past its end and shoots off in a straight line, like a signal that has lost its tower. These are the outages, breaking away from the strays: orange for the calls dropped within TRAI's 2% limit, shading gradually into red for the calls past it, with no sudden jump, so a failing ward visibly burns. On the ground around Atlas's feet, with only a few scattered back along the line, are the ward's people: one dot for every 25 residents (2011 Census). Yellow dots are the people connected to Atlas at this moment, which rises and falls through the day; muted dots are everyone else. Each drawing shows how much of its ward is leaning on Atlas right now. They hold nothing up, so the tower itself is never broken. At 4 a.m. every member is one strand and nothing strays. At 10 p.m. the figure is there.

**Manifesto lines that must become rules.**

- "I refuse to let anything stay still" → because data is always moving, the work must never be empty: even at 4 a.m. every member carries something and is drawn.
- "I have carried your voices since 2016" → because the structure is stationary, the work must always be from the same viewpoint, and the tower's outline never changes.
- "They don't see how much of their lives depend on me" → because people depend on it, the work must never show the tower as broken: however heavy the load, every member holds.

**What it must never do.** Change the tower's design or move its feet, cross-arms or peak. Change the viewpoint. Draw the tower empty or broken: every strand of the figure starts on the steel. Add or remove steel. Draw the human figure itself, instead of letting it come out of the strands.

**Open question (8 Dec).** Since 8 Dec the steel near the body gives way as it slumps (the media dial), so the tower's outline now changes near the body. That pulls against the rule above that "the tower's outline never changes". To be settled: whether the rule becomes "the tower's design never changes", or the giving steel goes.

## B · The diagram

To be drawn by hand on A3 and photographed into `diagram/`.

- **Inputs:** a 24-hour load curve for Atlas, built from Opensignal's published speeds for 20 Indian cities: fastest at 4 a.m. (16.8 Mbps), slowest at 10 p.m. (about 3.7 Mbps, 2.8 Mbps under the 6.5 Mbps daily average), falling through the day and rising again overnight. The slower the network, the heavier the load. Hours between these points are filled in smoothly, and the minutes between hours are eased from one hour's value to the next; both are said openly in `data/SOURCES.md`
- **Place:** the seed stands Atlas in one of Bengaluru's 198 BBMP wards (seed 1 is ward 1, seed 2 ward 2, and so on). The ward's 2011 population density sets how many people are connected and how far the signal covers: about 370 people and 1.7 km on the outskirts, about 3,100 people and 200 m in the densest ward. A simplified model, said openly in `data/SOURCES.md`
- **Rules:** one lattice per ward, built in 3D and seen through the same fixed camera every time, and four wires; each member drawn with as many strands as its share of the hour's load; some strands drift off their path; stray strands bend towards a hidden figure, more and further the busier the hour; every stray starts from steel that passes through the hidden body, and none is drawn within the tower's outline; loose strokes (outages) come away at busy hours but are never part of the structure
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

**The rebuild, from 2 Dec.** The first build had grown hard to steer, so it was kept unchanged in `old-build/` and the system is being rebuilt in ten agreed steps, one at a time: 1 separate random streams, 2 the tower alone, 3 load to strands, 4 the figure, 5 the people, 6 the head, 7 the outages, 8 the wires, 9 more poses and the media dial, 10 all 198 wards at the extremes. Steps 1 to 4, 6 and 8 are under way, step 9 has started (the media dial), and the outages (step 7) are to be rebuilt.
- The system is now split into small parts in `src/`, one job each: `place.js` (which ward), `streams.js` (a separate random stream for each part, set by the ward), `scene.js` (paper, ink, pen), `tower.js` (the steel, in 3D), `camera.js` (the one fixed viewpoint), `load.js` (how busy the hour is) and `figure.js` (the skeleton). `system.js` puts them together.
- The tower is built in true 3D: four legs, four braced faces, cross-arms as small trusses seen from beneath, and a pyramid peak. One pinhole camera, the same for every ward, looks up at it from about 1.7 m off the ground, 45 m away, tilted up 34° and turned 10° to the side to match the reference picture.
- Each member is a hairline plus steel × load × its share (legs 1, spine 0.7, shoulders 0.55, arms 0.4, peak 0.25, bracing 0.18, struts 0.12), built only from more 0.25 mm strands, 0.3 to 0.4 mm apart. The load comes from `data/hourly-load.csv`, eased between hours. Bundles taper: the strand count is set at the end nearest the camera and the strands close up towards the far end.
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
- Still to do: the dropped calls and data per person dials (they do nothing in the rebuild yet), the people dots, the near limb breaking the far limb's strands, and tidying the code.

**First run.** The first render (step 2) was the plain tower at 0.35 mm: 66 lines, recognisably a double-circuit lattice tower, nothing else. The first load test showed 9 a.m., 2 p.m. and 10 p.m. looking almost the same, because the data is flat through the day, and none of them looked like a person.

## E · Parameter table

| Dial | Type | What it does | Reason |
|---|---|---|---|
| Time | slider, 0 to 1439 minutes after midnight, in steps of 15 | which moment of the day is drawn | The regulator judges Atlas at one busy hour, but it carries something in every minute of the day. Starts at 10 p.m., the busiest. |
| Steel thickness | slider, 0.5 to 8 mm | how thick the most heavily loaded steel is drawn, built up from fine strands | How thick the most heavily loaded steel is drawn, built up from fine strands. The more Atlas carries, the more of it is steel holding on. |
| People connected | set by the ward, about 370 to 3,100 | more stray strands, and more of them reach the figure | 1,400 people lean on an average tower in India (1,170 million mobile subscribers over 840,167 towers, DoT); denser wards have more, the outskirts fewer. |
| Coverage | set by the ward, 200 m to about 1.7 km | how far the figure's arms run out along the wires | In a dense Indian city a tower's signal reaches only 200–300 m; where the city thins, it reaches further, and so do its arms. |
| Share of media | slider, 0 to 100% | how far the steel near the body gives way with it as it slumps: none at 0%, fully at 100% (the hour sets how far the body slumps) | Calls and messages are light; media (video, music, games) is heavy, and video alone is about three quarters of all mobile data (Ericsson, end of 2025). A day of texting leaves Atlas upright under the beam; a day of streaming bends it over. |
| Dropped calls | slider, 0 to 5% | how many strokes break away as outages | The regulator allows no more than 2% of calls to drop (TRAI). Each dropped call breaks a stroke away from the figure. Up to 2% they are amber; past it they turn red, and Atlas is failing. Starts at 1.2%, Airtel's average reported in the Rajya Sabha. |
| Data per person | slider, 1× to 3× the average | how large each connected person's dot is, and how strongly Atlas's head is drawn | An average Indian smartphone uses about 36 GB a month (Ericsson). At 1× each connected person is drawn at normal size; each 0.1 more means that much more data per person, so their dot grows slightly, and Atlas's head is drawn more strongly: more strands, and a growing share of them in the dropped-call red. The head itself never gets bigger. People who aren't connected stay as they are. |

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
