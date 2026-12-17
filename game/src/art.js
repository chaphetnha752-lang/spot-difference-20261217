// Lantern Alley — shared drawing helpers for the three hand-drawn scenes.
// Everything is vector shapes on canvas: gradients, soft shadows and glow,
// no images, no fonts beyond the system stack, no network.

export const PW = 560; // panel width  (scene coordinates)
export const PH = 470; // panel height

export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circle(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}

export function ellipse(c, x, y, rx, ry, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

export function poly(c, pts) {
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}

export function line(c, x1, y1, x2, y2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
}

// vertical gradient fill helper
export function vgrad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}

export function glow(c, x, y, r, color, alpha = 0.55) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save();
  c.globalAlpha = alpha;
  c.fillStyle = g;
  circle(c, x, y, r);
  c.fill();
  c.restore();
}

// deterministic pseudo-random from a seed, so both panels (and every frame
// at the same t) scatter stars, cobbles and ripples identically.
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function stars(c, seed, n, yMax, alpha = 0.9) {
  const r = rng(seed);
  c.save();
  for (let i = 0; i < n; i++) {
    const x = r() * PW, y = r() * yMax, s = 0.6 + r() * 1.5;
    c.globalAlpha = alpha * (0.35 + r() * 0.65);
    c.fillStyle = '#fff7e0';
    circle(c, x, y, s);
    c.fill();
    if (s > 1.7) { // four-point sparkle on the bright ones
      c.globalAlpha *= 0.7;
      c.strokeStyle = '#fff7e0';
      c.lineWidth = 0.8;
      line(c, x - s * 3, y, x + s * 3, y);
      line(c, x, y - s * 3, x, y + s * 3);
    }
  }
  c.restore();
}

// A paper lantern: ribbed body, caps, tassel, warm glow. shape: round|oval|diamond
export function lantern(c, x, y, w, h, color, shape = 'round', lit = true) {
  if (lit) glow(c, x, y, w * 1.9, color, 0.34);
  c.save();
  c.translate(x, y);
  const body = () => {
    c.beginPath();
    if (shape === 'diamond') {
      c.moveTo(0, -h / 2);
      c.quadraticCurveTo(w / 2, -h * 0.12, w / 2, 0);
      c.quadraticCurveTo(w / 2, h * 0.12, 0, h / 2);
      c.quadraticCurveTo(-w / 2, h * 0.12, -w / 2, 0);
      c.quadraticCurveTo(-w / 2, -h * 0.12, 0, -h / 2);
    } else {
      c.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
    }
  };
  body();
  const g = c.createRadialGradient(-w * 0.16, -h * 0.18, 2, 0, 0, w * 0.72);
  g.addColorStop(0, lit ? '#fff3c4' : '#e8e2d4');
  g.addColorStop(0.35, color);
  g.addColorStop(1, shade(color, -46));
  c.fillStyle = g;
  c.fill();
  // ribs
  c.clip();
  c.strokeStyle = 'rgba(90,30,10,0.28)';
  c.lineWidth = 1.1;
  for (let i = -3; i <= 3; i++) {
    c.beginPath();
    c.ellipse(0, 0, Math.abs(i) / 3.4 * w / 2 + 1.5, h / 2, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
  c.save();
  c.translate(x, y);
  c.fillStyle = '#5b3418';
  rr(c, -w * 0.2, -h / 2 - 4, w * 0.4, 6, 2); c.fill();
  rr(c, -w * 0.2, h / 2 - 2, w * 0.4, 6, 2); c.fill();
  // tassel
  c.strokeStyle = '#c93b2e';
  c.lineWidth = 1.6;
  for (let i = -2; i <= 2; i++) line(c, i * 2.2, h / 2 + 4, i * 3.2, h / 2 + 17);
  c.restore();
}

// darken/lighten a #rrggbb colour by amt (-255..255)
export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, v));
  const r = cl((n >> 16) + amt), g = cl(((n >> 8) & 255) + amt), b = cl((n & 255) + amt);
  return `rgb(${r},${g},${b})`;
}

