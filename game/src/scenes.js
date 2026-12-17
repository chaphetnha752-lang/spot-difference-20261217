// Lantern Alley — the three scenes. Each scene is a pure function of
// (ctx, t, alt): the left panel draws with alt empty, the right panel with
// every difference id in alt, so the two pictures differ in exactly the
// listed spots and nowhere else. Animation uses the same t on both sides.

import {
  PW, PH, rr, circle, ellipse, poly, line, vgrad, glow, rng, stars,
  lantern, shade, roof, window_, awning, glyph, pottedPlant, person,
  boat, produce, bird, treeCanopy, motes, vignette,
} from './art.js';

/* ------------------------------------------------------------------ */
/* Scene 1 — Lantern Alley at dusk                                     */
/* ------------------------------------------------------------------ */

function lanternString(c, t, x0, y0, x1, y1, sag, n, seed, skipIndex = -1) {
  const colors = ['#e2483d', '#f2a541', '#e86a92', '#3fa7a0', '#f6d365', '#d64570'];
  const shapes = ['round', 'oval', 'diamond', 'round', 'oval'];
  c.strokeStyle = 'rgba(24,16,32,0.75)';
  c.lineWidth = 1.6;
  c.beginPath();
  c.moveTo(x0, y0);
  c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + sag * 2, x1, y1);
  c.stroke();
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * (x0 + x1) / 2 + u * u * x1;
    const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * (Math.max(y0, y1) + sag * 2) + u * u * y1;
    const sway = Math.sin(t * 1.3 + i * 1.7 + seed) * 2.2;
    const w = 21 + r() * 9, h = w * (0.82 + r() * 0.3);
    c.strokeStyle = 'rgba(24,16,32,0.8)';
    c.lineWidth = 1.3;
    line(c, x, y, x + sway, y + 9);
    if (i === skipIndex) continue;
    lantern(c, x + sway, y + 9 + h / 2, w, h, colors[(i + seed) % colors.length], shapes[i % shapes.length]);
  }
}

function shopHouse(c, x, w, top, wall, trim) {
  // wall with subtle plaster bands
  c.fillStyle = vgrad(c, top, 392, [[0, shade(wall, 20)], [1, shade(wall, -30)]]);
  c.fillRect(x, top, w, 392 - top);
  c.fillStyle = 'rgba(255,255,255,0.07)';
  for (let y = top + 34; y < 392; y += 42) c.fillRect(x, y, w, 3);
  c.fillStyle = trim;
  c.fillRect(x, 384, w, 8);
  // corner pilasters
  c.fillStyle = 'rgba(0,0,0,0.14)';
  c.fillRect(x, top, 7, 392 - top);
  c.fillRect(x + w - 7, top, 7, 392 - top);
}

function bicycle(c, x, y, flowerColor) {
  c.save();
  c.translate(x, y);
  c.strokeStyle = '#26303e';
  c.lineWidth = 3;
  c.lineCap = 'round';
  for (const wx of [-34, 34]) {
    circle(c, wx, 0, 21); c.stroke();
    c.lineWidth = 1.1;
    c.strokeStyle = 'rgba(38,48,62,0.55)';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      line(c, wx, 0, wx + Math.cos(a) * 20, Math.sin(a) * 20);
    }
    c.strokeStyle = '#26303e';
    c.lineWidth = 3;
  }
  // frame
  c.strokeStyle = '#b23a48';
  c.lineWidth = 4;
  line(c, -34, 0, -6, -30);
  line(c, -6, -30, 26, -34);
  line(c, 26, -34, 34, 0);
  line(c, -6, -30, 2, -2);
  line(c, 2, -2, -34, 0);
  line(c, 2, -2, 26, -34);
  // seat + handlebar
  c.strokeStyle = '#26303e';
  c.lineWidth = 3.4;
  line(c, -12, -38, 2, -38);
  line(c, 26, -34, 30, -46);
  c.beginPath(); c.arc(33, -47, 7, Math.PI * 0.9, Math.PI * 2.1); c.stroke();
  // basket of flowers on the front
  poly(c, [[36, -40], [62, -40], [57, -18], [41, -18]]);
  c.fillStyle = '#a5713d'; c.fill();
  c.strokeStyle = 'rgba(80,50,18,0.6)';
  c.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) line(c, 39 + i * 6.5, -39, 42 + i * 5, -19);
  const r = rng(9);
  for (let i = 0; i < 9; i++) {
    const fx = 40 + r() * 20, fy = -44 - r() * 9;
    c.fillStyle = '#3e7d4e';
    ellipse(c, fx, fy + 3, 5, 2.6, r()); c.fill();
    c.fillStyle = flowerColor;
    for (let p = 0; p < 5; p++) {
      const a = p / 5 * Math.PI * 2;
      circle(c, fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 3); c.fill();
    }
    c.fillStyle = '#ffe08a';
    circle(c, fx, fy, 2.2); c.fill();
  }
  c.restore();
}

function cat(c, x, y) {
  c.save();
  c.translate(x, y);
  c.scale(1.22, 1.22);
  c.fillStyle = '#33303e';
  ellipse(c, 0, -9, 15, 10); c.fill();              // body
  circle(c, 13, -19, 8.5); c.fill();                // head
  poly(c, [[7, -25], [10, -34], [14, -26]]); c.fill();  // ears
  poly(c, [[15, -26], [20, -34], [21, -24]]); c.fill();
  c.strokeStyle = '#33303e';
  c.lineWidth = 4.6;
  c.lineCap = 'round';
  c.beginPath();                                     // tail curl
  c.moveTo(-13, -8);
  c.quadraticCurveTo(-26, -16, -20, -30);
  c.stroke();
  c.fillStyle = '#ffd76a';                           // eyes
  circle(c, 10.5, -20, 1.7); c.fill();
  circle(c, 16.5, -20, 1.7); c.fill();
  c.fillStyle = '#e86a92';
  circle(c, 13.5, -16.5, 1.4); c.fill();             // nose
  c.strokeStyle = 'rgba(255,255,255,0.65)';
  c.lineWidth = 1;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++)
    line(c, 13.5 + s * 3, -16 + i * 1.6, 13.5 + s * 13, -18 + i * 3);
  c.restore();
}

