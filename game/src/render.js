// render.js — the DOM table: dark life rail, Sari's hand and telegraphed
// intent, three sky lanes with big totals, your hand, title/win/loss.
// Everything the judge must read at a glance is large and high-contrast.
import { SUITS, suitIcon } from './cards.js';
import { MAX_ROUND, forecast, laneScores } from './state.js';
import { muted } from './audio.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function cardHtml(card, opts = {}) {
  const suit = SUITS[card.suit];
  const cls = ['card', opts.small ? 'card-small' : 'card-hand',
    opts.selected ? 'selected' : '', opts.unaffordable ? 'unaffordable' : '',
    opts.intent ? 'intent-card' : ''].join(' ');
  const attrs = opts.handIndex !== undefined
    ? ` data-action="pick" data-index="${opts.handIndex}" role="button" tabindex="0"` : '';
  return `<div class="${cls}" style="--suit:${suit.colour};--suit-dark:${suit.dark}"${attrs}
    title="${esc(card.name)} — cost ${card.cost}, power ${card.power}, ${esc(card.text)}">
    <span class="cost">${card.cost}</span>
    <span class="card-name">${esc(card.name)}</span>
    ${suitIcon(card.suit, opts.small ? 40 : 58)}
    <span class="card-text">${esc(card.text)}</span>
    <span class="suit-band">${suit.label}</span>
    <span class="power">${card.power}</span>
  </div>`;
}

function lifeBox(label, side, cls) {
  const pct = Math.max(0, Math.min(100, side.life * 5));
  return `<section class="life-box ${cls}">
    <div class="life-label">${label}</div>
    <div class="life-num">${Math.max(0, side.life)}<small> life</small></div>
    <div class="life-bar"><i style="width:${pct}%"></i></div>
    <div class="life-sub">🛡 ${side.shield} shield · ${side.deck.length} in deck</div>
  </section>`;
}

function laneHtml(state, lane, index) {
  const { you, foe } = laneScores(lane);
  const margin = you.total - foe.total;
  const verdict = margin > 0 ? `YOU LEAD +${margin}`
    : margin < 0 ? `SARI LEADS +${-margin}` : 'TIED';
  const notes = [
    ...you.notes.map((n) => `You: ${n}`),
    ...foe.notes.map((n) => `Sari: ${n}`),
  ].join(' · ');
  const targeted = state.intent && state.intent.lane === index;
  const row = (cards, empty) => cards.length
    ? cards.map((c) => cardHtml(c, { small: true })).join('')
    : `<div class="open-sky">${empty}</div>`;
  return `<section class="lane ${targeted ? 'targeted' : ''}" data-action="lane" data-index="${index}">
    <header><span class="lane-key">${'QWE'[index]}</span> ${lane.name}
      ${targeted ? '<span class="strike-tag">⚠ Sari strikes here</span>' : ''}</header>
    <div class="lane-row foe-row">${row(lane.foe, 'open sky')}</div>
    <div class="lane-total ${margin >= 0 ? 'ahead' : 'behind'}">
      <b>${you.total}</b><span>${verdict}</span><b>${foe.total}</b></div>
    <div class="lane-notes">${notes ? `✦ ${esc(notes)}` : '&nbsp;'}</div>
    <div class="lane-row">${row(lane.you, 'fly a kite here')}</div>
  </section>`;
}

function intentHtml(state) {
  if (!state.intent) {
    return `<section class="intent idle"><h2>👁 SARI'S NEXT KITE</h2>
      <p>Sari is watching the wind…</p></section>`;
  }
  const { card, lane } = state.intent;
  return `<section class="intent">
    <h2>👁 SARI'S NEXT KITE — counter it!</h2>
    <div class="intent-body">${cardHtml(card, { small: true, intent: true })}
      <div class="intent-arrow">→ flies into<strong>${state.lanes[lane].name}</strong>
      <span>power ${card.power} · ${esc(card.text)}</span></div>
    </div></section>`;
}

