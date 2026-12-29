// LEVEL TROLLERS — 30 Extreme Stages (10 NORMAL, 10 MEDIUM, 10 HARD)
// Full obstacle suite: sliding pits, fakes, hidden spikes, moving spikes, saws,
// wall darts, push walls, blink platforms, crushers, fake doors, gravity & mirror zones.

import { CONFIG } from './game/config.js';
import { audio } from './game/audio.js';
import { InputManager } from './game/input.js';
import { rectsOverlap, circleRectOverlap, stepPlayerPhysics } from './game/physics.js';
import { ParticleSystem } from './game/particles.js';
import { TrollBanner, pickClearQuote } from './game/troll.js';
import { LEVEL_SETS } from './game/levels.js';
import { renderGame, formatTime } from './game/renderer.js';

const STORAGE_KEY = 'level_trollers_v3';

// DOM Elements
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const titleOverlay = document.getElementById('titleOverlay');
const hubOverlay = document.getElementById('hubOverlay');
const victoryOverlay = document.getElementById('victoryOverlay');
const playBtn = document.getElementById('playBtn');
const levelsBtn = document.getElementById('levelsBtn');
const hubHomeBtn = document.getElementById('hubHomeBtn');
const hubCloseBtn = document.getElementById('hubCloseBtn');
const resetSaveBtn = document.getElementById('resetSaveBtn');
const hubProgressText = document.getElementById('hubProgressText');
const doorGrid = document.getElementById('doorGrid');
const modeSub = document.getElementById('modeSub');
const modeBtns = document.querySelectorAll('.mode-btn[data-mode]');
const victoryTitle = document.getElementById('victoryTitle');
const victoryQuote = document.getElementById('victoryQuote');
const statDeaths = document.getElementById('statDeaths');
const statTime = document.getElementById('statTime');
const pbLine = document.getElementById('pbLine');
const playAgainBtn = document.getElementById('playAgainBtn');
const victoryLevelsBtn = document.getElementById('victoryLevelsBtn');
const victoryHomeBtn = document.getElementById('victoryHomeBtn');

const touchLevel = document.getElementById('touchLevel');
const touchDeaths = document.getElementById('touchDeaths');
const touchPebble = document.getElementById('touchPebble');
const touchMute = document.getElementById('touchMute');
const input = new InputManager();
const particles = new ParticleSystem();
const troll = new TrollBanner();

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      return {
        cleared: data.cleared || { normal: [], medium: [], hard: [] },
        bestTime: data.bestTime || { normal: null, medium: null, hard: null },
      };
    }
  } catch {
    // ignore
  }
  return {
    cleared: { normal: [], medium: [], hard: [] },
    bestTime: { normal: null, medium: null, hard: null },
  };
}

function writeSave() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore
  }
}

let save = loadSave();

// State
let gameMode = 'normal';      // 'normal' | 'medium' | 'hard'
let screenMode = 'title';     // 'title' | 'stages' | 'playing' | 'hitstop' | 'respawning' | 'clearing' | 'victory'
let hubMode;
let hubReturn = 'title';

let levelIndex = 0;
let levelDeaths = Array(10).fill(0);
let deaths = 0;
let elapsedTime = 0;
let globalTime = 0;
let isFullRun = true;

let stateTimer = 0;
let shakeTime = 0;
let shakeStrength = 0;
let clearFlash = 0;
let pebbleCooldown = 0;
let gravityDir = 1;
let controlsSwapped = false;
let revealedFlags = new Set();

let player = null;
let solids = [];
let fakes = [];
let slidingFloors = [];
let movingPlatforms = [];
let blinks = [];
let pushWalls = [];
let spikes = [];
let movingSpikes = [];
let saws = [];
let darts = [];
let crushers = [];
let gravityGates = [];
let fakeDoors = [];
let exit = null;
let pebbles = [];

function currentLevels() {
  return LEVEL_SETS[gameMode] || LEVEL_SETS.normal;
}

function currentPalette() {
  return CONFIG.PALETTES[gameMode] || CONFIG.PALETTES.normal;
}

function syncCssTheme() {
  const pal = currentPalette();
  const root = document.documentElement.style;
  root.setProperty('--accent-bg', pal.bg);
  root.setProperty('--ink', pal.ink);
  root.setProperty('--brown', pal.wall);
  root.setProperty('--cream', pal.cream);
}

function createPlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y,
    w: CONFIG.PLAYER_W,
    h: CONFIG.PLAYER_H,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    scaleX: 1,
    scaleY: 1,
    alive: true,
  };
}

function loadLevel(index, isRetry = false) {
  const list = currentLevels();
  levelIndex = Math.max(0, Math.min(list.length - 1, index));
  const lvl = list[levelIndex];
  touchLevel.textContent = lvl.code;
  touchDeaths.textContent = 'Deaths ' + deaths;
  player = createPlayer(lvl.spawn);

  solids = (lvl.solids || []).map((s) => ({ ...s }));
  fakes = (lvl.fakes || []).map((f) => ({
    ...f,
    triggered: false,
    timer: 0,
    broken: false,
  }));

  slidingFloors = (lvl.slidingFloors || []).map((sf) => ({
    ...sf,
    targetX: sf.x + sf.dx,
    targetY: sf.y + sf.dy,
    triggered: false,
    done: false,
  }));

  movingPlatforms = (lvl.movingPlatforms || []).map((mp) => ({
    ...mp,
    startX: mp.x,
    startY: mp.y,
    toTarget: true,
    deltaX: 0,
    deltaY: 0,
  }));

  blinks = (lvl.blinks || []).map((b) => ({
    ...b,
    solid: true,
    warn: false,
  }));

  pushWalls = (lvl.pushWalls || []).map((pw) => ({
    ...pw,
    active: false,
    done: false,
  }));

  spikes = (lvl.spikes || []).map((s) => ({
    ...s,
    revealed: !s.hidden,
    pop: s.hidden ? 0 : 1,
  }));

  movingSpikes = (lvl.movingSpikes || []).map((ms) => ({
    ...ms,
    active: false,
    done: false,
  }));

  saws = (lvl.saws || []).map((w) => ({
    ...w,
    startX: w.x,
    startY: w.y,
    toTarget: true,
    revealed: !w.hidden,
    done: false,
  }));

  darts = (lvl.darts || []).map((d) => ({
    ...d,
    active: false,
    done: false,
  }));

  crushers = (lvl.crushers || []).map((c) => ({
    ...c,
    state: 'idle',
    timer: 0,
  }));

  gravityGates = (lvl.gravityGates || []).map((g) => ({
    ...g,
    triggered: false,
  }));

  fakeDoors = (lvl.fakeDoors || []).map((fd) => ({
    ...fd,
    sprung: false,
    armTimer: 0,
  }));

  exit = {
    ...lvl.exit,
    moveIndex: 0,
    moving: false,
    targetX: lvl.exit.x,
    targetY: lvl.exit.y,
  };

  pebbles = [];
  pebbleCooldown = 0;
  gravityDir = 1;
  controlsSwapped = false;
  revealedFlags = new Set();
  screenMode = 'playing';
  // Keep gameplay clean: only show quotes on death or victory!
}

function setMode(next) {
  if (!CONFIG.MODES[next]) return;
  gameMode = next;
  touchPebble.hidden = !CONFIG.MODES[next].allowPebble;
  modeBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === gameMode));
  modeSub.textContent = `10 stages · ${CONFIG.MODES[gameMode].desc}`;
  syncCssTheme();
  buildDoorGrid();
}

function buildDoorGrid() {
  const list = currentLevels();
  const cleared = save.cleared[gameMode] || [];
  doorGrid.innerHTML = '';

  list.forEach((lvl, idx) => {
    const isCleared = cleared.includes(idx);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `door-btn${isCleared ? ' cleared' : ''}`;
    btn.innerHTML = `
      <span class="door-num">${idx + 1}</span>
      <span class="door-sub">${isCleared ? '✓ CLEAR' : lvl.name}</span>
    `;
    btn.addEventListener('click', () => {
      audio.uiClick();
      startFromLevel(idx, idx === 0);
    });
    doorGrid.appendChild(btn);
  });

  hubProgressText.textContent = `${cleared.length} / ${list.length} CLEARED`;
}

function goHome() {
  input.reset();
  audio.uiClick();
  hubOverlay.classList.remove('visible');
  victoryOverlay.classList.remove('visible');
  titleOverlay.classList.add('visible');
  screenMode = 'title';
}

function startFromLevel(index = 0, fullRun = true) {
  input.reset();
  audio.unlock();
  deaths = 0;
  elapsedTime = 0;
  isFullRun = fullRun;
  levelDeaths = Array(10).fill(0);
  particles.clear();
  troll.reset();
  titleOverlay.classList.remove('visible');
  hubOverlay.classList.remove('visible');
  victoryOverlay.classList.remove('visible');
  loadLevel(index, false);
}