function drawAlley(c, t, alt) {
  // dusk sky
  c.fillStyle = vgrad(c, 0, 330, [[0, '#23264f'], [0.45, '#5b3a6e'], [0.78, '#c65d4e'], [1, '#f2a65a']]);
  c.fillRect(0, 0, PW, PH);
  stars(c, 41, 70, 150, 0.85);
  // moon (difference: full vs crescent)
  glow(c, 482, 58, 62, '#ffe9b0', 0.5);
  c.fillStyle = '#ffedb8';
  circle(c, 482, 58, 24); c.fill();
  c.fillStyle = 'rgba(214,178,110,0.55)';
  circle(c, 474, 50, 4.5); c.fill();
  circle(c, 490, 66, 3.4); c.fill();
  circle(c, 486, 47, 2.6); c.fill();
  if (alt.has('moon')) {
    c.fillStyle = '#3a3260';
    circle(c, 496, 50, 21); c.fill();
  }
  // distant rooftops + pagoda silhouette
  c.fillStyle = 'rgba(38,30,64,0.85)';
  poly(c, [[0, 196], [60, 158], [130, 196], [205, 150], [285, 196], [360, 156], [440, 196], [505, 164], [560, 196], [560, 240], [0, 240]]);
  c.fill();
  c.fillRect(268, 104, 10, 60);
  for (let i = 0; i < 3; i++) {
    const w = 54 - i * 13, y = 150 - i * 24;
    poly(c, [[273 - w / 2, y], [273 + w / 2, y], [273, y - 17]]);
    c.fill();
  }
  line(c, 273, 84, 273, 68);

  // shop houses
  shopHouse(c, 6, 152, 196, '#d9a441', '#8a5a24');
  shopHouse(c, 166, 196, 178, '#7fb5a8', '#3c6b60');
  shopHouse(c, 370, 184, 190, '#c96f4a', '#7e3f28');
  roof(c, 0, 168, 164, 34, '#5a3d4d');
  roof(c, 158, 148, 212, 38, '#4a3a52');
  roof(c, 362, 162, 200, 34, '#5a3d4d');

  // windows
  window_(c, 34, 222, 40, 52, true);
  window_(c, 96, 222, 40, 52, false);
  window_(c, 192, 206, 42, 54, true);
  window_(c, 288, 206, 42, 54, true);
  window_(c, 396, 216, 40, 52, false);
  window_(c, 476, 216, 40, 52, !alt.has('window')); // difference: lit vs dark

  // doors
  for (const [x, col] of [[52, '#6e3b2a'], [398, '#4e4a6e']]) {
    c.fillStyle = shade(col, -18);
    rr(c, x, 306, 52, 86, 5); c.fill();
    c.fillStyle = vgrad(c, 306, 392, [[0, shade(col, 24)], [1, col]]);
    rr(c, x + 4, 310, 44, 82, 4); c.fill();
    c.strokeStyle = 'rgba(0,0,0,0.3)';
    c.lineWidth = 2;
    rr(c, x + 11, 318, 30, 30, 3); c.stroke();
    rr(c, x + 11, 356, 30, 28, 3); c.stroke();
    c.fillStyle = '#f2c14e';
    circle(c, x + 42, 352, 3.6); c.fill();
  }
  // middle shopfront: open stall with shelves of jars under the awning
  c.fillStyle = '#3d2c33';
  c.fillRect(186, 312, 156, 80);
  glow(c, 264, 348, 110, '#ffb84d', 0.4);
  const jarCols = ['#e2483d', '#f2a541', '#3fa7a0', '#e86a92', '#7fb069', '#f6d365'];
  const jr = rng(31);
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = 338 + shelf * 30;
    c.fillStyle = '#6e4a2f';
    c.fillRect(192, sy + 12, 144, 5);
    for (let i = 0; i < 7; i++) {
      const jx = 200 + i * 20 + jr() * 3;
      c.fillStyle = jarCols[(i + shelf * 3) % jarCols.length];
      rr(c, jx, sy - 8, 13, 20, 4); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.5)';
      c.fillRect(jx + 2.5, sy - 5, 3, 13);
      c.fillStyle = '#4a3226';
      c.fillRect(jx + 2, sy - 12, 9, 5);
    }
  }
  awning(c, 180, 288, 168, 26, alt.has('awning') ? '#e86a92' : '#2e8b84', '#f7ead2'); // difference
  // side awnings
  awning(c, 18, 292, 118, 20, '#c93b2e', '#f7ead2');
  awning(c, 392, 292, 140, 20, '#e8a13a', '#7a3b4f');

  // vertical shop sign (difference: glyph)
  c.fillStyle = '#43304e';
  rr(c, 342, 196, 34, 104, 6); c.fill();
  c.strokeStyle = '#f2c14e';
  c.lineWidth = 2;
  rr(c, 346, 200, 26, 96, 4); c.stroke();
  glyph(c, 359, 224, 26, alt.has('sign') ? 3 : 0);
  glyph(c, 359, 258, 26, 1);
  glyph(c, 359, 290, 22, 2, '#f2a541');

  // lantern strings (difference: one lantern missing on the lower string)
  lanternString(c, t, -6, 84, 566, 66, 26, 9, 3);
  lanternString(c, t, -6, 140, 566, 124, 22, 8, 11, alt.has('string') ? 4 : -1);

  // big foreground lantern (difference: colour)
  c.strokeStyle = 'rgba(24,16,32,0.85)';
  c.lineWidth = 2;
  line(c, 104, 150, 104, 186);
  lantern(c, 104, 222, 56, 66, alt.has('big') ? '#2ea8a0' : '#e2483d', 'oval');
  glyph(c, 104, 222, 30, 2, 'rgba(255,240,200,0.92)');

  // street
  c.fillStyle = vgrad(c, 392, PH, [[0, '#6b4a5e'], [1, '#3c2c44']]);
  c.fillRect(0, 392, PW, PH - 392);
  const cr = rng(97);
  c.strokeStyle = 'rgba(255,210,160,0.20)';
  c.lineWidth = 1.6;
  for (let row = 0; row < 4; row++) {
    const y = 402 + row * 18, h = 13 + row * 2.4;
    for (let x = -10 + (row % 2) * 22; x < PW; x += 46) {
      ellipse(c, x + 22 + cr() * 6, y + h / 2, 21, h / 2);
      c.stroke();
    }
  }
  // warm light pools + a puddle reflecting the lanterns
  glow(c, 264, 428, 150, '#ff9d5c', 0.30);
  glow(c, 104, 420, 90, '#ff7a5c', 0.26);
  c.fillStyle = 'rgba(70,90,160,0.5)';
  ellipse(c, 196, 448, 66, 11); c.fill();
  for (let i = 0; i < 7; i++) {
    c.fillStyle = ['#e2483d', '#f2a541', '#e86a92', '#3fa7a0'][i % 4];
    c.globalAlpha = 0.55;
    ellipse(c, 152 + i * 15, 446 + (i % 3) * 3, 5.5, 2);
    c.fill();
  }
  c.globalAlpha = 1;

  // props: crates, plants, cat, bicycle
  c.fillStyle = '#8a5f36';
  rr(c, 126, 362, 40, 30, 3); c.fill();
  rr(c, 132, 336, 32, 28, 3); c.fill();
  c.strokeStyle = 'rgba(60,38,16,0.6)';
  c.lineWidth = 2;
  line(c, 126, 377, 166, 377); line(c, 132, 350, 164, 350);
  produce(c, 148, 336, 8, ['#f28c28', '#f6d365', '#e86a4a'], 2);
  pottedPlant(c, 24, 392, 0.92);
  pottedPlant(c, 352, 394, 0.8, '#4a8a5a', '#7a4a8a');
  // flower pot by the left door (difference: flower colour)
  pottedPlant(c, 122, 396, 0.66, '#3e7d4e', '#b45a38');
  const fr = rng(5);
  for (let i = 0; i < 6; i++) {
    c.fillStyle = alt.has('pot') ? '#f6d365' : '#e86a92';
    circle(c, 108 + fr() * 28, 356 + fr() * 16, 4.2);
    c.fill();
  }
  if (!alt.has('cat')) cat(c, 88, 404); // difference: cat present vs gone
  bicycle(c, 472, 424, alt.has('bike') ? '#f2a541' : '#e86a92'); // difference: basket flowers

  motes(c, t, 123, 16, '#ffd76a', 2.0, 6);
  vignette(c, 0.22);
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Floating market at dawn                                   */
/* ------------------------------------------------------------------ */

