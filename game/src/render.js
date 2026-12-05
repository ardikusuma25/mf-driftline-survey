// Driftline Survey rendering: the star map on canvas, and the side panel
// (fuel, data, the survey log) as page elements beside it.
export const el = (id) => document.getElementById(id);

export function showScreen(name) {
  el('howto').hidden = name !== 'howto';
  el('play').hidden = name !== 'play';
  el('end').hidden = name !== 'end';
}

export function drawMap(ctx, survey, view) {
  const { w, h } = view;
  ctx.fillStyle = '#0b1026';
  ctx.fillRect(0, 0, w, h);
  const sx = w / 1600;
  const sy = h / 1100;
  ctx.fillStyle = '#cfd8ff';
  for (const star of survey.sector.stars) {
    ctx.globalAlpha = 0.35 + star.r * 0.3;
    ctx.beginPath();
    ctx.arc(star.x * sx, star.y * sy, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // the home station
  const home = survey.sector.home;
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 2;
  ctx.strokeRect(home.x * sx - 10, home.y * sy - 10, 20, 20);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '12px Georgia';
  ctx.fillText('HOME', home.x * sx - 16, home.y * sy + 26);
  // the course line
  if (survey.course) {
    ctx.strokeStyle = 'rgba(255, 215, 106, 0.55)';
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(survey.ship.x * sx, survey.ship.y * sy);
    ctx.lineTo(survey.course.x * sx, survey.course.y * sy);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // planets
  for (const p of survey.sector.planets) {
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x * sx, p.y * sy, p.r * sx, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.scanned ? '#7be495' : '#e8ecff';
    ctx.lineWidth = p.scanned ? 3 : 1;
    ctx.beginPath();
    ctx.arc(p.x * sx, p.y * sy, (p.r + 7) * sx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#e8ecff';
    ctx.font = '13px Georgia';
    ctx.fillText(p.scanned ? `${p.name} ✓` : p.name, p.x * sx - p.r, p.y * sy - p.r - 12);
  }
  // the ship
  const s = survey.ship;
  ctx.save();
  ctx.translate(s.x * sx, s.y * sy);
  ctx.rotate(s.angle);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(13, 0);
  ctx.lineTo(-9, -8);
  ctx.lineTo(-5, 0);
  ctx.lineTo(-9, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderPanel(survey) {
  el('fuel').textContent = String(Math.ceil(survey.fuel));
  el('fuelBar').style.width = `${Math.min(100, survey.fuel)}%`;
  el('fuelBar').style.background = survey.fuel < 25 ? '#b3261e' : '#1e7d46';
  el('data').textContent = String(survey.data);
  el('scanned').textContent = `${survey.scannedCount} / ${survey.sector.planets.length}`;
  el('log').innerHTML = survey.log
    .map((line) => `<li>${line.replace(/</g, '&lt;')}</li>`)
    .join('');
  const near = survey.planetInRange();
  el('scanHint').textContent = near
    ? `${near.name} is in range — press E to scan.`
    : 'Click a planet to set course, or fly with the arrow keys.';
}

export function renderEnd(survey) {
  el('endTitle').textContent = survey.won
    ? 'Survey complete — the sector is charted.'
    : 'Out of fuel — the survey ends early.';
  el('endStats').textContent =
    `Final score ${survey.score()}: ${survey.data} data from ` +
    `${survey.scannedCount} of ${survey.sector.planets.length} planets, ` +
    `${Math.round(survey.fuel)} fuel left in the tank.`;
  el('endLog').innerHTML = survey.sector.planets
    .map((p) => `<li>${p.scanned
      ? `${p.name} (${p.type}): ${p.finding}. +${p.data} data.`
      : `${p.name} (${p.type}): never reached.`}</li>`)
    .join('');
}
