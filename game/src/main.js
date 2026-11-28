// Gobble Run - The Great Thanksgiving Escape.
// A side-scrolling runner: you are the turkey. The farmer is right behind
// you and never tires, so keep moving: jump the ovens and hay bales, duck
// under the hanging carving knives, and grab corn to keep your legs (and
// your lead). Trip three times - or let the farmer close the gap - and
// you are dinner. Reach 1,000 metres and you are free.
//
// States: title -> playing -> caught | escaped, with R to run again.
// Screenshot staging: ?shot=start|play|end|win&seed=N freezes a scene
// and sets window.__shotReady when it has rendered.
import { ESCAPE_METRES, FEATHERS_START, GAP_CORN, GAP_PRESSURE, GAP_START, GAP_STUMBLE, GRAVITY, GROUND_Y, JUMP_VELOCITY, MAX_SPEED, SPEED_RAMP, START_SPEED, TURKEY_X, VIEW_H, VIEW_W } from './config.js';
import { HITBOX, World } from './world.js';
import { drawFarmer, drawTurkey } from './sprites.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { makeRandom } from './random.js';

const PX_PER_METRE = 30;
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') ?? 1);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const sfx = new Sfx();

let state = 'title';
let world;
let turkey;
let farmerGap;
let feathers;
let cornCount;
let speed;
let hurtTimer;
let runPhase;
let scrollPx;

function resetRun() {
  world = new World(makeRandom(seed * 7919 + 13));
  turkey = { feetY: GROUND_Y, vy: 0, ducking: false, onGround: true };
  farmerGap = GAP_START;
  feathers = FEATHERS_START;
  cornCount = 0;
  speed = START_SPEED;
  hurtTimer = 0;
  runPhase = 0;
  scrollPx = 0;
}
resetRun();

const metres = () => Math.floor(world.distancePx / PX_PER_METRE);
const score = () => metres() * 2 + cornCount * 50;

function startRun() { resetRun(); state = 'playing'; sfx.ensure(); }

function updatePlaying(dt) {
  runPhase += dt * (speed / 60);
  speed = Math.min(MAX_SPEED, speed + SPEED_RAMP * dt);
  const step = speed * dt;
  scrollPx += step;
  world.update(step);

  // vertical movement
  turkey.ducking = input.isHeld('ArrowDown', 'KeyS') && turkey.onGround;
  if (input.takePress('Space', 'ArrowUp', 'KeyW') && turkey.onGround && !turkey.ducking) {
    turkey.vy = JUMP_VELOCITY;
    turkey.onGround = false;
    sfx.jump();
  }
  if (!turkey.onGround) {
    turkey.vy += GRAVITY * dt * (input.isHeld('ArrowDown', 'KeyS') ? 1.9 : 1);
    turkey.feetY += turkey.vy * dt;
    if (turkey.feetY >= GROUND_Y) { turkey.feetY = GROUND_Y; turkey.vy = 0; turkey.onGround = true; }
  }
  if (hurtTimer > 0) hurtTimer -= dt;

  // the farmer closes in, always
  farmerGap -= GAP_PRESSURE * dt;

  // collisions and pickups
  const tLeft = TURKEY_X - 20, tRight = TURKEY_X + 22;
  const headTop = turkey.feetY - (turkey.ducking ? 40 : 66);
  for (const it of world.items) {
    if (it.kind === 'corn') {
      if (Math.abs(it.x - TURKEY_X) < 32 && turkey.feetY > GROUND_Y - 46) {
        it.taken = true;
        cornCount++;
        farmerGap = Math.min(100, farmerGap + GAP_CORN);
        sfx.corn();
      }
      continue;
    }
    const box = HITBOX[it.kind];
    if (it.x + box.w / 2 < tLeft || it.x - box.w / 2 > tRight) continue;
    let hit = false;
    if (it.kind === 'knife') hit = headTop < GROUND_Y - box.bottom;
    else hit = turkey.feetY > GROUND_Y - box.top + 10;
    if (hit && hurtTimer <= 0) {
      feathers--;
      farmerGap -= GAP_STUMBLE;
      hurtTimer = 1.1;
      sfx.stumble();
      if (feathers <= 0) return endRun(false);
    }
  }
  if (farmerGap <= 0) return endRun(false);
  if (metres() >= ESCAPE_METRES) return endRun(true);
}

function endRun(escaped) {
  state = escaped ? 'escaped' : 'caught';
  if (escaped) sfx.escaped(); else sfx.caught();
}

// ------------------------------------------------------------------ draw

function drawScene() {
  world.drawBackdrop(ctx, scrollPx);
  world.drawItems(ctx, runPhase);
  const farmerX = TURKEY_X - 46 - farmerGap * 2.4;
  drawFarmer(ctx, farmerX, GROUND_Y + 2, runPhase);
  drawTurkey(ctx, TURKEY_X, turkey.feetY, runPhase, turkey.ducking, hurtTimer > 0.55);
  if (state === 'playing') drawHud();
}

