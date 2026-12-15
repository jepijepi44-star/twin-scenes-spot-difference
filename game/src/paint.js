// Procedural painting: every scene backdrop and every element is drawn with
// canvas shapes — no image files. The same painter draws both panels; the
// right panel simply receives the alt props of the dealt differences.

import { PANEL_W, PANEL_H } from './scenes.js';
import { makeRng } from './random.js';

const INK = 'rgba(38,32,54,0.20)';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
function circ(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function ell(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function line(c, x1, y1, x2, y2, stroke, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, col] of stops) g.addColorStop(at, col);
  return g;
}
function seedOf(text) {
  let h = 7;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return h;
}

// ---------- backdrops ----------

function backdropGarden(c) {
  c.fillStyle = grad(c, 0, PANEL_H, [[0, '#9fd9f2'], [0.55, '#dff3d8'], [1, '#bfe3a8']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  ell(c, 90, 392, 260, 92, '#8fce7a');
  ell(c, 510, 404, 280, 100, '#7fc46c');
  c.fillStyle = '#69b45c'; c.fillRect(0, 428, PANEL_W, PANEL_H - 428);
  const rng = makeRng(seedOf('garden'));
  for (let i = 0; i < 90; i++) {
    const x = rng() * PANEL_W, y = 436 + rng() * 88;
    circ(c, x, y, 2.4, ['#ffffff', '#ffd34d', '#ff9db8'][i % 3]);
  }
  for (let i = 0; i < 7; i++) ell(c, 252 + (i % 2) * 26 - 13, 452 + i * 12, 30 - i * 1.4, 7, '#e5d9bd');
}

function backdropKitchen(c) {
  c.fillStyle = '#f4e4c6'; c.fillRect(0, 0, PANEL_W, 402);
  c.strokeStyle = 'rgba(160,120,70,0.18)'; c.lineWidth = 2;
  for (let x = 0; x <= PANEL_W; x += 58) line(c, x, 0, x, 402, 'rgba(160,120,70,0.16)', 2);
  for (let y = 0; y <= 402; y += 58) line(c, 0, y, PANEL_W, y, 'rgba(160,120,70,0.16)', 2);
  c.fillStyle = '#b98a5a'; c.fillRect(0, 402, PANEL_W, PANEL_H - 402);
  for (let x = -40; x < PANEL_W; x += 72) line(c, x, PANEL_H, x + 46, 402, 'rgba(90,55,25,0.35)', 3);
  c.fillStyle = '#8a5a3c'; c.fillRect(120, 372, 330, 16);
  c.fillStyle = '#a06a42'; c.fillRect(120, 388, 330, 54);
  for (let i = 0; i < 4; i++) { rr(c, 138 + i * 80, 398, 62, 34, 4); c.fillStyle = '#8f5f39'; c.fill(); }
}

function backdropBeach(c) {
  c.fillStyle = grad(c, 0, 250, [[0, '#8fd4f0'], [1, '#d8f2f8']]);
  c.fillRect(0, 0, PANEL_W, 252);
  c.fillStyle = grad(c, 212, 356, [[0, '#3fa7c4'], [1, '#7fd0d8']]);
  c.fillRect(0, 212, PANEL_W, 144);
  const rng = makeRng(seedOf('beach'));
  c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 3; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = rng() * (PANEL_W - 50), y = 228 + rng() * 112;
    c.beginPath(); c.arc(x, y, 16 + rng() * 14, Math.PI * 1.08, Math.PI * 1.72); c.stroke();
  }
  c.fillStyle = '#f2dcab'; c.fillRect(0, 348, PANEL_W, PANEL_H - 348);
  ell(c, 290, 352, 330, 20, '#f8ecc8');
  for (let i = 0; i < 70; i++) circ(c, rng() * PANEL_W, 372 + rng() * 150, 2, 'rgba(190,150,90,0.5)');
}

function backdropCity(c) {
  c.fillStyle = grad(c, 0, PANEL_H, [[0, '#141b38'], [0.6, '#27304f'], [1, '#1c2138']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rng = makeRng(seedOf('city'));
  for (let i = 0; i < 110; i++) circ(c, rng() * PANEL_W, rng() * 240, rng() * 1.7 + 0.5, 'rgba(255,246,214,0.85)');
  const towers = [[-10, 150, 96, 300], [92, 108, 84, 342], [182, 176, 104, 274], [292, 96, 88, 354], [386, 158, 92, 292], [484, 120, 106, 330]];
  for (const [x, y, w, h] of towers) {
    c.fillStyle = '#232a45'; c.fillRect(x, y, w, h);
    const wr = makeRng(seedOf('t' + x));
    for (let wy = y + 16; wy < y + h - 18; wy += 30) {
      for (let wx = x + 12; wx < x + w - 14; wx += 26) {
        c.fillStyle = wr() > 0.45 ? 'rgba(255,209,102,0.92)' : 'rgba(120,140,180,0.35)';
        c.fillRect(wx, wy, 13, 17);
      }
    }
  }
  c.fillStyle = '#2e3350'; c.fillRect(0, 448, PANEL_W, 34);
  c.fillStyle = '#191d30'; c.fillRect(0, 482, PANEL_W, PANEL_H - 482);
  for (let x = 16; x < PANEL_W; x += 74) { c.fillStyle = 'rgba(244,234,216,0.75)'; c.fillRect(x, 503, 38, 6); }
}

function backdropCamp(c) {
  c.fillStyle = grad(c, 0, PANEL_H, [[0, '#2c2a55'], [0.45, '#7a4a72'], [0.72, '#e08a5c'], [1, '#3c4a3a']]);
  c.fillRect(0, 0, PANEL_W, PANEL_H);
  const rng = makeRng(seedOf('camp'));
  for (let i = 0; i < 90; i++) circ(c, rng() * PANEL_W, rng() * 190, rng() * 1.6 + 0.5, 'rgba(255,246,214,0.8)');
  poly(c, [[-20, 348], [120, 196], [250, 348]], '#4a4470');
  poly(c, [[150, 348], [330, 168], [500, 348]], '#3c3860');
  poly(c, [[380, 348], [520, 216], [620, 348]], '#4a4470');
  poly(c, [[300, 204], [330, 168], [362, 206], [344, 196], [330, 210], [316, 196]], '#f4ead8');
  c.fillStyle = '#33513c'; c.fillRect(0, 400, PANEL_W, PANEL_H - 400);
  ell(c, 290, 404, 340, 26, '#3d5f46');
  for (let i = 0; i < 60; i++) circ(c, rng() * PANEL_W, 420 + rng() * 104, 2.2, 'rgba(190,230,170,0.35)');
}

function backdropLibrary(c) {
  c.fillStyle = '#4a3a34'; c.fillRect(0, 0, PANEL_W, PANEL_H);
  const shelf = (x, w) => {
    c.fillStyle = '#5d4636'; c.fillRect(x, 26, w, 400);
    const rng = makeRng(seedOf('shelf' + x));
    const cols = ['#a34a4a', '#3c6e91', '#7fb069', '#c9a86a', '#8a5fb0', '#b5533c', '#2e9e8b'];
    for (let row = 0; row < 5; row++) {
      const y = 46 + row * 78;
      let bx = x + 8;
      while (bx < x + w - 16) {
        const bw = 9 + rng() * 9, bh = 44 + rng() * 14;
        c.fillStyle = cols[Math.floor(rng() * cols.length)];
        c.fillRect(bx, y + 58 - bh, bw, bh);
        bx += bw + 2.5;
      }
      c.fillStyle = '#6e5340'; c.fillRect(x, y + 58, w, 9);
    }
  };
  shelf(0, 92); shelf(PANEL_W - 92, 92);
  c.fillStyle = '#54403a'; c.fillRect(92, 0, PANEL_W - 184, 426);
  c.fillStyle = '#7a5a40'; c.fillRect(0, 426, PANEL_W, PANEL_H - 426);
  for (let x = -30; x < PANEL_W; x += 66) line(c, x, PANEL_H, x + 40, 426, 'rgba(60,38,20,0.4)', 3);
}

const BACKDROPS = {
  garden: backdropGarden, kitchen: backdropKitchen, beach: backdropBeach,
  city: backdropCity, camp: backdropCamp, library: backdropLibrary,
};

// ---------- element painters ----------
// Each receives (ctx, p) with p = {x, y, s, color, n, lit, flip, angle, phase}
// already merged with the alt props when this panel shows the difference.

const PAINTERS = {
  sun(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(c, Math.cos(a) * 34, Math.sin(a) * 34, Math.cos(a) * 46, Math.sin(a) * 46, p.color, 6);
    }
    circ(c, 0, 0, 30, p.color); circ(c, -9, -4, 3.4, '#7a4a2b'); circ(c, 9, -4, 3.4, '#7a4a2b');
    c.beginPath(); c.arc(0, 3, 12, 0.25, Math.PI - 0.25); c.strokeStyle = '#7a4a2b'; c.lineWidth = 3.4; c.stroke();
    c.restore();
  },
  moon(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    circ(c, 0, 0, 27, 'rgba(244,234,216,0.18)');
    circ(c, 0, 0, 22, p.color);
    if ((p.phase ?? 0) === 0) circ(c, 11, -6, 19, 'rgba(24,28,52,0.92)');
    else { circ(c, -7, 4, 4.5, 'rgba(190,175,145,0.8)'); circ(c, 8, -8, 3.4, 'rgba(190,175,145,0.8)'); }
    c.restore();
  },
  cloud(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    const puffs = p.n ?? 3;
    ell(c, 0, 8, 44, 17, p.color);
    circ(c, -26, 2, 19, p.color);
    if (puffs >= 2) circ(c, 2, -8, 25, p.color);
    if (puffs >= 3) circ(c, 28, 3, 18, p.color);
    c.restore();
  },
  bird(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s);
    ell(c, 0, 0, 17, 11, p.color);
    circ(c, 15, -7, 8.5, p.color);
    poly(c, [[22, -8], [32, -5], [22, -2]], '#f2b234');
    circ(c, 17, -9, 2, '#20222e');
    ell(c, -3, -2, 11, 6.5, 'rgba(255,255,255,0.45)', -0.4);
    poly(c, [[-15, -2], [-28, -9], [-24, 3]], p.color);
    c.restore();
  },
  seagull(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s);
    ell(c, 0, 0, 19, 10, p.color);
    circ(c, 17, -6, 8, p.color);
    poly(c, [[24, -7], [36, -4], [24, -1]], '#f28a3c');
    circ(c, 19, -8, 2, '#20222e');
    c.beginPath(); c.arc(-4, -6, 17, Math.PI * 1.05, Math.PI * 1.75);
    c.strokeStyle = '#c8d2da'; c.lineWidth = 6; c.stroke();
    c.restore();
  },
  kite(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[0, -34], [24, 0], [0, 40], [-24, 0]], p.color);
    poly(c, [[0, -34], [24, 0], [0, 0]], 'rgba(255,255,255,0.35)');
    line(c, 0, 40, -14, 78, 'rgba(60,60,80,0.6)', 2);
    for (let i = 0; i < 3; i++) poly(c, [[-6 - i * 4, 50 + i * 12], [4 - i * 4, 56 + i * 12], [-6 - i * 4, 62 + i * 12]], i % 2 ? '#ffd34d' : '#e4577a');
    c.restore();
  },
  balloon(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, -16, 21, 26, p.color);
    ell(c, -7, -26, 6, 10, 'rgba(255,255,255,0.5)', -0.4);
    poly(c, [[-4, 10], [4, 10], [0, 17]], p.color);
    c.beginPath(); c.moveTo(0, 17); c.quadraticCurveTo(8, 34, -2, 52);
    c.strokeStyle = 'rgba(60,60,80,0.65)'; c.lineWidth = 2; c.stroke();
    c.restore();
  },
  tree(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.fillStyle = '#7a4a2b'; c.fillRect(-8, 6, 16, 74);
    circ(c, 0, -34, 52, p.color); circ(c, -42, -6, 36, p.color); circ(c, 42, -8, 38, p.color);
    circ(c, -18, -52, 30, 'rgba(255,255,255,0.16)');
    const fruit = p.n ?? 5;
    const spots = [[-30, -30], [18, -52], [36, -14], [-8, -8], [-44, -2], [8, -30], [48, -34]];
    for (let i = 0; i < Math.min(fruit, spots.length); i++) circ(c, spots[i][0], spots[i][1], 6.5, '#e0453a');
    c.restore();
  },
  pine(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.fillStyle = '#6b4530'; c.fillRect(-6, 30, 12, 44);
    for (let i = 0; i < 3; i++) {
      const w = 58 - i * 14, y = 36 - i * 38;
      poly(c, [[-w / 2, y], [w / 2, y], [0, y - 52]], p.color);
    }
    const snow = p.n ?? 0;
    for (let i = 0; i < snow; i++) ell(c, -7 + (i % 2) * 14, -58 + Math.floor(i / 2) * 34, 10, 4.5, '#f4f8fc');
    c.restore();
  },
  cottage(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -72, -18, 144, 104, 6); c.fillStyle = '#f7ecd4'; c.fill();
    poly(c, [[-88, -14], [0, -78], [88, -14]], p.color);
    c.fillStyle = '#8a5a3c'; c.fillRect(38, -72, 20, 34);
    ell(c, 52, -86, 11, 8, 'rgba(255,255,255,0.75)');
    ell(c, 62, -100, 14, 10, 'rgba(255,255,255,0.6)');
    c.restore();
  },
  window(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -30, -38, 60, 76, 5); c.fillStyle = '#8a5a3c'; c.fill();
    rr(c, -24, -32, 48, 64, 3); c.fillStyle = p.color; c.fill();
    if (p.phase !== undefined) {
      circ(c, 8, -12, 11, '#f4ead8');
      if (p.phase === 0) circ(c, 14, -16, 9.5, p.color);
      circ(c, -14, 8, 2, '#ffffff'); circ(c, -6, -20, 1.7, '#ffffff');
    }
    line(c, 0, -32, 0, 32, '#8a5a3c', 5); line(c, -24, 0, 24, 0, '#8a5a3c', 5);
    c.restore();
  },
  door(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -21, -42, 42, 84, 18); c.fillStyle = p.color; c.fill();
    rr(c, -13, -32, 26, 30, 6); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill();
    circ(c, 12, 4, 4, '#f2b234');
    c.restore();
  },
  birdhouse(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 26, 0, 66, '#7a4a2b', 7);
    rr(c, -24, -20, 48, 48, 5); c.fillStyle = p.color; c.fill();
    poly(c, [[-32, -18], [0, -44], [32, -18]], '#8a5a3c');
    circ(c, 0, -2, 10, '#3a2c22');
    line(c, -9, 16, 9, 16, '#7a4a2b', 5);
    c.restore();
  },
  butterfly(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, -15, -9, 15, 10, p.color, -0.6); ell(c, 15, -9, 15, 10, p.color, 0.6);
    ell(c, -12, 9, 11, 8, p.color, 0.5); ell(c, 12, 9, 11, 8, p.color, -0.5);
    circ(c, -15, -9, 3.4, '#ffffff'); circ(c, 15, -9, 3.4, '#ffffff');
    ell(c, 0, 0, 4, 15, '#3a2c3a');
    line(c, 0, -14, -9, -24, '#3a2c3a', 2.4); line(c, 0, -14, 9, -24, '#3a2c3a', 2.4);
    c.restore();
  },
  lamp(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    if (p.lit) { const g = c.createRadialGradient(0, -46, 4, 0, -46, 74); g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); c.fillStyle = g; circ(c, 0, -46, 74, g); }
    line(c, 0, 62, 0, -30, p.color, 7);
    poly(c, [[-20, -30], [20, -30], [12, -58], [-12, -58]], p.color);
    circ(c, 0, -42, 9, p.lit ? '#ffe9a8' : '#c8d2da');
    c.restore();
  },
  pendant(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    if (p.lit) { const g = c.createRadialGradient(0, 26, 4, 0, 26, 82); g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); circ(c, 0, 26, 82, g); }
    line(c, 0, -52, 0, -6, '#3a2c22', 5);
    poly(c, [[-30, 22], [30, 22], [13, -8], [-13, -8]], p.color);
    circ(c, 0, 26, 10, p.lit ? '#ffe9a8' : '#c8d2da');
    c.restore();
  },
  bench(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    for (let i = 0; i < 3; i++) { rr(c, -56, -34 + i * 15, 112, 9, 4); c.fillStyle = p.color; c.fill(); }
    rr(c, -58, 12, 116, 11, 4); c.fillStyle = p.color; c.fill();
    line(c, -46, 23, -46, 44, '#4a3a2c', 7); line(c, 46, 23, 46, 44, '#4a3a2c', 7);
    c.restore();
  },
  bush(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    circ(c, -30, 6, 28, p.color); circ(c, 0, -8, 34, p.color); circ(c, 32, 7, 27, p.color);
    circ(c, -12, -22, 16, 'rgba(255,255,255,0.18)');
    const berries = p.n ?? 0;
    const spots = [[-28, -4], [4, -26], [26, -8], [-8, 6], [38, 10], [-40, 12], [14, -12]];
    for (let i = 0; i < Math.min(berries, spots.length); i++) circ(c, spots[i][0], spots[i][1], 5, '#c94f7c');
    c.restore();
  },
  fence(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    const planks = p.n ?? 6;
    for (let i = 0; i < 6; i++) {
      if (planks < 6 && i === 3) continue;
      const x = -95 + i * 38;
      poly(c, [[x - 13, 34], [x - 13, -26], [x, -40], [x + 13, -26], [x + 13, 34]], p.color);
    }
    rr(c, -112, -12, 224, 9, 4); c.fillStyle = 'rgba(160,130,90,0.55)'; c.fill();
    rr(c, -112, 16, 224, 9, 4); c.fillStyle = 'rgba(160,130,90,0.55)'; c.fill();
    c.restore();
  },
  cat(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 8, 30, 17, p.color);
    circ(c, -24, -6, 15, p.color);
    poly(c, [[-36, -14], [-33, -28], [-24, -18]], p.color);
    poly(c, [[-22, -19], [-14, -29], [-11, -15]], p.color);
    c.beginPath(); c.arc(30, 2, 17, -0.4, 1.9); c.strokeStyle = p.color; c.lineWidth = 8; c.stroke();
    line(c, -30, -6, -24, -6, '#2c2c3a', 2.6); line(c, -18, -6, -12, -6, '#2c2c3a', 2.6);
    circ(c, -21, 0, 2.6, '#e4577a');
    c.restore();
  },
  flower(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 26, 0, -4, '#3f8a4c', 5);
    ell(c, -10, 12, 11, 5.5, '#57a64b', -0.6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      circ(c, Math.cos(a) * 13, -16 + Math.sin(a) * 13, 9.5, p.color);
    }
    circ(c, 0, -16, 8.5, '#fff3c4');
    c.restore();
  },
  mushroom(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -9, -4, 18, 26, 7); c.fillStyle = '#f7ecd4'; c.fill();
    c.beginPath(); c.arc(0, -2, 27, Math.PI, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    const spots = p.n ?? 4;
    const at = [[-14, -16], [2, -24], [15, -13], [-4, -10]];
    for (let i = 0; i < Math.min(spots, at.length); i++) circ(c, at[i][0], at[i][1], 4.6, '#ffffff');
    c.restore();
  },
  snail(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 4, 12, 30, 10, '#a8c686');
    circ(c, -8, -4, 19, p.color);
    c.beginPath(); c.arc(-8, -4, 12, 0, Math.PI * 2); c.strokeStyle = 'rgba(120,85,45,0.7)'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.arc(-8, -4, 5.5, 0, Math.PI * 2); c.stroke();
    line(c, 26, 4, 32, -14, '#a8c686', 4); line(c, 18, 4, 20, -15, '#a8c686', 4);
    circ(c, 32, -16, 4, '#2c2c3a'); circ(c, 20, -17, 4, '#2c2c3a');
    c.restore();
  },
  wateringCan(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -24, -16, 48, 34, 8); c.fillStyle = p.color; c.fill();
    poly(c, [[-22, -6], [-44, -22], [-38, -30], [-18, -16]], p.color);
    circ(c, -42, -27, 7, p.color);
    c.beginPath(); c.arc(26, 0, 15, -1.2, 1.2); c.strokeStyle = p.color; c.lineWidth = 6; c.stroke();
    c.restore();
  },
  clock(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    circ(c, 0, 0, 34, '#8a5a3c'); circ(c, 0, 0, 28, p.color);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circ(c, Math.cos(a) * 22, Math.sin(a) * 22, 2.2, '#7a6a55');
    }
    const a = p.angle ?? 0.8;
    line(c, 0, 0, Math.cos(a) * 15, Math.sin(a) * 15, '#3a2c22', 5);
    line(c, 0, 0, Math.cos(a + 2.2) * 21, Math.sin(a + 2.2) * 21, '#3a2c22', 3.6);
    circ(c, 0, 0, 3.6, '#c94f4f');
    c.restore();
  },
  picture(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -42, -34, 84, 68, 4); c.fillStyle = '#8a5a3c'; c.fill();
    rr(c, -35, -27, 70, 54, 3); c.fillStyle = '#cfe8f2'; c.fill();
    if ((p.n ?? 0) === 0) {
      circ(c, 16, -12, 10, '#ffd34d');
      poly(c, [[-35, 27], [-8, -4], [14, 27]], p.color);
      poly(c, [[-2, 27], [20, 2], [35, 27]], 'rgba(60,110,70,0.75)');
    } else {
      circ(c, 0, -6, 15, '#f2c9a0');
      c.beginPath(); c.arc(0, -12, 16, Math.PI, 0); c.fillStyle = '#5b3a2c'; c.fill();
      ell(c, 0, 24, 20, 13, p.color);
      circ(c, -5, -6, 2.2, '#2c2c3a'); circ(c, 5, -6, 2.2, '#2c2c3a');
    }
    c.restore();
  },
  shelf(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -58, 16, 116, 10, 4); c.fillStyle = p.color; c.fill();
    const jars = p.n ?? 4;
    const cols = ['#e4577a', '#ffd34d', '#2e9e8b', '#8a5fb0'];
    for (let i = 0; i < jars; i++) {
      const x = -42 + i * 28;
      rr(c, x - 11, -22, 22, 38, 6); c.fillStyle = 'rgba(220,238,244,0.9)'; c.fill();
      rr(c, x - 9, -8, 18, 22, 5); c.fillStyle = cols[i % 4]; c.fill();
      rr(c, x - 12, -29, 24, 8, 3); c.fillStyle = '#8a5a3c'; c.fill();
    }
    c.restore();
  },
  calendar(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -27, -36, 54, 72, 5); c.fillStyle = p.color; c.fill();
    rr(c, -27, -36, 54, 18, 5); c.fillStyle = '#c94f4f'; c.fill();
    c.fillStyle = '#3a2c22'; c.font = 'bold 30px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(p.n ?? 9), 0, 12);
    c.restore();
  },
  fridge(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -42, -88, 84, 176, 10); c.fillStyle = p.color; c.fill();
    line(c, -42, -34, 42, -34, 'rgba(90,110,125,0.55)', 4);
    line(c, 30, -70, 30, -46, '#8a94a6', 6); line(c, 30, -22, 30, 14, '#8a94a6', 6);
    const magnets = p.n ?? 2;
    const cols = ['#e4577a', '#ffd34d', '#2e9e8b', '#8a5fb0', '#e4572e', '#3c6e91'];
    const at = [[-22, -64], [4, -56], [-12, -12], [16, 2], [-24, 26], [2, 44]];
    for (let i = 0; i < Math.min(magnets, at.length); i++) circ(c, at[i][0], at[i][1], 6, cols[i]);
    rr(c, -26, 52, 34, 26, 3); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
  },
  stove(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -62, -34, 124, 78, 8); c.fillStyle = p.color; c.fill();
    rr(c, -46, -14, 92, 44, 6); c.fillStyle = '#23232e'; c.fill();
    rr(c, -46, -14, 92, 12, 6); c.fillStyle = 'rgba(255,150,80,0.5)'; c.fill();
    for (let i = 0; i < 4; i++) circ(c, -42 + i * 28, -25, 6, '#c8d2da');
    c.restore();
  },
  kettle(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-24, 20], [-18, -16], [18, -16], [24, 20]], p.color);
    poly(c, [[-18, -8], [-38, -22], [-33, -30], [-14, -18]], p.color);
    c.beginPath(); c.arc(0, -18, 17, Math.PI, 0); c.strokeStyle = '#3a2c22'; c.lineWidth = 6; c.stroke();
    ell(c, -6, -30, 6, 9, 'rgba(255,255,255,0.65)');
    ell(c, 4, -44, 8, 11, 'rgba(255,255,255,0.45)');
    c.restore();
  },
  pot(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -27, -14, 54, 36, 7); c.fillStyle = p.color; c.fill();
    ell(c, 0, -14, 27, 8, '#6e7889');
    circ(c, 0, -22, 6, '#3a2c22');
    line(c, -27, -2, -38, -6, p.color, 7); line(c, 27, -2, 38, -6, p.color, 7);
    c.restore();
  },
  toaster(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -34, -16, 68, 40, 12); c.fillStyle = p.color; c.fill();
    rr(c, -22, -21, 44, 9, 4); c.fillStyle = '#3a2c22'; c.fill();
    circ(c, 22, 4, 6, '#c94f4f');
    c.restore();
  },
  toast(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -19, -22, 38, 40, 13); c.fillStyle = p.color; c.fill();
    rr(c, -13, -16, 26, 28, 9); c.fillStyle = '#f7e3b8'; c.fill();
    c.restore();
  },
  plant(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-20, 8], [20, 8], [14, 42], [-14, 42]], '#b5533c');
    rr(c, -23, -2, 46, 13, 4); c.fillStyle = '#c96a4a'; c.fill();
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.42;
      ell(c, Math.cos(a) * 24, -8 + Math.sin(a) * 24, 17, 7.5, p.color, a);
    }
    const blooms = p.n ?? 0;
    const at = [[-24, -30], [6, -42], [26, -24], [-4, -20]];
    for (let i = 0; i < Math.min(blooms, at.length); i++) circ(c, at[i][0], at[i][1], 6.5, '#e4577a');
    c.restore();
  },
  table(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, -22, 86, 17, p.color);
    ell(c, 0, -27, 86, 17, 'rgba(255,255,255,0.18)');
    line(c, -58, -12, -66, 42, '#7a4a2b', 9); line(c, 58, -12, 66, 42, '#7a4a2b', 9);
    c.restore();
  },
  fruitBowl(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    const fruit = p.n ?? 5;
    const cols = ['#e0453a', '#f28a3c', '#ffd34d', '#7fb069', '#8a5fb0'];
    const at = [[-26, -8], [-9, -16], [9, -16], [26, -8], [0, -4]];
    for (let i = 0; i < Math.min(fruit, at.length); i++) circ(c, at[i][0], at[i][1], 12, cols[i]);
    c.beginPath(); c.arc(0, -6, 42, 0.12, Math.PI - 0.12); c.closePath();
    c.fillStyle = p.color; c.fill();
    c.restore();
  },
  chair(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s);
    rr(c, -26, -52, 13, 66, 6); c.fillStyle = p.color; c.fill();
    rr(c, -26, -52, 52, 13, 6); c.fillStyle = p.color; c.fill();
    rr(c, -28, 8, 58, 13, 6); c.fillStyle = p.color; c.fill();
    line(c, -18, 21, -18, 52, '#6b4530', 8); line(c, 20, 21, 20, 52, '#6b4530', 8);
    c.restore();
  },
  mug(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -16, -18, 32, 36, 6); c.fillStyle = p.color; c.fill();
    c.beginPath(); c.arc(19, 0, 11, -1.25, 1.25); c.strokeStyle = p.color; c.lineWidth = 6; c.stroke();
    ell(c, 0, -18, 16, 5, '#6b4530');
    c.restore();
  },
  rug(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 0, 104, 21, p.color);
    ell(c, 0, 0, 82, 15, 'rgba(255,255,255,0.28)');
    ell(c, 0, 0, 52, 9, p.color);
    c.restore();
  },
  mouse(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 4, 21, 13, p.color);
    circ(c, 18, -3, 10, p.color);
    circ(c, 13, -13, 7, p.color); circ(c, 13, -13, 3.6, '#f2b8c6');
    circ(c, 21, -5, 2.2, '#20222e'); circ(c, 28, 0, 2.6, '#e4577a');
    c.beginPath(); c.moveTo(-20, 6); c.quadraticCurveTo(-40, 2, -44, -12);
    c.strokeStyle = '#d9a0ae'; c.lineWidth = 4; c.stroke();
    c.restore();
  },
  bread(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -34, -18, 68, 38, 17); c.fillStyle = p.color; c.fill();
    const slices = p.n ?? 0;
    for (let i = 0; i < slices; i++) line(c, -14 + i * 15, -16, -14 + i * 15, 14, 'rgba(150,95,45,0.75)', 4);
    c.restore();
  },
  sailboat(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-42, 22], [42, 22], [28, 42], [-28, 42]], '#8a5a3c');
    line(c, 0, 22, 0, -58, '#6b4530', 5);
    poly(c, [[4, -56], [4, 16], [38, 16]], p.color);
    poly(c, [[-4, -48], [-4, 16], [-30, 16]], 'rgba(255,255,255,0.85)');
    poly(c, [[0, -58], [18, -52], [0, -46]], '#e4572e');
    c.restore();
  },
  lighthouse(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-24, 74], [-16, -52], [16, -52], [24, 74]], '#f7f2e8');
    poly(c, [[-20, 26], [20, 26], [22, 52], [-22, 52]], p.color);
    poly(c, [[-17, -26], [17, -26], [18, -2], [-18, -2]], p.color);
    rr(c, -15, -76, 30, 25, 4); c.fillStyle = '#ffe9a8'; c.fill();
    poly(c, [[-20, -76], [0, -96], [20, -76]], '#3a3a4a');
    rr(c, -7, 38, 14, 36, 6); c.fillStyle = '#3a3a4a'; c.fill();
    c.restore();
  },
  fish(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 0, 26, 13, p.color, -0.35);
    poly(c, [[-22, 6], [-40, -8], [-38, 16]], p.color);
    circ(c, 13, -6, 3, '#20222e');
    c.beginPath(); c.arc(2, 0, 12, -1, 1); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 3.4; c.stroke();
    circ(c, 26, 14, 4, 'rgba(255,255,255,0.8)'); circ(c, 36, 22, 3, 'rgba(255,255,255,0.7)');
    c.restore();
  },
  palm(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(10, 20, 26, -34);
    c.strokeStyle = '#9a6a42'; c.lineWidth = 15; c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.95 + i * 0.24);
      c.beginPath(); c.moveTo(26, -36);
      c.quadraticCurveTo(26 + Math.cos(a) * 52, -36 + Math.sin(a) * 40 - 22, 26 + Math.cos(a) * 84, -36 + Math.sin(a) * 62 + 16);
      c.strokeStyle = p.color; c.lineWidth = 9; c.stroke();
    }
    const nuts = p.n ?? 3;
    for (let i = 0; i < nuts; i++) circ(c, 16 + i * 13, -26 + (i % 2) * 7, 8, '#7a5a34');
    c.restore();
  },
  umbrella(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 6, 66, -4, -16, '#8a5a3c', 7);
    c.beginPath(); c.arc(0, -12, 76, Math.PI, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    for (let i = 0; i < 4; i++) {
      const x = -57 + i * 38;
      poly(c, [[x, -12], [x + 19, -12], [x + 9, -62 + Math.abs(i - 1.5) * 12]], 'rgba(255,255,255,0.8)');
    }
    line(c, 0, -88, 0, -74, '#8a5a3c', 5);
    c.restore();
  },
  surfboard(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 0, 21, 62, p.color, 0.16);
    ell(c, 0, 0, 8, 56, 'rgba(255,255,255,0.75)', 0.16);
    c.restore();
  },
  sandcastle(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-52, 42], [-34, -6], [34, -6], [52, 42]], p.color);
    rr(c, -16, -42, 32, 42, 4); c.fillStyle = p.color; c.fill();
    c.fillStyle = p.color;
    for (let i = 0; i < 3; i++) c.fillRect(-16 + i * 12, -52, 8, 12);
    rr(c, -10, 8, 20, 34, 9); c.fillStyle = '#c9a86a'; c.fill();
    if ((p.n ?? 1) > 0) {
      line(c, 0, -52, 0, -84, '#8a5a3c', 4);
      poly(c, [[0, -84], [30, -76], [0, -67]], '#e4572e');
    }
    c.restore();
  },
  towel(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -62, -15, 124, 32, 7); c.fillStyle = p.color; c.fill();
    for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-46 + i * 28, -15, 12, 32); }
    c.restore();
  },
  cooler(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -34, -18, 68, 48, 7); c.fillStyle = '#f7f2e8'; c.fill();
    if (p.lit) {
      c.save(); c.translate(-34, -18); c.rotate(-0.85);
      rr(c, 0, -13, 68, 15, 6); c.fillStyle = p.color; c.fill(); c.restore();
      circ(c, -8, -22, 9, '#7fd0d8'); circ(c, 12, -24, 8, '#e4577a');
    } else {
      rr(c, -37, -32, 74, 17, 7); c.fillStyle = p.color; c.fill();
    }
    c.restore();
  },
  bucket(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-24, -18], [24, -18], [18, 26], [-18, 26]], p.color);
    ell(c, 0, -18, 24, 7, 'rgba(255,255,255,0.55)');
    c.beginPath(); c.arc(0, -18, 24, Math.PI, 0); c.strokeStyle = '#8a94a6'; c.lineWidth = 4; c.stroke();
    line(c, 14, -16, 34, -44, '#f2b234', 7);
    c.restore();
  },
  beachBall(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    circ(c, 0, 0, 27, '#ffffff');
    c.beginPath(); c.arc(0, 0, 27, -1.5, 0.4); c.lineTo(0, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    c.beginPath(); c.arc(0, 0, 27, 0.9, 2.6); c.lineTo(0, 0); c.closePath(); c.fillStyle = '#ffd34d'; c.fill();
    circ(c, 0, 0, 6, '#ffffff');
    c.restore();
  },
  crab(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 4, 25, 15, p.color);
    circ(c, -32, -12, 12, p.color); circ(c, 32, -12, 12, p.color);
    circ(c, -8, -14, 4.6, '#ffffff'); circ(c, 8, -14, 4.6, '#ffffff');
    circ(c, -8, -14, 2.2, '#20222e'); circ(c, 8, -14, 2.2, '#20222e');
    for (let i = 0; i < 3; i++) {
      line(c, -22, 10 + i * 4, -40, 18 + i * 5, p.color, 5);
      line(c, 22, 10 + i * 4, 40, 18 + i * 5, p.color, 5);
    }
    c.restore();
  },
  starfish(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const r = i % 2 ? 11 : 26;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.closePath(); c.fillStyle = p.color; c.fill();
    circ(c, 0, 0, 3.4, 'rgba(255,255,255,0.8)');
    c.restore();
  },
  shell(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.beginPath(); c.arc(0, 8, 24, Math.PI, 0); c.closePath(); c.fillStyle = p.color; c.fill();
    for (let i = -2; i <= 2; i++) line(c, 0, 8, i * 10, -12 + Math.abs(i) * 3, 'rgba(200,140,110,0.8)', 3.4);
    c.restore();
  },
  drone(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    for (const [dx, dy] of [[-30, -14], [30, -14], [-30, 12], [30, 12]]) {
      ell(c, dx, dy, 17, 4.5, 'rgba(200,210,220,0.75)');
      line(c, 0, 0, dx, dy, p.color, 5);
    }
    rr(c, -19, -11, 38, 22, 9); c.fillStyle = p.color; c.fill();
    circ(c, 0, 2, 6.5, '#141b38');
    if (p.lit) { circ(c, -13, 8, 4, '#ff5c5c'); circ(c, 13, 8, 4, '#3cd6c9'); }
    c.restore();
  },
  billboard(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, -34, 44, -34, 86, '#3c4454', 9); line(c, 34, 44, 34, 86, '#3c4454', 9);
    rr(c, -76, -48, 152, 92, 8); c.fillStyle = '#f7f2e8'; c.fill();
    if ((p.n ?? 0) === 0) {
      circ(c, -38, -8, 24, p.color);
      c.fillStyle = '#3a2c22'; c.font = 'bold 25px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText('SUN', 2, -16); c.fillText('SODA', 2, 14);
    } else {
      circ(c, -38, -8, 24, '#2c3550'); circ(c, -30, -14, 19, '#f7f2e8');
      c.fillStyle = '#3a2c22'; c.font = 'bold 20px Georgia, serif'; c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText('MOON', 0, -16); c.fillText('TEA', 0, 14);
    }
    c.restore();
  },
  neonSign(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -64, -30, 128, 60, 12); c.fillStyle = 'rgba(16,18,34,0.88)'; c.fill();
    c.shadowColor = p.color; c.shadowBlur = 17;
    c.fillStyle = p.color; c.font = 'bold 34px Georgia, serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('CAFÉ', 0, 1);
    c.shadowBlur = 0;
    c.restore();
  },
  awning(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -72, 8, 144, 58, 5); c.fillStyle = 'rgba(255,214,140,0.92)'; c.fill();
    line(c, -24, 8, -24, 66, 'rgba(90,60,40,0.6)', 5); line(c, 24, 8, 24, 66, 'rgba(90,60,40,0.6)', 5);
    for (let i = 0; i < 6; i++) {
      poly(c, [[-78 + i * 26, 12], [-52 + i * 26, 12], [-58 + i * 26, -22], [-72 + i * 26, -22]], i % 2 ? '#f7f2e8' : p.color);
    }
    c.restore();
  },
  windowCat(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -30, -40, 60, 80, 5); c.fillStyle = '#ffd98a'; c.fill();
    ell(c, 0, 22, 17, 20, p.color);
    circ(c, 0, -4, 14, p.color);
    poly(c, [[-13, -12], [-11, -26], [-3, -16]], p.color);
    poly(c, [[3, -16], [11, -26], [13, -12]], p.color);
    circ(c, -5, -5, 2.4, '#ffd34d'); circ(c, 5, -5, 2.4, '#ffd34d');
    line(c, 0, -40, 0, 40, 'rgba(90,60,40,0.7)', 5);
    c.restore();
  },
  trafficLight(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 84, 0, -34, '#3c4454', 8);
    rr(c, -19, -84, 38, 92, 10); c.fillStyle = p.color; c.fill();
    circ(c, 0, -62, 11, p.lit ? '#5a2c2c' : '#ff5c5c');
    circ(c, 0, -36, 11, '#6e5a2c');
    circ(c, 0, -10, 11, p.lit ? '#3cd67a' : '#2c5a3c');
    c.restore();
  },
  car(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -78, -14, 156, 40, 15); c.fillStyle = p.color; c.fill();
    poly(c, [[-46, -14], [-28, -44], [34, -44], [54, -14]], p.color);
    rr(c, -24, -40, 30, 24, 5); c.fillStyle = '#bfe6f2'; c.fill();
    rr(c, 12, -40, 30, 24, 5); c.fillStyle = '#bfe6f2'; c.fill();
    circ(c, -46, 28, 17, '#23232e'); circ(c, 48, 28, 17, '#23232e');
    circ(c, -46, 28, 7.5, '#c8d2da'); circ(c, 48, 28, 7.5, '#c8d2da');
    circ(c, 72, 2, 7, '#ffe9a8');
    c.restore();
  },
  taxi(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -78, -14, 156, 40, 15); c.fillStyle = p.color; c.fill();
    poly(c, [[-46, -14], [-28, -44], [34, -44], [54, -14]], p.color);
    rr(c, -24, -40, 30, 24, 5); c.fillStyle = '#bfe6f2'; c.fill();
    rr(c, 12, -40, 30, 24, 5); c.fillStyle = '#bfe6f2'; c.fill();
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#23232e' : '#f7f2e8'; c.fillRect(-70 + i * 18, 8, 18, 9); }
    rr(c, -18, -62, 40, 17, 4); c.fillStyle = p.lit ? '#ffe9a8' : '#8a94a6'; c.fill();
    c.fillStyle = '#3a2c22'; c.font = 'bold 12px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('TAXI', 2, -53);
    circ(c, -46, 28, 17, '#23232e'); circ(c, 48, 28, 17, '#23232e');
    circ(c, -46, 28, 7.5, '#c8d2da'); circ(c, 48, 28, 7.5, '#c8d2da');
    c.restore();
  },
  bicycle(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s);
    for (const dx of [-34, 34]) {
      c.beginPath(); c.arc(dx, 22, 21, 0, Math.PI * 2);
      c.strokeStyle = '#23232e'; c.lineWidth = 5; c.stroke();
    }
    line(c, -34, 22, -6, -14, p.color, 6); line(c, -6, -14, 30, -12, p.color, 6);
    line(c, 30, -12, 34, 22, p.color, 6); line(c, -6, -14, 4, 22, p.color, 6);
    line(c, 4, 22, 34, 22, p.color, 5);
    line(c, -14, -20, 2, -20, '#3a2c22', 7);
    line(c, 30, -12, 38, -26, '#3a2c22', 5);
    c.restore();
  },
  mailbox(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 44, 0, 6, '#5b4a3a', 9);
    rr(c, -30, -34, 60, 42, 19); c.fillStyle = p.color; c.fill();
    circ(c, 24, -13, 13, 'rgba(255,255,255,0.25)');
    if ((p.n ?? 0) > 0) { line(c, 30, -24, 30, -52, '#c94f4f', 6); rr(c, 30, -58, 20, 13, 3); c.fillStyle = '#c94f4f'; c.fill(); }
    c.restore();
  },
  hydrant(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -15, -26, 30, 48, 10); c.fillStyle = p.color; c.fill();
    circ(c, 0, -30, 13, p.color);
    circ(c, -19, -6, 9, p.color); circ(c, 19, -6, 9, p.color);
    circ(c, 0, -42, 6, '#c8d2da');
    rr(c, -20, 20, 40, 9, 4); c.fillStyle = 'rgba(0,0,0,0.25)'; c.fill();
    c.restore();
  },
  dog(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 0, 30, 16, p.color);
    circ(c, 28, -14, 14, p.color);
    ell(c, 20, -24, 7, 13, 'rgba(90,60,40,0.8)', 0.4);
    ell(c, 40, -8, 11, 7, p.color);
    circ(c, 31, -17, 2.6, '#20222e'); circ(c, 49, -9, 3.4, '#20222e');
    line(c, -28, -6, -44, -22, p.color, 8);
    for (const dx of [-18, 16]) line(c, dx, 12, dx, 30, p.color, 8);
    c.beginPath(); c.arc(22, -6, 12, 0.4, 2.2); c.strokeStyle = '#c94f4f'; c.lineWidth = 6; c.stroke();
    c.restore();
  },
  owl(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, -46, 34, 46, 28, '#6b4530', 9);
    ell(c, 0, 0, 24, 32, p.color);
    poly(c, [[-20, -24], [-14, -42], [-4, -28]], p.color);
    poly(c, [[4, -28], [14, -42], [20, -24]], p.color);
    ell(c, 0, 12, 15, 19, '#e8d5b5');
    if ((p.n ?? 1) > 0) {
      circ(c, -10, -14, 8.5, '#ffffff'); circ(c, 10, -14, 8.5, '#ffffff');
      circ(c, -10, -14, 4, '#20222e'); circ(c, 10, -14, 4, '#20222e');
    } else {
      line(c, -16, -14, -4, -14, '#3a2c22', 3.4); line(c, 4, -14, 16, -14, '#3a2c22', 3.4);
    }
    poly(c, [[-5, -4], [5, -4], [0, 4]], '#f2b234');
    c.restore();
  },
  deer(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 0, 40, 24, p.color);
    line(c, 32, -14, 46, -44, p.color, 15);
    ell(c, 54, -50, 17, 11, p.color, 0.35);
    circ(c, 60, -54, 3, '#20222e'); circ(c, 69, -44, 4, '#3a2c22');
    for (const sgn of [-1, 1]) {
      c.beginPath(); c.moveTo(44, -60);
      c.quadraticCurveTo(38 + sgn * 8, -86, 30 + sgn * 18, -92);
      c.strokeStyle = '#8a6a4a'; c.lineWidth = 5; c.stroke();
    }
    for (const dx of [-28, -16, 22, 34]) line(c, dx, 18, dx, 56, p.color, 8);
    circ(c, -16, -8, 4.5, 'rgba(255,255,255,0.75)'); circ(c, 4, 2, 4, 'rgba(255,255,255,0.75)');
    c.restore();
  },
  canoe(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    c.beginPath(); c.moveTo(-72, -8); c.quadraticCurveTo(0, 34, 72, -8);
    c.quadraticCurveTo(0, 6, -72, -8); c.closePath();
    c.fillStyle = p.color; c.fill();
    line(c, -30, -2, 30, -2, '#8a5a3c', 7);
    line(c, 18, -6, 44, -40, '#9a6a42', 6);
    ell(c, 48, -46, 9, 15, '#c98a4a', 0.6);
    c.restore();
  },
  signpost(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s);
    line(c, 0, 58, 0, -52, p.color, 10);
    poly(c, [[-6, -52], [52, -52], [66, -40], [52, -28], [-6, -28]], '#c98a4a');
    poly(c, [[6, -18], [-44, -18], [-56, -7], [-44, 4], [6, 4]], '#a8743f');
    c.restore();
  },
  tent(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[-86, 52], [0, -58], [86, 52]], p.color);
    poly(c, [[0, -58], [86, 52], [30, 52]], 'rgba(0,0,0,0.16)');
    poly(c, [[-30, 52], [0, -22], [30, 52]], '#3a2c3a');
    poly(c, [[0, -22], [30, 52], [8, 52]], '#57455a');
    line(c, -86, 52, -104, 66, 'rgba(240,230,210,0.8)', 3);
    line(c, 86, 52, 104, 66, 'rgba(240,230,210,0.8)', 3);
    c.restore();
  },
  campfire(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    const glow = c.createRadialGradient(0, -8, 4, 0, -8, 86);
    glow.addColorStop(0, 'rgba(255,170,80,0.5)'); glow.addColorStop(1, 'rgba(255,170,80,0)');
    circ(c, 0, -8, 86, glow);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI;
      circ(c, Math.cos(a) * 44, 26 - Math.sin(a) * 7, 9, '#8a8f9a');
    }
    line(c, -34, 24, 30, 6, '#7a4a2b', 12); line(c, 34, 24, -28, 4, '#8a5a34', 12);
    poly(c, [[-24, 12], [0, -58], [24, 12]], p.color);
    poly(c, [[-13, 12], [2, -34], [15, 12]], '#ffd34d');
    poly(c, [[-6, 12], [2, -16], [9, 12]], '#fff3c4');
    c.restore();
  },
  lantern(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    if (p.lit) { const g = c.createRadialGradient(0, 0, 4, 0, 0, 66); g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); circ(c, 0, 0, 66, g); }
    c.beginPath(); c.arc(0, -30, 15, Math.PI, 0); c.strokeStyle = '#3a3a4a'; c.lineWidth = 5; c.stroke();
    rr(c, -19, -30, 38, 58, 9); c.fillStyle = '#3a3a4a'; c.fill();
    rr(c, -13, -22, 26, 42, 7); c.fillStyle = p.lit ? '#ffe9a8' : '#9fb4c0'; c.fill();
    if (p.lit) ell(c, 0, 2, 7, 13, '#ffb84d');
    c.restore();
  },
  backpack(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -27, -36, 54, 72, 17); c.fillStyle = p.color; c.fill();
    rr(c, -18, 2, 36, 28, 9); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fill();
    rr(c, -27, -36, 54, 17, 8); c.fillStyle = 'rgba(0,0,0,0.2)'; c.fill();
    ell(c, 0, -40, 14, 8, '#e8dcc4');
    c.restore();
  },
  guitar(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(p.flip ? 0.55 : -0.55); c.scale(p.s, p.s);
    circ(c, 0, 22, 27, p.color); circ(c, 0, -4, 21, p.color);
    circ(c, 0, 4, 10, '#3a2c22');
    rr(c, -6, -66, 12, 46, 4); c.fillStyle = '#8a5a34'; c.fill();
    rr(c, -9, -82, 18, 19, 5); c.fillStyle = '#6b4530'; c.fill();
    c.restore();
  },
  fox(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 2, 34, 18, p.color);
    circ(c, 32, -14, 15, p.color);
    poly(c, [[20, -24], [22, -42], [32, -28]], p.color);
    poly(c, [[34, -28], [42, -42], [45, -24]], p.color);
    poly(c, [[40, -18], [58, -8], [40, -2]], '#f7ecd4');
    circ(c, 36, -16, 2.8, '#20222e'); circ(c, 56, -9, 3.4, '#20222e');
    c.beginPath(); c.moveTo(-30, -2); c.quadraticCurveTo(-58, -16, -62, 8);
    c.quadraticCurveTo(-46, 20, -28, 12); c.closePath(); c.fillStyle = p.color; c.fill();
    if ((p.n ?? 1) > 0) circ(c, -56, 2, 10, '#f7ecd4');
    for (const dx of [-20, 20]) line(c, dx, 16, dx, 34, '#3a2c22', 8);
    c.restore();
  },
  telescope(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 0, -24, 52, '#3a3a4a', 7); line(c, 0, 0, 24, 52, '#3a3a4a', 7); line(c, 0, 0, 0, 52, '#3a3a4a', 6);
    c.save(); c.rotate(p.angle ?? 0.25);
    rr(c, -46, -11, 92, 22, 10); c.fillStyle = p.color; c.fill();
    rr(c, 34, -13, 15, 26, 5); c.fillStyle = '#c9a86a'; c.fill();
    rr(c, -56, -7, 13, 14, 4); c.fillStyle = '#23232e'; c.fill();
    c.restore();
    c.restore();
  },
  candle(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    if (p.lit) { const g = c.createRadialGradient(0, -34, 3, 0, -34, 54); g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)'); circ(c, 0, -34, 54, g); }
    rr(c, -13, -18, 26, 56, 6); c.fillStyle = p.color; c.fill();
    ell(c, -6, -8, 5, 12, 'rgba(220,200,170,0.9)');
    if (p.lit) { ell(c, 0, -32, 7, 14, '#ffb84d'); ell(c, 0, -28, 3.6, 8, '#fff3c4'); }
    else ell(c, 3, -30, 4, 10, 'rgba(200,200,210,0.55)');
    ell(c, 0, 42, 24, 7, '#c9a86a');
    c.restore();
  },
  globe(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    line(c, 0, 34, 0, 54, '#8a5a34', 9);
    ell(c, 0, 58, 30, 8, '#8a5a34');
    circ(c, 0, -6, 42, p.color);
    ell(c, -16, -20, 17, 12, '#7fb069', -0.5);
    ell(c, 15, 4, 15, 18, '#7fb069', 0.4);
    ell(c, -8, 22, 12, 8, '#a8c686', 0.3);
    c.beginPath(); c.arc(0, -6, 47, -0.5, 2.4); c.strokeStyle = '#c9a86a'; c.lineWidth = 5; c.stroke();
    c.restore();
  },
  ladder(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s * (p.flip ? -1 : 1), p.s); c.rotate(0.1);
    line(c, -17, -96, -17, 96, p.color, 9); line(c, 17, -96, 17, 96, p.color, 9);
    for (let i = 0; i < 7; i++) line(c, -17, -76 + i * 27, 17, -76 + i * 27, '#b98a5a', 7);
    c.restore();
  },
  armchair(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -46, -58, 92, 84, 22); c.fillStyle = p.color; c.fill();
    rr(c, -34, -44, 68, 56, 16); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fill();
    rr(c, -58, -16, 28, 58, 13); c.fillStyle = p.color; c.fill();
    rr(c, 30, -16, 28, 58, 13); c.fillStyle = p.color; c.fill();
    rr(c, -40, 14, 80, 30, 13); c.fillStyle = 'rgba(0,0,0,0.18)'; c.fill();
    line(c, -40, 44, -40, 60, '#5b3a2c', 9); line(c, 40, 44, 40, 60, '#5b3a2c', 9);
    c.restore();
  },
  teapot(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    ell(c, 0, 4, 30, 24, p.color);
    poly(c, [[-26, -2], [-48, -18], [-42, -26], [-20, -14]], p.color);
    c.beginPath(); c.arc(30, 0, 15, -1.2, 1.2); c.strokeStyle = p.color; c.lineWidth = 7; c.stroke();
    ell(c, 0, -19, 15, 7, p.color);
    circ(c, 0, -27, 6, '#3a2c22');
    ell(c, -8, -42, 6, 10, 'rgba(255,255,255,0.55)');
    c.restore();
  },
  openBook(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    poly(c, [[0, -14], [-44, -22], [-44, 18], [0, 26]], p.color);
    poly(c, [[0, -14], [44, -22], [44, 18], [0, 26]], '#efe2c8');
    line(c, 0, -14, 0, 26, 'rgba(140,110,80,0.7)', 3);
    if ((p.n ?? 0) === 0) {
      for (let i = 0; i < 3; i++) {
        line(c, -36, -10 + i * 11, -9, -5 + i * 11, 'rgba(90,70,55,0.65)', 3);
        line(c, 9, -5 + i * 11, 36, -10 + i * 11, 'rgba(90,70,55,0.65)', 3);
      }
    } else {
      circ(c, -21, -2, 11, '#ffd34d');
      poly(c, [[8, 12], [22, -12], [37, 12]], '#7fb069');
    }
    c.restore();
  },
  bookStack(c, p) {
    c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
    rr(c, -36, 12, 72, 19, 4); c.fillStyle = '#2e6e6e'; c.fill();
    rr(c, -31, -7, 64, 19, 4); c.fillStyle = '#c9a86a'; c.fill();
    rr(c, -27, -27, 58, 20, 4); c.fillStyle = p.color; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.85)'; c.fillRect(18, -27, 9, 20);
    c.restore();
  },
  key(c, p) {
    c.save(); c.translate(p.x, p.y); c.rotate(0.5); c.scale(p.s, p.s);
    c.beginPath(); c.arc(-16, 0, 15, 0, Math.PI * 2);
    c.strokeStyle = p.color; c.lineWidth = 8; c.stroke();
    line(c, -2, 0, 42, 0, p.color, 8);
    line(c, 30, 0, 30, 15, p.color, 8);
    line(c, 42, 0, 42, 19, p.color, 8);
    c.restore();
  },
};

