// Turkey Trot — everything the eye sees.
// One canvas, one painter: the sky and scenery for the current stage, the
// ground, the turkey, the farmer, the obstacles and pickups, the HUD, and
// the title and end screens. All art is drawn shapes — no images load.

import { GROUND_Y, PALETTE, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function drawWorld(ctx, world, screen, time) {
  const stage = world.stage;
  const shakeX = world.shake > 0 ? (Math.random() - 0.5) * 7 : 0;
  const shakeY = world.shake > 0 ? (Math.random() - 0.5) * 5 : 0;
  ctx.save();
  ctx.translate(shakeX, shakeY);

  drawSky(ctx, stage, world, time);
  drawHills(ctx, stage, world);
  drawGround(ctx, stage, world);
  drawScenery(ctx, stage, world);

  for (const pickup of world.pickups) pickup.draw(ctx);
  for (const obstacle of world.obstacles) obstacle.draw(ctx, time);
  world.farmer.draw(ctx, time);
  world.turkey.draw(ctx, time);

  if (screen === SCREEN_PLAY) drawHud(ctx, world);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world, time);
  if (screen === SCREEN_OVER) drawOver(ctx, world);
  if (screen === SCREEN_WIN) drawWin(ctx, world);

  ctx.restore();
}

function drawSky(ctx, stage, world, time) {
  const gradient = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  gradient.addColorStop(0, stage.skyTop);
  gradient.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, GROUND_Y);
  // The low autumn sun, kept clear of the HUD at the top corners.
  ctx.fillStyle = 'rgba(255, 244, 200, 0.95)';
  ctx.beginPath();
  ctx.arc(840, 96, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 200, 0.35)';
  ctx.beginPath();
  ctx.arc(840, 96, 74, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.85)';
  const cloudOffset = (world.sceneryOffset * 0.15) % 1400;
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 360 + 120 - cloudOffset) % 1400 + 1400) % 1400 - 60;
    const cy = 60 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 38, cy + 8, 36, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Falling leaves.
  ctx.fillStyle = 'rgba(200, 90, 30, 0.8)';
  for (let i = 0; i < 10; i += 1) {
    const lx = ((i * 173 + time * 24) % 1340) - 30;
    const ly = 120 + ((i * 97 + time * 55) % 420);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 2 + i);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

