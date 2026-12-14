// A pet from the Animal Shelter: follows you about, hops when it runs, sits when you stop. Company only.
import { G } from '../core/state.js';
import { drawnFlora } from '../art/sprites.js';
import { SPRITE_PPU } from '../world/geo.js';
import { Actor } from './actor.js';

export const PETS = {
  cat: { name: 'Ginger Cat', art: 'petcat', desc: 'Follows at her own pace and pretends she was going that way anyway.' },
  dog: { name: 'Scruffy Dog', art: 'petdog', desc: 'Has never once been more than three steps behind anybody.' },
  rabbit: { name: 'Grey Rabbit', art: 'petrabbit', desc: 'Nervous of everything except you.' },
};

export class Pet extends Actor {
  constructor(kind) {
    const canvas = drawnFlora(PETS[kind].art);
    super({ canvas, scale: SPRITE_PPU / (canvas.ppu || 48), shadow: 0.55 }); // the drawn art is finer than the character sheets
    this.kind = 'pet'; this.pet = kind; this.t = Math.random() * 6; this.right = true; this.moving = false;
    const p = G.player.pos; this.pos.set(p.x - 0.9, 0, p.z + 0.4); this.sync(0, true);
  }
  update(dt) {
    const W = G.world, p = G.player.pos, dx = p.x - this.pos.x, dz = p.z - this.pos.z, dist = Math.hypot(dx, dz);
    // It walks straight at you and does not find its way round things, so when it is left far behind or has been
    // held up by a wall for a moment it simply turns up beside you.
    if (dist > 14 || this.stuck > 0.7) { this.pos.set(...(W.blocked(p.x - 0.9, p.z + 0.4) ? [p.x, 0, p.z] : [p.x - 0.9, 0, p.z + 0.4])); this.stuck = 0; this.sync(0, true); }
    else if (dist > 1.6) {
      const step = Math.min(7.5, 2.2 + dist * 1.4) * dt, nx = this.pos.x + dx / dist * step, nz = this.pos.z + dz / dist * step, x0 = this.pos.x, z0 = this.pos.z;
      if (!W.blocked(nx, nz)) this.pos.set(nx, this.pos.y, nz); else if (!W.blocked(nx, this.pos.z)) this.pos.x = nx; else if (!W.blocked(this.pos.x, nz)) this.pos.z = nz;
      const got = Math.hypot(this.pos.x - x0, this.pos.z - z0); this.stuck = got < step * 0.3 ? (this.stuck || 0) + dt : 0;
      this.moving = true; if (Math.abs(dx) > 0.08) this.right = dx > 0;
    } else { this.moving = false; this.stuck = 0; }
    this.t += dt; this.lift = this.moving ? Math.abs(Math.sin(this.t * 11)) * 0.14 : 0;
    this.sync(dt); this.mesh.scale.x *= this.right ? 1 : -1;           // the art faces right
  }
}
