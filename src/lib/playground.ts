// The landing page's floating logos (hard-launch/src/lib/balloons.ts), cut
// down to a box: they drift up and settle against the top, lean on each other,
// get shoved by a quick cursor, and can be grabbed and thrown. No intro, no
// orbit. Units are px inside the box.

export type Body = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  w: number;
  h: number;
  rot: number;
  phase: number;
  rest: number; // height this logo settles at if nothing is above it
  el: HTMLElement;
};

// Same feel as the landing page.
const DRAG = 1.25;
const GENTLE_LIFT = 25;
const DEPTH_LIFT = 1.2;
const SETTLE_BAND = 150;
const TOP_MARGIN = 300;
const CONTACT_GAP = 4;
const CONTACT_ANGLE = 0.35;
const REST_RETURN = 3;
const WANDER = 13;
const MAX_SPEED = 2400;
const PUSH_FORCE = 5600;
const PUSH_REACH = 44;
const GRAB_STIFFNESS = 320;
const GRAB_DAMPING = 34;
const BALLOON_BOUNCE = 0.5;
const WALL_BOUNCE = 0.5;
const CEILING_BOUNCE = 0.25;
const SUBSTEPS = 3;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class Playground {
  bodies: Body[] = [];
  width = 900;
  height = 480;
  pointer = { x: 0, y: 0, vx: 0, vy: 0, inside: false };
  grabbed: Body | null = null;
  private grabOffset = { x: 0, y: 0 };
  private time = 0;

  add(body: Body) {
    this.bodies.push(body);
  }

  resize(width: number, height: number) {
    const ratio = width / this.width;
    if (Number.isFinite(ratio)) for (const b of this.bodies) b.x *= ratio;
    this.width = width;
    this.height = height;
  }

  movePointer(x: number, y: number, dt: number, inside: boolean) {
    const p = this.pointer;
    if (p.inside && dt > 0) {
      const blend = 0.45;
      p.vx += ((x - p.x) / dt - p.vx) * blend;
      p.vy += ((y - p.y) / dt - p.vy) * blend;
    }
    p.x = x;
    p.y = y;
    p.inside = inside;
  }

  grab(body: Body) {
    this.grabbed = body;
    this.grabOffset = { x: body.x - this.pointer.x, y: body.y - this.pointer.y };
  }

  release() {
    this.grabbed = null;
  }

  step(frameDt: number) {
    // A step of no length (two frames with one timestamp) would do nothing useful.
    if (!(frameDt > 0)) return;
    const capped = Math.min(frameDt, 1 / 30);
    const dt = capped / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) this.substep(dt);
    const decay = Math.exp(-capped * 10);
    this.pointer.vx *= decay;
    this.pointer.vy *= decay;
    this.tilt(capped);
  }

  render() {
    for (const b of this.bodies) {
      b.el.style.transform = `translate3d(${(b.x - b.w / 2).toFixed(2)}px, ${(b.y - b.h / 2).toFixed(2)}px, 0) rotate(${b.rot.toFixed(2)}deg)`;
    }
  }

  private substep(dt: number) {
    this.time += dt;
    for (const b of this.bodies) {
      if (b === this.grabbed) this.followPointer(b, dt);
      else this.float(b, dt);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
    this.collideBodies();
    for (const b of this.bodies) this.collideBounds(b);
  }

  private isUnderAnother(b: Body) {
    return this.bodies.some((other) => {
      if (other === b) return false;
      const dy = b.y - other.y;
      const distance = Math.hypot(b.x - other.x, dy);
      return distance < b.r + other.r + CONTACT_GAP && dy > distance * CONTACT_ANGLE;
    });
  }

  private float(b: Body, dt: number) {
    const t = this.time;
    let ax = Math.sin(t * 0.37 + b.phase) * WANDER;
    const depth = Math.max(0, b.y - b.rest);
    const rising = GENTLE_LIFT + (DEPTH_LIFT * depth * depth) / (depth + SETTLE_BAND);
    const leaning = depth < TOP_MARGIN && this.isUnderAnother(b);
    let ay = -(leaning ? 0 : rising) + Math.sin(t * 0.9 + b.phase * 2) * 11;
    if (b.y < b.rest) ay += (b.rest - b.y) * REST_RETURN;

    const [px, py] = this.pointerPush(b);
    ax += px;
    ay += py;

    b.vx += (ax - b.vx * DRAG) * dt;
    b.vy += (ay - b.vy * DRAG) * dt;
    const v = Math.hypot(b.vx, b.vy);
    if (v > MAX_SPEED) {
      b.vx *= MAX_SPEED / v;
      b.vy *= MAX_SPEED / v;
    }
  }

  // A quick cursor pass shoves a logo it brushes, along the cursor's path.
  private pointerPush(b: Body): [number, number] {
    const p = this.pointer;
    const speed = Math.hypot(p.vx, p.vy);
    if (!p.inside || this.grabbed || speed <= 30) return [0, 0];
    const dx = b.x - p.x;
    const dy = b.y - p.y;
    const d = Math.hypot(dx, dy) || 0.001;
    const reach = b.r + PUSH_REACH;
    if (d >= reach) return [0, 0];
    const strength = Math.min(speed / 1000, 1) * PUSH_FORCE * (1 - d / reach);
    return [((dx / d) * 0.6 + (p.vx / speed) * 0.4) * strength, ((dy / d) * 0.6 + (p.vy / speed) * 0.4) * strength];
  }

  private followPointer(b: Body, dt: number) {
    const tx = this.pointer.x + this.grabOffset.x;
    const ty = this.pointer.y + this.grabOffset.y;
    b.vx += ((tx - b.x) * GRAB_STIFFNESS - b.vx * GRAB_DAMPING) * dt;
    b.vy += ((ty - b.y) * GRAB_STIFFNESS - b.vy * GRAB_DAMPING) * dt;
  }

  private collideBodies() {
    const list = this.bodies;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const min = a.r + b.r;
        const distSq = dx * dx + dy * dy;
        if (distSq >= min * min) continue;
        const d = Math.sqrt(distSq) || 0.001;
        const nx = dx / d;
        const ny = dy / d;
        const invA = a === this.grabbed ? 0 : 1;
        const invB = b === this.grabbed ? 0 : 1;
        const total = invA + invB;
        if (total === 0) continue;
        const overlap = min - d;
        a.x -= nx * overlap * (invA / total);
        a.y -= ny * overlap * (invA / total);
        b.x += nx * overlap * (invB / total);
        b.y += ny * overlap * (invB / total);
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) {
          const impulse = (-(1 + BALLOON_BOUNCE) * vn) / total;
          a.vx -= impulse * invA * nx;
          a.vy -= impulse * invA * ny;
          b.vx += impulse * invB * nx;
          b.vy += impulse * invB * ny;
        }
      }
    }
  }

  private collideBounds(b: Body) {
    if (b.x < b.r) {
      b.x = b.r;
      if (b.vx < 0) b.vx *= -WALL_BOUNCE;
    } else if (b.x > this.width - b.r) {
      b.x = this.width - b.r;
      if (b.vx > 0) b.vx *= -WALL_BOUNCE;
    }
    if (b.y < b.r) {
      b.y = b.r;
      if (b.vy < 0) b.vy *= -CEILING_BOUNCE;
    } else if (b.y > this.height - b.r) {
      b.y = this.height - b.r;
      if (b.vy > 0) b.vy *= -WALL_BOUNCE;
    }
  }

  private tilt(dt: number) {
    for (const b of this.bodies) {
      const sway = Math.sin(this.time * 0.8 + b.phase) * 2.5;
      const target = clamp(b.vx * 0.03, -20, 20) + sway;
      b.rot += (target - b.rot) * (1 - Math.exp(-dt * 5));
    }
  }
}
