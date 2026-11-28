// The scrolling farm world: what spawns, where things are, and the
// parallax backdrop (sun, clouds, hills, the barn the turkey escaped
// from, fence posts and the dirt track).
import { GROUND_Y, VIEW_W } from './config.js';
import { drawCorn, drawFencePost, drawHayBale, drawKnifeRack, drawOven } from './sprites.js';

const OBSTACLE_KINDS = ['oven', 'hay', 'knife'];
// Hitboxes, relative to an obstacle's anchor x and the ground line.
export const HITBOX = {
  oven: { w: 52, top: 52 },
  hay: { w: 38, top: 40 },
  knife: { w: 30, top: 150, bottom: 58 }, // hanging blade: dangerous from the top down to `bottom` px above ground
};

export class World {
  constructor(random) {
    this.random = random;
    this.reset();
  }
  reset() {
    this.items = [];        // { kind, x } obstacles and { kind: 'corn', x, taken }
    this.nextSpawn = 700;   // world x of the next spawn
    this.distancePx = 0;
  }
  /** Advance the world by the pixels scrolled this frame. */
  update(scrollPx) {
    this.distancePx += scrollPx;
    for (const it of this.items) it.x -= scrollPx;
    this.items = this.items.filter((it) => it.x > -90 && !it.taken);
    this.nextSpawn -= scrollPx;
    if (this.nextSpawn <= VIEW_W + 60) {
      const roll = this.random();
      if (roll < 0.22) {
        // a little corn run: three cobs in a row
        for (let i = 0; i < 3; i++) this.items.push({ kind: 'corn', x: VIEW_W + 80 + i * 54, taken: false });
        this.nextSpawn = VIEW_W + 80 + 3 * 54 + 320 + this.random() * 260;
      } else {
        const kind = OBSTACLE_KINDS[Math.floor(this.random() * OBSTACLE_KINDS.length)];
        this.items.push({ kind, x: VIEW_W + 80 });
        this.nextSpawn = VIEW_W + 80 + 430 + this.random() * 380;
      }
    }
  }
  drawBackdrop(ctx, scrollPx) {
    // sky and sun
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    sky.addColorStop(0, '#ffe9bd');
    sky.addColorStop(1, '#ffd98f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_W, GROUND_Y);
    ctx.fillStyle = '#ffb63d';
    ctx.beginPath(); ctx.arc(838, 74, 36, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 182, 61, 0.35)';
    ctx.beginPath(); ctx.arc(838, 74, 52, 0, Math.PI * 2); ctx.fill();
    // clouds, far hills, near hills (three parallax layers)
    this.layer(ctx, scrollPx * 0.12, 150, '#f7cf8e', (x) => {
      ctx.beginPath(); ctx.ellipse(x, 0, 52, 15, 0, 0, Math.PI * 2); ctx.ellipse(x + 34, 4, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
    }, 260);
    ctx.fillStyle = '#d9a45c';
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    for (let x = 0; x <= VIEW_W; x += 60) {
      const off = (scrollPx * 0.3 + x) % 480;
      ctx.lineTo(x, GROUND_Y - 66 - Math.sin((off / 480) * Math.PI * 2) * 22);
    }
    ctx.lineTo(VIEW_W, GROUND_Y); ctx.closePath(); ctx.fill();
    // the barn, scrolling slowly, far behind
    const barnX = 120 - ((scrollPx * 0.45) % (VIEW_W + 320)) + 160;
    this.drawBarn(ctx, barnX, GROUND_Y - 58);
    // ground: dirt track with a fence line
    ctx.fillStyle = '#b57e3f';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 88);
    ctx.fillStyle = '#9c6a31';
    ctx.fillRect(0, GROUND_Y, VIEW_W, 8);
    const postGap = 92;
    const shift = -(scrollPx % postGap);
    for (let x = shift; x < VIEW_W + postGap; x += postGap) drawFencePost(ctx, x, GROUND_Y + 4);
    ctx.strokeStyle = 'rgba(90, 55, 20, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, GROUND_Y - 20); ctx.lineTo(VIEW_W, GROUND_Y - 20); ctx.stroke();
  }
  layer(ctx, offset, y, color, drawOne, gap) {
    ctx.fillStyle = color;
    const shift = -(offset % gap);
    for (let x = shift - gap; x < VIEW_W + gap; x += gap) { ctx.save(); ctx.translate(0, y); drawOne(x); ctx.restore(); }
  }
  drawBarn(ctx, x, baseY) {
    ctx.fillStyle = '#a63d2a';
    ctx.fillRect(x, baseY - 74, 96, 74);
    ctx.fillStyle = '#7e2d1f';
    ctx.beginPath();
    ctx.moveTo(x - 10, baseY - 74); ctx.lineTo(x + 48, baseY - 112); ctx.lineTo(x + 106, baseY - 74); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#5d2015';
    ctx.fillRect(x + 34, baseY - 44, 28, 44);
    ctx.strokeStyle = '#f3e3c2';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 34, baseY - 44, 28, 44);
    ctx.beginPath(); ctx.moveTo(x + 34, baseY - 44); ctx.lineTo(x + 62, baseY); ctx.moveTo(x + 62, baseY - 44); ctx.lineTo(x + 34, baseY); ctx.stroke();
  }
  drawItems(ctx, phase) {
    for (const it of this.items) {
      if (it.kind === 'oven') drawOven(ctx, it.x, GROUND_Y);
      else if (it.kind === 'hay') drawHayBale(ctx, it.x, GROUND_Y);
      else if (it.kind === 'knife') drawKnifeRack(ctx, it.x, GROUND_Y);
      else if (it.kind === 'corn') drawCorn(ctx, it.x, GROUND_Y - 26, phase);
    }
  }
}