function drawHills(ctx, stage, world) {
  const offset = (world.sceneryOffset * 0.35) % 1280;
  ctx.fillStyle = stage.hills;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = -1280; x <= 1280; x += 160) {
    const px = x - offset;
    ctx.quadraticCurveTo(px + 80, GROUND_Y - 120, px + 160, GROUND_Y);
  }
  ctx.lineTo(VIEW.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawGround(ctx, stage, world) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = stage.dirt;
  ctx.fillRect(0, GROUND_Y, VIEW.width, 10);
  // Pebbles and grass tufts scrolling past.
  const offset = world.sceneryOffset % 90;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  for (let x = -90; x < VIEW.width + 90; x += 90) {
    const px = x - offset;
    ctx.beginPath();
    ctx.ellipse(px + 30, GROUND_Y + 46, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(px + 62, GROUND_Y + 82, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#4e7a2e';
  ctx.lineWidth = 3;
  for (let x = -90; x < VIEW.width + 90; x += 90) {
    const px = x - offset;
    ctx.beginPath();
    ctx.moveTo(px + 12, GROUND_Y);
    ctx.lineTo(px + 8, GROUND_Y - 12);
    ctx.moveTo(px + 16, GROUND_Y);
    ctx.lineTo(px + 20, GROUND_Y - 10);
    ctx.stroke();
  }
}

function drawScenery(ctx, stage, world) {
  const offset = world.sceneryOffset % 640;
  // Trees in the farmyard and forest, a barn in the barn stage, a kitchen
  // window and pots in the kitchen stage.
  for (let i = 0; i < 3; i += 1) {
    const px = ((i * 640 + 200 - world.sceneryOffset * 0.6) % 1920 + 1920) % 1920 - 320;
    if (stage.name === 'KITCHEN') {
      drawKitchenWindow(ctx, px);
    } else if (stage.name === 'BARN') {
      drawBarn(ctx, px, i);
    } else {
      drawTree(ctx, px, 60 + (i % 2) * 22);
    }
  }
  // The forest gate at the end of the run.
  if (stage.name === 'FOREST GATE') {
    ctx.fillStyle = '#3a5a22';
    ctx.fillRect(1180, GROUND_Y - 190, 16, 190);
    ctx.fillRect(1120, GROUND_Y - 190, 16, 190);
    ctx.fillStyle = '#6e451f';
    ctx.beginPath();
    ctx.roundRect(1100, GROUND_Y - 210, 116, 26, 10);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST', 1158, GROUND_Y - 192);
  }
}

function drawTree(ctx, x, size) {
  ctx.fillStyle = '#6e451f';
  ctx.fillRect(x - 5, GROUND_Y - size, 10, size);
  ctx.fillStyle = '#c96a1e';
  ctx.beginPath();
  ctx.arc(x, GROUND_Y - size - 22, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e08a2e';
  ctx.beginPath();
  ctx.arc(x - 20, GROUND_Y - size - 8, 22, 0, Math.PI * 2);
  ctx.arc(x + 22, GROUND_Y - size - 10, 24, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, i) {
  if (i === 1) {
    drawTree(ctx, x, 70);
    return;
  }
  ctx.fillStyle = '#a33327';
  ctx.beginPath();
  ctx.moveTo(x - 70, GROUND_Y);
  ctx.lineTo(x - 70, GROUND_Y - 110);
  ctx.lineTo(x, GROUND_Y - 150);
  ctx.lineTo(x + 70, GROUND_Y - 110);
  ctx.lineTo(x + 70, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7e2a20';
  ctx.beginPath();
  ctx.moveTo(x - 70, GROUND_Y - 110);
  ctx.lineTo(x, GROUND_Y - 150);
  ctx.lineTo(x + 70, GROUND_Y - 110);
  ctx.lineTo(x + 56, GROUND_Y - 110);
  ctx.lineTo(x, GROUND_Y - 138);
  ctx.lineTo(x - 56, GROUND_Y - 110);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7d154';
  ctx.beginPath();
  ctx.roundRect(x - 22, GROUND_Y - 62, 44, 62, 4);
  ctx.fill();
  ctx.strokeStyle = '#7e2a20';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 22, GROUND_Y - 62);
  ctx.lineTo(x + 22, GROUND_Y);
  ctx.moveTo(x + 22, GROUND_Y - 62);
  ctx.lineTo(x - 22, GROUND_Y);
  ctx.stroke();
}

function drawKitchenWindow(ctx, x) {
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x - 46, GROUND_Y - 190, 92, 110, 8);
  ctx.fill();
  ctx.strokeStyle = '#5b2d12';
  ctx.lineWidth = 4;
  ctx.strokeRect(x - 46, GROUND_Y - 190, 92, 110);
  ctx.beginPath();
  ctx.moveTo(x, GROUND_Y - 190);
  ctx.lineTo(x, GROUND_Y - 80);
  ctx.moveTo(x - 46, GROUND_Y - 135);
  ctx.lineTo(x + 46, GROUND_Y - 135);
  ctx.stroke();
  ctx.fillStyle = '#7a9cc6';
  ctx.beginPath();
  ctx.arc(x - 20, GROUND_Y - 160, 14, 0, Math.PI * 2);
  ctx.fill();
}

function drawHud(ctx, world) {
  const snap = world.snapshot();
  // Top bar.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 420, 64, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px "Trebuchet MS", sans-serif';
  ctx.fillText(`SCORE ${snap.score}`, 32, 40);
  ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
  ctx.fillText(`${snap.distance} m  ·  ${snap.stage}`, 32, 64);
  // Lives as hearts, top right.
  for (let i = 0; i < 3; i += 1) {
    const hx = VIEW.width - 40 - i * 42;
    const hy = 40;
    ctx.fillStyle = i < snap.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 8);
    ctx.bezierCurveTo(hx - 14, hy - 6, hx - 6, hy - 16, hx, hy - 6);
    ctx.bezierCurveTo(hx + 6, hy - 16, hx + 14, hy - 6, hx, hy + 8);
    ctx.fill();
  }
  // Farmer closeness: a little warning bar under the hearts.
  const danger = 1 - (snap.farmerGap - 46) / (150 - 46);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, VIEW.width - 190, 62, 160, 12, 6);
  ctx.fill();
  ctx.fillStyle = danger > 0.66 ? '#e74c3c' : danger > 0.33 ? '#f39c12' : '#2ecc71';
  roundRect(ctx, VIEW.width - 190, 62, 160 * Math.max(0, Math.min(1, danger)), 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('FARMER', VIEW.width - 196, 72);
  // Slow warning.
  if (world.slowTimer > 0) {
    ctx.fillStyle = '#f39c12';
    ctx.font = 'bold 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STUCK IN THE MUD!', VIEW.width / 2, 110);
  }
}

function drawTitle(ctx, world, time) {
  ctx.fillStyle = 'rgba(30, 14, 4, 0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const bounce = Math.sin(time * 2.4) * 6;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 92px "Trebuchet MS", sans-serif';
  ctx.fillText('TURKEY TROT', VIEW.width / 2, 210 + bounce);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
  ctx.fillText('The Great Thanksgiving Escape', VIEW.width / 2, 262 + bounce);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '20px "Trebuchet MS", sans-serif';
  ctx.fillText('The farmer wants you for dinner. Run 1000 m to the forest gate!', VIEW.width / 2, 330);
  ctx.fillText('Jump the hay, fences and ovens  ·  Duck under the flying knives', VIEW.width / 2, 362);
  ctx.fillText('Grab corn and pie  ·  Don\'t let the farmer catch you', VIEW.width / 2, 394);
  const pulse = 0.65 + Math.sin(time * 4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 30px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', VIEW.width / 2, 470);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff3d6';
  ctx.font = '17px "Trebuchet MS", sans-serif';
  ctx.fillText('SPACE / ↑ jump (twice for a double hop)  ·  ↓ duck  ·  P pause  ·  M sound', VIEW.width / 2, 520);
  ctx.fillText('A free entry for make.fun — built by an AI agent for @ardanfthllh', VIEW.width / 2, 560);
}

function endPanel(ctx, title, titleColor, lines, score, best) {
  ctx.fillStyle = 'rgba(30, 14, 4, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(40, 20, 8, 0.85)';
  roundRect(ctx, VIEW.width / 2 - 330, 150, 660, 340, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 64px "Trebuchet MS", sans-serif';
  ctx.fillText(title, VIEW.width / 2, 240);
  ctx.fillStyle = '#fff3d6';
  ctx.font = '21px "Trebuchet MS", sans-serif';
  lines.forEach((line, i) => {
    ctx.fillText(line, VIEW.width / 2, 292 + i * 32);
  });
  ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#ffd23f';
  ctx.fillText(`SCORE ${score}   ·   BEST ${best}`, VIEW.width / 2, 420);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px "Trebuchet MS", sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', VIEW.width / 2, 462);
}

function drawOver(ctx, world) {
  const snap = world.snapshot();
  endPanel(
    ctx,
    'CAUGHT!',
    '#e74c3c',
    ['The farmer got you. Dinner is served...', `You ran ${snap.distance} m through the ${snap.stage}.`],
    snap.score,
    snap.best,
  );
}

function drawWin(ctx, world) {
  const snap = world.snapshot();
  endPanel(
    ctx,
    'ESCAPED!',
    '#2ecc71',
    ['You made it to the forest gate — free at last!', 'No turkey dinner this Thanksgiving. Gobble gobble!'],
    snap.score,
    snap.best,
  );
}
