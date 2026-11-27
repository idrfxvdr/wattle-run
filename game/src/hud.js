// The heads-up display drawn over the running game: score, distance in metres with a progress bar
// to the escape gate, the three feather lives, the dash meter, the stage name and a live "Hollis
// is N m behind!" farmer meter. hud.js only draws; it reads state. One clear job: the HUD.

import { GATE_X, PIXELS_PER_METRE, STAGES } from './config.js';
import { PAL, rr } from './art.js';

export function drawHud(ctx, state) {
  const turkey = state.turkey;
  const metres = Math.max(0, Math.floor(turkey.x / PIXELS_PER_METRE));
  const progress = Math.min(1, turkey.x / GATE_X);
  const gap = Math.max(0, Math.round((turkey.x - state.farmer.x) / PIXELS_PER_METRE));

  ctx.save();
  ctx.textBaseline = 'middle';

  // Top bar.
  ctx.fillStyle = 'rgba(42,26,18,0.55)';
  ctx.fillRect(0, 0, 1280, 64);

  // Score.
  ctx.fillStyle = PAL.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Score ' + state.score, 20, 24);
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillStyle = PAL.straw;
  ctx.fillText('Stage ' + (state.stage + 1) + ' · ' + STAGES[state.stage].name, 20, 48);

  // Distance + progress bar.
  ctx.textAlign = 'right';
  ctx.fillStyle = PAL.cream;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(metres + ' m', 1260, 24);
  const barX = 940;
  const barY = 40;
  const barW = 320;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(barX, barY, barW, 12);
  ctx.fillStyle = PAL.pumpkin;
  ctx.fillRect(barX, barY, barW * progress, 12);
  ctx.strokeStyle = PAL.cream;
  ctx.lineWidth = 2;
  ctx.strokeRect(barX, barY, barW, 12);
  // Gate marker.
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(barX + barW - 4, barY - 4, 6, 20);

  // Feathers (lives).
  for (let i = 0; i < 3; i += 1) {
    drawFeather(ctx, 30 + i * 30, 92, i < state.lives);
  }

  // Dash meter.
  ctx.textAlign = 'left';
  ctx.fillStyle = PAL.cream;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('DASH', 130, 84);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(130, 92, 120, 10);
  ctx.fillStyle = PAL.straw;
  ctx.fillRect(130, 92, 120 * (turkey.dashMeter / 100), 10);

  // Farmer distance meter in its own readable rounded chip.
  const danger = gap < 8;
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px system-ui, sans-serif';
  const msg = state.pieTimer > 0 ? 'Hollis is fooled! (' + Math.ceil(state.pieTimer) + 's)' : 'Hollis is ' + gap + ' m behind!';
  const chipW = Math.ceil(ctx.measureText(msg).width) + 36;
  ctx.fillStyle = 'rgba(24,12,22,0.88)';
  rr(ctx, 640 - chipW / 2, 70, chipW, 44, 14);
  ctx.fill();
  ctx.strokeStyle = danger ? PAL.pumpkin : 'rgba(233,196,106,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = danger ? '#ffd166' : PAL.cream;
  ctx.fillText(msg, 640, 92);

  // Stage banner when a stage starts.
  if (state.banner) {
    const t = state.banner.timer;
    const alpha = Math.max(0, Math.min(1, t / 0.5, (2.8 - t) / 0.3));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = 'rgba(24,12,22,0.72)';
    rr(ctx, 340, 132, 600, 62, 16);
    ctx.fill();
    ctx.strokeStyle = PAL.straw;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PAL.straw;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner.text, 640, 164);
    ctx.restore();
  }

  // Pie disguise timer ring.
  if (state.pieTimer > 0) {
    ctx.fillStyle = PAL.cream;
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText('PIE DISGUISE', 1120, 84);
  }

  // The "SPOTTED!" flash when Hollis catches sight of Tom.
  if (state.spotFlash > 0) {
    const k = Math.min(1, state.spotFlash / 0.35);
    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(640, 210);
    ctx.rotate(-0.04);
    ctx.font = '900 64px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = PAL.barnDark;
    ctx.strokeText('SPOTTED!', 0, 0);
    ctx.fillStyle = PAL.straw;
    ctx.fillText('SPOTTED!', 0, 0);
    ctx.restore();
  }

  ctx.restore();
}

function drawFeather(ctx, x, y, alive) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = alive ? PAL.straw : 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 17, 0.4, 0, Math.PI * 2);
  ctx.fill();
  if (alive) {
    ctx.fillStyle = PAL.pumpkin;
    ctx.beginPath();
    ctx.ellipse(2, -3, 5, 11, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = alive ? PAL.cream : 'rgba(255,255,255,0.12)';
  ctx.lineWidth = alive ? 2 : 1.2;
  ctx.beginPath();
  ctx.moveTo(-2, -15);
  ctx.lineTo(2, 15);
  ctx.stroke();
  ctx.restore();
}