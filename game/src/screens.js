// The menus and end screens, drawn over the game: the title (hand-lettered game name, Tom and
// Hollis on the farm at dusk, Start / How to play / Best runs buttons), the pause card, the
// "Roasted!" caught screen and the "Free bird!" escaped screen with stars, stats and Restart.
// screens.js only draws; the state machine in state.js decides which to show. One job: screens.

import { PAL, rr } from './art.js';
import { drawFarmer, drawTurkey } from './art.js';

function handTitle(ctx, text, x, y, size) {
  ctx.save();
  ctx.font = `900 ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = PAL.barnDark;
  ctx.strokeText(text, x, y);
  const g = ctx.createLinearGradient(0, y - size / 2, 0, y + size / 2);
  g.addColorStop(0, PAL.straw);
  g.addColorStop(1, PAL.pumpkin);
  ctx.fillStyle = g;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function button(ctx, label, x, y, w, h, primary) {
  ctx.save();
  ctx.fillStyle = primary ? PAL.maple : 'rgba(42,26,18,0.7)';
  ctx.strokeStyle = PAL.straw;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect
    ? ctx.roundRect(x, y, w, h, 10)
    : ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PAL.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}

/** A soft dark panel with feathered edges, so lettering reads over any backdrop. */
function panel(ctx, x, y, w, h, r) {
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, 'rgba(24,12,22,0.80)');
  g.addColorStop(0.7, 'rgba(24,12,22,0.62)');
  g.addColorStop(1, 'rgba(24,12,22,0.10)');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233,196,106,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

/** A soft contact shadow under a character. */
function softShadow(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
  g.addColorStop(0, `rgba(20,10,8,${alpha})`);
  g.addColorStop(1, 'rgba(20,10,8,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawTitle(ctx, best) {
  // Dim the dusk backdrop so the lettering and the comic scene read.
  ctx.fillStyle = 'rgba(28,16,34,0.42)';
  ctx.fillRect(0, 0, 1280, 720);

  // The title's own clear band: a soft dark panel behind the name and the buttons.
  panel(ctx, 286, 26, 708, 372, 28);

  handTitle(ctx, 'WATTLE RUN', 640, 108, 88);
  ctx.fillStyle = PAL.cream;
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A turkey escape the day before Thanksgiving', 640, 168);

  button(ctx, 'Start', 490, 196, 300, 54, true);
  button(ctx, 'How to play', 490, 262, 300, 46, false);
  button(ctx, 'Best runs', 490, 320, 300, 46, false);
  if (best) {
    ctx.fillStyle = PAL.straw;
    ctx.font = '15px system-ui, sans-serif';
    ctx.fillText('Best: ' + best.score + ' · ' + best.metres + ' m', 640, 386);
  }

  // The little comic scene in the foreground: Hollis sneaking up with the net, Tom looking back.
  const groundY = 646;
  ctx.fillStyle = 'rgba(233,196,106,0.20)';
  ctx.fillRect(0, groundY - 6, 1280, 8);
  softShadow(ctx, 470, groundY, 120, 22, 0.4);
  softShadow(ctx, 838, groundY, 130, 24, 0.4);
  ctx.save();
  ctx.translate(470, groundY);
  ctx.scale(2.2, 2.2);
  drawTurkey(ctx, { width: 66, height: 74, facing: -1, onGround: true, runPhase: 1.2, invuln: 0, flap: 0, hiding: false }, -33, -74, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(838, groundY);
  ctx.scale(2.0, 2.0);
  drawFarmer(ctx, { width: 70, height: 96, facing: -1, runPhase: 0.6, state: 'chase', bubble: '' }, -35, -96, 0);
  ctx.restore();

  // The controls on their own readable strip along the bottom.
  ctx.fillStyle = 'rgba(22,12,18,0.86)';
  ctx.fillRect(0, 664, 1280, 56);
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(0, 664, 1280, 2);
  ctx.fillStyle = PAL.cream;
  ctx.font = '17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Arrows / WASD move · Space jump · Shift dash · S hide · P pause · M mute', 640, 692);
}

export function drawHowTo(ctx) {
  ctx.fillStyle = 'rgba(30,18,40,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  handTitle(ctx, 'HOW TO PLAY', 640, 120, 64);
  const lines = [
    'Run right to the woods gate across three stages.',
    'Arrows / A D  move    Space / W  jump (twice to flap)',
    'Shift  dash    S / Down  hide in hay, barrels, under tables',
    'Dodge oven blasts, thrown knives, rolling apples and steam.',
    'Grab corn for score, golden acorns for dash, pie to fool Hollis.',
    'Lose all 3 feathers or get caught and the run is over.',
  ];
  ctx.fillStyle = PAL.cream;
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  lines.forEach((l, i) => ctx.fillText(l, 640, 220 + i * 44));
  button(ctx, 'Back', 520, 540, 240, 50, true);
}

export function drawBestRuns(ctx, runs) {
  ctx.fillStyle = 'rgba(30,18,40,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  handTitle(ctx, 'BEST RUNS', 640, 120, 64);
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  if (!runs || runs.length === 0) {
    ctx.fillStyle = PAL.cream;
    ctx.fillText('No runs yet — go free a bird!', 640, 300);
  } else {
    runs.slice(0, 5).forEach((r, i) => {
      ctx.fillStyle = i === 0 ? PAL.straw : PAL.cream;
      ctx.fillText(`${i + 1}. ${r.score} pts · ${r.metres} m · ${r.stars}★`, 640, 240 + i * 40);
    });
  }
  button(ctx, 'Back', 520, 560, 240, 50, true);
}

export function drawPause(ctx) {
  ctx.fillStyle = 'rgba(30,18,40,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  handTitle(ctx, 'PAUSED', 640, 320, 72);
  ctx.fillStyle = PAL.cream;
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Press P or click to resume', 640, 400);
}

function stars(ctx, count, x, y) {
  for (let i = 0; i < 3; i += 1) {
    drawStar(ctx, x + (i - 1) * 60, y, 22, i < count ? PAL.straw : 'rgba(255,255,255,0.15)');
  }
}

function drawStar(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const ang = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    ctx.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCaught(ctx, stats, drawn) {
  ctx.fillStyle = 'rgba(60,10,10,0.6)';
  ctx.fillRect(0, 0, 1280, 720);
  handTitle(ctx, 'ROASTED!', 640, 180, 88);
  // A little roasted turkey gag.
  ctx.save();
  ctx.translate(640, 300);
  ctx.fillStyle = PAL.bronze;
  ctx.beginPath();
  ctx.ellipse(0, 0, 60, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 20, -30);
    ctx.lineTo(i * 20 + 10, -50);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = PAL.cream;
  ctx.font = '22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score ${stats.score}   ·   ${stats.metres} m   ·   Stage ${stats.stage}`, 640, 400);
  ctx.fillText(drawn, 640, 436);
  button(ctx, 'Restart', 500, 500, 280, 56, true);
  ctx.fillStyle = PAL.straw;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('or press Space / click', 640, 580);
}

