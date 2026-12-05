// Driftline Survey rules and state: fly the survey ship, scan all ten
// planets, and do not run the fuel dry. Scanning costs fuel; gas giants
// give fuel back when skimmed.
export const FUEL_START = 100;
export const SCAN_COST = 4;
export const THRUST_BURN = 3.2;   // fuel per second of manual thrust
export const COURSE_BURN = 0.006; // fuel per unit of autopilot distance

export class Survey {
  constructor(sector) {
    this.sector = sector;
    this.ship = { x: sector.home.x, y: sector.home.y, vx: 0, vy: 0, angle: -Math.PI / 2 };
    this.fuel = FUEL_START;
    this.data = 0;
    this.course = null; // planet the autopilot is flying to
    this.log = ['Survey begun. Ten planets await their first scan.'];
    this.over = false;
    this.won = false;
  }

  get scannedCount() {
    return this.sector.planets.filter((p) => p.scanned).length;
  }

  setCourse(planet) {
    if (this.over || planet.scanned) return;
    this.course = planet;
    this.logLine(`Course set for ${planet.name}, a ${planet.type}.`);
  }

  logLine(text) {
    this.log.push(text);
    if (this.log.length > 9) this.log.shift();
  }

  // One step of the simulation, dt seconds. keys = {up, down, left, right}.
  step(dt, keys) {
    if (this.over) return;
    const s = this.ship;
    let thrusting = false;
    if (keys.left) { s.angle -= 2.6 * dt; thrusting = true; }
    if (keys.right) { s.angle += 2.6 * dt; thrusting = true; }
    if (keys.up) {
      s.vx += Math.cos(s.angle) * 150 * dt;
      s.vy += Math.sin(s.angle) * 150 * dt;
      thrusting = true;
    }
    if (keys.down) {
      s.vx -= Math.cos(s.angle) * 90 * dt;
      s.vy -= Math.sin(s.angle) * 90 * dt;
      thrusting = true;
    }
    if (this.course) {
      const p = this.course;
      const dx = p.x - s.x;
      const dy = p.y - s.y;
      const dist = Math.hypot(dx, dy);
      if (dist < p.r + 26) {
        this.arrive(p);
      } else {
        const want = Math.atan2(dy, dx);
        s.angle = want;
        const speed = Math.min(190, dist);
        s.vx = Math.cos(want) * speed;
        s.vy = Math.sin(want) * speed;
        this.burn(COURSE_BURN * speed * dt);
      }
    }
    if (thrusting) this.burn(THRUST_BURN * dt);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.vx *= 0.995;
    s.vy *= 0.995;
    s.x = Math.max(16, Math.min(1600 - 16, s.x));
    s.y = Math.max(16, Math.min(1100 - 16, s.y));
    if (this.fuel <= 0 && !this.over) {
      this.fuel = 0;
      this.over = true;
      this.logLine('Fuel dry. The survey ends where it drifts.');
    }
  }

  burn(amount) {
    this.fuel = Math.max(0, this.fuel - amount);
  }

  // The planet in scan range right now, or null.
  planetInRange() {
    const s = this.ship;
    for (const p of this.sector.planets) {
      if (!p.scanned && Math.hypot(p.x - s.x, p.y - s.y) < p.r + 30) return p;
    }
    return null;
  }

  scan() {
    const p = this.planetInRange();
    if (!p || this.over) return false;
    return this.arrive(p);
  }

  arrive(p) {
    if (p.scanned) { this.course = null; return false; }
    this.course = null;
    this.burn(SCAN_COST);
    p.scanned = true;
    this.data += p.data;
    let line = `${p.name} (${p.type}): ${p.finding}. +${p.data} data.`;
    if (p.fuel > 0) {
      this.fuel = Math.min(140, this.fuel + p.fuel);
      line += ` +${p.fuel} fuel skimmed.`;
    }
    this.logLine(line);
    if (this.scannedCount === this.sector.planets.length) {
      this.over = true;
      this.won = true;
      this.logLine('Survey complete: every planet in the sector is charted.');
    }
    return true;
  }

  score() {
    return this.data * 10 + Math.round(this.fuel) * 2 + this.scannedCount * 50;
  }
}
