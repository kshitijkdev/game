// 30 EXTREME-DIFFICULT Level Devil–inspired stages:
// 10 NORMAL (already hard!) + 10 MEDIUM (brutal) + 10 HARD (nightmare)
// Frame: left 0..40 | right 920..960 | ceiling 0..40 | main floor 420..540
// Physics: Player 24x34 | Max jump height ~105px | Max horizontal gap ~195px (+24px body)

function solid(x, y, w, h, opts = {}) {
  return { x, y, w, h, kind: 'solid', appearOn: opts.appearOn || null };
}

function fake(id, x, y, w = 40, h = 120) {
  return { id, x, y, w, h, kind: 'fake' };
}

function slide(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    kind: 'slide',
    dx: opts.dx || 0,
    dy: opts.dy || 0,
    speed: opts.speed || 580,
    trigger: opts.trigger,
    category: opts.category || 'opening_pit',
  };
}

function spike(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    dir: opts.dir || 'up', // 'up' | 'down'
    hidden: opts.hidden !== false, // HIDDEN BY DEFAULT — unexpected!
    trigger: opts.trigger || null,
    category: opts.category || 'hidden_spike',
  };
}

function mSpike(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    dir: opts.dir || 'up',
    hidden: Boolean(opts.hidden),
    targetX: opts.targetX ?? x,
    targetY: opts.targetY ?? y,
    speed: opts.speed || 320,
    trigger: opts.trigger,
    category: opts.category || 'moving_spike',
  };
}

function saw(id, x, y, r, opts = {}) {
  return {
    id,
    x,
    y,
    r,
    targetX: opts.targetX ?? x,
    targetY: opts.targetY ?? y,
    speed: opts.speed || 210,
    loop: opts.loop !== false,
    hidden: Boolean(opts.hidden),
    trigger: opts.trigger || null,
    category: opts.category || 'saw',
  };
}

function dart(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    vx: opts.vx ?? -560,
    vy: opts.vy ?? 0,
    trigger: opts.trigger,
    category: opts.category || 'dart',
  };
}

function pushWall(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    kind: 'pushWall',
    targetX: opts.targetX ?? x,
    targetY: opts.targetY ?? y,
    speed: opts.speed || 260,
    trigger: opts.trigger,
    category: opts.category || 'push_wall',
  };
}

function mPlat(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    targetX: opts.targetX ?? x,
    targetY: opts.targetY ?? y,
    speed: opts.speed || 175,
    loop: opts.loop !== false,
  };
}

function crusher(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    startY: y,
    targetY: opts.targetY,
    downSpeed: opts.downSpeed || 560,
    upSpeed: opts.upSpeed || 180,
    pauseTime: opts.pauseTime ?? 0.32,
    trigger: opts.trigger,
    loop: opts.loop !== false,
    category: opts.category || 'crusher',
  };
}

function blink(id, x, y, w, h, opts = {}) {
  return {
    id,
    x,
    y,
    w,
    h,
    kind: 'blink',
    period: opts.period || 1.6,
    onRatio: opts.onRatio || 0.55,
    phase: opts.phase || 0,
  };
}

function frame(ceil = true) {
  const arr = [solid(0, 0, 40, 540), solid(920, 0, 40, 540)];
  if (ceil) arr.push(solid(0, 0, 960, 40));
  return arr;
}

