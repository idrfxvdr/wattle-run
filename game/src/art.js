// Every pixel of Wattle Run is drawn here with canvas paths and gradients: Tom the turkey, Farmer
// Hollis, the three parallax backgrounds (farmyard, barn & orchard, kitchen), the ground, props,
// hazards, pickups and the escape gate. art.js holds the whole autumn palette and one clear job:
// drawing. No game logic lives here.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

// One coherent autumn palette: pumpkin orange, maple red, straw gold, barn brown, dusk purple.
export const PAL = {
  skyTop: '#3a2b52',
  skyMid: '#7a3f5c',
  skyLow: '#e8722a',
  sun: '#f6c453',
  hillFar: '#4a2f4e',
  hillNear: '#5c3a34',
  treeDark: '#3d2a22',
  treeMid: '#7a4a2b',
  maple: '#b5342a',
  pumpkin: '#e8722a',
  straw: '#e9c46a',
  strawDark: '#c89b3c',
  barn: '#6b3e26',
  barnDark: '#4a2a18',
  cream: '#f4e9d8',
  bronze: '#7a4a2b',
  bronzeHi: '#9c6239',
  wattle: '#c0392b',
  beak: '#e9a93c',
  steel: '#c9d2dc',
  wood: '#8a5a34',
  ink: '#2a1a12',
};

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

/* ------------------------------------------------------------------ backgrounds */

export function drawBackground(ctx, stageIndex, camX, time) {
  // Dusk sky gradient, shared by all stages.
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, PAL.skyTop);
  g.addColorStop(0.55, PAL.skyMid);
  g.addColorStop(1, PAL.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // Low moon with a soft halo, kept to the right so the title band stays clear.
  const moonX = VIEW_W * 0.84 - camX * 0.02;
  const halo = ctx.createRadialGradient(moonX, 132, 20, moonX, 132, 190);
  halo.addColorStop(0, 'rgba(255,226,150,0.55)');
  halo.addColorStop(0.45, 'rgba(255,196,110,0.18)');
  halo.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(moonX - 200, -70, 400, 400);
  const disc = ctx.createRadialGradient(moonX - 16, 116, 8, moonX, 132, 62);
  disc.addColorStop(0, '#fff6d8');
  disc.addColorStop(0.7, PAL.sun);
  disc.addColorStop(1, '#e8a63c');
  ctx.fillStyle = disc;
  ctx.beginPath();
  ctx.arc(moonX, 132, 58, 0, Math.PI * 2);
  ctx.fill();

  if (stageIndex === 2) drawKitchenBack(ctx, camX);
  else drawOutdoorBack(ctx, stageIndex, camX, time);
}

function drawOutdoorBack(ctx, stageIndex, camX, time) {
  // Far hills (slow parallax).
  ctx.fillStyle = PAL.hillFar;
  for (let i = -1; i < 8; i += 1) {
    const bx = i * 420 - (camX * 0.15) % 420;
    ctx.beginPath();
    ctx.ellipse(bx, 470, 320, 150, 0, Math.PI, 0);
    ctx.fill();
  }
  // Nearer hills.
  ctx.fillStyle = PAL.hillNear;
  for (let i = -1; i < 9; i += 1) {
    const bx = i * 360 - (camX * 0.3) % 360;
    ctx.beginPath();
    ctx.ellipse(bx, 500, 260, 110, 0, Math.PI, 0);
    ctx.fill();
  }

  if (stageIndex === 0) {
    // A barn silhouette and a windmill on the horizon.
    drawBarnSilhouette(ctx, 900 - (camX * 0.4) % 1400, 360);
    drawTree(ctx, 300 - (camX * 0.5) % 1600, 470, 1.1, PAL.maple);
    drawTree(ctx, 1500 - (camX * 0.5) % 1600, 470, 0.9, PAL.pumpkin);
  } else {
    // Orchard rows of autumn trees.
    for (let i = 0; i < 7; i += 1) {
      const tx = i * 260 - (camX * 0.45) % 260;
      drawTree(ctx, tx, 480, 0.8 + (i % 3) * 0.12, i % 2 ? PAL.maple : PAL.pumpkin);
    }
  }
}