function drawHud() {
  ctx.save();
  ctx.font = 'bold 17px Georgia, serif';
  // top-left panel: distance and score
  ctx.fillStyle = 'rgba(23, 19, 12, 0.78)';
  ctx.beginPath(); ctx.roundRect(14, 12, 252, 62, 10); ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText(`Distance  ${metres()} m / ${ESCAPE_METRES} m`, 28, 37);
  ctx.fillText(`Score  ${score()}   Corn  ${cornCount}`, 28, 62);
  // escape progress
  ctx.fillStyle = 'rgba(23, 19, 12, 0.78)';
  ctx.beginPath(); ctx.roundRect(292, 12, 300, 62, 10); ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText('Escape progress', 306, 37);
  ctx.fillStyle = '#5d4630'; ctx.fillRect(306, 46, 272, 12);
  ctx.fillStyle = '#7fc24a'; ctx.fillRect(306, 46, 272 * Math.min(1, metres() / ESCAPE_METRES), 12);
  // feathers and farmer gap
  ctx.fillStyle = 'rgba(23, 19, 12, 0.78)';
  ctx.beginPath(); ctx.roundRect(618, 12, 328, 62, 10); ctx.fill();
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText('Feathers', 632, 37);
  for (let i = 0; i < FEATHERS_START; i++) {
    ctx.fillStyle = i < feathers ? '#e8a33d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(716 + i * 24, 31, 6, 12, 0.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#ffe9bd';
  ctx.fillText('Farmer gap', 632, 62);
  ctx.fillStyle = '#5d4630'; ctx.fillRect(730, 52, 160, 12);
  ctx.fillStyle = farmerGap < 25 ? '#d64533' : '#e8a33d';
  ctx.fillRect(730, 52, 160 * Math.max(0, farmerGap) / 100, 12);
  ctx.restore();
}

function panel(title, lines, accent) {
  ctx.save();
  ctx.fillStyle = 'rgba(23, 19, 12, 0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#faf3e3';
  ctx.beginPath(); ctx.roundRect(230, 108, 500, 320, 18); ctx.fill();
  ctx.strokeStyle = accent; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(230, 108, 500, 320, 18); ctx.stroke();
  ctx.fillStyle = '#17130c';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(title, 480, 178);
  ctx.font = '19px Georgia, serif';
  lines.forEach((line, i) => ctx.fillText(line, 480, 226 + i * 30));
  ctx.restore();
  ctx.textAlign = 'left';
}

function drawTitle() {
  world.drawBackdrop(ctx, 1911); // a scroll offset that parks the barn at the right edge
  drawFarmer(ctx, 168, GROUND_Y + 2, 0.6);
  drawTurkey(ctx, 330, GROUND_Y, 0.6, false, false);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#17130c';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('GOBBLE RUN', 480, 118);
  ctx.font = 'italic 25px Georgia, serif';
  ctx.fillStyle = '#8a3b1d';
  ctx.fillText('The Great Thanksgiving Escape', 480, 156);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#17130c';
  ctx.fillText('You are the turkey. Dinner is at six. Run.', 480, 204);
  ctx.fillText('SPACE / UP - jump the ovens and hay bales', 480, 258);
  ctx.fillText('DOWN - duck under the carving knives', 480, 286);
  ctx.fillText('Grab corn to keep ahead of the farmer.', 480, 314);
  ctx.fillText(`Reach ${ESCAPE_METRES} m and you are free.`, 480, 342);
  ctx.fillStyle = 'rgba(23, 19, 12, 0.85)';
  ctx.beginPath(); ctx.roundRect(318, 362, 324, 40, 20); ctx.fill();
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillStyle = '#ffb63d';
  ctx.fillText('Press SPACE or click to run', 480, 389);
  ctx.restore();
}

function drawEnd() {
  drawScene();
  if (state === 'caught') {
    panel('CAUGHT!', [
      `The farmer got you at ${metres()} m.`,
      `Score ${score()}  -  corn grabbed: ${cornCount}`,
      '',
      'The table is set... but not for you to sit at.',
      '',
      'Press R or click to run again',
    ], '#b3402a');
  } else {
    panel('YOU ESCAPED!', [
      `You crossed ${ESCAPE_METRES} m with ${feathers} feather${feathers === 1 ? '' : 's'} to spare.`,
      `Score ${score()}  -  corn grabbed: ${cornCount}`,
      '',
      'Somewhere behind you, a farmer is',
      'explaining an empty oven to his family.',
      '',
      'Press R or click to run again',
    ], '#1e7a46');
  }
}

// ------------------------------------------------------- screenshot staging

function stageShot(kind) {
  resetRun();
  if (kind === 'start') { state = 'title'; drawTitle(); }
  else if (kind === 'play') {
    state = 'playing';
    world.distancePx = 412 * PX_PER_METRE;
    scrollPx = 2222; // parks the barn mid-frame, clear of the chase
    farmerGap = 57;
    cornCount = 7;
    turkey.feetY = GROUND_Y - 96; turkey.onGround = false;
    world.items = [
      { kind: 'corn', x: 470, taken: false },
      { kind: 'corn', x: 524, taken: false },
      { kind: 'oven', x: 700 },
      { kind: 'knife', x: 880 },
      { kind: 'hay', x: 120 },
    ];
    drawScene();
  } else if (kind === 'end') {
    state = 'caught';
    world.distancePx = 638 * PX_PER_METRE;
    cornCount = 11;
    farmerGap = 4;
    drawEnd();
  } else if (kind === 'win') {
    state = 'escaped';
    world.distancePx = ESCAPE_METRES * PX_PER_METRE;
    cornCount = 23;
    farmerGap = 38;
    feathers = 2;
    drawEnd();
  }
  window.__shotReady = true;
}

// ------------------------------------------------------------------- loop

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.033, (now - lastTime) / 1000);
  lastTime = now;
  if (params.get('shot')) { stageShot(params.get('shot')); return; }
  if (state === 'title') {
    drawTitle();
    if (input.takePress('Space', 'ArrowUp', 'Enter')) startRun();
  } else if (state === 'playing') {
    updatePlaying(dt);
    drawScene();
  } else {
    drawEnd();
    if (input.takePress('KeyR', 'Space', 'Enter')) startRun();
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
