// The hunt itself, with no DOM in sight: dealing differences, judging clicks,
// the clock, score, streaks, hints and stars. main.js feeds it input and
// render.js draws what it holds, so the whole game can be simulated headless.

import { SCENES, PANEL_W, PANEL_H, candidatesOf } from './scenes.js';
import { makeRng, shuffle } from './random.js';

export const CLICK_RADIUS = 42;
export const WRONG_TIME_PENALTY = 5;
export const WRONG_SCORE_PENALTY = 25;
export const HINT_SCORE_COST = 50;
const MIN_DIFF_SPACING = 92;

export function dealDifferences(scene, rng) {
  const pool = shuffle(rng, candidatesOf(scene));
  for (const spacing of [MIN_DIFF_SPACING, 72, 48, 0]) {
    const dealt = [];
    for (const cand of pool) {
      if (dealt.length >= scene.diffs) break;
      if (dealt.every((d) => Math.hypot(d.x - cand.x, d.y - cand.y) >= spacing)) dealt.push(cand);
    }
    if (dealt.length >= scene.diffs) return dealt;
  }
  return pool.slice(0, scene.diffs);
}

export function createRun(seed) {
  return {
    seed,
    rng: makeRng(seed),
    status: 'title', // title | playing | paused | clear | over | victory
    level: 0,
    score: 0,
    totalFound: 0,
    totalClicks: 0,
    totalMistakes: 0,
    totalHints: 0,
    elapsed: 0,
    stars: [],
    scene: null,
    diffs: [],
    found: new Set(),
    timeLeft: 0,
    levelTime: 0,
    hintsLeft: 0,
    streak: 0,
    bestStreak: 0,
    mistakes: 0,
    hintsUsed: 0,
    lastFind: null,
    hintFx: null,
    message: '',
    messageAt: -9,
  };
}

export function startLevel(run, level) {
  run.level = level;
  run.scene = SCENES[level];
  run.diffs = dealDifferences(run.scene, run.rng);
  run.found = new Set();
  run.timeLeft = run.scene.time;
  run.levelTime = run.scene.time;
  run.hintsLeft = run.scene.hints;
  run.streak = 0;
  run.mistakes = 0;
  run.hintsUsed = 0;
  run.hintFx = null;
  run.lastFind = null;
  run.status = 'playing';
  run.message = `${run.scene.name} — find ${run.diffs.length} differences`;
  run.messageAt = run.elapsed;
  return run;
}

export function startRun(run) {
  run.score = 0;
  run.totalFound = 0;
  run.totalClicks = 0;
  run.totalMistakes = 0;
  run.totalHints = 0;
  run.stars = [];
  run.bestStreak = 0;
  return startLevel(run, 0);
}

export function remaining(run) {
  return run.diffs.length - run.found.size;
}

// Judge a click in panel coordinates (either panel judges the same).
// Returns {type:'find'|'wrong'|'already'|'ignored', ...} for effects/sound.
export function judgeClick(run, x, y) {
  if (run.status !== 'playing') return { type: 'ignored' };
  if (x < 0 || x > PANEL_W || y < 0 || y > PANEL_H) return { type: 'ignored' };
  run.totalClicks++;
  let nearest = null;
  let nearestDist = Infinity;
  for (const d of run.diffs) {
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist < nearestDist) { nearestDist = dist; nearest = d; }
  }
  if (nearest && nearestDist <= CLICK_RADIUS) {
    if (run.found.has(nearest)) return { type: 'already', diff: nearest };
    run.found.add(nearest);
    run.totalFound++;
    run.streak++;
    run.bestStreak = Math.max(run.bestStreak, run.streak);
    const gained = 100 + Math.min(run.streak - 1, 5) * 20;
    run.score += gained;
    run.lastFind = { diff: nearest, at: run.elapsed, gained };
    run.message = `Found: ${nearest.label} · ${remaining(run)} to go`;
    run.messageAt = run.elapsed;
    if (remaining(run) === 0) finishLevel(run);
    return { type: 'find', diff: nearest, gained, streak: run.streak };
  }
  run.mistakes++;
  run.totalMistakes++;
  run.streak = 0;
  run.score = Math.max(0, run.score - WRONG_SCORE_PENALTY);
  run.timeLeft = Math.max(0, run.timeLeft - WRONG_TIME_PENALTY);
  run.message = `Not a difference — minus ${WRONG_TIME_PENALTY} seconds`;
  run.messageAt = run.elapsed;
  if (run.timeLeft <= 0) run.status = 'over';
  return { type: 'wrong', x, y };
}

export function useHint(run) {
  if (run.status !== 'playing' || run.hintsLeft <= 0) return null;
  const unfound = run.diffs.filter((d) => !run.found.has(d));
  if (!unfound.length) return null;
  const diff = unfound[Math.floor(run.rng() * unfound.length)];
  run.hintsLeft--;
  run.hintsUsed++;
  run.totalHints++;
  run.score = Math.max(0, run.score - HINT_SCORE_COST);
  run.hintFx = { diff, at: run.elapsed };
  run.message = 'The hint ring circles one difference…';
  run.messageAt = run.elapsed;
  return diff;
}

function finishLevel(run) {
  const timeBonus = Math.round(run.timeLeft) * 2;
  run.score += timeBonus;
  const flaws = run.mistakes + run.hintsUsed;
  const stars = flaws === 0 ? 3 : flaws <= 3 ? 2 : 1;
  run.stars[run.level] = stars;
  run.lastBonus = timeBonus;
  run.status = run.level >= SCENES.length - 1 ? 'victory' : 'clear';
}

export function advance(run) {
  if (run.status === 'clear') return startLevel(run, run.level + 1);
  return run;
}

export function retryLevel(run) {
  // A fresh deal of the same scene; score earned this level is handed back
  // by simply keeping the run score but re-dealing the hunt.
  return startLevel(run, run.level);
}

export function tick(run, dt) {
  if (run.status !== 'playing') return null;
  run.elapsed += dt;
  const before = Math.ceil(run.timeLeft);
  run.timeLeft -= dt;
  if (run.timeLeft <= 0) {
    run.timeLeft = 0;
    run.status = 'over';
    run.message = 'Time up — the amber rings reveal the rest';
    run.messageAt = run.elapsed;
    return 'over';
  }
  const after = Math.ceil(run.timeLeft);
  if (after !== before && after <= 10) return 'tick';
  return null;
}

export function accuracy(run) {
  if (!run.totalClicks) return 1;
  return (run.totalClicks - run.totalMistakes) / run.totalClicks;
}
