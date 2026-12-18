// state.js — match state and rules: three sky lanes, combos, lane
// resolution that cuts life, and the win / loss check. Pure logic, no DOM.
import { KITE_POOL, kiteByName } from './cards.js';

export const LANE_NAMES = ['Harbour Breeze', 'Trade Wind', 'Storm Sky'];
export const MAX_ROUND = 8;

export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffledDeck(rng) {
  const deck = KITE_POOL.map((k) => ({ ...k }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function newMatch(seed = 7) {
  const rng = makeRng(seed);
  const state = {
    seed, rng, round: 1, phase: 'title', // title | play | win | loss
    you: { life: 20, shield: 0, hand: [], deck: shuffledDeck(rng) },
    foe: { life: 20, shield: 0, hand: [], deck: shuffledDeck(rng) },
    lanes: LANE_NAMES.map((name) => ({ name, you: [], foe: [] })),
    energy: 3, energyMax: 3, selected: -1, intent: null,
    log: ['The monsoon rises over the harbour. First to 0 life loses.'],
    banner: '', tornByYou: 0, damageDealt: 0,
  };
  drawUpTo(state.you, 5);
  drawUpTo(state.foe, 5);
  return state;
}

export function drawUpTo(side, target) {
  while (side.hand.length < target && side.deck.length) {
    side.hand.push(side.deck.pop());
  }
}

function comboNotes(cards) {
  const notes = [];
  let bonus = 0;
  const suits = {};
  for (const c of cards) suits[c.suit] = (suits[c.suit] || 0) + 1;
  for (const n of Object.values(suits)) {
    if (n >= 2) { bonus += 2; notes.push('Pair +2'); }
  }
  const costs = new Set(cards.map((c) => c.cost));
  if (costs.has(1) && costs.has(2) && costs.has(3)) {
    bonus += 4; notes.push('Sequence +4');
  }
  cards.forEach((c, i) => {
    if (c.effect !== 'boost') return;
    const neighbours = (i > 0 ? 1 : 0) + (i < cards.length - 1 ? 1 : 0);
    if (neighbours) { bonus += 2 * neighbours; notes.push('Neighbours +2'); }
  });
  return { bonus, notes: [...new Set(notes)] };
}

// Lane totals for both sides, with the combo notes that explain them.
export function laneScores(lane) {
  const side = (mine, theirs) => {
    let total = mine.reduce((s, c) => s + c.power, 0);
    const combo = comboNotes(mine);
    total += combo.bonus;
    total -= theirs.filter((c) => c.effect === 'weaken').length * 2;
    return { total, notes: combo.notes };
  };
  const you = side(lane.you, lane.foe);
  const foe = side(lane.foe, lane.you);
  const surge = (cards, mine, other) => {
    if (mine.total < other.total) {
      const n = cards.filter((c) => c.effect === 'surge').length;
      if (n) { mine.total += 3 * n; mine.notes.push('Surge +3'); }
    }
  };
  surge(lane.you, you, foe);
  surge(lane.foe, foe, you);
  return { you, foe };
}

// Damage each side would take if the round ended right now.
export function forecast(state) {
  let toFoe = 0, toYou = 0;
  for (const lane of state.lanes) {
    const { you, foe } = laneScores(lane);
    const margin = you.total - foe.total;
    if (margin > 0) toFoe += Math.ceil(margin / 2);
    if (margin < 0) toYou += Math.ceil(-margin / 2);
  }
  return { toFoe, toYou };
}

function applyOnPlay(state, side, card) {
  if (card.effect === 'shield') side.shield += 3;
  if (card.effect === 'mend') side.life = Math.min(20, side.life + 2);
  if (card.effect === 'draw' && side.deck.length && side.hand.length < 7) {
    side.hand.push(side.deck.pop());
  }
}

export function playCard(state, handIndex, laneIndex) {
  const card = state.you.hand[handIndex];
  if (!card || state.phase !== 'play' || card.cost > state.energy) return false;
  state.you.hand.splice(handIndex, 1);
  state.energy -= card.cost;
  state.lanes[laneIndex].you.push(card);
  applyOnPlay(state, state.you, card);
  state.selected = -1;
  state.log.unshift(`You fly ${card.name} into ${LANE_NAMES[laneIndex]}.`);
  return true;
}

function cutLife(state, side, amount, isFoe) {
  const absorbed = Math.min(side.shield, amount);
  side.shield -= absorbed;
  side.life -= amount - absorbed;
  if (isFoe) state.damageDealt += amount;
}

// Sari flies her telegraphed kite, then every lane resolves: the margin
// cuts the loser's life and a margin of 4+ tears their weakest kite away.
export function resolveRound(state) {
  if (state.intent) {
    const { card, lane } = state.intent;
    const idx = state.foe.hand.indexOf(card);
    if (idx >= 0) state.foe.hand.splice(idx, 1);
    state.lanes[lane].foe.push(card);
    applyOnPlay(state, state.foe, card);
    state.log.unshift(`Sari flies ${card.name} into ${LANE_NAMES[lane]}, as telegraphed.`);
    state.intent = null;
  }
  for (const lane of state.lanes) {
    const { you, foe } = laneScores(lane);
    const margin = you.total - foe.total;
    if (margin > 0) {
      cutLife(state, state.foe, Math.ceil(margin / 2), true);
      if (margin >= 4 && lane.foe.length) {
        const weakest = lane.foe.reduce((a, b) => (a.power <= b.power ? a : b));
        state.tornByYou += 1;
        state.log.unshift(`${lane.name}: your margin ${margin} tears ${weakest.name} away.`);
      }
    } else if (margin < 0) {
      cutLife(state, state.you, Math.ceil(-margin / 2), false);
      if (margin <= -4 && lane.you.length) {
        const weakest = lane.you.reduce((a, b) => (a.power <= b.power ? a : b));
        state.log.unshift(`${lane.name}: Sari's margin ${-margin} tears ${weakest.name} away.`);
      }
    }
    lane.you = []; lane.foe = [];
  }
  state.log = state.log.slice(0, 4);
  if (state.foe.life <= 0) { state.phase = 'win'; return; }
  if (state.you.life <= 0) { state.phase = 'loss'; return; }
  if (state.round >= MAX_ROUND) {
    state.phase = state.you.life >= state.foe.life ? 'win' : 'loss';
    return;
  }
  state.round += 1;
  state.energyMax = Math.min(2 + state.round, 7);
  state.energy = state.energyMax;
  drawUpTo(state.you, 5);
  drawUpTo(state.foe, 5);
}

// A staged mid-duel table for the cover / win / loss screenshots: the same
// real state the rules produce, arranged so every system shows at once.
export function stagedDuel(phase) {
  const state = newMatch(7);
  state.phase = phase;
  state.round = phase === 'play' ? 4 : 6;
  state.energy = 3; state.energyMax = 6;
  state.you.life = phase === 'loss' ? 0 : phase === 'win' ? 11 : 16;
  state.foe.life = phase === 'win' ? 0 : phase === 'loss' ? 9 : 13;
  state.you.shield = 3; state.foe.shield = 0;
  const put = (lane, side, names) => {
    state.lanes[lane][side] = names.map(kiteByName);
  };
  put(0, 'foe', ['Squall Heron', 'Drizzle Finch']);
  put(0, 'you', ['Trade Wind', 'Harbour Gull', 'Bamboo Sprite']);
  put(1, 'foe', ['Downpour Whale', 'Canopy Tiger']);
  put(1, 'you', ['Dawn Sparrow', 'Golden Rooster', 'Noon Kite']);
  put(2, 'foe', ['Tempest Manta']);
  put(2, 'you', ['Grove Turtle', 'Elder Panda']);
  state.you.hand = ['Crosswind Fox', 'Solar Phoenix', 'Jade Serpent',
    'Paper Sparrow', 'Eclipse Owl'].map(kiteByName);
  state.you.deck = state.you.deck.slice(0, 9);
  state.foe.hand = ['Monsoon Dragon', 'Rain Lantern', 'Dawn Sparrow',
    'Bamboo Sprite'].map(kiteByName);
  state.foe.deck = state.foe.deck.slice(0, 8);
  state.intent = phase === 'play'
    ? { card: state.foe.hand[0], lane: 2 } : null;
  state.selected = phase === 'play' ? 0 : -1;
  state.banner = '✦ Tailwind Sequence +4 · Suit Pair +2 — Trade Wind!';
  state.log = [
    'Sari telegraphs Monsoon Dragon into Storm Sky — counter it!',
    'Trade Wind lane: your 1-2-3 sequence sings (+4).',
    'Crosswind Fox in hand can weaken Storm Sky by 2.',
  ];
  return state;
}
