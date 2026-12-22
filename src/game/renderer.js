// Flat warm Level Devil–inspired renderer for LEVEL TROLLERS
// ALL hidden traps look 100% IDENTICAL to real solids/doors — zero giveaways!

import { CONFIG } from './config.js';

export function formatTime(seconds, showMs = false) {
  const safe = Math.max(0, seconds);
  const total = Math.floor(safe);
  const m = Math.floor(total / 60);
  const s = total % 60;
  const base = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  if (!showMs) return base;
  const ms = Math.floor((safe - total) * 1000);
  return `${base}.${String(ms).padStart(3, '0')}`;
}

export function renderGame(ctx, state) {
  const {
    time,
    level,
    palette,
    player,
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
    muted,
    shakeX,
    shakeY,
    controlsSwapped,
    gravityDir,
    clearFlash,
    screenMode,
    gameMode,
    revealedFlags,
  } = state;

  const W = CONFIG.CANVAS_WIDTH;
  const H = CONFIG.CANVAS_HEIGHT;

  ctx.save();

  // 1. Flat warm world background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle flat tone bands for crisp composition
  ctx.fillStyle = palette.bgAccent;
  ctx.fillRect(0, 40, W, 14);
  ctx.fillRect(0, H - 150, W, 30);

  if (gravityDir === -1) {
    ctx.fillStyle = 'rgba(44, 27, 68, 0.11)';
    ctx.fillRect(0, 0, W, H);
  }
  if (controlsSwapped) {
    ctx.strokeStyle = palette.hazard;
    ctx.globalAlpha = 0.24 + 0.12 * Math.sin(time * 10);
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, W - 10, H - 10);
    ctx.globalAlpha = 1;
  }

  ctx.translate(shakeX, shakeY);

  // 2. Gaslight mirror zone
  for (const gz of level.gaslightZones || []) {
    ctx.save();
    ctx.fillStyle = 'rgba(20, 11, 33, 0.055)';
    ctx.fillRect(gz.x, gz.y, gz.w, gz.h);
    ctx.strokeStyle = 'rgba(20, 11, 33, 0.28)';
    ctx.setLineDash([8, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gz.x, gz.y);
    ctx.lineTo(gz.x, gz.y + gz.h);
    ctx.moveTo(gz.x + gz.w, gz.y);
    ctx.lineTo(gz.x + gz.w, gz.y + gz.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '900 13px ui-monospace, Menlo, monospace';
    ctx.fillStyle = palette.ink;
    ctx.globalAlpha = 0.45;
    ctx.textAlign = 'center';
    ctx.fillText('⇄', gz.x + gz.w / 2, 74);
    ctx.restore();
  }

  // 3. Gravity Gates
  for (const g of gravityGates) {
    ctx.save();
    const pulse = 0.65 + 0.35 * Math.sin(time * 6.5);
    ctx.fillStyle = `rgba(44, 27, 68, ${0.14 + pulse * 0.1})`;
    ctx.fillRect(g.x, g.y, g.w, g.h);
    ctx.strokeStyle = palette.ink;
    ctx.globalAlpha = 0.65;
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(g.x + g.w / 2, g.y);
    ctx.lineTo(g.x + g.w / 2, g.y + g.h);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.ink;
    ctx.font = '900 14px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    const arrow = g.toDir === -1 ? '▲' : '▼';
    for (let y = g.y + 38; y < g.y + g.h - 24; y += 58) {
      ctx.fillText(arrow, g.x + g.w / 2, y + Math.sin(time * 6 + y * 0.05) * 4 * g.toDir);
    }
    ctx.restore();
  }

  // 4. Signpost Arrows
  for (const arr of level.arrows || []) {
    ctx.save();
    ctx.translate(arr.x, arr.y);
    ctx.fillStyle = arr.bait ? palette.hazard : palette.ink;
    ctx.font = '900 12px "Arial Black", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(arr.label, 0, -10);
    ctx.strokeStyle = arr.bait ? palette.hazard : palette.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, 2);
    ctx.lineTo(14, 2);
    ctx.lineTo(6, -5);
    ctx.moveTo(14, 2);
    ctx.lineTo(6, 9);
    ctx.stroke();
    ctx.restore();
  }

  // 5. Crusher subtle guide lines
  for (const c of crushers) {
    if (c.state === 'idle') continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
    ctx.setLineDash([5, 7]);
    ctx.lineWidth = 2;
    ctx.strokeRect(c.x + 1, c.startY, c.w - 2, c.targetY + c.h - c.startY);
    ctx.restore();
  }

  // 6. Solid Walls & Floors
  for (const s of solids) {
    if (s.appearOn && !revealedFlags.has(s.appearOn)) continue;
    ctx.fillStyle = palette.wall;
    ctx.fillRect(s.x, s.y, s.w, s.h);
    if (s.w > 40 || s.h <= 40) {
      ctx.fillStyle = s.appearOn ? palette.doorGlow : palette.wallTop;
      ctx.fillRect(s.x, s.y, s.w, s.appearOn ? 5 : 4);
    }
  }

  // 7. Moving Platforms
  for (const mp of movingPlatforms) {
    ctx.fillStyle = palette.wall;
    ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
    ctx.fillStyle = palette.cream;
    ctx.fillRect(mp.x + 4, mp.y + 4, mp.w - 8, 4);
  }

  // 8. Blink Platforms (vanish rhythmically!)
  for (const b of blinks) {
    if (b.solid) {
      ctx.save();
      ctx.globalAlpha = b.warn ? 0.45 + 0.55 * Math.sin(time * 36) : 1;
      ctx.fillStyle = palette.wall;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.fillStyle = palette.cream;
      ctx.fillRect(b.x + 3, b.y + 3, b.w - 6, 3);
      ctx.restore();
    } else {
      ctx.save();
      ctx.strokeStyle = palette.wall;
      ctx.globalAlpha = 0.25;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2;
      ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
      ctx.restore();
    }
  }

  // 9. Sliding Floors — ZERO SEAM TELL! Completely identical to real floor!
  for (const sf of slidingFloors) {
    if (sf.y > H + 120) continue;
    ctx.fillStyle = palette.wall;
    ctx.fillRect(sf.x, sf.y, sf.w, sf.h);
    ctx.fillStyle = palette.wallTop;
    ctx.fillRect(sf.x, sf.y, sf.w, 4);
  }

  // 10. Fake Collapsing Tiles — ZERO CRACK / ZERO JITTER! Completely hidden until stepped on!
  for (const f of fakes) {
    if (f.broken) continue;
    let ox = 0;
    let oy = 0;
    if (f.triggered) {
      ox = (Math.random() - 0.5) * 6;
      oy = (Math.random() - 0.5) * 4;
    }
    ctx.fillStyle = palette.wall;
    ctx.fillRect(f.x + ox, f.y + oy, f.w, f.h);
    ctx.fillStyle = palette.wallTop;
    ctx.fillRect(f.x + ox, f.y + oy, f.w, 4);
  }

  // 11. Pushing Walls — blend seamlessly until moving!
  for (const pw of pushWalls) {
    ctx.fillStyle = palette.wall;
    ctx.fillRect(pw.x, pw.y, pw.w, pw.h);
    if (pw.active) {
      ctx.fillStyle = palette.hazard;
      ctx.fillRect(pw.x + pw.w - 7, pw.y, 7, pw.h);
    }
  }

  // 12. Crushers
  for (const c of crushers) {
    ctx.fillStyle = palette.ink;
    ctx.fillRect(c.x, c.y, c.w, c.h);
    if (c.state !== 'idle') {
      ctx.fillStyle = palette.hazard;
      ctx.fillRect(c.x, c.y + c.h - 9, c.w, 9);
      ctx.fillStyle = palette.cream;
      for (let sx = c.x + 8; sx < c.x + c.w - 8; sx += 22) {
        ctx.fillRect(sx, c.y + c.h - 9, 10, 9);
      }
    }
  }

  // 13. Static & Hidden Spikes (100% invisible until triggered, then snap out!)
  for (const sp of spikes) {
    if (sp.hidden && !sp.revealed) continue;
    drawSpikeRow(ctx, sp, palette.spike, sp.pop ?? 1);
  }

  // 14. Moving Spikes
  for (const ms of movingSpikes) {
    if (ms.hidden && !ms.active && !ms.done) continue;
    ctx.fillStyle = palette.ink;
    ctx.fillRect(ms.x, ms.y + ms.h - 5, ms.w, 5);
    drawSpikeRow(ctx, { ...ms, h: ms.h - 4 }, palette.hazard, 1);
  }

  // 15. Spinning Sawblades (hidden until triggered!)
  for (const w of saws) {
    if (w.hidden && !w.revealed) continue;
    drawSawblade(ctx, w, time, palette);
  }

  // 16. Flying Wall Darts
  for (const d of darts) {
    if (!d.active || d.done) continue;
    ctx.save();
    // Sharp motion streak
    const trailDir = d.vx < 0 ? 1 : -1;
    ctx.fillStyle = 'rgba(200, 35, 51, 0.28)';
    ctx.fillRect(d.x + (trailDir > 0 ? d.w : -26), d.y + 2, 26, d.h - 4);
    // Dart body
    ctx.fillStyle = palette.ink;
    ctx.fillRect(d.x, d.y, d.w, d.h);
    // Razor tip
    ctx.fillStyle = palette.hazard;
    ctx.beginPath();
    if (d.vx < 0) {
      ctx.moveTo(d.x - 10, d.y + d.h / 2);
      ctx.lineTo(d.x + 2, d.y - 2);
      ctx.lineTo(d.x + 2, d.y + d.h + 2);
    } else {
      ctx.moveTo(d.x + d.w + 10, d.y + d.h / 2);
      ctx.lineTo(d.x + d.w - 2, d.y - 2);
      ctx.lineTo(d.x + d.w - 2, d.y + d.h + 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 17. Fake Doors — 100% IDENTICAL to real door until sprung!
  for (const fd of fakeDoors) {
    if (!fd.sprung) {
      drawDoor(ctx, fd, palette);
    } else {
      ctx.fillStyle = palette.hazard;
      ctx.fillRect(fd.x, fd.y, fd.w, fd.h);
      ctx.strokeStyle = palette.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(fd.x + 2, fd.y + 2, fd.w - 4, fd.h - 4);
      ctx.beginPath();
      ctx.moveTo(fd.x + 9, fd.y + 14);
      ctx.lineTo(fd.x + fd.w - 9, fd.y + fd.h - 14);
      ctx.moveTo(fd.x + fd.w - 9, fd.y + 14);
      ctx.lineTo(fd.x + 9, fd.y + fd.h - 14);
      ctx.stroke();
    }
  }

  // 18. Real Exit Door
  if (exit && (!exit.hiddenUntil || revealedFlags.has(exit.hiddenUntil))) {
    drawDoor(ctx, exit, palette);
  }

  // 19. Optional Probe Pebble (Normal mode only)
  for (const p of pebbles) {
    for (let i = 0; i < p.trail.length; i++) {
      const t = p.trail[i];
      ctx.fillStyle = `rgba(29, 16, 8, ${(i + 1) / p.trail.length * 0.28})`;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 4 * ((i + 1) / p.trail.length), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = palette.cream;
    ctx.strokeStyle = palette.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CONFIG.PEBBLE_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 20. Runner Sprite
  if (player.alive) {
    drawPlayer(ctx, player, time, palette, controlsSwapped, gravityDir);
  }

  // 21. Particles
  particles.render(ctx);

  // Smooth door flash
  if (clearFlash > 0) {
    ctx.fillStyle = `rgba(255, 248, 236, ${clearFlash * 0.42})`;
    ctx.fillRect(0, 0, W, H);
  }

  ctx.restore();

  // 22. Minimal HUD inside top bar (with Home icon & Levels icon!)
  if (screenMode !== 'title' && screenMode !== 'stages') {
    drawHUD(ctx, {
      level,
      palette,
      troll,
      deaths,
      elapsedTime,
      pebbleCooldown,
      muted,
      gameMode,
    });
  }
}

function drawDoor(ctx, door, palette) {
  ctx.save();
  ctx.fillStyle = palette.doorGlow;
  ctx.fillRect(door.x - 4, door.y - 4, door.w + 8, door.h + 4);
  ctx.fillStyle = palette.door;
  ctx.fillRect(door.x, door.y, door.w, door.h);
  ctx.fillStyle = 'rgba(255, 248, 236, 0.14)';
  ctx.fillRect(door.x + 6, door.y + 6, door.w - 12, door.h - 10);
  ctx.fillStyle = palette.bg;
  ctx.beginPath();
  ctx.arc(door.x + door.w - 11, door.y + door.h * 0.56, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSpikeRow(ctx, sp, color, pop = 1) {
  const count = Math.max(1, Math.round(sp.w / 14));
  const seg = sp.w / count;
  const h = sp.h * Math.max(0.05, Math.min(1.12, pop));
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = sp.x + i * seg;
    ctx.beginPath();
    if (sp.dir === 'up') {
      ctx.moveTo(x, sp.y + sp.h);
      ctx.lineTo(x + seg / 2, sp.y + sp.h - h);
      ctx.lineTo(x + seg, sp.y + sp.h);
    } else {
      ctx.moveTo(x, sp.y);
      ctx.lineTo(x + seg / 2, sp.y + h);
      ctx.lineTo(x + seg, sp.y);
    }
    ctx.closePath();
    ctx.fill();
  }
}

function drawSawblade(ctx, saw, time, palette) {
  const teeth = 10;
  const outerR = saw.r;
  const innerR = saw.r * 0.68;
  ctx.save();
  ctx.translate(saw.x, saw.y);
  ctx.rotate(time * 9.5);
  ctx.fillStyle = palette.ink;
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const ang = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  // Inner crimson ring + hub
  ctx.fillStyle = palette.hazard;
  ctx.beginPath();
  ctx.arc(0, 0, saw.r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.cream;
  ctx.beginPath();
  ctx.arc(0, 0, saw.r * 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, player, time, palette, swapped, gravityDir) {
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;
  const isMoving = Math.abs(player.vx) > 20;
  const stride = isMoving && player.grounded ? Math.sin(time * 24) * 5 : 0;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(player.scaleX, player.scaleY * gravityDir);

  ctx.fillStyle = palette.ink;
  ctx.fillRect(-8 + stride, player.h / 2 - 8, 5, 8);
  ctx.fillRect(3 - stride, player.h / 2 - 8, 5, 8);
  ctx.fillRect(-player.w / 2, -player.h / 2 + 2, player.w, player.h - 9);

  // Tiny signature horns
  ctx.beginPath();
  ctx.moveTo(-11, -player.h / 2 + 3);
  ctx.lineTo(-8, -player.h / 2 - 5);
  ctx.lineTo(-3, -player.h / 2 + 3);
  ctx.moveTo(11, -player.h / 2 + 3);
  ctx.lineTo(8, -player.h / 2 - 5);
  ctx.lineTo(3, -player.h / 2 + 3);
  ctx.fill();

  const blink = Math.sin(time * 2.2) > 0.985;
  const look = player.facing * 2.5;
  ctx.fillStyle = palette.cream;
  if (blink) {
    ctx.fillRect(-6 + look, -6, 4, 1.5);
    ctx.fillRect(2 + look, -6, 4, 1.5);
  } else {
    ctx.fillRect(-6 + look, -8, 4.5, 4.5);
    ctx.fillRect(2 + look, -8, 4.5, 4.5);
  }
  ctx.restore();

  if (swapped) {
    ctx.save();
    ctx.font = '900 13px ui-monospace, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = palette.hazard;
    const ly = gravityDir === -1 ? player.y + player.h + 18 : player.y - 12;
    ctx.fillText('⇄', cx, ly + Math.sin(time * 14) * 2);
    ctx.restore();
  }
}

function drawHUD(ctx, { level, palette, troll, deaths, elapsedTime, pebbleCooldown, muted, gameMode }) {
  const W = CONFIG.CANVAS_WIDTH;
  const H = CONFIG.CANVAS_HEIGHT;
  const modeMeta = CONFIG.MODES[gameMode] || CONFIG.MODES.normal;

  ctx.save();
  ctx.strokeStyle = palette.cream;
  ctx.fillStyle = palette.cream;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Top-left Home house icon (x: 14..32)
  ctx.beginPath();
  ctx.moveTo(15, 21);
  ctx.lineTo(23, 13);
  ctx.lineTo(31, 21);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(17.5, 19.5);
  ctx.lineTo(17.5, 27);
  ctx.lineTo(28.5, 27);
  ctx.lineTo(28.5, 19.5);
  ctx.stroke();

  // Levels 2x2 grid icon (x: 42..58)
  ctx.fillRect(43, 14, 6, 6);
  ctx.fillRect(51, 14, 6, 6);
  ctx.fillRect(43, 22, 6, 6);
  ctx.fillRect(51, 22, 6, 6);

  // Room code + name
  ctx.font = '900 12.5px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${level.code}  ${level.name}`, 70, 25);

  // Top-right: Time | Deaths | Pebble dot (Normal) | Retry | Mute
  ctx.textAlign = 'right';
  ctx.fillText(`${formatTime(elapsedTime, false)}   ✕ ${deaths}`, W - 92, 25);

  if (modeMeta.allowPebble) {
    const ready = pebbleCooldown <= 0;
    ctx.beginPath();
    ctx.arc(W - 72, 20, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = ready ? palette.bg : 'rgba(255, 248, 236, 0.28)';
    ctx.fill();
    ctx.fillStyle = palette.cream;
  }

  ctx.font = '900 14px ui-monospace, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('↻', W - 48, 25);
  ctx.globalAlpha = muted ? 0.38 : 1;
  ctx.fillText(muted ? '♪̸' : '♪', W - 22, 25);
  ctx.restore();

  // High-impact mid-screen banner: unmistakable crimson roast on death, glowing gold triumph on win!
  const vis = troll.visibility;
  if (vis > 0 && troll.text) {
    ctx.save();
    const isClear = troll.mode === 'clear';
    const bx = W / 2;
    const by = H * 0.42;

    // Punchy slam-in scale overshoot for instant visual impact
    const slam = 1 + troll.bounce * troll.bounce * (isClear ? 0.22 : 0.28);
    ctx.translate(bx, by);
    ctx.scale(slam, slam);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (isClear) {
      // BOLD GOLD-HIGHLIGHTED VICTORY STAMP
      const header = '★ YOU FOUGHT THE TROLL ★';
      const label = troll.text.toUpperCase();
      ctx.font = '900 13px ui-monospace, Menlo, monospace';
      const hw = ctx.measureText(header).width;
      ctx.font = '900 34px "Arial Black", system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.max(320, Math.max(hw, tw) + 64);
      const bh = 94;

      // Hard offset shadow + outer gold glow
      ctx.globalAlpha = vis;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
      roundRect(ctx, -bw / 2 + 7, -bh / 2 + 7, bw, bh, 14);
      ctx.fill();

      ctx.shadowColor = '#FBBF24';
      ctx.shadowBlur = 22;
      ctx.fillStyle = '#140B06';
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 14);
      ctx.fill();

      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Gold header ribbon
      ctx.font = '900 13px ui-monospace, Menlo, monospace';
      ctx.fillStyle = '#FBBF24';
      ctx.fillText(header, 0, -23);

      // Massive crisp victory text
      ctx.font = '900 34px "Arial Black", system-ui, sans-serif';
      ctx.fillStyle = '#FFFBEB';
      ctx.fillText(label, 0, 14);
    } else {
      // BOLD CRIMSON-HIGHLIGHTED DEATH TROLL STAMP
      const label = troll.text.toUpperCase();
      ctx.font = '900 28px "Arial Black", system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.max(210, tw + 50);
      const bh = 62;

      ctx.globalAlpha = vis;
      // Hard offset shadow for instant pop over any wall/background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      roundRect(ctx, -bw / 2 + 6, -bh / 2 + 6, bw, bh, 12);
      ctx.fill();

      ctx.shadowColor = '#E11D48';
      ctx.shadowBlur = 16;
      ctx.fillStyle = '#140A08';
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 12);
      ctx.fill();

      ctx.strokeStyle = '#F43F5E';
      ctx.lineWidth = 4.5;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Crisp high-contrast text
      ctx.fillStyle = '#FFF1F2';
      ctx.fillText(label, 0, 2);
    }
    ctx.restore();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
