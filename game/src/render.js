// Drawing the frame around the hunt: HUD counter and clock, found markers on
// both panels, hint rings, wrong-click marks, particles, and the title /
// level-clear / time-up / victory cards. Scene painting lives in paint.js.

import { PANEL_W, PANEL_H, SCENES } from './scenes.js';
import { paintScene } from './paint.js';
import { remaining, accuracy } from './world.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const LEFT = { x: 30, y: 92 };
export const RIGHT = { x: 670, y: 92 };

const PAPER = '#f7ecd4';
const GOLD = '#f2b234';
const GREEN = '#3cd67a';
const RED = '#ff6b6b';

export function panelAt(x, y) {
  for (const [side, origin] of [['left', LEFT], ['right', RIGHT]]) {
    const px = x - origin.x;
    const py = y - origin.y;
    if (px >= 0 && px <= PANEL_W && py >= 0 && py <= PANEL_H) return { side, px, py };
  }
  return null;
}

export function hudButtons() {
  return [
    { id: 'hint', x: 1052, y: 18, w: 96, h: 52 },
    { id: 'pause', x: 1156, y: 18, w: 44, h: 52 },
    { id: 'mute', x: 1206, y: 18, w: 44, h: 52 },
  ];
}

export function overlayButtons(run) {
  const cx = VIEW_W / 2;
  if (run.status === 'title') return [{ id: 'start', x: cx - 130, y: 512, w: 260, h: 62 }];
  if (run.status === 'clear') return [{ id: 'next', x: cx - 130, y: 478, w: 260, h: 62 }];
  if (run.status === 'over') return [
    { id: 'retry', x: cx - 272, y: 478, w: 260, h: 62 },
    { id: 'restart', x: cx + 12, y: 478, w: 260, h: 62 },
  ];
  if (run.status === 'victory') return [{ id: 'again', x: cx - 130, y: 540, w: 260, h: 62 }];
  if (run.status === 'paused') return [
    { id: 'resume', x: cx - 272, y: 420, w: 260, h: 62 },
    { id: 'restart', x: cx + 12, y: 420, w: 260, h: 62 },
  ];
  return [];
}

function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function text(c, str, x, y, font, fill, align = 'center') {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

function drawBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241b38'); g.addColorStop(1, '#171126');
  c.fillStyle = g; c.fillRect(0, 0, VIEW_W, VIEW_H);
  c.fillStyle = 'rgba(247,236,212,0.05)';
  for (let x = 24; x < VIEW_W; x += 48) {
    for (let y = 24; y < VIEW_H; y += 48) {
      c.beginPath(); c.arc(x + ((y / 48) % 2) * 24, y, 2, 0, Math.PI * 2); c.fill();
    }
  }
}

