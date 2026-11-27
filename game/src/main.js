// Turkey Trot — the front door: canvas, loop, screens and sound wiring.
// The game runs in a desktop browser from static files with no network
// request. Open game/index.html and press SPACE (or click) to run.
// ?shot=start|play|end|win&seed=N stages one frozen scene for screenshots.

import { VIEW } from './config.js';
import { SoundFX } from './audio.js';
import { Input } from './input.js';
import { drawWorld, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { shotFromUrl, stageShot } from './shots.js';
import { EVENT_ESCAPED, EVENT_OVER, EVENT_PICKUP, EVENT_SLOW, EVENT_STUMBLE, World } from './world.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const ctx = canvas.getContext('2d');
const sound = new SoundFX();

const { shot, seed } = shotFromUrl(window.location.href);
const world = new World(seed);

// Fit the 1280 x 720 playfield into the window, letterboxed.
function resize() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.round(VIEW.width * scale);
  canvas.height = Math.round(VIEW.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

let screen = SCREEN_TITLE;
let paused = false;
let lastTime = performance.now();
let statusText = 'Turkey Trot: press Space or click to run.';

// One frame: step the world, play the sounds its events ask for, draw.
// requestAnimationFrame is scheduled first, so one bad frame can never
// kill the loop: the game keeps running.
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  if (!paused && world.running) {
    const events = world.step(dt, { jump: jumpQueued, duck: duckQueued });
    jumpQueued = false;
    duckQueued = false;
    if (events & EVENT_STUMBLE) {
      sound.stumble();
      statusText = `Ouch! ${world.lives} ${world.lives === 1 ? 'life' : 'lives'} left.`;
    }
    if (events & EVENT_PICKUP) sound.corn();
    if (events & EVENT_SLOW) statusText = 'Stuck in the mud!';
    if (events & EVENT_OVER) {
      screen = SCREEN_OVER;
      sound.caught();
      statusText = `Caught! Score ${Math.floor(world.score)}. Press R to run again.`;
    }
    if (events & EVENT_ESCAPED) {
      screen = SCREEN_WIN;
      sound.escaped();
      statusText = `Escaped! Score ${Math.floor(world.score)}. Press R to run again.`;
    }
  }
  if (!paused) {
    const scaleX = canvas.width / VIEW.width;
    const scaleY = canvas.height / VIEW.height;
    ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
    drawWorld(ctx, world, screen, now / 1000);
  }
  if (statusLine.textContent !== statusText) statusLine.textContent = statusText;
}

let jumpQueued = false;
let duckQueued = false;

function startRun() {
  sound.unlock();
  sound.click();
  if (world.running) return;
  world.start();
  screen = SCREEN_PLAY;
  paused = false;
  statusText = 'Run! Jump the hay, fences and ovens. Duck under the knives.';
}

function restartRun() {
  sound.unlock();
  sound.click();
  world.start();
  screen = SCREEN_PLAY;
  paused = false;
  statusText = 'Run! Jump the hay, fences and ovens. Duck under the knives.';
}

const input = new Input(canvas, {
  onJump() {
    sound.unlock();
    if (world.running) {
      if (world.turkey.jump()) sound.jump();
    } else {
      startRun();
    }
  },
  onDuck() {
    sound.unlock();
    if (world.running && world.turkey.duck()) sound.duck();
  },
  onStart() {
    startRun();
  },
  onRestart() {
    restartRun();
  },
  onPause() {
    if (!world.running) return;
    paused = !paused;
    statusText = paused ? 'Paused. Press P to keep running.' : 'Run!';
  },
  onMute() {
    sound.unlock();
    const muted = sound.toggleMute();
    statusText = muted ? 'Sound off. Press M to turn it back on.' : 'Sound on.';
  },
  onPress() {
    sound.unlock();
    if (screen === SCREEN_TITLE) {
      startRun();
    } else if (screen === SCREEN_OVER || screen === SCREEN_WIN) {
      restartRun();
    } else if (world.running) {
      if (world.turkey.jump()) sound.jump();
    }
  },
});

// Screenshot mode: stage one frozen scene and draw it once, no loop input.
if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  const scaleX = canvas.width / VIEW.width;
  const scaleY = canvas.height / VIEW.height;
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
  drawWorld(ctx, world, screen, 4.2);
  statusText = `Turkey Trot screenshot: ${shot}.`;
  if (statusLine) statusLine.textContent = statusText;
  // Expose the staged world for the screenshot tooling to inspect.
  window.__turkeyTrot = { world, screen, shot };
} else {
  // Expose the live world for play-testing and debugging.
  window.__turkeyTrot = { world, screen, sound, input };
  requestAnimationFrame(frame);
}