function openHub() {
  input.reset();
  audio.uiClick();
  hubMode = gameMode;
  hubReturn = screenMode === 'title' ? 'title' : screenMode === 'victory' ? 'victory' : 'playing';
  titleOverlay.classList.remove('visible');
  victoryOverlay.classList.remove('visible');
  buildDoorGrid();
  hubOverlay.classList.add('visible');
  screenMode = 'stages';
}

function closeHub() {
  input.reset();
  audio.uiClick();
  hubOverlay.classList.remove('visible');
  if (hubReturn !== 'title') setMode(hubMode);
  if (hubReturn === 'title') {
    titleOverlay.classList.add('visible');
    screenMode = 'title';
  } else if (hubReturn === 'victory') {
    victoryOverlay.classList.add('visible');
    screenMode = 'victory';
  } else {
    screenMode = 'playing';
  }
}

function addShake(strength = 7, duration = 0.2) {
  shakeStrength = Math.max(shakeStrength, strength);
  shakeTime = Math.max(shakeTime, duration);
}

function killPlayer(category) {
  if (screenMode !== 'playing' || !player.alive) return;
  const pal = currentPalette();
  player.alive = false;
  deaths += 1;
  touchDeaths.textContent = 'Deaths ' + deaths;
  levelDeaths[levelIndex] += 1;

  // Brief impact hitstop for punchy feel before respawn
  screenMode = 'hitstop';
  stateTimer = CONFIG.HITSTOP_DEATH;
  particles.burst(player.x + player.w / 2, player.y + player.h / 2, 24, pal.ink, {
    speedMin: 110,
    speedMax: 360,
    sizeMin: 3,
    sizeMax: 6.5,
    lifeMin: 0.25,
    lifeMax: 0.5,
  });

  audio.die();
  addShake(9, 0.24);

  const lvl = currentLevels()[levelIndex];
  const resolvedTrap = resolveDeathTrapType(category, lvl);
  troll.sayDeath({
    levelId: lvl.code,
    trapType: resolvedTrap,
    levelDeaths: levelDeaths[levelIndex],
  });
}

function resolveDeathTrapType(category, lvl) {
  if (category === 'fall') {
    if (controlsSwapped) return 'reverse';
    if (gravityDir === -1) return 'gravity';
    if (fakes.some((f) => f.triggered || f.broken)) return 'bridge';
    return 'pit';
  }
  if (lvl && lvl.code === 'H-10' && Math.random() < 0.3) {
    return 'boss';
  }
  return category || null;
}

function clearLevel() {
  if (screenMode !== 'playing') return;
  const pal = currentPalette();
  screenMode = 'clearing';
  clearFlash = 1;

  if (!save.cleared[gameMode].includes(levelIndex)) {
    save.cleared[gameMode].push(levelIndex);
    writeSave();
  }

  const lvl = currentLevels()[levelIndex];
  const isModeClear = levelIndex === currentLevels().length - 1;
  const isFinalBoss = lvl.code === 'H-10';
  const clearedDeaths = levelDeaths[levelIndex];

  // Victory celebration confetti!
  particles.confetti(exit.x + exit.w / 2, exit.y + exit.h / 2, isModeClear ? 65 : 44);
  if (isModeClear) {
    particles.confetti(CONFIG.CANVAS_WIDTH * 0.25, CONFIG.CANVAS_HEIGHT * 0.35, 36);
    particles.confetti(CONFIG.CANVAS_WIDTH * 0.75, CONFIG.CANVAS_HEIGHT * 0.35, 36);
  }

  troll.sayClear(gameMode, levelIndex, {
    levelDeaths: clearedDeaths,
    isModeClear,
    isFinalBoss,
    duration: isModeClear ? 1.9 : 1.45,
  });

  if (isModeClear) {
    audio.victory();
    stateTimer = 1.8;
  } else {
    audio.clear();
    stateTimer = 1.35;
  }
}

function throwPebble() {
  if (!CONFIG.MODES[gameMode].allowPebble) return;
  if (pebbleCooldown > 0 || !player.alive) return;
  pebbleCooldown = CONFIG.PEBBLE_COOLDOWN;
  pebbles.push({
    x: player.x + player.w / 2 + player.facing * 12,
    y: player.y + player.h / 2 - 4 * gravityDir,
    startX: player.x,
    startY: player.y,
    vx: player.facing * CONFIG.PEBBLE_SPEED,
    vy: -165 * gravityDir,
    bounced: false,
    trail: [],
  });
  audio.pebbleThrow();
}

