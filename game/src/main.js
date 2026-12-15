// Twin Lanterns — page wiring: renders the two panels, routes clicks and
// keys into the pure hunt logic, and keeps the HUD honest.

import { SCENES } from './scene-catalog.js';
import {
  createHunt, remainingCount, trySpot, useHint, timeLeftSec, tickHunt,
  pauseHunt, resumeHunt, starsForHunt,
} from './game-state.js';
import { PANEL_W, PANEL_H } from './drawing-helpers.js';
import {
  playFind, playMiss, playHint, playWin, playLose, playTick, toggleMute, isMuted,
} from './audio.js';

const canvas = document.getElementById('board');
const ctx = canvas.getContext('2d');
const els = {
  tabs: document.getElementById('scene-tabs'),
  counter: document.getElementById('counter'),
  pips: document.getElementById('pips'),
  clock: document.getElementById('clock'),
  timerFill: document.getElementById('timer-fill'),
  score: document.getElementById('score'),
  streak: document.getElementById('streak'),
  sceneName: document.getElementById('scene-name'),
  message: document.getElementById('message'),
  hintBtn: document.getElementById('hint-btn'),
  hintCount: document.getElementById('hint-count'),
  pauseBtn: document.getElementById('pause-btn'),
  restartBtn: document.getElementById('restart-btn'),
  muteBtn: document.getElementById('mute-btn'),
  overlay: document.getElementById('overlay'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayStars: document.getElementById('overlay-stars'),
  overlayBody: document.getElementById('overlay-body'),
  overlayList: document.getElementById('overlay-list'),
  overlayPrimary: document.getElementById('overlay-primary'),
  overlaySecondary: document.getElementById('overlay-secondary'),
};

const PANEL_X = [14, 626];
const PANEL_Y = 36;

let sceneIndex = 0;
let hunt = null;
let particles = [];
let missMarks = [];
let shakeUntil = 0;
let overlayTimer = null;
let lastWholeSecond = null;
const starsByScene = new Map();
const reticle = { panel: 1, x: 300, y: 230, visible: false };

const scene = () => SCENES[sceneIndex];
const now = () => performance.now();

function setMessage(text) {
  els.message.textContent = text;
}

function buildTabs() {
  els.tabs.innerHTML = '';
  SCENES.forEach((s, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    const done = starsByScene.has(s.id) ? ' <span class="done">★</span>' : '';
    btn.innerHTML = `${i + 1}. ${['Harbor', 'Market', 'Garden', 'Observatory'][i]}${done}`;
    btn.title = `${s.title} — ${s.difficulty}, ${s.differences.length} differences`;
    btn.classList.toggle('active', i === sceneIndex);
    btn.addEventListener('click', () => startHunt(i));
    els.tabs.appendChild(btn);
  });
}

function startHunt(index) {
  sceneIndex = index;
  hunt = createHunt(scene(), now());
  particles = [];
  missMarks = [];
  lastWholeSecond = null;
  hideOverlay();
  buildTabs();
  els.sceneName.innerHTML = `${scene().title} <span class="difficulty">· ${scene().difficulty} · ${scene().differences.length} differences</span>`;
  setMessage('Find every difference before the lanterns dim. Click either picture.');
  updateHud(true);
}

function hideOverlay() {
  els.overlay.hidden = true;
  if (overlayTimer) { clearTimeout(overlayTimer); overlayTimer = null; }
}

function showOverlay({ title, stars, body, list, primary, secondary }) {
  els.overlayTitle.textContent = title;
  els.overlayStars.textContent = stars ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
  els.overlayBody.textContent = body;
  els.overlayList.innerHTML = '';
  for (const item of list ?? []) {
    const li = document.createElement('li');
    li.textContent = item;
    els.overlayList.appendChild(li);
  }
  els.overlayPrimary.textContent = primary.label;
  els.overlayPrimary.onclick = primary.action;
  if (secondary) {
    els.overlaySecondary.hidden = false;
    els.overlaySecondary.textContent = secondary.label;
    els.overlaySecondary.onclick = secondary.action;
  } else {
    els.overlaySecondary.hidden = true;
  }
  els.overlay.hidden = false;
}

function endHuntOverlay() {
  const s = scene();
  if (hunt.status === 'won') {
    const stars = starsForHunt(hunt, s);
    starsByScene.set(s.id, Math.max(stars, starsByScene.get(s.id) ?? 0));
    buildTabs();
    const last = sceneIndex === SCENES.length - 1;
    showOverlay({
      title: last ? 'Every lantern lit!' : 'Scene complete!',
      stars,
      body: `All ${s.differences.length} differences found with ${formatClock(timeLeftSec(hunt, s, now()))} to spare. `
        + `Score ${hunt.score}${hunt.mistakes ? `, ${hunt.mistakes} miss${hunt.mistakes > 1 ? 'es' : ''}` : ', flawless'}.`,
      list: s.differences.map((d) => d.label),
      primary: last
        ? { label: 'Play again from the harbor', action: () => startHunt(0) }
        : { label: `Next: ${SCENES[sceneIndex + 1].title}`, action: () => startHunt(sceneIndex + 1) },
      secondary: { label: 'Replay this scene', action: () => startHunt(sceneIndex) },
    });
  } else if (hunt.status === 'lost') {
    const missed = s.differences.filter((d) => !hunt.foundIds.includes(d.id));
    showOverlay({
      title: 'The lanterns dimmed…',
      stars: 0,
      body: `Time ran out with ${missed.length} still hiding. The dashed rings show where they were.`,
      list: missed.map((d) => d.label),
      primary: { label: 'Try this scene again', action: () => startHunt(sceneIndex) },
      secondary: { label: 'Back to the harbor', action: () => startHunt(0) },
    });
  }
}

function formatClock(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

let hudCache = {};
function updateHud(force = false) {
  const s = scene();
  const left = remainingCount(hunt, s);
  const secs = timeLeftSec(hunt, s, now());
  const key = [left, secs, hunt.score, hunt.hintsLeft, hunt.streak].join('|');
  if (!force && key === hudCache.key) return;
  hudCache.key = key;
  els.counter.textContent = left;
  els.counter.classList.toggle('low', left <= 2 && hunt.status === 'playing');
  els.pips.innerHTML = s.differences
    .map((d) => `<i class="${hunt.foundIds.includes(d.id) ? 'found' : ''}"></i>`)
    .join('');
  els.clock.textContent = formatClock(secs);
  const urgent = secs <= 30 && hunt.status === 'playing';
  els.clock.classList.toggle('urgent', urgent);
  els.timerFill.style.width = `${(secs / s.timeLimitSec) * 100}%`;
  els.timerFill.classList.toggle('urgent', urgent);
  els.score.textContent = hunt.score;
  els.streak.textContent = hunt.streak >= 2 ? `${hunt.streak} in a row!` : '';
  els.hintCount.textContent = `(${hunt.hintsLeft})`;
  els.hintBtn.disabled = hunt.hintsLeft <= 0 || hunt.status !== 'playing';
  els.pauseBtn.textContent = hunt.pausedAtMs !== null ? 'Resume' : 'Pause';
}

function burst(panelX, x, y) {
  for (let i = 0; i < 22; i++) {
    const angle = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
    const speed = 0.6 + Math.random() * 1.9;
    particles.push({
      x: panelX + x, y: PANEL_Y + y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.5,
      born: now(), life: 620 + Math.random() * 320,
      r: 2 + Math.random() * 3,
      color: ['#ffd166', '#ffb35c', '#fff3cf', '#8fe3b0'][i % 4],
    });
  }
}

function spotAt(panel, x, y) {
  if (hunt.pausedAtMs !== null) return;
  const outcome = trySpot(hunt, scene(), x, y, now());
  if (outcome.result === 'found') {
    const d = outcome.difference;
    burst(PANEL_X[0], d.x, d.y);
    burst(PANEL_X[1], d.x, d.y);
    playFind(hunt.streak);
    const left = remainingCount(hunt, scene());
    setMessage(left > 0
      ? `Found: ${d.label.toLowerCase()} (+${outcome.points}). ${left} to go.`
      : `Found: ${d.label.toLowerCase()} (+${outcome.points}).`);
    if (hunt.status === 'won') {
      playWin();
      overlayTimer = setTimeout(endHuntOverlay, 850);
    }
  } else if (outcome.result === 'miss') {
    missMarks.push({ panel, x, y, born: now() });
    shakeUntil = now() + 260;
    playMiss();
    setMessage('Nothing differs there — five seconds melt away.');
    if (hunt.status === 'lost') { playLose(); overlayTimer = setTimeout(endHuntOverlay, 650); }
  } else if (outcome.result === 'already') {
    setMessage('That one is already ringed. Keep hunting.');
  }
  updateHud(true);
}

function askHint() {
  const hint = useHint(hunt, scene(), now());
  if (hint) {
    playHint();
    setMessage('A lantern flickers near something different…');
    updateHud(true);
  }
}

function togglePause() {
  if (hunt.status !== 'playing') return;
  if (hunt.pausedAtMs !== null) {
    resumeHunt(hunt, now());
    hideOverlay();
    setMessage('The hunt resumes.');
  } else {
    pauseHunt(hunt, now());
    showOverlay({
      title: 'Paused',
      stars: 0,
      body: 'The pictures are covered while you rest your eyes — no peeking at a frozen clock.',
      primary: { label: 'Resume the hunt', action: togglePause },
      secondary: { label: 'Restart scene', action: () => startHunt(sceneIndex) },
    });
  }
  updateHud(true);
}

// --- drawing ---------------------------------------------------------------

function drawPanelFrame(panelX, label) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(panelX - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 18);
  ctx.fillStyle = '#232a56';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = '700 15px "Avenir Next", "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, panelX + 2, 17);
  ctx.restore();
}

function drawMarker(panelX, d, t, style) {
  const x = panelX + d.x;
  const y = PANEL_Y + d.y;
  const pulse = style === 'hint' ? 3.5 * Math.sin(t / 130) : 0;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, d.r + 9 + pulse, 0, Math.PI * 2);
  if (style === 'found') {
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 4.5;
    ctx.shadowColor = 'rgba(255, 190, 80, 0.9)';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x, y, d.r + 15, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Check badge on the ring.
    const bx = x + (d.r + 9) * 0.72;
    const by = y - (d.r + 9) * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#57b96e';
    ctx.fill();
    ctx.strokeStyle = '#fff7e8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 4.5, by + 0.5);
    ctx.lineTo(bx - 1.2, by + 4);
    ctx.lineTo(bx + 5, by - 4);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  } else if (style === 'hint') {
    ctx.setLineDash([9, 7]);
    ctx.lineDashOffset = -t / 40;
    ctx.strokeStyle = '#6be3ff';
    ctx.lineWidth = 4;
    ctx.shadowColor = 'rgba(90, 210, 255, 0.9)';
    ctx.shadowBlur = 12;
    ctx.stroke();
  } else { // revealed after a loss
    ctx.setLineDash([7, 6]);
    ctx.strokeStyle = '#ff8f6b';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();
}

function draw(t) {
  const s = scene();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const shake = t < shakeUntil ? Math.sin(t / 18) * 4 : 0;
  ctx.save();
  ctx.translate(shake, 0);

  drawPanelFrame(PANEL_X[0], 'ORIGINAL');
  drawPanelFrame(PANEL_X[1], 'THE TWIN — what changed?');

  const allIds = new Set(s.differences.map((d) => d.id));
  [new Set(), allIds].forEach((altered, panel) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(PANEL_X[panel], PANEL_Y, PANEL_W, PANEL_H, 13);
    ctx.clip();
    ctx.translate(PANEL_X[panel], PANEL_Y);
    s.draw(ctx, altered);
    ctx.restore();
  });

  // Found rings on both panels, so the pair reads at a glance.
  for (const d of s.differences) {
    if (hunt.foundIds.includes(d.id)) {
      drawMarker(PANEL_X[0], d, t, 'found');
      drawMarker(PANEL_X[1], d, t, 'found');
    } else if (hunt.status === 'lost') {
      drawMarker(PANEL_X[0], d, t, 'revealed');
      drawMarker(PANEL_X[1], d, t, 'revealed');
    }
  }
  if (hunt.hintId && t < hunt.hintUntilMs) {
    const d = s.differences.find((item) => item.id === hunt.hintId);
    if (d) {
      drawMarker(PANEL_X[0], d, t, 'hint');
      drawMarker(PANEL_X[1], d, t, 'hint');
    }
  }

  // Miss marks fade as red crosses.
  missMarks = missMarks.filter((m) => t - m.born < 700);
  for (const m of missMarks) {
    const age = (t - m.born) / 700;
    ctx.save();
    ctx.globalAlpha = 1 - age;
    ctx.strokeStyle = '#ff6b5e';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    const x = PANEL_X[m.panel] + m.x;
    const y = PANEL_Y + m.y;
    const r = 11 + age * 5;
    ctx.beginPath();
    ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r);
    ctx.stroke();
    ctx.restore();
  }

  // Find particles.
  particles = particles.filter((p) => t - p.born < p.life);
  for (const p of particles) {
    const age = (t - p.born) / 16.7;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (t - p.born) / p.life);
    ctx.beginPath();
    ctx.arc(p.x + p.vx * age, p.y + p.vy * age + age * age * 0.012, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    ctx.restore();
  }

  // Keyboard reticle.
  if (reticle.visible && hunt.status === 'playing') {
    const x = PANEL_X[reticle.panel] + reticle.x;
    const y = PANEL_Y + reticle.y;
    ctx.save();
    ctx.strokeStyle = '#6be3ff';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    ctx.restore();
  }

  if (hunt.pausedAtMs !== null) {
    ctx.fillStyle = 'rgba(13, 17, 48, 0.82)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.restore();
}