function drawMarket(c, t, alt) {
  c.fillStyle = vgrad(c, 0, 270, [[0, '#8ec9d8'], [0.5, '#f7d9a8'], [0.85, '#f9b57e'], [1, '#f79d6b']]);
  c.fillRect(0, 0, PW, PH);
  // sun (difference: big low sun vs small high one)
  const sunR = alt.has('sun') ? 21 : 34, sunY = alt.has('sun') ? 92 : 128;
  glow(c, 108, sunY, sunR * 3.4, '#ffb84d', 0.65);
  c.fillStyle = '#fff0bc';
  circle(c, 108, sunY, sunR); c.fill();
  c.fillStyle = '#ffd76a';
  circle(c, 108, sunY, sunR * 0.78); c.fill();
  // dawn clouds
  const cloud = (x, y, s, col) => {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[0, 0, 26], [26, 4, 20], [-27, 5, 19], [8, -9, 18]])
      { ellipse(c, x + dx * s, y + dy * s, r * s, r * 0.52 * s); c.fill(); }
  };
  cloud(300, 66, 1.15, 'rgba(255,226,196,0.9)');
  cloud(468, 112, 0.9, 'rgba(255,214,188,0.85)');
  cloud(168, 44, 0.75, 'rgba(255,238,214,0.8)');
  // birds (difference: one bird missing from the flock)
  const flock = [[392, 74], [424, 60], [456, 78], [486, 58], [516, 76]];
  flock.forEach(([x, y], i) => {
    if (alt.has('bird') && i === 2) return;
    bird(c, x, y + Math.sin(t * 2 + i) * 2, 0.95, '#3d3a52', t * 6 + i * 1.4);
  });
  // distant shore: palms and rooftops in mist
  c.fillStyle = 'rgba(94,128,110,0.75)';
  c.beginPath();
  c.moveTo(0, 246);
  for (let x = 0; x <= PW; x += 40) c.quadraticCurveTo(x + 20, 218 + ((x * 37) % 17), x + 40, 242);
  c.lineTo(PW, 262); c.lineTo(0, 262);
  c.closePath(); c.fill();
  const palm = (x, y, s) => {
    c.strokeStyle = 'rgba(62,96,74,0.9)';
    c.lineWidth = 4.4 * s;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + 8 * s, y - 34 * s, x + 20 * s, y - 56 * s);
    c.stroke();
    c.lineWidth = 3 * s;
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      c.beginPath();
      c.moveTo(x + 20 * s, y - 56 * s);
      c.quadraticCurveTo(x + 20 * s + Math.cos(a) * 30 * s, y - 56 * s - Math.sin(a) * 20 * s,
                         x + 20 * s + Math.cos(a) * 44 * s, y - 56 * s - Math.sin(a) * 6 * s + 12 * s);
      c.stroke();
    }
  };
  palm(36, 252, 1.0); palm(512, 250, 1.12); palm(452, 256, 0.8);
  c.fillStyle = 'rgba(255,240,220,0.35)';
  c.fillRect(0, 228, PW, 26); // mist band

  // river
  c.fillStyle = vgrad(c, 256, PH, [[0, '#e8a56e'], [0.25, '#7fb0a8'], [1, '#2e6b74']]);
  c.fillRect(0, 256, PW, PH - 256);
  // sun glitter path
  const gr = rng(53);
  for (let i = 0; i < 46; i++) {
    const y = 262 + gr() * 200;
    const spread = 14 + (y - 256) * 0.34;
    const x = 108 + (gr() - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 3;
    c.globalAlpha = 0.25 + gr() * 0.5;
    c.fillStyle = '#ffe2a0';
    ellipse(c, x, y, 7 + gr() * 13, 1.7);
    c.fill();
  }
  c.globalAlpha = 1;
  // ripples
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = 1.6;
  const rp = rng(71);
  for (let i = 0; i < 30; i++) {
    const x = rp() * PW, y = 268 + rp() * 192, w = 12 + rp() * 30;
    c.globalAlpha = 0.14 + rp() * 0.3;
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.quadraticCurveTo(x, y - 3, x + w / 2, y);
    c.stroke();
  }
  c.globalAlpha = 1;

  // distant boats in the mist
  for (const [bx, by, bs] of [[330, 272, 0.5], [64, 266, 0.42], [520, 278, 0.46]]) {
    c.save();
    c.globalAlpha = 0.55;
    boat(c, bx, by, 92 * bs * 2, '#5e7a72', '#c9a86a');
    poly(c, [[bx - 34 * bs, by - 18 * bs], [bx + 34 * bs, by - 18 * bs], [bx + 22 * bs, by - 40 * bs], [bx - 22 * bs, by - 40 * bs]]);
    c.fillStyle = '#8aa894';
    c.fill();
    c.restore();
  }
  const reflection = (x, y, w, col) => {
    c.save();
    c.globalAlpha = 0.30;
    c.fillStyle = col;
    for (let i = 0; i < 5; i++)
      { ellipse(c, x + Math.sin(t * 2.4 + i * 1.8) * 4, y + i * 7, w * (0.5 - i * 0.07), 2.6); c.fill(); }
    c.restore();
  };

  /* left boat — melons, hanging pineapples, vendor */
  reflection(148, 388, 150, '#7a4a2e');
  boat(c, 148, 362, 216, '#8a5a34', '#c93b2e');
  // canopy
  c.strokeStyle = '#6e4a2f';
  c.lineWidth = 4;
  line(c, 84, 350, 84, 292); line(c, 212, 350, 212, 292);
  poly(c, [[70, 296], [226, 296], [212, 274], [84, 274]]);
  c.fillStyle = vgrad(c, 272, 298, [[0, '#e8c078'], [1, '#c99a4e']]);
  c.fill();
  c.strokeStyle = 'rgba(130,92,36,0.55)';
  c.lineWidth = 1.4;
  for (let x = 84; x < 218; x += 13) line(c, x, 278, x - 4, 295);
  // melons (difference: green vs golden)
  produce(c, 118, 348, 11, alt.has('melons') ? ['#f2c14e', '#e8a13a', '#f6d365'] : ['#3e7d4e', '#57a05e', '#2f6b46'], 3);
  produce(c, 188, 350, 9, ['#e2483d', '#f28c28', '#e86a4a'], 2);
  // bamboo pole with hanging pineapples (difference: present vs gone)
  c.strokeStyle = '#7a9a4e';
  c.lineWidth = 4;
  line(c, 238, 356, 238, 252);
  if (!alt.has('pine')) {
    for (let i = 0; i < 3; i++) {
      const py = 268 + i * 30;
      c.strokeStyle = 'rgba(60,50,30,0.7)';
      c.lineWidth = 1.4;
      line(c, 238, py - 14, 238, py - 6);
      c.fillStyle = '#e8a13a';
      ellipse(c, 238, py + 6, 11, 15); c.fill();
      c.strokeStyle = 'rgba(150,90,20,0.65)';
      c.lineWidth = 1.2;
      for (let k = -2; k <= 2; k++) {
        line(c, 238 + k * 4 - 6, py - 2, 238 + k * 4 + 6, py + 14);
        line(c, 238 + k * 4 + 6, py - 2, 238 + k * 4 - 6, py + 14);
      }
      c.fillStyle = '#3e7d4e';
      for (let k = -2; k <= 2; k++) { poly(c, [[238 + k * 3, py - 5], [238 + k * 5, py - 17], [238 + k * 3 + 3, py - 5]]); c.fill(); }
    }
  }
  // vendor (difference: hat colour)
  person(c, 66, 356, 0.92, '#c94f6d', alt.has('hat') ? '#e86a92' : '#e3c078', '#c98a5e', 1, 1);
  // oar
  c.strokeStyle = '#6e4a2f';
  c.lineWidth = 4;
  c.lineCap = 'round';
  line(c, 52, 372, 14, 402);
  ellipse(c, 12, 405, 10, 4.4, 0.7);
  c.fillStyle = '#8a5f36'; c.fill();

  /* centre boat — flowers, vendor rowing */
  reflection(352, 432, 170, '#5e3a4e');
  boat(c, 352, 406, 196, '#6e4a5e', '#f2a541');
  produce(c, 306, 392, 10, alt.has('flowers') ? ['#7a5fd0', '#9a7fe0', '#5e8ad0'] : ['#e86a92', '#f2a541', '#e2483d'], 3); // difference
  produce(c, 402, 394, 8.5, ['#f6d365', '#fff3c4', '#f2c14e'], 2);
  person(c, 356, 400, 0.95, alt.has('shirt') ? '#2e8b84' : '#e8a13a', '#e3c078', '#b57a4e', 1, 2); // difference
  c.strokeStyle = '#6e4a2f';
  c.lineWidth = 4;
  line(c, 378, 372, 428, 424);
  ellipse(c, 432, 428, 11, 4.6, 0.8);
  c.fillStyle = '#8a5f36'; c.fill();
  // lantern on the prow
  c.strokeStyle = '#6e4a2f';
  c.lineWidth = 3;
  line(c, 438, 392, 438, 356);
  lantern(c, 438, 344, 26, 30, '#e2483d', 'round');

  /* right boat — small, with flag (difference: flag + stripe) */
  reflection(492, 352, 104, '#3c5a6e');
  boat(c, 492, 328, 128, '#3c6b74', alt.has('stripe') ? '#e86a92' : '#f6d365');
  produce(c, 470, 316, 8, ['#57a05e', '#f2c14e', '#e86a4a'], 2);
  person(c, 518, 322, 0.8, '#4a6ea8', '#e3c078', '#c98a5e', -1, 0);
  c.strokeStyle = '#6e4a2f';
  c.lineWidth = 3;
  line(c, 440, 318, 440, 258);
  const wave = Math.sin(t * 5) * 3;
  poly(c, [[440, 258], [472, 264 + wave], [440, 276]]);
  c.fillStyle = alt.has('flag') ? '#2e8b84' : '#e2483d'; // difference
  c.fill();
  c.fillStyle = '#fff3c4';
  circle(c, 449, 266 + wave * 0.4, 4); c.fill();

  // lily pads foreground (difference: lotus flower)
  const pad = (x, y, r) => {
    c.save();
    c.translate(x, y); c.scale(1, 0.42);
    c.fillStyle = '#3e7d4e';
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, 0.5, Math.PI * 2 - 0.35);
    c.closePath(); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(20,60,34,0.5)';
    c.lineWidth = 1.2;
    for (let i = 0; i < 5; i++) {
      const a = 0.8 + i * 1.05;
      line(c, x, y, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.4);
    }
  };
  pad(66, 438, 30); pad(128, 456, 22); pad(516, 440, 26); pad(462, 458, 18);
  if (!alt.has('lily')) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.fillStyle = i % 2 ? '#f2a7c3' : '#e86a92';
      ellipse(c, 66 + Math.cos(a) * 8, 430 + Math.sin(a) * 4.4, 8.5, 4.6, a);
      c.fill();
    }
    c.fillStyle = '#ffd76a';
    circle(c, 66, 430, 4.6); c.fill();
  }
  // reeds at the edges
  c.strokeStyle = '#2f6b46';
  c.lineWidth = 3;
  c.lineCap = 'round';
  const rd = rng(19);
  for (const bx of [8, 548]) {
    for (let i = 0; i < 7; i++) {
      const x = bx + (rd() - 0.5) * 22, h = 44 + rd() * 36;
      c.beginPath();
      c.moveTo(x, PH);
      c.quadraticCurveTo(x + (rd() - 0.5) * 14, PH - h * 0.6, x + (rd() - 0.5) * 22, PH - h);
      c.stroke();
    }
  }
  motes(c, t, 87, 12, '#fff3c4', 1.8, 5);
  vignette(c, 0.16);
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Temple garden in the morning                              */
/* ------------------------------------------------------------------ */

