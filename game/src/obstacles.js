// Turkey Trot — the things between the turkey and the forest.
// Five kinds, each beaten a different way: hay bales and fences are jumped,
// the oven is jumped too but it is taller and it burns, the carving knife
// flies at head height so the turkey ducks under it, and the mud puddle
// only slows the turkey down.

import { GROUND_Y, PALETTE } from './config.js';

export const KIND_HAY = 'hay';
export const KIND_FENCE = 'fence';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_PUDDLE = 'puddle';

// Width, height and the height a jump must clear, per kind.
export const SHAPES = {
  [KIND_HAY]: { width: 64, height: 52, clearsAt: 60 },
  [KIND_FENCE]: { width: 46, height: 58, clearsAt: 66 },
  [KIND_OVEN]: { width: 78, height: 96, clearsAt: 104 },
  [KIND_KNIFE]: { width: 66, height: 20, clearsAt: 0 },
  [KIND_PUDDLE]: { width: 110, height: 12, clearsAt: 0 },
};

export class Obstacle {
  constructor(kind, x, speed) {
    this.kind = kind;
    this.x = x;
    this.speed = speed;
    const shape = SHAPES[kind];
    this.width = shape.width;
    this.height = shape.height;
    // Knives fly at the turkey's head height: a standing turkey is hit,
    // a ducking one slips under them.
    this.y = kind === KIND_KNIFE ? GROUND_Y - 62 : GROUND_Y - this.height;
    this.passed = false;
    this.wobble = Math.random() * Math.PI * 2;
  }

  get right() {
    return this.x + this.width;
  }

  update(dt, scrollSpeed) {
    this.x -= scrollSpeed * dt;
    if (this.kind === KIND_KNIFE) {
      this.wobble += dt * 6;
      this.y = GROUND_Y - 62 + Math.sin(this.wobble) * 6;
    }
  }

  box() {
    if (this.kind === KIND_PUDDLE) {
      return { x: this.x + 6, y: GROUND_Y - 6, width: this.width - 12, height: 6 };
    }
    return { x: this.x + 4, y: this.y + 4, width: this.width - 8, height: this.height - 4 };
  }

  draw(ctx, time) {
    switch (this.kind) {
      case KIND_HAY:
        this.drawHay(ctx);
        break;
      case KIND_FENCE:
        this.drawFence(ctx);
        break;
      case KIND_OVEN:
        this.drawOven(ctx, time);
        break;
      case KIND_KNIFE:
        this.drawKnife(ctx, time);
        break;
      case KIND_PUDDLE:
        this.drawPuddle(ctx);
        break;
      default:
        break;
    }
  }

  drawHay(ctx) {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(this.x + 32, this.y + 26, 32, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57e1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(this.x + 32, this.y + 26, 24, 18, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(this.x + 12, this.y + 14);
    ctx.lineTo(this.x + 52, this.y + 14);
    ctx.moveTo(this.x + 10, this.y + 30);
    ctx.lineTo(this.x + 54, this.y + 30);
    ctx.stroke();
  }

  drawFence(ctx) {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(this.x + 4, this.y + 6, 8, this.height - 6);
    ctx.fillRect(this.x + this.width - 12, this.y + 6, 8, this.height - 6);
    ctx.fillRect(this.x, this.y + 12, this.width, 8);
    ctx.fillRect(this.x, this.y + 32, this.width, 8);
    ctx.fillStyle = '#8a5f38';
    ctx.beginPath();
    ctx.moveTo(this.x + 4, this.y + 6);
    ctx.lineTo(this.x + 8, this.y - 4);
    ctx.lineTo(this.x + 12, this.y + 6);
    ctx.closePath();
    ctx.moveTo(this.x + this.width - 12, this.y + 6);
    ctx.lineTo(this.x + this.width - 8, this.y - 4);
    ctx.lineTo(this.x + this.width - 4, this.y + 6);
    ctx.closePath();
    ctx.fill();
  }

  drawOven(ctx, time) {
    // The oven: a black box with a glowing door and a licking flame.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.fillStyle = '#111116';
    ctx.beginPath();
    ctx.roundRect(this.x + 10, this.y + 34, this.width - 20, 44, 4);
    ctx.fill();
    const flicker = Math.sin(time * 9 + this.x) * 3;
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.moveTo(this.x + 18, this.y + 72);
    ctx.quadraticCurveTo(this.x + 28, this.y + 44 + flicker, this.x + 39, this.y + 60);
    ctx.quadraticCurveTo(this.x + 50, this.y + 44 - flicker, this.x + 60, this.y + 72);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.ovenFlame;
    ctx.beginPath();
    ctx.moveTo(this.x + 28, this.y + 72);
    ctx.quadraticCurveTo(this.x + 34, this.y + 56, this.x + 39, this.y + 66);
    ctx.quadraticCurveTo(this.x + 44, this.y + 56, this.x + 50, this.y + 72);
    ctx.closePath();
    ctx.fill();
    // Hot knobs and a "HOT!" sign.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.arc(this.x + 20, this.y + 16, 5, 0, Math.PI * 2);
    ctx.arc(this.x + 38, this.y + 16, 5, 0, Math.PI * 2);
    ctx.arc(this.x + 56, this.y + 16, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd23f';
    ctx.font = 'bold 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT!', this.x + this.width / 2, this.y + 30);
  }

  drawKnife(ctx, time) {
    // The carving knife, spinning slowly as it flies at head height.
    const cx = this.x + this.width / 2;
    const cy = this.y + this.height / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(time * 3 + this.x * 0.01) * 0.12);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-32, -5);
    ctx.lineTo(14, -6);
    ctx.lineTo(32, 0);
    ctx.lineTo(14, 6);
    ctx.lineTo(-32, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.beginPath();
    ctx.roundRect(-44, -6, 14, 12, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-28, -3, 34, 2);
    ctx.restore();
    // Motion streaks behind it.
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.x - 8, this.y + 6);
    ctx.lineTo(this.x - 26, this.y + 6);
    ctx.moveTo(this.x - 8, this.y + 14);
    ctx.lineTo(this.x - 20, this.y + 14);
    ctx.stroke();
  }

  drawPuddle(ctx) {
    ctx.fillStyle = 'rgba(90, 60, 30, 0.55)';
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2, GROUND_Y - 4, this.width / 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 235, 180, 0.35)';
    ctx.beginPath();
    ctx.ellipse(this.x + this.width / 2 - 14, GROUND_Y - 5, 18, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
