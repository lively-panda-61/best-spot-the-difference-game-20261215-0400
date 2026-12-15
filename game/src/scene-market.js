// Scene 2 — Night Market of Paper Moons (medium, 8 differences).

import {
  PANEL_W, PANEL_H, verticalGradient, circle, ellipse, roundedRect, polygon,
  strokePath, star, starField, paperLantern, litWindow, seededRandom,
} from './drawing-helpers.js';

function stripedAwning(ctx, x, y, w, colors) {
  const stripeW = w / 8;
  for (let i = 0; i < 8; i++) {
    polygon(ctx, [
      [x + i * stripeW, y], [x + (i + 1) * stripeW, y],
      [x + (i + 1) * stripeW - 4, y + 30], [x + i * stripeW + 4, y + 30],
    ], colors[i % colors.length]);
    circle(ctx, x + i * stripeW + stripeW / 2, y + 30, stripeW / 2 - 2, colors[i % colors.length]);
  }
}

function fruitCrate(ctx, x, y, fruit, leaf) {
  roundedRect(ctx, x, y + 18, 74, 30, 3, '#8a6238');
  strokePath(ctx, [[x, y + 30], [x + 74, y + 30]], '#6e4c2a', 3);
  const spots = [[12, 16], [30, 10], [48, 16], [62, 12], [21, 24], [40, 22], [56, 25]];
  for (const [dx, dy] of spots) {
    circle(ctx, x + dx, y + dy, 10, fruit);
    ellipse(ctx, x + dx + 4, y + dy - 9, 5, 3, leaf, -0.6);
  }
}

