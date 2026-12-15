// Scene 3 — The Clockwork Garden (hard, 9 differences).

import {
  PANEL_W, PANEL_H, verticalGradient, circle, ellipse, roundedRect, polygon,
  strokePath, star, cloud, paperLantern, seededRandom,
} from './drawing-helpers.js';

function gear(ctx, cx, cy, r, teeth, body, hub, missingTooth = -1) {
  ctx.fillStyle = body;
  for (let i = 0; i < teeth; i++) {
    if (i === missingTooth) continue;
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillRect(r * 0.82, -r * 0.14, r * 0.34, r * 0.28);
    ctx.restore();
  }
  circle(ctx, cx, cy, r * 0.92, body);
  circle(ctx, cx, cy, r * 0.58, hub);
  circle(ctx, cx, cy, r * 0.2, body);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.4;
    circle(ctx, cx + Math.cos(a) * r * 0.39, cy + Math.sin(a) * r * 0.39, r * 0.11, body);
  }
}

function flowerPatch(ctx, x, y, petal, seed) {
  const rand = seededRandom(seed);
  for (let i = 0; i < 14; i++) {
    const fx = x + (rand() - 0.5) * 96;
    const fy = y + (rand() - 0.5) * 34;
    strokePath(ctx, [[fx, fy + 12], [fx, fy]], '#3f7a44', 2.4);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.4, petal);
    }
    circle(ctx, fx, fy, 3.4, '#ffe9a8');
  }
}