function frame(t) {
  if (hunt.status === 'playing' && hunt.pausedAtMs === null) {
    const before = hunt.status;
    tickHunt(hunt, scene(), t);
    const secs = timeLeftSec(hunt, scene(), t);
    if (secs !== lastWholeSecond) {
      lastWholeSecond = secs;
      if (secs <= 10 && secs > 0) playTick();
    }
    if (before === 'playing' && hunt.status === 'lost') {
      playLose();
      setMessage('Time is gone. The dashed rings reveal the rest.');
      overlayTimer = setTimeout(endHuntOverlay, 900);
    }
  }
  draw(t);
  updateHud();
  requestAnimationFrame(frame);
}

// --- input -----------------------------------------------------------------

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const cx = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const panel = cx >= PANEL_X[1] - 6 ? 1 : 0;
  const x = cx - PANEL_X[panel];
  const y = cy - PANEL_Y;
  if (x < 0 || x > PANEL_W || y < 0 || y > PANEL_H) return;
  reticle.panel = panel;
  reticle.x = x;
  reticle.y = y;
  spotAt(panel, x, y);
});

els.hintBtn.addEventListener('click', askHint);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startHunt(sceneIndex));
els.muteBtn.addEventListener('click', () => {
  els.muteBtn.innerHTML = isMutedAfterToggle() ? 'Sound off <kbd>M</kbd>' : 'Sound on <kbd>M</kbd>';
});
function isMutedAfterToggle() {
  toggleMute();
  return isMuted();
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
  const step = event.shiftKey ? 26 : 10;
  if (key.startsWith('arrow')) {
    reticle.visible = true;
    if (key === 'arrowleft') reticle.x -= step;
    if (key === 'arrowright') reticle.x += step;
    if (key === 'arrowup') reticle.y -= step;
    if (key === 'arrowdown') reticle.y += step;
    if (reticle.x < 0 && reticle.panel === 1) { reticle.panel = 0; reticle.x = PANEL_W + reticle.x; }
    if (reticle.x > PANEL_W && reticle.panel === 0) { reticle.panel = 1; reticle.x -= PANEL_W; }
    reticle.x = Math.max(4, Math.min(PANEL_W - 4, reticle.x));
    reticle.y = Math.max(4, Math.min(PANEL_H - 4, reticle.y));
  } else if (key === 'enter' || key === ' ') {
    if (reticle.visible) spotAt(reticle.panel, reticle.x, reticle.y);
  } else if (key === 'h') askHint();
  else if (key === 'p') togglePause();
  else if (key === 'r') startHunt(sceneIndex);
  else if (key === 'm') els.muteBtn.click();
  else if (key >= '1' && key <= '4') startHunt(Number(key) - 1);
  else if (key === 'n' && hunt.status === 'won' && sceneIndex < SCENES.length - 1) {
    startHunt(sceneIndex + 1);
  }
});

