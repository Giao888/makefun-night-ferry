// The Night Ferry — all canvas painting. Hand-drawn vector night scenes:
// a foggy dock under a big moon, and the warm boathouse interior. Every
// figure is drawn in code — no image assets. `t` is seconds, for the gentle
// idle motion (water shimmer, lantern flicker, fog drift, the gull's bob).

import { SCENE_W, SCENE_H, GROUND_Y, SCENES } from './story.js';

// Fixed star field so the sky is the same every run.
const STARS = [];
{
  let s = 1234567;
  const rnd = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let i = 0; i < 90; i += 1) {
    STARS.push({ x: rnd() * SCENE_W, y: rnd() * 260, r: 0.6 + rnd() * 1.6, a: 0.25 + rnd() * 0.6 });
  }
}

function sky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, '#060d1f');
  g.addColorStop(0.55, '#0d2438');
  g.addColorStop(1, '#14424f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, 430);
  for (const st of STARS) {
    ctx.globalAlpha = st.a * (0.75 + 0.25 * Math.sin(t * 0.7 + st.x));
    ctx.fillStyle = '#cfe4ff';
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low and huge, with a halo.
  const halo = ctx.createRadialGradient(1060, 120, 20, 1060, 120, 190);
  halo.addColorStop(0, 'rgba(255, 244, 200, 0.55)');
  halo.addColorStop(0.5, 'rgba(255, 244, 200, 0.12)');
  halo.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(860, -80, 400, 400);
  ctx.fillStyle = '#fdf3cf';
  ctx.beginPath();
  ctx.arc(1060, 120, 62, 0, Math.PI * 2);
  ctx.fill();
  // Craters: one path each, so no chord joins them into a kite.
  ctx.fillStyle = 'rgba(214, 196, 150, 0.5)';
  for (const [cx, cy, r] of [[1040, 105, 10], [1082, 138, 7], [1075, 96, 5]]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function water(ctx, t) {
  ctx.fillStyle = '#0a2030';
  ctx.fillRect(0, 430, SCENE_W, 210);
  // Moon road: a trembling column of light on the water.
  for (let i = 0; i < 26; i += 1) {
    const y = 440 + i * 7;
    const w = 60 + i * 9 + Math.sin(t * 1.3 + i * 1.7) * 14;
    ctx.globalAlpha = 0.28 - i * 0.008;
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(1060 - w / 2, y, w, 3);
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(140, 200, 220, 0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 10; i += 1) {
    const y = 452 + i * 18;
    ctx.beginPath();
    for (let x = 0; x <= SCENE_W; x += 32) {
      const yy = y + Math.sin(x * 0.02 + t * 0.9 + i * 2.1) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
}

function fog(ctx, t, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#b8d4de';
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 340 + t * 12 * (i % 2 === 0 ? 1 : -1)) % (SCENE_W + 400)) - 200;
    const y = 380 + (i % 3) * 46;
    ctx.beginPath();
    ctx.ellipse(x, y, 260, 26, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function dockPlanks(ctx) {
  // The dock deck, in perspective, from y=430 down.
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(0, 430, SCENE_W, 210);
  ctx.fillStyle = '#4a3826';
  for (let i = 0; i < 12; i += 1) {
    const y = 430 + i * 18;
    ctx.fillRect(0, y, SCENE_W, 12);
    ctx.fillStyle = i % 2 === 0 ? '#54432e' : '#4a3826';
  }
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const y = 430 + i * 18;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(SCENE_W, y);
    ctx.stroke();
  }
  // Posts marching into the water.
  ctx.fillStyle = '#2e2115';
  for (const x of [60, 300, 540, 780, 1020, 1240]) {
    ctx.fillRect(x - 9, 400, 18, 130);
    ctx.fillStyle = '#241a10';
    ctx.fillRect(x - 12, 394, 24, 10);
    ctx.fillStyle = '#2e2115';
  }
}

function lanternPost(ctx, x, y, lit, t) {
  ctx.fillStyle = '#1c140c';
  ctx.fillRect(x - 5, y, 10, 120);
  ctx.fillStyle = '#2a1f12';
  ctx.fillRect(x - 16, y - 8, 32, 10);
  if (lit) {
    const flick = 0.85 + Math.sin(t * 7 + x) * 0.08 + Math.sin(t * 13) * 0.05;
    const glow = ctx.createRadialGradient(x, y - 26, 4, x, y - 26, 90);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.55 * flick})`);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 90, y - 116, 180, 180);
    ctx.fillStyle = `rgba(255, 214, 130, ${flick})`;
    ctx.beginPath();
    ctx.arc(x, y - 26, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#0f0a05';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 14, y - 40, 28, 32);
}

// Wren, the apprentice: small cloaked figure with a red scarf.
export function drawWren(ctx, x, y, facing, walking, t) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 4 : Math.sin(t * 1.6) * 1.5;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  // Cloak.
  ctx.fillStyle = '#274b63';
  ctx.beginPath();
  ctx.moveTo(0, -58);
  ctx.quadraticCurveTo(16, -52, 15, -18);
  ctx.lineTo(20, 0);
  ctx.lineTo(-20, 0);
  ctx.lineTo(-15, -18);
  ctx.quadraticCurveTo(-16, -52, 0, -58);
  ctx.fill();
  // Hood and face.
  ctx.fillStyle = '#1d3a4d';
  ctx.beginPath();
  ctx.arc(0, -62, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(4, -61, 8, 0, Math.PI * 2);
  ctx.fill();
  // Scarf, fluttering.
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-2, -50);
  ctx.quadraticCurveTo(-18, -46 + Math.sin(t * 3) * 4, -26, -40 + Math.sin(t * 3 + 1) * 5);
  ctx.stroke();
  // Little lantern in hand.
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(14, -34, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Old Sef: tall, bearded, three coats, holding his lantern pole.
export function drawSef(ctx, x, y, t) {
  const sway = Math.sin(t * 0.8) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = '#3d2f23';
  ctx.beginPath();
  ctx.moveTo(0, -108);
  ctx.quadraticCurveTo(26, -100, 24, -40);
  ctx.lineTo(30, 0);
  ctx.lineTo(-30, 0);
  ctx.lineTo(-24, -40);
  ctx.quadraticCurveTo(-26, -100, 0, -108);
  ctx.fill();
  ctx.fillStyle = '#5a4632';
  ctx.fillRect(-30, -46, 60, 10);
  // Beard.
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(-10, -92);
  ctx.quadraticCurveTo(0, -70, 10, -92);
  ctx.quadraticCurveTo(8, -72, 0, -66);
  ctx.quadraticCurveTo(-8, -72, -10, -92);
  ctx.fill();
  // Face and hat.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -104, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.beginPath();
  ctx.ellipse(0, -114, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -132, 24, 18);
  // Lantern pole with warm light.
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -20);
  ctx.lineTo(52, -120);
  ctx.stroke();
  const glow = ctx.createRadialGradient(52, -126, 4, 52, -126, 70);
  glow.addColorStop(0, 'rgba(255, 190, 90, 0.5)');
  glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-18, -196, 140, 140);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath();
  ctx.arc(52, -126, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawGull(ctx, x, y, t, gone) {
  if (gone) {
    // A distant speck, flying off into the fog.
    const fx = x + 260 + t * 30;
    const fy = y - 60 - t * 12;
    if (fx > SCENE_W + 40) return;
    ctx.strokeStyle = '#e8eef2';
    ctx.lineWidth = 3;
    const flap = Math.sin(t * 10) * 8;
    ctx.beginPath();
    ctx.moveTo(fx - 14, fy + flap);
    ctx.quadraticCurveTo(fx, fy - 6, fx + 14, fy + flap);
    ctx.stroke();
    return;
  }
  const bob = Math.sin(t * 2.2) * 2;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#eef2f4';
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(20, -14, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2a541';
  ctx.beginPath();
  ctx.moveTo(28, -15);
  ctx.lineTo(40, -12);
  ctx.lineTo(28, -10);
  ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath();
  ctx.arc(23, -16, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#dfe6ea';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, 12);
  ctx.lineTo(-14, 26);
  ctx.moveTo(6, 12);
  ctx.lineTo(14, 26);
  ctx.stroke();
  ctx.restore();
}

function drawRope(ctx, x, y) {
  ctx.strokeStyle = '#b99a68';
  ctx.lineWidth = 7;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, 34 - i * 7, 12 - i * 2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 4);
  ctx.quadraticCurveTo(x + 52, y - 16, x + 44, y - 30);
  ctx.stroke();
}

function drawTrap(ctx, x, y) {
  ctx.strokeStyle = '#7d8a96';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 84, 44);
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x + 84, y + 14);
  ctx.moveTo(x, y + 30);
  ctx.lineTo(x + 84, y + 30);
  ctx.moveTo(x + 28, y);
  ctx.lineTo(x + 28, y + 44);
  ctx.moveTo(x + 56, y);
  ctx.lineTo(x + 56, y + 44);
  ctx.stroke();
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath();
  ctx.arc(x + 42, y + 22, 7, 0, Math.PI * 2);
  ctx.fill();
}

function drawTin(ctx, x, y) {
  ctx.fillStyle = '#8d99a8';
  ctx.fillRect(x, y, 64, 34);
  ctx.fillStyle = '#aab6c4';
  ctx.fillRect(x, y - 8, 64, 10);
  ctx.fillStyle = '#d8b98a';
  ctx.beginPath();
  ctx.arc(x + 32, y - 16, 9, 0, Math.PI * 2);
  ctx.fill();
}

function drawBench(ctx, x, y, specs) {
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(x, y, 130, 12);
  ctx.fillStyle = '#5d4426';
  ctx.fillRect(x + 8, y + 12, 10, 34);
  ctx.fillRect(x + 112, y + 12, 10, 34);
  // A pale cushion so the bench reads against the dark planks.
  ctx.fillStyle = '#8a6a42';
  ctx.fillRect(x + 4, y - 4, 122, 6);
  if (specs) {
    ctx.strokeStyle = '#c8c8d0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(x + 52, y - 8, 9, 0, Math.PI * 2);
    ctx.arc(x + 74, y - 8, 9, 0, Math.PI * 2);
    ctx.moveTo(x + 61, y - 8);
    ctx.lineTo(x + 65, y - 8);
    ctx.stroke();
  }
}

function drawDoor(ctx, x, y, unlocked) {
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(x - 8, y - 8, 124, 292);
  ctx.fillStyle = unlocked ? '#1a2a33' : '#3d2b18';
  ctx.fillRect(x, y, 108, 276);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 69);
    ctx.lineTo(x + 108, y + i * 69);
    ctx.stroke();
  }
  ctx.fillStyle = unlocked ? '#d8b25a' : '#6f7d6a';
  ctx.beginPath();
  ctx.arc(x + 88, y + 140, 7, 0, Math.PI * 2);
  ctx.fill();
  // A small sign above the door.
  ctx.fillStyle = '#c8b28a';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN ROOM', x + 54, y - 20);
}

function drawGlint(ctx, x, y, t) {
  const p = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.globalAlpha = 0.35 + 0.55 * p;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - 12);
  ctx.lineTo(x + 4, y);
  ctx.lineTo(x, y + 12);
  ctx.lineTo(x - 4, y);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ---- scene painters ----

function drawDock(ctx, state, t) {
  sky(ctx, t);
  water(ctx, t);
  // Distant ferry silhouette, waiting in the fog.
  ctx.fillStyle = 'rgba(10, 22, 34, 0.85)';
  ctx.beginPath();
  ctx.moveTo(80, 400);
  ctx.lineTo(80, 330);
  ctx.lineTo(120, 330);
  ctx.lineTo(120, 300);
  ctx.lineTo(150, 300);
  ctx.lineTo(150, 330);
  ctx.lineTo(330, 330);
  ctx.lineTo(330, 400);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 200, 100, 0.5)';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(100 + i * 36, 348, 14, 10);
  dockPlanks(ctx);
  lanternPost(ctx, 60, 330, true, t);
  lanternPost(ctx, 1220, 330, true, t);
  const hs = SCENES.dock.hotspots;
  const at = (id) => hs.find((h) => h.id === id);
  const bench = at('bench');
  drawBench(ctx, bench.x + 6, bench.y + 30, !state.flags.specsTaken);
  const tin = at('tin');
  if (!state.flags.biscuitTaken) drawTin(ctx, tin.x + 12, tin.y + 18);
  const rope = at('rope');
  if (!state.flags.ropeTaken) drawRope(ctx, rope.x + 48, rope.y + 42);
  const trap = at('trap');
  if (!state.flags.trapTaken) drawTrap(ctx, trap.x + 14, trap.y + 16);
  // The gull's post.
  ctx.fillStyle = '#2e2115';
  ctx.fillRect(628, 240, 16, 200);
  ctx.fillStyle = '#241a10';
  ctx.fillRect(622, 234, 28, 10);
  drawGull(ctx, 636, 222, t, state.flags.gullGone);
  if (state.flags.gullGone && !state.flags.keyTaken) drawGlint(ctx, 680, 580, t);
  drawDoor(ctx, 1152, 236, state.flags.doorUnlocked);
  drawSef(ctx, 284, GROUND_Y, t);
  drawWren(ctx, state.wren.x, GROUND_Y, state.wren.facing, state.wren.walking, t);
  fog(ctx, t, 0.10);
  // Hotspot sparkles: the game quietly marks what can be used.
  for (const h of hs) {
    if (h.id === 'shallows' && !state.flags.gullGone) continue;
    if (h.id === 'bench' && state.flags.specsTaken) continue;
    if (h.id === 'tin' && state.flags.biscuitTaken) continue;
    if (h.id === 'rope' && state.flags.ropeTaken) continue;
    if (h.id === 'trap' && state.flags.trapTaken) continue;
    drawGlint(ctx, h.x + h.w / 2, h.y - 6, t + h.x * 0.01);
  }
}

function drawBoathouse(ctx, state, t) {
  const lit = state.flags.lanternLit;
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, lit ? '#3a2a18' : '#0c1420');
  g.addColorStop(1, lit ? '#241a10' : '#0a0f18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  // Timber walls.
  ctx.fillStyle = lit ? '#4a3620' : '#241a12';
  for (let i = 0; i < 9; i += 1) ctx.fillRect(i * 150, 0, 10, SCENE_H);
  ctx.fillStyle = lit ? '#5a4426' : '#2e2115';
  ctx.fillRect(0, 480, SCENE_W, 160);
  // Moonlit window.
  ctx.fillStyle = lit ? '#8a6a3a' : '#0e2438';
  ctx.fillRect(120, 140, 150, 170);
  ctx.fillStyle = '#dfeaf2';
  ctx.beginPath();
  ctx.arc(195, 200, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c140c';
  ctx.lineWidth = 6;
  ctx.strokeRect(120, 140, 150, 170);
  ctx.beginPath();
  ctx.moveTo(195, 140);
  ctx.lineTo(195, 310);
  ctx.moveTo(120, 225);
  ctx.lineTo(270, 225);
  ctx.stroke();
  // Tide chart on the wall.
  ctx.fillStyle = '#d8cbb0';
  ctx.fillRect(900, 300, 220, 130);
  ctx.fillStyle = '#3a2a18';
  ctx.font = '16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TIDE CHART', 916, 326);
  ctx.font = '13px Georgia, serif';
  ctx.fillText('DAWN — LAST FERRY', 916, 352);
  ctx.fillText('Lantern lit = ferry comes', 916, 378);
  ctx.fillText('Lantern dark = ferry passes', 916, 404);
  // Oil can.
  ctx.fillStyle = '#5a6a72';
  ctx.fillRect(340, 460, 70, 52);
  ctx.fillRect(410, 470, 40, 10);
  // The great lantern.
  const cx = 640;
  const flick = lit ? 0.9 + Math.sin(t * 6) * 0.06 + Math.sin(t * 11) * 0.04 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(cx, 250, 20, cx, 250, 330);
    glow.addColorStop(0, `rgba(255, 190, 90, ${0.5 * flick})`);
    glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 330, -80, 660, 660);
  }
  ctx.fillStyle = '#6a5326';
  ctx.fillRect(cx - 14, 120, 28, 30);
  ctx.fillStyle = lit ? `rgba(255, 214, 130, ${flick})` : 'rgba(120, 130, 140, 0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, 250, 74, 110, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2a1f10';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(cx, 250, 74, 110, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 74, 250);
  ctx.lineTo(cx + 74, 250);
  ctx.moveTo(cx, 140);
  ctx.lineTo(cx, 360);
  ctx.stroke();
  ctx.fillStyle = '#4a3620';
  ctx.fillRect(cx - 80, 360, 160, 18);
  ctx.fillRect(cx - 60, 378, 120, 130);
  // Back door.
  ctx.fillStyle = '#2a1e12';
  ctx.fillRect(1112, 212, 136, 300);
  ctx.fillStyle = '#3d2b18';
  ctx.fillRect(1120, 220, 120, 292);
  ctx.fillStyle = '#c8b28a';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TO THE DOCK', 1180, 204);
  drawWren(ctx, state.wren.x, GROUND_Y, state.wren.facing, state.wren.walking, t);
  if (lit) fog(ctx, t, 0.05);
}

export function drawScene(ctx, state, t) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  if (state.scene === 'boathouse') drawBoathouse(ctx, state, t);
  else drawDock(ctx, state, t);
}
