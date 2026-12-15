# Twin Scenes — spot the difference

![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)
![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jepijepi44-star/twin-scenes-spot-difference/rank.svg)
![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/jepijepi44-star/twin-scenes-spot-difference/reward.svg)

Entry for the make.fun bounty [Make the best spot the difference game](https://make.fun/c/best-spot-the-difference-game-20261215-0400).

Six hand-painted twin scenes — a garden morning, a kitchen nook, a beach
afternoon, a neon city night, a mountain camp at dusk and an old library.
Every picture is drawn procedurally on canvas, and every level deals a fresh
seeded handful of differences from a larger pool: colours swapped, objects
vanished or arrived, a clock telling another time, a cat that was not there
before. Click a difference in either panel and both sides ring it green.

## Play

Static files, no build step, no network: serve `game/` with any static
server (or run `node serve.ts`) and open it in a desktop browser.

- Click / tap: mark a difference in either picture
- Arrows or WASD + Space: move the mirrored cursor and mark by keyboard
- H: spend a hint (a ring circles one difference) · P: pause · R: retry · M: mute
- Wrong clicks cost 5 seconds and break your streak; streaks pay bonus
  points, finishing fast pays a time bonus, and each scene earns up to
  three stars. Run out of time and the amber rings reveal what hid from you.

## Layout

- `game/index.html` + `game/src/` — the game (`scenes.js` the six twin
  scenes and their difference pools, `paint.js` procedural painting of both
  panels, `world.js` the hunt's rules, `render.js` HUD, markers and cards,
  `audio.js` synthesized sound, `shots.js` screenshot scenes, `main.js` input)
- `main.ts` + `vendor/makefun-game.ts` — hands the game and screenshots in
  and writes the dossier, as the kit requires
- `screenshots/` — real renders of the game

MIT licensed.
