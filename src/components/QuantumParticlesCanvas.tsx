import React, { useEffect, useRef } from 'react';
import type { ReactorSeverity, ThemeMode } from '../types/game';

interface QuantumParticlesCanvasProps {
  temperatureC: number;
  severity: ReactorSeverity;
  theme: ThemeMode;
  burstKey: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
}

const POOL_SIZE = 52;

export const QuantumParticlesCanvas: React.FC<QuantumParticlesCanvasProps> = ({
  temperatureC,
  severity,
  theme,
  burstKey,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ temperatureC, severity, theme });
  const burstRef = useRef(0);

  useEffect(() => {
    stateRef.current = { temperatureC, severity, theme };
  }, [temperatureC, severity, theme]);

  useEffect(() => {
    if (burstKey > 0) {
      burstRef.current = 1.0;
    }
  }, [burstKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pool: Particle[] = Array.from({ length: POOL_SIZE }, (_, i) => ({
      x: ((i * 97) % 100) * 0.01 * width,
      y: ((i * 53) % 100) * 0.01 * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      radius: 1.5 + (i % 3) * 1.1,
      alpha: 0.25 + (i % 4) * 0.15,
      phase: i * 0.4,
    }));

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const { temperatureC: temp, severity: sev, theme: th } = stateRef.current;
      const isDark = th === 'dark';

      // Clear background cleanly
      ctx.clearRect(0, 0, width, height);

      // Speed factor driven by temperature: freezing = slow crystalline drift, hot = energetic
      const speedMult =
        temp < 0
          ? 0.35
          : temp > 600
            ? 2.4
            : temp > 100
              ? 1.5
              : 0.85;

      const burstBoost = burstRef.current;
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.4);
      }

      // Color selection based on temperature & severity
      let particleRgb = isDark ? '34, 211, 238' : '2, 132, 199'; // cyan
      if (sev === 'critical' || temp >= 800 || burstBoost > 0.35) {
        particleRgb = isDark ? '248, 113, 113' : '220, 38, 38'; // crimson red
      } else if (sev === 'alert' && temp > 150) {
        particleRgb = isDark ? '251, 191, 36' : '217, 119, 6'; // amber heat
      } else if (temp < 0) {
        particleRgb = isDark ? '165, 243, 252' : '14, 165, 233'; // crystalline ice cyan
      }

      const cx = width * 0.5;
      const cy = height * 0.45;

      for (let i = 0; i < POOL_SIZE; i++) {
        const p = pool[i];
        p.phase += dt * 1.5;

        if (!prefersReducedMotion) {
          const driftX = p.vx * 38 * speedMult + Math.cos(p.phase) * (temp < 0 ? 4 : 12);
          const driftY = p.vy * 38 * speedMult + Math.sin(p.phase) * (temp < 0 ? 3 : 12);
          const radialX = burstBoost > 0 ? ((p.x - cx) / (width * 0.5)) * burstBoost * 240 : 0;
          const radialY = burstBoost > 0 ? ((p.y - cy) / (height * 0.5)) * burstBoost * 240 : 0;

          p.x += (driftX + radialX) * dt;
          p.y += (driftY + radialY) * dt;
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;

        // Draw subtle quantum connections between close particles
        for (let j = i + 1; j < POOL_SIZE; j++) {
          const q = pool[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 16000) {
            const lineAlpha = (1 - distSq / 16000) * (isDark ? 0.16 : 0.11);
            ctx.strokeStyle = `rgba(${particleRgb}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = `rgba(${particleRgb}, ${(p.alpha * (isDark ? 0.85 : 0.65)).toFixed(3)})`;
        ctx.beginPath();
        if (temp < 0) {
          // Crystalline diamond shape for freezing temperatures
          const r = p.radius * 1.3;
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r, p.y);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r, p.y);
          ctx.closePath();
        } else {
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        }
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(frame);
      }
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="quantum-particles-canvas"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
};
