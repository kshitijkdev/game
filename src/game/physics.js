// AABB collision helpers + player physics with coyote time, jump buffering & gravity flip

import { CONFIG } from './config.js';

export function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function circleRectOverlap(cx, cy, radius, r) {
  const closestX = Math.max(r.x, Math.min(cx, r.x + r.w));
  const closestY = Math.max(r.y, Math.min(cy, r.y + r.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy <= radius * radius;
}

export function stepPlayerPhysics(
  player,
  dt,
  moveAxis,
  jumpPressed,
  jumpHeld,
  colliders,
  gravityDir = 1
) {
  // Horizontal acceleration & friction
  const accel = player.grounded ? CONFIG.ACCEL_GROUND : CONFIG.ACCEL_AIR;
  if (moveAxis !== 0) {
    player.vx += moveAxis * accel * dt;
    player.facing = moveAxis > 0 ? 1 : -1;
    if (Math.abs(player.vx) > CONFIG.MOVE_SPEED) {
      player.vx = Math.sign(player.vx) * CONFIG.MOVE_SPEED;
    }
  } else {
    const drag = (player.grounded ? CONFIG.FRICTION : CONFIG.FRICTION * 0.42) * dt;
    if (Math.abs(player.vx) <= drag) {
      player.vx = 0;
    } else {
      player.vx -= Math.sign(player.vx) * drag;
    }
  }

  // Coyote time & jump buffer
  if (player.grounded) {
    player.coyoteTimer = CONFIG.COYOTE_TIME;
  } else {
    player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
  }

  if (jumpPressed) {
    player.jumpBufferTimer = CONFIG.JUMP_BUFFER;
  } else {
    player.jumpBufferTimer = Math.max(0, player.jumpBufferTimer - dt);
  }

  let jumped = false;
  if (player.jumpBufferTimer > 0 && player.coyoteTimer > 0) {
    player.vy = CONFIG.JUMP_VELOCITY * gravityDir;
    player.grounded = false;
    player.coyoteTimer = 0;
    player.jumpBufferTimer = 0;
    jumped = true;
  }

  // Variable jump height cut for extra crispness
  if (!jumpHeld && player.vy * gravityDir < -220) {
    player.vy *= 0.9;
  }

  // Gravity (snappier on descent relative to gravityDir)
  const falling = player.vy * gravityDir > 0;
  const gravMult = falling ? CONFIG.FALL_GRAVITY_MULT : 1.0;
  player.vy += CONFIG.GRAVITY * gravityDir * gravMult * dt;
  if (Math.abs(player.vy) > CONFIG.MAX_FALL_SPEED) {
    player.vy = Math.sign(player.vy) * CONFIG.MAX_FALL_SPEED;
  }

  // Move X & resolve
  player.x += player.vx * dt;
  if (player.x < 0) {
    player.x = 0;
    player.vx = 0;
  } else if (player.x + player.w > CONFIG.CANVAS_WIDTH) {
    player.x = CONFIG.CANVAS_WIDTH - player.w;
    player.vx = 0;
  }

  const touched = [];

  for (const box of colliders) {
    if (!rectsOverlap(player, box)) continue;
    touched.push({ box, side: player.vx > 0 ? 'right' : 'left' });
    if (player.vx > 0) {
      player.x = box.x - player.w;
    } else if (player.vx < 0) {
      player.x = box.x + box.w;
    }
    player.vx = 0;
  }

  // Move Y & resolve (supports both normal and flipped gravity)
  const wasGrounded = player.grounded;
  player.grounded = false;
  player.y += player.vy * dt;

  // Top clamp only when gravity is normal; bottom falls kill in main loop
  if (gravityDir === 1 && player.y < 0) {
    player.y = 0;
    if (player.vy < 0) player.vy = 0;
  } else if (gravityDir === -1 && player.y + player.h > CONFIG.CANVAS_HEIGHT) {
    // Allow falling upward offscreen to kill in main loop, clamp bottom
    player.y = CONFIG.CANVAS_HEIGHT - player.h;
    if (player.vy > 0) player.vy = 0;
  }

  for (const box of colliders) {
    if (!rectsOverlap(player, box)) continue;
    if (player.vy >= 0) {
      player.y = box.y - player.h;
      player.vy = 0;
      if (gravityDir === 1) player.grounded = true;
      touched.push({ box, side: gravityDir === 1 ? 'stand' : 'head' });
    } else {
      player.y = box.y + box.h;
      player.vy = 0;
      if (gravityDir === -1) player.grounded = true;
      touched.push({ box, side: gravityDir === -1 ? 'stand' : 'head' });
    }
  }

  const landed = !wasGrounded && player.grounded;
  return { jumped, landed, touched };
}