function drawGarden(c, t, alt) {
  c.fillStyle = vgrad(c, 0, 300, [[0, '#a8d8e8'], [0.55, '#d8ecd8'], [1, '#f7e8c0']]);
  c.fillRect(0, 0, PW, PH);
  glow(c, 84, 64, 110, '#fff0bc', 0.7);
  c.fillStyle = '#fff6d8';
  circle(c, 84, 64, 27); c.fill();
  const cloud = (x, y, s) => {
    c.fillStyle = 'rgba(255,255,255,0.88)';
    for (const [dx, dy, r] of [[0, 0, 24], [25, 4, 18], [-26, 5, 17], [6, -9, 16]])
      { ellipse(c, x + dx * s, y + dy * s, r * s, r * 0.5 * s); c.fill(); }
  };
  cloud(330, 52, 1.0); cloud(492, 96, 0.8);
  // misty hills
  c.fillStyle = 'rgba(110,160,140,0.55)';
  poly(c, [[0, 210], [120, 140], [250, 210], [380, 132], [560, 216], [560, 280], [0, 280]]);
  c.fill();
  c.fillStyle = 'rgba(84,140,112,0.7)';
  poly(c, [[0, 248], [170, 186], [340, 248], [470, 196], [560, 244], [560, 300], [0, 300]]);
  c.fill();

  // bamboo fence
  c.fillStyle = '#c9a86a';
  c.fillRect(0, 268, PW, 44);
  c.strokeStyle = 'rgba(120,88,40,0.65)';
  c.lineWidth = 2;
  for (let x = 6; x < PW; x += 17) line(c, x, 268, x, 312);
  c.fillStyle = '#a8843e';
  c.fillRect(0, 278, PW, 5);
  c.fillRect(0, 298, PW, 5);

  /* pagoda, three tiers */
  const px = 150;
  const tier = (y, w, h, wall) => {
    c.fillStyle = vgrad(c, y, y + h, [[0, shade(wall, 18)], [1, shade(wall, -24)]]);
    c.fillRect(px - w / 2, y, w, h);
    c.fillStyle = 'rgba(0,0,0,0.16)';
    c.fillRect(px - w / 2, y, 6, h);
    c.fillRect(px + w / 2 - 6, y, 6, h);
  };
  tier(252, 128, 62, '#e8dcc0');
  tier(192, 102, 52, '#efe4c8');
  tier(140, 78, 44, '#f4ead2');
  roof(c, px - 84, 228, 168, 30, '#4a5e6e');
  roof(c, px - 68, 170, 136, 27, '#4a5e6e');
  roof(c, px - 54, 116, 108, 27, '#54687a');
  // finial
  c.strokeStyle = '#8a6a2e';
  c.lineWidth = 3.4;
  line(c, px, 116, px, 88);
  c.fillStyle = '#f2c14e';
  circle(c, px, 84, 6); c.fill();
  circle(c, px, 97, 4.4); c.fill();
  // pagoda windows (difference: middle window lit)
  window_(c, px - 15, 150, 30, 30, true, '#6e4a2f');
  window_(c, px - 14, 202, 28, 34, alt.has('pagwin'), '#6e4a2f');
  // arched doorway with steps
  c.fillStyle = '#4a3428';
  c.beginPath();
  c.moveTo(px - 20, 314);
  c.lineTo(px - 20, 282);
  c.arc(px, 282, 20, Math.PI, 0);
  c.lineTo(px + 20, 314);
  c.closePath(); c.fill();
  glow(c, px, 292, 34, '#ffb84d', 0.45);
  c.fillStyle = '#9a8a78';
  c.fillRect(px - 30, 314, 60, 7);
  c.fillRect(px - 38, 321, 76, 7);
  // hanging bell under the top eave (difference: present vs gone)
  if (!alt.has('bell')) {
    c.strokeStyle = '#5e4a2e';
    c.lineWidth = 2;
    line(c, px + 46, 140, px + 46, 152);
    c.fillStyle = vgrad(c, 152, 176, [[0, '#f2c14e'], [1, '#b8862e']]);
    c.beginPath();
    c.moveTo(px + 37, 172);
    c.quadraticCurveTo(px + 38, 154, px + 46, 152);
    c.quadraticCurveTo(px + 54, 154, px + 55, 172);
    c.closePath(); c.fill();
    c.fillStyle = '#8a6a2e';
    circle(c, px + 46, 176, 3.4); c.fill();
  }
  // incense burner + smoke (difference: smoke curls)
  c.fillStyle = '#6e5a4a';
  ellipse(c, 262, 322, 20, 8); c.fill();
  poly(c, [[246, 322], [278, 322], [272, 340], [252, 340]]);
  c.fillStyle = '#85705c'; c.fill();
  c.strokeStyle = '#5e4a3a';
  c.lineWidth = 3;
  line(c, 252, 340, 248, 350); line(c, 272, 340, 276, 350);
  c.fillStyle = '#c93b2e';
  for (const dx of [-8, 0, 8]) { line(c, 262 + dx, 320, 262 + dx, 306); circle(c, 262 + dx, 305, 2); c.fill(); }
  if (!alt.has('smoke')) {
    c.strokeStyle = 'rgba(240,244,248,0.75)';
    c.lineWidth = 3.4;
    c.lineCap = 'round';
    for (let i = 0; i < 2; i++) {
      c.beginPath();
      const bx = 256 + i * 12;
      c.moveTo(bx, 302);
      c.bezierCurveTo(bx - 12, 282, bx + 14, 268, bx + Math.sin(t * 1.4 + i * 2) * 6, 244);
      c.stroke();
    }
  }

  /* pine tree, right */
  c.strokeStyle = '#5e4230';
  c.lineWidth = 13;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(452, 330);
  c.quadraticCurveTo(438, 268, 462, 216);
  c.stroke();
  c.lineWidth = 7;
  c.beginPath(); c.moveTo(456, 250); c.quadraticCurveTo(410, 232, 384, 240); c.stroke();
  c.beginPath(); c.moveTo(460, 228); c.quadraticCurveTo(504, 208, 528, 216); c.stroke();
  treeCanopy(c, 452, 186, 62, 23, '#2f6b46');
  treeCanopy(c, 380, 228, 40, 29, '#35754e');
  treeCanopy(c, 530, 204, 42, 37, '#2a6140');
  // rocks + shrubs
  const rock = (x, y, w, h) => {
    poly(c, [[x - w / 2, y], [x - w * 0.28, y - h], [x + w * 0.16, y - h * 1.12], [x + w / 2, y - h * 0.4], [x + w * 0.36, y]]);
    c.fillStyle = vgrad(c, y - h, y, [[0, '#a8a094'], [1, '#6e685e']]);
    c.fill();
    c.strokeStyle = 'rgba(60,56,48,0.4)';
    c.lineWidth = 1.6;
    line(c, x - w * 0.1, y - h * 0.9, x + w * 0.05, y - h * 0.3);
  };
  rock(330, 344, 62, 34); rock(516, 348, 74, 42); rock(52, 350, 56, 30);
  treeCanopy(c, 306, 330, 26, 43, '#4a8a5a');
  treeCanopy(c, 96, 336, 24, 47, '#57a05e');

  /* stone lanterns (difference: right one lit) */
  const stoneLantern = (x, y, lit) => {
    c.fillStyle = '#8a8478';
    c.fillRect(x - 5, y - 34, 10, 34);
    rr(c, x - 15, y - 6, 30, 8, 3); c.fill();
    rr(c, x - 14, y - 40, 28, 7, 3); c.fill();
    if (lit) {
      glow(c, x, y - 52, 40, '#ffb84d', 0.65);
      c.fillStyle = '#ffe2a0';
    } else c.fillStyle = '#5e5a50';
    rr(c, x - 11, y - 62, 22, 22, 3); c.fill();
    c.strokeStyle = '#6e685e';
    c.lineWidth = 2.4;
    rr(c, x - 11, y - 62, 22, 22, 3); c.stroke();
    line(c, x, y - 62, x, y - 40);
    poly(c, [[x - 19, y - 62], [x + 19, y - 62], [x, y - 80]]);
    c.fillStyle = '#7a7466'; c.fill();
    c.fillStyle = '#8a8478';
    circle(c, x, y - 83, 4.4); c.fill();
  };
  stoneLantern(238, 356, true);
  stoneLantern(420, 360, alt.has('stone'));

  /* pond with bridge, koi, crane */
  c.fillStyle = vgrad(c, 356, PH, [[0, '#7fc4c0'], [1, '#2e7d8a']]);
  c.beginPath();
  c.moveTo(0, 368);
  c.quadraticCurveTo(140, 348, 290, 362);
  c.quadraticCurveTo(440, 376, PW, 360);
  c.lineTo(PW, PH); c.lineTo(0, PH);
  c.closePath(); c.fill();
  // pagoda reflection shimmer
  const rrnd = rng(61);
  for (let i = 0; i < 22; i++) {
    const y = 372 + rrnd() * 88;
    c.globalAlpha = 0.16 + rrnd() * 0.3;
    c.fillStyle = i % 3 ? '#dff4ee' : '#f2c14e';
    ellipse(c, 96 + rrnd() * 120 + Math.sin(t * 2 + i) * 3, y, 10 + rrnd() * 20, 1.8);
    c.fill();
  }
  c.globalAlpha = 1;
  // koi (difference: orange vs white koi, plus companions)
  const koi = (x, y, s, col, a) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.scale(s, s);
    ellipse(c, 0, 0, 17, 6.4);
    c.fillStyle = col; c.fill();
    poly(c, [[-15, 0], [-26, -8], [-24, 0], [-26, 8]]);
    c.fillStyle = shade(col, -16); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    ellipse(c, 4, -1.5, 6, 3); c.fill();
    c.fillStyle = '#26303e';
    circle(c, 12, -2.4, 1.7); c.fill();
    c.restore();
  };
  koi(120 + Math.sin(t * 0.7) * 7, 428, 1.0, alt.has('koi') ? '#f4f0e6' : '#f2762e', 0.25);
  koi(196, 452, 0.82, '#e2483d', -0.4);
  koi(452, 446, 0.9, '#f2a541', 2.8);
  // lily pads + lotus (difference: flower present vs gone)
  const pad = (x, y, r) => {
    c.save();
    c.translate(x, y); c.scale(1, 0.44);
    c.fillStyle = '#3e8a5a';
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, 0.45, Math.PI * 2 - 0.3);
    c.closePath(); c.fill();
    c.restore();
  };
  pad(316, 440, 27); pad(372, 456, 20); pad(66, 398, 19);
  if (!alt.has('lotus')) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      c.fillStyle = i % 2 ? '#f2a7c3' : '#e86a92';
      ellipse(c, 316 + Math.cos(a) * 7.5, 432 + Math.sin(a) * 4, 8, 4.4, a);
      c.fill();
    }
    c.fillStyle = '#ffd76a';
    circle(c, 316, 432, 4.2); c.fill();
  }
  // arched bridge (difference: finial ball colour)
  c.strokeStyle = '#a83a3a';
  c.lineWidth = 11;
  c.beginPath();
  c.arc(392, 452, 108, Math.PI * 1.18, Math.PI * 1.82);
  c.stroke();
  c.strokeStyle = '#c94f4f';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(392, 440, 108, Math.PI * 1.2, Math.PI * 1.8);
  c.stroke();
  for (let i = 0; i <= 6; i++) {
    const a = Math.PI * (1.2 + i * 0.1);
    const x = 392 + Math.cos(a) * 108, y = 452 + Math.sin(a) * 108;
    c.strokeStyle = '#8a2f2f';
    c.lineWidth = 4.4;
    line(c, x, y - 4, x, y - 24);
    c.fillStyle = i === 3 && alt.has('bridge') ? '#2e8b84' : '#f2c14e';
    circle(c, x, y - 27, 4.6); c.fill();
  }
  // crane standing in the shallows (difference: present vs gone)
  if (!alt.has('crane')) {
    c.save();
    c.translate(150, 402);
    c.strokeStyle = '#4a4a55';
    c.lineWidth = 2.6;
    line(c, -2, 0, -3, 26);
    line(c, 5, 0, 8, 24);
    ellipse(c, 0, -8, 21, 10.5, -0.18);
    c.fillStyle = '#f4f2ec'; c.fill();
    c.strokeStyle = '#d8d4c8';
    c.lineWidth = 2;
    c.beginPath(); c.arc(-2, -9, 13, Math.PI * 1.05, Math.PI * 1.75); c.stroke();
    poly(c, [[-18, -13], [-32, -6], [-17, -3]]);
    c.fillStyle = '#33303e'; c.fill(); // black tail feathers
    c.strokeStyle = '#f4f2ec';
    c.lineWidth = 6;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(16, -14);
    c.quadraticCurveTo(26, -30, 21, -44);
    c.stroke();
    c.fillStyle = '#f4f2ec';
    circle(c, 21, -46, 6); c.fill();
    c.fillStyle = '#c93b2e';
    circle(c, 21, -50, 3); c.fill(); // red crown
    poly(c, [[26, -47], [42, -43], [26, -42]]);
    c.fillStyle = '#e8a13a'; c.fill(); // beak
    c.fillStyle = '#26303e';
    circle(c, 23, -47, 1.6); c.fill();
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.55)';
    c.lineWidth = 1.8;
    ellipse(c, 152, 430, 26, 4.6); c.stroke();
    ellipse(c, 152, 430, 15, 2.8); c.stroke();
  }
  // stepping stones
  for (const [x, y, r] of [[238, 448, 20], [282, 460, 16], [196, 462, 15]]) {
    ellipse(c, x, y, r, r * 0.36);
    c.fillStyle = '#9a948a'; c.fill();
    ellipse(c, x - r * 0.2, y - 2, r * 0.55, r * 0.2);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fill();
  }

  /* cherry branch, top right (difference: blossom cluster) */
  c.strokeStyle = '#4a3428';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(566, 18);
  c.quadraticCurveTo(486, 34, 428, 78);
  c.stroke();
  c.lineWidth = 5;
  c.beginPath(); c.moveTo(500, 32); c.quadraticCurveTo(474, 66, 470, 96); c.stroke();
  const blossom = (x, y, r, seed) => {
    const br = rng(seed);
    for (let i = 0; i < 22; i++) {
      const a = br() * Math.PI * 2, d = br() * r;
      c.fillStyle = ['#f6c3d4', '#f2a7c3', '#e88bb0', '#fbd9e4'][(br() * 4) | 0];
      circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.74, 5.5 + br() * 6);
      c.fill();
    }
  };
  blossom(520, 40, 40, 101);
  blossom(462, 74, 30, 103);
  if (!alt.has('blossom')) blossom(424, 96, 24, 107);
  // falling petals
  const pr = rng(113);
  c.fillStyle = 'rgba(246,195,212,0.9)';
  for (let i = 0; i < 16; i++) {
    const bx = 360 + pr() * 196, ph = pr() * Math.PI * 2;
    const y = ((pr() * 300 + t * (13 + pr() * 9)) % 330) + 30;
    ellipse(c, bx + Math.sin(t * 1.6 + ph) * 13, y, 4.4, 2.7, ph + t);
    c.fill();
  }
  motes(c, t, 131, 10, '#fff6d8', 1.7, 4);
  vignette(c, 0.14);
}