const GROUNDED = new Set(['tree', 'pine', 'bench', 'bush', 'cat', 'dog', 'fox', 'deer',
  'tent', 'campfire', 'armchair', 'fridge', 'stove', 'table', 'chair', 'car', 'taxi',
  'bicycle', 'mailbox', 'hydrant', 'globe', 'plant', 'backpack', 'cooler', 'bucket',
  'sandcastle', 'crab', 'lamp', 'trafficLight', 'lighthouse', 'palm', 'umbrella']);

// Draw one panel: backdrop, then elements in listed order. `active` holds the
// element objects dealt as differences; only the right panel wears their alts.
export function paintScene(c, scene, active, side) {
  BACKDROPS[scene.id](c);
  for (const e of scene.elements) {
    const isDiff = active.has(e);
    if (e.alt && e.alt.onlyRight && !(side === 'right' && isDiff)) continue;
    if (side === 'right' && isDiff && e.alt.gone) continue;
    const p = { ...e };
    if (e.alt && e.alt.lit === false) p.lit = true;
    if (side === 'right' && isDiff) Object.assign(p, e.alt);
    if (GROUNDED.has(e.kind)) ell(c, e.x, e.y + 46 * e.s, 42 * e.s, 9 * e.s, 'rgba(30,30,50,0.16)');
    PAINTERS[e.kind](c, p);
  }
  c.strokeStyle = INK; c.lineWidth = 2;
  c.strokeRect(1, 1, PANEL_W - 2, PANEL_H - 2);
}
