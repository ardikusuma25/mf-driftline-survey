// Driftline Survey world: one sector of space, generated from a fixed
// seed so every player surveys the same ten planets. Names, types and
// findings are this game's own tables.
export const SECTOR_W = 1600;
export const SECTOR_H = 1100;

const NAMES = [
  'Kessra', 'Vondel', 'Aru Minor', 'Thelma Reef', 'Ostara',
  'Bracken', 'Ilse', 'Morrow Deep', 'Cantrel', 'Yara',
];

const TYPES = [
  { type: 'ocean world', color: '#3f7fbf', fuel: 0 },
  { type: 'ice world', color: '#bcd8e8', fuel: 0 },
  { type: 'desert world', color: '#d9a441', fuel: 0 },
  { type: 'gas giant', color: '#c97b4a', fuel: 25 },
  { type: 'crystal world', color: '#9a6fd0', fuel: 0 },
  { type: 'ruined world', color: '#8a8f7a', fuel: 0 },
  { type: 'jungle world', color: '#4da35a', fuel: 0 },
  { type: 'gas giant', color: '#b85c8a', fuel: 25 },
  { type: 'ash world', color: '#7a6a5f', fuel: 0 },
  { type: 'tide world', color: '#4a9a9a', fuel: 0 },
];

const FINDINGS = {
  'ocean world': 'black reefs under a green sea; something large moved below',
  'ice world': 'a survey beacon from a lost expedition, still blinking',
  'desert world': 'glass dunes and a buried city grid, older than any chart',
  'gas giant': 'skimmed fuel from the upper clouds; storm cells the size of moons',
  'crystal world': 'singing crystal fields, tuned to the ship\'s own radio',
  'ruined world': 'an orbital ring in pieces; the surface cities are orderly and empty',
  'jungle world': 'canopy oceans of mist; wings everywhere, no birdsong',
  'ash world': 'warm ash over a frozen sea; a lighthouse still turning',
  'tide world': 'two moons pull the whole ocean from one shore to the other',
};

// A small deterministic random source, so the sector never changes.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildSector() {
  const rand = rng(20261207);
  const planets = NAMES.map((name, i) => {
    const t = TYPES[i];
    return {
      name,
      type: t.type,
      color: t.color,
      fuel: t.fuel,
      x: 140 + rand() * (SECTOR_W - 280),
      y: 130 + rand() * (SECTOR_H - 260),
      r: 22 + Math.floor(rand() * 14),
      data: 15 + Math.floor(rand() * 46),
      finding: FINDINGS[t.type],
      scanned: false,
    };
  });
  const stars = [];
  for (let i = 0; i < 220; i += 1) {
    stars.push({ x: rand() * SECTOR_W, y: rand() * SECTOR_H, r: rand() * 1.6 + 0.4 });
  }
  return { planets, stars, home: { x: 90, y: SECTOR_H - 90 } };
}
