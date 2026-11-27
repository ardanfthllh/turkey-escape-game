// Turkey Trot — the snacks worth running for.
// Corn is everywhere, pumpkin pie is rarer and worth more, and a golden
// feather is the rarest of all. They float just above the ground so the
// turkey grabs them by running through them.

import { GROUND_Y, PALETTE, SCORES } from './config.js';

export const KIND_CORN = 'corn';
export const KIND_PIE = 'pie';
export const KIND_FEATHER = 'feather';

export const PICKUP_SCORES = {
  [KIND_CORN]: SCORES.corn,
  [KIND_PIE]: SCORES.pie,
  [KIND_FEATHER]: SCORES.feather,
};

export class Pickup {
  constructor(kind, x, y) {
    this.kind = kind;
    this.x = x;
    this.y = y;
    this.width = kind === KIND_FEATHER ? 34 : 30;
    this.height = kind === KIND_FEATHER ? 34 : 30;
    this.taken = false;
    this.bobPhase = Math.random() * Math.PI * 2;
    this.baseY = y;
  }

  get score() {
    return PICKUP_SCORES[this.kind];
  }

  update(dt, scrollSpeed) {
    this.x -= scrollSpeed * dt;
    this.bobPhase += dt * 4;
    this.y = this.baseY + Math.sin(this.bobPhase) * 5;
  }

  box() {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }

  draw(ctx) {
    switch (this.kind) {
      case KIND_CORN:
        this.drawCorn(ctx);
        break;
      case KIND_PIE:
        this.drawPie(ctx);
        break;
      case KIND_FEATHER:
        this.drawFeather(ctx);
        break;
      default:
        break;
    }
  }

  drawCorn(ctx) {
    // A corn cob, tilted, with a green husk.
    ctx.save();
    ctx.translate(this.x + 15, this.y + 15);
    ctx.rotate(-0.5);
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a92c';
    for (let row = -1; row <= 1; row += 1) {
      for (let col = -1; col <= 1; col += 1) {
        ctx.beginPath();
        ctx.arc(col * 5, row * 7, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#5e8c3a';
    ctx.beginPath();
    ctx.moveTo(-8, 10);
    ctx.lineTo(0, 22);
    ctx.lineTo(8, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawPie(ctx) {
    // A slice of pumpkin pie on a little plate.
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.ellipse(this.x + 15, this.y + 24, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.pie;
    ctx.beginPath();
    ctx.moveTo(this.x + 2, this.y + 22);
    ctx.lineTo(this.x + 28, this.y + 22);
    ctx.lineTo(this.x + 15, this.y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#a34d1e';
    ctx.beginPath();
    ctx.moveTo(this.x + 2, this.y + 22);
    ctx.lineTo(this.x + 28, this.y + 22);
    ctx.lineTo(this.x + 15, this.y + 4);
    ctx.closePath();
    ctx.globalAlpha = 0.45;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(this.x + 15, this.y + 6, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFeather(ctx) {
    // A golden feather, glowing and spinning gently.
    ctx.save();
    ctx.translate(this.x + 17, this.y + 17);
    ctx.rotate(Math.sin(this.bobPhase * 0.7) * 0.3);
    ctx.fillStyle = PALETTE.featherGold;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a92c';
    ctx.beginPath();
    ctx.ellipse(0, -4, 3, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b57e1e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }
}
