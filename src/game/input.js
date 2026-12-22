// Unified keyboard + touch input manager

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.touch = { left: false, right: false, jump: false, pebble: false };
    this._jumpQueued = false;
    this._pebbleQueued = false;
    this._restartQueued = false;
    this._muteQueued = false;
    this._menuQueued = false;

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

    this._onBlur = () => {
      this.keys.clear();
      this.touch = { left: false, right: false, jump: false, pebble: false };
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);

    this._bindTouchButtons();
  }

  _bindTouchButtons() {
    const buttons = document.querySelectorAll('.touch-btn[data-key]');
    buttons.forEach((btn) => {
      const key = btn.dataset.key;
      const press = (e) => {
        e.preventDefault();
        this.touch[key] = true;
        if (key === 'jump') this._jumpQueued = true;
        if (key === 'pebble') this._pebbleQueued = true;
      };
      const release = (e) => {
        e.preventDefault();
        this.touch[key] = false;
      };
      btn.addEventListener('touchstart', press, { passive: false });
      btn.addEventListener('touchend', release, { passive: false });
      btn.addEventListener('touchcancel', release, { passive: false });
      btn.addEventListener('mousedown', press);
      btn.addEventListener('mouseup', release);
      btn.addEventListener('mouseleave', release);
    });
  }

  getMoveAxis() {
    const left = this.keys.has('KeyA') || this.keys.has('ArrowLeft') || this.touch.left;
    const right = this.keys.has('KeyD') || this.keys.has('ArrowRight') || this.touch.right;
    return (right ? 1 : 0) - (left ? 1 : 0);
  }

  isJumpHeld() {
    return (
      this.keys.has('Space') ||
      this.keys.has('KeyW') ||
      this.keys.has('ArrowUp') ||
      this.touch.jump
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