// ===========================================================================
// NORMAL — 10 EXTREME STAGES (Already hard from Level 1!)
// ===========================================================================
const NORMAL_LEVELS = [
  // N-1: Triple sudden pits + final-inch pop-up spike!
  {
    code: 'N-1',
    name: 'WAIT FOR IT',
    spawn: { x: 82, y: 386 },
    exit: { x: 836, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 250, 120),
      solid(360, 420, 145, 120),
      solid(615, 420, 100, 120),
      solid(815, 420, 145, 120),
    ],
    slidingFloors: [
      slide('n1_1', 250, 420, 110, 120, { dy: 165, speed: 620, trigger: { x: 185, y: 310, w: 120, h: 120 } }),
      slide('n1_2', 505, 420, 110, 120, { dy: 165, speed: 650, trigger: { x: 435, y: 310, w: 120, h: 120 } }),
      slide('n1_3', 715, 420, 100, 120, { dy: 165, speed: 680, trigger: { x: 645, y: 310, w: 120, h: 120 } }),
    ],
    spikes: [
      spike('n1_s1', 420, 392, 36, 28, { trigger: { x: 375, y: 315, w: 100, h: 110 } }),
    ],
  },
  // N-2: Double hidden spikes + ambush dart + sliding door pit
  {
    code: 'N-2',
    name: 'RUDE AWAKENING',
    spawn: { x: 78, y: 386 },
    exit: { x: 838, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 710, 120), solid(815, 420, 145, 120)],
    spikes: [
      spike('n2_s1', 260, 392, 42, 28, { trigger: { x: 200, y: 315, w: 125, h: 110 } }),
      spike('n2_s2', 465, 392, 48, 28, { trigger: { x: 405, y: 315, w: 130, h: 110 } }),
    ],
    darts: [
      dart('n2_d1', 912, 382, 32, 10, { vx: -520, trigger: { x: 340, y: 260, w: 100, h: 165 } }),
    ],
    slidingFloors: [
      slide('n2_sl1', 710, 420, 105, 120, { dy: 165, speed: 660, trigger: { x: 625, y: 300, w: 125, h: 130 } }),
    ],
  },
  // N-3: Hidden saw eruption + collapsing bridge + exit spike
  {
    code: 'N-3',
    name: 'RAZOR BRIDGE',
    spawn: { x: 78, y: 386 },
    exit: { x: 836, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 210, 120),
      solid(340, 420, 140, 120),
      solid(610, 420, 350, 120),
    ],
    fakes: [
      fake('n3_f1', 210, 420, 45, 120),
      fake('n3_f2', 255, 420, 45, 120),
      fake('n3_f3', 300, 420, 40, 120),
      fake('n3_f4', 480, 420, 45, 120),
      fake('n3_f5', 525, 420, 45, 120),
      fake('n3_f6', 570, 420, 40, 120),
    ],
    saws: [
      saw('n3_w1', 410, 470, 22, { targetX: 410, targetY: 368, speed: 340, loop: false, hidden: true, trigger: { x: 320, y: 240, w: 130, h: 185 } }),
    ],
    spikes: [
      spike('n3_s1', 730, 392, 42, 28, { trigger: { x: 675, y: 315, w: 115, h: 110 } }),
    ],
  },
  // N-4: Low ceiling spike gauntlet + rushing floor spike
  {
    code: 'N-4',
    name: 'DUCK & JUMP',
    spawn: { x: 76, y: 386 },
    exit: { x: 838, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 960, 120),
      solid(220, 258, 500, 40),
      solid(410, 344, 110, 22),
    ],
    spikes: [
      spike('n4_c1', 280, 298, 66, 26, { dir: 'down', trigger: { x: 245, y: 298, w: 120, h: 125 } }),
      spike('n4_c2', 580, 298, 66, 26, { dir: 'down', trigger: { x: 545, y: 298, w: 120, h: 125 } }),
      spike('n4_s1', 760, 392, 42, 28, { trigger: { x: 705, y: 315, w: 115, h: 110 } }),
    ],
    movingSpikes: [
      mSpike('n4_ms1', 710, 390, 42, 30, { targetX: 225, targetY: 390, speed: 340, trigger: { x: 300, y: 280, w: 150, h: 145 } }),
    ],
  },
  // N-5: Rapid Crush Hall + surprise floor drop at exit
  {
    code: 'N-5',
    name: 'PRESS ROOM',
    spawn: { x: 76, y: 386 },
    exit: { x: 840, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 720, 120), solid(820, 420, 140, 120)],
    crushers: [
      crusher('n5_c1', 200, 40, 108, 96, { targetY: 324, downSpeed: 540, upSpeed: 170, pauseTime: 0.35, trigger: { x: 140, y: 120, w: 160, h: 300 } }),
      crusher('n5_c2', 400, 40, 108, 96, { targetY: 324, downSpeed: 580, upSpeed: 185, pauseTime: 0.3, trigger: { x: 330, y: 120, w: 160, h: 300 } }),
      crusher('n5_c3', 590, 40, 96, 96, { targetY: 324, downSpeed: 620, upSpeed: 195, pauseTime: 0.28, trigger: { x: 520, y: 120, w: 150, h: 300 } }),
    ],
    slidingFloors: [
      slide('n5_sl1', 720, 420, 100, 120, { dy: 165, speed: 680, trigger: { x: 645, y: 300, w: 120, h: 130 } }),
    ],
  },
  // N-6: Runaway Door over sudden pits + hidden spikes
  {
    code: 'N-6',
    name: 'MOVE ALONG',
    spawn: { x: 76, y: 386 },
    exit: {
      x: 360,
      y: 350,
      w: 42,
      h: 70,
      moves: [
        { triggerX: 285, targetX: 615, targetY: 350 },
        { triggerX: 550, targetX: 842, targetY: 350 },
      ],
    },
    solids: [...frame(), solid(0, 420, 265, 120), solid(355, 420, 120, 120), solid(580, 420, 380, 120)],
    slidingFloors: [
      slide('n6_1', 265, 420, 90, 120, { dy: 165, speed: 640, trigger: { x: 205, y: 300, w: 110, h: 125 } }),
      slide('n6_2', 475, 420, 105, 120, { dy: 165, speed: 640, trigger: { x: 405, y: 300, w: 120, h: 125 } }),
    ],
    spikes: [
      spike('n6_s1', 720, 392, 48, 28, { trigger: { x: 665, y: 315, w: 115, h: 110 } }),
    ],
  },
  // N-7: Identical Fake Door + ambush dart on return climb!
  {
    code: 'N-7',
    name: 'WRONG EXIT',
    spawn: { x: 82, y: 386 },
    exit: { x: 92, y: 146, w: 42, h: 70, hiddenUntil: 'fd', moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 960, 120),
      solid(40, 216, 165, 24),
      solid(655, 340, 105, 22, { appearOn: 'fd' }),
      solid(465, 276, 105, 22, { appearOn: 'fd' }),
      solid(270, 232, 105, 22, { appearOn: 'fd' }),
    ],
    fakeDoors: [
      { id: 'n7_fd', x: 830, y: 350, w: 42, h: 70, triggerDist: 92, reveals: 'fd' },
    ],
    spikes: [
      spike('n7_s1', 500, 392, 44, 28, { trigger: { x: 440, y: 315, w: 125, h: 110 } }),
    ],
    saws: [
      saw('n7_w1', 515, 225, 20, { targetX: 515, targetY: 160, speed: 120, loop: true }),
    ],
  },
  // N-8: Gravity Flip onto spiked ceiling + sudden return saw
  {
    code: 'N-8',
    name: 'SKY FALL',
    spawn: { x: 78, y: 386 },
    exit: { x: 836, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      solid(0, 0, 40, 540),
      solid(920, 0, 40, 540),
      solid(0, 420, 340, 120),
      solid(200, 0, 585, 92),
      solid(665, 420, 295, 120),
    ],
    spikes: [
      spike('n8_1', 490, 92, 48, 28, { dir: 'down', hidden: false }),
      spike('n8_2', 610, 92, 46, 28, { dir: 'down', hidden: true, trigger: { x: 560, y: 92, w: 115, h: 120 } }),
      spike('n8_3', 755, 392, 40, 28, { trigger: { x: 700, y: 310, w: 105, h: 115 } }),
    ],
    gravityGates: [
      { id: 'n8_g1', x: 255, y: 92, w: 28, h: 328, toDir: -1 },
      { id: 'n8_g2', x: 718, y: 92, w: 28, h: 250, toDir: 1 },
    ],
  },
  // N-9: Mirror Controls + Blink Platforms + Hidden Spike
  {
    code: 'N-9',
    name: 'BACKWARDS',
    spawn: { x: 78, y: 386 },
    exit: { x: 836, y: 290, w: 42, h: 70, moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 240, 120),
      solid(560, 380, 120, 160),
      solid(750, 360, 210, 180),
    ],
    blinks: [
      blink('n9_b1', 305, 396, 100, 24, { period: 2.0, onRatio: 0.62, phase: 0 }),
      blink('n9_b2', 435, 386, 95, 24, { period: 2.0, onRatio: 0.62, phase: 0.6 }),
    ],
    gaslightZones: [
      { id: 'n9_gz', x: 245, y: 40, w: 465, h: 500 },
    ],
    spikes: [
      spike('n9_s1', 782, 332, 38, 28, { trigger: { x: 745, y: 255, w: 95, h: 110 } }),
    ],
  },
  // N-10: Normal Finale — Slide pit + Saw + Push wall + Runaway door + Spike!
  {
    code: 'N-10',
    name: 'NO MERCY',
    spawn: { x: 70, y: 386 },
    exit: { x: 675, y: 230, w: 42, h: 70, moves: [{ triggerX: 615, targetX: 842, targetY: 230 }] },
    solids: [
      ...frame(),
      solid(0, 420, 175, 120),
      solid(280, 420, 145, 120),
      solid(480, 360, 100, 180),
      solid(625, 300, 335, 240),
    ],
    slidingFloors: [
      slide('n10_sl1', 175, 420, 105, 120, { dy: 165, speed: 660, trigger: { x: 110, y: 300, w: 110, h: 130 } }),
    ],
    fakes: [fake('n10_f1', 425, 420, 55, 40)],
    movingSpikes: [
      mSpike('n10_ms1', 392, 392, 34, 28, { targetX: 282, targetY: 392, speed: 240, trigger: { x: 245, y: 300, w: 105, h: 130 } }),
    ],
    saws: [
      saw('n10_w1', 530, 305, 19, { targetX: 530, targetY: 215, speed: 150, loop: true }),
    ],
    spikes: [
      spike('n10_s1', 762, 272, 42, 28, { trigger: { x: 720, y: 210, w: 110, h: 100 } }),
    ],
  },
];

