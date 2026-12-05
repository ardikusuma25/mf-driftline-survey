# Done

- game/: Driftline Survey, complete and playable start to finish — how-to
  screen, a star map with ten seeded planets, click-to-course autopilot and
  arrow-key flight, scanning for data, fuel management (gas giants refuel),
  a live survey log, and win/lose end screens. Static files, no network.
- src/world.js builds the sector (names, types, findings); src/game.js
  holds the rules and state; src/render.js draws the map and the panel;
  src/main.js wires input and the loop.
- screenshots/: real renders of the game in a browser (start, mid-survey,
  end). main.ts hands the game in with the vendored dossier library.