function updatePebbles(dt, activeSolids) {
  const pal = currentPalette();
  for (let i = pebbles.length - 1; i >= 0; i--) {
    const p = pebbles[i];
    p.trail.push({ x: p.x, y: p.y });
    if (p.trail.length > 6) p.trail.shift();

    p.vy += CONFIG.PEBBLE_GRAVITY * gravityDir * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;

    if (
      Math.hypot(p.x - p.startX, p.y - p.startY) > CONFIG.PEBBLE_MAX_RANGE + 140 ||
      p.y > CONFIG.CANVAS_HEIGHT + 50 ||
      p.y < -50
    ) {
      pebbles.splice(i, 1);
      continue;
    }

    let consumed = false;

    for (const sp of spikes) {
      if (sp.hidden && !sp.revealed) {
        if (
          (sp.trigger && circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS + 4, sp.trigger)) ||
          circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS + 6, sp)
        ) {
          sp.revealed = true;
          sp.pop = 0.1;
          audio.spikeSnap();
          consumed = true;
          break;
        }
      }
    }
    if (consumed) { pebbles.splice(i, 1); continue; }

    for (const f of fakes) {
      if (!f.broken && circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS + 2, f)) {
        f.broken = true;
        f.triggered = true;
        particles.crumble(f, pal.wall);
        audio.crumble();
        consumed = true;
        break;
      }
    }
    if (consumed) { pebbles.splice(i, 1); continue; }

    for (const sf of slidingFloors) {
      if (!sf.triggered && circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS + 2, sf)) {
        sf.triggered = true;
        audio.slideOpen();
        consumed = true;
        break;
      }
    }
    if (consumed) { pebbles.splice(i, 1); continue; }

    for (const fd of fakeDoors) {
      if (!fd.sprung && circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS + 2, fd)) {
        triggerFakeDoor(fd);
        consumed = true;
        break;
      }
    }
    if (consumed) { pebbles.splice(i, 1); continue; }

    for (const s of activeSolids) {
      if (circleRectOverlap(p.x, p.y, CONFIG.PEBBLE_RADIUS, s)) {
        if (!p.bounced) {
          p.bounced = true;
          p.y -= p.vy * dt;
          p.x -= p.vx * dt;
          p.vy = -p.vy * 0.45;
          p.vx *= 0.58;
          audio.pebbleClink();
        } else {
          pebbles.splice(i, 1);
        }
        break;
      }
    }
  }
}

function triggerFakeDoor(fd) {
  const pal = currentPalette();
  fd.sprung = true;
  fd.armTimer = 0.25;
  if (fd.reveals) revealedFlags.add(fd.reveals);
  particles.burst(fd.x + fd.w / 2, fd.y + fd.h / 2, 18, pal.hazard, {
    speedMin: 80,
    speedMax: 250,
  });
  audio.fakeDoor();
  addShake(8, 0.22);
}