// ===========================================================================
// MEDIUM — 10 BRUTAL STAGES (Faster, tighter, chained traps, zero crutches!)
// ===========================================================================
const MEDIUM_LEVELS = [
  // M-1: Saw Corridor + Triple Fast Pits
  {
    code: 'M-1',
    name: 'AMBUSH',
    spawn: { x: 72, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 215, 120), solid(345, 420, 120, 120), solid(590, 420, 110, 120), solid(820, 420, 140, 120)],
    slidingFloors: [
      slide('m1_1', 215, 420, 130, 120, { dy: 180, speed: 740, trigger: { x: 165, y: 300, w: 115, h: 130 } }),
      slide('m1_2', 465, 420, 125, 120, { dy: 180, speed: 760, trigger: { x: 400, y: 300, w: 120, h: 130 } }),
      slide('m1_3', 700, 420, 120, 120, { dy: 180, speed: 780, trigger: { x: 630, y: 300, w: 120, h: 130 } }),
    ],
    darts: [
      dart('m1_d1', 912, 384, 34, 10, { vx: -620, trigger: { x: 300, y: 240, w: 110, h: 180 } }),
    ],
    spikes: [
      spike('m1_s1', 392, 392, 34, 28, { trigger: { x: 345, y: 315, w: 95, h: 110 } }),
    ],
  },
  // M-2: Pushing Wall Trap + Pit + Spike
  {
    code: 'M-2',
    name: 'SHOVE OFF',
    spawn: { x: 96, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 390, 120), solid(510, 420, 170, 120), solid(795, 420, 165, 120)],
    pushWalls: [
      pushWall('m2_p1', 40, 260, 44, 160, { targetX: 600, targetY: 260, speed: 235, trigger: { x: 145, y: 200, w: 120, h: 225 } }),
    ],
    slidingFloors: [
      slide('m2_1', 390, 420, 120, 120, { dy: 180, speed: 760, trigger: { x: 325, y: 300, w: 120, h: 130 } }),
      slide('m2_2', 680, 420, 115, 120, { dy: 180, speed: 780, trigger: { x: 610, y: 300, w: 120, h: 130 } }),
    ],
    spikes: [
      spike('m2_s1', 575, 392, 42, 28, { trigger: { x: 525, y: 315, w: 110, h: 110 } }),
    ],
  },
  // M-3: Double Dart Barrage + Pop-up Saws
  {
    code: 'M-3',
    name: 'CROSSFIRE',
    spawn: { x: 76, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 960, 120), solid(320, 336, 110, 22), solid(560, 336, 110, 22)],
    darts: [
      dart('m3_d1', 912, 386, 36, 10, { vx: -640, trigger: { x: 180, y: 260, w: 95, h: 165 } }),
      dart('m3_d2', 912, 304, 36, 10, { vx: -640, trigger: { x: 430, y: 220, w: 95, h: 205 } }),
    ],
    saws: [
      saw('m3_w1', 250, 470, 23, { targetX: 250, targetY: 374, speed: 420, loop: false, hidden: true, trigger: { x: 165, y: 260, w: 110, h: 165 } }),
      saw('m3_w2', 500, 470, 23, { targetX: 500, targetY: 374, speed: 440, loop: false, hidden: true, trigger: { x: 415, y: 260, w: 110, h: 165 } }),
      saw('m3_w3', 745, 470, 23, { targetX: 745, targetY: 374, speed: 460, loop: false, hidden: true, trigger: { x: 660, y: 260, w: 110, h: 165 } }),
    ],
  },
  // M-4: Oscillating Saw Bridge (tuned slightly easier)
  {
    code: 'M-4',
    name: 'SAW MILL',
    spawn: { x: 74, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 190, 120), solid(760, 420, 200, 120)],
    movingPlatforms: [
      mPlat('m4_mp1', 220, 402, 120, 24, { targetX: 390, targetY: 402, speed: 140, loop: true }),
      mPlat('m4_mp2', 520, 382, 120, 24, { targetX: 620, targetY: 382, speed: 148, loop: true }),
    ],
    saws: [
      saw('m4_w1', 355, 250, 19, { targetX: 355, targetY: 415, speed: 165, loop: true }),
      saw('m4_w2', 580, 415, 19, { targetX: 580, targetY: 250, speed: 170, loop: true }),
    ],
    spikes: [
      spike('m4_s1', 798, 392, 32, 28, { trigger: { x: 750, y: 315, w: 95, h: 110 } }),
    ],
  },
  // M-5: Quad Fast Crushers + Hidden Spike Floor
  {
    code: 'M-5',
    name: 'HYDRAULIC',
    spawn: { x: 72, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 960, 120)],
    crushers: [
      crusher('m5_1', 165, 40, 96, 94, { targetY: 326, downSpeed: 640, upSpeed: 210, pauseTime: 0.28, trigger: { x: 105, y: 120, w: 145, h: 300 } }),
      crusher('m5_2', 330, 40, 96, 94, { targetY: 326, downSpeed: 680, upSpeed: 220, pauseTime: 0.25, trigger: { x: 260, y: 120, w: 145, h: 300 } }),
      crusher('m5_3', 495, 40, 96, 94, { targetY: 326, downSpeed: 720, upSpeed: 230, pauseTime: 0.24, trigger: { x: 425, y: 120, w: 145, h: 300 } }),
      crusher('m5_4', 660, 40, 96, 94, { targetY: 326, downSpeed: 750, upSpeed: 240, pauseTime: 0.22, trigger: { x: 590, y: 120, w: 145, h: 300 } }),
    ],
    spikes: [
      spike('m5_s1', 274, 392, 40, 28, { trigger: { x: 235, y: 320, w: 95, h: 105 } }),
      spike('m5_s2', 604, 392, 40, 28, { trigger: { x: 565, y: 320, w: 95, h: 105 } }),
    ],
  },
  // M-6: Runaway Door x3 + Moving Spikes
  {
    code: 'M-6',
    name: 'CHASE SCENE',
    spawn: { x: 72, y: 386 },
    exit: {
      x: 340,
      y: 350,
      w: 42,
      h: 70,
      moves: [
        { triggerX: 265, targetX: 595, targetY: 350 },
        { triggerX: 525, targetX: 838, targetY: 260 },
      ],
    },
    solids: [...frame(), solid(0, 420, 240, 120), solid(355, 420, 155, 120), solid(625, 420, 140, 120), solid(785, 330, 175, 210)],
    slidingFloors: [
      slide('m6_1', 240, 420, 115, 120, { dy: 170, speed: 700, trigger: { x: 185, y: 300, w: 110, h: 130 } }),
      slide('m6_2', 510, 420, 115, 120, { dy: 170, speed: 720, trigger: { x: 445, y: 300, w: 115, h: 130 } }),
    ],
    movingSpikes: [
      mSpike('m6_ms1', 720, 392, 36, 28, { targetX: 628, targetY: 392, speed: 270, trigger: { x: 565, y: 280, w: 115, h: 145 } }),
    ],
  },
  // M-7: Double Fake Door + Real Exit High Right!
  {
    code: 'M-7',
    name: 'DECOY DUO',
    spawn: { x: 78, y: 386 },
    exit: { x: 838, y: 120, w: 42, h: 70, hiddenUntil: 'fd2', moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 960, 120),
      solid(40, 240, 160, 24),
      solid(780, 190, 140, 24),
      solid(610, 342, 100, 22, { appearOn: 'fd1' }),
      solid(420, 286, 100, 22, { appearOn: 'fd1' }),
      solid(240, 250, 90, 22, { appearOn: 'fd1' }),
      solid(295, 200, 115, 22, { appearOn: 'fd2' }),
      solid(535, 194, 125, 22, { appearOn: 'fd2' }),
    ],
    fakeDoors: [
      { id: 'm7_fd1', x: 830, y: 350, w: 42, h: 70, triggerDist: 92, reveals: 'fd1' },
      { id: 'm7_fd2', x: 92, y: 170, w: 42, h: 70, triggerDist: 88, reveals: 'fd2' },
    ],
    darts: [
      dart('m7_d1', 912, 152, 34, 10, { vx: -580, trigger: { x: 380, y: 100, w: 120, h: 120 } }),
    ],
  },
  // M-8: Double Gravity Flip + Ceiling Saws
  {
    code: 'M-8',
    name: 'VERTIGO',
    spawn: { x: 74, y: 386 },
    exit: { x: 842, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      solid(0, 0, 40, 540),
      solid(920, 0, 40, 540),
      solid(0, 420, 300, 120),
      solid(180, 0, 320, 88),
      solid(440, 420, 210, 120),
      solid(560, 0, 240, 88),
      solid(730, 420, 230, 120),
    ],
    gravityGates: [
      { id: 'm8_g1', x: 225, y: 88, w: 28, h: 332, toDir: -1 },
      { id: 'm8_g2', x: 455, y: 88, w: 28, h: 332, toDir: 1 },
      { id: 'm8_g3', x: 590, y: 88, w: 28, h: 332, toDir: -1 },
      { id: 'm8_g4', x: 750, y: 88, w: 28, h: 332, toDir: 1 },
    ],
    spikes: [
      spike('m8_1', 385, 88, 42, 28, { dir: 'down', hidden: false }),
      spike('m8_2', 515, 392, 42, 28, { hidden: true, trigger: { x: 470, y: 300, w: 100, h: 120 } }),
      spike('m8_3', 685, 88, 42, 28, { dir: 'down', hidden: false }),
    ],
  },
  // M-9: Mirror Zone + Moving Spikes + Blink Pads
  {
    code: 'M-9',
    name: 'MIND BEND',
    spawn: { x: 74, y: 386 },
    exit: { x: 842, y: 290, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 220, 120), solid(740, 360, 220, 180)],
    blinks: [
      blink('m9_b1', 275, 400, 95, 22, { period: 1.7, onRatio: 0.56, phase: 0 }),
      blink('m9_b2', 425, 384, 95, 22, { period: 1.7, onRatio: 0.56, phase: 0.5 }),
      blink('m9_b3', 575, 370, 95, 22, { period: 1.7, onRatio: 0.56, phase: 1.0 }),
    ],
    gaslightZones: [
      { id: 'm9_gz', x: 225, y: 40, w: 500, h: 500 },
    ],
    darts: [
      dart('m9_d1', 912, 326, 36, 10, { vx: -600, trigger: { x: 560, y: 250, w: 120, h: 140 } }),
    ],
    spikes: [
      spike('m9_s1', 778, 332, 38, 28, { trigger: { x: 735, y: 255, w: 95, h: 110 } }),
    ],
  },
  // M-10: Medium Finale — Push Wall + Saws + Dart + Runaway Door
  {
    code: 'M-10',
    name: 'NO ESCAPE',
    spawn: { x: 84, y: 386 },
    exit: { x: 690, y: 230, w: 42, h: 70, moves: [{ triggerX: 625, targetX: 842, targetY: 230 }] },
    solids: [
      ...frame(),
      solid(0, 420, 180, 120),
      solid(305, 420, 140, 120),
      solid(500, 360, 85, 180),
      solid(625, 300, 335, 240),
    ],
    pushWalls: [
      pushWall('m10_p1', 40, 260, 36, 160, { targetX: 430, targetY: 260, speed: 210, trigger: { x: 115, y: 200, w: 120, h: 220 } }),
    ],
    fakes: [fake('m10_f1', 180, 420, 65, 40), fake('m10_f2', 245, 420, 60, 40)],
    saws: [
      saw('m10_w1', 542, 315, 19, { targetX: 542, targetY: 200, speed: 200, loop: true }),
    ],
    darts: [
      dart('m10_d1', 912, 264, 34, 10, { vx: -640, trigger: { x: 585, y: 180, w: 100, h: 130 } }),
    ],
    spikes: [
      spike('m10_s1', 762, 272, 44, 28, { trigger: { x: 720, y: 210, w: 110, h: 100 } }),
    ],
  },
];

