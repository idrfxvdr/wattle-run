// The menus and end screens, drawn over the game: the title (hand-lettered game name, Tom and
// Hollis on the farm at dusk, Start / How to play / Best runs buttons), the pause card, the
// "Roasted!" caught screen and the "Free bird!" escaped screen with stars, stats and Restart.
// screens.js only draws; the state machine in state.js decides which to show. One job: screens.

import { PAL } from './art.js';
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

export function drawTitle(ctx, best) {
  // Dim the dusk backdrop a touch so the lettering reads.
  ctx.fillStyle = 'rgba(30,18,40,0.35)';
  ctx.fillRect(0, 0, 1280, 720);

  handTitle(ctx, 'WATTLE RUN', 640, 150, 96);
  ctx.fillStyle = PAL.cream;
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('A turkey escape the day before Thanksgiving', 640, 210);

  button(ctx, 'Start', 490, 300, 300, 56, true);
  button(ctx, 'How to play', 490, 372, 300, 48, false);
  button(ctx, 'Best runs', 490, 432, 300, 48, false);

  ctx.fillStyle = PAL.straw;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('Arrows / WASD move · Space jump · Shift dash · S hide · P pause · M mute', 640, 540);
  if (best) ctx.fillText('Best: ' + best.score + ' · ' + best.metres + ' m', 640, 568);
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

export function drawEscaped(ctx, stats, drawn) {
  // Woods at dusk behind the win card.
  ctx.fillStyle = 'rgba(20,30,20,0.55)';
  ctx.fillRect(0, 0, 1280, 720);
  handTitle(ctx, 'FREE BIRD!', 640, 150, 88);
  stars(ctx, stats.stars, 640, 250);

  // Tom and Hollis small, Tom free, Hollis baffled.
  ctx.save();
  ctx.translate(560, 360);
  ctx.scale(0.9, 0.9);
  drawTurkey(ctx, { width: 66, height: 74, facing: 1, onGround: true, runPhase: 0, invuln: 0, flap: 0, hiding: false }, -33, -37, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(760, 360);
  ctx.scale(0.9, 0.9);
  drawFarmer(ctx, { width: 70, height: 96, facing: -1, runPhase: 0, state: 'search', bubble: '?' }, -35, -48, 0);
  ctx.restore();

  ctx.fillStyle = PAL.cream;
  ctx.font = '22px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Score ${stats.score}   ·   ${stats.metres} m   ·   ${stats.time}s`, 640, 470);
  ctx.fillText(drawn, 640, 504);
  button(ctx, 'Restart', 500, 540, 280, 56, true);
  ctx.fillStyle = PAL.straw;
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText('or press Space / click', 640, 620);
}