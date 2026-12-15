// The four hunts of Twin Lanterns, easiest first. Each difference names the
// spot a player clicks (panel coordinates, 600x460) and what changed, so the
// win screen can teach what the eye missed. Painters live in scene-*.js and
// receive the set of difference ids their panel carries.

import { drawHarbor } from './scene-harbor.js';
import { drawMarket } from './scene-market.js';
import { drawGarden } from './scene-garden.js';
import { drawObservatory } from './scene-observatory.js';

export const SCENES = [
  {
    id: 'harbor',
    title: 'Lantern Harbor at Dusk',
    difficulty: 'Easy',
    timeLimitSec: 180,
    draw: drawHarbor,
    differences: [
      { id: 'moon-phase', x: 505, y: 72, r: 28, label: 'The full moon became a crescent' },
      { id: 'lighthouse-lamp', x: 92, y: 140, r: 24, label: 'The lighthouse lamp turned teal' },
      { id: 'string-lantern', x: 210, y: 184, r: 22, label: 'A lantern vanished from the string' },
      { id: 'missing-gull', x: 390, y: 110, r: 20, label: 'One gull flew away' },
      { id: 'sail-emblem', x: 322, y: 308, r: 24, label: 'The sail star became a ring' },
      { id: 'house-window', x: 470, y: 264, r: 20, label: 'A harbor window went dark' },
      { id: 'barrel-colour', x: 140, y: 407, r: 24, label: 'The pier barrel changed colour' },
    ],
  },
  {
    id: 'market',
    title: 'Night Market of Paper Moons',
    difficulty: 'Medium',
    timeLimitSec: 165,
    draw: drawMarket,
    differences: [
      { id: 'awning-stripes', x: 120, y: 178, r: 26, label: 'The left awning turned teal' },
      { id: 'tea-sign', x: 300, y: 118, r: 24, label: 'The TEA sign now reads PEA' },
      { id: 'star-lantern', x: 452, y: 96, r: 22, label: 'A round lantern became a star' },
      { id: 'arch-lantern', x: 250, y: 196, r: 22, label: 'The green arch lantern vanished' },
      { id: 'roof-cat', x: 512, y: 152, r: 24, label: 'The roof cat slipped away' },
      { id: 'fruit-crate', x: 89, y: 362, r: 24, label: 'Oranges became plums' },
      { id: 'bowl-stack', x: 360, y: 407, r: 22, label: 'The middle bowl changed colour' },
      { id: 'parasol-colour', x: 520, y: 330, r: 26, label: 'The parasol changed colour' },
    ],
  },
  {
    id: 'garden',
    title: 'The Clockwork Garden',
    difficulty: 'Hard',
    timeLimitSec: 150,
    draw: drawGarden,
    differences: [
      { id: 'clock-hands', x: 110, y: 190, r: 28, label: 'The tower clock tells another time' },
      { id: 'gear-tooth', x: 470, y: 95, r: 30, label: 'The great gear lost a tooth' },
      { id: 'arch-lantern', x: 300, y: 226, r: 20, label: 'The arch lantern vanished' },
      { id: 'butterfly-wings', x: 395, y: 176, r: 20, label: 'The butterfly wings turned violet' },
      { id: 'fountain-jet', x: 348, y: 286, r: 22, label: 'The fountain jet falls short' },
      { id: 'topiary-shape', x: 90, y: 306, r: 28, label: 'The round topiary became a cone' },
      { id: 'robot-hat', x: 500, y: 300, r: 24, label: 'The gardener robot lost its hat' },
      { id: 'flower-bed', x: 190, y: 404, r: 24, label: 'The flower bed blooms pink' },
      { id: 'watering-can', x: 410, y: 408, r: 24, label: 'The watering can vanished' },
    ],
  },
  {
    id: 'observatory',
    title: 'Observatory Above the Clouds',
    difficulty: 'Expert',
    timeLimitSec: 135,
    draw: drawObservatory,
    differences: [
      { id: 'aurora-ribbon', x: 150, y: 84, r: 26, label: 'The aurora ribbon turned rose' },
      { id: 'comet-tail', x: 242, y: 46, r: 24, label: 'The comet tail was clipped short' },
      { id: 'planet-ring', x: 470, y: 90, r: 30, label: 'The planet ring tilts the other way' },
      { id: 'dome-flag', x: 125, y: 215, r: 20, label: 'The dome flag changed colour' },
      { id: 'telescope-lens', x: 255, y: 222, r: 24, label: 'The telescope lens glows amber' },
      { id: 'kite-star', x: 385, y: 165, r: 20, label: 'A star left the Kite constellation' },
      { id: 'planet-moon', x: 545, y: 184, r: 20, label: 'The little moon drifted lower' },
      { id: 'dome-window', x: 106, y: 342, r: 20, label: 'A dome window went dark' },
      { id: 'chimney-smoke', x: 430, y: 282, r: 24, label: 'The chimney smoke curls the other way' },
      { id: 'missing-pine', x: 520, y: 352, r: 26, label: 'A snow pine vanished' },
    ],
  },
];

export function sceneById(id) {
  return SCENES.find((s) => s.id === id) ?? SCENES[0];
}