/** The woods gate at dusk: the way out, drawn full-bleed behind the win card. */
function drawWoodsScene(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, '#2b2140');
  sky.addColorStop(0.5, '#6d3450');
  sky.addColorStop(1, '#d9662a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);

  // Low sun glow behind the trees.
  const glow = ctx.createRadialGradient(880, 300, 30, 880, 300, 320);
  glow.addColorStop(0, 'rgba(255,206,120,0.55)');
  glow.addColorStop(1, 'rgba(255,150,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(540, 0, 700, 640);

  // Far tree line.
  ctx.fillStyle = '#3a2b3e';
  for (let i = -1; i < 9; i += 1) {
    const bx = i * 170 + 40;
    ctx.beginPath();
    ctx.ellipse(bx, 470, 130, 90, 0, Math.PI, 0);
    ctx.fill();
  }
  // Near trunks with autumn canopies.
  const trunks = [70, 300, 1010, 1210];
  for (const tx of trunks) {
    ctx.fillStyle = '#2e1f1a';
    ctx.fillRect(tx - 14, 250, 28, 330);
    ctx.fillStyle = '#8a3b22';
    const blobs = [[0, -40, 96], [-60, 10, 70], [62, 6, 74], [-20, -100, 66], [30, -96, 60]];
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.arc(tx + bx, 260 + by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#b5342a';
    for (const [bx, by, br] of blobs) {
      ctx.beginPath();
      ctx.arc(tx + bx + 18, 268 + by, br * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // The gate itself, open, with the woods dark beyond (on the right side, clear of the stats card).
  ctx.fillStyle = '#241715';
  ctx.fillRect(1000, 330, 220, 250);
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(976, 300, 22, 280);
  ctx.fillRect(1222, 300, 22, 280);
  ctx.fillRect(976, 292, 268, 20);
  ctx.fillStyle = PAL.straw;
  rr(ctx, 1046, 236, 128, 40, 8);
  ctx.fill();
  ctx.fillStyle = PAL.ink;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WOODS', 1110, 257);

  // Fallen leaves drifting down.
  for (let i = 0; i < 26; i += 1) {
    const lx = (i * 137 + Math.sin(time * 0.6 + i) * 40) % 1280;
    const ly = (i * 89 + time * 22 * (0.4 + (i % 5) * 0.12)) % 700;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(time * 0.8 + i);
    ctx.fillStyle = i % 3 === 0 ? '#b5342a' : i % 3 === 1 ? '#e8722a' : '#e9c46a';
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Forest floor.
  const floor = ctx.createLinearGradient(0, 580, 0, 720);
  floor.addColorStop(0, '#5c3a24');
  floor.addColorStop(1, '#2f1d14');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 580, 1280, 140);
}

export function drawEscaped(ctx, stats, drawn) {
  drawWoodsScene(ctx, stats.time);

  // Tom, free, in the foreground; Hollis left behind with an empty net.
  softShadow(ctx, 253, 696, 105, 18, 0.45);
  ctx.save();
  ctx.translate(220, 600);
  ctx.scale(1.85, 1.85);
  drawTurkey(ctx, { width: 66, height: 74, facing: 1, onGround: true, runPhase: 2.4, invuln: 0, flap: 0, hiding: false }, -33, -74, 0);
  ctx.restore();
  softShadow(ctx, 1074, 646, 120, 22, 0.4);
  ctx.save();
  ctx.translate(1074, 646);
  ctx.scale(1.9, 1.9);
  drawFarmer(ctx, { width: 70, height: 96, facing: -1, runPhase: 0.2, state: 'search', bubble: '?' }, -35, -96, 0);
  ctx.restore();

  handTitle(ctx, 'FREE BIRD!', 640, 74, 76);

  // The stats card.
  panel(ctx, 336, 122, 608, 336, 22);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const rows = [
    ['Score', String(stats.score)],
    ['Distance', stats.metres + ' m'],
    ['Time', stats.time + ' s'],
    ['Corn', String(stats.corn)],
    ['Close calls', String(stats.closeCalls)],
    ['Best run', stats.best ? stats.best.score + ' pts' : '—'],
  ];
  rows.forEach((row, i) => {
    const col = i < 3 ? 0 : 1;
    const y = 176 + (i % 3) * 62;
    const lx = col === 0 ? 372 : 660;
    const vx = col === 0 ? 596 : 884;
    ctx.fillStyle = PAL.straw;
    ctx.font = '18px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(row[0], lx, y);
    ctx.fillStyle = PAL.cream;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(row[1], vx, y);
  });
  // Stars row across the card's foot.
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.straw;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('Stars', 372, 362);
  stars(ctx, stats.stars, 700, 362);

  ctx.textAlign = 'center';
  ctx.fillStyle = PAL.cream;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText(drawn, 640, 412);

  button(ctx, 'Restart', 500, 486, 280, 56, true);
  ctx.fillStyle = PAL.straw;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('or press Space / click', 640, 566);
}