// Canvas-drawn characters and props - every shape is code, no image files.
// Each draw function takes the 2D context and a ground-relative position;
// the turkey and farmer bob and flap from the run phase passed in.

export function drawTurkey(ctx, x, y, phase, ducking, hurt) {
  ctx.save();
  ctx.translate(x, y);
  if (ducking) ctx.scale(1.12, 0.78);
  // tail feathers
  const fan = ['#b3402a', '#e8a33d', '#8a5a22', '#b3402a', '#e8a33d'];
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate(-0.9 + i * 0.32 + Math.sin(phase * 2 + i) * 0.05);
    ctx.fillStyle = fan[i];
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  const legSwing = Math.sin(phase * 10) * 10;
  ctx.beginPath();
  ctx.moveTo(-4, -6); ctx.lineTo(-4 + legSwing, 12);
  ctx.moveTo(10, -6); ctx.lineTo(10 - legSwing, 12);
  ctx.stroke();
  // body
  ctx.fillStyle = hurt ? '#a08b74' : '#7c4a21';
  ctx.beginPath();
  ctx.ellipse(0, -22, 30, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // wing
  ctx.fillStyle = '#96682f';
  ctx.beginPath();
  ctx.ellipse(-2, -24, 16, 10, Math.sin(phase * 10) * 0.25, 0, Math.PI * 2);
  ctx.fill();
  // neck and head
  ctx.fillStyle = '#7c4a21';
  ctx.beginPath();
  ctx.ellipse(26, -42, 10, 14, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b7fa6';
  ctx.beginPath();
  ctx.arc(33, -52, 10, 0, Math.PI * 2);
  ctx.fill();
  // wattle and beak
  ctx.fillStyle = '#c23325';
  ctx.beginPath();
  ctx.ellipse(38, -44, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  ctx.beginPath();
  ctx.moveTo(41, -54); ctx.lineTo(54, -50); ctx.lineTo(41, -47); ctx.closePath();
  ctx.fill();
  // eye
  ctx.fillStyle = '#17130c';
  ctx.beginPath();
  ctx.arc(35, -54, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawFarmer(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  // legs in overalls, running
  ctx.strokeStyle = '#2d4a7a';
  ctx.lineWidth = 7;
  const swing = Math.sin(phase * 10) * 13;
  ctx.beginPath();
  ctx.moveTo(-4, -34); ctx.lineTo(-4 + swing, 0);
  ctx.moveTo(6, -34); ctx.lineTo(6 - swing, 0);
  ctx.stroke();
  // boots
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-10 + swing, -3, 13, 5);
  ctx.fillRect(0 - swing, -3, 13, 5);
  // torso: plaid shirt and overalls bib
  ctx.fillStyle = '#a63d2a';
  ctx.fillRect(-15, -72, 32, 40);
  ctx.fillStyle = '#2d4a7a';
  ctx.fillRect(-11, -58, 24, 28);
  // arm reaching forward with a fork
  ctx.strokeStyle = '#a63d2a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(12, -64); ctx.lineTo(34, -52 + Math.sin(phase * 10) * 3);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  const fx = 36, fy = -54 + Math.sin(phase * 10) * 3;
  ctx.beginPath();
  ctx.moveTo(fx, fy + 8); ctx.lineTo(fx + 4, fy - 8);
  ctx.moveTo(fx + 4, fy - 8); ctx.lineTo(fx + 1, fy - 15);
  ctx.moveTo(fx + 4, fy - 8); ctx.lineTo(fx + 4, fy - 16);
  ctx.moveTo(fx + 4, fy - 8); ctx.lineTo(fx + 7, fy - 15);
  ctx.stroke();
  // head and straw hat
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(1, -84, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.fillRect(-17, -95, 36, 6);
  ctx.fillRect(-9, -106, 20, 12);
  ctx.restore();
}

export function drawOven(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#3d3d44';
  ctx.fillRect(-30, -54, 60, 54);
  ctx.fillStyle = '#232329';
  ctx.fillRect(-22, -42, 44, 30);
  ctx.fillStyle = '#ff8c3a';
  ctx.fillRect(-18, -38, 36, 22);
  ctx.fillStyle = 'rgba(255, 210, 90, 0.85)';
  ctx.beginPath();
  ctx.moveTo(-8, -16); ctx.quadraticCurveTo(0, -34, 6, -16); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  for (let i = 0; i < 4; i++) ctx.beginPath(), ctx.arc(-18 + i * 12, -48, 3, 0, Math.PI * 2), ctx.fill();
  ctx.restore();
}

export function drawHayBale(ctx, x, groundY) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.fillStyle = '#e3b94e';
  ctx.beginPath(); ctx.arc(0, -20, 21, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b98f2e';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, -20, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -20, 6, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawKnifeRack(ctx, x, groundY) {
  // A hanging carving knife on a branch: duck under it.
  ctx.save();
  ctx.translate(x, groundY);
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(16, -150); ctx.quadraticCurveTo(0, -138, -22, -132);
  ctx.stroke();
  ctx.strokeStyle = '#8a8a8a';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, -134); ctx.lineTo(-8, -118); ctx.stroke();
  // blade
  ctx.fillStyle = '#d7dde3';
  ctx.beginPath();
  ctx.moveTo(-16, -118); ctx.lineTo(2, -118); ctx.lineTo(2, -74); ctx.quadraticCurveTo(-8, -58, -16, -68); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-19, -122, 24, 6);
  ctx.restore();
}

export function drawCorn(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(phase * 3 + x * 0.05) * 3);
  ctx.rotate(0.5);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath(); ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9931b';
  ctx.lineWidth = 1;
  for (let i = -8; i <= 8; i += 5) { ctx.beginPath(); ctx.moveTo(-6, i); ctx.lineTo(6, i); ctx.stroke(); }
  ctx.fillStyle = '#4d7c39';
  ctx.beginPath(); ctx.ellipse(-6, 10, 4, 10, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(6, 10, 4, 10, -0.5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

export function drawFencePost(ctx, x, groundY) {
  ctx.fillStyle = '#8a5a30';
  ctx.fillRect(x, groundY - 34, 7, 34);
  ctx.fillRect(x - 3, groundY - 26, 13, 5);
}
