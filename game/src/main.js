// Lantern Alley — Spot the Difference.
// Two near-identical hand-drawn scenes side by side; click (or move the
// keyboard reticle and press Enter) where they differ. Markers ring every
// difference found on BOTH panels, the counter tracks how many remain,
// misses cost points and shake the panel, hints pulse around a hidden spot.
// Three scenes, score + combo, timer, stars, replay — all offline, no assets.

import { PW, PH, rr, circle, ellipse, poly, line, vgrad, glow, rng } from './art.js';
import { LEVELS } from './scenes.js';
import { unlockAudio, setMuted, isMuted, sfxFound, sfxMiss, sfxHint, sfxClick, sfxWin } from './audio.js';

const W = 1280, H = 720;
const PANEL_Y = 106;
const LEFT_X = 42, RIGHT_X = W - 42 - PW;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const S = {
  level: 0,
  found: new Set(),
  mistakes: 0,
  hintsLeft: 3,
  hint: null,          // {id, until}
  score: 0,
  combo: 0,
  lastFindAt: -99,
  time: 0,
  clock: 0,
  playing: true,
  won: false,
  wonAt: 0,
  message: '',
  messageAt: -99,
  pops: [],            // ring pop animations {x,y,at}
  sparks: [],          // sparkle particles
  misses: [],          // wrong-click X marks {x,y,panel,at}
  shake: 0,
  mouse: null,         // {x,y} in canvas coords
  reticle: null,       // keyboard cursor in scene coords
  confetti: [],
  completed: [false, false, false],
  bestScore: Number(localStorage.getItem('lantern-alley-best') || 0),
};

const level = () => LEVELS[S.level];
const remaining = () => level().diffs.length - S.found.size;

function startLevel(i, keepScore = false) {
  S.level = i;
  S.found = new Set();
  S.mistakes = 0;
  S.hintsLeft = 3;
  S.hint = null;
  S.combo = 0;
  S.time = 0;
  S.playing = true;
  S.won = false;
  S.pops = []; S.sparks = []; S.misses = []; S.confetti = [];
  if (!keepScore) S.score = 0;
  say(`${level().name} — find ${level().diffs.length} differences!`);
}

function say(msg) {
  S.message = msg;
  S.messageAt = S.clock;
}

function burst(x, y, panelX, now) {
  const r = rng((x * 31 + y * 17) | 0);
  for (let i = 0; i < 22; i++) {
    const a = r() * Math.PI * 2, sp = 26 + r() * 96;
    S.sparks.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 34,
      at: now, life: 0.55 + r() * 0.5,
      col: ['#ffd76a', '#fff3c4', '#f2a7c3', '#7fe0d4'][i % 4],
      r: 1.8 + r() * 2.6,
    });
  }
}

function guess(sx, sy, panel) {
  if (!S.playing || S.won) return;
  unlockAudio();
  const now = S.clock;
  let best = null, bestD = 1e9;
  for (const d of level().diffs) {
    if (S.found.has(d.id)) continue;
    const dist = Math.hypot(sx - d.x, sy - d.y);
    if (dist < d.r + 8 && dist < bestD) { best = d; bestD = dist; }
  }
  if (best) {
    S.found.add(best.id);
    S.combo = now - S.lastFindAt < 9 ? S.combo + 1 : 0;
    S.lastFindAt = now;
    const pts = 150 + S.combo * 40;
    S.score += pts;
    S.pops.push({ x: best.x, y: best.y, r: best.r, at: now });
    burst(best.x, best.y, LEFT_X, now);
    burst(best.x, best.y, RIGHT_X, now);
    if (S.hint && S.hint.id === best.id) S.hint = null;
    sfxFound(S.combo);
    if (remaining() === 0) {
      winLevel(now);
    } else {
      say(`Found it — ${best.label}!  +${pts}${S.combo > 1 ? `  (combo x${S.combo + 1})` : ''}   ${remaining()} to go`);
    }
  } else {
    S.mistakes++;
    S.combo = 0;
    S.score = Math.max(0, S.score - 60);
    S.shake = 1;
    S.misses.push({ x: sx, y: sy, panel, at: now });
    sfxMiss();
    say('Not there — that part matches.  −60');
  }
}

function starsFor() {
  if (S.time <= 150 && S.mistakes <= 2) return 3;
  if (S.time <= 300 && S.mistakes <= 6) return 2;
  return 1;
}

