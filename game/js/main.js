// The Night Ferry — boot and the one loop: input every frame, the engine
// advances, the painter draws what is there. Clicks map to hotspots, the
// ground (walk), the satchel, or the dialogue bar. Hovering a hotspot shows
// its verb label, the way the genre does.
//
// ?shot=cover|boathouse|lantern|gull (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady
// for a screenshot. Shot time is fixed so the frame is deterministic.

import { createEngine } from './engine.js';
import { drawScene } from './art.js';
import { ensureAudio, playSound } from './audio.js';
import { stageShot } from './shots.js';
import { ITEMS } from './story.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 7;

const canvas = document.getElementById('scene');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const hoverEl = document.getElementById('hover');
const dialogueEl = document.getElementById('dialogue');
const speakerEl = document.getElementById('speaker');
const lineEl = document.getElementById('line');
const slotsEl = document.getElementById('slots');
const endingEl = document.getElementById('ending');
const endingStats = document.getElementById('ending-stats');

const engine = createEngine((kind, detail) => {
  if (kind === 'sound') playSound(detail);
  if (kind === 'dialogue') renderDialogue();
  if (kind === 'scene') renderInventory();
});

function announce(message) {
  status.textContent = message;
}

function renderDialogue() {
  const d = engine.state.dialogue;
  if (!d) {
    dialogueEl.classList.add('hidden');
    return;
  }
  dialogueEl.classList.remove('hidden');
  speakerEl.textContent = d.speaker;
  lineEl.textContent = d.lines[d.i];
  announce(`${d.speaker}: ${d.lines[d.i]}`);
}

function renderInventory() {
  slotsEl.innerHTML = '';
  for (const id of engine.state.inv) {
    const item = ITEMS[id];
    const slot = document.createElement('button');
    slot.className = 'slot' + (engine.state.selected === id ? ' selected' : '');
    slot.type = 'button';
    slot.title = `${item.name} — ${item.blurb}`;
    slot.setAttribute('aria-label', item.name);
    slot.innerHTML = `<span class="glyph">${glyphFor(id)}</span><span class="name">${item.name}</span>`;
    slot.addEventListener('click', (ev) => {
      ev.stopPropagation();
      ensureAudio();
      if (engine.state.selected && engine.state.selected !== id) {
        if (engine.combineWith(id)) {
          renderInventory();
          renderDialogue();
        }
        return;
      }
      engine.selectItem(id);
      renderInventory();
    });
    slotsEl.appendChild(slot);
  }
  const empty = document.createElement('span');
  empty.className = 'inv-empty';
  empty.textContent = engine.state.inv.length === 0 ? 'Empty — click things on the dock to pick them up.' : '';
  slotsEl.appendChild(empty);
}

function glyphFor(id) {
  // Plain letters, not emoji: the headless screenshot browser has no emoji
  // font, and the name label under each slot already says what it is.
  switch (id) {
    case 'rope': return 'R';
    case 'trap': return 'T';
    case 'biscuit': return 'B';
    case 'spectacles': return 'S';
    case 'ropetrap': return 'R+T';
    case 'key': return 'K';
    case 'matches': return 'M';
    default: return '•';
  }
}

function renderEnding() {
  if (engine.state.ended && !engine.state.dialogue) {
    endingEl.classList.remove('hidden');
    endingStats.textContent = `The ferry sails at dawn. Turns taken: ${engine.state.turns}.`;
    announce('The End. The ferry sails at dawn.');
  } else {
    endingEl.classList.add('hidden');
  }
}

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * canvas.width,
    y: ((ev.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function runShot(name) {
  // Fixed time: the same shot always paints the same frame.
  const t = 2.4 + seed * 0.13;
  stageShot(name, engine);
  renderDialogue();
  renderInventory();
  renderEnding();
  let painted = 0;
  function paint() {
    drawScene(ctx, engine.state, t);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  let startedAt = last;

  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPoint(ev);
    const h = engine.hotspotAt(p.x, p.y);
    engine.state.hover = h;
    if (h && !engine.state.dialogue && !engine.state.ended) {
      hoverEl.classList.remove('hidden');
      hoverEl.textContent = `${h.verb} ${h.label}`;
      const rect = canvas.getBoundingClientRect();
      hoverEl.style.left = `${ev.clientX - rect.left + 14}px`;
      hoverEl.style.top = `${ev.clientY - rect.top - 10}px`;
      canvas.style.cursor = 'pointer';
    } else {
      hoverEl.classList.add('hidden');
      canvas.style.cursor = 'default';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    hoverEl.classList.add('hidden');
    engine.state.hover = null;
  });

  canvas.addEventListener('click', (ev) => {
    ensureAudio();
    if (engine.state.dialogue) return;
    const p = canvasPoint(ev);
    const h = engine.hotspotAt(p.x, p.y);
    if (h) engine.clickHotspot(h);
    else engine.clickGround(p.x);
    renderInventory();
    renderDialogue();
  });

  dialogueEl.addEventListener('click', () => {
    ensureAudio();
    if (engine.advanceDialogue()) {
      renderDialogue();
      renderEnding();
    } else {
      renderDialogue();
    }
  });

  document.getElementById('again').addEventListener('click', () => {
    engine.reset();
    renderInventory();
    renderDialogue();
    renderEnding();
    announce('A new night on the dock. The ferry leaves at dawn.');
  });

  renderInventory();
  announce('The Night Ferry. Click Old Sef to talk, and click things on the dock to pick them up.');

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const t = (now - startedAt) / 1000;
    engine.step(dt);
    drawScene(ctx, engine.state, t);
    // The inventory strip only changes on events, but the ending card
    // appears the moment the last dialogue line is clicked through.
    renderEnding();
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
