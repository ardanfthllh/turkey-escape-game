// Turkey Trot — the turkey: its physics, its shape, its panic.
// The turkey runs in place at TURKEY_X while the world scrolls past it.
// It jumps, ducks, flaps when it lands, and blinks while it has mercy time.

import { GROUND_Y, PALETTE, PLAYER, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y - PLAYER.height;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.duckTime = 0;
    this.mercy = 0;
    this.runPhase = 0;
    this.flap = 0;
    // Jumps used since leaving the ground: one from the ground, one
    // more in the air, so the turkey can hop again over a second
    // obstacle instead of landing on it.
    this.jumps = 0;
  }

  get width() {
    return PLAYER.width;
  }

  get height() {
    return this.ducking ? PLAYER.duckHeight : PLAYER.height;
  }

  get bottom() {
    return this.y + this.height;
  }

  jump() {
    if (this.onGround) {
      this.vy = -PLAYER.jumpVelocity;
      this.onGround = false;
      this.ducking = false;
      this.jumps = 1;
      this.flap = 0.25;
      return true;
    }
    // A second, smaller hop in the air.
    if (this.jumps < 2) {
      this.vy = -PLAYER.jumpVelocity * 0.88;
      this.jumps = 2;
      this.flap = 0.25;
      return true;
    }
    return false;
  }

  duck() {
    if (!this.onGround) return false;
    this.ducking = true;
    this.duckTime = 0.45;
    return true;
  }

  update(dt, speed) {
    this.runPhase += dt * (speed / 28);
    if (this.flap > 0) this.flap -= dt;
    if (this.mercy > 0) this.mercy -= dt;
    if (this.duckTime > 0) {
      this.duckTime -= dt;
      if (this.duckTime <= 0) this.ducking = false;
    }
    if (!this.onGround) {
      this.vy += PLAYER.gravity * dt;
      this.y += this.vy * dt;
      if (this.bottom >= GROUND_Y) {
        this.y = GROUND_Y - this.height;
        this.vy = 0;
        this.onGround = true;
        this.jumps = 0;
      }
    } else {
      // On the ground the turkey's top follows its posture: standing it
      // is tall, ducking it is low — and the collision box follows it.
      this.y = GROUND_Y - this.height;
    }
  }

  // The collision box the world tests against obstacles and pickups.
  box() {
    const pad = 8;
    return {
      x: this.x + pad,
      y: this.y + 4,
      width: this.width - pad * 2,
      height: this.height - 4,
    };
  }

  draw(ctx, time) {
    // Mercy blink: the turkey flickers while it cannot be hurt again.
    if (this.mercy > 0 && Math.floor(time * 14) % 2 === 0) return;
    const x = this.x;
    const y = this.y;
    const w = this.width;
    const h = this.height;
    const bob = this.onGround ? Math.sin(this.runPhase * 2) * 2 : 0;
    const legSwing = this.onGround ? Math.sin(this.runPhase * 2) * 7 : 0;

    ctx.save();
    ctx.translate(x, y + bob);

    if (this.ducking) {
      this.drawDucking(ctx, w, h);
    } else {
      this.drawRunning(ctx, w, h, legSwing, time);
    }
    ctx.restore();
  }

  drawRunning(ctx, w, h, legSwing, time) {
    // Fanned tail feathers behind the body.
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.translate(16, 26);
      ctx.rotate(i * 0.42);
      ctx.beginPath();
      ctx.ellipse(-16, 0, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(38, 34, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly patch.
    ctx.fillStyle = PALETTE.turkeyFeather;
    ctx.beginPath();
    ctx.ellipse(44, 40, 15, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing, flapping while airborne.
    const wingLift = this.onGround ? Math.sin(this.runPhase * 2) * 3 : -14 - Math.sin(time * 30) * 6;
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(36, 30 + wingLift * 0.4, 16, 9, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Legs, scissoring as it runs.
    ctx.strokeStyle = PALETTE.turkeyBeak;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(32, 54);
    ctx.lineTo(32 + legSwing, 62);
    ctx.moveTo(46, 54);
    ctx.lineTo(46 - legSwing, 62);
    ctx.stroke();
    // Head and neck.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(62, 14, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wattle.
    ctx.fillStyle = PALETTE.turkeyRed;
    ctx.beginPath();
    ctx.ellipse(66, 24, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(70, 10);
    ctx.lineTo(82, 14);
    ctx.lineTo(70, 18);
    ctx.closePath();
    ctx.fill();
    // Panicked eye.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 10, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(65.5, 10, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  drawDucking(ctx, w, h) {
    // Crouched low: a flat brown blob with a head poking out front.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(36, 22, 30, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -1; i <= 1; i += 1) {
      ctx.save();
      ctx.translate(12, 18);
      ctx.rotate(i * 0.5 - 0.4);
      ctx.beginPath();
      ctx.ellipse(-14, 0, 15, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(64, 14, 9, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(70, 11);
    ctx.lineTo(80, 14);
    ctx.lineTo(70, 17);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(65, 11, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.arc(66.5, 11, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}
