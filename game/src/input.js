// Keyboard and pointer input: jump, duck, and the confirm/restart key.
// The game polls `keys` each frame and consumes one-shot presses.
export class Input {
  constructor(canvas) {
    this.held = new Set();
    this.pressed = new Set();
    const down = (code) => {
      if (!this.held.has(code)) this.pressed.add(code);
      this.held.add(code);
    };
    const up = (code) => this.held.delete(code);
    window.addEventListener('keydown', (e) => {
      if (['Space', 'ArrowUp', 'ArrowDown', 'KeyR', 'Enter'].includes(e.code)) e.preventDefault();
      down(e.code);
    });
    window.addEventListener('keyup', (e) => up(e.code));
    canvas.addEventListener('pointerdown', () => down('Space'));
    window.addEventListener('pointerup', () => up('Space'));
  }
  /** True once per physical press of any of the given codes. */
  takePress(...codes) {
    for (const c of codes) {
      if (this.pressed.has(c)) { this.pressed.clear(); return true; }
    }
    return false;
  }
  isHeld(...codes) { return codes.some((c) => this.held.has(c)); }
  endFrame() { this.pressed.clear(); }
}
