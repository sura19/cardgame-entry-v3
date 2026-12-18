// cards.js — the kite pool: four suits told apart by shape AND colour,
// every kite with a cost, a power and one readable effect.
export const SUITS = {
  wind:   { label: 'WIND',   colour: '#0e9594', dark: '#075e5d' },
  rain:   { label: 'RAIN',   colour: '#2563eb', dark: '#173f96' },
  sun:    { label: 'SUN',    colour: '#e07b00', dark: '#9a5200' },
  bamboo: { label: 'BAMBOO', colour: '#2e9e44', dark: '#1c662c' },
};

// effect: boost = neighbours +2 · shield/draw/mend fire on play ·
// weaken = enemy lane -2 · surge = +3 while losing its lane
const K = (name, suit, cost, power, effect, text) =>
  ({ name, suit, cost, power, effect, text });

export const KITE_POOL = [
  K('Paper Sparrow', 'wind', 1, 2, 'draw', 'Draw 1 card'),
  K('Harbour Gull', 'wind', 1, 3, 'boost', 'Neighbours +2'),
  K('Trade Wind', 'wind', 2, 3, 'boost', 'Neighbours +2'),
  K('Crosswind Fox', 'wind', 3, 4, 'weaken', 'Enemy lane −2'),
  K('Monsoon Dragon', 'wind', 5, 8, 'boost', 'Neighbours +2'),
  K('Drizzle Finch', 'rain', 1, 2, 'shield', 'Gain 3 shield'),
  K('Rain Lantern', 'rain', 2, 3, 'draw', 'Draw 1 card'),
  K('Squall Heron', 'rain', 2, 4, 'weaken', 'Enemy lane −2'),
  K('Downpour Whale', 'rain', 4, 6, 'weaken', 'Enemy lane −2'),
  K('Tempest Manta', 'rain', 5, 9, 'surge', '+3 while losing lane'),
  K('Dawn Sparrow', 'sun', 1, 2, 'mend', 'Restore 2 life'),
  K('Noon Kite', 'sun', 3, 5, 'weaken', 'Enemy lane −2'),
  K('Golden Rooster', 'sun', 2, 4, 'surge', '+3 while losing lane'),
  K('Eclipse Owl', 'sun', 3, 3, 'weaken', 'Enemy lane −2'),
  K('Solar Phoenix', 'sun', 4, 7, 'mend', 'Restore 2 life'),
  K('Bamboo Sprite', 'bamboo', 1, 3, 'shield', 'Gain 3 shield'),
  K('Grove Turtle', 'bamboo', 2, 3, 'shield', 'Gain 3 shield'),
  K('Elder Panda', 'bamboo', 3, 4, 'boost', 'Neighbours +2'),
  K('Canopy Tiger', 'bamboo', 4, 7, 'surge', '+3 while losing lane'),
  K('Jade Serpent', 'bamboo', 5, 8, 'shield', 'Gain 3 shield'),
];

export function kiteByName(name) {
  const found = KITE_POOL.find((k) => k.name === name);
  if (!found) throw new Error(`unknown kite ${name}`);
  return { ...found };
}

// One big shape per suit, drawn as inline SVG so it reads at thumbnail size.
export function suitIcon(suit, size = 44) {
  const c = SUITS[suit].colour;
  const paths = {
    wind: `<path d="M50 8a42 42 0 1 1-30 72" fill="none" stroke="${c}" stroke-width="11" stroke-linecap="round"/><path d="M50 30a20 20 0 1 1-14 34" fill="none" stroke="${c}" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="52" r="7" fill="${c}"/>`,
    rain: `<path d="M50 4C50 4 16 46 16 66a34 30 0 0 0 68 0C84 46 50 4 50 4Z" fill="${c}"/><ellipse cx="38" cy="68" rx="8" ry="13" fill="#ffffff" opacity=".75"/>`,
    sun: `<circle cx="50" cy="50" r="24" fill="${c}"/>` +
      [0, 45, 90, 135, 180, 225, 270, 315].map((a) =>
        `<rect x="45" y="2" width="10" height="20" rx="5" fill="${c}" transform="rotate(${a} 50 50)"/>`).join(''),
    bamboo: `<path d="M82 10C40 16 16 44 14 88c44-2 70-28 68-78Z" fill="${c}"/><path d="M22 82C38 54 56 34 76 18" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>`,
  };
  return `<svg class="suit-icon" width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${paths[suit]}</svg>`;
}