function winLevel(now) {
  S.won = true;
  S.wonAt = now;
  S.completed[S.level] = true;
  const bonus = Math.max(0, 600 - Math.floor(S.time) * 2) + S.hintsLeft * 80;
  S.score += bonus;
  if (S.score > S.bestScore) {
    S.bestScore = S.score;
    localStorage.setItem('lantern-alley-best', String(S.bestScore));
  }
  sfxWin();
  say(`Scene complete! Time bonus +${bonus}`);
  const r = rng(777);
  for (let i = 0; i < 130; i++) {
    S.confetti.push({
      x: r() * W, y: -30 - r() * 260,
      vx: (r() - 0.5) * 44, vy: 62 + r() * 96,
      rot: r() * Math.PI, vr: (r() - 0.5) * 5,
      w: 6 + r() * 7, h: 4 + r() * 5,
      col: ['#e2483d', '#f2a541', '#e86a92', '#3fa7a0', '#f6d365', '#7fb069'][i % 6],
      at: now,
    });
  }
}

function useHint() {
  if (!S.playing || S.won || S.hintsLeft <= 0) return;
  const left = level().diffs.filter((d) => !S.found.has(d.id));
  if (!left.length) return;
  unlockAudio();
  const d = left[(Math.random() * left.length) | 0];
  S.hintsLeft--;
  S.hint = { id: d.id, until: S.clock + 2.6 };
  S.score = Math.max(0, S.score - 100);
  sfxHint();
  say(`Hint: look where the rings pulse.  −100  (${S.hintsLeft} hints left)`);
}

