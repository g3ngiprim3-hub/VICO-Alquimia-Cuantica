export interface PbrPatternSet {
  floor: CanvasPattern | null;
  wall: CanvasPattern | null;
  metal: CanvasPattern | null;
  hazard: CanvasPattern | null;
}

interface CachedTextures {
  floorDark?: HTMLCanvasElement;
  floorLight?: HTMLCanvasElement;
  wallDark?: HTMLCanvasElement;
  wallLight?: HTMLCanvasElement;
  metal?: HTMLCanvasElement;
  hazard?: HTMLCanvasElement;
}

const cache: CachedTextures = {};

function makeCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function seededNoise(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function getFloorTile(isDark: boolean): HTMLCanvasElement | null {
  const key = isDark ? 'floorDark' : 'floorLight';
  if (cache[key]) return cache[key]!;
  const size = 256;
  const c = makeCanvas(size, size);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Base metallic basalt / aerospace ceramic deck
  ctx.fillStyle = isDark ? '#0b1220' : '#dce6f1';
  ctx.fillRect(0, 0, size, size);

  // Brushed directional sheen + deterministic micro-wear speckles
  for (let y = 0; y < size; y += 2) {
    const band = seededNoise(y * 1.3) * 0.05;
    ctx.fillStyle = isDark
      ? `rgba(148, 163, 184, ${(0.015 + band * 0.5).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.12 + band * 0.8).toFixed(3)})`;
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 1400; i++) {
    const x = Math.floor(seededNoise(i * 3.1) * size);
    const y = Math.floor(seededNoise(i * 7.7) * size);
    const bright = i % 3 === 0;
    ctx.fillStyle = bright
      ? isDark
        ? 'rgba(186, 230, 253, 0.065)'
        : 'rgba(255, 255, 255, 0.42)'
      : isDark
        ? 'rgba(2, 6, 23, 0.34)'
        : 'rgba(71, 85, 105, 0.09)';
    ctx.fillRect(x, y, i % 5 === 0 ? 3 : 2, 1);
  }

  // Chamfered 64x64 interlocking deck plates with AO gradient & recessed hex fasteners
  for (let py = 0; py < size; py += 64) {
    for (let px = 0; px < size; px += 64) {
      const tileGrad = ctx.createLinearGradient(px, py, px + 64, py + 64);
      if (isDark) {
        tileGrad.addColorStop(0, 'rgba(30, 41, 59, 0.36)');
        tileGrad.addColorStop(0.45, 'rgba(15, 23, 42, 0.14)');
        tileGrad.addColorStop(1, 'rgba(2, 6, 23, 0.46)');
      } else {
        tileGrad.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
        tileGrad.addColorStop(0.5, 'rgba(226, 232, 240, 0.12)');
        tileGrad.addColorStop(1, 'rgba(148, 163, 184, 0.24)');
      }
      ctx.fillStyle = tileGrad;
      ctx.fillRect(px + 2, py + 2, 60, 60);

      // Subtle anti-slip diamond tread in alternating plates
      if (((px + py) / 64) % 2 === 0) {
        ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.04)' : 'rgba(15, 23, 42, 0.04)';
        for (let ty = py + 12; ty < py + 54; ty += 10) {
          for (let tx = px + 12; tx < px + 54; tx += 10) {
            ctx.fillRect(tx, ty, 3, 1.5);
          }
        }
      }

      // Recessed ambient occlusion outer seam
      ctx.strokeStyle = isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(100, 116, 139, 0.52)';
      ctx.lineWidth = 2;
      ctx.strokeRect(px + 1, py + 1, 62, 62);

      // Specular bevel top-left rim
      ctx.strokeStyle = isDark ? 'rgba(125, 211, 252, 0.15)' : 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(px + 2.5, py + 61);
      ctx.lineTo(px + 2.5, py + 2.5);
      ctx.lineTo(px + 61, py + 2.5);
      ctx.stroke();

      // Subtle floor conduit trace across center row
      if (py === 128) {
        ctx.fillStyle = isDark ? 'rgba(34, 211, 238, 0.09)' : 'rgba(14, 116, 144, 0.08)';
        ctx.fillRect(px + 2, py + 30, 60, 4);
      }

      // Corner recessed hex bolts with specular glint
      const bolts = [
        [px + 7.5, py + 7.5],
        [px + 56.5, py + 7.5],
        [px + 7.5, py + 56.5],
        [px + 56.5, py + 56.5],
      ];
      for (const [bx, by] of bolts) {
        ctx.fillStyle = isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(71, 85, 105, 0.45)';
        ctx.beginPath();
        ctx.arc(bx, by, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isDark ? '#334155' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(bx - 0.3, by - 0.3, 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Diagonal scuff/wear streaks across tile group for photorealistic breakup
  ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.035)' : 'rgba(71, 85, 105, 0.04)';
  ctx.lineWidth = 1;
  for (let w = 0; w < 18; w++) {
    const sx = seededNoise(w * 11.3) * size;
    const sy = seededNoise(w * 5.9) * size;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + 16, sy + 5);
    ctx.stroke();
  }

  cache[key] = c;
  return c;
}

function getWallTile(isDark: boolean): HTMLCanvasElement | null {
  const key = isDark ? 'wallDark' : 'wallLight';
  if (cache[key]) return cache[key]!;
  const size = 256;
  const c = makeCanvas(size, size);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = isDark ? '#09101f' : '#cbd7e6';
  ctx.fillRect(0, 0, size, size);

  // Anisotropic brushed titanium streaks
  for (let y = 0; y < size; y++) {
    const v = seededNoise(y * 2.1);
    ctx.fillStyle =
      y % 2 === 0
        ? isDark
          ? `rgba(226, 232, 240, ${(0.014 + v * 0.03).toFixed(3)})`
          : `rgba(255, 255, 255, ${(0.14 + v * 0.14).toFixed(3)})`
        : isDark
          ? 'rgba(0,0,0,0.2)'
          : 'rgba(51,65,85,0.05)';
    ctx.fillRect(0, y, size, 1);
  }

  // Horizontal bulkhead rib bands & shadow troughs
  for (let y = 0; y < size; y += 128) {
    const rib = ctx.createLinearGradient(0, y, 0, y + 14);
    rib.addColorStop(0, isDark ? 'rgba(2,6,23,0.75)' : 'rgba(71,85,105,0.34)');
    rib.addColorStop(0.5, isDark ? 'rgba(51,65,85,0.4)' : 'rgba(255,255,255,0.6)');
    rib.addColorStop(1, isDark ? 'rgba(2,6,23,0.1)' : 'rgba(100,116,139,0.1)');
    ctx.fillStyle = rib;
    ctx.fillRect(0, y, size, 14);
  }

  // Armored vertical bulkhead seams & twin rivet strips
  for (const sx of [62, 190]) {
    ctx.fillStyle = isDark ? 'rgba(2, 6, 23, 0.85)' : 'rgba(71, 85, 105, 0.42)';
    ctx.fillRect(sx, 0, 4, size);
    ctx.fillStyle = isDark ? 'rgba(125, 211, 252, 0.18)' : 'rgba(255, 255, 255, 0.72)';
    ctx.fillRect(sx + 4, 0, 1.5, size);

    for (let y = 18; y < size; y += 26) {
      ctx.fillStyle = isDark ? '#020617' : '#475569';
      ctx.beginPath();
      ctx.arc(sx - 5, y, 2.2, 0, Math.PI * 2);
      ctx.arc(sx + 10, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isDark ? '#475569' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(sx - 5.4, y - 0.4, 1.2, 0, Math.PI * 2);
      ctx.arc(sx + 9.6, y - 0.4, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Recessed armored inspection louver in lower-right panel
  ctx.fillStyle = isDark ? 'rgba(2, 6, 23, 0.55)' : 'rgba(100, 116, 139, 0.2)';
  ctx.fillRect(102, 164, 56, 36);
  for (let ly = 170; ly < 196; ly += 6) {
    ctx.fillStyle = isDark ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(106, ly, 48, 2);
  }

  cache[key] = c;
  return c;
}

function getBrushedMetalTile(): HTMLCanvasElement | null {
  if (cache.metal) return cache.metal;
  const c = makeCanvas(96, 96);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createLinearGradient(0, 0, 96, 96);
  grad.addColorStop(0, '#475569');
  grad.addColorStop(0.5, '#334155');
  grad.addColorStop(1, '#1e293b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);
  for (let y = 0; y < 96; y++) {
    const a = 0.03 + seededNoise(y * 3.7) * 0.07;
    ctx.fillStyle = y % 2 === 0 ? `rgba(255,255,255,${a.toFixed(3)})` : 'rgba(2,6,23,0.16)';
    ctx.fillRect(0, y, 96, 1);
  }
  cache.metal = c;
  return c;
}

function getHazardTile(): HTMLCanvasElement | null {
  if (cache.hazard) return cache.hazard;
  const c = makeCanvas(32, 32);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 32, 32);
  ctx.fillStyle = '#eab308';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.lineTo(32, 0);
  ctx.lineTo(0, 32);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(32, 16);
  ctx.lineTo(32, 32);
  ctx.lineTo(16, 32);
  ctx.closePath();
  ctx.fill();

  // Subtle industrial wear chips along stripes
  for (let i = 0; i < 42; i++) {
    const x = Math.floor(seededNoise(i * 4.3) * 32);
    const y = Math.floor(seededNoise(i * 8.1) * 32);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.fillRect(x, y, 2, 1);
  }

  cache.hazard = c;
  return c;
}

export function createPbrPatterns(
  ctx: CanvasRenderingContext2D,
  isDark: boolean,
): PbrPatternSet {
  const f = getFloorTile(isDark);
  const w = getWallTile(isDark);
  const m = getBrushedMetalTile();
  const h = getHazardTile();

  return {
    floor: f ? ctx.createPattern(f, 'repeat') : null,
    wall: w ? ctx.createPattern(w, 'repeat') : null,
    metal: m ? ctx.createPattern(m, 'repeat') : null,
    hazard: h ? ctx.createPattern(h, 'repeat') : null,
  };
}
