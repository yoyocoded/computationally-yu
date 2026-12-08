# Daily log

One entry a day: Did, Decided, Image, Stuck.

## Day 01 · Mon 23 Nov

**Did:** Set up Git, GitHub CLI and the repository from the starter. Turned on GitHub Pages for the press.
**Decided:** To name the repository computationally-yu and commit as yu, with a private noreply email.
**Image:** none
**Stuck:** How to work with the repository without typing Git commands.

## Day 02 · Tue 24 Nov

**Did:** Three candidates in candidates.md: a 20-rupee note, Masami the cell tower, Sirohi the sword.
**Decided:** To keep the candidates in my own words. Only punctuation and capitals were fixed.
**Image:** none
**Stuck:** Which of the three has a condition I can actually prove?

## Day 03 · Wed 25 Nov

**Did:** Chose the 20-rupee note. Found the evidence: the Note Refund Rules, the RBI's direction on note sorting machines, and the RBI's FAQ on the promise clause.
**Decided:** The condition is the line where a worn note stops counting as money. Money is a kind of mirror of the world here.
**Image:** none
**Stuck:** My first angles were weak. Mechanisation was a dead end; the note was the strongest thing.

## Day 04 · Thu 26 Nov

**Did:** Identity worksheet, Parts B to F: beliefs and three rules. Rejected three rounds of the agent's metaphors.
**Decided:** Passing the note, an idea of my own: one note followed through a chain of hand-overs, drawn from real "Would you accept this?" answers.
**Image:** none
**Stuck:** None of the rules had visual impact at first.

## Day 05 · Fri 27 Nov

**Did:** Manifesto, checked for inconsistencies against the identity. A1 pushed on Sat 28 Nov. Pair interview: open.
**Decided:** "Perfection is not an indicator of quality."
**Image:** none
**Stuck:** Section G needs a partner.

## Day 06 · Mon 30 Nov

**Did:** system.md A, B and E. Three rough visual sketches. Six dials. Built the Google Form and changed it to suit college students.
**Decided:** Wear reveals the story: every hand-over adds a layer, and wear cuts through to older ones, so the most worn note shows the most. Renamed the note Patina, and made its places neutral.
**Image:** log/day-06.png, one note after 1, 5 and 20 hand-overs
**Stuck:** For most of the day I couldn't find a visual. I swapped the note for money, then a coin, before seeing the object wasn't the problem.

## Day 07 · Tue 1 Dec

**Did:** Dropped Patina after a crit and started again with the transmission tower. Rewrote identity.md, manifesto.md, the choice in candidates.md, metaphors.md and references.md.
**Decided:** The condition is the tower's load across the whole day, not just the busy hour it is judged at. Named it Atlas. Kept stress with the human figure: the busier the hour, the more human the tower looks.
**Image:** none
**Stuck:** The name: Gopura, Daitya and Mahakaya before Atlas. And two rounds of metaphors that looked around the tower instead of at it.

## Day 07 · Tue 1 Dec (afternoon): the code

**Did:** Built `src/system.js` and the dials for Atlas, step by step, with a test bench to try them. Collected the 198 BBMP wards with their 2011 population.
**Decided:** The seed is the place, one ward of Bengaluru; time is a dial. The figure is made of stray strands bending towards a hidden person holding up the top cross-arm, never drawn itself. Dials in real units. White on black, 0.25 mm pen, amber outages, the ward's people as yellow and muted dots.
**Image:** none
**Stuck:** Making it look like a person without looking forced: the shrugging shoulders, the dancing pose, the torso, the head. It looked best small, where the strands merge.

## Day 08 · Wed 2 Dec

**Did:** Agreed a ten-step rebuild and started it. Kept the old build unchanged in `old-build/`. Split the new system into parts in `src/`, each with its own random stream, so changing one part never reshuffles another. Rebuilt the tower in true 3D, seen from below through one fixed camera, turned slightly to the side like the reference picture. Let the hour's load set how many 0.25 mm strands each member gets, with the legs tapering as they go away from the camera. Started the figure again as a plain skeleton, then gave it variations.
**Decided:** The view from below, and the same camera for every ward: only the tower changes. Not to reuse the old build's figure. The ward chooses the figure's body and pose; the time of day decides how far it slumps, and the slump moves every part of the body at once. The busiest hour is a big, clearly low figure; about a third of the wards go down on one knee.
**Image:** outputs/step4-figures-through-day.svg, five wards from 4 a.m. to 10 p.m.
**Stuck:** Making the low pose read as low. Bending forward, towards the camera, hid the drop, so the figure crouches more and bends less. Kneeling figures sprawled off the page until their front knee pointed up over the foot.

## Day 08 · Wed 2 Dec (afternoon)

**Did:** Fleshed out the skeleton into a body of rounded pieces, shaded so near parts are lighter, and stood it inside the tower between the back and front steel. Blended it into the tower: first by thickening whole members over the body (blocky), then by letting the steel swell only where it crosses the body. Added stray strands growing from the steel inside the body, more and closer the more people are connected. Added the outages, breaking away from the strays. Added the wires, one through every cross-arm tip.
**Decided:** Flesh first, then blend, as the way least prone to errors. Measure the blend on the page, but count steel that truly passes through the body for more. A new rule in place of the joint rule: every stray starts from steel that passes through the hidden body, and no stray is drawn within the tower's outline. Ten strays per edge. Outages orange within TRAI's 2% limit, shading gradually into red past it. Wires come from behind the tower out towards us, at 80°, a single strand so they are finer than the steel. Whether the dials change the slump is left for later.
**Image:** outputs/step8-wires-80.svg, the wires running towards us at 80°
**Stuck:** I can't see the figure yet. From this viewpoint most of the body sits inside the tower's outline, where no strays are allowed, the strays that are drawn are faint, and the swelling reads as more steel rather than a person.

