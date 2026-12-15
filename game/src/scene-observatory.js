// Scene 4 — Observatory Above the Clouds (expert, 10 differences).

import {
  PANEL_W, PANEL_H, verticalGradient, circle, ellipse, roundedRect, polygon,
  strokePath, star, starField, pineTree, litWindow, seededRandom,
} from './drawing-helpers.js';

export function drawObservatory(ctx, altered) {
  const has = (id) => altered.has(id);

  // Night sky with aurora ribbons; the top ribbon turns rose in the twin.
  ctx.fillStyle = verticalGradient(ctx, [[0, '#0b1030'], [0.6, '#1c2450'], [1, '#33406e']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  starField(ctx, 4404, 150, 300);
  const aurora = (baseY, color, phase) => {
    ctx.beginPath();
    ctx.moveTo(-10, baseY);
    for (let x = 0; x <= PANEL_W + 10; x += 30) {
      ctx.lineTo(x, baseY + Math.sin(x / 90 + phase) * 22);
    }
    for (let x = PANEL_W + 10; x >= -10; x -= 30) {
      ctx.lineTo(x, baseY + 44 + Math.sin(x / 90 + phase + 0.7) * 22);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };
  aurora(58, has('aurora-ribbon') ? 'rgba(255,120,170,0.42)' : 'rgba(90,230,180,0.40)', 0.4);
  aurora(96, 'rgba(110,160,255,0.30)', 2.1);
  aurora(130, 'rgba(160,110,255,0.14)', 4.0);

  // Ringed planet; its ring tilts the other way in the twin.
  const planetGlow = ctx.createRadialGradient(470, 90, 6, 470, 90, 78);
  planetGlow.addColorStop(0, 'rgba(255,210,160,0.4)');
  planetGlow.addColorStop(1, 'rgba(255,210,160,0)');
  circle(ctx, 470, 90, 78, planetGlow);
  const tilt = has('planet-ring') ? 0.42 : -0.32;
  ctx.save();
  ctx.translate(470, 90);
  ctx.rotate(tilt);
  ellipse(ctx, 0, 0, 62, 15, 'rgba(233,201,140,0.0)');
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 15, 0, Math.PI, Math.PI * 2);
  ctx.strokeStyle = '#e9c98c';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.restore();
  circle(ctx, 470, 90, 34, '#e8a87c');
  ctx.save();
  ctx.beginPath();
  ctx.arc(470, 90, 34, 0, Math.PI * 2);
  ctx.clip();
  roundedRect(ctx, 436, 72, 68, 10, 5, '#d98e63');
  roundedRect(ctx, 436, 92, 68, 9, 4, '#f2c49b');
  roundedRect(ctx, 436, 108, 68, 8, 4, '#d98e63');
  ellipse(ctx, 486, 84, 12, 7, '#c96f4a');
  ctx.restore();
  ctx.save();
  ctx.translate(470, 90);
  ctx.rotate(tilt);
  ctx.beginPath();
  ctx.ellipse(0, 0, 62, 15, 0, 0, Math.PI);
  ctx.strokeStyle = '#f2d8a8';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.restore();
  // The planet's little moon drifts to the other side in the twin.
  const moonX = has('planet-moon') ? 545 : 545;
  const moonY = has('planet-moon') ? 196 : 172;
  circle(ctx, moonX, moonY, 13, '#cfd8e8');
  circle(ctx, moonX - 4, moonY - 3, 3.4, '#aebad2');
  circle(ctx, moonX + 5, moonY + 5, 2.6, '#aebad2');

  // Comet; its tail is clipped short in the twin.
  const tailLen = has('comet-tail') ? 44 : 96;
  const tail = ctx.createLinearGradient(300, 70, 300 - tailLen, 70 - tailLen * 0.45);
  tail.addColorStop(0, 'rgba(190,235,255,0.95)');
  tail.addColorStop(1, 'rgba(190,235,255,0)');
  polygon(ctx, [[300, 62], [300 - tailLen, 66 - tailLen * 0.45], [296, 80]], tail);
  circle(ctx, 300, 70, 11, '#eaf7ff');
  circle(ctx, 300, 70, 6, '#ffffff');

  // Constellation of the Kite; one star is missing in the twin.
  const kite = [[352, 150], [385, 165], [420, 148], [398, 196], [368, 196]];
  strokePath(ctx, [kite[0], kite[1], kite[2]], 'rgba(180,205,255,0.55)', 1.8);
  strokePath(ctx, [kite[1], kite[3], kite[4], kite[0]], 'rgba(180,205,255,0.55)', 1.8);
  kite.forEach(([x, y], i) => {
    if (i === 1 && has('kite-star')) return;
    star(ctx, x, y, 8, 3.4, 4, '#ffe9a8');
  });

  // Snowy ridge and pine forest.
  polygon(ctx, [[0, 360], [0, 300], [120, 262], [250, 306], [380, 272], [600, 330], [600, 360]], '#46538a');
  polygon(ctx, [[96, 272], [120, 262], [146, 274], [128, 282], [112, 276]], '#eef6ff');
  polygon(ctx, [[356, 282], [380, 272], [404, 284], [386, 292], [370, 286]], '#eef6ff');
  ctx.fillStyle = verticalGradient(ctx, [[0, '#dfeaf8'], [1, '#aebfe0']], PANEL_H);
  ctx.fillRect(0, 356, PANEL_W, PANEL_H - 356);
  const drifts = seededRandom(64);
  for (let i = 0; i < 26; i++) {
    ctx.globalAlpha = 0.25 + drifts() * 0.35;
    ellipse(ctx, drifts() * PANEL_W, 368 + drifts() * 84, 26 + drifts() * 40, 6 + drifts() * 7, '#ffffff');
  }
  ctx.globalAlpha = 1;
  pineTree(ctx, 262, 392, 96, ['#2c5d50', '#35705e', '#2c5d50'], true);
  pineTree(ctx, 300, 404, 76, ['#35705e', '#2c5d50', '#3d7d66'], true);
  pineTree(ctx, 566, 400, 104, ['#2c5d50', '#35705e', '#2c5d50'], true);
  // The pine that vanishes in the twin.
  if (!has('missing-pine')) pineTree(ctx, 520, 396, 88, ['#35705e', '#2c5d50', '#3d7d66'], true);
  pineTree(ctx, 36, 414, 84, ['#2c5d50', '#35705e', '#2c5d50'], true);

  // Observatory dome left, flag on top changes colour in the twin.
  roundedRect(ctx, 52, 300, 118, 96, 8, '#8d99b8');
  roundedRect(ctx, 52, 300, 118, 18, 8, '#7482a6');
  for (let i = 0; i < 4; i++) strokePath(ctx, [[58, 332 + i * 16], [164, 332 + i * 16]], 'rgba(70,82,120,0.4)', 3);
  ctx.beginPath();
  ctx.arc(111, 302, 62, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#c8d2e8';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(111, 302, 62, Math.PI, 0);
  ctx.strokeStyle = '#93a3c4';
  ctx.lineWidth = 4;
  ctx.stroke();
  // Dome slit, open toward the telescope.
  polygon(ctx, [[128, 244], [146, 250], [128, 302], [114, 302]], '#2c3550');
  strokePath(ctx, [[111, 240], [111, 206]], '#5d6b8c', 4);
  polygon(ctx, [[111, 206], [140, 214], [111, 224]], has('dome-flag') ? '#2a9d8f' : '#e76f51');
  litWindow(ctx, 66, 330, 18, 24, true);
  litWindow(ctx, 97, 330, 18, 24, !has('dome-window')); // planted window, centred ~106,342
  roundedRect(ctx, 132, 346, 26, 50, 10, '#5d4a3a');
  circle(ctx, 150, 372, 3.2, '#ffd98a');

  // Telescope on its tripod; the lens glow turns amber in the twin.
  strokePath(ctx, [[210, 300], [182, 368]], '#4a3a2c', 7);
  strokePath(ctx, [[210, 300], [238, 368]], '#4a3a2c', 7);
  strokePath(ctx, [[210, 300], [210, 370]], '#5d4a3a', 7);
  ctx.save();
  ctx.translate(210, 286);
  ctx.rotate(-0.62);
  roundedRect(ctx, -16, -78, 32, 96, 12, '#7a4a8c');
  roundedRect(ctx, -16, -78, 32, 20, 9, '#5d3670');
  roundedRect(ctx, -11, 12, 22, 26, 7, '#d9b45c');
  const lens = has('telescope-lens') ? '#ffb35c' : '#8ad0ff';
  ellipse(ctx, 0, -78, 15, 7, lens);
  ctx.restore();
  const lensGlow = ctx.createRadialGradient(255, 222, 2, 255, 222, 40);
  lensGlow.addColorStop(0, has('telescope-lens') ? 'rgba(255,180,90,0.55)' : 'rgba(140,210,255,0.55)');
  lensGlow.addColorStop(1, 'rgba(140,210,255,0)');
  circle(ctx, 255, 222, 40, lensGlow);

  // Astronomer's cabin right of centre; its chimney smoke curls the other way.
  roundedRect(ctx, 330, 352, 92, 58, 6, '#6e4c3a');
  polygon(ctx, [[322, 356], [430, 356], [376, 316]], '#4a3226');
  polygon(ctx, [[338, 344], [414, 344], [376, 316]], '#eef6ff');
  roundedRect(ctx, 398, 322, 16, 30, 3, '#8d99b8');
  litWindow(ctx, 346, 368, 20, 24, true);
  roundedRect(ctx, 384, 372, 24, 38, 8, '#4a3226');
  const smokeDir = has('chimney-smoke') ? -1 : 1;
  ctx.strokeStyle = 'rgba(235,242,255,0.8)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(406 + smokeDir * 8, 306, 10, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(406 + smokeDir * 24, 282, 13, Math.PI * 1.1, Math.PI * 2.3);
  ctx.stroke();
  circle(ctx, 406 + smokeDir * 38, 256, 9, 'rgba(235,242,255,0.55)');

  // Footprints in the snow between dome and cabin.
  const steps = seededRandom(18);
  for (let i = 0; i < 9; i++) {
    const x = 196 + i * 16;
    const y = 416 + Math.sin(i * 1.4) * 7 + steps() * 3;
    ellipse(ctx, x, y, 6, 3.4, 'rgba(120,140,190,0.55)', 0.3);
  }
}
