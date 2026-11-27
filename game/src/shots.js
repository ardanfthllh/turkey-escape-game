// Turkey Trot — the screenshot scenes behind ?shot=start|play|end|win.
// Each scene plays the real rules forward from a fresh world for a fixed
// number of steps, steered by a simple autopilot, so the frame is what a
// short game really looks like and the same seed always gives the same
// frame. The play pilot jumps in time; the end pilot is lazy and gets
// caught, as a hurried player is; the win pilot plays perfectly to the
// forest gate.

import { GROUND_Y } from './config.js';
import { KIND_KNIFE, KIND_PUDDLE } from './obstacles.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { STATE_OVER, STATE_PLAY, STATE_WIN } from './world.js';

const STEP = 1 / 60;
const START_SECONDS = 4;
const PLAY_SECONDS = 13;
const END_LIMIT_SECONDS = 120;
const WIN_LIMIT_SECONDS = 300;

// How far ahead, in pixels, the autopilot looks for trouble. Ninety
// pixels is the sweet spot this game was tuned for: the turkey jumps
// late, at the peak of its arc over the obstacle, and lands right after
// it. Looking further ahead makes it jump early and sail onto the next
// obstacle instead.
const LOOKAHEAD = 90;

/**
 * What the autopilot does this step. It weighs every obstacle in range:
 * a knife close by means duck (and keep ducking while it is near), a
 * jumpable obstacle close by means jump. When both kinds threaten, the
 * nearer one decides. A clumsy pilot never ducks and never spends its
 * second hop, so the knives catch it out, as a hurried player is.
 */
function autopilot(world, lookahead, clumsy) {
  const turkey = world.turkey;
  const actions = { jump: false, duck: false };
  const front = turkey.x + turkey.width;
  let nearestKnife = Infinity;
  let nearestJumpable = Infinity;
  for (const obstacle of world.obstacles) {
    const gap = obstacle.x - front;
    if (gap < 0 || gap > lookahead) continue;
    if (obstacle.kind === KIND_KNIFE) {
      nearestKnife = Math.min(nearestKnife, gap);
    } else if (obstacle.kind !== KIND_PUDDLE) {
      nearestJumpable = Math.min(nearestJumpable, gap);
    }
  }
  // Airborne and falling onto another obstacle: spend the second hop,
  // but only as a last-moment save — low, descending, and the obstacle
  // under the landing zone. Firing it early burns the hop and leaves
  // the turkey with nothing for the next obstacle.
  if (!turkey.onGround) {
    if (!clumsy && turkey.vy > 0 && turkey.jumps < 2 && turkey.y > GROUND_Y - 140) {
      for (const obstacle of world.obstacles) {
        if (obstacle.kind === KIND_PUDDLE || obstacle.kind === KIND_KNIFE) continue;
        const right = obstacle.x + obstacle.width;
        if (right > turkey.x - 10 && obstacle.x < front + 150) {
          actions.jump = true;
          return actions;
        }
      }
    }
    return actions;
  }
  // On the ground, the nearer threat decides. A jump clears a hay bale,
  // a fence or an oven — and a jumping turkey is high above a flying
  // knife too — so when a jumpable obstacle is close, jump even if a
  // knife is near. Duck only for a knife with nothing to jump over.
  const jumpAt = Math.min(120, 60 + world.speed * 0.09);
  if (nearestJumpable < jumpAt) {
    actions.jump = true;
    return actions;
  }
  if (!clumsy && nearestKnife < 220) {
    if (nearestJumpable < 380) {
      actions.jump = true;
    } else {
      actions.duck = true;
    }
    return actions;
  }
  return actions;
}

/**
 * Set `world` to the named scene (start, play, end, win; any other name is
 * start) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'win') {
    // Title screen: the world idles for a few seconds so the turkey,
    // the farmer and the scenery are all in frame.
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      world.turkey.update(STEP, 60);
      world.farmer.update(STEP, 60);
      world.sceneryOffset += 60 * STEP;
    }
    return { screen: SCREEN_TITLE };
  }

  world.state = STATE_PLAY;
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'win' ? WIN_LIMIT_SECONDS : PLAY_SECONDS;
  const clumsy = name === 'end';
  for (let i = 0; i < limit / STEP; i += 1) {
    const events = world.step(STEP, autopilot(world, LOOKAHEAD, clumsy));
    if (world.state === STATE_OVER || world.state === STATE_WIN) break;
    void events;
  }
  if (world.state === STATE_WIN) return { screen: SCREEN_WIN };
  if (world.state === STATE_OVER) return { screen: SCREEN_OVER };
  return { screen: SCREEN_PLAY };
}

export function shotFromUrl(url) {
  const params = new URLSearchParams(url.split('?')[1] || '');
  return {
    shot: params.get('shot') || '',
    seed: Number(params.get('seed') || '1') || 1,
  };
}

// Keep the ground helper referenced so the import stays honest about the
// playfield this file stages scenes on.
export const SHOT_GROUND = GROUND_Y;