function update(dt) {
  globalTime += dt;
  troll.update(dt);
  particles.update(dt);

  if (clearFlash > 0) clearFlash = Math.max(0, clearFlash - dt * 3);
  if (shakeTime > 0) {
    shakeTime = Math.max(0, shakeTime - dt);
    if (shakeTime === 0) shakeStrength = 0;
  }

  if (input.consumeMutePress()) toggleMute();

  if (input.consumeMenuPress()) {
    if (screenMode === 'stages') closeHub();
    else if (screenMode !== 'title') openHub();
    return;
  }

  if (screenMode === 'title' || screenMode === 'stages' || screenMode === 'victory') return;

  if (input.consumeRestartPress() && (screenMode === 'playing' || screenMode === 'respawning' || screenMode === 'hitstop')) {
    retry();
    return;
  }

  elapsedTime += dt;

  if (screenMode === 'hitstop') {
    stateTimer -= dt;
    if (stateTimer <= 0) {
      screenMode = 'respawning';
      stateTimer = CONFIG.RESPAWN_DELAY;
    }
    return;
  }

  if (screenMode === 'respawning') {
    stateTimer -= dt;
    if (stateTimer <= 0) loadLevel(levelIndex, true);
    return;
  }

  if (screenMode === 'clearing') {
    stateTimer -= dt;
    if (stateTimer <= 0) {
      if (levelIndex === currentLevels().length - 1) {
        input.reset();
        screenMode = 'victory';
        let isPB = false;
        if (isFullRun) {
          const prev = save.bestTime[gameMode];
          if (prev === null || elapsedTime < prev) {
            save.bestTime[gameMode] = elapsedTime;
            writeSave();
            isPB = true;
          }
        }
        const isHardWin = currentLevels()[levelIndex].code === 'H-10' || gameMode === 'hard';
        victoryTitle.innerHTML = isHardWin
          ? 'WON BATTLE<br />WITH TROLL'
          : 'YOU FOUGHT<br />THE TROLL';
        const winQuote = pickClearQuote(gameMode, levelIndex, {
          levelDeaths: levelDeaths[levelIndex],
          isModeClear: true,
          isFinalBoss: currentLevels()[levelIndex].code === 'H-10',
        });
        if (victoryQuote) victoryQuote.textContent = winQuote;
        statDeaths.textContent = String(deaths);
        statTime.textContent = formatTime(elapsedTime, true);
        pbLine.textContent = isFullRun
          ? `${CONFIG.MODES[gameMode].label} · ${isPB ? 'NEW PB! ' : ''}BEST: ${formatTime(save.bestTime[gameMode], true)}`
          : `${CONFIG.MODES[gameMode].label} · SINGLE STAGE CLEAR`;
        victoryOverlay.classList.add('visible');
      } else {
        loadLevel(levelIndex + 1, false);
      }
    }
    return;
  }

  // ---- PLAYING ----
  const lvl = currentLevels()[levelIndex];
  const pal = currentPalette();
  if (pebbleCooldown > 0) pebbleCooldown = Math.max(0, pebbleCooldown - dt);

  // Blink platforms
  for (const b of blinks) {
    const t = ((globalTime + b.phase) % b.period) / b.period;
    b.solid = t < b.onRatio;
    b.warn = b.solid && t > b.onRatio - 0.16;
  }

  // Moving platforms carry standing player
  for (const mp of movingPlatforms) {
    const oldX = mp.x;
    const oldY = mp.y;
    const tx = mp.toTarget ? mp.targetX : mp.startX;
    const ty = mp.toTarget ? mp.targetY : mp.startY;
    const dx = tx - mp.x;
    const dy = ty - mp.y;
    const dist = Math.hypot(dx, dy);
    const step = mp.speed * dt;
    if (dist <= step) {
      mp.x = tx;
      mp.y = ty;
      if (mp.loop) mp.toTarget = !mp.toTarget;
    } else {
      mp.x += (dx / dist) * step;
      mp.y += (dy / dist) * step;
    }
    const deltaX = mp.x - oldX;
    const deltaY = mp.y - oldY;

    if (
      player.grounded &&
      gravityDir === 1 &&
      player.x + player.w > oldX + 2 &&
      player.x < oldX + mp.w - 2 &&
      Math.abs(player.y + player.h - oldY) <= 5
    ) {
      player.x += deltaX;
      player.y += deltaY;
    }
  }

  // Push walls (solid wall lunges sideways!)
  for (const pw of pushWalls) {
    if (!pw.active && !pw.done && pw.trigger && rectsOverlap(player, pw.trigger)) {
      pw.active = true;
      audio.wallPush();
      addShake(5, 0.18);
    }
    if (pw.active && !pw.done) {
      const dx = pw.targetX - pw.x;
      const dy = pw.targetY - pw.y;
      const dist = Math.hypot(dx, dy);
      const step = pw.speed * dt;
      if (dist <= step) {
        pw.x = pw.targetX;
        pw.y = pw.targetY;
        pw.active = false;
        pw.done = true;
      } else {
        pw.x += (dx / dist) * step;
        pw.y += (dy / dist) * step;
      }
      // Push player gently ahead if touching right face
      if (rectsOverlap(player, pw)) {
        player.x = pw.x + pw.w;
      }
    }
  }

  // Gaslight reverse-controls zone
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  let nowSwapped = false;
  for (const gz of lvl.gaslightZones || []) {
    if (pcx >= gz.x && pcx <= gz.x + gz.w && pcy >= gz.y && pcy <= gz.y + gz.h) {
      nowSwapped = true;
    }
  }
  if (nowSwapped && !controlsSwapped) {
    audio.gaslight();
  }
  controlsSwapped = nowSwapped;

  let moveAxis = input.getMoveAxis();
  if (controlsSwapped) moveAxis *= -1;
  const jumpPressed = input.consumeJumpPress();
  const jumpHeld = input.isJumpHeld();

  if (input.consumePebblePress()) throwPebble();

  const activeSolids = solids.filter((s) => !s.appearOn || revealedFlags.has(s.appearOn));
  const colliders = [
    ...activeSolids,
    ...movingPlatforms,
    ...blinks.filter((b) => b.solid),
    ...pushWalls,
    ...fakes.filter((f) => !f.broken),
    ...slidingFloors,
    ...crushers,
  ];

  const { jumped, landed, touched } = stepPlayerPhysics(
    player,
    dt,
    moveAxis,
    jumpPressed,
    jumpHeld,
    colliders,
    gravityDir
  );

  player.scaleX += (1 - player.scaleX) * Math.min(1, dt * 15);
  player.scaleY += (1 - player.scaleY) * Math.min(1, dt * 15);

  if (jumped) {
    player.scaleX = 0.78;
    player.scaleY = 1.24;
    particles.dust(player.x + player.w / 2, gravityDir === 1 ? player.y + player.h : player.y, 6, pal.cream);
    audio.jump();
  }
  if (landed) {
    player.scaleX = 1.22;
    player.scaleY = 0.8;
    particles.dust(player.x + player.w / 2, gravityDir === 1 ? player.y + player.h : player.y, 4, pal.cream);
  }

  // Gravity Gates
  for (const g of gravityGates) {
    if (!g.triggered && rectsOverlap(player, g) && gravityDir !== g.toDir) {
      g.triggered = true;
      gravityDir = g.toDir;
      player.grounded = false;
      player.vy *= 0.25;
      particles.burst(player.x + player.w / 2, player.y + player.h / 2, 14, pal.ink, {
        speedMin: 50,
        speedMax: 200,
      });
      audio.gravityFlip();
      addShake(4, 0.14);
    }
  }

  // Fake Floors
  for (const hit of touched) {
    if (hit.box.kind === 'fake' && hit.side === 'stand' && !hit.box.triggered) {
      hit.box.triggered = true;
      hit.box.timer = CONFIG.FAKE_FLOOR_DELAY;
    }
  }
  for (const f of fakes) {
    if (f.triggered && !f.broken) {
      f.timer -= dt;
      if (f.timer <= 0) {
        f.broken = true;
        particles.crumble(f, pal.wall);
        audio.crumble();
        addShake(4, 0.12);
      }
    }
  }

  // Sliding Floors
  for (const sf of slidingFloors) {
    if (!sf.triggered && sf.trigger && rectsOverlap(player, sf.trigger)) {
      sf.triggered = true;
      audio.slideOpen();
      addShake(4, 0.12);
    }
    if (sf.triggered && !sf.done) {
      const dx = sf.targetX - sf.x;
      const dy = sf.targetY - sf.y;
      const dist = Math.hypot(dx, dy);
      const step = sf.speed * dt;
      if (dist <= step) {
        sf.x = sf.targetX;
        sf.y = sf.targetY;
        sf.done = true;
      } else {
        sf.x += (dx / dist) * step;
        sf.y += (dy / dist) * step;
      }
    }
  }

  // Crushers
  for (const c of crushers) {
    if (c.state === 'idle' && c.trigger && rectsOverlap(player, c.trigger)) {
      c.state = 'down';
    }
    if (c.state === 'down') {
      c.y += c.downSpeed * dt;
      if (c.y >= c.targetY) {
        c.y = c.targetY;
        c.state = 'pause';
        c.timer = c.pauseTime;
        audio.slam();
        addShake(7, 0.18);
        particles.dust(c.x + c.w / 2, c.y + c.h, 12, pal.cream);
      }
      if (
        player.x + player.w > c.x + 6 &&
        player.x < c.x + c.w - 6 &&
        player.y < c.y + c.h + 4 &&
        player.y + player.h > c.y + c.h - 22
      ) {
        killPlayer('crusher');
        return;
      }
    } else if (c.state === 'pause') {
      c.timer -= dt;
      if (c.timer <= 0) c.state = 'up';
    } else if (c.state === 'up') {
      c.y -= c.upSpeed * dt;
      if (c.y <= c.startY) {
        c.y = c.startY;
        c.state = c.loop ? 'down' : 'idle';
      }
    }
  }

  updatePebbles(dt, activeSolids);

  // Spikes (with juicy snap-pop animation!)
  for (const sp of spikes) {
    if (sp.hidden && !sp.revealed && sp.trigger && rectsOverlap(player, sp.trigger)) {
      sp.revealed = true;
      sp.pop = 0.08;
      audio.spikeSnap();
      addShake(5, 0.12);
    }
    if (sp.revealed) {
      if (sp.pop < 1) sp.pop = Math.min(1, sp.pop + dt * 11);
      const hb = { x: sp.x + 3, y: sp.y + 3, w: sp.w - 6, h: sp.h - 4 };
      if (rectsOverlap(player, hb)) {
        killPlayer(sp.category || 'hidden_spike');
        return;
      }
    }
  }

  // Moving Spikes
  for (const ms of movingSpikes) {
    if (!ms.active && !ms.done && ms.trigger && rectsOverlap(player, ms.trigger)) {
      ms.active = true;
      audio.spikeSnap();
    }
    if (ms.active && !ms.done) {
      const dx = ms.targetX - ms.x;
      const dy = ms.targetY - ms.y;
      const dist = Math.hypot(dx, dy);
      const step = ms.speed * dt;
      if (dist <= step) {
        ms.x = ms.targetX;
        ms.y = ms.targetY;
        ms.active = false;
        ms.done = true;
      } else {
        ms.x += (dx / dist) * step;
        ms.y += (dy / dist) * step;
      }
    }
    if (!ms.hidden || ms.active || ms.done) {
      const hb = { x: ms.x + 4, y: ms.y + 4, w: ms.w - 8, h: ms.h - 6 };
      if (rectsOverlap(player, hb)) {
        killPlayer('moving_spike');
        return;
      }
    }
  }

  // Sawblades
  for (const w of saws) {
    if (w.hidden && !w.revealed && w.trigger && rectsOverlap(player, w.trigger)) {
      w.revealed = true;
      audio.sawPop();
      addShake(5, 0.14);
    }
    if (!w.revealed) continue;
    if (!w.done) {
      const tx = w.toTarget ? w.targetX : w.startX;
      const ty = w.toTarget ? w.targetY : w.startY;
      const dx = tx - w.x;
      const dy = ty - w.y;
      const dist = Math.hypot(dx, dy);
      const step = w.speed * dt;
      if (dist <= step) {
        w.x = tx;
        w.y = ty;
        if (w.loop) w.toTarget = !w.toTarget;
        else w.done = true;
      } else {
        w.x += (dx / dist) * step;
        w.y += (dy / dist) * step;
      }
    }
    if (circleRectOverlap(w.x, w.y, w.r - 4, player)) {
      killPlayer('saw');
      return;
    }
  }

  // Flying Wall Darts
  for (const d of darts) {
    if (!d.active && !d.done && d.trigger && rectsOverlap(player, d.trigger)) {
      d.active = true;
      audio.dartFire();
    }
    if (d.active && !d.done) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < -60 || d.x > CONFIG.CANVAS_WIDTH + 60) {
        d.done = true;
      } else if (rectsOverlap(player, d)) {
        killPlayer('dart');
        return;
      }
    }
  }

  // Fake Doors
  for (const fd of fakeDoors) {
    if (!fd.sprung) {
      const dist = Math.hypot(
        player.x + player.w / 2 - (fd.x + fd.w / 2),
        player.y + player.h / 2 - (fd.y + fd.h / 2)
      );
      if (dist <= fd.triggerDist) triggerFakeDoor(fd);
    } else if (fd.armTimer > 0) {
      fd.armTimer -= dt;
    } else {
      const hb = { x: fd.x + 4, y: fd.y + 4, w: fd.w - 8, h: fd.h - 8 };
      if (rectsOverlap(player, hb)) {
        killPlayer('fake_door');
        return;
      }
    }
  }

  // Moving Exit Door
  const lvlMoves = lvl.exit.moves || [];
  if (exit.moveIndex < lvlMoves.length) {
    const nextMove = lvlMoves[exit.moveIndex];
    if (player.x + player.w > nextMove.triggerX) {
      exit.targetX = nextMove.targetX;
      exit.targetY = nextMove.targetY;
      exit.moving = true;
      exit.moveIndex += 1;
      audio.doorSlide();
    }
  }
  if (exit.moving) {
    const dx = exit.targetX - exit.x;
    const dy = exit.targetY - exit.y;
    const dist = Math.hypot(dx, dy);
    const step = CONFIG.DOOR_SLIDE_SPEED * dt;
    if (dist <= step) {
      exit.x = exit.targetX;
      exit.y = exit.targetY;
      exit.moving = false;
    } else {
      exit.x += (dx / dist) * step;
      exit.y += (dy / dist) * step;
    }
  }

  // Reach real exit door!
  if ((!exit.hiddenUntil || revealedFlags.has(exit.hiddenUntil)) && rectsOverlap(player, exit)) {
    clearLevel();
    return;
  }

  // Out of bounds kill
  if (player.y > CONFIG.CANVAS_HEIGHT + 36 || player.y + player.h < -36) {
    killPlayer('fall');
  }
}