## Tue 8 Dec (and the work since 3 Dec)

**Did:** Went back to the skeleton after seeing the old build again, and rebuilt the figure from strands that leave the steel. Traced each limb as one tapering piece. Made the steel thin where strands leave it, one for one. Let the slump follow the hour's load, with a sudden kneel at the peak. Tried line weight, gaps, snapping to steel and strands that ride the steel and peel off, then switched them all off. Rebuilt the strands as a fan, gave the body some of the tower's shape, added anchor points at the knees, elbows, waist and neck, fanned the head, made the wires fainter, and let the steel near the body give way as it slumps.
**Decided:** One pen, even without a plotter: tone from how close the strands are. The fan, where each strand bows off the steel by its own amount, instead of peeling away. The body at 0.6 of the tower's shape. Only the steel near the body gives, set by the media dial; cross-arms, peak and feet never move.
**Image:** outputs/step-give1-steel-gives.svg, the steel giving way at 0, 75 and 100% media
**Stuck:** Every fix stacked on the last until it looked worse and the figure sat on top of the tower. Going back to the old build showed why its blending was effortless: its strands never left the steel for good.

## Tue 8 Dec (later): the tower is the body

**Did:** Cleared away the strand figure and rebuilt Atlas so the tower itself is the body. Split the tower's legs, named which steel is which part of the body, and bent the whole tower into each ward's pose from the old build, deeper with the media dial and later in the day. Made the wires the load, sagging and dragging the arms down. Grew belly strands off every bone of the steel, set by the people connected and data per person. Made dropped calls cut them, the colour bleeding from the cut. Threaded the ward's people onto the wires as beads. Tried new looks and framed it larger.
**Decided:** The tower never breaks: it bends, but never tears. The belly shape, one bone at a time, so the flesh pinches at every joint instead of making one big cloak. The head stays as the tower's own top and carries no data. People connected are the flesh, and data per person swells it. Dropped calls cut 15 times the dial's share of strands, the colour bleeding from the cut, orange then red. Beads count adults with a phone within Atlas's reach, grey if not connected and the ward's colour if they are. Framed on black, with a light haze.
**Image:** outputs/step-look3-press-8dec.png, four wards at 4 a.m. and 10 p.m. as the press draws them now
**Stuck:** The first poses read as reaching out, not carrying, until the wires became the load. The first swelling strands made a cloak. Only 1 bead in 25 was coloured, which was depressing, until the beads counted only Atlas's own reach.

## Tue 8 Dec (evening): the sky and the steel

**Did:** Took the strands away and used the empty sky instead. Tried rings of signal and marks of traffic, then turned the traffic into stars from my own sketch: scattered, none touching, very faint, moonlight blue, one for every 5 people connected, dots for calls and dashes for media. Gave the steel the ward's colour seeping down from the wires, a glow tinted with it from 70% down, a bright front face and a dim back face, thicker steel nearer the camera, and extra cross-bracing that grows with the hour. Put every element and its dials in a doc and remapped from my comments. Made dropped calls into stars that break up into knots of red noise. Let data per person brighten some of the stars. Tidied the old experiments out of the code.
**Decided:** No strands. The hour no longer thickens the steel, media no longer bends Atlas, and the steel dial no longer thickens the wires. The pen can thicken with nearness, since this is not plotted. The head is fine as it is. Agree the whole list of changes first, then render once with each one labelled.
**Image:** outputs/step-look12-dropped-noise.svg, three wards at 10 p.m. with dropped calls at 0, 1.2, 2 and 5%
**Stuck:** The head's depth: the shoulders read brighter than the head even though they sit behind it. Dimming the head's back face, gaps where steel crosses steel and fading the shoulders all helped a little, and none were kept.

## Tue 8 Dec (late evening): each ward its own day, and a new press

**Did:** Gave every ward its own day, mixed from what OpenStreetMap shows in it (homes, offices, stations, places to go out) with the tower-type days of Wang et al. 2015. Every day is quiet at 4:00 and busiest when its ward is. Barely mapped wards keep the city's day, and the press says so. Redesigned the press as a tower's control panel, with the ward's day as a timeline to drag or play. Made the ward search find neighbourhood names (Whitefield is in Hagadooru, ward 84). Wrote the dial descriptions in a doc and edited them. Checked every doc against the work.
**Decided:** Every dial starts at its quietest point. Shops count as places to go out. Dropped the ideas not started (more dials, steel colour ideas, the boxy legs, file size). I'll rewrite the identity's "still to find out" questions and the drafted doc changes in my own words.
**Image:** outputs/step-day1b-ward-days.svg
**Stuck:** The third rule ("never show the tower as broken") against the dropped-calls text "Atlas is failing". To decide tomorrow.
