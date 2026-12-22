// Lightweight procedural particle system

export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles.length = 0;
  }

  burst(x, y, count, color, opts = {}) {
    const {
      speedMin = 60,
      speedMax = 240,
      sizeMin = 3,
      sizeMax = 6,
      lifeMin = 0.25,
      lifeMax = 0.65,
      gravity = 520,
      spread = Math.PI * 2,
      angle = -Math.PI / 2,
      shape = 'rect',
    } = opts;

    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const s = speedMin + Math.random() * (speedMax - speedMin);
      const life = lifeMin + Math.random() * (lifeMax - lifeMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color,
        life,
        maxLife: life,
        gravity,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        shape,
      });
    }
  }

  dust(x, y, count = 6, color = 'rgba(226, 232, 240, 0.7)') {
    this.burst(x, y, count, color, {
      speedMin: 25,
      speedMax: 90,
      sizeMin: 2,
      sizeMax: 4.5,
      lifeMin: 0.18,
      lifeMax: 0.36,
      gravity: 140,
      spread: Math.PI * 0.9,
      angle: -Math.PI / 2,
    });
  }

  crumble(rect, color = '#CBD5E1') {
    for (let i = 0; i < 14; i++) {
      this.particles.push({
        x: rect.x + Math.random() * rect.w,
        y: rect.y + Math.random() * rect.h,
        vx: (Math.random() - 0.5) * 180,
        vy: -40 - Math.random() * 140,
        size: 4 + Math.random() * 6,
        color,
        life: 0.45 + Math.random() * 0.4,
        maxLife: 0.85,
        gravity: 780,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 12,
        shape: 'rect',
      });
    }
  }

  confetti(x, y, count = 38) {
    const colors = ['#10B981', '#38BDF8', '#22D3EE', '#FBBF24', '#F8FAFC'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
      const s = 120 + Math.random() * 340;
      const life = 0.75 + Math.random() * 0.7;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * s,
        vy: Math.sin(a) * s,
        size: 4 + Math.random() * 5,
        color: colors[i % colors.length],
        life,
        maxLife: life,
        gravity: 420,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        shape: 'rect',
      });
    }
  }

  bannerShatter(cx, cy, w, h) {
    const colors = ['#F43F5E', '#E2E8F0', '#94A3B8', '#10B981'];
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: cx + (Math.random() - 0.5) * w,
        y: cy + (Math.random() - 0.5) * h,
        vx: (Math.random() - 0.5) * 420,
        vy: -80 - Math.random() * 240,
        size: 5 + Math.random() * 9,
        color: colors[i % colors.length],
        life: 0.9 + Math.random() * 0.7,
        maxLife: 1.6,
        gravity: 560,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 16,
        shape: 'rect',
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
    }
  }

  render(ctx) {
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }
}
