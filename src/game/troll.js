// LEVEL TROLLERS — Custom 19-line troll list (ONLY these on deaths, shuffle-bag repeat!)
// Backward-compatible exports: QUOTES, CLEAR_QUOTES, LEVEL_INTRO_QUOTES, TrollBanner
// Helpers: pickDeathQuote, pickIntroQuote, pickClearQuote

const ONLY_TROLLS = [
  'Cooked.',
  'Folded.',
  'Zero aura.',
  'Clean flop.',
  'Embarrassing.',
  'NPC move.',
  'Airball.',
  'Try harder.',
  'Skill issue.',
  'Warmup over?',
  'Wrong lobby.',
  'Free kills.',
  'Baited.',
  'Bot walk.',
  'Negative aura.',
  'Exposed.',
  'Delete the game.',
  'Choker.',
  'Retire please.',
];

// All death troll categories point strictly to ONLY_TROLLS
export const QUOTES = {
  spike: ONLY_TROLLS,
  pit: ONLY_TROLLS,
  saw: ONLY_TROLLS,
  dart: ONLY_TROLLS,
  crusher: ONLY_TROLLS,
  fakeDoor: ONLY_TROLLS,
  runawayDoor: ONLY_TROLLS,
  gravity: ONLY_TROLLS,
  reverse: ONLY_TROLLS,
  wallPush: ONLY_TROLLS,
  bridge: ONLY_TROLLS,
  mirror: ONLY_TROLLS,
  boss: ONLY_TROLLS,
  generic: ONLY_TROLLS,
  opening_pit: ONLY_TROLLS,
  fake_floor: ONLY_TROLLS,
  hidden_spike: ONLY_TROLLS,
  moving_spike: ONLY_TROLLS,
  push_wall: ONLY_TROLLS,
  fake_shortcut: ONLY_TROLLS,
  moving_door: ONLY_TROLLS,
  fake_door: ONLY_TROLLS,
  gaslight: ONLY_TROLLS,
  fall: ONLY_TROLLS,
  retry_streak: ONLY_TROLLS,
  pebble_expose: ONLY_TROLLS,
};

// Keep exported shapes intact, all strictly using ONLY_TROLLS
export const LEVEL_DEATH_QUOTES = Object.fromEntries(
  ['N', 'M', 'H'].flatMap((prefix) =>
    Array.from({ length: 10 }, (_, i) => [`${prefix}-${i + 1}`, ONLY_TROLLS])
  )
);

export const STREAK_QUOTES = {
  tier1: ONLY_TROLLS,
  tier2: ONLY_TROLLS,
  tier3: ONLY_TROLLS,
  tier4: ONLY_TROLLS,
};

export const LEVEL_INTRO_QUOTES = {
  normal: Array(10).fill([]),
  medium: Array(10).fill([]),
  hard: Array(10).fill([]),
};

const ONLY_VICTORY = [
  'Aura farmed.',
  'Goated run.',
  'Crowned.',
  'Crown earned.',
  'Earned W.',
  'GG, well played.',
  'Pure fire.',
  'No cap, fire.',
  'GOAT move.',
  '10/10 run.',
  'High IQ play.',
  'You crushed it.',
  'Level owned.',
  'Killed it.',
  'Top tier.',
];

// Victory / clear quotes point strictly to ONLY_VICTORY
export const CLEAR_QUOTES = {
  normal: Array(10).fill(ONLY_VICTORY),
  medium: Array(10).fill(ONLY_VICTORY),
  hard: Array(10).fill(ONLY_VICTORY),
};

export const MODE_CLEAR_QUOTES = {
  normal: ONLY_VICTORY,
  medium: ONLY_VICTORY,
  hard: ONLY_VICTORY,
};

export const FINAL_BOSS_CLEAR_QUOTES = ONLY_VICTORY;

export const REDEMPTION_CLEAR_QUOTES = ONLY_VICTORY;

// ============================================================================
// SHUFFLE-BAG ENGINE (Cycles all 19 trolls without repeating until all shown)
// ============================================================================
const shuffleBags = new Map();
const lastByBag = new Map();
let lastGlobalQuote = '';

function drawFromBag(bagKey, pool) {
  if (!pool || pool.length === 0) return '';
  if (pool.length === 1) {
    lastGlobalQuote = pool[0];
    return pool[0];
  }

  let bag = shuffleBags.get(bagKey);
  if (!bag || bag.length === 0) {
    bag = [...pool];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    const prev = lastByBag.get(bagKey);
    if (prev !== undefined && bag[bag.length - 1] === prev) {
      [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    }
    shuffleBags.set(bagKey, bag);
  }

  if (bag.length > 1 && bag[bag.length - 1] === lastGlobalQuote) {
    const swapIdx = bag.length - 2;
    [bag[swapIdx], bag[bag.length - 1]] = [bag[bag.length - 1], bag[swapIdx]];
  }

  const line = bag.pop();
  lastByBag.set(bagKey, line);
  lastGlobalQuote = line;
  return line;
}

export function pickDeathQuote() {
  return drawFromBag('onlyTrolls', ONLY_TROLLS);
}

export function pickIntroQuote() {
  return '';
}

export function pickClearQuote() {
  return drawFromBag('onlyVictory', ONLY_VICTORY);
}

// ============================================================================
// BANNER STATE CONTROLLER (backward-compatible)
// ============================================================================
export class TrollBanner {
  constructor() {
    this.text = '';
    this.mode = 'taunt';
    this.timer = 0;
    this.duration = 1.6;
    this.bounce = 0;
  }

  reset() {
    this.text = '';
    this.mode = 'taunt';
    this.timer = 0;
    this.bounce = 0;
  }

  say(category, opts = {}) {
    if (this.mode === 'shattered') return;
    const msg = opts.text !== undefined ? opts.text : drawFromBag('onlyTrolls', ONLY_TROLLS);
    if (!msg) return;
    this.text = msg;
    this.mode = opts.mode || 'taunt';
    this.duration = opts.duration || 1.45;
    this.timer = this.duration;
    this.bounce = 1;
  }

  sayIntro() {
    // Intros kept silent — quotes only on death & victory
  }

  sayDeath() {
    if (this.mode === 'shattered') return;
    const msg = pickDeathQuote();
    if (!msg) return;
    this.text = msg;
    this.mode = 'taunt';
    this.duration = 1.6;
    this.timer = this.duration;
    this.bounce = 1;
  }

  sayClear(gameMode, levelIndex, opts = {}) {
    const msg = pickClearQuote(gameMode, levelIndex, opts);
    if (!msg) return;
    this.text = msg;
    this.mode = 'clear';
    this.duration = opts.duration || 1.75;
    this.timer = this.duration;
    this.bounce = 1.15;
  }

  shatter() {
    this.mode = 'shattered';
    this.timer = 0;
    this.text = '';
  }

  update(dt) {
    if (this.timer > 0) this.timer = Math.max(0, this.timer - dt);
    if (this.bounce > 0) this.bounce = Math.max(0, this.bounce - dt * 5.8);
  }

  get visibility() {
    if (this.mode === 'shattered' || this.timer <= 0) return 0;
    if (this.timer < 0.28) return this.timer / 0.28;
    return 1;
  }
}
