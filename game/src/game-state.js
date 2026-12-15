// Pure hunt logic for Twin Lanterns: no DOM, no canvas, fully testable.
// A "hunt" is one attempt at one scene; times are milliseconds from any clock.

export const MISS_PENALTY_SEC = 5;
export const HINTS_PER_HUNT = 3;
export const FIND_POINTS = 100;
export const STREAK_BONUS = 25;

export function createHunt(scene, nowMs) {
  return {
    sceneId: scene.id,
    status: 'playing', // 'playing' | 'won' | 'lost'
    foundIds: [],
    mistakes: 0,
    streak: 0,
    bestStreak: 0,
    score: 0,
    hintsLeft: HINTS_PER_HUNT,
    hintId: null,
    hintUntilMs: 0,
    startedAtMs: nowMs,
    penaltySec: 0,
    pausedAtMs: null,
    pausedTotalMs: 0,
    finishedAtMs: null,
  };
}

export function remainingCount(hunt, scene) {
  return scene.differences.length - hunt.foundIds.length;
}

export function unfoundDifferences(hunt, scene) {
  return scene.differences.filter((d) => !hunt.foundIds.includes(d.id));
}

function elapsedSec(hunt, nowMs) {
  const end = hunt.pausedAtMs ?? hunt.finishedAtMs ?? nowMs;
  return Math.max(0, (end - hunt.startedAtMs - hunt.pausedTotalMs) / 1000);
}

export function timeLeftSec(hunt, scene, nowMs) {
  const left = scene.timeLimitSec - elapsedSec(hunt, nowMs) - hunt.penaltySec;
  return Math.max(0, Math.ceil(left));
}

export function tickHunt(hunt, scene, nowMs) {
  if (hunt.status === 'playing' && hunt.pausedAtMs === null
      && timeLeftSec(hunt, scene, nowMs) <= 0) {
    hunt.status = 'lost';
    hunt.finishedAtMs = nowMs;
  }
  return hunt.status;
}

export function pauseHunt(hunt, nowMs) {
  if (hunt.status === 'playing' && hunt.pausedAtMs === null) hunt.pausedAtMs = nowMs;
}

export function resumeHunt(hunt, nowMs) {
  if (hunt.pausedAtMs !== null) {
    hunt.pausedTotalMs += nowMs - hunt.pausedAtMs;
    hunt.pausedAtMs = null;
  }
}

// Spot attempt at panel coordinates (x, y). Either panel counts: the twin
// picture mirrors the original, so a find registers from both sides.
export function trySpot(hunt, scene, x, y, nowMs) {
  if (hunt.status !== 'playing' || hunt.pausedAtMs !== null) return { result: 'over' };
  tickHunt(hunt, scene, nowMs);
  if (hunt.status !== 'playing') return { result: 'over' };

  const hit = scene.differences.find(
    (d) => Math.hypot(d.x - x, d.y - y) <= d.r + 6,
  );
  if (!hit) {
    hunt.mistakes += 1;
    hunt.streak = 0;
    hunt.penaltySec += MISS_PENALTY_SEC;
    tickHunt(hunt, scene, nowMs);
    return { result: 'miss', x, y };
  }
  if (hunt.foundIds.includes(hit.id)) return { result: 'already', difference: hit };

  hunt.foundIds.push(hit.id);
  hunt.streak += 1;
  hunt.bestStreak = Math.max(hunt.bestStreak, hunt.streak);
  const points = FIND_POINTS + STREAK_BONUS * (hunt.streak - 1);
  hunt.score += points;
  if (hunt.hintId === hit.id) hunt.hintId = null;
  if (remainingCount(hunt, scene) === 0) {
    hunt.status = 'won';
    hunt.finishedAtMs = nowMs;
    hunt.score += timeLeftSec(hunt, scene, nowMs) * 2; // time bonus
  }
  return { result: 'found', difference: hit, points };
}

// A hint rings one unfound difference for a few seconds. It costs score,
// never time, and there are only three per hunt, so it stays a real choice.
export function useHint(hunt, scene, nowMs, random = Math.random) {
  if (hunt.status !== 'playing' || hunt.hintsLeft <= 0) return null;
  const pool = unfoundDifferences(hunt, scene);
  if (pool.length === 0) return null;
  const pick = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
  hunt.hintsLeft -= 1;
  hunt.hintId = pick.id;
  hunt.hintUntilMs = nowMs + 2600;
  hunt.score = Math.max(0, hunt.score - 40);
  return pick;
}

export function starsForHunt(hunt, scene) {
  if (hunt.status !== 'won') return 0;
  const left = timeLeftSec(hunt, scene, hunt.finishedAtMs ?? hunt.startedAtMs);
  if (hunt.mistakes === 0 && left >= scene.timeLimitSec * 0.35) return 3;
  if (hunt.mistakes <= 3 && left >= scene.timeLimitSec * 0.15) return 2;
  return 1;
}
