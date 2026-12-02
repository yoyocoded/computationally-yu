// ---------- the random streams ----------
// Every part of the drawing gets its own deck of shuffled cards, made from the
// ward number plus the part's name ("tower", "scene", ...). A part only ever
// draws cards from its own deck, so adding or removing a random choice in one
// part can never change any other part. The same ward always gives the same
// decks, so the same ward and the same dials always give the same drawing.
//
// The press hands draw() one stream for the whole seed. This uses the press's
// own random-number maker (press/pen.js) to make one stream per part instead.
import { rng } from "../press/pen.js";

export function streamFor(ward, part) {
  return rng("ward " + ward + " · " + part);
}