// tiled roof: trapezoid slab with tile arcs and upturned eaves
export function roof(c, x, y, w, h, color, ridge = '#3a2c33') {
  c.save();
  poly(c, [[x - 8, y + h], [x + 10, y], [x + w - 10, y], [x + w + 8, y + h],
           [x + w - 2, y + h - 7], [x + 2, y + h - 7]]);
  c.fillStyle = vgrad(c, y, y + h, [[0, shade(color, 26)], [1, shade(color, -30)]]);
  c.fill();
  c.clip();
  c.strokeStyle = 'rgba(0,0,0,0.22)';
  c.lineWidth = 1.4;
  const rows = 3;
  for (let rI = 0; rI < rows; rI++) {
    const yy = y + 5 + (h - 6) * (rI / rows);
    for (let xx = x - 6; xx < x + w + 6; xx += 15) {
      c.beginPath();
      c.arc(xx + (rI % 2) * 7, yy + 7, 8, Math.PI * 1.08, Math.PI * 1.92);
      c.stroke();
    }
  }
  c.restore();
  c.fillStyle = ridge;
  rr(c, x + 6, y - 5, w - 12, 8, 4); c.fill();
}

// a lit (or dark) window with frame cross and curtains
export function window_(c, x, y, w, h, lit, frame = '#4a3226') {
  c.fillStyle = frame;
  rr(c, x - 3, y - 3, w + 6, h + 6, 4); c.fill();
  if (lit) {
    c.fillStyle = vgrad(c, y, y + h, [[0, '#ffe9a8'], [1, '#ffb84d']]);
    rr(c, x, y, w, h, 2); c.fill();
    glow(c, x + w / 2, y + h / 2, w * 1.15, '#ffca6a', 0.30);
    // curtain swags
    c.fillStyle = 'rgba(178,74,52,0.85)';
    poly(c, [[x, y], [x + w * 0.34, y], [x, y + h * 0.52]]); c.fill();
    poly(c, [[x + w, y], [x + w * 0.66, y], [x + w, y + h * 0.52]]); c.fill();
    // a plant silhouette on the sill
    c.fillStyle = 'rgba(70,40,20,0.8)';
    ellipse(c, x + w * 0.5, y + h - 4, w * 0.16, 4); c.fill();
    c.strokeStyle = 'rgba(70,40,20,0.8)';
    c.lineWidth = 1.6;
    for (const dx of [-7, -3, 2, 6]) line(c, x + w * 0.5, y + h - 5, x + w * 0.5 + dx, y + h - 13 - Math.abs(dx));
  } else {
    c.fillStyle = vgrad(c, y, y + h, [[0, '#2c3550'], [1, '#1b2138']]);
    rr(c, x, y, w, h, 2); c.fill();
    c.strokeStyle = 'rgba(200,220,255,0.35)';
    c.lineWidth = 2;
    line(c, x + 4, y + h - 5, x + w * 0.45, y + 4);
  }
  c.strokeStyle = frame;
  c.lineWidth = 3;
  line(c, x + w / 2, y, x + w / 2, y + h);
  line(c, x, y + h / 2, x + w, y + h / 2);
}

// striped shop awning with scalloped edge
export function awning(c, x, y, w, h, colA, colB) {
  c.save();
  poly(c, [[x, y], [x + w, y], [x + w + 7, y + h], [x - 7, y + h]]);
  c.clip();
  const sw = 17;
  for (let i = 0, xx = x - 8; xx < x + w + 8; xx += sw, i++) {
    c.fillStyle = i % 2 ? colA : colB;
    c.fillRect(xx, y - 2, sw, h + 4);
  }
  c.fillStyle = 'rgba(0,0,0,0.16)';
  c.fillRect(x - 8, y + h - 6, w + 16, 6);
  c.restore();
  // scallops
  for (let xx = x - 2; xx < x + w; xx += 17) {
    c.fillStyle = ((xx - x) / 17 | 0) % 2 ? colA : colB;
    c.beginPath();
    c.arc(xx + 8, y + h, 8.5, 0, Math.PI);
    c.fill();
  }
}

// pseudo calligraphy glyph: a few confident brush strokes inside a sign
export function glyph(c, x, y, s, variant, color = '#f7e3b0') {
  c.save();
  c.translate(x, y);
  c.strokeStyle = color;
  c.lineCap = 'round';
  const strokes = [
    [[-0.3, -0.38, 0.3, -0.38], [0, -0.38, 0, 0.4], [-0.34, 0.05, 0.34, 0.05], [0, 0.05, -0.3, 0.42], [0, 0.05, 0.3, 0.42]],
    [[-0.32, -0.3, 0.32, -0.3], [-0.32, -0.3, -0.32, 0.34], [0.32, -0.3, 0.32, 0.34], [-0.32, 0.34, 0.32, 0.34], [-0.32, 0.02, 0.32, 0.02], [0, -0.44, 0, -0.3]],
    [[0, -0.44, -0.36, 0.1], [0, -0.44, 0.36, 0.1], [-0.36, 0.1, 0.36, 0.1], [0, 0.1, 0, 0.44], [-0.24, 0.44, 0.24, 0.44]],
    [[-0.34, -0.4, 0.2, -0.4], [0.2, -0.4, -0.1, 0], [-0.1, 0, 0.3, 0], [0.3, 0, -0.3, 0.42], [-0.05, 0.2, 0.34, 0.42]],
  ][variant % 4];
  for (const [x1, y1, x2, y2] of strokes) {
    c.lineWidth = s * 0.13;
    line(c, x1 * s, y1 * s, x2 * s, y2 * s);
  }
  c.restore();
}

