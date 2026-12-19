import type { SectorEnvironment } from '../types/game';
import { normalizeAngleRad, wrapHintLines } from './firstPerson360';

/**
 * Draws an immersive open-air outdoor sky, distant terrain, and living atmospheric particles
 * for Pack 3 ecosystem sectors (3rd person upper horizon AND 1st person 360° open-air dome).
 */
export function drawOutdoorBiomeBackdrop(
  ctx: CanvasRenderingContext2D,
  env: SectorEnvironment,
  w: number,
  h: number,
  horizonY: number,
  azimuthRad: number,
  tSec: number,
  isDark: boolean,
): void {
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY + 12);

  if (env === 'eco_rainforest') {
    sky.addColorStop(0, isDark ? '#062019' : '#0f766e');
    sky.addColorStop(0.55, isDark ? '#0d4a3a' : '#2dd4bf');
    sky.addColorStop(1, isDark ? '#14532d' : '#a7f3d0');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Sunbeams slanting through canopy mist
    ctx.save();
    ctx.globalAlpha = isDark ? 0.14 : 0.22;
    ctx.fillStyle = '#fef08a';
    for (let i = 0; i < 4; i++) {
      const bx = ((i * 0.28 + Math.sin(azimuthRad) * 0.12 + 1) % 1.2) * w;
      ctx.beginPath();
      ctx.moveTo(bx, 0);
      ctx.lineTo(bx + 54, 0);
      ctx.lineTo(bx + 150, horizonY);
      ctx.lineTo(bx + 60, horizonY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Far atmospheric mist ridges
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.fillStyle = isDark ? 'rgba(6, 78, 59, 0.55)' : 'rgba(16, 185, 129, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 40; x += 28) {
      const nx = x + pan * 0.45;
      const farPeak = Math.sin(nx * 0.008) * 34 + Math.cos(nx * 0.019) * 18 + 58;
      ctx.lineTo(x, horizonY - farPeak);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Distant lush jungle peaks & canopy silhouettes
    ctx.fillStyle = isDark ? '#052e16' : '#065f46';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 40; x += 24) {
      const nx = x + pan;
      const hill = Math.sin(nx * 0.012) * 26 + Math.cos(nx * 0.029) * 14 + 34;
      ctx.lineTo(x, horizonY - hill);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Foreground layered tropical trees/palms along horizon
    for (let t = -2; t < 12; t++) {
      const tx = ((t * w) / 9 - (pan % (w / 9)) + w) % w;
      const treeH = 40 + (t % 3) * 14;
      ctx.fillStyle = isDark ? '#042312' : '#14532d';
      ctx.fillRect(tx - 2.8, horizonY - treeH * 0.48, 5.6, treeH * 0.52);
      ctx.fillStyle = isDark ? '#14532d' : '#15803d';
      ctx.beginPath();
      ctx.arc(tx, horizonY - treeH * 0.62, 20 + (t % 2) * 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isDark ? 'rgba(52, 211, 153, 0.25)' : 'rgba(134, 239, 172, 0.42)';
      ctx.beginPath();
      ctx.arc(tx - 5, horizonY - treeH * 0.72, 10 + (t % 2) * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rising valley humidity mist band
    const mist = ctx.createLinearGradient(0, horizonY - 28, 0, horizonY + 8);
    mist.addColorStop(0, 'rgba(167, 243, 208, 0)');
    mist.addColorStop(1, isDark ? 'rgba(16, 185, 129, 0.18)' : 'rgba(236, 253, 245, 0.36)');
    ctx.fillStyle = mist;
    ctx.fillRect(0, horizonY - 28, w, 36);

    // Tropical rain streaks
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    for (let r = 0; r < 48; r++) {
      const rx = ((r * 79 + tSec * 120) % (w + 40)) - 20;
      const ry = (r * 43 + tSec * 290) % (horizonY + 60);
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 15);
    }
    ctx.stroke();
    return;
  }

  if (env === 'eco_arctic') {
    sky.addColorStop(0, isDark ? '#020617' : '#1e3a8a');
    sky.addColorStop(0.55, isDark ? '#0f172a' : '#38bdf8');
    sky.addColorStop(1, isDark ? '#164e63' : '#e0f2fe');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Aurora borealis ribbons
    ctx.save();
    for (let a = 0; a < 3; a++) {
      const aurGrad = ctx.createLinearGradient(0, 8, 0, horizonY * 0.78);
      aurGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
      aurGrad.addColorStop(0.5, a === 0 ? 'rgba(52, 211, 153, 0.38)' : a === 1 ? 'rgba(56, 189, 248, 0.3)' : 'rgba(167, 139, 250, 0.22)');
      aurGrad.addColorStop(1, 'rgba(167, 139, 250, 0)');
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.moveTo(0, horizonY * 0.65);
      for (let x = 0; x <= w; x += 22) {
        const y = horizonY * (0.28 + a * 0.11) + Math.sin(x * 0.015 + tSec * (0.7 + a * 0.2) + a + azimuthRad) * 18;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, horizonY * 0.76);
      ctx.lineTo(0, horizonY * 0.76);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Far shaded glacial range
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.fillStyle = isDark ? '#334155' : '#bae6fd';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 32; x += 28) {
      const nx = x + pan * 0.55;
      const peak = Math.abs(Math.sin(nx * 0.01 + 0.9)) * 58 + 26;
      ctx.lineTo(x, horizonY - peak);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Jagged foreground snow glaciers with sunlit facets
    ctx.fillStyle = isDark ? '#cbd5e1' : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 32; x += 32) {
      const nx = x + pan;
      const peak = Math.abs(Math.sin(nx * 0.014)) * 44 + 18;
      ctx.lineTo(x, horizonY - peak);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Glacial cyan crevasse shading
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.4;
    for (let x = 0; x < w; x += 64) {
      const nx = x + pan;
      const peak = Math.abs(Math.sin(nx * 0.014)) * 44 + 18;
      ctx.beginPath();
      ctx.moveTo(x, horizonY - peak);
      ctx.lineTo(x + 16, horizonY - 4);
      ctx.stroke();
    }

    // Falling Arctic snow particles
    ctx.fillStyle = 'rgba(248, 250, 252, 0.8)';
    for (let s = 0; s < 42; s++) {
      const sx = ((s * 67 + Math.sin(tSec + s) * 18) % w + w) % w;
      const sy = (s * 31 + tSec * 46) % horizonY;
      ctx.beginPath();
      ctx.arc(sx, sy, (s % 3) * 0.65 + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (env === 'eco_desert') {
    sky.addColorStop(0, isDark ? '#1c1917' : '#0284c7');
    sky.addColorStop(0.55, isDark ? '#7c2d12' : '#f59e0b');
    sky.addColorStop(1, isDark ? '#b45309' : '#fde68a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Blazing solar disc synced with azimuth
    const sunDiff = normalizeAngleRad(0.25 - azimuthRad);
    const sunX = w * 0.5 + (sunDiff / 1.4) * w * 0.45;
    if (Math.abs(sunDiff) < 1.7) {
      const sunHalo = ctx.createRadialGradient(sunX, horizonY * 0.36, 4, sunX, horizonY * 0.36, 68);
      sunHalo.addColorStop(0, '#fef9c3');
      sunHalo.addColorStop(0.32, 'rgba(251, 191, 36, 0.78)');
      sunHalo.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, horizonY * 0.36, 68, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant mesas
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.fillStyle = isDark ? '#451a03' : '#b45309';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 28; x += 28) {
      const plateau = Math.sin((x + pan * 0.4) * 0.009) > 0.25 ? 46 : 22;
      ctx.lineTo(x, horizonY - plateau);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Layered sunlit golden dunes
    ctx.fillStyle = isDark ? '#92400e' : '#d97706';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 24; x += 20) {
      const dune = Math.sin((x + pan) * 0.011) * 20 + 28;
      ctx.lineTo(x, horizonY - dune);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Heat haze shimmer + heliostat glares
    ctx.fillStyle = 'rgba(254, 240, 138, 0.78)';
    for (let m = 0; m < 10; m++) {
      const mx = ((m * 98 - pan * 0.5) % w + w) % w;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(tSec * 2.2 + m));
      ctx.globalAlpha = glow;
      ctx.fillRect(mx, horizonY - 12, 9, 3);
    }
    ctx.globalAlpha = 1;
    return;
  }

  if (env === 'eco_volcanic') {
    sky.addColorStop(0, '#09090b');
    sky.addColorStop(0.55, '#450a0a');
    sky.addColorStop(1, '#c2410c');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    const pan = (azimuthRad / (Math.PI * 2)) * w;
    // Secondary basalt ridge
    ctx.fillStyle = '#0c0a09';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 24; x += 24) {
      ctx.lineTo(x, horizonY - (18 + Math.abs(Math.cos((x + pan * 0.4) * 0.013)) * 28));
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Glowing volcano cone ridge
    const coneX = (w * 0.52 - pan * 0.6) % (w * 1.2);
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    ctx.lineTo(coneX - 160, horizonY - 14);
    ctx.lineTo(coneX - 38, horizonY - 94);
    ctx.lineTo(coneX + 38, horizonY - 94);
    ctx.lineTo(coneX + 165, horizonY - 16);
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Lava fissure veins running down slope
    ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(coneX - 8, horizonY - 90);
    ctx.lineTo(coneX - 24, horizonY - 58);
    ctx.lineTo(coneX - 42, horizonY - 26);
    ctx.moveTo(coneX + 12, horizonY - 88);
    ctx.lineTo(coneX + 26, horizonY - 52);
    ctx.stroke();

    // Molten crater glow & rising ash embers
    const craterGlow = ctx.createRadialGradient(coneX, horizonY - 94, 4, coneX, horizonY - 94, 88);
    craterGlow.addColorStop(0, 'rgba(254, 215, 170, 0.94)');
    craterGlow.addColorStop(0.42, 'rgba(249, 115, 22, 0.56)');
    craterGlow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = craterGlow;
    ctx.beginPath();
    ctx.arc(coneX, horizonY - 94, 88, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fb923c';
    for (let e = 0; e < 34; e++) {
      const ex = (coneX + Math.sin(tSec * 1.7 + e * 2.1) * 110 + w) % w;
      const ey = (horizonY - ((tSec * 44 + e * 19) % horizonY) + horizonY) % horizonY;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5 + (e % 2) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (env === 'env_deep_trench') {
    sky.addColorStop(0, '#010409');
    sky.addColorStop(0.55, '#031525');
    sky.addColorStop(1, '#083344');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Subtle volumetric submarine floodlight cones
    ctx.save();
    for (let l = 0; l < 2; l++) {
      const lx = w * (0.28 + l * 0.44);
      const beam = ctx.createLinearGradient(lx, 0, lx + (l === 0 ? 90 : -90), horizonY);
      beam.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
      beam.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lx - 10, 0);
      ctx.lineTo(lx + 10, 0);
      ctx.lineTo(lx + 120, horizonY);
      ctx.lineTo(lx - 120, horizonY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Hydrothermal black smoker chimneys & glowing sulfide vents
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    for (let c = 0; c < 4; c++) {
      const vx = ((c * 240 + 140 - pan * 0.7) % (w + 120) + w + 120) % (w + 120) - 60;
      const vh = 52 + (c % 2) * 28;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(vx - 26, horizonY + 4);
      ctx.lineTo(vx - 11, horizonY - vh);
      ctx.lineTo(vx + 11, horizonY - vh);
      ctx.lineTo(vx + 28, horizonY + 4);
      ctx.closePath();
      ctx.fill();
      const ventGlow = ctx.createRadialGradient(vx, horizonY - vh, 2, vx, horizonY - vh, 24);
      ventGlow.addColorStop(0, 'rgba(251, 146, 60, 0.85)');
      ventGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = ventGlow;
      ctx.beginPath();
      ctx.arc(vx, horizonY - vh, 24, 0, Math.PI * 2);
      ctx.fill();
      // Rising thermal mineral plumes
      ctx.fillStyle = 'rgba(51, 65, 85, 0.42)';
      for (let p = 0; p < 5; p++) {
        const py = horizonY - vh - ((tSec * 28 + p * 18 + c * 9) % 85);
        const px = vx + Math.sin(tSec * 1.4 + p + c) * 9;
        ctx.beginPath();
        ctx.arc(px, py, 6 + p * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bioluminescent abyssal marine snow & plankton
    for (let b = 0; b < 32; b++) {
      const bx = ((b * 83 + Math.sin(tSec * 0.8 + b) * 14) % w + w) % w;
      const by = (b * 41 + tSec * 16) % horizonY;
      ctx.fillStyle = b % 3 === 0 ? 'rgba(34, 211, 238, 0.8)' : 'rgba(165, 243, 252, 0.48)';
      ctx.beginPath();
      ctx.arc(bx, by, (b % 3) * 0.6 + 1, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  if (env === 'env_mars_canyon') {
    sky.addColorStop(0, isDark ? '#2b1108' : '#7c2d12');
    sky.addColorStop(0.55, isDark ? '#7c2d12' : '#c2410c');
    sky.addColorStop(1, isDark ? '#b45309' : '#fdba74');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Pale distant Martian sun halo
    const sunDiff = normalizeAngleRad(0.15 - azimuthRad);
    const sunX = w * 0.5 + (sunDiff / 1.4) * w * 0.45;
    if (Math.abs(sunDiff) < 1.6) {
      const sunHalo = ctx.createRadialGradient(sunX, horizonY * 0.34, 2, sunX, horizonY * 0.34, 42);
      sunHalo.addColorStop(0, '#e0f2fe');
      sunHalo.addColorStop(0.45, 'rgba(253, 186, 116, 0.58)');
      sunHalo.addColorStop(1, 'rgba(253, 186, 116, 0)');
      ctx.fillStyle = sunHalo;
      ctx.beginPath();
      ctx.arc(sunX, horizonY * 0.34, 42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Stratified Valles Marineris canyon walls
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 24; x += 22) {
      const ridge = Math.sin((x + pan * 0.5) * 0.011) > 0.1 ? 66 : 36 + Math.cos((x + pan) * 0.025) * 10;
      ctx.lineTo(x, horizonY - ridge);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Foreground rusted iron-oxide ridge
    ctx.fillStyle = '#9a3412';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 20; x += 18) {
      const slope = Math.sin((x + pan) * 0.015) * 16 + 22;
      ctx.lineTo(x, horizonY - slope);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Blowing horizontal perchlorate dust streaks
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.32)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let d = 0; d < 32; d++) {
      const dx = ((d * 91 + tSec * 190) % (w + 60)) - 30;
      const dy = (d * 29 + Math.sin(tSec + d) * 6) % horizonY;
      ctx.moveTo(dx, dy);
      ctx.lineTo(dx + 28, dy + 2);
    }
    ctx.stroke();
    return;
  }

  if (env === 'env_europa_ice') {
    sky.addColorStop(0, '#020617');
    sky.addColorStop(0.65, '#0c192c');
    sky.addColorStop(1, '#155e75');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Towering banded Jupiter dominating sky dome
    const jDiff = normalizeAngleRad(-0.2 - azimuthRad);
    if (Math.abs(jDiff) < 1.6) {
      const jx = w * 0.5 + (jDiff / 1.1) * w * 0.42;
      const jy = horizonY * 0.36;
      const jr = Math.min(72, horizonY * 0.48);
      ctx.save();
      ctx.beginPath();
      ctx.arc(jx, jy, jr, 0, Math.PI * 2);
      ctx.clip();
      const jGrad = ctx.createLinearGradient(jx, jy - jr, jx, jy + jr);
      jGrad.addColorStop(0, '#78350f');
      jGrad.addColorStop(0.22, '#fed7aa');
      jGrad.addColorStop(0.4, '#c2410c');
      jGrad.addColorStop(0.58, '#fde68a');
      jGrad.addColorStop(0.75, '#9a3412');
      jGrad.addColorStop(1, '#451a03');
      ctx.fillStyle = jGrad;
      ctx.fillRect(jx - jr, jy - jr, jr * 2, jr * 2);
      // Great Red Spot
      ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.beginPath();
      ctx.ellipse(jx + jr * 0.22, jy + jr * 0.22, jr * 0.22, jr * 0.11, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Cracked cryogenic ice ridges glowing cyan from below
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(0, horizonY + 4);
    for (let x = 0; x <= w + 24; x += 24) {
      const ice = Math.abs(Math.sin((x + pan) * 0.017)) * 34 + 14;
      ctx.lineTo(x, horizonY - ice);
    }
    ctx.lineTo(w, horizonY + 4);
    ctx.closePath();
    ctx.fill();

    // Glowing subglacial cyan fissures
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
    ctx.lineWidth = 1.6;
    for (let f = 0; f < 6; f++) {
      const fx = ((f * 165 - pan * 0.6) % w + w) % w;
      ctx.beginPath();
      ctx.moveTo(fx, horizonY - 26);
      ctx.lineTo(fx + 14, horizonY - 2);
      ctx.stroke();
    }
    return;
  }

  if (env === 'env_titan_lakes') {
    sky.addColorStop(0, '#1f1606');
    sky.addColorStop(0.5, '#78350f');
    sky.addColorStop(1, '#d97706');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Faint ringed Saturn piercing through golden smog
    const sDiff = normalizeAngleRad(0.35 - azimuthRad);
    if (Math.abs(sDiff) < 1.5) {
      const sx = w * 0.5 + (sDiff / 1.1) * w * 0.4;
      const sy = horizonY * 0.34;
      ctx.save();
      ctx.globalAlpha = 0.52;
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 58, 12, -0.22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(sx, sy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glossy liquid methane sea & hydrocarbon dunes
    const sea = ctx.createLinearGradient(0, horizonY - 26, 0, horizonY + 6);
    sea.addColorStop(0, '#451a03');
    sea.addColorStop(1, '#09090b');
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizonY - 24, w, 30);

    // Shimmering amber methane reflections
    ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
    for (let wv = 0; wv < 14; wv++) {
      const wx = ((wv * 76 + tSec * 12) % w);
      const wy = horizonY - 20 + (wv % 4) * 5;
      ctx.fillRect(wx, wy, 28, 2);
    }
    return;
  }

  if (env === 'env_dyson_corona') {
    sky.addColorStop(0, '#1c0a00');
    sky.addColorStop(0.5, '#9a3412');
    sky.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Blazing solar limb dominating the lower horizon
    const sunLimb = ctx.createRadialGradient(w * 0.5, horizonY + 120, 40, w * 0.5, horizonY + 120, Math.max(w * 0.52, 260));
    sunLimb.addColorStop(0, '#fef9c3');
    sunLimb.addColorStop(0.42, 'rgba(251, 191, 36, 0.86)');
    sunLimb.addColorStop(0.7, 'rgba(234, 88, 12, 0.45)');
    sunLimb.addColorStop(1, 'rgba(234, 88, 12, 0)');
    ctx.fillStyle = sunLimb;
    ctx.fillRect(0, 0, w, horizonY + 12);

    // Sweeping magnetic coronal plasma arcs
    ctx.save();
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.62)';
    ctx.lineWidth = 2.6;
    for (let p = 0; p < 3; p++) {
      const arcX = w * (0.22 + p * 0.28);
      const hArc = 42 + Math.sin(tSec * 2 + p) * 14;
      ctx.beginPath();
      ctx.arc(arcX, horizonY, hArc, Math.PI, 0);
      ctx.stroke();
    }
    // Dyson hexagonal orbital collector lattice silhouette
    const pan = (azimuthRad / (Math.PI * 2)) * w;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.58)';
    ctx.lineWidth = 2.2;
    for (let hIdx = -1; hIdx < 9; hIdx++) {
      const hx = ((hIdx * 120 - (pan % 120)) + w) % (w + 120) - 40;
      const hy = horizonY * 0.48 + (hIdx % 2) * 28;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (Math.PI / 3) * k;
        const px = hx + Math.cos(a) * 26;
        const py = hy + Math.sin(a) * 22;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 'eco_coral_reef' (Ocean reef coastal horizon & sunlit turquoise surf)
  sky.addColorStop(0, isDark ? '#0c4a6e' : '#0284c7');
  sky.addColorStop(0.65, isDark ? '#0369a1' : '#38bdf8');
  sky.addColorStop(1, isDark ? '#0f766e' : '#67e8f9');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizonY + 12);

  // Coastal reef water waves band at horizon with shimmering sun caustics
  const waveY = horizonY - 28;
  const seaGrad = ctx.createLinearGradient(0, waveY, 0, horizonY + 6);
  seaGrad.addColorStop(0, '#0891b2');
  seaGrad.addColorStop(1, '#14b8a6');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, waveY, w, 36);

  ctx.fillStyle = 'rgba(207, 250, 254, 0.42)';
  for (let s = 0; s < 16; s++) {
    const sx = (s * 74 + tSec * 22) % w;
    ctx.fillRect(sx, waveY + 6 + (s % 3) * 8, 22, 2);
  }

  // Coral silhouettes & sparkling surf lines
  const pan = (azimuthRad / (Math.PI * 2)) * w;
  const coralColors = ['#fb7185', '#f472b6', '#facc15', '#2dd4bf'];
  for (let c = 0; c < 10; c++) {
    const cx = ((c * 115 - pan * 0.5) % w + w) % w;
    ctx.fillStyle = coralColors[c % coralColors.length];
    ctx.globalAlpha = 0.82;
    ctx.beginPath();
    ctx.arc(cx, horizonY - 4, 10 + (c % 3) * 4, Math.PI, 0);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/**
 * Draws a Final-Fantasy-inspired RPG Floating Speech Bubble above characters, partner, or field items.
 */
export function drawFantasiesSpeechBubble(
  ctx: CanvasRenderingContext2D,
  anchorX: number,
  anchorY: number,
  speaker: string,
  text: string,
  accentColor: string,
  viewW: number,
  tSec: number,
): void {
  const lines = wrapHintLines(text, viewW < 500 ? 24 : 32).slice(0, 3);
  if (lines.length === 0) return;

  ctx.save();
  ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
  let maxW = 100;
  for (const line of lines) {
    maxW = Math.max(maxW, ctx.measureText(line).width);
  }
  maxW = Math.max(maxW, ctx.measureText(speaker).width + 22);

  const boxW = Math.min(viewW - 24, Math.round(maxW + 22));
  const boxH = 22 + lines.length * 14 + 8;
  const bx = Math.max(10, Math.min(viewW - boxW - 10, anchorX - boxW * 0.5));
  const by = Math.max(38, anchorY - boxH - 18);

  // Classic FF deep royal blue gradient backdrop + silver-cyan double border
  const ffGrad = ctx.createLinearGradient(bx, by, bx, by + boxH);
  ffGrad.addColorStop(0, 'rgba(13, 30, 82, 0.95)');
  ffGrad.addColorStop(1, 'rgba(5, 11, 34, 0.96)');

  ctx.shadowColor = 'rgba(2, 6, 23, 0.72)';
  ctx.shadowBlur = 12;
  ctx.fillStyle = ffGrad;
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 7);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  // Inner RPG accent border
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx + 2.5, by + 2.5, boxW - 5, boxH - 5, 5);
  ctx.stroke();

  // Bubble pointer tail toward speaker
  const tailX = Math.max(bx + 14, Math.min(bx + boxW - 14, anchorX));
  ctx.fillStyle = 'rgba(5, 11, 34, 0.96)';
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tailX - 6, by + boxH - 1);
  ctx.lineTo(tailX, by + boxH + 8);
  ctx.lineTo(tailX + 6, by + boxH - 1);
  ctx.fill();
  ctx.stroke();

  // Speaker header tag
  ctx.font = 'bold 9.5px JetBrains Mono, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = accentColor;
  ctx.fillText(speaker, bx + 10, by + 15);

  // Message lines
  ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#f8fafc';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + 10, by + 30 + idx * 14);
  });

  // Animated FF blinking continue triangle (▼)
  if (Math.sin(tSec * 6) > -0.2) {
    const triX = bx + boxW - 13;
    const triY = by + boxH - 9 + Math.sin(tSec * 6) * 1.2;
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(triX - 3.5, triY - 2.5);
    ctx.lineTo(triX + 3.5, triY - 2.5);
    ctx.lineTo(triX, triY + 2.5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