// A shareable staged link: #scene=2&found=3&time=95 opens mid-hunt, handy
// for showing a friend exactly where you got stuck.
function applyHashStage() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ''));
  if (!params.has('scene') && !params.has('found')) return;
  const index = Math.max(0, Math.min(SCENES.length - 1, Number(params.get('scene') ?? 1) - 1));
  startHunt(index);
  const s = scene();
  const foundCount = Math.max(0, Math.min(s.differences.length, Number(params.get('found') ?? 0)));
  for (let i = 0; i < foundCount; i++) {
    const d = s.differences[i];
    trySpot(hunt, s, d.x, d.y, now());
  }
  if (params.has('score')) hunt.score = Number(params.get('score'));
  if (params.has('time')) {
    const left = Number(params.get('time'));
    hunt.startedAtMs = now() - (s.timeLimitSec - left - hunt.penaltySec) * 1000;
    if (hunt.status === 'won') hunt.finishedAtMs = now();
  }
  if (params.get('hint') === '1' && hunt.status === 'playing') {
    const hint = useHint(hunt, s, now(), () => 0);
    if (hint) hunt.hintUntilMs = now() + 60000;
  }
  if (hunt.status === 'won') { setMessage('Every difference found — scene complete!'); endHuntOverlay(); }
  else if (foundCount > 0) {
    setMessage(`${foundCount} found — ${remainingCount(hunt, s)} differences still hiding.`);
  }
  updateHud(true);
}

startHunt(0);
applyHashStage();
requestAnimationFrame(frame);
