// Staged scenes for screenshots (?shot=cover and friends). Each one deals a
// fixed seed and plays real moves through world.js, so the pictures show the
// genuine game mid-hunt — markers, counter, clock and all.

import { createRun, startRun, startLevel, judgeClick, useHint } from './world.js';

function findSome(run, count) {
  for (const d of run.diffs.slice(0, count)) judgeClick(run, d.x, d.y);
}

export function stageShot(name) {
  const run = createRun(20261215);
  if (name === 'cover') {
    startRun(run);
    run.elapsed = 46;
    findSome(run, 3);
    run.timeLeft = 74;
    useHint(run);
    run.hintsLeft = 2;
    run.elapsed += 0.5;
    run.message = '3 found — the hint ring circles one more…';
    run.messageAt = run.elapsed;
  } else if (name === 'kitchen') {
    startRun(run);
    startLevel(run, 1);
    run.elapsed = 38;
    findSome(run, 2);
    run.timeLeft = 91;
    run.score = 640;
    run.elapsed += 0.5;
  } else if (name === 'night') {
    startRun(run);
    startLevel(run, 3);
    run.elapsed = 87;
    findSome(run, 4);
    run.timeLeft = 63;
    run.score = 1480;
    run.elapsed += 0.5;
  } else if (name === 'beach') {
    startRun(run);
    startLevel(run, 2);
    run.elapsed = 64;
    findSome(run, 3);
    run.timeLeft = 82;
    run.score = 1120;
    run.elapsed += 0.5;
  } else if (name === 'camp') {
    startRun(run);
    startLevel(run, 4);
    run.elapsed = 96;
    findSome(run, 4);
    run.timeLeft = 71;
    run.score = 1980;
    run.elapsed += 0.5;
  } else if (name === 'victory') {
    startRun(run);
    startLevel(run, 5);
    run.elapsed = 412;
    findSome(run, 6);
    run.stars = [3, 2, 3, 2, 3, 3];
    run.score = 3260;
    run.bestStreak = 6;
    run.totalClicks = 44;
    run.totalMistakes = 5;
    run.totalHints = 4;
    run.status = 'victory';
  } else {
    startRun(run);
    run.status = 'title';
  }
  return run;
}