/* ---------------- layout helpers ---------------- */

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h });
  const hover = S.mouse && S.mouse.x >= x && S.mouse.x <= x + w && S.mouse.y >= y && S.mouse.y <= y + h;
  ctx.save();
  if (opts.active) {
    ctx.fillStyle = vgrad(ctx, y, y + h, [[0, '#f2a541'], [1, '#e2483d']]);
  } else {
    ctx.fillStyle = hover && !opts.disabled ? 'rgba(255,225,170,0.30)' : 'rgba(255,225,170,0.14)';
  }
  rr(ctx, x, y, w, h, h / 2);
  ctx.fill();
  ctx.strokeStyle = opts.active ? 'rgba(255,240,200,0.9)' : 'rgba(255,225,170,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? 'rgba(255,240,214,0.38)' : '#fff3da';
  ctx.font = `700 ${opts.font || 16}px "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.restore();
}

function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

/* ---------------- rendering ---------------- */

const offL = document.createElement('canvas');
const offR = document.createElement('canvas');
offL.width = offR.width = PW;
offL.height = offR.height = PH;

function drawPanel(off, panelX, alt, t) {
  const c = off.getContext('2d');
  c.clearRect(0, 0, PW, PH);
  level().draw(c, t, alt);
  // frame
  const shakeX = S.shake > 0 ? Math.sin(t * 70) * 5 * S.shake : 0;
  ctx.save();
  ctx.translate(panelX + shakeX, PANEL_Y);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  rr(ctx, 0, 0, PW, PH, 18);
  ctx.fillStyle = '#1c1830';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  rr(ctx, 0, 0, PW, PH, 18);
  ctx.clip();
  ctx.drawImage(off, 0, 0);
  // found markers: glowing double ring + check badge, on both panels
  for (const d of level().diffs) {
    if (!S.found.has(d.id)) continue;
    const pop = S.pops.find((p) => p.x === d.x && p.y === d.y);
    const age = pop ? t - pop.at : 9;
    const scale = age < 0.45 ? 1.55 - 0.55 * (age / 0.45) : 1;
    const r = Math.max(19, d.r * 0.72) * scale;
    glow(ctx, d.x, d.y, r * 1.7, '#ffd76a', 0.35);
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3.6;
    circle(ctx, d.x, d.y, r);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 1.7;
    circle(ctx, d.x, d.y, r - 4.5);
    ctx.stroke();
    // badge
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.fillStyle = '#3fae6a';
    circle(ctx, bx, by, 10.5);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    line(ctx, bx - 4.6, by + 0.4, bx - 1.2, by + 4);
    line(ctx, bx - 1.2, by + 4, bx + 5, by - 4.4);
  }
  // hint pulse
  if (S.hint && t < S.hint.until) {
    const d = level().diffs.find((x) => x.id === S.hint.id);
    if (d) {
      for (let i = 0; i < 2; i++) {
        const ph = ((t * 1.5 + i * 0.5) % 1);
        ctx.strokeStyle = `rgba(127,224,212,${0.95 * (1 - ph)})`;
        ctx.lineWidth = 3.4;
        circle(ctx, d.x, d.y, 14 + ph * 52);
        ctx.stroke();
      }
      ctx.fillStyle = '#7fe0d4';
      circle(ctx, d.x, d.y, 4);
      ctx.fill();
    }
  }
  // wrong-click X marks (only on the panel clicked)
  for (const m of S.misses) {
    const isThis = (m.panel === 0 && panelX === LEFT_X) || (m.panel === 1 && panelX === RIGHT_X);
    if (!isThis) continue;
    const age = t - m.at;
    if (age > 0.9) continue;
    ctx.save();
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = '#ff5a4e';
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    const s = 11;
    line(ctx, m.x - s, m.y - s, m.x + s, m.y + s);
    line(ctx, m.x + s, m.y - s, m.x - s, m.y + s);
    ctx.restore();
  }
  // keyboard reticle, mirrored on both panels
  if (S.reticle && !S.won) {
    const { x, y } = S.reticle;
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 2.2;
    circle(ctx, x, y, 17);
    ctx.stroke();
    ctx.strokeStyle = '#ffd76a';
    line(ctx, x - 25, y, x - 9, y); line(ctx, x + 9, y, x + 25, y);
    line(ctx, x, y - 25, x, y - 9); line(ctx, x, y + 9, x, y + 25);
  }
  ctx.restore();
  rr(ctx, 0, 0, PW, PH, 18);
  ctx.strokeStyle = 'rgba(255,214,150,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

function drawMagnifier(t) {
  if (!S.mouse || S.won || SHOT === 'win') return;
  const { x, y } = S.mouse;
  let panelX = null, off = null;
  if (x >= LEFT_X && x <= LEFT_X + PW && y >= PANEL_Y && y <= PANEL_Y + PH) { panelX = LEFT_X; off = offL; }
  if (x >= RIGHT_X && x <= RIGHT_X + PW && y >= PANEL_Y && y <= PANEL_Y + PH) { panelX = RIGHT_X; off = offR; }
  if (panelX === null) return;
  const sx = x - panelX, sy = y - PANEL_Y;
  const R = 76, zoom = 1.9;
  ctx.save();
  // handle
  ctx.strokeStyle = '#8a5f36';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  line(ctx, x + R * 0.68, y + R * 0.68, x + R * 0.68 + 40, y + R * 0.68 + 40);
  ctx.strokeStyle = '#6e4a2f';
  ctx.lineWidth = 13;
  line(ctx, x + R * 0.68 + 26, y + R * 0.68 + 26, x + R * 0.68 + 42, y + R * 0.68 + 42);
  // lens
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 18;
  circle(ctx, x, y, R);
  ctx.fillStyle = '#1c1830';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.save();
  circle(ctx, x, y, R - 3);
  ctx.clip();
  ctx.drawImage(off, sx - R / zoom, sy - R / zoom, (R * 2) / zoom, (R * 2) / zoom, x - R, y - R, R * 2, R * 2);
  // markers inside the lens too
  for (const d of level().diffs) {
    if (!S.found.has(d.id)) continue;
    const lx = x + (d.x - sx) * zoom, ly = y + (d.y - sy) * zoom;
    if (Math.hypot(lx - x, ly - y) > R + 30) continue;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3.4;
    circle(ctx, lx, ly, Math.max(19, d.r * 0.72) * zoom);
    ctx.stroke();
  }
  // glass sheen
  const g = ctx.createLinearGradient(x - R, y - R, x + R * 0.4, y + R * 0.4);
  g.addColorStop(0, 'rgba(255,255,255,0.20)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.02)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  circle(ctx, x, y, R);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 6;
  circle(ctx, x, y, R);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,200,0.85)';
  ctx.lineWidth = 1.8;
  circle(ctx, x, y, R - 4.5);
  ctx.stroke();
  ctx.restore();
}

function drawHeader() {
  // title with a little lantern
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fff3da';
  ctx.font = '800 34px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'left';
  ctx.fillText('Lantern Alley', 42, 40);
  ctx.font = '600 15px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,227,180,0.85)';
  ctx.fillText('S P O T   T H E   D I F F E R E N C E', 44, 72);
  // counter pill, centre
  const total = level().diffs.length;
  const cx = W / 2;
  ctx.fillStyle = 'rgba(20,16,40,0.55)';
  rr(ctx, cx - 168, 14, 336, 66, 33);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,150,0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 31px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`${S.found.size} / ${total} found`, cx, 38);
  ctx.font = '600 14.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,243,218,0.9)';
  ctx.fillText(S.won ? 'scene complete!' : `${remaining()} still hiding`, cx, 64);
  // score + timer, right of pill
  ctx.textAlign = 'left';
  ctx.font = '700 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#fff3da';
  ctx.fillText(`⏱ ${fmtTime(S.time)}`, cx + 196, 32);
  ctx.fillText(`★ ${S.score}`, cx + 196, 60);
  ctx.font = '600 12.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,227,180,0.65)';
  if (S.bestScore > 0) ctx.fillText(`best ${S.bestScore}`, cx + 262, 60);
  ctx.restore();
  // level tabs
  const tabW = 104;
  LEVELS.forEach((lv, i) => {
    button(`level${i}`, W - 42 - (3 - i) * (tabW + 8) + 8, 22, tabW, 40,
      `${i + 1} · ${lv.name.split(' ')[0]}${S.completed[i] ? ' ✓' : ''}`,
      { active: S.level === i, font: 14.5 });
  });
  ctx.save();
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,227,180,0.75)';
  ctx.textAlign = 'right';
  ctx.fillText(`${level().name} — ${level().sub}`, W - 42, 80);
  ctx.restore();
}

function drawFooter(t) {
  const y = PANEL_Y + PH + 26;
  // progress lanterns: lit = found
  const total = level().diffs.length;
  const startX = W / 2 - (total - 1) * 27;
  for (let i = 0; i < total; i++) {
    const x = startX + i * 54;
    const lit = i < S.found.size;
    if (lit) glow(ctx, x, y + 16, 30, '#ffb84d', 0.5);
    ctx.save();
    ctx.translate(x, y + 16);
    ellipse(ctx, 0, 0, 13, 16);
    const g = ctx.createRadialGradient(-4, -6, 2, 0, 0, 19);
    if (lit) { g.addColorStop(0, '#fff3c4'); g.addColorStop(0.5, '#f2a541'); g.addColorStop(1, '#c95d2e'); }
    else { g.addColorStop(0, '#4a4468'); g.addColorStop(1, '#2e2a4a'); }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = lit ? 'rgba(140,70,20,0.6)' : 'rgba(255,227,180,0.35)';
    ctx.lineWidth = 1.3;
    for (const k of [-0.55, 0, 0.55]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.abs(k) * 13 + 1.5, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5b3418';
    rr(ctx, -5, -20, 10, 5, 2); ctx.fill();
    rr(ctx, -5, 15, 10, 5, 2); ctx.fill();
    ctx.restore();
  }
  // message line
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const age = t - S.messageAt;
  ctx.globalAlpha = age > 6 ? Math.max(0.55, 1 - (age - 6) / 4) : 1;
  ctx.font = '700 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#ffe9c0';
  ctx.fillText(S.message, W / 2, y + 58);
  ctx.globalAlpha = 1;
  ctx.font = '500 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,227,180,0.62)';
  ctx.fillText('Click a difference on either picture · move the mouse for the magnifier · arrow keys + Enter also work · H hint · R restart · M sound',
    W / 2, H - 22);
  ctx.restore();
  // action buttons, bottom corners
  button('hint', 42, y + 2, 168, 44, `💡 Hint (${S.hintsLeft})`, { disabled: S.hintsLeft <= 0 || S.won, font: 16 });
  button('restart', 222, y + 2, 132, 44, '↻ Restart', { font: 16 });
  button('sound', W - 42 - 132, y + 2, 132, 44, isMuted() ? '🔇 Sound' : '🔊 Sound', { font: 16 });
  // mistakes readout
  ctx.save();
  ctx.font = '600 14px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,227,180,0.75)';
  ctx.textAlign = 'right';
  ctx.fillText(`misses: ${S.mistakes}`, W - 42, y + 62);
  ctx.restore();
}

function drawWin(t) {
  if (!S.won) return;
  const age = t - S.wonAt;
  ctx.save();
  ctx.fillStyle = `rgba(16,12,36,${Math.min(0.62, age * 1.4)})`;
  ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2 - 8;
  const pop = age < 0.5 ? 0.82 + 0.18 * (age / 0.5) : 1;
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 34;
  ctx.fillStyle = vgrad(ctx, -168, 168, [[0, '#3a2c58'], [1, '#241c42']]);
  rr(ctx, -300, -172, 600, 344, 26);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,214,150,0.65)';
  ctx.lineWidth = 2.2;
  rr(ctx, -300, -172, 600, 344, 26);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 42px Georgia, serif';
  ctx.fillText('Scene Complete!', 0, -122);
  ctx.font = '600 17px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = 'rgba(255,243,218,0.9)';
  ctx.fillText(`${level().name} — every difference found`, 0, -84);
  // stars
  const stars = starsFor();
  for (let i = 0; i < 3; i++) {
    const sx = (i - 1) * 86, sy = -26;
    const on = i < stars && age > 0.35 + i * 0.28;
    const sc = on ? 1 + Math.max(0, 0.5 - (age - 0.35 - i * 0.28)) : 1;
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(sc, sc);
    if (on) glow(ctx, 0, 0, 52, '#ffd76a', 0.55);
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = -Math.PI / 2 + p * Math.PI / 5;
      const r = p % 2 ? 17 : 38;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      p === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = on ? '#ffd76a' : 'rgba(255,243,218,0.16)';
    ctx.fill();
    ctx.strokeStyle = on ? '#e8a13a' : 'rgba(255,227,180,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.font = '700 20px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#fff3da';
  ctx.fillText(`Time ${fmtTime(S.time)}   ·   Misses ${S.mistakes}   ·   Score ${S.score}`, 0, 44);
  ctx.restore();
  const last = S.level === LEVELS.length - 1;
  button('next', W / 2 - 252, cy + 84, 240, 54, last ? '▶ Play again' : '▶ Next scene', { active: true, font: 19 });
  button('replay', W / 2 + 12, cy + 84, 240, 54, '↻ Replay scene', { font: 19 });
}

function drawConfetti(t) {
  for (const p of S.confetti) {
    const age = t - p.at;
    if (age < 0) continue;
    const x = p.x + p.vx * age + Math.sin(age * 3 + p.rot) * 16;
    const y = p.y + p.vy * age;
    if (y > H + 30) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(p.rot + p.vr * age);
    ctx.fillStyle = p.col;
    ctx.globalAlpha = 0.92;
    rr(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSparks(t) {
  for (const s of S.sparks) {
    const age = t - s.at;
    if (age < 0 || age > s.life) continue;
    const x = s.x + s.vx * age;
    const y = s.y + s.vy * age + 130 * age * age;
    ctx.save();
    ctx.globalAlpha = 1 - age / s.life;
    ctx.fillStyle = s.col;
    circle(ctx, x, y, s.r);
    ctx.fill();
    ctx.restore();
  }
}

let frameT = 0;
function render() {
  const t = frameT;
  buttons.length = 0;
  // backdrop: deep indigo with a warm horizon glow and faint lanterns
  ctx.fillStyle = vgrad(ctx, 0, H, [[0, '#191433'], [0.55, '#2a1e4a'], [1, '#3d2450']]);
  ctx.fillRect(0, 0, W, H);
  glow(ctx, W / 2, H + 120, 720, '#c65d4e', 0.20);
  const br = rng(2024);
  for (let i = 0; i < 46; i++) {
    ctx.globalAlpha = 0.25 + br() * 0.6;
    ctx.fillStyle = '#ffe9c0';
    circle(ctx, br() * W, br() * 96, 0.9 + br() * 1.4);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const all = new Set(level().diffs.map((d) => d.id));
  drawPanel(offL, LEFT_X, new Set(), t);
  drawPanel(offR, RIGHT_X, all, t);

  // centre divider medallion
  const mx = W / 2, my = PANEL_Y + PH / 2;
  ctx.save();
  glow(ctx, mx, my, 54, '#f2a541', 0.4);
  ctx.fillStyle = vgrad(ctx, my - 30, my + 30, [[0, '#f2a541'], [1, '#e2483d']]);
  circle(ctx, mx, my, 29);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,200,0.9)';
  ctx.lineWidth = 2.4;
  circle(ctx, mx, my, 29);
  ctx.stroke();
  ctx.fillStyle = '#fff3da';
  ctx.font = '800 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('vs', mx, my + 1);
  ctx.restore();

  drawHeader();
  drawFooter(t);
  drawSparks(t);
  drawMagnifier(t);
  drawWin(t);
  drawConfetti(t);
}

/* ---------------- input ---------------- */

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener('pointermove', (e) => { S.mouse = toCanvas(e); });
canvas.addEventListener('pointerleave', () => { S.mouse = null; });
canvas.addEventListener('pointerdown', (e) => {
  unlockAudio();
  const p = toCanvas(e);
  S.mouse = p;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      handleButton(b.id);
      return;
    }
  }
  if (p.y >= PANEL_Y && p.y <= PANEL_Y + PH) {
    if (p.x >= LEFT_X && p.x <= LEFT_X + PW) guess(p.x - LEFT_X, p.y - PANEL_Y, 0);
    else if (p.x >= RIGHT_X && p.x <= RIGHT_X + PW) guess(p.x - RIGHT_X, p.y - PANEL_Y, 1);
  }
});

function handleButton(id) {
  sfxClick();
  if (id === 'hint') useHint();
  else if (id === 'restart') startLevel(S.level, true);
  else if (id === 'sound') setMuted(!isMuted());
  else if (id === 'next') startLevel((S.level + 1) % LEVELS.length, S.level !== LEVELS.length - 1);
  else if (id === 'replay') startLevel(S.level, true);
  else if (id.startsWith('level')) startLevel(Number(id.slice(5)), true);
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  unlockAudio();
  if (!S.reticle) S.reticle = { x: PW / 2, y: PH / 2 };
  const step = e.shiftKey ? 42 : 15;
  if (k === 'arrowleft' || k === 'a') S.reticle.x = Math.max(8, S.reticle.x - step);
  else if (k === 'arrowright' || k === 'd') S.reticle.x = Math.min(PW - 8, S.reticle.x + step);
  else if (k === 'arrowup' || k === 'w') S.reticle.y = Math.max(8, S.reticle.y - step);
  else if (k === 'arrowdown' || k === 's') S.reticle.y = Math.min(PH - 8, S.reticle.y + step);
  else if (k === 'enter' || k === ' ') {
    if (S.won) handleButton('next');
    else guess(S.reticle.x, S.reticle.y, 0);
  }
  else if (k === 'h') useHint();
  else if (k === 'r') startLevel(S.level, true);
  else if (k === 'm') setMuted(!isMuted());
  else if (k >= '1' && k <= '3') startLevel(Number(k) - 1, true);
});

/* ---------------- screenshot staging (?shot=...) ----------------
   Stages a real moment through the game's own guess()/winLevel() paths,
   then freezes the clock so the same frame renders every time. */

function stageShot(name) {
  const find = (ids) => ids.forEach((id) => {
    const d = level().diffs.find((x) => x.id === id);
    guess(d.x, d.y, 0);
  });
  if (name === 'cover') {
    startLevel(0);
    S.time = 74;
    find(['moon', 'big', 'cat', 'awning']);
    S.time = 96;
    S.message = 'Found it — the awning changed colour!   5 to go';
    S.messageAt = 96; S.clock = 96;
    S.mouse = { x: RIGHT_X + 359, y: PANEL_Y + 248 }; // magnifier over the sign
    frameT = 96;
  } else if (name === 'market') {
    startLevel(1);
    S.score = 1240;
    S.time = 58;
    find(['sun', 'bird', 'melons', 'flag', 'lily']);
    S.time = 83;
    S.message = 'Found it — the lotus flower closed!   5 to go';
    S.messageAt = 83; S.clock = 83;
    S.mouse = null;
    frameT = 83;
  } else if (name === 'garden') {
    startLevel(2);
    S.score = 2610;
    S.time = 41;
    find(['bell', 'crane', 'koi']);
    S.hintsLeft = 2;
    S.hint = { id: 'stone', until: 9999 };
    S.time = 67;
    S.message = 'Hint: look where the rings pulse.   6 to go';
    S.messageAt = 67; S.clock = 67;
    frameT = 67.35;
  } else if (name === 'win') {
    startLevel(0);
    S.time = 118;
    find(level().diffs.map((d) => d.id));
    S.time = 118;
    S.wonAt = 116.4;
    S.confetti.forEach((p) => { p.at = 116.4; });
    frameT = 118;
  }
  S.clock = frameT;
  S.shake = 0;
  S.misses = [];
  S.pops = S.pops.map((p) => ({ ...p, at: frameT - 9 }));
  S.sparks = [];
}

/* ---------------- main loop ---------------- */

startLevel(0);
if (SHOT) {
  stageShot(SHOT);
  render();
} else {
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (S.playing && !S.won) S.time += dt;
    S.clock += dt;
    frameT = S.clock;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 2.6);
    S.sparks = S.sparks.filter((s) => frameT - s.at < s.life);
    S.misses = S.misses.filter((m) => frameT - m.at < 1);
    render();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

window.__game = { S, guess, startLevel, useHint, LEVELS };
