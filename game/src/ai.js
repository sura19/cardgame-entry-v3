// ai.js — Captain Sari: she telegraphs her next kite face-up with its
// target lane, choosing the play that would cut you deepest, so every
// round is a readable decision: counter it, weaken it, or concede it.
import { LANE_NAMES, laneScores } from './state.js';

export function chooseIntent(state) {
  let best = null;
  for (const card of state.foe.hand) {
    for (let lane = 0; lane < 3; lane++) {
      const trial = {
        you: state.lanes[lane].you,
        foe: [...state.lanes[lane].foe, card],
      };
      const { you, foe } = laneScores(trial);
      const swing = foe.total - you.total + card.power / 10;
      if (!best || swing > best.swing) best = { card, lane, swing };
    }
  }
  state.intent = best ? { card: best.card, lane: best.lane } : null;
  if (state.intent) {
    state.log.unshift(
      `Sari telegraphs ${best.card.name} into ${LANE_NAMES[best.lane]} — counter it!`);
    state.log = state.log.slice(0, 4);
  }
  return state.intent;
}