function drawKitchenBack(ctx, camX) {
  // Warm kitchen wall with tiles and a window onto the dusk.
  ctx.fillStyle = '#caa06a';
  ctx.fillRect(0, 120, VIEW_W, GROUND_Y - 120);
  ctx.fillStyle = '#b5895a';
  for (let y = 140; y < GROUND_Y; y += 48) {
    for (let x = -((camX * 0.6) % 64); x < VIEW_W; x += 64) {
      ctx.fillRect(x + ((y / 48) % 2) * 32, y, 60, 44);
    }
  }
  // Window with dusk outside.
  ctx.fillStyle = PAL.skyMid;
  rr(ctx, VIEW_W * 0.62 - (camX * 0.2) % 200, 150, 220, 180, 10);
  ctx.fill();
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(VIEW_W * 0.62 + 110 - (camX * 0.2) % 200, 150);
  ctx.lineTo(VIEW_W * 0.62 + 110 - (camX * 0.2) % 200, 330);
  ctx.moveTo(VIEW_W * 0.62 - (camX * 0.2) % 200, 240);
  ctx.lineTo(VIEW_W * 0.62 + 220 - (camX * 0.2) % 200, 240);
  ctx.stroke();
  // Hanging pots.
  ctx.fillStyle = PAL.steel;
  for (let i = 0; i < 5; i += 1) {
    const px = 120 + i * 220 - (camX * 0.6) % 220;
    ctx.fillRect(px, 120, 6, 40);
    ctx.beginPath();
    ctx.arc(px + 3, 176, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBarnSilhouette(ctx, x, y) {
  ctx.fillStyle = PAL.barnDark;
  ctx.fillRect(x, y, 220, 160);
  ctx.beginPath();
  ctx.moveTo(x - 20, y);
  ctx.lineTo(x + 110, y - 70);
  ctx.lineTo(x + 240, y);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, x, groundY, scale, leaf) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  ctx.fillStyle = PAL.treeDark;
  ctx.fillRect(-10, -90, 20, 90);
  ctx.fillStyle = leaf;
  const blobs = [
    [0, -120, 60],
    [-40, -100, 46],
    [40, -100, 46],
    [-20, -150, 44],
    [24, -146, 40],
  ];
  for (const [bx, by, br] of blobs) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawGround(ctx, stageIndex, camX) {
  if (stageIndex === 2) {
    // Kitchen floorboards.
    ctx.fillStyle = '#7a5230';
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    ctx.strokeStyle = '#5e3d22';
    ctx.lineWidth = 3;
    for (let x = -((camX) % 80); x < VIEW_W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, GROUND_Y);
      ctx.lineTo(x, VIEW_H);
      ctx.stroke();
    }
  } else {
    const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    g.addColorStop(0, PAL.straw);
    g.addColorStop(1, PAL.strawDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    // Straw flecks.
    ctx.strokeStyle = '#a97f2e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 60; i += 1) {
      const x = (i * 97 - camX) % (VIEW_W + 100);
      const y = GROUND_Y + 12 + (i % 5) * 22;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 10, y + 4);
      ctx.stroke();
    }
  }
  // Ground edge line.
  ctx.fillStyle = PAL.barnDark;
  ctx.fillRect(0, GROUND_Y - 4, VIEW_W, 5);
}

/* ------------------------------------------------------------------ the turkey */

export function drawTurkey(ctx, t, sx, sy, time) {
  ctx.save();
  ctx.translate(sx + t.width / 2, sy + t.height / 2);
  if (t.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.5;
  const bob = t.onGround ? Math.sin(t.runPhase) * 3 : 0;
  ctx.translate(0, bob);
  if (t.facing < 0) ctx.scale(-1, 1);

  // Tail fan.
  ctx.fillStyle = PAL.bronze;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.28);
    ctx.beginPath();
    ctx.ellipse(-30, -6, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  const bg = ctx.createRadialGradient(-6, -8, 6, 0, 0, 44);
  bg.addColorStop(0, PAL.bronzeHi);
  bg.addColorStop(1, PAL.bronze);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 4, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PAL.bronze;
  ctx.beginPath();
  ctx.ellipse(-4, 6, 18, 14, 0.4, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = PAL.beak;
  ctx.lineWidth = 4;
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 8 : 4;
  ctx.beginPath();
  ctx.moveTo(-6, 30);
  ctx.lineTo(-6 + legSwing, 44);
  ctx.moveTo(8, 30);
  ctx.lineTo(8 - legSwing, 44);
  ctx.stroke();
  // Head + neck.
  ctx.fillStyle = PAL.bronzeHi;
  ctx.beginPath();
  ctx.ellipse(20, -24, 14, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = PAL.beak;
  ctx.beginPath();
  ctx.moveTo(32, -26);
  ctx.lineTo(46, -22);
  ctx.lineTo(32, -18);
  ctx.closePath();
  ctx.fill();
  // Red wattle.
  ctx.fillStyle = PAL.wattle;
  ctx.beginPath();
  ctx.ellipse(30, -12, 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(24, -28, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(25, -29, 1.2, 0, Math.PI * 2);
  ctx.fill();

  if (t.flap > 0) {
    ctx.strokeStyle = PAL.cream;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-10, 0, 40, -0.6, 0.6);
    ctx.stroke();
  }
  if (t.hiding) {
    ctx.globalAlpha = 1;
    ctx.fillStyle = PAL.straw;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('shh…', 0, -44);
  }
  ctx.restore();
}

/* ------------------------------------------------------------------ the farmer */

export function drawFarmer(ctx, f, sx, sy, time) {
  ctx.save();
  ctx.translate(sx + f.width / 2, sy + f.height / 2);
  const bob = Math.sin(f.runPhase) * 3;
  ctx.translate(0, bob);
  if (f.facing < 0) ctx.scale(-1, 1);

  // Legs (overalls).
  ctx.strokeStyle = '#3a5a8c';
  ctx.lineWidth = 10;
  const swing = Math.sin(f.runPhase) * 10;
  ctx.beginPath();
  ctx.moveTo(-8, 30);
  ctx.lineTo(-8 + swing, 48);
  ctx.moveTo(8, 30);
  ctx.lineTo(8 - swing, 48);
  ctx.stroke();
  // Body / overalls.
  ctx.fillStyle = '#3a5a8c';
  rr(ctx, -24, -6, 48, 40, 8);
  ctx.fill();
  ctx.fillStyle = PAL.pumpkin;
  rr(ctx, -20, -2, 40, 16, 4);
  ctx.fill();
  // Arms.
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-34, 12);
  ctx.moveTo(20, 0);
  ctx.lineTo(34, 10);
  ctx.stroke();
  // Roasting pan in the back hand.
  ctx.fillStyle = PAL.steel;
  ctx.beginPath();
  ctx.ellipse(-40, 14, 18, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-58, 10, 20, 6);
  // Net in the front hand.
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34, 10);
  ctx.lineTo(52, -18);
  ctx.stroke();
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(54, -22, 6 + i * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Head.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -22, 16, 0, Math.PI * 2);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = PAL.straw;
  ctx.beginPath();
  ctx.ellipse(0, -34, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -14, -48, 28, 16, 4);
  ctx.fill();
  ctx.fillStyle = PAL.maple;
  ctx.fillRect(-14, -40, 28, 4);
  // Face.
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(6, -24, 2.5, 0, Math.PI * 2);
  ctx.fill();
  // Angry brow when chasing.
  if (f.state === 'chase' || f.state === 'corner') {
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -30);
    ctx.lineTo(10, -28);
    ctx.stroke();
  }
  ctx.restore();

  // Bubble above his head ("!" spot, "?" search).
  if (f.bubble) drawBubble(ctx, sx + f.width / 2, sy - 30, f.bubble);
}

function drawBubble(ctx, x, y, text) {
  ctx.save();
  ctx.fillStyle = text === '!' ? PAL.maple : PAL.cream;
  ctx.beginPath();
  ctx.arc(x, y, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 16);
  ctx.lineTo(x + 6, y + 16);
  ctx.lineTo(x, y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = text === '!' ? PAL.cream : PAL.ink;
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

/* ------------------------------------------------------------------ props & hide spots */

export function drawProp(ctx, p, sx) {
  const y = GROUND_Y;
  switch (p.type) {
    case 'fence':
      drawFence(ctx, sx, y);
      break;
    case 'haybale':
      drawHaybale(ctx, sx, y, p.w, p.h);
      break;
    case 'barrel':
      drawBarrel(ctx, sx, y);
      break;
    case 'table':
      drawTable(ctx, sx, y);
      break;
    case 'ladder':
      drawLadder(ctx, sx, y);
      break;
    case 'loft':
      drawLoft(ctx, sx, y);
      break;
    case 'pitchfork':
      drawPitchfork(ctx, sx, y);
      break;
    case 'chicken':
      drawChicken(ctx, sx, y, p.phase || 0);
      break;
    case 'counter':
      drawCounter(ctx, sx, y, p.w);
      break;
    default:
      break;
  }
}

function drawFence(ctx, x, y) {
  ctx.fillStyle = PAL.wood;
  for (let i = 0; i < 3; i += 1) ctx.fillRect(x + i * 26, y - 70, 8, 70);
  ctx.fillRect(x - 4, y - 56, 90, 8);
  ctx.fillRect(x - 4, y - 30, 90, 8);
}
function drawHaybale(ctx, x, y, w = 90, h = 70) {
  ctx.fillStyle = PAL.straw;
  rr(ctx, x, y - h, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PAL.strawDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y - h + (h / 4) * i);
    ctx.lineTo(x + w, y - h + (h / 4) * i);
    ctx.stroke();
  }
}
function drawBarrel(ctx, x, y) {
  ctx.fillStyle = PAL.wood;
  rr(ctx, x, y - 80, 44, 80, 10);
  ctx.fill();
  ctx.strokeStyle = PAL.barnDark;
  ctx.lineWidth = 3;
  for (let i = 1; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y - 80 + i * 26);
    ctx.lineTo(x + 44, y - 80 + i * 26);
    ctx.stroke();
  }
}
function drawTable(ctx, x, y) {
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(x, y - 70, 130, 12);
  ctx.fillRect(x + 8, y - 58, 10, 58);
  ctx.fillRect(x + 112, y - 58, 10, 58);
}
function drawLadder(ctx, x, y) {
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 10, y - 150);
  ctx.moveTo(x + 40, y);
  ctx.lineTo(x + 50, y - 150);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (let i = 1; i < 6; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + i * 1.6, y - i * 26);
    ctx.lineTo(x + 40 + i * 1.6, y - i * 26);
    ctx.stroke();
  }
}
function drawLoft(ctx, x, y) {
  ctx.fillStyle = PAL.strawDark;
  ctx.fillRect(x, y - 210, 180, 16);
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(x + 10, y - 250, 160, 40);
}
function drawPitchfork(ctx, x, y) {
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 20, y);
  ctx.lineTo(x + 20, y - 90);
  ctx.stroke();
  ctx.strokeStyle = PAL.steel;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 20 + i * 8, y - 90);
    ctx.lineTo(x + 20 + i * 8, y - 112);
    ctx.stroke();
  }
}
function drawChicken(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y - 20 + Math.sin(phase) * 3);
  ctx.fillStyle = PAL.cream;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(12, -10, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.maple;
  ctx.beginPath();
  ctx.arc(12, -18, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.beak;
  ctx.beginPath();
  ctx.moveTo(18, -10);
  ctx.lineTo(26, -8);
  ctx.lineTo(18, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(14, -11, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
function drawCounter(ctx, x, y, w = 200) {
  ctx.fillStyle = PAL.barn;
  ctx.fillRect(x, y - 100, w, 100);
  ctx.fillStyle = PAL.cream;
  ctx.fillRect(x - 6, y - 108, w + 12, 12);
}

/* ------------------------------------------------------------------ hazards & pickups */

export function drawHazard(ctx, h, sx) {
  switch (h.type) {
    case 'oven':
      drawOven(ctx, h, sx);
      break;
    case 'knife':
      drawKnife(ctx, h, sx);
      break;
    case 'apple':
      drawApple(ctx, h, sx);
      break;
    case 'puddle':
      drawPuddle(ctx, h, sx);
      break;
    case 'steam':
      drawSteam(ctx, h, sx);
      break;
    default:
      break;
  }
}

function drawOven(ctx, h, sx) {
  const y = h.y;
  ctx.fillStyle = '#4a4a52';
  rr(ctx, sx, y, h.w, h.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2a2a30';
  rr(ctx, sx + 12, y + 30, h.w - 24, h.h - 44, 6);
  ctx.fill();
  // Glow / heat.
  if (h.glow > 0) {
    const g = ctx.createRadialGradient(sx + h.w / 2, y + h.h / 2, 4, sx + h.w / 2, y + h.h / 2, 90);
    g.addColorStop(0, `rgba(255,180,60,${h.glow})`);
    g.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 40, y - 40, h.w + 80, h.h + 80);
  }
  if (h.phase === 'blast') {
    ctx.fillStyle = `rgba(255,120,20,${0.6 * (1 - h.timer / 0.5)})`;
    ctx.beginPath();
    ctx.moveTo(sx + h.w / 2, y + 20);
    ctx.lineTo(sx - 30, y - 60);
    ctx.lineTo(sx + h.w + 30, y - 60);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, h, sx) {
  const y = h.y;
  if (h.phase === 'idle' && h.glint > 0) {
    ctx.fillStyle = `rgba(255,255,255,${h.glint})`;
    ctx.beginPath();
    ctx.arc(sx + h.w - 10, y + 4, 10 * h.glint, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PAL.steel;
  ctx.beginPath();
  ctx.moveTo(sx, y + 10);
  ctx.lineTo(sx + h.w - 16, y);
  ctx.lineTo(sx + h.w - 16, y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.wood;
  rr(ctx, sx + h.w - 18, y + 2, 18, 16, 3);
  ctx.fill();
}

function drawApple(ctx, h, sx) {
  ctx.save();
  ctx.translate(sx + h.w / 2, h.y + h.h / 2);
  ctx.rotate(h.spin);
  ctx.fillStyle = PAL.maple;
  ctx.beginPath();
  ctx.arc(0, 0, h.w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.treeDark;
  ctx.fillRect(-2, -h.h / 2 - 4, 4, 8);
  ctx.restore();
}

function drawPuddle(ctx, h, sx) {
  ctx.fillStyle = 'rgba(120,150,180,0.6)';
  ctx.beginPath();
  ctx.ellipse(sx + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2 + 3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSteam(ctx, h, sx) {
  if (h.puff <= 0) return;
  ctx.fillStyle = `rgba(245,245,245,${0.5 * h.puff})`;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(sx + h.w / 2 + Math.sin(h.timer * 6 + i) * 10, h.y - i * 22 * h.puff, 14 + i * 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPickup(ctx, p, sx, time) {
  const y = p.y + Math.sin(p.bob) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = PAL.straw;
    ctx.beginPath();
    ctx.ellipse(sx + 15, y + 15, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAL.strawDark;
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + 15 + i * 4, y + 2);
      ctx.lineTo(sx + 15 + i * 4, y + 28);
      ctx.stroke();
    }
  } else if (p.kind === 'acorn') {
    ctx.fillStyle = PAL.gold || PAL.straw;
    ctx.beginPath();
    ctx.arc(sx + 15, y + 16, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.barn;
    rr(ctx, sx + 4, y + 2, 22, 10, 4);
    ctx.fill();
  } else {
    // pie disguise
    ctx.fillStyle = PAL.cream;
    ctx.beginPath();
    ctx.arc(sx + 15, y + 16, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAL.maple;
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(sx + 15 + i * 6, y + 4);
      ctx.lineTo(sx + 15 + i * 6, y + 28);
      ctx.stroke();
    }
  }
}

export function drawGate(ctx, sx) {
  const y = GROUND_Y;
  ctx.fillStyle = PAL.treeDark;
  ctx.fillRect(sx, y - 180, 16, 180);
  ctx.fillRect(sx + 120, y - 180, 16, 180);
  ctx.fillRect(sx, y - 180, 136, 16);
  // "EXIT" sign.
  ctx.fillStyle = PAL.straw;
  rr(ctx, sx + 28, y - 150, 80, 34, 6);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WOODS', sx + 68, y - 126);
  // Dark woods beyond.
  ctx.fillStyle = 'rgba(30,20,30,0.85)';
  ctx.fillRect(sx + 16, y - 164, 104, 164);
}