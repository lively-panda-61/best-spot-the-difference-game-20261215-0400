// Shared canvas drawing helpers for the four Twin Lanterns scenes.
// Every scene paints in panel coordinates: 600 wide, 460 tall, origin top-left.
// A seeded random keeps both panels pixel-identical apart from the planted
// differences, so the twin picture never shimmers between frames.

export const PANEL_W = 600;
export const PANEL_H = 460;

export function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function verticalGradient(ctx, stops, height = PANEL_H) {
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function polygon(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function strokePath(ctx, points, color, width, cap = 'round') {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.stroke();
}

export function star(ctx, cx, cy, outerR, innerR, points, fill, rotation = -Math.PI / 2) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = rotation + (i * Math.PI) / points;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

// A field of small stars, identical on both panels for a given seed.
export function starField(ctx, seed, count, maxY, color = '#ffffff') {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * PANEL_W;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    circle(ctx, x, y, r, color);
  }
  ctx.globalAlpha = 1;
}

export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 34 * scale, 13 * scale, fill);
  ellipse(ctx, x - 24 * scale, y + 4 * scale, 22 * scale, 10 * scale, fill);
  ellipse(ctx, x + 26 * scale, y + 4 * scale, 24 * scale, 11 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 9 * scale, 20 * scale, 12 * scale, fill);
}

// A glowing paper lantern with ribs and a tassel.
export function paperLantern(ctx, x, y, r, body, rib) {
  const glow = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.6);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.35)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  circle(ctx, x, y, r * 2.6, glow);
  ellipse(ctx, x, y, r, r * 0.86, body);
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.4;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * Math.sqrt(1 - k * k)), r * 0.86, 0, 0, Math.PI * 2);
    ctx.globalAlpha = 0.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  roundedRect(ctx, x - r * 0.34, y - r * 0.98, r * 0.68, 5, 2, '#7a4a21');
  roundedRect(ctx, x - r * 0.34, y + r * 0.86 - 3, r * 0.68, 5, 2, '#7a4a21');
  strokePath(ctx, [[x, y + r * 0.9], [x, y + r * 1.45]], '#d9a441', 2.4);
  circle(ctx, x, y + r * 1.5, 3, '#d9a441');
}

export function pineTree(ctx, x, baseY, height, greens, snow = false) {
  const w = height * 0.42;
  roundedRect(ctx, x - 4, baseY - height * 0.14, 8, height * 0.14, 3, '#5b3a24');
  for (let i = 0; i < 3; i++) {
    const tierY = baseY - height * (0.12 + i * 0.27);
    const tierW = w * (1 - i * 0.26);
    polygon(ctx, [[x - tierW / 2, tierY], [x + tierW / 2, tierY], [x, tierY - height * 0.42]], greens[i % greens.length]);
    if (snow) {
      polygon(ctx, [[x - tierW * 0.2, tierY - height * 0.3], [x + tierW * 0.2, tierY - height * 0.3], [x, tierY - height * 0.42]], '#eef6ff');
    }
  }
}

export function litWindow(ctx, x, y, w, h, lit, frame = '#3a2c22') {
  roundedRect(ctx, x - 2, y - 2, w + 4, h + 4, 3, frame);
  roundedRect(ctx, x, y, w, h, 2, lit ? '#ffd98a' : '#2c3550');
  if (lit) {
    ctx.globalAlpha = 0.35;
    roundedRect(ctx, x, y, w, h / 2, 2, '#fff3cf');
    ctx.globalAlpha = 1;
  }
  strokePath(ctx, [[x + w / 2, y], [x + w / 2, y + h]], frame, 2);
  strokePath(ctx, [[x, y + h / 2], [x + w, y + h / 2]], frame, 2);
}