// ===========================================================================
// HARD — 10 NIGHTMARE STAGES (Pure Level Devil pain! Every inch fights back!)
// ===========================================================================
const HARD_LEVELS = [
  // H-1: Immediate Trap Opening — pit, hidden saw, dart, exit drop!
  {
    code: 'H-1',
    name: 'WELCOME',
    spawn: { x: 70, y: 386 },
    exit: { x: 844, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 190, 120), solid(335, 420, 95, 120), solid(575, 420, 105, 120), solid(825, 420, 135, 120)],
    slidingFloors: [
      slide('h1_1', 190, 420, 145, 120, { dy: 200, speed: 840, trigger: { x: 145, y: 300, w: 110, h: 130 } }),
      slide('h1_2', 430, 420, 145, 120, { dy: 200, speed: 840, trigger: { x: 380, y: 300, w: 110, h: 130 } }),
      slide('h1_3', 680, 420, 145, 120, { dy: 200, speed: 860, trigger: { x: 625, y: 300, w: 115, h: 130 } }),
    ],
    saws: [
      saw('h1_w1', 382, 470, 21, { targetX: 382, targetY: 374, speed: 460, loop: false, hidden: true, trigger: { x: 295, y: 260, w: 120, h: 165 } }),
    ],
    darts: [
      dart('h1_d1', 912, 384, 36, 10, { vx: -720, trigger: { x: 520, y: 260, w: 110, h: 165 } }),
    ],
  },
  // H-2: Disappearing Floor Sprint + Wall Pusher + Dart
  {
    code: 'H-2',
    name: 'VANISH',
    spawn: { x: 86, y: 386 },
    exit: { x: 846, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 180, 120), solid(810, 420, 150, 120)],
    fakes: [
      fake('h2_1', 180, 420, 50, 40),
      fake('h2_2', 230, 420, 50, 40),
      fake('h2_3', 280, 420, 50, 40),
      fake('h2_4', 330, 420, 50, 40),
      fake('h2_5', 380, 420, 50, 40),
      fake('h2_6', 430, 420, 50, 40),
      fake('h2_7', 480, 420, 50, 40),
      fake('h2_8', 530, 420, 50, 40),
      fake('h2_9', 580, 420, 50, 40),
      fake('h2_10', 630, 420, 50, 40),
      fake('h2_11', 680, 420, 50, 40),
      fake('h2_12', 730, 420, 80, 40),
    ],
    pushWalls: [
      pushWall('h2_p1', 40, 260, 40, 160, { targetX: 740, targetY: 260, speed: 270, trigger: { x: 130, y: 200, w: 110, h: 220 } }),
    ],
    spikes: [
      spike('h2_s1', 816, 392, 24, 28, { trigger: { x: 760, y: 315, w: 90, h: 110 } }),
    ],
  },
  // H-3: Sawblade Hell Tunnel
  {
    code: 'H-3',
    name: 'SHREDDER',
    spawn: { x: 72, y: 386 },
    exit: { x: 846, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 960, 120), solid(220, 238, 520, 36)],
    saws: [
      saw('h3_w1', 280, 285, 22, { targetX: 280, targetY: 425, speed: 245, loop: true }),
      saw('h3_w2', 410, 425, 22, { targetX: 410, targetY: 285, speed: 265, loop: true }),
      saw('h3_w3', 540, 285, 22, { targetX: 540, targetY: 425, speed: 275, loop: true }),
      saw('h3_w4', 670, 425, 22, { targetX: 670, targetY: 285, speed: 285, loop: true }),
    ],
    darts: [
      dart('h3_d1', 912, 384, 38, 10, { vx: -760, trigger: { x: 320, y: 260, w: 110, h: 165 } }),
    ],
    spikes: [
      spike('h3_s1', 762, 392, 42, 28, { trigger: { x: 710, y: 315, w: 105, h: 110 } }),
    ],
  },
  // H-4: Rapid Crushers + Hidden Saws + Fake Final Tile
  {
    code: 'H-4',
    name: 'FLATLINE',
    spawn: { x: 70, y: 386 },
    exit: { x: 846, y: 350, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 740, 120), solid(825, 420, 135, 120)],
    crushers: [
      crusher('h4_1', 160, 40, 92, 96, { targetY: 324, downSpeed: 760, upSpeed: 230, pauseTime: 0.22, trigger: { x: 100, y: 120, w: 135, h: 300 } }),
      crusher('h4_2', 310, 40, 92, 96, { targetY: 324, downSpeed: 790, upSpeed: 245, pauseTime: 0.2, trigger: { x: 245, y: 120, w: 135, h: 300 } }),
      crusher('h4_3', 460, 40, 92, 96, { targetY: 324, downSpeed: 820, upSpeed: 260, pauseTime: 0.18, trigger: { x: 395, y: 120, w: 135, h: 300 } }),
      crusher('h4_4', 610, 40, 92, 96, { targetY: 324, downSpeed: 850, upSpeed: 270, pauseTime: 0.18, trigger: { x: 545, y: 120, w: 135, h: 300 } }),
    ],
    fakes: [fake('h4_f1', 740, 420, 85, 40)],
    movingSpikes: [
      mSpike('h4_ms1', 715, 392, 34, 28, { targetX: 255, targetY: 392, speed: 390, trigger: { x: 400, y: 260, w: 110, h: 165 } }),
    ],
  },
  // H-5: Dart Storm + Tight Blink Ascent
  {
    code: 'H-5',
    name: 'NEEDLE',
    spawn: { x: 70, y: 386 },
    exit: { x: 846, y: 150, w: 42, h: 70, moves: [] },
    solids: [...frame(), solid(0, 420, 170, 120), solid(785, 220, 175, 320)],
    blinks: [
      blink('h5_b1', 215, 376, 82, 20, { period: 1.45, onRatio: 0.52, phase: 0 }),
      blink('h5_b2', 350, 320, 82, 20, { period: 1.45, onRatio: 0.52, phase: 0.45 }),
      blink('h5_b3', 485, 268, 82, 20, { period: 1.45, onRatio: 0.52, phase: 0.9 }),
      blink('h5_b4', 620, 228, 82, 20, { period: 1.45, onRatio: 0.52, phase: 0.25 }),
    ],
    darts: [
      dart('h5_d1', 912, 352, 36, 10, { vx: -700, trigger: { x: 185, y: 280, w: 100, h: 140 } }),
      dart('h5_d2', 912, 242, 36, 10, { vx: -720, trigger: { x: 455, y: 160, w: 100, h: 150 } }),
      dart('h5_d3', 912, 186, 36, 10, { vx: -720, trigger: { x: 640, y: 120, w: 100, h: 130 } }),
    ],
  },
  // H-6: Nightmare Runaway Door (dodges 3 times across pits & darts!)
  {
    code: 'H-6',
    name: 'TORTURE DOOR',
    spawn: { x: 70, y: 386 },
    exit: {
      x: 310,
      y: 350,
      w: 42,
      h: 70,
      moves: [
        { triggerX: 245, targetX: 555, targetY: 350 },
        { triggerX: 490, targetX: 842, targetY: 350 },
        { triggerX: 770, targetX: 842, targetY: 162 },
      ],
    },
    solids: [
      ...frame(),
      solid(0, 420, 200, 120),
      solid(350, 420, 110, 120),
      solid(610, 420, 145, 120),
      solid(675, 326, 75, 20),
      solid(780, 232, 180, 308),
    ],
    slidingFloors: [
      slide('h6_1', 200, 420, 150, 120, { dy: 200, speed: 840, trigger: { x: 155, y: 300, w: 105, h: 130 } }),
      slide('h6_2', 460, 420, 150, 120, { dy: 200, speed: 860, trigger: { x: 405, y: 300, w: 110, h: 130 } }),
    ],
    spikes: [
      spike('h6_s1', 665, 392, 46, 28, { trigger: { x: 615, y: 315, w: 105, h: 110 } }),
      spike('h6_s2', 782, 204, 32, 28, { trigger: { x: 730, y: 120, w: 95, h: 120 } }),
    ],
    darts: [
      dart('h6_d1', 912, 382, 36, 10, { vx: -740, trigger: { x: 470, y: 260, w: 110, h: 165 } }),
    ],
  },
  // H-7: Triple Fake Door Nightmare!
  {
    code: 'H-7',
    name: 'THREE LIES',
    spawn: { x: 74, y: 386 },
    exit: { x: 458, y: 78, w: 42, h: 70, hiddenUntil: 'fd3', moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 960, 120),
      solid(40, 250, 150, 24),
      solid(770, 250, 150, 24),
      solid(410, 148, 140, 22, { appearOn: 'fd3' }),
      solid(615, 344, 95, 20, { appearOn: 'fd1' }),
      solid(420, 288, 95, 20, { appearOn: 'fd1' }),
      solid(235, 254, 95, 20, { appearOn: 'fd1' }),
      solid(280, 234, 105, 20, { appearOn: 'fd2' }),
      solid(480, 224, 105, 20, { appearOn: 'fd2' }),
      solid(645, 212, 90, 20, { appearOn: 'fd2' }),
      solid(615, 168, 95, 20, { appearOn: 'fd3' }),
    ],
    fakeDoors: [
      { id: 'h7_1', x: 830, y: 350, w: 42, h: 70, triggerDist: 92, reveals: 'fd1' },
      { id: 'h7_2', x: 92, y: 180, w: 42, h: 70, triggerDist: 88, reveals: 'fd2' },
      { id: 'h7_3', x: 826, y: 180, w: 42, h: 70, triggerDist: 88, reveals: 'fd3' },
    ],
    saws: [
      saw('h7_w1', 468, 355, 21, { targetX: 468, targetY: 225, speed: 220, loop: true }),
    ],
  },
  // H-8: Nightmare Gravity Gauntlet
  {
    code: 'H-8',
    name: 'ANTIGRAVITY',
    spawn: { x: 68, y: 386 },
    exit: { x: 846, y: 350, w: 42, h: 70, moves: [] },
    solids: [
      solid(0, 0, 40, 540),
      solid(920, 0, 40, 540),
      solid(0, 420, 260, 120),
      solid(140, 0, 280, 86),
      solid(360, 420, 210, 120),
      solid(500, 0, 250, 86),
      solid(690, 420, 270, 120),
    ],
    gravityGates: [
      { id: 'h8_1', x: 185, y: 86, w: 26, h: 334, toDir: -1 },
      { id: 'h8_2', x: 385, y: 86, w: 26, h: 334, toDir: 1 },
      { id: 'h8_3', x: 525, y: 86, w: 26, h: 334, toDir: -1 },
      { id: 'h8_4', x: 710, y: 86, w: 26, h: 334, toDir: 1 },
    ],
    spikes: [
      spike('h8_s1', 300, 86, 46, 28, { dir: 'down', hidden: false }),
      spike('h8_s2', 455, 392, 42, 28, { hidden: true, trigger: { x: 400, y: 290, w: 110, h: 130 } }),
      spike('h8_s3', 630, 86, 46, 28, { dir: 'down', hidden: false }),
      spike('h8_s4', 775, 392, 42, 28, { hidden: true, trigger: { x: 720, y: 290, w: 105, h: 130 } }),
    ],
    saws: [
      saw('h8_w1', 595, 220, 20, { targetX: 595, targetY: 110, speed: 180, loop: true }),
    ],
  },
  // H-9: Full-Room Mirror Maze + Saws + Sliding Traps
  {
    code: 'H-9',
    name: 'SHATTERED',
    spawn: { x: 70, y: 386 },
    exit: { x: 846, y: 240, w: 42, h: 70, moves: [] },
    solids: [
      ...frame(),
      solid(0, 420, 195, 120),
      solid(330, 390, 115, 150),
      solid(575, 350, 115, 190),
      solid(775, 310, 185, 230),
    ],
    gaslightZones: [
      { id: 'h9_gz', x: 190, y: 40, w: 590, h: 500 },
    ],
    slidingFloors: [
      slide('h9_1', 195, 420, 135, 120, { dy: 200, speed: 840, trigger: { x: 150, y: 300, w: 105, h: 130 } }),
      slide('h9_2', 445, 390, 130, 150, { dy: 210, speed: 840, trigger: { x: 390, y: 270, w: 110, h: 130 } }),
    ],
    saws: [
      saw('h9_w1', 510, 240, 21, { targetX: 510, targetY: 400, speed: 225, loop: true }),
      saw('h9_w2', 730, 355, 20, { targetX: 730, targetY: 200, speed: 210, loop: true }),
    ],
    spikes: [
      spike('h9_s1', 790, 282, 34, 28, { trigger: { x: 750, y: 210, w: 90, h: 110 } }),
    ],
  },
  // H-10: Ultimate Nightmare Finale — EVERYTHING AT ONCE!
  {
    code: 'H-10',
    name: 'FINAL BOSS',
    spawn: { x: 70, y: 386 },
    exit: {
      x: 682,
      y: 230,
      w: 42,
      h: 70,
      moves: [{ triggerX: 625, targetX: 846, targetY: 230 }],
    },
    solids: [
      ...frame(),
      solid(0, 420, 160, 120),
      solid(285, 420, 120, 120),
      solid(485, 360, 80, 180),
      solid(625, 300, 335, 240),
    ],
    pushWalls: [
      pushWall('h10_p1', 40, 250, 36, 170, { targetX: 430, targetY: 250, speed: 235, trigger: { x: 105, y: 200, w: 115, h: 220 } }),
    ],
    slidingFloors: [
      slide('h10_sl1', 160, 420, 125, 120, { dy: 200, speed: 840, trigger: { x: 115, y: 300, w: 105, h: 130 } }),
    ],
    fakes: [fake('h10_f1', 405, 420, 80, 40)],
    movingSpikes: [
      mSpike('h10_ms1', 390, 392, 32, 28, { targetX: 288, targetY: 392, speed: 290, trigger: { x: 250, y: 300, w: 100, h: 130 } }),
    ],
    saws: [
      saw('h10_w1', 525, 310, 20, { targetX: 525, targetY: 190, speed: 235, loop: true }),
    ],
    darts: [
      dart('h10_d1', 912, 266, 38, 10, { vx: -760, trigger: { x: 585, y: 180, w: 95, h: 130 } }),
    ],
    spikes: [
      spike('h10_s1', 762, 272, 46, 28, { trigger: { x: 720, y: 200, w: 110, h: 105 } }),
    ],
  },
];

export const LEVEL_SETS = {
  normal: NORMAL_LEVELS,
  medium: MEDIUM_LEVELS,
  hard: HARD_LEVELS,
};