function draw() {
  const shakeX = shakeTime > 0 ? (Math.random() - 0.5) * shakeStrength * 2 : 0;
  const shakeY = shakeTime > 0 ? (Math.random() - 0.5) * shakeStrength * 2 : 0;

  renderGame(ctx, {
    time: globalTime,
    level: currentLevels()[levelIndex],
    palette: currentPalette(),
    player: player || createPlayer(currentLevels()[0].spawn),
    solids,
    fakes,
    slidingFloors,
    movingPlatforms,
    blinks,
    pushWalls,
    spikes,
    movingSpikes,
    saws,
    darts,
    crushers,
    gravityGates,
    fakeDoors,
    exit,
    pebbles,
    particles,
    troll,
    deaths,
    elapsedTime,
    pebbleCooldown,
    muted: audio.muted,
    shakeX,
    shakeY,
    controlsSwapped,
    gravityDir,
    clearFlash,
    screenMode,
    gameMode,
    revealedFlags,
  });
}

// Clickable top HUD icons (Home, Levels grid, Retry, Mute)
canvas.addEventListener('click', (e) => {
  if (screenMode === 'title' || screenMode === 'stages') return;
  const rect = canvas.getBoundingClientRect();
  const sx = ((e.clientX - rect.left) / rect.width) * CONFIG.CANVAS_WIDTH;
  const sy = ((e.clientY - rect.top) / rect.height) * CONFIG.CANVAS_HEIGHT;
  if (sy <= 42) {
    if (sx <= 36) {
      goHome();
    } else if (sx <= 62) {
      openHub();
    } else if (sx >= CONFIG.CANVAS_WIDTH - 34) {
      toggleMute();
    } else if (sx >= CONFIG.CANVAS_WIDTH - 62) {
      retry();
    }
  }
});

