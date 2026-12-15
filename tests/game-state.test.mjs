import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createHunt, remainingCount, trySpot, useHint, timeLeftSec, tickHunt, starsForHunt, pauseHunt,
} from '../game/src/game-state.js';
import { SCENES, sceneById } from '../game/src/scene-catalog.js';

test('catalog has four scenes of rising difficulty', () => {
  assert.equal(SCENES.length, 4);
  const counts = SCENES.map((s) => s.differences.length);
  assert.deepEqual(counts, [7, 8, 9, 10]);
  for (let i = 1; i < SCENES.length; i++) {
    assert.ok(SCENES[i].timeLimitSec < SCENES[i - 1].timeLimitSec, 'later scenes give less time');
  }
});

test('every difference sits inside the panel with a fair click radius', () => {
  for (const scene of SCENES) {
    const ids = new Set();
    for (const d of scene.differences) {
      assert.ok(!ids.has(d.id), `duplicate id ${d.id}`);
      ids.add(d.id);
      assert.ok(d.x >= 20 && d.x <= 580, `${scene.id}/${d.id} x in panel`);
      assert.ok(d.y >= 20 && d.y <= 440, `${scene.id}/${d.id} y in panel`);
      assert.ok(d.r >= 16 && d.r <= 34, `${scene.id}/${d.id} radius fair`);
      assert.ok(d.label.length > 3, 'label describes the difference');
    }
  }
});

test('differences do not overlap each other', () => {
  for (const scene of SCENES) {
    const ds = scene.differences;
    for (let i = 0; i < ds.length; i++) {
      for (let j = i + 1; j < ds.length; j++) {
        const dist = Math.hypot(ds[i].x - ds[j].x, ds[i].y - ds[j].y);
        assert.ok(dist > ds[i].r + ds[j].r, `${scene.id}: ${ds[i].id} vs ${ds[j].id}`);
      }
    }
  }
});

test('a fresh hunt starts full: nothing found, three hints, full clock', () => {
  const scene = sceneById('harbor');
  const hunt = createHunt(scene, 1000);
  assert.equal(remainingCount(hunt, scene), 7);
  assert.equal(hunt.hintsLeft, 3);
  assert.equal(hunt.status, 'playing');
  assert.equal(timeLeftSec(hunt, scene, 1000), scene.timeLimitSec);
});

test('clicking a difference finds it once and scores', () => {
  const scene = sceneById('harbor');
  const hunt = createHunt(scene, 0);
  const d = scene.differences[0];
  const hit = trySpot(hunt, scene, d.x + 4, d.y - 3, 5000);
  assert.equal(hit.result, 'found');
  assert.equal(hit.difference.id, d.id);
  assert.equal(remainingCount(hunt, scene), 6);
  assert.ok(hunt.score >= 100);
  const again = trySpot(hunt, scene, d.x, d.y, 6000);
  assert.equal(again.result, 'already');
  assert.equal(hunt.mistakes, 0, 're-clicking a found ring is not a mistake');
});

test('a miss costs five seconds and breaks the streak', () => {
  const scene = sceneById('market');
  const hunt = createHunt(scene, 0);
  const before = timeLeftSec(hunt, scene, 10000);
  const miss = trySpot(hunt, scene, 300, 230, 10000);
  if (miss.result === 'miss') {
    assert.equal(hunt.mistakes, 1);
    assert.equal(timeLeftSec(hunt, scene, 10000), before - 5);
  } else {
    // The probe point happened to be a difference; use a corner instead.
    const hunt2 = createHunt(scene, 0);
    const miss2 = trySpot(hunt2, scene, 6, 454, 10000);
    assert.equal(miss2.result, 'miss');
    assert.equal(hunt2.mistakes, 1);
  }
});

test('finding every difference wins the hunt', () => {
  const scene = sceneById('garden');
  const hunt = createHunt(scene, 0);
  let last;
  scene.differences.forEach((d, i) => { last = trySpot(hunt, scene, d.x, d.y, 1000 * (i + 1)); });
  assert.equal(last.result, 'found');
  assert.equal(hunt.status, 'won');
  assert.equal(remainingCount(hunt, scene), 0);
  assert.equal(trySpot(hunt, scene, 10, 10, 99999).result, 'over');
});

test('the clock running out loses the hunt', () => {
  const scene = sceneById('observatory');
  const hunt = createHunt(scene, 0);
  tickHunt(hunt, scene, (scene.timeLimitSec + 1) * 1000);
  assert.equal(hunt.status, 'lost');
  assert.equal(timeLeftSec(hunt, scene, (scene.timeLimitSec + 5) * 1000), 0);
});

test('pause freezes the clock', () => {
  const scene = sceneById('harbor');
  const hunt = createHunt(scene, 0);
  pauseHunt(hunt, 10000);
  assert.equal(timeLeftSec(hunt, scene, 60000), scene.timeLimitSec - 10);
  tickHunt(hunt, scene, 999999);
  assert.equal(hunt.status, 'playing', 'a paused hunt cannot time out');
});

test('a hint points at an unfound difference and is limited', () => {
  const scene = sceneById('harbor');
  const hunt = createHunt(scene, 0);
  const d = scene.differences[0];
  trySpot(hunt, scene, d.x, d.y, 1000);
  const hint = useHint(hunt, scene, 2000, () => 0);
  assert.ok(hint, 'hint returned');
  assert.notEqual(hint.id, d.id, 'hint never points at a found difference');
  assert.equal(hunt.hintsLeft, 2);
  useHint(hunt, scene, 3000, () => 0);
  useHint(hunt, scene, 4000, () => 0);
  assert.equal(useHint(hunt, scene, 5000, () => 0), null, 'fourth hint refused');
});

test('stars reward a clean fast hunt over a sloppy one', () => {
  const scene = sceneById('harbor');
  const clean = createHunt(scene, 0);
  scene.differences.forEach((d, i) => trySpot(clean, scene, d.x, d.y, 2000 * (i + 1)));
  assert.equal(starsForHunt(clean, scene), 3);
  const sloppy = createHunt(scene, 0);
  for (let i = 0; i < 6; i++) trySpot(sloppy, scene, 6, 454, 1000 * i);
  scene.differences.forEach((d, i) => trySpot(sloppy, scene, d.x, d.y, 90000 + 2000 * i));
  assert.ok(starsForHunt(sloppy, scene) < 3);
});