// leafy plant in a terracotta pot
export function pottedPlant(c, x, y, s, leaf = '#3e7d4e', pot = '#b45a38') {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = shade(leaf, -34);
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  const r = rng(77);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34 + (r() - 0.5) * 0.2;
    const len = 26 + r() * 20;
    const ex = Math.cos(a) * len, ey = Math.sin(a) * len - 8;
    c.beginPath();
    c.moveTo(0, -14);
    c.quadraticCurveTo(ex * 0.4, ey * 0.7 - 8, ex, ey);
    c.stroke();
    c.fillStyle = i % 2 ? leaf : shade(leaf, 26);
    ellipse(c, ex, ey, 8.5, 4.2, a + 0.5);
    c.fill();
  }
  poly(c, [[-15, -16], [15, -16], [11, 12], [-11, 12]]);
  c.fillStyle = vgrad(c, -16, 12, [[0, shade(pot, 22)], [1, shade(pot, -26)]]);
  c.fill();
  c.fillStyle = shade(pot, 34);
  rr(c, -17, -21, 34, 8, 3); c.fill();
  c.restore();
}

// simple stylised person: conical hat, tunic, arms. facing: 1 right, -1 left
export function person(c, x, y, s, shirt, hat = '#e3c078', skin = '#c98a5e', facing = 1, armPose = 0) {
  c.save();
  c.translate(x, y);
  c.scale(s * facing, s);
  // legs
  c.strokeStyle = '#4c3a4a';
  c.lineWidth = 5.5;
  c.lineCap = 'round';
  line(c, -2, -22, -6, 0);
  line(c, 3, -22, 8, 0);
  // tunic
  poly(c, [[-9, -52], [9, -52], [12, -18], [-12, -18]]);
  c.fillStyle = vgrad(c, -54, -16, [[0, shade(shirt, 24)], [1, shade(shirt, -26)]]);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.75)';
  c.fillRect(-10.5, -30, 21, 3.4); // sash
  // arms
  c.strokeStyle = shade(shirt, -14);
  c.lineWidth = 5;
  if (armPose === 1) { // holding something up front
    line(c, 6, -47, 20, -36);
    line(c, -6, -47, 12, -30);
  } else if (armPose === 2) { // rowing
    line(c, 6, -47, 22, -28);
    line(c, -6, -47, 10, -24);
  } else {
    line(c, 8, -47, 14, -26);
    line(c, -8, -47, -14, -26);
  }
  c.strokeStyle = skin;
  c.lineWidth = 4.4;
  if (armPose === 1) { line(c, 20, -36, 24, -34); line(c, 12, -30, 17, -29); }
  // head + conical hat
  c.fillStyle = skin;
  circle(c, 0, -60, 8.5); c.fill();
  c.fillStyle = '#2c2226';
  c.beginPath(); c.arc(0, -63, 8.5, Math.PI * 0.95, Math.PI * 2.05); c.fill(); // hair cap
  poly(c, [[-19, -64], [19, -64], [0, -80]]);
  c.fillStyle = vgrad(c, -80, -62, [[0, shade(hat, 30)], [1, shade(hat, -24)]]);
  c.fill();
  c.strokeStyle = 'rgba(120,84,30,0.5)';
  c.lineWidth = 1;
  for (const dx of [-12, -6, 0, 6, 12]) line(c, 0, -79, dx * 1.45, -64);
  c.restore();
}

