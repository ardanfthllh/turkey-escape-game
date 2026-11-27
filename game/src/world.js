// Turkey Trot — the world: one run, from the farmyard to the forest gate.
// The world owns the turkey, the farmer, the obstacles and the pickups,
// moves them forward in fixed steps, and decides when the turkey stumbles,
// gets caught, or gets away. It knows nothing about drawing or input.

import { GROUND_Y, PLAYER, RUN, SCORES, STAGES } from './config.js';
import { makeRandom } from './random.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import {
  KIND_FENCE,
  KIND_HAY,
  KIND_KNIFE,
  KIND_OVEN,
  KIND_PUDDLE,
  Obstacle,
  SHAPES,
} from './obstacles.js';
import { KIND_CORN, KIND_FEATHER, KIND_PIE, Pickup } from './pickups.js';

export const EVENT_NONE = 0;
export const EVENT_STUMBLE = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_SLOW = 16;

export const STATE_TITLE = 'title';
export const STATE_PLAY = 'play';
export const STATE_OVER = 'over';
export const STATE_WIN = 'win';

function boxesOverlap(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export class World {
  constructor(seed) {
    this.seed = seed || 1;
    this.random = makeRandom(this.seed);
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.reset();
  }

  reset() {
    this.random = makeRandom(this.seed);
    this.turkey.reset();
    this.farmer.reset();
    this.obstacles = [];
    this.pickups = [];
    this.distanceMetres = 0;
    this.score = 0;
    this.lives = RUN.lives;
    this.speed = RUN.baseSpeed;
    this.time = 0;
    this.state = STATE_TITLE;
    this.overReason = '';
    this.spawnTimer = 1.1;
    this.pickupTimer = 0.7;
    this.sceneryOffset = 0;
    this.slowTimer = 0;
    this.best = 0;
    this.stage = STAGES[0];
    this.shake = 0;
  }

  stageFor(metres) {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (metres >= STAGES[i].from) return STAGES[i];
    }
    return STAGES[0];
  }

  start() {
    this.reset();
    this.state = STATE_PLAY;
  }

  get running() {
    return this.state === STATE_PLAY;
  }

  get over() {
    return this.state === STATE_OVER || this.state === STATE_WIN;
  }

  currentSpeed() {
    const stageBonus = this.stage.speedBonus;
    const distanceBonus = Math.min(120, this.distanceMetres * 0.12);
    const slow = this.slowTimer > 0 ? 0.55 : 1;
    return Math.min(RUN.maxSpeed, (RUN.baseSpeed + stageBonus + distanceBonus) * slow);
  }

  // One fixed step of the run. `move` is -1, 0 or 1 (unused here: the
  // turkey always runs forward; jumping and ducking are actions, not moves).
  // Returns a bitmask of EVENT_* flags.
  step(dt, actions) {
    if (this.state !== STATE_PLAY) return EVENT_NONE;
    let events = EVENT_NONE;
    this.time += dt;
    this.speed = this.currentSpeed();
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (this.shake > 0) this.shake -= dt;

    // Actions from the player (or the autopilot in a screenshot scene).
    if (actions) {
      if (actions.jump) this.turkey.jump();
      if (actions.duck) this.turkey.duck();
    }

    this.turkey.update(dt, this.speed);
    this.farmer.update(dt, this.speed);
    this.sceneryOffset += this.speed * dt;

    const gained = (this.speed * dt) / RUN.pixelsPerMetre;
    this.distanceMetres += gained;
    this.score += gained * SCORES.metre;
    this.stage = this.stageFor(this.distanceMetres);

    // Reaching the forest gate ends the run in freedom.
    if (this.distanceMetres >= RUN.escapeMetres) {
      this.state = STATE_WIN;
      this.score += SCORES.escapeBonus;
      this.best = Math.max(this.best, Math.floor(this.score));
      return events | EVENT_ESCAPED;
    }

    this.spawnObstacles(dt);
    this.spawnPickups(dt);

    // Move everything and drop what scrolled off the left edge.
    for (const obstacle of this.obstacles) obstacle.update(dt, this.speed);
    for (const pickup of this.pickups) pickup.update(dt, this.speed);
    this.obstacles = this.obstacles.filter((o) => o.right > -80);
    this.pickups = this.pickups.filter((p) => p.x > -80);

    // Pickups: run through one and it is yours.
    const turkeyBox = this.turkey.box();
    for (const pickup of this.pickups) {
      if (!pickup.taken && boxesOverlap(turkeyBox, pickup.box())) {
        pickup.taken = true;
        this.score += pickup.score;
        events |= EVENT_PICKUP;
      }
    }
    this.pickups = this.pickups.filter((p) => !p.taken);

    // Obstacles: a puddle only slows the turkey; the rest cost a life,
    // unless the turkey is already in its mercy window.
    if (this.turkey.mercy <= 0) {
      for (const obstacle of this.obstacles) {
        if (boxesOverlap(turkeyBox, obstacle.box())) {
          if (obstacle.kind === KIND_PUDDLE) {
            this.slowTimer = 0.9;
            events |= EVENT_SLOW;
          } else {
            this.stumble();
            events |= EVENT_STUMBLE;
          }
          break;
        }
      }
    }

    // The farmer catches the turkey when the gap closes.
    if (this.farmer.caught) {
      this.state = STATE_OVER;
      this.overReason = 'caught';
      this.best = Math.max(this.best, Math.floor(this.score));
      events |= EVENT_OVER;
    }
    return events;
  }

  stumble() {
    this.lives -= 1;
    this.turkey.mercy = PLAYER.mercySeconds;
    this.farmer.lunge();
    this.shake = 0.35;
    if (this.lives <= 0) {
      this.state = STATE_OVER;
      this.overReason = 'caught';
      this.best = Math.max(this.best, Math.floor(this.score));
    }
  }

  spawnObstacles(dt) {
    this.spawnTimer -= dt;
    if (this.spawnTimer > 0) return;
    const [minGap, maxGap] = this.stage.spawnEvery;
    this.spawnTimer = this.random.range(minGap, maxGap);
    const roll = this.random.next();
    let kind = KIND_HAY;
    if (roll < 0.3) kind = KIND_HAY;
    else if (roll < 0.52) kind = KIND_FENCE;
    else if (roll < 0.68) kind = KIND_OVEN;
    else if (roll < 0.88) kind = KIND_KNIFE;
    else kind = KIND_PUDDLE;
    const x = 1280 + this.random.range(0, 120);
    this.obstacles.push(new Obstacle(kind, x, this.speed));
    // Late stages sometimes throw two obstacles at once, spaced far
    // enough apart that a jump clears the first and the turkey lands
    // in time to jump the second.
    if (this.distanceMetres > 400 && this.random.chance(0.3)) {
      const second = this.random.pick([KIND_HAY, KIND_FENCE, KIND_KNIFE]);
      this.obstacles.push(new Obstacle(second, x + this.random.range(320, 420), this.speed));
    }
  }

  spawnPickups(dt) {
    this.pickupTimer -= dt;
    if (this.pickupTimer > 0) return;
    this.pickupTimer = this.random.range(0.9, 1.8);
    const roll = this.random.next();
    const kind = roll < 0.62 ? KIND_CORN : roll < 0.9 ? KIND_PIE : KIND_FEATHER;
    const y = kind === KIND_CORN
      ? GROUND_Y - 40 - this.random.range(0, 90)
      : GROUND_Y - 44;
    const x = 1280 + this.random.range(0, 80);
    this.pickups.push(new Pickup(kind, x, y));
  }

  // For the screenshots and the HUD: a plain snapshot of the run.
  snapshot() {
    return {
      state: this.state,
      score: Math.floor(this.score),
      best: this.best,
      distance: Math.floor(this.distanceMetres),
      lives: this.lives,
      stage: this.stage.label,
      speed: Math.round(this.speed),
      farmerGap: Math.round(this.farmer.gap),
      obstacles: this.obstacles.length,
      pickups: this.pickups.length,
    };
  }
}
