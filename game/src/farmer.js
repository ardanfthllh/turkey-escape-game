// Turkey Trot — the farmer: the threat that never stops coming.
// He runs behind the turkey, arms out, shouting. Every stumble lets him
// lunge closer; clean running lets him drift back. When the gap closes,
// dinner is served.

import { GROUND_Y, PALETTE, RUN } from './config.js';

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = RUN.farmerGapStart;
    this.runPhase = 0;
    this.shout = 0;
  }

  // x of the farmer's front edge, in world pixels.
  get x() {
    return 230 - this.gap - 64;
  }

  lunge() {
    this.gap = Math.max(RUN.farmerCatchGap, this.gap - RUN.farmerLunge);
    this.shout = 0.8;
  }

  update(dt, speed) {
    this.runPhase += dt * (speed / 24);
    if (this.shout > 0) this.shout -= dt;
    // Clean running: the turkey pulls away, a little at a time.
    this.gap = Math.min(RUN.farmerGapStart, this.gap + RUN.farmerDriftBack * dt);
  }

  get caught() {
    return this.gap <= RUN.farmerCatchGap;
  }

  draw(ctx, time) {
    const x = this.x;
    const y = GROUND_Y - 96;
    const legSwing = Math.sin(this.runPhase * 2) * 9;
    const armWave = Math.sin(this.runPhase * 2 + 1) * 6;

    ctx.save();
    ctx.translate(x, y);
    // Shout bubble when he lunges.
    if (this.shout > 0) {
      ctx.fillStyle = '#fff3d6';
      ctx.strokeStyle = '#5b2d12';
      ctx.lineWidth = 2;
      const bw = 134;
      const bh = 34;
      ctx.beginPath();
      ctx.roundRect(6, -52, bw, bh, 10);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(30, -18);
      ctx.lineTo(22, -6);
      ctx.lineTo(44, -18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#c0392b';
      ctx.font = 'bold 16px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GET BACK HERE!', 6 + bw / 2, -29);
    }
    // Legs.
    ctx.strokeStyle = PALETTE.farmerPants;
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(26, 66);
    ctx.lineTo(26 + legSwing, 94);
    ctx.moveTo(40, 66);
    ctx.lineTo(40 - legSwing, 94);
    ctx.stroke();
    // Body: overalls over a checked shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.beginPath();
    ctx.roundRect(14, 34, 40, 36, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerPants;
    ctx.fillRect(14, 52, 40, 18);
    ctx.fillStyle = '#f7d154';
    ctx.fillRect(24, 40, 6, 6);
    ctx.fillRect(38, 40, 6, 6);
    // Arms reaching forward for the turkey.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(48, 42);
    ctx.lineTo(66, 36 + armWave);
    ctx.moveTo(48, 50);
    ctx.lineTo(64, 52 - armWave);
    ctx.stroke();
    // Hands.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(67, 36 + armWave, 5, 0, Math.PI * 2);
    ctx.arc(65, 52 - armWave, 5, 0, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(34, 22, 13, 0, Math.PI * 2);
    ctx.fill();
    // Angry moustache and brows.
    ctx.fillStyle = '#4a2c14';
    ctx.fillRect(26, 26, 16, 4);
    ctx.beginPath();
    ctx.moveTo(24, 14);
    ctx.lineTo(32, 11);
    ctx.lineTo(32, 14);
    ctx.closePath();
    ctx.moveTo(44, 14);
    ctx.lineTo(36, 11);
    ctx.lineTo(36, 14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(29, 20, 1.8, 0, Math.PI * 2);
    ctx.arc(39, 20, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(34, 12, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(34, 8, 12, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
