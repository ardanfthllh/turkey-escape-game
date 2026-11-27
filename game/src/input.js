// Turkey Trot — keyboard and mouse, and nothing else.
// The game reads keys and clicks and turns them into plain actions the
// world understands: jump, duck, start, restart, pause, mute.

export class Input {
  constructor(canvas, hooks) {
    this.hooks = hooks;
    this.keys = new Set();
    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.keys.add(event.code);
      this.handleCode(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.hooks.onPress(event.clientX, event.clientY);
    });
    window.addEventListener('blur', () => {
      this.keys.clear();
    });
  }

  handleCode(code) {
    const { onJump, onDuck, onStart, onRestart, onPause, onMute } = this.hooks;
    switch (code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        onJump();
        break;
      case 'ArrowDown':
      case 'KeyS':
        onDuck();
        break;
      case 'Enter':
        onStart();
        break;
      case 'KeyR':
        onRestart();
        break;
      case 'KeyP':
      case 'Escape':
        onPause();
        break;
      case 'KeyM':
        onMute();
        break;
      default:
        break;
    }
  }
}