// wooden boat hull with painted stripe and prow curl
export function boat(c, x, y, w, hull, stripe) {
  c.save();
  c.translate(x, y);
  const hw = w / 2;
  c.beginPath();
  c.moveTo(-hw, -14);
  c.quadraticCurveTo(-hw + 6, 12, -hw * 0.55, 17);
  c.lineTo(hw * 0.55, 17);
  c.quadraticCurveTo(hw - 4, 12, hw, -20);
  c.quadraticCurveTo(hw + 7, -34, hw - 3, -38); // prow curl
  c.quadraticCurveTo(hw - 8, -26, hw - 14, -16);
  c.lineTo(-hw + 10, -16);
  c.closePath();
  c.fillStyle = vgrad(c, -20, 18, [[0, shade(hull, 30)], [1, shade(hull, -34)]]);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = stripe;
  c.fillRect(-hw, -6, w, 6);
  c.strokeStyle = 'rgba(0,0,0,0.20)';
  c.lineWidth = 1.3;
  for (let i = 0; i < 4; i++) line(c, -hw, 2 + i * 5, hw, 2 + i * 5);
  c.restore();
  c.fillStyle = shade(hull, 46);
  rr(c, -hw + 4, -19, w - 16, 6, 3); c.fill(); // gunwale
  c.restore();
}

// pile of round produce (fruit pyramid) in a basket
export function produce(c, x, y, r, colors, rows = 3) {
  // basket
  poly(c, [[x - r * (rows + 0.6), y], [x + r * (rows + 0.6), y], [x + r * rows * 0.8, y + r * 1.5], [x - r * rows * 0.8, y + r * 1.5]]);
  c.fillStyle = '#9a6a3c';
  c.fill();
  c.strokeStyle = 'rgba(70,42,16,0.55)';
  c.lineWidth = 1.4;
  for (let i = -rows; i <= rows; i++) line(c, x + i * r * 1.05, y + 1, x + i * r * 0.82, y + r * 1.45);
  line(c, x - r * (rows + 0.5), y + r * 0.7, x + r * (rows + 0.5), y + r * 0.7);
  const rnd = rng(x * 7 + y);
  for (let row = 0; row < rows; row++) {
    const n = rows + 1 - row;
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * r * 1.72;
      const fy = y - r * 0.55 - row * r * 1.42;
      const col = colors[(rnd() * colors.length) | 0];
      const g = c.createRadialGradient(fx - r * 0.35, fy - r * 0.4, 1, fx, fy, r * 1.15);
      g.addColorStop(0, shade(col, 52));
      g.addColorStop(1, shade(col, -34));
      c.fillStyle = g;
      circle(c, fx, fy, r);
      c.fill();
    }
  }
}

export function bird(c, x, y, s, color = '#2e2a3d', flap = 0) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.strokeStyle = color;
  c.lineWidth = 2.4;
  c.lineCap = 'round';
  const lift = Math.sin(flap) * 4;
  c.beginPath();
  c.moveTo(-11, lift);
  c.quadraticCurveTo(-4, -5 - lift, 0, 0);
  c.quadraticCurveTo(4, -5 - lift, 11, lift);
  c.stroke();
  c.restore();
}

export function treeCanopy(c, x, y, r, seed, base = '#2f6b46') {
  const rnd = rng(seed);
  for (let i = 0; i < 26; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.78;
    const cx = x + Math.cos(a) * d, cy = y + Math.sin(a) * d * 0.72;
    const cr = r * (0.24 + rnd() * 0.26);
    c.fillStyle = shade(base, ((rnd() * 56) | 0) - 18);
    circle(c, cx, cy, cr);
    c.fill();
  }
  // sunlit flecks
  c.fillStyle = 'rgba(255,240,170,0.35)';
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * r * 0.7;
    circle(c, x + Math.cos(a) * d - r * 0.14, y + Math.sin(a) * d * 0.66 - r * 0.16, 2.6);
    c.fill();
  }
}

// soft drifting particles (fireflies / petals / mist motes), seeded + timed
export function motes(c, t, seed, n, color, size = 2.2, rise = 9) {
  const r = rng(seed);
  c.save();
  for (let i = 0; i < n; i++) {
    const bx = r() * PW, by = r() * PH, ph = r() * Math.PI * 2, sp = 0.4 + r() * 0.8;
    const x = bx + Math.sin(t * sp + ph) * 16;
    const y = ((by - t * rise * sp) % (PH + 20) + PH + 20) % (PH + 20) - 10;
    c.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.7 + ph * 3));
    c.fillStyle = color;
    circle(c, x, y, size * (0.6 + 0.4 * Math.sin(ph)));
    c.fill();
  }
  c.restore();
}

export function vignette(c, alpha = 0.20) {
  const g = c.createRadialGradient(PW / 2, PH / 2, PH * 0.42, PW / 2, PH / 2, PH * 0.98);
  g.addColorStop(0, 'rgba(10,6,24,0)');
  g.addColorStop(1, `rgba(10,6,24,${alpha})`);
  c.fillStyle = g;
  c.fillRect(0, 0, PW, PH);
}