function drawPanel(c, run, origin, side, view) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 24; c.shadowOffsetY = 8;
  rr(c, origin.x, origin.y, PANEL_W, PANEL_H, 16);
  c.fillStyle = '#000'; c.fill();
  c.restore();
  c.save();
  rr(c, origin.x, origin.y, PANEL_W, PANEL_H, 16); c.clip();
  c.translate(origin.x, origin.y);
  paintScene(c, run.scene, new Set(run.diffs), side);
  // found markers on both panels
  for (const d of run.found) {
    const pop = run.lastFind && run.lastFind.diff === d
      ? 1 + 0.45 * Math.max(0, 1 - (view.t - run.lastFind.at) * 3) : 1;
    // keep the ring inside the panel even for differences near an edge
    const mx = Math.max(46, Math.min(PANEL_W - 46, d.x));
    const my = Math.max(46, Math.min(PANEL_H - 46, d.y));
    c.beginPath(); c.arc(mx, my, 40 * pop, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(20,60,35,0.85)'; c.lineWidth = 9; c.stroke();
    c.beginPath(); c.arc(mx, my, 40 * pop, 0, Math.PI * 2);
    c.strokeStyle = GREEN; c.lineWidth = 5; c.stroke();
    c.beginPath(); c.arc(mx + 30 * pop, my - 30 * pop, 13, 0, Math.PI * 2);
    c.fillStyle = GREEN; c.fill();
    c.beginPath();
    c.moveTo(mx + 24 * pop, my - 30 * pop);
    c.lineTo(mx + 28.5 * pop, my - 25.5 * pop);
    c.lineTo(mx + 37 * pop, my - 36 * pop);
    c.strokeStyle = '#12351f'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  // hint ring, breathing around one unfound difference
  if (run.hintFx && view.t - run.hintFx.at < 3 && !run.found.has(run.hintFx.diff)) {
    const d = run.hintFx.diff;
    const age = view.t - run.hintFx.at;
    const radius = 58 - Math.min(age * 14, 16) + Math.sin(view.t * 7) * 4;
    c.beginPath(); c.arc(d.x, d.y, radius, 0, Math.PI * 2);
    c.strokeStyle = GOLD; c.lineWidth = 5; c.setLineDash([12, 9]); c.stroke(); c.setLineDash([]);
  }
  // time-up reveal: amber rings on whatever was missed
  if (run.status === 'over') {
    for (const d of run.diffs) {
      if (run.found.has(d)) continue;
      const radius = 40 + Math.sin(view.t * 4) * 4;
      c.beginPath(); c.arc(d.x, d.y, radius, 0, Math.PI * 2);
      c.strokeStyle = GOLD; c.lineWidth = 5; c.setLineDash([10, 8]); c.stroke(); c.setLineDash([]);
    }
  }
  // wrong-click marks fade out
  for (const m of view.marks) {
    const age = view.t - m.at;
    if (age > 0.8) continue;
    c.save(); c.globalAlpha = 1 - age / 0.8;
    c.strokeStyle = RED; c.lineWidth = 7; c.lineCap = 'round';
    const r = 15 + age * 10;
    c.beginPath();
    c.moveTo(m.px - r, m.py - r); c.lineTo(m.px + r, m.py + r);
    c.moveTo(m.px + r, m.py - r); c.lineTo(m.px - r, m.py + r);
    c.stroke(); c.restore();
  }
  // hover / keyboard cursor mirrors onto both panels
  const focus = view.cursor.show ? view.cursor : view.hover;
  if (focus && run.status === 'playing') {
    const at = panelAt(focus.x, focus.y);
    if (at) {
      c.beginPath(); c.arc(at.px, at.py, 26, 0, Math.PI * 2);
      c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.arc(at.px, at.py, 3, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.fill();
    }
  }
  c.restore();
  rr(c, origin.x, origin.y, PANEL_W, PANEL_H, 16);
  c.strokeStyle = 'rgba(247,236,212,0.35)'; c.lineWidth = 2; c.stroke();
}

function drawHud(c, run, view) {
  text(c, 'TWIN SCENES', 34, 30, 'bold 25px Georgia, serif', PAPER, 'left');
  text(c, run.scene ? `Level ${run.level + 1} of ${SCENES.length} · ${run.scene.name}` : '',
    34, 60, '17px Georgia, serif', 'rgba(247,236,212,0.75)', 'left');

  // found pips + the counter the hunt is judged by
  const total = run.diffs.length || 1;
  const pipW = 30;
  const counterCx = 492;
  const startX = counterCx - (total * pipW) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipW + pipW / 2;
    c.beginPath(); c.arc(x, 30, 11, 0, Math.PI * 2);
    if (i < run.found.size) { c.fillStyle = GREEN; c.fill(); }
    else { c.strokeStyle = 'rgba(247,236,212,0.55)'; c.lineWidth = 2.5; c.stroke(); }
  }
  text(c, `${run.found.size} found · ${remaining(run)} remain`,
    counterCx, 62, 'bold 21px Georgia, serif', PAPER);

  // clock and its pressure bar
  const secs = Math.max(0, Math.ceil(run.timeLeft));
  const mm = Math.floor(secs / 60);
  const ss = String(secs % 60).padStart(2, '0');
  const urgent = run.timeLeft <= 20 && run.status === 'playing';
  const clockCol = urgent && Math.floor(view.t * 2) % 2 ? RED : PAPER;
  text(c, `${mm}:${ss}`, 880, 32, 'bold 34px Georgia, serif', clockCol);
  rr(c, 796, 56, 168, 11, 6); c.fillStyle = 'rgba(247,236,212,0.18)'; c.fill();
  const frac = run.levelTime ? Math.max(0, run.timeLeft / run.levelTime) : 0;
  if (frac > 0) {
    rr(c, 796, 56, 168 * frac, 11, 6);
    c.fillStyle = urgent ? RED : GOLD; c.fill();
  }
  text(c, `Score ${run.score}`, 656, 32, 'bold 21px Georgia, serif', GOLD, 'left');
  if (run.streak >= 2) {
    text(c, `streak ×${run.streak}`, 656, 60, 'italic 17px Georgia, serif', '#ffb84d', 'left');
  }

  for (const b of hudButtons()) {
    rr(c, b.x, b.y, b.w, b.h, 12);
    c.fillStyle = 'rgba(247,236,212,0.1)'; c.fill();
    c.strokeStyle = 'rgba(247,236,212,0.35)'; c.lineWidth = 1.6; c.stroke();
    if (b.id === 'hint') {
      const label = run.hintsLeft > 0 ? `Hint ×${run.hintsLeft}` : 'No hints';
      text(c, label, b.x + b.w / 2, b.y + b.h / 2, 'bold 19px Georgia, serif',
        run.hintsLeft > 0 ? GOLD : 'rgba(247,236,212,0.4)');
    } else if (b.id === 'pause') {
      text(c, run.status === 'paused' ? '▶' : '❚❚', b.x + b.w / 2, b.y + b.h / 2, '19px sans-serif', PAPER);
    } else {
      text(c, view.muted ? '✕♪' : '♪', b.x + b.w / 2, b.y + b.h / 2, '21px sans-serif', PAPER);
    }
  }
}

function drawBottom(c, run, view) {
  // scene progress dots
  for (let i = 0; i < SCENES.length; i++) {
    const x = 52 + i * 40;
    c.beginPath(); c.arc(x, 668, 12, 0, Math.PI * 2);
    if (run.stars[i]) { c.fillStyle = GOLD; c.fill(); text(c, '★', x, 669, '14px sans-serif', '#5b3a10'); }
    else if (i === run.level) { c.strokeStyle = PAPER; c.lineWidth = 3; c.stroke(); text(c, String(i + 1), x, 669, 'bold 14px Georgia, serif', PAPER); }
    else { c.strokeStyle = 'rgba(247,236,212,0.35)'; c.lineWidth = 2; c.stroke(); }
  }
  const fresh = view.t - run.messageAt < 4.5;
  if (run.message && fresh && run.status === 'playing') {
    text(c, run.message, VIEW_W / 2, 668, 'italic 21px Georgia, serif', PAPER);
  } else {
    text(c, 'Click a difference in either picture · wrong clicks cost 5 seconds',
      VIEW_W / 2, 668, '18px Georgia, serif', 'rgba(247,236,212,0.65)');
  }
  text(c, 'H hint · P pause · R retry · arrows + Space mark',
    VIEW_W - 34, 668, '16px Georgia, serif', 'rgba(247,236,212,0.55)', 'right');
  text(c, run.scene ? run.scene.tag : '', 34, 700, 'italic 15px Georgia, serif', 'rgba(247,236,212,0.45)', 'left');
}

function drawEffects(c, view) {
  for (const p of view.particles) {
    const age = view.t - p.at;
    if (age > 0.9) continue;
    c.save(); c.globalAlpha = 1 - age / 0.9;
    c.beginPath();
    c.arc(p.x + p.vx * age, p.y + p.vy * age + 130 * age * age, p.r, 0, Math.PI * 2);
    c.fillStyle = p.color; c.fill(); c.restore();
  }
  for (const f of view.floats) {
    const age = view.t - f.at;
    if (age > 1.2) continue;
    c.save(); c.globalAlpha = 1 - age / 1.2;
    text(c, f.text, f.x, f.y - age * 52, 'bold 26px Georgia, serif', f.color);
    c.restore();
  }
}

function card(c, w, h) {
  c.fillStyle = 'rgba(14,10,26,0.62)'; c.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = VIEW_W / 2 - w / 2;
  const y = VIEW_H / 2 - h / 2;
  c.save();
  c.shadowColor = 'rgba(0,0,0,0.55)'; c.shadowBlur = 34; c.shadowOffsetY = 10;
  rr(c, x, y, w, h, 22); c.fillStyle = '#2c2145'; c.fill();
  c.restore();
  rr(c, x, y, w, h, 22); c.strokeStyle = 'rgba(242,178,52,0.55)'; c.lineWidth = 2; c.stroke();
  return { x, y };
}

function button(c, b, label) {
  rr(c, b.x, b.y, b.w, b.h, 16);
  c.fillStyle = GOLD; c.fill();
  text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 'bold 24px Georgia, serif', '#3a2708');
}

