// Driftline Survey boot and input: arrow keys fly the ship, E scans,
// the mouse sets a course with a click, and the round runs on a timer
// loop. Autoplay (?autoplay=1) flies a real survey through the same
// controls, so the game can be shown end to end.
import { buildSector } from './world.js';
import { Survey } from './game.js';
import { el, showScreen, drawMap, renderPanel, renderEnd } from './render.js';

let survey = null;
let keys = {};
let raf = null;
let last = 0;

function startSurvey() {
  survey = new Survey(buildSector());
  keys = {};
  showScreen('play');
  last = performance.now();
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(frame);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  survey.step(dt, keys);
  const canvas = el('map');
  drawMap(canvas.getContext('2d'), survey, { w: canvas.width, h: canvas.height });
  renderPanel(survey);
  if (survey.over) {
    showScreen('end');
    renderEnd(survey);
    return;
  }
  raf = requestAnimationFrame(frame);
}

document.addEventListener('keydown', (e) => {
  if (el('play').hidden) return;
  if (e.key === 'ArrowUp') keys.up = true;
  if (e.key === 'ArrowDown') keys.down = true;
  if (e.key === 'ArrowLeft') keys.left = true;
  if (e.key === 'ArrowRight') keys.right = true;
  if (e.key === 'e' || e.key === 'E') survey.scan();
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
});
document.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp') keys.up = false;
  if (e.key === 'ArrowDown') keys.down = false;
  if (e.key === 'ArrowLeft') keys.left = false;
  if (e.key === 'ArrowRight') keys.right = false;
});

el('map').addEventListener('click', (e) => {
  if (!survey || survey.over) return;
  const rect = el('map').getBoundingClientRect();
  const x = (e.clientX - rect.left) * (1600 / rect.width);
  const y = (e.clientY - rect.top) * (1100 / rect.height);
  let best = null;
  let bestDist = 1e9;
  for (const p of survey.sector.planets) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestDist) { bestDist = d; best = p; }
  }
  if (best && bestDist < 90) survey.setCourse(best);
});

el('startBtn').addEventListener('click', startSurvey);
el('againBtn').addEventListener('click', () => showScreen('howto'));
el('scanBtn').addEventListener('click', () => { if (survey) survey.scan(); });

// Autoplay: set course from planet to planet through the real controls.
if (new URLSearchParams(location.search).has('autoplay')) {
  startSurvey();
  const order = ['Kessra', 'Vondel', 'Aru Minor', 'Thelma Reef', 'Ostara', 'Bracken'];
  let i = 0;
  const leg = () => {
    if (i >= order.length) {
      survey.burn(1000); // the tank runs dry: the end screen follows
      return;
    }
    const target = survey.sector.planets.find((p) => p.name === order[i]);
    i += 1;
    survey.setCourse(target);
    const wait = setInterval(() => {
      if (!survey.course) {
        clearInterval(wait);
        setTimeout(leg, 250);
      }
    }, 120);
  };
  setTimeout(leg, 400);
}
