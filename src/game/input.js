// Unified keyboard + touch input manager

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.pointers = new Map();
    this.reset();

    this._onKeyDown = (e) => {
      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      const isFresh = !this.keys.has(code);
      this.keys.add(code);

      if (isFresh) {
        if (code === 'Space' || code === 'KeyW' || code === 'ArrowUp') {
          this._jumpQueued = true;
        }
        if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyE' || code === 'KeyF') {
          this._pebbleQueued = true;
        }
        if (code === 'KeyR') {
          this._restartQueued = true;
        }
        if (code === 'KeyM') {
          this._muteQueued = true;
        }
        if (code === 'Escape' || code === 'Tab') {
          this._menuQueued = true;
        }
      }
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', () => this.reset());
    window.addEventListener('pagehide', () => this.reset());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.reset();
    });
    window.screen.orientation?.addEventListener('change', () => this.reset());
    this._bindTouchButtons();
  }

  reset() {
    this.keys.clear();
    for (const button of this.pointers.values()) button?.classList.remove('pressed');
    this.pointers.clear();
    this._jumpQueued = this._pebbleQueued = false;
    this._restartQueued = this._muteQueued = this._menuQueued = false;
  }

  _setPointer(id, button) {
    const previous = this.pointers.get(id);
    if (previous === button) return;
    this.pointers.delete(id);
    if (previous && !this._held(previous.dataset.key)) previous.classList.remove('pressed');
    if (button === undefined) return;

    // Keep tracking a thumb crossing the gap between directional buttons.
    this.pointers.set(id, button);
    if (!button) return;
    button.classList.add('pressed');
    if (button.dataset.key === 'jump') this._jumpQueued = true;
    if (button.dataset.key === 'pebble') this._pebbleQueued = true;
  }

  _held(key) {
    for (const button of this.pointers.values()) {
      if (button?.dataset.key === key) return true;
    }
    return false;
  }

  _bindTouchButtons() {
    for (const button of document.querySelectorAll('.touch-btn[data-key]')) {
      button.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        this._setPointer(event.pointerId, button);
      });
      button.addEventListener('pointermove', (event) => {
        if (!this.pointers.has(event.pointerId) || !button.matches('[data-key="left"], [data-key="right"]')) return;
        const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('.touch-btn');
        this._setPointer(event.pointerId, target?.parentElement === button.parentElement ? target : null);
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        button.addEventListener(type, (event) => this._setPointer(event.pointerId, undefined));
      }
      button.addEventListener('contextmenu', (event) => event.preventDefault());
    }
  }

  getMoveAxis() {
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this._held('left');
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this._held('right');
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  isJumpHeld() {
    return (
      this.keys.has('Space') ||
      this.keys.has('KeyW') ||
      this.keys.has('ArrowUp') ||
      this._held('jump')
    );
  }

  consumeJumpPress() {
    const val = this._jumpQueued;
    this._jumpQueued = false;
    return val;
  }

  consumePebblePress() {
    const val = this._pebbleQueued;
    this._pebbleQueued = false;
    return val;
  }

  consumeRestartPress() {
    const val = this._restartQueued;
    this._restartQueued = false;
    return val;
  }

  consumeMutePress() {
    const val = this._muteQueued;
    this._muteQueued = false;
    return val;
  }

  consumeMenuPress() {
    const val = this._menuQueued;
    this._menuQueued = false;
    return val;
  }
}
