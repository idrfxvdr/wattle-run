// Every pixel of Wattle Run is drawn here with canvas paths and gradients: Tom the turkey, Farmer
// Hollis, the three parallax backgrounds (farmyard, barn & orchard, kitchen), the ground, props,
// hazards, pickups and the escape gate. art.js holds the whole autumn palette and one clear job:
// drawing. No game logic lives here.

import { GROUND_Y, VIEW_H, VIEW_W } from './config.js';

// One coherent autumn palette: pumpkin orange, maple red, straw gold, barn red, dusk purple.
export const PAL = {
  skyTop: '#2f2347',
  skyMid: '#7a3f5c',
  skyLow: '#e8722a',
  sun: '#f6c453',
  hillFar: '#432a4c',
  hillNear: '#5c3a34',
  treeDark: '#3d2a22',
  treeMid: '#7a4a2b',
  maple: '#b5342a',
  rust: '#a4471f',
  pumpkin: '#e8722a',
  straw: '#e9c46a',
  strawDark: '#c89b3c',
  barn: '#a8322a',
  barnDark: '#6d1f1a',
  cream: '#f4e9d8',
  bronze: '#7a4a2b',
  bronzeHi: '#a86a3c',
  gold: '#d9a441',
  wattle: '#c0392b',
  beak: '#e9a93c',
  steel: '#c9d2dc',
  steelDark: '#8d99a6',
  wood: '#8a5a34',
  woodDark: '#5e3d22',
  ink: '#2a1a12',
  denim: '#3a5a8c',
  denimDark: '#2b4468',
  skin: '#e8b48a',
  skinShade: '#c98f63',
  copper: '#c2703a',
  copperHi: '#e08f52',
  oven: '#2b2b33',
  ovenDark: '#17171d',
  leaf: '#c2571f',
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

/** A soft contact shadow, so nobody looks pasted on. */
function softShadow(ctx, x, y, rx, ry, alpha = 0.35) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(24,12,8,${alpha})`);
  g.addColorStop(1, 'rgba(24,12,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* ------------------------------------------------------------------ backgrounds */

export function drawBackground(ctx, stageIndex, camX, time) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, PAL.skyTop);
  g.addColorStop(0.55, PAL.skyMid);
  g.addColorStop(1, PAL.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  // A few early stars up top.
  ctx.fillStyle = 'rgba(255,240,210,0.55)';
  for (let i = 0; i < 22; i += 1) {
    const sx = (i * 197) % VIEW_W;
    const sy = 20 + ((i * 61) % 120);
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 0.8 + i));
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.globalAlpha = 1;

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
  ctx.fillStyle = 'rgba(200,150,80,0.18)';
  ctx.beginPath();
  ctx.arc(moonX + 20, 112, 12, 0, Math.PI * 2);
  ctx.arc(moonX - 14, 150, 8, 0, Math.PI * 2);
  ctx.fill();

  if (stageIndex === 2) drawKitchenBack(ctx, camX, time);
  else drawOutdoorBack(ctx, stageIndex, camX, time);
}

function drawOutdoorBack(ctx, stageIndex, camX, time) {
  // Far hills (slow parallax).
  ctx.fillStyle = PAL.hillFar;
  for (let i = -1; i < 8; i += 1) {
    const bx = i * 420 - (camX * 0.12) % 420;
    ctx.beginPath();
    ctx.ellipse(bx, 470, 320, 150, 0, Math.PI, 0);
    ctx.fill();
  }
  // Nearer hills.
  ctx.fillStyle = PAL.hillNear;
  for (let i = -1; i < 9; i += 1) {
    const bx = i * 360 - (camX * 0.26) % 360;
    ctx.beginPath();
    ctx.ellipse(bx, 500, 260, 110, 0, Math.PI, 0);
    ctx.fill();
  }

  if (stageIndex === 0) {
    // A red barn with white trim and a silo on the horizon.
    drawBarn(ctx, 880 - (camX * 0.34) % 1500, 372, 1);
    drawSilo(ctx, 1120 - (camX * 0.34) % 1500, 372, 1);
    drawTree(ctx, 250 - (camX * 0.45) % 1700, 486, 1.15, PAL.maple);
    drawTree(ctx, 1560 - (camX * 0.45) % 1700, 486, 0.95, PAL.pumpkin);
  } else {
    // Orchard rows of autumn trees.
    for (let i = 0; i < 7; i += 1) {
      const tx = i * 260 - (camX * 0.4) % 260;
      drawTree(ctx, tx, 486, 0.8 + (i % 3) * 0.12, i % 2 ? PAL.maple : PAL.pumpkin);
    }
    drawBarn(ctx, 1180 - (camX * 0.3) % 1800, 392, 0.8);
  }

  // Leaf particles drifting down, drawn in code and driven by time.
  drawLeafParticles(ctx, camX, time);
}

function drawLeafParticles(ctx, camX, time) {
  for (let i = 0; i < 20; i += 1) {
    const speed = 16 + (i % 5) * 7;
    const lx = ((i * 173 + Math.sin(time * 0.5 + i) * 46 - camX * 0.5) % (VIEW_W + 80) + VIEW_W + 80) % (VIEW_W + 80) - 40;
    const ly = (i * 97 + time * speed) % (GROUND_Y + 40);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 0.9 + i);
    ctx.fillStyle = i % 3 === 0 ? PAL.maple : i % 3 === 1 ? PAL.pumpkin : PAL.straw;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = PAL.barn;
  ctx.fillRect(0, -110, 240, 110);
  // Roof.
  ctx.fillStyle = PAL.barnDark;
  ctx.beginPath();
  ctx.moveTo(-24, -110);
  ctx.lineTo(120, -186);
  ctx.lineTo(264, -110);
  ctx.closePath();
  ctx.fill();
  // White trim.
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 6;
  ctx.strokeRect(0, -110, 240, 110);
  ctx.beginPath();
  ctx.moveTo(-24, -110);
  ctx.lineTo(120, -186);
  ctx.lineTo(264, -110);
  ctx.stroke();
  // Big double door with a white X.
  ctx.fillStyle = PAL.barnDark;
  ctx.fillRect(84, -74, 72, 74);
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(84, -74);
  ctx.lineTo(156, 0);
  ctx.moveTo(156, -74);
  ctx.lineTo(84, 0);
  ctx.stroke();
  // Loft window.
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(104, -140, 32, 26);
  ctx.restore();
}

function drawSilo(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(0, -150, 66, 150);
  ctx.fillStyle = PAL.steel;
  ctx.fillRect(4, -150, 20, 150);
  ctx.fillStyle = PAL.steelDark;
  ctx.beginPath();
  ctx.ellipse(33, -150, 33, 20, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,60,70,0.5)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(0, -150 + i * 30);
    ctx.lineTo(66, -150 + i * 30);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree(ctx, x, groundY, scale, leaf) {
  ctx.save();
  ctx.translate(x, groundY);
  ctx.scale(scale, scale);
  // Trunk and two branches.
  ctx.strokeStyle = PAL.treeDark;
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-4, -96);
  ctx.moveTo(-3, -60);
  ctx.lineTo(-34, -92);
  ctx.moveTo(-3, -74);
  ctx.lineTo(30, -104);
  ctx.stroke();
  // Canopy blobs, dark base then lit tops.
  const blobs = [
    [0, -128, 62],
    [-44, -104, 46],
    [44, -104, 46],
    [-22, -158, 44],
    [26, -152, 40],
  ];
  ctx.fillStyle = PAL.treeMid;
  for (const [bx, by, br] of blobs) {
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = leaf;
  for (const [bx, by, br] of blobs) {
    ctx.beginPath();
    ctx.arc(bx + 8, by - 10, br * 0.72, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawKitchenBack(ctx, camX, time) {
  // Warm wall.
  const wall = ctx.createLinearGradient(0, 100, 0, GROUND_Y);
  wall.addColorStop(0, '#d8ab72');
  wall.addColorStop(1, '#b5895a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 100, VIEW_W, GROUND_Y - 100);

  // Tiled backsplash with grout and a highlight on every tile.
  const tileW = 64;
  const tileH = 44;
  const off = (camX * 0.55) % tileW;
  for (let y = 132; y < GROUND_Y - 90; y += tileH) {
    for (let x = -off - tileW; x < VIEW_W + tileW; x += tileW) {
      const stagger = (Math.floor(y / tileH) % 2) * (tileW / 2);
      ctx.fillStyle = '#e7d3ae';
      rr(ctx, x + stagger + 2, y + 2, tileW - 4, tileH - 4, 6);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      rr(ctx, x + stagger + 6, y + 6, tileW - 20, 8, 4);
      ctx.fill();
    }
  }

  // Window onto the dusk.
  const wx = VIEW_W * 0.6 - (camX * 0.18) % 260;
  ctx.fillStyle = PAL.woodDark;
  rr(ctx, wx - 10, 140, 240, 200, 12);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, 150, 0, 330);
  sky.addColorStop(0, PAL.skyTop);
  sky.addColorStop(1, PAL.skyLow);
  ctx.fillStyle = sky;
  rr(ctx, wx, 150, 220, 180, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,150,0.9)';
  ctx.beginPath();
  ctx.arc(wx + 168, 196, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.woodDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(wx + 110, 150);
  ctx.lineTo(wx + 110, 330);
  ctx.moveTo(wx, 240);
  ctx.lineTo(wx + 220, 240);
  ctx.stroke();

  // A shelf of jars.
  ctx.fillStyle = PAL.wood;
  ctx.fillRect(60 - (camX * 0.55) % 300, 300, 220, 10);
  for (let i = 0; i < 4; i += 1) {
    const jx = 74 + i * 52 - (camX * 0.55) % 300;
    ctx.fillStyle = i % 2 ? PAL.rust : PAL.gold;
    rr(ctx, jx, 262, 34, 38, 6);
    ctx.fill();
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(jx, 258, 34, 6);
  }

  // Copper pots hanging from a rack.
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(0, 108, VIEW_W, 8);
  for (let i = 0; i < 6; i += 1) {
    const px = 150 + i * 210 - (camX * 0.55) % 210;
    ctx.strokeStyle = PAL.steelDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px, 116);
    ctx.lineTo(px, 150);
    ctx.stroke();
    const pg = ctx.createRadialGradient(px - 6, 168, 4, px, 176, 30);
    pg.addColorStop(0, PAL.copperHi);
    pg.addColorStop(1, PAL.copper);
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(px, 176, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,20,0.5)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // A warm glow from the range side, flickering.
  const flick = 0.85 + Math.sin(time * 9) * 0.08 + Math.sin(time * 23) * 0.04;
  const glow = ctx.createRadialGradient(VIEW_W * 0.2, GROUND_Y - 60, 30, VIEW_W * 0.2, GROUND_Y - 60, 420);
  glow.addColorStop(0, `rgba(255,150,50,${0.22 * flick})`);
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 200, VIEW_W, GROUND_Y - 200);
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
    ctx.strokeStyle = 'rgba(255,220,170,0.12)';
    ctx.lineWidth = 2;
    for (let y = GROUND_Y + 26; y < VIEW_H; y += 26) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(VIEW_W, y);
      ctx.stroke();
    }
  } else {
    const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW_H);
    g.addColorStop(0, PAL.straw);
    g.addColorStop(1, PAL.strawDark);
    ctx.fillStyle = g;
    ctx.fillRect(0, GROUND_Y, VIEW_W, VIEW_H - GROUND_Y);
    // A trodden dirt path.
    ctx.fillStyle = 'rgba(150,110,60,0.35)';
    ctx.fillRect(0, GROUND_Y + 40, VIEW_W, 26);
    // Straw flecks.
    ctx.strokeStyle = '#a97f2e';
    ctx.lineWidth = 2;
    for (let i = 0; i < 70; i += 1) {
      const x = (i * 97 - camX) % (VIEW_W + 100);
      const y = GROUND_Y + 10 + (i % 5) * 22;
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
  const width = t.width || 66;
  const height = t.height || 74;
  const runPhase = t.runPhase || 0;
  const vy = t.vy || 0;
  const onGround = t.onGround !== false;

  if (onGround) softShadow(ctx, sx + width / 2, sy + height - 2, 40, 11, 0.38);
  else softShadow(ctx, sx + width / 2, sy + height + 26, 30, 8, 0.2);

  ctx.save();
  ctx.translate(sx + width / 2, sy + height);
  if (t.invuln > 0 && Math.floor(time * 20) % 2 === 0) ctx.globalAlpha = 0.55;

  // Squash and stretch: stretch when rising, squash on the way down; zero when standing.
  const stretch = onGround ? 0 : Math.max(-0.16, Math.min(0.22, -vy / 3000));
  ctx.scale(1 - stretch * 0.55, 1 + stretch);
  if (t.facing < 0) ctx.scale(-1, 1);
  const bob = onGround ? Math.sin(runPhase * 2) * 2.5 : 0;
  ctx.translate(0, bob);

  // Tail fan: seven layered feathers in bronze, rust and gold bands.
  drawTailFan(ctx);

  if (t.hiding) {
    // Only the tail feathers show in a neat fan peeking from the top of the hide spot.
    ctx.save();
    ctx.translate(0, -50);
    const hideFan = [
      [-0.85, PAL.bronze],
      [-0.56, PAL.rust],
      [-0.28, PAL.gold],
      [0, PAL.bronzeHi],
      [0.28, PAL.gold],
      [0.56, PAL.rust],
      [0.85, PAL.bronze],
    ];
    for (const [angle, color] of hideFan) {
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, -28, 11, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(40,20,10,0.35)';
      ctx.beginPath();
      ctx.ellipse(0, -32, 6, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.gold;
      ctx.beginPath();
      ctx.ellipse(0, -46, 4.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = PAL.straw;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('shh…', 0, -122);
    ctx.restore();
    return;
  }

  // Legs, animated while running.
  const swing = onGround ? Math.sin(runPhase) : 0.7;
  drawTurkeyLeg(ctx, -8, 26, swing, PAL.beak);
  drawTurkeyLeg(ctx, 8, 26, -swing, PAL.beak);

  // Body.
  const bg = ctx.createRadialGradient(-8, -12, 6, 0, 0, 46);
  bg.addColorStop(0, PAL.bronzeHi);
  bg.addColorStop(0.6, PAL.bronze);
  bg.addColorStop(1, '#5d3720');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 2, 36, 32, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing with feather lines.
  ctx.fillStyle = PAL.bronze;
  ctx.beginPath();
  ctx.ellipse(-6, 4, 20, 16, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,26,12,0.45)';
  ctx.lineWidth = 1.6;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(-6, 4, 8 + i * 4, 0.5, 2.4);
    ctx.stroke();
  }

  // Neck and head.
  ctx.fillStyle = PAL.bronzeHi;
  ctx.beginPath();
  ctx.ellipse(18, -26, 13, 18, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(24, -40, 13, 0, Math.PI * 2);
  ctx.fill();

  // Snood: the red dangly bit over the beak.
  ctx.strokeStyle = PAL.wattle;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, -44);
  ctx.quadraticCurveTo(40, -38, 34, -30);
  ctx.stroke();

  // Beak.
  ctx.fillStyle = PAL.beak;
  ctx.beginPath();
  ctx.moveTo(34, -44);
  ctx.lineTo(50, -39);
  ctx.lineTo(34, -34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(120,70,20,0.5)';
  ctx.beginPath();
  ctx.moveTo(34, -39);
  ctx.lineTo(50, -39);
  ctx.lineTo(34, -36);
  ctx.closePath();
  ctx.fill();

  // Wattle under the chin.
  ctx.fillStyle = PAL.wattle;
  ctx.beginPath();
  ctx.ellipse(32, -28, 6, 11, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Eye with a highlight and an alarmed brow.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(27, -44, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(28, -44, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(29, -45.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, -51);
  ctx.lineTo(32, -49);
  ctx.stroke();

  if (t.flap > 0) {
    ctx.strokeStyle = PAL.cream;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(-12, -4, 42, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

/** The tail fan on its own, so the hiding pose can show just the feathers. */
function drawTailFan(ctx) {
  const fan = [
    [-0.95, PAL.bronze],
    [-0.63, PAL.rust],
    [-0.32, PAL.gold],
    [0, PAL.bronzeHi],
    [0.32, PAL.gold],
    [0.63, PAL.rust],
    [0.95, PAL.bronze],
  ];
  for (const [angle, color] of fan) {
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(-34, -8, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(40,20,10,0.35)';
    ctx.beginPath();
    ctx.ellipse(-40, -8, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.gold;
    ctx.beginPath();
    ctx.ellipse(-52, -8, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawTurkeyLeg(ctx, x, y, swing, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const kneeX = x + swing * 6;
  const kneeY = y + 10;
  const footX = x + swing * 12;
  const footY = y + 22 - Math.max(0, swing) * 4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(kneeX, kneeY);
  ctx.lineTo(footX, footY);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(footX, footY);
  ctx.lineTo(footX + 9, footY + 2);
  ctx.moveTo(footX, footY);
  ctx.lineTo(footX + 2, footY + 5);
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------------------------------------------ the farmer */

export function drawFarmer(ctx, f, sx, sy, time) {
  const width = f.width || 70;
  const height = f.height || 96;
  const runPhase = f.runPhase || 0;
  const state = f.state || 'chase';
  const running = state === 'chase' || state === 'corner';

  softShadow(ctx, sx + width / 2, sy + height - 2, 44, 12, 0.4);

  ctx.save();
  ctx.translate(sx + width / 2, sy + height);
  if (f.facing < 0) ctx.scale(-1, 1);
  const bob = running ? Math.abs(Math.sin(runPhase)) * 3 : Math.sin(runPhase * 0.6) * 1.2;
  ctx.translate(0, -bob);

  const swing = running ? Math.sin(runPhase) : 0.25;

  // Legs: denim overalls and brown boots.
  drawFarmerLeg(ctx, -9, -34, swing, '#2f4a75');
  drawFarmerLeg(ctx, 9, -34, -swing, '#3a5a8c');

  // Body: checked shirt.
  ctx.fillStyle = PAL.cream;
  rr(ctx, -26, -74, 52, 44, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(180,60,40,0.45)';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-26, -70 + i * 8);
    ctx.lineTo(26, -70 + i * 8);
    ctx.stroke();
  }
  // Overalls bib and straps.
  ctx.fillStyle = PAL.denim;
  rr(ctx, -22, -62, 44, 34, 6);
  ctx.fill();
  ctx.fillStyle = PAL.denimDark;
  ctx.fillRect(-16, -74, 7, 16);
  ctx.fillRect(9, -74, 7, 16);
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(-12, -60, 2.6, 0, Math.PI * 2);
  ctx.arc(12, -60, 2.6, 0, Math.PI * 2);
  ctx.fill();
  // Pocket.
  ctx.strokeStyle = PAL.denimDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(-8, -52, 16, 12);

  // Back arm with the roasting pan.
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-22, -68);
  ctx.lineTo(-34 - swing * 4, -52 + swing * 6);
  ctx.stroke();
  ctx.fillStyle = PAL.steel;
  ctx.beginPath();
  ctx.ellipse(-44 - swing * 4, -48 + swing * 6, 18, 8, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(-62 - swing * 4, -50 + swing * 6, 20, 5);

  // Front arm with the net.
  const reach = state === 'corner' ? 16 : 0;
  const droop = state === 'search' ? 16 : 0;
  ctx.strokeStyle = PAL.cream;
  ctx.beginPath();
  ctx.moveTo(22, -68);
  ctx.lineTo(34 + swing * 4 + reach, -54 - swing * 6);
  ctx.stroke();
  ctx.strokeStyle = PAL.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(34 + swing * 4 + reach, -54 - swing * 6);
  ctx.lineTo(52 + reach, -84 - swing * 6 + droop);
  ctx.stroke();
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(56 + reach, -88 - swing * 6 + droop, 6 + i * 3.2, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Head.
  ctx.fillStyle = PAL.skin;
  ctx.beginPath();
  ctx.arc(0, -88, 17, 0, Math.PI * 2);
  ctx.fill();
  // Ear.
  ctx.beginPath();
  ctx.arc(-15, -86, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // Nose.
  ctx.fillStyle = PAL.skinShade;
  ctx.beginPath();
  ctx.ellipse(15, -86, 5, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye and brow.
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(8, -92, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.arc(9, -92, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (running) {
    ctx.moveTo(2, -99);
    ctx.lineTo(14, -96);
  } else {
    ctx.moveTo(3, -98);
    ctx.lineTo(13, -99);
  }
  ctx.stroke();
  // Moustache and mouth.
  ctx.fillStyle = '#6b4a2a';
  ctx.beginPath();
  ctx.ellipse(10, -80, 8, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (running) {
    ctx.fillStyle = PAL.ink;
    ctx.beginPath();
    ctx.ellipse(8, -75, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Straw hat with a red band.
  ctx.fillStyle = PAL.straw;
  ctx.beginPath();
  ctx.ellipse(0, -102, 28, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  rr(ctx, -15, -118, 30, 18, 5);
  ctx.fill();
  ctx.fillStyle = PAL.maple;
  ctx.fillRect(-15, -108, 30, 5);
  ctx.fillStyle = 'rgba(160,120,50,0.5)';
  for (let i = -2; i <= 2; i += 1) ctx.fillRect(-12 + i * 6, -116, 2, 12);

  ctx.restore();

  if (f.bubble) drawBubble(ctx, sx + width / 2, sy - 34, f.bubble);
}

function drawFarmerLeg(ctx, x, y, swing, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const footX = x + swing * 12;
  const footY = y + 34 - Math.max(0, swing) * 5;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + swing * 5, y + 18);
  ctx.lineTo(footX, footY);
  ctx.stroke();
  // Boot.
  ctx.fillStyle = '#4a2f1e';
  rr(ctx, footX - 7, footY - 4, 20, 9, 4);
  ctx.fill();
  ctx.restore();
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
    case 'pumpkin':
      drawPumpkin(ctx, sx, y, p.scale || 1);
      break;
    case 'cornstalk':
      drawCornStalk(ctx, sx, y, p.phase || 0);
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
  for (let i = 0; i < 3; i += 1) {
    rr(ctx, x + i * 26, y - 70, 9, 70, 3);
    ctx.fill();
  }
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x - 4, y - 56, 90, 8);
  ctx.fillRect(x - 4, y - 30, 90, 8);
  ctx.fillStyle = 'rgba(255,230,180,0.25)';
  ctx.fillRect(x - 4, y - 56, 90, 2);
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
  // Loose straw sticking out.
  ctx.strokeStyle = PAL.gold;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 8; i += 1) {
    const sx = x + 6 + i * 11;
    ctx.beginPath();
    ctx.moveTo(sx, y - h + 4);
    ctx.lineTo(sx + 4, y - h - 6);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(120,80,20,0.18)';
  rr(ctx, x, y - 10, w, 10, 6);
  ctx.fill();
}

function drawBarrel(ctx, x, y) {
  ctx.fillStyle = PAL.wood;
  rr(ctx, x, y - 80, 44, 80, 10);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,0.18)';
  ctx.fillRect(x + 6, y - 76, 8, 72);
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
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x + 8, y - 58, 10, 58);
  ctx.fillRect(x + 112, y - 58, 10, 58);
  // A roast pan left on the table.
  ctx.fillStyle = PAL.steel;
  ctx.beginPath();
  ctx.ellipse(x + 66, y - 76, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(x + 36, y - 78, 14, 4);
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
  ctx.fillStyle = PAL.woodDark;
  ctx.fillRect(x, y - 210, 180, 16);
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(x + 10, y - 250, 160, 40);
  ctx.strokeStyle = PAL.strawDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y - 250 + i * 10);
    ctx.lineTo(x + 170, y - 250 + i * 10);
    ctx.stroke();
  }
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
  softShadow(ctx, 0, 20, 18, 5, 0.3);
  ctx.fillStyle = PAL.cream;
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(12, -10, 8, 0, Math.PI * 2);
  ctx.fill();
  // Tail.
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.lineTo(-26, -14);
  ctx.lineTo(-22, 2);
  ctx.closePath();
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
  ctx.strokeStyle = PAL.beak;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-2, 12);
  ctx.lineTo(-2, 18);
  ctx.moveTo(4, 12);
  ctx.lineTo(4, 18);
  ctx.stroke();
  ctx.restore();
}

function drawPumpkin(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x + 20, y - 16 * scale);
  ctx.scale(scale, scale);
  softShadow(ctx, 0, 16, 24, 6, 0.3);
  ctx.fillStyle = PAL.pumpkin;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,60,10,0.55)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.ellipse(i * 7, 0, 6, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#4a6b2a';
  ctx.fillRect(-3, -22, 6, 8);
  ctx.restore();
}

function drawCornStalk(ctx, x, y, phase) {
  const sway = Math.sin(phase) * 3;
  ctx.save();
  ctx.translate(x + 20, y);
  ctx.strokeStyle = '#6b8b3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -60, sway * 1.6, -120);
  ctx.stroke();
  ctx.fillStyle = '#7a9b44';
  for (let i = 0; i < 4; i += 1) {
    const ly = -24 - i * 24;
    const dir = i % 2 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(sway * 0.6, ly);
    ctx.quadraticCurveTo(dir * 26, ly - 8, dir * 34, ly - 22);
    ctx.quadraticCurveTo(dir * 12, ly - 14, sway * 0.6, ly - 4);
    ctx.fill();
  }
  ctx.fillStyle = PAL.straw;
  ctx.beginPath();
  ctx.ellipse(sway * 1.4 + 6, -96, 6, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCounter(ctx, x, y, w = 200) {
  ctx.fillStyle = PAL.barn;
  ctx.fillRect(x, y - 100, w, 100);
  ctx.strokeStyle = 'rgba(60,20,15,0.35)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 8, y - 88, w / 2 - 14, 76);
  ctx.strokeRect(x + w / 2 + 6, y - 88, w / 2 - 14, 76);
  ctx.fillStyle = PAL.cream;
  ctx.fillRect(x - 6, y - 108, w + 12, 12);
  // A roast pan on the counter.
  ctx.fillStyle = PAL.steel;
  ctx.beginPath();
  ctx.ellipse(x + w * 0.7, y - 114, 28, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.steelDark;
  ctx.fillRect(x + w * 0.7 - 34, y - 116, 14, 4);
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
  // Big black range: body, doors, knobs, handle.
  ctx.fillStyle = PAL.oven;
  rr(ctx, sx, y, h.w, h.h, 10);
  ctx.fill();
  ctx.fillStyle = PAL.ovenDark;
  rr(ctx, sx + 10, y + 42, h.w - 20, h.h - 54, 6);
  ctx.fill();
  // Glowing window.
  const lit = h.phase === 'blast' ? 1 : 0.35 + h.glow * 0.6;
  const wg = ctx.createRadialGradient(sx + h.w / 2, y + 74, 4, sx + h.w / 2, y + 74, 44);
  wg.addColorStop(0, `rgba(255,220,140,${lit})`);
  wg.addColorStop(0.6, `rgba(255,140,40,${lit * 0.9})`);
  wg.addColorStop(1, 'rgba(200,60,10,0)');
  ctx.fillStyle = wg;
  rr(ctx, sx + 22, y + 56, h.w - 44, 40, 6);
  ctx.fill();
  // Knobs and handle.
  ctx.fillStyle = PAL.steelDark;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(sx + 22 + i * 20, y + 24, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = PAL.steel;
  rr(ctx, sx + 18, y + 36, h.w - 36, 6, 3);
  ctx.fill();
  // Heat glow and blast.
  if (h.glow > 0) {
    const g = ctx.createRadialGradient(sx + h.w / 2, y + h.h / 2, 4, sx + h.w / 2, y + h.h / 2, 110);
    g.addColorStop(0, `rgba(255,180,60,${h.glow})`);
    g.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 50, y - 50, h.w + 100, h.h + 100);
  }
  if (h.phase === 'blast') {
    const t = 1 - h.timer / 0.5;
    ctx.fillStyle = `rgba(255,120,20,${0.55 * t})`;
    ctx.beginPath();
    ctx.moveTo(sx + h.w / 2, y + 20);
    ctx.lineTo(sx - 40, y - 70);
    ctx.lineTo(sx + h.w + 40, y - 70);
    ctx.closePath();
    ctx.fill();
    // Heat shimmer lines.
    ctx.strokeStyle = `rgba(255,230,180,${0.5 * t})`;
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      for (let k = 0; k <= 8; k += 1) {
        const px = sx - 20 + k * (h.w + 40) / 8;
        const py = y - 40 - i * 16 + Math.sin(k * 1.4 + h.timer * 20 + i) * 5;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }
}

function drawKnife(ctx, h, sx) {
  const y = h.y;
  if (h.phase === 'thrown' || h.glint > 0.4) {
    // Motion trail.
    for (let i = 1; i <= 3; i += 1) {
      ctx.fillStyle = `rgba(220,230,240,${0.22 / i})`;
      rr(ctx, sx + i * 26, y + 4, h.w - 16, 14, 7);
      ctx.fill();
    }
  }
  if (h.phase === 'idle' && h.glint > 0) {
    const gx = sx + h.w - 10;
    const gy = y + 4;
    ctx.fillStyle = `rgba(255,255,255,${h.glint})`;
    ctx.beginPath();
    ctx.arc(gx, gy, 10 * h.glint, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${h.glint})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gx - 18, gy);
    ctx.lineTo(gx + 18, gy);
    ctx.moveTo(gx, gy - 18);
    ctx.lineTo(gx, gy + 18);
    ctx.stroke();
  }
  // Blade.
  const bg = ctx.createLinearGradient(sx, y, sx + h.w, y + 20);
  bg.addColorStop(0, '#eef3f8');
  bg.addColorStop(0.5, PAL.steel);
  bg.addColorStop(1, PAL.steelDark);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(sx, y + 10);
  ctx.lineTo(sx + h.w - 16, y);
  ctx.lineTo(sx + h.w - 16, y + 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PAL.wood;
  rr(ctx, sx + h.w - 18, y + 2, 18, 16, 3);
  ctx.fill();
  ctx.fillStyle = PAL.gold;
  ctx.beginPath();
  ctx.arc(sx + h.w - 14, y + 10, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawApple(ctx, h, sx) {
  ctx.save();
  ctx.translate(sx + h.w / 2, h.y + h.h / 2);
  ctx.rotate(h.spin);
  softShadow(ctx, 0, h.h / 2 + 4, 18, 5, 0.25);
  ctx.fillStyle = PAL.maple;
  ctx.beginPath();
  ctx.arc(0, 0, h.w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,180,150,0.5)';
  ctx.beginPath();
  ctx.ellipse(-5, -6, 6, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PAL.treeDark;
  ctx.fillRect(-2, -h.h / 2 - 4, 4, 8);
  ctx.restore();
}

function drawPuddle(ctx, h, sx) {
  ctx.fillStyle = 'rgba(120,150,180,0.55)';
  ctx.beginPath();
  ctx.ellipse(sx + h.w / 2, h.y + h.h / 2, h.w / 2, h.h / 2 + 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(220,235,255,0.35)';
  ctx.beginPath();
  ctx.ellipse(sx + h.w / 2 - 12, h.y + 2, h.w / 4, 3, 0, 0, Math.PI * 2);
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
    ctx.save();
    ctx.translate(sx + 15, y + 15);
    ctx.rotate(Math.sin(p.bob * 0.6) * 0.2);
    ctx.fillStyle = PAL.straw;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PAL.strawDark;
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 4, -14);
      ctx.lineTo(i * 4, 14);
      ctx.stroke();
    }
    ctx.fillStyle = '#6b8b3a';
    ctx.beginPath();
    ctx.moveTo(-8, 6);
    ctx.quadraticCurveTo(-16, 14, -6, 18);
    ctx.fill();
    ctx.restore();
  } else if (p.kind === 'acorn') {
    ctx.save();
    ctx.translate(sx + 15, y + 16);
    const g = ctx.createRadialGradient(-4, -4, 2, 0, 0, 14);
    g.addColorStop(0, '#ffe9a8');
    g.addColorStop(1, PAL.gold);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.barn;
    rr(ctx, -11, -14, 22, 10, 4);
    ctx.fill();
    ctx.restore();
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
  // Dark woods beyond.
  ctx.fillStyle = 'rgba(24,16,26,0.9)';
  ctx.fillRect(sx + 16, y - 190, 108, 190);
  ctx.fillStyle = 'rgba(40,60,40,0.5)';
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.arc(sx + 30 + i * 26, y - 150 + (i % 2) * 20, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Gate posts and arch.
  ctx.fillStyle = PAL.treeDark;
  ctx.fillRect(sx, y - 190, 16, 190);
  ctx.fillRect(sx + 120, y - 190, 16, 190);
  ctx.fillRect(sx, y - 190, 136, 16);
  // "WOODS" sign.
  ctx.fillStyle = PAL.straw;
  rr(ctx, sx + 28, y - 158, 80, 34, 6);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WOODS', sx + 68, y - 134);
  // Fireflies in the dark.
  for (let i = 0; i < 5; i += 1) {
    const fx = sx + 30 + ((i * 37) % 80);
    const fy = y - 40 - ((i * 53) % 120);
    ctx.fillStyle = `rgba(255,230,140,${0.4 + 0.4 * Math.sin(i + sx * 0.01)})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}