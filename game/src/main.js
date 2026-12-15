// Twin Scenes — entry point. Wires the pure hunt in world.js to the canvas:
// pointer and keyboard input, the frame loop, effects and sound. All rules
// live in world.js, all painting in paint.js and render.js.

import {
  createRun, startRun, advance, retryLevel, judgeClick, useHint, tick,
} from './world.js';
import {
  VIEW_W, VIEW_H, LEFT, RIGHT, panelAt, hudButtons, overlayButtons, drawGame,
} from './render.js';
import { stageShot } from './shots.js';
import {
  setMuted, isMuted, sfxFind, sfxWrong, sfxHint, sfxTick, sfxClear, sfxOver, sfxClick,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isInteger(seedParam) && seedParam > 0
  ? seedParam : Math.floor(Math.random() * 1e9) + 1;

let run = shotName ? stageShot(shotName) : createRun(seed);
if (!shotName) { startRun(run); run.status = 'title'; }

const view = {
  t: run.elapsed,
  hover: { x: -99, y: -99 },
  cursor: { x: LEFT.x + 290, y: LEFT.y + 265, show: false },
  marks: [],
  particles: [],
  floats: [],
  muted: false,
};

let scale = 1;
let offsetX = 0;
let offsetY = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  offsetX = (canvas.width - VIEW_W * scale) / 2;
  offsetY = (canvas.height - VIEW_H * scale) / 2;
}
window.addEventListener('resize', resize);
resize();

function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - offsetX) / scale, y: (py - offsetY) / scale };
}

function announce() {
  statusLine.textContent = run.message || '';
}

function burst(px, py, color) {
  for (const origin of [LEFT, RIGHT]) {
    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
      const speed = 60 + Math.random() * 130;
      view.particles.push({
        x: origin.x + px, y: origin.y + py,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 40,
        r: 3 + Math.random() * 3.5, color, at: run.elapsed,
      });
    }
  }
}

function doHint() {
  const diff = useHint(run);
  if (diff) { sfxHint(); announce(); }
}

function togglePause() {
  if (run.status === 'playing') { run.status = 'paused'; sfxClick(); }
  else if (run.status === 'paused') { run.status = 'playing'; sfxClick(); }
}

function toggleMute() {
  view.muted = !view.muted;
  setMuted(view.muted);
  if (!view.muted) sfxClick();
}

function pressButton(id) {
  sfxClick();
  if (id === 'hint') doHint();
  else if (id === 'pause' || id === 'resume') togglePause();
  else if (id === 'mute') toggleMute();
  else if (id === 'start' || id === 'again' || id === 'restart') { startRun(run); announce(); }
  else if (id === 'next') { advance(run); announce(); }
  else if (id === 'retry') { retryLevel(run); announce(); }
}

function markAt(x, y) {
  const at = panelAt(x, y);
  if (!at || run.status !== 'playing') return;
  const before = run.status;
  const result = judgeClick(run, at.px, at.py);
  if (result.type === 'find') {
    sfxFind(result.streak);
    burst(result.diff.x, result.diff.y, '#3cd67a');
    const origin = at.side === 'left' ? LEFT : RIGHT;
    view.floats.push({
      x: origin.x + result.diff.x, y: origin.y + result.diff.y - 48,
      text: `+${result.gained}`, color: '#3cd67a', at: run.elapsed,
    });
    if (run.status === 'clear' || run.status === 'victory') sfxClear();
  } else if (result.type === 'wrong') {
    sfxWrong();
    view.marks.push({ px: at.px, py: at.py, at: run.elapsed });
    const origin = at.side === 'left' ? LEFT : RIGHT;
    view.floats.push({
      x: origin.x + at.px, y: origin.y + at.py - 30,
      text: '−5s', color: '#ff6b6b', at: run.elapsed,
    });
    if (before === 'playing' && run.status === 'over') sfxOver();
  } else if (result.type === 'already') {
    const origin = at.side === 'left' ? LEFT : RIGHT;
    view.floats.push({
      x: origin.x + result.diff.x, y: origin.y + result.diff.y - 48,
      text: 'already found', color: '#f7ecd4', at: run.elapsed,
    });
  }
  announce();
}

function hitButton(buttons, x, y) {
  return buttons.find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
}

canvas.addEventListener('pointermove', (event) => {
  const p = toGame(event);
  view.hover = p;
  view.cursor.show = false;
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toGame(event);
  view.hover = p;
  if (run.status !== 'playing') {
    const b = hitButton(overlayButtons(run), p.x, p.y);
    if (b) { pressButton(b.id); return; }
  }
  const hud = hitButton(hudButtons(), p.x, p.y);
  if (hud) { pressButton(hud.id); return; }
  markAt(p.x, p.y);
});

// Keyboard play: arrows or WASD move a mirrored cursor across both panels,
// Space or Enter marks the spot; single keys cover hint, pause and retry.
const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const move = MOVE_KEYS[key] || MOVE_KEYS[key.toLowerCase()];
  if (move) {
    event.preventDefault();
    const step = event.shiftKey ? 4 : 16;
    view.cursor.x = Math.max(LEFT.x, Math.min(RIGHT.x + 580, view.cursor.x + move[0] * step));
    view.cursor.y = Math.max(LEFT.y, Math.min(LEFT.y + 530, view.cursor.y + move[1] * step));
    view.cursor.show = true;
    return;
  }
  if (key === ' ' || key === 'Enter') {
    event.preventDefault();
    if (run.status === 'playing' && view.cursor.show) markAt(view.cursor.x, view.cursor.y);
    else if (run.status === 'playing') markAt(view.hover.x, view.hover.y);
    else {
      const buttons = overlayButtons(run);
      if (buttons.length) pressButton(buttons[0].id);
    }
  } else if (key === 'h' || key === 'H') doHint();
  else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
  else if (key === 'm' || key === 'M') toggleMute();
  else if ((key === 'r' || key === 'R') && (run.status === 'playing' || run.status === 'over')) {
    retryLevel(run);
    announce();
  }
});

let lastFrame = performance.now();

function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  if (!shotName) {
    const event = tick(run, dt);
    if (event === 'tick') sfxTick();
    else if (event === 'over') { sfxOver(); announce(); }
  }
  view.t = run.elapsed;
  view.muted = isMuted();
  view.marks = view.marks.filter((m) => view.t - m.at < 1);
  view.particles = view.particles.filter((p) => view.t - p.at < 1);
  view.floats = view.floats.filter((f) => view.t - f.at < 1.3);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#171126';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  drawGame(ctx, run, view);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);
