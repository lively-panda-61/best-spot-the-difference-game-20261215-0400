// Scene 1 — Lantern Harbor at Dusk (easy, 7 differences).
// drawHarbor(ctx, altered) paints one panel; `altered` is the set of
// difference ids this panel carries (empty for the original, all for the twin).

import {
  PANEL_W, PANEL_H, verticalGradient, circle, ellipse, roundedRect, polygon,
  strokePath, star, starField, cloud, paperLantern, litWindow, seededRandom,
} from './drawing-helpers.js';

export function drawHarbor(ctx, altered) {
  const has = (id) => altered.has(id);

  // Dusk sky over the water.
  ctx.fillStyle = verticalGradient(ctx, [
    [0, '#1d2a5e'], [0.45, '#5a3d7a'], [0.72, '#c95f4e'], [0.86, '#f2a65a'],
  ]);
  ctx.fillRect(0, 0, PANEL_W, 318);
  starField(ctx, 1101, 70, 150);
  cloud(ctx, 150, 62, 1.1, 'rgba(70,52,110,0.85)');
  cloud(ctx, 360, 44, 0.85, 'rgba(84,60,122,0.8)');
  cloud(ctx, 545, 150, 0.9, 'rgba(120,70,100,0.75)');

  // The moon: full in the original, a crescent in the twin.
  const moonGlow = ctx.createRadialGradient(505, 72, 8, 505, 72, 84);
  moonGlow.addColorStop(0, 'rgba(255,240,200,0.5)');
  moonGlow.addColorStop(1, 'rgba(255,240,200,0)');
  circle(ctx, 505, 72, 84, moonGlow);
  circle(ctx, 505, 72, 30, '#f7e8bd');
  circle(ctx, 494, 62, 6, '#e8d5a4');
  circle(ctx, 514, 84, 4.5, '#e8d5a4');
  if (has('moon-phase')) circle(ctx, 521, 63, 26, '#2a3468');

  // Far headland and the sea.
  polygon(ctx, [[0, 318], [0, 268], [90, 238], [190, 272], [270, 318]], '#33355e');
  polygon(ctx, [[600, 318], [600, 282], [520, 252], [440, 288], [400, 318]], '#3a3763');
  ctx.fillStyle = verticalGradient(ctx, [[0, '#e8845c'], [0.25, '#7a4a72'], [1, '#232c5c']], PANEL_H);
  ctx.fillRect(0, 318, PANEL_W, PANEL_H - 318);
  const shimmer = seededRandom(77);
  for (let i = 0; i < 46; i++) {
    const y = 326 + shimmer() * 96;
    const x = shimmer() * PANEL_W;
    const w = 12 + shimmer() * 42;
    ctx.globalAlpha = 0.16 + shimmer() * 0.3;
    roundedRect(ctx, x, y, w, 2.6, 1.3, y < 356 ? '#ffc98a' : '#9fb4e8');
  }
  ctx.globalAlpha = 1;
  // Moonlight path on the water.
  for (let i = 0; i < 9; i++) {
    ctx.globalAlpha = 0.35 - i * 0.03;
    roundedRect(ctx, 478 + (i % 3) * 14 - i * 2, 326 + i * 11, 44 - i * 2, 3, 1.5, '#ffe9b8');
  }
  ctx.globalAlpha = 1;

  // Lighthouse on its rocks, lamp gold in the original, teal in the twin.
  polygon(ctx, [[38, 336], [70, 300], [118, 300], [150, 336], [132, 352], [52, 352]], '#2b2e4e');
  polygon(ctx, [[74, 302], [110, 302], [104, 168], [80, 168]], '#f2ead8');
  polygon(ctx, [[77, 262], [107, 262], [105, 226], [79, 226]], '#c94f42');
  polygon(ctx, [[80, 196], [104, 196], [103, 172], [81, 172]], '#c94f42');
  roundedRect(ctx, 72, 156, 40, 12, 3, '#33355e');
  const lamp = has('lighthouse-lamp') ? '#39d0c4' : '#ffd166';
  const beam = ctx.createRadialGradient(92, 140, 4, 92, 140, 66);
  beam.addColorStop(0, has('lighthouse-lamp') ? 'rgba(80,230,215,0.55)' : 'rgba(255,205,100,0.55)');
  beam.addColorStop(1, 'rgba(255,205,100,0)');
  circle(ctx, 92, 140, 66, beam);
  roundedRect(ctx, 80, 126, 24, 30, 4, '#33355e');
  circle(ctx, 92, 141, 10, lamp);
  polygon(ctx, [[76, 126], [108, 126], [92, 106]], '#8c3a34');
  litWindow(ctx, 86, 282, 12, 16, true);

  // Harbor houses on the right shore; one window goes dark in the twin.
  const houses = [
    { x: 428, y: 252, w: 62, h: 66, wall: '#6b4a63', roof: '#402c48' },
    { x: 494, y: 238, w: 70, h: 80, wall: '#7a5460', roof: '#4a2f42' },
  ];
  for (const house of houses) {
    roundedRect(ctx, house.x, house.y, house.w, house.h, 4, house.wall);
    polygon(ctx, [[house.x - 6, house.y + 4], [house.x + house.w + 6, house.y + 4],
      [house.x + house.w / 2, house.y - 30]], house.roof);
  }
  litWindow(ctx, 442, 268, 16, 20, true);
  litWindow(ctx, 462, 254, 16, 20, !has('house-window')); // the planted window, centred ~470,264
  litWindow(ctx, 512, 258, 16, 20, true);
  litWindow(ctx, 536, 258, 16, 20, false);
  litWindow(ctx, 524, 288, 16, 20, true);

  // Sailboat mid-harbor; its sail emblem swaps star for ring in the twin.
  ellipse(ctx, 302, 392, 74, 10, 'rgba(20,24,54,0.45)');
  polygon(ctx, [[248, 368], [358, 368], [338, 392], [268, 392]], '#8c4a3a');
  roundedRect(ctx, 248, 360, 110, 10, 4, '#a85f45');
  strokePath(ctx, [[302, 362], [302, 238]], '#4a3226', 5);
  polygon(ctx, [[308, 246], [308, 356], [352, 356]], '#f5eedd');
  polygon(ctx, [[296, 254], [296, 356], [258, 356]], '#e9dcc2');
  if (has('sail-emblem')) {
    ctx.beginPath();
    ctx.arc(322, 308, 13, 0, Math.PI * 2);
    ctx.strokeStyle = '#c94f42';
    ctx.lineWidth = 6;
    ctx.stroke();
  } else {
    star(ctx, 322, 308, 16, 7, 5, '#c94f42');
  }
  polygon(ctx, [[302, 238], [330, 246], [302, 254]], '#e0a458');
  circle(ctx, 282, 376, 5, '#ffd98a');
  circle(ctx, 302, 378, 5, '#ffd98a');
  circle(ctx, 322, 376, 5, '#ffd98a');

  // Small rowboat, left of the sailboat.
  polygon(ctx, [[168, 386], [228, 386], [216, 402], [180, 402]], '#5d6e8c');
  strokePath(ctx, [[198, 386], [214, 366]], '#4a3226', 4);
  paperLantern(ctx, 218, 360, 9, '#ffb35c', '#c97b3a');

  // Lantern string sagging across the top; one lantern is missing in the twin.
  const lanternXs = [160, 210, 260, 330, 400];
  ctx.beginPath();
  ctx.moveTo(28, 118);
  ctx.quadraticCurveTo(300, 196, 462, 128);
  ctx.strokeStyle = 'rgba(30,26,54,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const lanternColors = ['#ff8f6b', '#ffd166', '#ff6b8a', '#8ad0ff', '#b8e986', '#ffb35c'];
  lanternXs.forEach((x, i) => {
    const t = (x - 28) / 434;
    const y = (1 - t) * (1 - t) * 118 + 2 * (1 - t) * t * 196 + t * t * 128;
    if (x === 210 && has('string-lantern')) return; // the missing lantern
    strokePath(ctx, [[x, y], [x, y + 12]], 'rgba(30,26,54,0.8)', 2);
    paperLantern(ctx, x, y + 26, 14, lanternColors[i], 'rgba(90,50,30,0.55)');
  });

  // Gulls; the twin loses the one at (390, 110).
  const gull = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = '#f2ead8';
    ctx.lineWidth = 2.6 * s;
    ctx.lineCap = 'round';
    ctx.stroke();
  };
  gull(330, 86, 1);
  gull(438, 128, 0.8);
  if (!has('missing-gull')) gull(390, 110, 1.1);

  // Foreground pier with crates and the barrel that changes colour.
  polygon(ctx, [[0, 460], [0, 424], [210, 424], [238, 460]], '#3d2c3a');
  for (let i = 0; i < 6; i++) strokePath(ctx, [[8 + i * 36, 426], [16 + i * 36, 458]], 'rgba(0,0,0,0.25)', 3);
  roundedRect(ctx, 26, 392, 44, 34, 3, '#8a6238');
  strokePath(ctx, [[26, 392], [70, 426]], '#6e4c2a', 3);
  strokePath(ctx, [[70, 392], [26, 426]], '#6e4c2a', 3);
  roundedRect(ctx, 40, 364, 36, 30, 3, '#9c7040');
  const barrel = has('barrel-colour') ? '#3a7ca5' : '#c94f42';
  ellipse(ctx, 140, 386, 21, 8, barrel);
  roundedRect(ctx, 119, 386, 42, 42, 6, barrel);
  ellipse(ctx, 140, 428, 21, 8, barrel);
  strokePath(ctx, [[119, 398], [161, 398]], 'rgba(0,0,0,0.3)', 4);
  strokePath(ctx, [[119, 416], [161, 416]], 'rgba(0,0,0,0.3)', 4);
  paperLantern(ctx, 196, 398, 13, '#ffd166', 'rgba(120,70,20,0.5)');
}