export function drawMarket(ctx, altered) {
  const has = (id) => altered.has(id);

  // Deep night sky, rooftops behind the stalls.
  ctx.fillStyle = verticalGradient(ctx, [[0, '#141b3d'], [0.55, '#2c2350'], [1, '#4a2c52']]);
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  starField(ctx, 2202, 90, 170);
  circle(ctx, 66, 54, 22, '#f2e3b8');
  circle(ctx, 76, 47, 19, '#1a2148');
  polygon(ctx, [[0, 210], [0, 120], [70, 92], [140, 120], [140, 210]], '#232048');
  polygon(ctx, [[452, 210], [452, 108], [526, 80], [600, 108], [600, 210]], '#262152');
  litWindow(ctx, 34, 140, 14, 18, true);
  litWindow(ctx, 84, 132, 14, 18, false);
  litWindow(ctx, 492, 128, 14, 18, true);
  litWindow(ctx, 540, 140, 14, 18, true);

  // Moon-gate arch in the middle distance.
  ctx.beginPath();
  ctx.arc(300, 252, 86, Math.PI, 0);
  ctx.arc(300, 252, 62, 0, Math.PI, true);
  ctx.closePath();
  ctx.fillStyle = '#3d3468';
  ctx.fill();
  roundedRect(ctx, 206, 246, 16, 120, 4, '#3d3468');
  roundedRect(ctx, 378, 246, 16, 120, 4, '#3d3468');

  // Cobblestone ground with warm light pools.
  ctx.fillStyle = verticalGradient(ctx, [[0, '#4a3560'], [1, '#2c2144']], PANEL_H);
  ctx.fillRect(0, 366, PANEL_W, PANEL_H - 366);
  const cobbles = seededRandom(55);
  for (let i = 0; i < 70; i++) {
    ctx.globalAlpha = 0.12 + cobbles() * 0.2;
    ellipse(ctx, cobbles() * PANEL_W, 374 + cobbles() * 80, 14 + cobbles() * 18, 5 + cobbles() * 5, '#c9b8e8');
  }
  ctx.globalAlpha = 1;
  ellipse(ctx, 140, 420, 110, 20, 'rgba(255,180,90,0.16)');
  ellipse(ctx, 460, 420, 110, 20, 'rgba(255,150,120,0.14)');

  // Left stall: its awning stripes turn teal in the twin.
  roundedRect(ctx, 36, 196, 168, 176, 6, '#5d3a4a');
  roundedRect(ctx, 48, 224, 144, 92, 4, '#2e2138');
  stripedAwning(ctx, 28, 162, 184, has('awning-stripes') ? ['#2a9d8f', '#e9f5ec'] : ['#c94f42', '#f5eedd']);
  strokePath(ctx, [[44, 196], [44, 372]], '#4a3226', 7);
  strokePath(ctx, [[196, 196], [196, 372]], '#4a3226', 7);
  roundedRect(ctx, 36, 316, 168, 14, 4, '#7a4a34');
  // Hanging dried herbs and jars inside the left stall.
  for (const hx of [76, 116, 156]) {
    strokePath(ctx, [[hx, 228], [hx, 248]], '#8a9a5b', 3);
    ellipse(ctx, hx, 262, 11, 17, '#6e8c4a');
    ellipse(ctx, hx - 7, 254, 7, 12, '#84a85c');
  }
  for (const [jx, jc] of [[66, '#e0a458'], [96, '#c94f6b'], [126, '#7fb069'], [156, '#5d8ec9']]) {
    roundedRect(ctx, jx, 288, 20, 28, 5, jc);
    roundedRect(ctx, jx + 3, 282, 14, 7, 3, '#4a3226');
  }

  // Right stall with bolts of cloth.
  roundedRect(ctx, 396, 196, 168, 176, 6, '#4a3a5d');
  roundedRect(ctx, 408, 224, 144, 92, 4, '#241d36');
  stripedAwning(ctx, 388, 162, 184, ['#7a4a8c', '#f2d8e8']);
  strokePath(ctx, [[404, 196], [404, 372]], '#4a3226', 7);
  strokePath(ctx, [[556, 196], [556, 372]], '#4a3226', 7);
  roundedRect(ctx, 396, 316, 168, 14, 4, '#7a4a34');
  const cloth = ['#e76f51', '#f4a261', '#e9c46a', '#2a9d8f', '#5d8ec9'];
  cloth.forEach((c, i) => {
    roundedRect(ctx, 420 + i * 26, 236, 20, 76, 6, c);
    ctx.globalAlpha = 0.25;
    roundedRect(ctx, 420 + i * 26, 236, 7, 76, 3, '#ffffff');
    ctx.globalAlpha = 1;
  });

  // Cat asleep on the right stall roof; gone in the twin.
  if (!has('roof-cat')) {
    ellipse(ctx, 512, 158, 26, 13, '#e08a4a');
    circle(ctx, 490, 150, 12, '#e89a58');
    polygon(ctx, [[482, 142], [486, 130], [492, 140]], '#e89a58');
    polygon(ctx, [[494, 140], [500, 130], [502, 142]], '#e89a58');
    ctx.beginPath();
    ctx.arc(536, 152, 12, -0.4, 2.4);
    ctx.strokeStyle = '#e08a4a';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.stroke();
    circle(ctx, 486, 150, 2.2, '#3a2410');
    strokePath(ctx, [[504, 148], [506, 160]], '#b86a34', 3);
    strokePath(ctx, [[518, 147], [520, 160]], '#b86a34', 3);
  }

  // Centre tea sign: TEA in the original, PEA in the twin.
  roundedRect(ctx, 252, 92, 96, 52, 8, '#f5eedd');
  roundedRect(ctx, 258, 98, 84, 40, 6, '#8c3a34');
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(has('tea-sign') ? 'PEA' : 'TEA', 300, 119);
  strokePath(ctx, [[268, 92], [258, 66]], '#4a3226', 3);
  strokePath(ctx, [[332, 92], [342, 66]], '#4a3226', 3);

  // Paper-moon lanterns on two strings; one turns star-shaped, one vanishes.
  const stringLanterns = [
    { x: 120, y: 84, c: '#ffd166' }, { x: 196, y: 66, c: '#ff8f6b' },
    { x: 404, y: 66, c: '#8ad0ff' }, { x: 452, y: 96, c: '#ff6b8a' },
  ];
  ctx.beginPath();
  ctx.moveTo(40, 58);
  ctx.quadraticCurveTo(300, 118, 560, 52);
  ctx.strokeStyle = 'rgba(16,14,36,0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (const l of stringLanterns) {
    strokePath(ctx, [[l.x, l.y - 22], [l.x, l.y - 12]], 'rgba(16,14,36,0.85)', 2);
    if (l.x === 452 && has('star-lantern')) {
      const glow = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, 46);
      glow.addColorStop(0, 'rgba(255,140,170,0.45)');
      glow.addColorStop(1, 'rgba(255,140,170,0)');
      circle(ctx, l.x, l.y, 46, glow);
      star(ctx, l.x, l.y, 22, 10, 5, '#ff6b8a');
    } else {
      paperLantern(ctx, l.x, l.y, 16, l.c, 'rgba(90,50,30,0.5)');
    }
  }
  // The lantern that vanishes hangs over the arch's left post.
  if (!has('arch-lantern')) {
    strokePath(ctx, [[250, 168], [250, 180]], 'rgba(16,14,36,0.85)', 2);
    paperLantern(ctx, 250, 196, 15, '#b8e986', 'rgba(60,90,40,0.5)');
  }
  paperLantern(ctx, 350, 196, 15, '#ffd166', 'rgba(120,70,20,0.5)');

  // Bunting strung between the stalls over the arch.
  ctx.beginPath();
  ctx.moveTo(204, 222);
  ctx.quadraticCurveTo(300, 262, 396, 222);
  ctx.strokeStyle = 'rgba(16,14,36,0.8)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  const flagColors = ['#e76f51', '#e9c46a', '#2a9d8f', '#ff8fb8', '#8ad0ff'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const fx = 204 + t * 192;
    const fy = (1 - t) * (1 - t) * 222 + 2 * (1 - t) * t * 262 + t * t * 222;
    polygon(ctx, [[fx - 9, fy], [fx + 9, fy], [fx, fy + 20]], flagColors[i % flagColors.length]);
  }

  // Fruit crates in front of the left stall; oranges become plums in the twin.
  fruitCrate(ctx, 52, 338, has('fruit-crate') ? '#7a4a8c' : '#f08c3a', '#6e8c4a');
  fruitCrate(ctx, 140, 352, '#c94f42', '#84a85c');

  // Parasol over the right crates; its canopy changes colour.
  strokePath(ctx, [[520, 430], [520, 344]], '#4a3226', 5);
  const canopy = has('parasol-colour') ? '#2a9d8f' : '#e76f51';
  for (let i = 0; i < 6; i++) {
    const a0 = Math.PI + (i * Math.PI) / 6;
    const a1 = Math.PI + ((i + 1) * Math.PI) / 6;
    polygon(ctx, [[520, 344],
      [520 + Math.cos(a0) * 58, 344 + Math.sin(a0) * 34],
      [520 + Math.cos(a1) * 58, 344 + Math.sin(a1) * 34]],
    i % 2 ? canopy : '#f5eedd');
  }
  circle(ctx, 520, 340, 5, '#d9a441');
  fruitCrate(ctx, 452, 388, '#e9c46a', '#6e8c4a');

  // Stacked bowls centre-front; the middle bowl changes colour.
  const bowls = ['#5d8ec9', has('bowl-stack') ? '#e76f51' : '#7fb069', '#e9c46a'];
  bowls.forEach((c, i) => {
    const y = 424 - i * 17;
    ctx.beginPath();
    ctx.arc(360, y, 30 - i * 4, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = c;
    ctx.fill();
    ellipse(ctx, 360, y, 30 - i * 4, 5, 'rgba(255,255,255,0.35)');
  });
  // Steam curls from a teapot beside the bowls.
  ellipse(ctx, 292, 424, 24, 17, '#8c5a6b');
  polygon(ctx, [[312, 418], [330, 408], [314, 428]], '#8c5a6b');
  circle(ctx, 292, 406, 6, '#6e4353');
  ctx.beginPath();
  ctx.arc(288, 388, 8, Math.PI * 0.2, Math.PI * 1.4);
  ctx.arc(298, 372, 7, Math.PI * 1.1, Math.PI * 2.2);
  ctx.strokeStyle = 'rgba(240,240,255,0.65)';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.stroke();
}