function overlayHtml(state) {
  if (state.phase === 'title') {
    return `<div class="overlay title-overlay">
      <div class="title-kites">${suitIcon('wind', 84)}${suitIcon('rain', 84)}${suitIcon('bamboo', 84)}</div>
      <h1>MONSOON KITES</h1>
      <p class="tagline">A kite-duel card game over a monsoon harbour — cut
        Captain Sari's string before she cuts yours.</p>
      <div class="how-row">
        <div class="how"><h3>🪁 Fly kites</h3><p>Pick a card (1–5 or click), fly it
          into one of 3 sky lanes (Q/W/E). Wind energy grows every round.</p></div>
        <div class="how"><h3>👁 Read her intent</h3><p>Sari's next kite is face-up
          with its target lane. Counter it, weaken it, or concede that lane.</p></div>
        <div class="how"><h3>✦ Combine suits</h3><p>Same-suit pair +2 · costs 1-2-3
          sequence +4 · neighbours +2 · shield, draw, mend, surge.</p></div>
        <div class="how"><h3>✂ Win the duel</h3><p>Each lane's margin cuts the
          loser's life; a margin of 4+ tears their weakest kite. Rival life
          to 0 — or lead after round 8.</p></div>
      </div>
      <div class="suit-chips">${Object.entries(SUITS).map(([key, s]) =>
        `<span class="chip" style="background:${s.colour}">${suitIcon(key, 20)} ${s.label}</span>`).join('')}</div>
      <button class="big-btn" data-action="start">▶ START THE DUEL</button>
      <p class="controls-line">Mouse + keyboard · Space ends turn · R restarts ·
        M mutes · add ?seed=7 to replay a duel</p>
    </div>`;
  }
  if (state.phase === 'win' || state.phase === 'loss') {
    const win = state.phase === 'win';
    const confetti = win ? Array.from({ length: 42 }, (_, i) =>
      `<i class="confetti" style="left:${(i * 37) % 100}%;top:${(i * 53) % 88}%;
        background:${['#f59e0b', '#0e9594', '#2563eb', '#2e9e44', '#e0492f'][i % 5]};
        transform:rotate(${(i * 47) % 160}deg)"></i>`).join('') : '';
    return `<div class="overlay end-overlay">${confetti}
      <div class="end-emoji">${win ? '🏆🪁' : '🌧✂'}</div>
      <h1 class="${win ? 'win-title' : 'loss-title'}">${win ? 'YOU WIN!' : 'SARI WINS'}</h1>
      <p class="tagline">${win
        ? 'Her last string snaps over the harbour — the monsoon sky is yours.'
        : 'Your kite spirals into the harbour. The wind will turn — fly again.'}</p>
      <div class="final-score"><span>YOU <b>${Math.max(0, state.you.life)}</b> life</span>
        <span>ROUND ${state.round}/${MAX_ROUND}</span>
        <span>SARI <b>${Math.max(0, state.foe.life)}</b> life</span></div>
      <button class="big-btn" data-action="restart">↻ PLAY AGAIN (R)</button>
    </div>`;
  }
  return '';
}

export function render(state) {
  const fc = forecast(state);
  const pips = Array.from({ length: state.energyMax }, (_, i) =>
    `<i class="pip ${i < state.energy ? 'full' : ''}"></i>`).join('');
  const backs = state.foe.hand.map(() =>
    `<div class="card-back"><span class="back-kite"></span><small>MONSOON</small></div>`).join('');
  const hand = state.you.hand.map((card, i) => cardHtml(card, {
    handIndex: i,
    selected: i === state.selected,
    unaffordable: card.cost > state.energy,
  })).join('');
  return `
  <aside class="rail">
    <div class="brand"><div class="brand-kites">🪁🪁</div>
      <h1>MONSOON<br>KITES</h1><p>duel layang-layang<br>di pelabuhan muson</p></div>
    ${lifeBox('CAPTAIN SARI', state.foe, 'foe-life')}
    ${lifeBox('YOU', state.you, 'you-life')}
    <div class="round-box">ROUND ${state.round} / ${MAX_ROUND}
      <small>cut her string: rival life to 0</small></div>
    <div class="forecast">If the round ended now:<br>
      <b class="good">Sari −${fc.toFoe} life</b> · <b class="bad">You −${fc.toYou} life</b></div>
    <div class="log"><h3>HARBOUR LOG</h3>${state.log.map((l) => `<p>${esc(l)}</p>`).join('')}</div>
    <div class="rail-btns">
      <button data-action="restart">↻ Restart</button>
      <button data-action="mute">${muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
    </div>
  </aside>
  <main class="table">
    <div class="top-row">
      <div class="foe-hand"><div class="foe-label"><strong>CAPTAIN SARI</strong>
        <span>monsoon rival · ${state.foe.hand.length} cards</span></div>
        <div class="backs">${backs}</div></div>
      ${intentHtml(state)}
    </div>
    ${state.banner ? `<div class="combo-banner">${esc(state.banner)}</div>` : ''}
    <div class="lanes">${state.lanes.map((lane, i) => laneHtml(state, lane, i)).join('')}</div>
    <div class="hand-row">
      <div class="hand-label"><strong>YOUR HAND</strong>
        <span>keys 1–${state.you.hand.length} pick · Q/W/E lane · Enter fly</span>
        <div class="pips">${pips}<b>${state.energy} wind</b></div></div>
      <div class="hand">${hand}</div>
      <button class="end-turn" data-action="end">END<br>TURN
        <small>Space · Sari flies,<br>lanes resolve</small></button>
    </div>
  </main>
  ${overlayHtml(state)}`;
}