function retry() {
  if (!['playing', 'respawning', 'hitstop'].includes(screenMode)) return;
  deaths += 1;
  loadLevel(levelIndex, true);
}

function toggleMute() {
  touchMute.textContent = audio.toggleMute() ? 'Unmute' : 'Mute';
}

document.getElementById('touchHome').addEventListener('click', goHome);
document.getElementById('touchLevels').addEventListener('click', openHub);
document.getElementById('touchRetry').addEventListener('click', retry);
touchMute.addEventListener('click', toggleMute);

// UI Wiring
modeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    audio.uiClick();
    setMode(btn.dataset.mode);
  });
});

playBtn.addEventListener('click', () => startFromLevel(0, true));
playAgainBtn.addEventListener('click', () => startFromLevel(0, true));
levelsBtn.addEventListener('click', openHub);
victoryLevelsBtn.addEventListener('click', openHub);
hubCloseBtn.addEventListener('click', closeHub);
hubHomeBtn.addEventListener('click', goHome);
victoryHomeBtn.addEventListener('click', goHome);
resetSaveBtn.addEventListener('click', () => {
  audio.uiClick();
  save = {
    cleared: { normal: [], medium: [], hard: [] },
    bestTime: { normal: null, medium: null, hard: null },
  };
  writeSave();
  buildDoorGrid();
});

window.addEventListener('keydown', (e) => {
  if (screenMode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
    e.preventDefault();
    startFromLevel(0, true);
  }
});

// Boot
setMode('normal');
loadLevel(0, true);
screenMode = 'title';

let lastTime = performance.now();
function loop(now) {
  const rawDt = (now - lastTime) / 1000;
  lastTime = now;
  const dt = Math.min(0.05, Math.max(0.001, rawDt));

  update(dt);
  const cooling = pebbleCooldown > 0;
  if (touchPebble.disabled !== cooling) touchPebble.disabled = cooling;
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