function stars(c, count, cx, y, size = 40) {
  for (let i = 0; i < 3; i++) {
    text(c, '★', cx + (i - 1) * (size + 14), y, `${size}px sans-serif`,
      i < count ? GOLD : 'rgba(247,236,212,0.22)');
  }
}

function drawOverlay(c, run, view) {
  const cx = VIEW_W / 2;
  const buttons = overlayButtons(run);
  if (run.status === 'title') {
    card(c, 780, 560);
    text(c, 'TWIN SCENES', cx, 168, 'bold 64px Georgia, serif', PAPER);
    text(c, 'spot the difference', cx, 218, 'italic 30px Georgia, serif', GOLD);
    text(c, 'Two near-identical pictures, a handful of quiet changes, one clock.',
      cx, 272, '21px Georgia, serif', 'rgba(247,236,212,0.88)');
    text(c, 'Click every difference in either panel before time runs out.',
      cx, 304, '21px Georgia, serif', 'rgba(247,236,212,0.88)');
    text(c, 'Wrong clicks cost 5 seconds · hints are few · streaks pay extra',
      cx, 336, '19px Georgia, serif', 'rgba(247,236,212,0.65)');
    SCENES.forEach((s, i) => {
      const x = cx - 226 + (i % 3) * 226;
      const y = 392 + Math.floor(i / 3) * 52;
      rr(c, x - 104, y - 20, 208, 40, 20);
      c.fillStyle = 'rgba(247,236,212,0.09)'; c.fill();
      text(c, `${i + 1}. ${s.name}`, x, y + 1, '17px Georgia, serif', PAPER);
    });
    button(c, buttons[0], 'Start the hunt');
  } else if (run.status === 'clear') {
    card(c, 640, 470);
    text(c, `${run.scene.name} — complete!`, cx, 196, 'bold 42px Georgia, serif', PAPER);
    stars(c, run.stars[run.level] || 1, cx, 262, 48);
    text(c, `Time bonus +${run.lastBonus || 0} · mistakes ${run.mistakes} · hints ${run.hintsUsed}`,
      cx, 330, '21px Georgia, serif', 'rgba(247,236,212,0.88)');
    text(c, `Score ${run.score}`, cx, 374, 'bold 30px Georgia, serif', GOLD);
    text(c, `Next: ${SCENES[run.level + 1].name} — ${SCENES[run.level + 1].diffs} differences`,
      cx, 424, 'italic 20px Georgia, serif', 'rgba(247,236,212,0.7)');
    button(c, buttons[0], 'Next scene');
  } else if (run.status === 'over') {
    card(c, 700, 470);
    text(c, 'Time up!', cx, 196, 'bold 48px Georgia, serif', PAPER);
    text(c, `You found ${run.found.size} of ${run.diffs.length} in ${run.scene.name}.`,
      cx, 256, '23px Georgia, serif', 'rgba(247,236,212,0.9)');
    text(c, 'The amber rings reveal what was hiding. A retry deals a fresh set.',
      cx, 296, '20px Georgia, serif', 'rgba(247,236,212,0.7)');
    text(c, `Score ${run.score}`, cx, 356, 'bold 30px Georgia, serif', GOLD);
    button(c, buttons[0], 'Retry scene');
    button(c, buttons[1], 'Restart run');
  } else if (run.status === 'victory') {
    card(c, 720, 540);
    text(c, 'Every scene solved!', cx, 168, 'bold 50px Georgia, serif', PAPER);
    const totalStars = run.stars.reduce((a, b) => a + (b || 0), 0);
    stars(c, Math.round(totalStars / SCENES.length), cx, 232, 46);
    text(c, `${totalStars} of ${SCENES.length * 3} stars across six scenes`,
      cx, 282, '21px Georgia, serif', 'rgba(247,236,212,0.85)');
    text(c, `Final score ${run.score}`, cx, 344, 'bold 38px Georgia, serif', GOLD);
    text(c, `Accuracy ${Math.round(accuracy(run) * 100)}% · best streak ×${run.bestStreak} · hints used ${run.totalHints}`,
      cx, 400, '21px Georgia, serif', 'rgba(247,236,212,0.88)');
    text(c, 'Replay deals a different set of differences every time.',
      cx, 446, 'italic 20px Georgia, serif', 'rgba(247,236,212,0.65)');
    button(c, buttons[0], 'Play again');
  } else if (run.status === 'paused') {
    card(c, 640, 380);
    text(c, 'Paused', cx, 250, 'bold 48px Georgia, serif', PAPER);
    text(c, `${remaining(run)} differences still hiding in ${run.scene.name}`,
      cx, 312, '21px Georgia, serif', 'rgba(247,236,212,0.85)');
    button(c, buttons[0], 'Resume');
    button(c, buttons[1], 'Restart run');
  }
}

export function drawGame(c, run, view) {
  drawBackdrop(c);
  if (run.scene) {
    drawPanel(c, run, LEFT, 'left', view);
    drawPanel(c, run, RIGHT, 'right', view);
  }
  drawHud(c, run, view);
  drawBottom(c, run, view);
  drawEffects(c, view);
  if (run.status !== 'playing') drawOverlay(c, run, view);
}
