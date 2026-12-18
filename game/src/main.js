// main.js — boot, mouse/keyboard input, turn flow, and the deterministic
// ?shot= scenes the screenshots are taken from. No network, ever.
import { chooseIntent } from './ai.js';
import { sounds, toggleMute } from './audio.js';
import { render } from './render.js';
import { newMatch, playCard, resolveRound, stagedDuel } from './state.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 7;
const shot = params.get('shot');
const app = document.getElementById('app');

let state;
if (shot === 'cover') state = stagedDuel('play');
else if (shot === 'win') state = stagedDuel('win');
else if (shot === 'loss') state = stagedDuel('loss');
else state = newMatch(seed);
if (state.phase === 'title') chooseIntent(state);

function draw() { app.innerHTML = render(state); }

function startDuel() {
  state = newMatch(seed);
  state.phase = 'play';
  chooseIntent(state);
  sounds.fly();
  draw();
}

function endTurn() {
  if (state.phase !== 'play') return;
  sounds.snap();
  resolveRound(state);
  if (state.phase === 'play') chooseIntent(state);
  if (state.phase === 'win') sounds.win();
  if (state.phase === 'loss') sounds.loss();
  draw();
}

function pick(index) {
  if (state.phase !== 'play' || !state.you.hand[index]) return;
  state.selected = state.selected === index ? -1 : index;
  sounds.pick();
  draw();
}

function flyTo(lane) {
  if (state.selected < 0) return;
  if (playCard(state, state.selected, lane)) sounds.fly();
  draw();
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const { action, index } = el.dataset;
  if (action === 'start' || action === 'restart') startDuel();
  else if (action === 'pick') pick(Number(index));
  else if (action === 'lane') flyTo(Number(index));
  else if (action === 'end') endTurn();
  else if (action === 'mute') { toggleMute(); draw(); }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'r') startDuel();
  else if (key === 'm') { toggleMute(); draw(); }
  else if (state.phase === 'title' && (key === 'enter' || key === ' ')) startDuel();
  else if (key >= '1' && key <= '9') pick(Number(key) - 1);
  else if (key === 'q') flyTo(0);
  else if (key === 'w') flyTo(1);
  else if (key === 'e') flyTo(2);
  else if (key === 'arrowleft') flyTo(0);
  else if (key === 'arrowright') flyTo(2);
  else if (key === ' ') { event.preventDefault(); endTurn(); }
});

draw();