/* ------------------------------------------------------------------ */

export const LEVELS = [
  {
    id: 'alley',
    name: 'Lantern Alley',
    sub: 'Dusk in the old town',
    draw: drawAlley,
    diffs: [
      { id: 'moon',   x: 482, y: 58,  r: 34, label: 'the moon changed phase' },
      { id: 'string', x: 315, y: 179, r: 30, label: 'a lantern vanished from the string' },
      { id: 'big',    x: 104, y: 222, r: 42, label: 'the big lantern changed colour' },
      { id: 'sign',   x: 359, y: 224, r: 30, label: 'the shop sign was repainted' },
      { id: 'window', x: 496, y: 242, r: 34, label: 'a window went dark' },
      { id: 'awning', x: 264, y: 300, r: 46, label: 'the awning changed colour' },
      { id: 'pot',    x: 122, y: 368, r: 30, label: 'the doorstep flowers changed colour' },
      { id: 'cat',    x: 88,  y: 386, r: 34, label: 'the cat slipped away' },
      { id: 'bike',   x: 521, y: 382, r: 32, label: 'the bicycle basket flowers changed' },
    ],
  },
  {
    id: 'market',
    name: 'Floating Market',
    sub: 'Dawn on the river',
    draw: drawMarket,
    diffs: [
      { id: 'sun',     x: 108, y: 112, r: 46, label: 'the sun shrank' },
      { id: 'bird',    x: 456, y: 78,  r: 30, label: 'a bird left the flock' },
      { id: 'flag',    x: 456, y: 266, r: 30, label: 'the boat flag changed colour' },
      { id: 'pine',    x: 238, y: 296, r: 36, label: 'the hanging pineapples are gone' },
      { id: 'hat',     x: 66,  y: 288, r: 30, label: 'the vendor changed her hat' },
      { id: 'melons',  x: 118, y: 322, r: 42, label: 'the melons turned golden' },
      { id: 'flowers', x: 306, y: 366, r: 42, label: 'the flower boat changed colour' },
      { id: 'shirt',   x: 356, y: 356, r: 34, label: 'the rower changed her shirt' },
      { id: 'stripe',  x: 492, y: 326, r: 44, label: 'the small boat stripe changed' },
      { id: 'lily',    x: 66,  y: 432, r: 32, label: 'the lotus flower closed' },
    ],
  },
  {
    id: 'garden',
    name: 'Temple Garden',
    sub: 'Morning by the pond',
    draw: drawGarden,
    diffs: [
      { id: 'blossom', x: 424, y: 96,  r: 36, label: 'a blossom cluster fell' },
      { id: 'bell',    x: 196, y: 164, r: 30, label: 'the eave bell is gone' },
      { id: 'pagwin',  x: 150, y: 219, r: 30, label: 'a pagoda window lit up' },
      { id: 'smoke',   x: 262, y: 272, r: 36, label: 'the incense smoke stopped' },
      { id: 'stone',   x: 420, y: 310, r: 34, label: 'the stone lantern lit up' },
      { id: 'crane',   x: 150, y: 382, r: 44, label: 'the crane flew away' },
      { id: 'bridge',  x: 392, y: 317, r: 32, label: 'the bridge finial changed colour' },
      { id: 'lotus',   x: 316, y: 434, r: 32, label: 'the lotus flower vanished' },
      { id: 'koi',     x: 120, y: 428, r: 36, label: 'the orange koi turned white' },
    ],
  },
];
