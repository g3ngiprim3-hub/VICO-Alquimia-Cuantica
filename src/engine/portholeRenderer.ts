import type { Language, ReactorSeverity, SectorEnvironment } from '../types/game';
import { normalizeAngleRad, wrapHintLines } from './firstPerson360';

/**
 * Renders a heavy circular observation bulkhead porthole showing Earth, Moon,
 * deep space constellations, orbital twilight clouds, or subterranean crystal strata.
 */
export function drawCircularPorthole(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  azimuthRad: number,
  env: SectorEnvironment,
  tSec: number,
  isDark: boolean,
  perspectiveStretchX = 1,
): void {
  if (r < 12) return;
  const rx = Math.max(8, r * perspectiveStretchX);

  ctx.save();
  ctx.translate(cx, cy);

  // Outer shadow bezel
  ctx.fillStyle = isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(51, 65, 85, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, rx + 9, r + 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Heavy titanium flange ring
  const bezelGrad = ctx.createLinearGradient(-rx - 7, -r - 7, rx + 7, r + 7);
  bezelGrad.addColorStop(0, isDark ? '#475569' : '#cbd5e1');
  bezelGrad.addColorStop(0.5, isDark ? '#1e293b' : '#94a3b8');
  bezelGrad.addColorStop(1, isDark ? '#0f172a' : '#64748b');
  ctx.fillStyle = bezelGrad;
  ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.4)' : 'rgba(15, 23, 42, 0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx + 7, r + 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Perimeter bulkhead bolts/rivets (12 around window)
  const rivetCount = 12;
  for (let i = 0; i < rivetCount; i++) {
    const a = (Math.PI * 2 * i) / rivetCount;
    const bx = Math.cos(a) * (rx + 3.6);
    const by = Math.sin(a) * (r + 3.6);
    ctx.fillStyle = isDark ? '#94a3b8' : '#334155';
    ctx.beginPath();
    ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Inner glass clip region
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, r, 0, 0, Math.PI * 2);
  ctx.clip();

  if (env === 'space_earth_moon') {
    // 1. Deep space void + nebula
    const sky = ctx.createRadialGradient(-rx * 0.25, -r * 0.25, r * 0.1, 0, 0, r * 1.25);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.55, '#050816');
    sky.addColorStop(1, '#02040c');
    ctx.fillStyle = sky;
    ctx.fillRect(-rx, -r, rx * 2, r * 2);

    // Subtle cosmic nebula ribbon panning with azimuth
    const nebShift = Math.sin(azimuthRad * 1.5) * rx * 0.45;
    const neb = ctx.createRadialGradient(nebShift, -r * 0.1, 2, nebShift, -r * 0.1, r * 0.95);
    neb.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
    neb.addColorStop(0.5, 'rgba(139, 92, 246, 0.12)');
    neb.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = neb;
    ctx.fillRect(-rx, -r, rx * 2, r * 2);

    // 2. Crisp twinkling starfield
    for (let s = 0; s < 26; s++) {
      const worldStarAngle = (s * 2.39996) % (Math.PI * 2);
      const dAng = normalizeAngleRad(worldStarAngle - azimuthRad);
      const sx = (dAng / Math.PI) * rx * 2.1;
      if (Math.abs(sx) > rx + 4) continue;
      const sy = (Math.sin(s * 7.13) * 0.78) * r;
      const twinkle = 0.45 + 0.55 * Math.sin(tSec * (1.8 + (s % 4) * 0.6) + s);
      ctx.fillStyle = s % 5 === 0 ? `rgba(186, 230, 253, ${twinkle.toFixed(2)})` : `rgba(255, 255, 255, ${twinkle.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s % 7 === 0 ? 1.5 : 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Planet Earth (placed around -0.42 rad so it shines in the front-left orbital porthole)
    const earthDiff = normalizeAngleRad(-0.42 - azimuthRad);
    if (Math.abs(earthDiff) < 0.72) {
      const ex = (earthDiff / 0.58) * rx * 0.88;
      const ey = r * 0.18;
      const er = r * 0.64;

      // Atmospheric blue Fresnel halo
      const atmo = ctx.createRadialGradient(ex, ey, er * 0.85, ex, ey, er * 1.24);
      atmo.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
      atmo.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(ex, ey, er * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // Earth disc
      ctx.save();
      ctx.beginPath();
      ctx.arc(ex, ey, er, 0, Math.PI * 2);
      ctx.clip();

      const oceanGrad = ctx.createRadialGradient(ex - er * 0.3, ey - er * 0.3, er * 0.1, ex, ey, er);
      oceanGrad.addColorStop(0, '#38bdf8');
      oceanGrad.addColorStop(0.55, '#0369a1');
      oceanGrad.addColorStop(1, '#0c192c');
      ctx.fillStyle = oceanGrad;
      ctx.fillRect(ex - er, ey - er, er * 2, er * 2);

      // Slowly rotating continents
      const contDrift = ((tSec * 0.04) % 2) * er - er * 0.5;
      ctx.fillStyle = '#34d399';
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.ellipse(ex - er * 0.18 + contDrift * 0.25, ey - er * 0.15, er * 0.34, er * 0.22, 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(ex + er * 0.32 + contDrift * 0.25, ey + er * 0.24, er * 0.28, er * 0.18, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.ellipse(ex + er * 0.08 + contDrift * 0.2, ey - er * 0.02, er * 0.16, er * 0.11, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // Cloud wisps
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex - er * 0.1 - contDrift * 0.15, ey - er * 0.35, er * 0.48, er * 0.08, 0.15, 0, Math.PI * 2);
      ctx.ellipse(ex + er * 0.15 - contDrift * 0.15, ey + er * 0.1, er * 0.52, er * 0.07, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Day/night terminator shadow
      const termGrad = ctx.createLinearGradient(ex - er, ey - er * 0.3, ex + er, ey + er * 0.5);
      termGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      termGrad.addColorStop(0.55, 'rgba(2, 6, 23, 0.18)');
      termGrad.addColorStop(1, 'rgba(2, 6, 23, 0.88)');
      ctx.fillStyle = termGrad;
      ctx.fillRect(ex - er, ey - er, er * 2, er * 2);
      ctx.restore();
    }

    // 4. Cratered Moon (placed around +0.42 rad so it shines in the front-right orbital porthole)
    const moonDiff = normalizeAngleRad(0.42 - azimuthRad);
    if (Math.abs(moonDiff) < 0.72) {
      const mx = (moonDiff / 0.58) * rx * 0.85;
      const my = -r * 0.16;
      const mr = r * 0.36;

      ctx.save();
      ctx.beginPath();
      ctx.arc(mx, my, mr, 0, Math.PI * 2);
      ctx.clip();

      const mGrad = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.25, mr * 0.1, mx, my, mr);
      mGrad.addColorStop(0, '#f1f5f9');
      mGrad.addColorStop(0.65, '#94a3b8');
      mGrad.addColorStop(1, '#1e293b');
      ctx.fillStyle = mGrad;
      ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);

      // Lunar maria & craters
      ctx.fillStyle = 'rgba(51, 65, 85, 0.42)';
      ctx.beginPath();
      ctx.arc(mx - mr * 0.25, my - mr * 0.12, mr * 0.22, 0, Math.PI * 2);
      ctx.arc(mx + mr * 0.18, my + mr * 0.2, mr * 0.16, 0, Math.PI * 2);
      ctx.arc(mx + mr * 0.22, my - mr * 0.28, mr * 0.11, 0, Math.PI * 2);
      ctx.fill();

      // Lunar terminator shadow
      const mShade = ctx.createLinearGradient(mx - mr, my, mx + mr, my + mr * 0.4);
      mShade.addColorStop(0, 'rgba(0,0,0,0)');
      mShade.addColorStop(0.65, 'rgba(2, 6, 23, 0.55)');
      mShade.addColorStop(1, 'rgba(2, 6, 23, 0.92)');
      ctx.fillStyle = mShade;
      ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2);
      ctx.restore();
    }

    // 5. Orbital Station Solar Wing / Distant Satellite (behind ship around +-2.6 rad)
    const satDiff = normalizeAngleRad(Math.PI - azimuthRad);
    if (Math.abs(satDiff) < 0.72) {
      const sx = (satDiff / 0.58) * rx * 0.85;
      const sy = Math.sin(tSec * 0.7) * r * 0.08;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.22);
      ctx.fillStyle = '#1e3a8a';
      ctx.strokeStyle = '#60a5fa';
      ctx.lineWidth = 0.8;
      ctx.fillRect(-r * 0.55, -r * 0.09, r * 0.42, r * 0.18);
      ctx.strokeRect(-r * 0.55, -r * 0.09, r * 0.42, r * 0.18);
      ctx.fillRect(r * 0.13, -r * 0.09, r * 0.42, r * 0.18);
      ctx.strokeRect(r * 0.13, -r * 0.09, r * 0.42, r * 0.18);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-r * 0.09, -r * 0.06, r * 0.18, r * 0.12);
      ctx.fillStyle = Math.sin(tSec * 4) > 0 ? '#22d3ee' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, -r * 0.09, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (env === 'orbital_ascension') {
    // Stratospheric climb twilight vista (Level 10)
    const atmoSky = ctx.createLinearGradient(0, -r, 0, r);
    atmoSky.addColorStop(0, '#020617');
    atmoSky.addColorStop(0.55, '#0c4a6e');
    atmoSky.addColorStop(0.85, '#38bdf8');
    atmoSky.addColorStop(1, '#fbbf24');
    ctx.fillStyle = atmoSky;
    ctx.fillRect(-rx, -r, rx * 2, r * 2);

    // High-altitude stars
    for (let s = 0; s < 14; s++) {
      const sx = ((s * 37) % 100 - 50) * 0.018 * rx;
      const sy = -r * (0.2 + ((s * 17) % 70) * 0.01);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.arc(sx, sy, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glowing planet limb
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, r * 1.45, r * 1.05, 0, Math.PI * 2);
    ctx.fill();
  } else if (
    env === 'eco_rainforest' ||
    env === 'eco_arctic' ||
    env === 'eco_desert' ||
    env === 'eco_volcanic' ||
    env === 'eco_coral_reef' ||
    env === 'env_deep_trench' ||
    env === 'env_mars_canyon' ||
    env === 'env_europa_ice' ||
    env === 'env_titan_lakes' ||
    env === 'env_dyson_corona'
  ) {
    const ecoSky = ctx.createLinearGradient(0, -r, 0, r);
    if (env === 'eco_rainforest') {
      ecoSky.addColorStop(0, '#064e3b');
      ecoSky.addColorStop(0.7, '#10b981');
      ecoSky.addColorStop(1, '#14532d');
    } else if (env === 'eco_arctic') {
      ecoSky.addColorStop(0, '#020617');
      ecoSky.addColorStop(0.55, '#0284c7');
      ecoSky.addColorStop(1, '#e0f2fe');
    } else if (env === 'eco_desert') {
      ecoSky.addColorStop(0, '#0284c7');
      ecoSky.addColorStop(0.65, '#f59e0b');
      ecoSky.addColorStop(1, '#b45309');
    } else if (env === 'eco_volcanic') {
      ecoSky.addColorStop(0, '#18181b');
      ecoSky.addColorStop(0.65, '#7c2d12');
      ecoSky.addColorStop(1, '#ea580c');
    } else if (env === 'env_deep_trench') {
      ecoSky.addColorStop(0, '#010409');
      ecoSky.addColorStop(0.6, '#031525');
      ecoSky.addColorStop(1, '#083344');
    } else if (env === 'env_mars_canyon') {
      ecoSky.addColorStop(0, '#2b1108');
      ecoSky.addColorStop(0.6, '#9a3412');
      ecoSky.addColorStop(1, '#fdba74');
    } else if (env === 'env_europa_ice') {
      ecoSky.addColorStop(0, '#020617');
      ecoSky.addColorStop(0.6, '#0c4a6e');
      ecoSky.addColorStop(1, '#67e8f9');
    } else if (env === 'env_titan_lakes') {
      ecoSky.addColorStop(0, '#1f1606');
      ecoSky.addColorStop(0.6, '#78350f');
      ecoSky.addColorStop(1, '#d97706');
    } else if (env === 'env_dyson_corona') {
      ecoSky.addColorStop(0, '#1c0a00');
      ecoSky.addColorStop(0.55, '#c2410c');
      ecoSky.addColorStop(1, '#fef08a');
    } else {
      ecoSky.addColorStop(0, '#0369a1');
      ecoSky.addColorStop(0.6, '#06b6d4');
      ecoSky.addColorStop(1, '#0f766e');
    }
    ctx.fillStyle = ecoSky;
    ctx.fillRect(-rx, -r, rx * 2, r * 2);

    ctx.fillStyle =
      env === 'eco_arctic' || env === 'env_europa_ice'
        ? '#e0f2fe'
        : env === 'eco_desert'
          ? '#d97706'
          : env === 'env_mars_canyon'
            ? '#7c2d12'
            : env === 'eco_volcanic' || env === 'env_deep_trench' || env === 'env_titan_lakes'
              ? '#1c1917'
              : env === 'env_dyson_corona'
                ? '#f59e0b'
                : env === 'eco_coral_reef'
                  ? '#14b8a6'
                  : '#052e16';
    ctx.beginPath();
    ctx.moveTo(-rx, r);
    ctx.lineTo(-rx * 0.4, r * 0.12);
    ctx.lineTo(0, r * 0.3);
    ctx.lineTo(rx * 0.5, -r * 0.05);
    ctx.lineTo(rx, r * 0.35);
    ctx.lineTo(rx, r);
    ctx.closePath();
    ctx.fill();
  } else {
    // Subterranean Geological Cavern (Levels 1-9): Crystal Quartz & Geothermal Fissures
    const cavSky = ctx.createLinearGradient(0, -r, 0, r);
    cavSky.addColorStop(0, '#020617');
    cavSky.addColorStop(0.65, '#0f172a');
    cavSky.addColorStop(1, '#1e293b');
    ctx.fillStyle = cavSky;
    ctx.fillRect(-rx, -r, rx * 2, r * 2);

    const drift = Math.sin(azimuthRad * 2) * rx * 0.25;
    // Glowing cyan crystal formations
    ctx.fillStyle = 'rgba(34, 211, 238, 0.34)';
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.7)';
    ctx.lineWidth = 1;
    const spires = [-0.45, -0.1, 0.28, 0.56];
    for (let i = 0; i < spires.length; i++) {
      const spX = spires[i] * rx + drift * 0.3;
      const spH = r * (0.45 + (i % 2) * 0.24);
      ctx.beginPath();
      ctx.moveTo(spX - r * 0.13, r);
      ctx.lineTo(spX, r - spH);
      ctx.lineTo(spX + r * 0.13, r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Warm amber geothermal mist near bottom
    const geo = ctx.createLinearGradient(0, r * 0.35, 0, r);
    geo.addColorStop(0, 'rgba(245, 158, 11, 0)');
    geo.addColorStop(1, 'rgba(245, 158, 11, 0.24)');
    ctx.fillStyle = geo;
    ctx.fillRect(-rx, r * 0.3, rx * 2, r * 0.7);
  }

  // Tempered glass specular reflection + inner shadow ring
  const glare = ctx.createLinearGradient(-rx, -r, rx * 0.4, r * 0.4);
  glare.addColorStop(0, 'rgba(255, 255, 255, 0.2)');
  glare.addColorStop(0.35, 'rgba(255, 255, 255, 0.04)');
  glare.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glare;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.25, -r * 0.25, rx * 0.7, r * 0.42, -0.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx - 1, r - 1, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore(); // end clip
  ctx.restore();
}

export interface HintBubbleBounds {
  closeX: number;
  closeY: number;
  closeR: number;
}

/**
 * Draws the in-canvas LUX-7 Floating Hint Focus Bubble, pulsing station reticle,
 * and bouncing animated directional arrow pointing directly at the target station.
 */
export function drawHintFocusOverlay(
  ctx: CanvasRenderingContext2D,
  hintText: string,
  targetX: number,
  targetY: number,
  targetInView: boolean,
  offscreenDir: -1 | 0 | 1,
  viewW: number,
  viewH: number,
  tSec: number,
  lang: Language,
  severity: ReactorSeverity,
): HintBubbleBounds {
  const pulse = 0.5 + 0.5 * Math.sin(tSec * 6.5);
  const bounce = Math.sin(tSec * 5.2) * 5;
  const accentColor = severity === 'critical' ? '#fb7185' : '#22d3ee';

  // 1. Target reticle + bouncing arrow OR off-screen turn prompt
  ctx.save();
  if (targetInView) {
    // Pulsing lock-on rings around target station
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.ellipse(targetX, targetY + 12, 34 + pulse * 7, 13 + pulse * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated bouncing downward focus arrow pointing at target
    const arrowTipY = targetY - 12 + bounce;
    const arrowTopY = arrowTipY - 22;
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(targetX - 4, arrowTopY);
    ctx.lineTo(targetX + 4, arrowTopY);
    ctx.lineTo(targetX + 4, arrowTipY - 9);
    ctx.lineTo(targetX + 10, arrowTipY - 9);
    ctx.lineTo(targetX, arrowTipY);
    ctx.lineTo(targetX - 10, arrowTipY - 9);
    ctx.lineTo(targetX - 4, arrowTipY - 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (offscreenDir !== 0) {
    // 360° off-screen turn directional indicator arrow
    const edgeX = offscreenDir < 0 ? 34 - bounce * 0.6 : viewW - 34 + bounce * 0.6;
    const edgeY = viewH * 0.5;
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (offscreenDir < 0) {
      ctx.moveTo(edgeX - 14, edgeY);
      ctx.lineTo(edgeX + 4, edgeY - 12);
      ctx.lineTo(edgeX + 4, edgeY + 12);
    } else {
      ctx.moveTo(edgeX + 14, edgeY);
      ctx.lineTo(edgeX - 4, edgeY - 12);
      ctx.lineTo(edgeX - 4, edgeY + 12);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 10px JetBrains Mono, monospace';
    ctx.textAlign = offscreenDir < 0 ? 'left' : 'right';
    ctx.fillStyle = '#fef08a';
    const turnLabel =
      lang === 'es' ? 'GIRA 360°' : lang === 'zh' ? '旋转视角' : 'TURN 360°';
    ctx.fillText(turnLabel, offscreenDir < 0 ? edgeX + 10 : edgeX - 10, edgeY - 16);
  }
  ctx.restore();

  // 2. Floating Callout Bubble with wrapped Hint Text in clear focus
  const maxChars = viewW < 500 ? 28 : 38;
  const lines = wrapHintLines(hintText, maxChars).slice(0, 4);
  const lineH = 15;
  const padX = 12;
  const padY = 10;

  ctx.save();
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  let maxTextW = 140;
  for (const line of lines) {
    maxTextW = Math.max(maxTextW, ctx.measureText(line).width);
  }
  const headerLabel =
    lang === 'es' ? 'PISTA EN FOCO · LUX-7' : lang === 'zh' ? '核心提示 · LUX-7' : 'HINT FOCUS · LUX-7';
  maxTextW = Math.max(maxTextW, ctx.measureText(headerLabel).width + 26);

  const boxW = Math.min(viewW - 28, Math.round(maxTextW + padX * 2 + 12));
  const boxH = 26 + lines.length * lineH + padY;

  // Smart placement near target while staying clear of top HUD/minimap/portholes
  const idealX = targetInView ? targetX - boxW * 0.5 : (viewW - boxW) * 0.5;
  const minX = 12;
  const maxX = Math.max(minX, viewW - boxW - 12);
  const bx = Math.max(minX, Math.min(maxX, idealX));

  const idealY = targetInView ? targetY - boxH - 42 : Math.max(92, viewH * 0.44);
  const minY = 44; // stay clear of top HUD buttons
  const maxY = Math.max(minY, viewH - boxH - 36);
  const by = Math.max(minY, Math.min(maxY, idealY));

  // Connector pointer from bubble to target arrow
  if (targetInView) {
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(Math.max(bx + 16, Math.min(bx + boxW - 16, targetX)), by + boxH);
    ctx.lineTo(targetX, targetY - 30 + bounce);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Bubble backdrop & glowing border
  ctx.shadowColor = 'rgba(2, 6, 23, 0.65)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = 'rgba(7, 13, 30, 0.93)';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 10);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.stroke();

  // Header badge + dismiss [x]
  ctx.font = 'bold 9.5px JetBrains Mono, monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = accentColor;
  ctx.fillText(headerLabel, bx + padX, by + 16);

  const closeX = bx + boxW - 15;
  const closeY = by + 13;
  const closeR = 9;
  ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.beginPath();
  ctx.arc(closeX, closeY, closeR - 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(closeX - 3, closeY - 3);
  ctx.lineTo(closeX + 3, closeY + 3);
  ctx.moveTo(closeX + 3, closeY - 3);
  ctx.lineTo(closeX - 3, closeY + 3);
  ctx.stroke();

  // Hint body lines
  ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#f8fafc';
  lines.forEach((line, idx) => {
    ctx.fillText(line, bx + padX, by + 33 + idx * lineH);
  });

  ctx.restore();
  return { closeX, closeY, closeR };
}
