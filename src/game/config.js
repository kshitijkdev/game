export const CONFIG = {
  CANVAS_WIDTH: 960,
  CANVAS_HEIGHT: 540,

  // Crisp Level Devil physics
  PLAYER_W: 24,
  PLAYER_H: 34,
  MOVE_SPEED: 300,
  ACCEL_GROUND: 3000,
  ACCEL_AIR: 2100,
  FRICTION: 2800,
  GRAVITY: 1700,
  FALL_GRAVITY_MULT: 1.4,
  MAX_FALL_SPEED: 820,
  JUMP_VELOCITY: -600,

  // Tight, responsive game feel
  COYOTE_TIME: 0.10,
  JUMP_BUFFER: 0.11,

  // Optional Pebble (Normal mode only — subtle slow cooldown so traps still shock!)
  PEBBLE_SPEED: 490,
  PEBBLE_GRAVITY: 900,
  PEBBLE_COOLDOWN: 1.25,
  PEBBLE_MAX_RANGE: 280,
  PEBBLE_RADIUS: 5,

  // Trap timings
  FAKE_FLOOR_DELAY: 0.11,
  DOOR_SLIDE_SPEED: 620,
  HITSTOP_DEATH: 0.04,
  RESPAWN_DELAY: 0.25,
  LEVEL_CLEAR_DELAY: 0.55,

  // 3 Extreme Modes (no "troll" mode name!)
  MODES: {
    normal: {
      id: 'normal',
      label: 'NORMAL',
      short: 'N',
      desc: 'Extreme deceptive traps. Expect the unexpected.',
      allowPebble: true,
      paletteIndex: 0,
    },
    medium: {
      id: 'medium',
      label: 'MEDIUM',
      short: 'M',
      desc: 'Faster chained traps. No probe pebble.',
      allowPebble: false,
      paletteIndex: 1,
    },
    hard: {
      id: 'hard',
      label: 'HARD',
      short: 'H',
      desc: 'Nightmare precision & ruthless ambushes.',
      allowPebble: false,
      paletteIndex: 2,
    },
  },

  // Warm flat Level Devil palettes per mode (with subtle depth tones)
  PALETTES: {
    normal: {
      bg: '#F2C97D',
      bgAccent: '#E7B963',
      wall: '#5A3118',
      wallTop: '#713F20',
      ink: '#1D1008',
      door: '#1D1008',
      doorGlow: '#FFF8EC',
      spike: '#2D1409',
      hazard: '#C82333',
      cream: '#FFF8EC',
    },
    medium: {
      bg: '#E8A594',
      bgAccent: '#DC927F',
      wall: '#561B23',
      wallTop: '#702530',
      ink: '#1D090C',
      door: '#1D090C',
      doorGlow: '#FFF5F5',
      spike: '#2A090E',
      hazard: '#B91C1C',
      cream: '#FFF5F5',
    },
    hard: {
      bg: '#D0C2E6',
      bgAccent: '#BEAADB',
      wall: '#2C1B44',
      wallTop: '#3E285E',
      ink: '#140B21',
      door: '#140B21',
      doorGlow: '#FAF5FF',
      spike: '#1E0E30',
      hazard: '#E11D48',
      cream: '#FAF5FF',
    },
  },
};