export function drawGarden(ctx, altered) {
  const has = (id) => altered.has(id);

  // Morning sky with brass gears turning far behind the garden.
  ctx.fillStyle = verticalGradient(ctx, [[0, '#8fd0e8'], [0.5, '#cfecc9'], [1, '#f7ecc8']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  circle(ctx, 548, 52, 26, '#ffe9a8');
  cloud(ctx, 210, 52, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 420, 34, 0.7, 'rgba(255,255,255,0.85)');
  gear(ctx, 470, 95, 44, 10, '#c9973f', '#a87c2e', has('gear-tooth') ? 2 : -1);
  gear(ctx, 398, 62, 26, 8, '#b8c4cc', '#93a5b0');
  gear(ctx, 540, 168, 30, 9, '#d9b45c', '#b8943e');

  // Clock tower left; its hands tell a different time in the twin.
  roundedRect(ctx, 66, 148, 88, 196, 6, '#e8dcc4');
  roundedRect(ctx, 66, 148, 88, 196, 6, 'rgba(160,120,70,0.18)');
  for (let i = 0; i < 5; i++) strokePath(ctx, [[70, 196 + i * 34], [150, 196 + i * 34]], 'rgba(140,105,60,0.35)', 3);
  polygon(ctx, [[56, 150], [164, 150], [110, 92]], '#7a4a8c');
  circle(ctx, 110, 92, 7, '#d9a441');
  circle(ctx, 110, 190, 34, '#fdf6e0');
  ctx.beginPath();
  ctx.arc(110, 190, 34, 0, Math.PI * 2);
  ctx.strokeStyle = '#8c6238';
  ctx.lineWidth = 6;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, 110 + Math.cos(a) * 27, 190 + Math.sin(a) * 27, i % 3 === 0 ? 3 : 1.8, '#8c6238');
  }
  const minute = has('clock-hands') ? 2.5 : 0.9; // radians-ish hand angles
  const hour = has('clock-hands') ? 5.4 : 3.9;
  strokePath(ctx, [[110, 190], [110 + Math.cos(minute) * 25, 190 + Math.sin(minute) * 25]], '#4a3226', 4);
  strokePath(ctx, [[110, 190], [110 + Math.cos(hour) * 17, 190 + Math.sin(hour) * 17]], '#4a3226', 5.5);
  circle(ctx, 110, 190, 4, '#c94f42');
  roundedRect(ctx, 94, 282, 32, 62, 14, '#7a4a34');
  circle(ctx, 118, 314, 3.4, '#ffd98a');

  // Hedges and lawn.
  ctx.fillStyle = verticalGradient(ctx, [[0, '#7fb069'], [1, '#4a7a4e']], PANEL_H);
  ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
  ellipse(ctx, 300, 452, 330, 42, '#5d9455');
  roundedRect(ctx, 0, 308, 600, 34, 16, '#4a7a4e');
  const hedgeDots = seededRandom(31);
  for (let i = 0; i < 90; i++) {
    ctx.globalAlpha = 0.25 + hedgeDots() * 0.4;
    circle(ctx, hedgeDots() * PANEL_W, 312 + hedgeDots() * 26, 3 + hedgeDots() * 5, '#8fce7a');
  }
  ctx.globalAlpha = 1;

  // Stone path to the fountain.
  polygon(ctx, [[268, 460], [332, 460], [316, 366], [284, 366]], '#e3d3ae');
  for (let i = 0; i < 4; i++) {
    ellipse(ctx, 300, 386 + i * 20, 20 + i * 5, 6, 'rgba(160,130,80,0.4)');
  }

  // Fountain centre; in the twin its top jet falls short.
  ellipse(ctx, 300, 356, 78, 17, '#9db8c4');
  ellipse(ctx, 300, 350, 78, 17, '#cfe8f2');
  ellipse(ctx, 300, 350, 62, 12, '#8fd0e8');
  roundedRect(ctx, 290, 292, 20, 58, 6, '#b8cdd6');
  ellipse(ctx, 300, 294, 34, 9, '#cfe8f2');
  roundedRect(ctx, 295, 262, 10, 32, 4, '#b8cdd6');
  circle(ctx, 300, 256, 9, '#d9b45c');
  const jetTop = has('fountain-jet') ? 232 : 206;
  ctx.strokeStyle = 'rgba(140,205,240,0.9)';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const dir of [-1, 0, 1]) {
    ctx.beginPath();
    ctx.moveTo(300, 250);
    ctx.quadraticCurveTo(300 + dir * 30, jetTop, 300 + dir * 52, 292);
    ctx.stroke();
  }
  for (const [dx, dy] of [[-52, 300], [52, 300], [-30, 238], [30, 238], [0, 222]]) {
    if (has('fountain-jet') && dy < 240) continue;
    circle(ctx, 300 + dx, dy, 3.4, '#bfe6f7');
  }

  // Hedge arch over the path behind the fountain, lantern at its crown.
  ctx.beginPath();
  ctx.arc(300, 300, 104, Math.PI, 0);
  ctx.arc(300, 300, 82, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = '#55854f';
  ctx.fill();
  const archDots = seededRandom(97);
  for (let i = 0; i < 60; i++) {
    const a = Math.PI + archDots() * Math.PI;
    const r = 84 + archDots() * 18;
    ctx.globalAlpha = 0.3 + archDots() * 0.45;
    circle(ctx, 300 + Math.cos(a) * r, 300 + Math.sin(a) * r, 4 + archDots() * 5, '#8fce7a');
  }
  ctx.globalAlpha = 1;
  if (!has('arch-lantern')) {
    strokePath(ctx, [[300, 198], [300, 212]], '#4a3226', 2.6);
    paperLantern(ctx, 300, 226, 13, '#ffd166', 'rgba(120,70,20,0.5)');
  }

  // Topiary left: a sphere in the original, a cone in the twin.
  roundedRect(ctx, 66, 368, 48, 34, 5, '#a85f45');
  roundedRect(ctx, 60, 360, 60, 12, 4, '#8c4a3a');
  if (has('topiary-shape')) {
    polygon(ctx, [[52, 362], [128, 362], [90, 252]], '#4a8c4e');
    polygon(ctx, [[68, 330], [112, 330], [90, 268]], '#5da862');
  } else {
    circle(ctx, 90, 306, 46, '#4a8c4e');
    circle(ctx, 72, 288, 26, '#5da862');
    circle(ctx, 108, 292, 22, '#67b56e');
  }
  star(ctx, 90, 252, 11, 5, 5, '#ffd166');

  // Butterfly; its wings turn violet in the twin.
  const wing = has('butterfly-wings') ? '#9b6dd6' : '#f2994a';
  ellipse(ctx, 384, 168, 15, 10, wing, -0.6);
  ellipse(ctx, 406, 168, 15, 10, wing, 0.6);
  ellipse(ctx, 386, 184, 11, 8, wing, 0.5);
  ellipse(ctx, 404, 184, 11, 8, wing, -0.5);
  ellipse(ctx, 395, 176, 4, 13, '#4a3226');
  strokePath(ctx, [[395, 164], [384, 150]], '#4a3226', 2);
  strokePath(ctx, [[395, 164], [406, 150]], '#4a3226', 2);
  circle(ctx, 384, 150, 3, '#4a3226');
  circle(ctx, 406, 150, 3, '#4a3226');
  // A second, smaller butterfly that never changes.
  ellipse(ctx, 196, 150, 10, 7, '#8ad0ff', -0.6);
  ellipse(ctx, 212, 150, 10, 7, '#8ad0ff', 0.6);
  ellipse(ctx, 204, 156, 3, 9, '#4a3226');

  // Flower beds; the left bed blooms pink instead of coral in the twin.
  ellipse(ctx, 190, 416, 84, 24, '#6e4c2a');
  flowerPatch(ctx, 190, 404, has('flower-bed') ? '#ff8fb8' : '#ff7a59', 1234);
  ellipse(ctx, 452, 430, 66, 20, '#6e4c2a');
  flowerPatch(ctx, 452, 420, '#b8a9e8', 5678);

  // Brass gardener robot right; it loses its hat in the twin.
  ellipse(ctx, 500, 428, 40, 9, 'rgba(40,70,40,0.35)');
  roundedRect(ctx, 478, 356, 44, 52, 10, '#c9973f');
  roundedRect(ctx, 486, 366, 28, 22, 5, '#8fd0e8');
  circle(ctx, 500, 377, 6, '#e76f51');
  strokePath(ctx, [[478, 368], [452, 396]], '#a87c2e', 9);
  strokePath(ctx, [[522, 368], [544, 392]], '#a87c2e', 9);
  circle(ctx, 450, 398, 8, '#8c6238');
  circle(ctx, 546, 394, 8, '#8c6238');
  roundedRect(ctx, 484, 408, 12, 18, 4, '#8c6238');
  roundedRect(ctx, 504, 408, 12, 18, 4, '#8c6238');
  circle(ctx, 500, 330, 24, '#d9b45c');
  circle(ctx, 491, 328, 5, '#2c3550');
  circle(ctx, 509, 328, 5, '#2c3550');
  circle(ctx, 492, 326, 1.8, '#ffffff');
  circle(ctx, 510, 326, 1.8, '#ffffff');
  ctx.beginPath();
  ctx.arc(500, 338, 9, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.strokeStyle = '#7a5a24';
  ctx.lineWidth = 3;
  ctx.stroke();
  circle(ctx, 478, 332, 6, '#c9973f');
  circle(ctx, 522, 332, 6, '#c9973f');
  if (!has('robot-hat')) {
    ellipse(ctx, 500, 310, 30, 8, '#7a4a8c');
    roundedRect(ctx, 482, 282, 36, 30, 6, '#8c5aa8');
    roundedRect(ctx, 482, 302, 36, 8, 3, '#ffd166');
  } else {
    strokePath(ctx, [[500, 306], [500, 288]], '#8c6238', 4);
    circle(ctx, 500, 284, 6, '#e76f51');
  }

  // Watering can by the path; gone in the twin.
  if (!has('watering-can')) {
    roundedRect(ctx, 398, 398, 40, 30, 7, '#5d8ec9');
    polygon(ctx, [[398, 404], [372, 390], [378, 382], [398, 394]], '#4a76ad');
    circle(ctx, 374, 386, 7, '#4a76ad');
    ctx.beginPath();
    ctx.arc(418, 396, 15, Math.PI, 0);
    ctx.strokeStyle = '#4a76ad';
    ctx.lineWidth = 5;
    ctx.stroke();
  }
}
