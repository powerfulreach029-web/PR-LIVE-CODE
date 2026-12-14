import React, { useEffect, useRef } from 'react';
import { ThemeMode } from '../types';

interface SnowfallOverlayProps {
  enabled: boolean;
  mode: ThemeMode;
  intensity: 'gentle' | 'festive';
}

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  opacity: number;
  swayOffset: number;
  isCrystal: boolean;
  rotation: number;
  rotSpeed: number;
}

export const SnowfallOverlay: React.FC<SnowfallOverlayProps> = ({
  enabled,
  mode,
  intensity,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!enabled) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const count = intensity === 'festive' ? 90 : 45;
    const flakes: Snowflake[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.6 + 1.1,
      speedY: Math.random() * 0.85 + 0.35,
      speedX: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.45 + 0.25,
      swayOffset: Math.random() * Math.PI * 2,
      isCrystal: Math.random() > 0.82,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.015,
    }));

    let tick = 0;

    const drawCrystal = (x: number, y: number, r: number, rot: number, color: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(-r * 1.4, 0);
        ctx.lineTo(r * 1.4, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    const render = () => {
      tick += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.speedY;
        f.x += f.speedX + Math.sin(tick + f.swayOffset) * 0.35;
        f.rotation += f.rotSpeed;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        // Ensure flakes remain visible in both Dark and Light/White modes
        const color =
          mode === 'light'
            ? `rgba(100, 149, 210, ${Math.min(f.opacity + 0.15, 0.72)})`
            : `rgba(241, 247, 255, ${f.opacity})`;

        if (f.isCrystal) {
          drawCrystal(f.x, f.y, f.radius * 1.35, f.rotation, color);
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [enabled, mode, intensity]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 w-full h-full pointer-events-none z-40"
    />
  );
};

interface ChristmasGarlandProps {
  enabled: boolean;
}

export const ChristmasGarland: React.FC<ChristmasGarlandProps> = ({ enabled }) => {
  if (!enabled) return null;

  const bulbs = [
    { color: '#ef4444', glow: 'rgba(239, 68, 68, 0.75)', cls: 'christmas-bulb-a' },
    { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.75)', cls: 'christmas-bulb-b' },
    { color: '#22c55e', glow: 'rgba(34, 197, 94, 0.75)', cls: 'christmas-bulb-a' },
    { color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.75)', cls: 'christmas-bulb-b' },
  ];

  // Repeat pattern across wide screens cleanly
  const count = 36;

  return (
    <div
      aria-hidden="true"
      className="w-full h-3 overflow-hidden relative shrink-0 pointer-events-none select-none z-30 border-b border-[var(--border-color)] bg-[var(--bg-surface)]"
    >
      <div className="flex items-center justify-between px-4 h-full w-full">
        {Array.from({ length: count }).map((_, idx) => {
          const b = bulbs[idx % bulbs.length];
          return (
            <div key={idx} className="relative flex flex-col items-center">
              <div className="w-[1px] h-1 bg-slate-500/50" />
              <div
                className={`w-1.5 h-1.5 rounded-full ${b.cls}`}
                style={{
                  backgroundColor: b.color,
                  boxShadow: `0 0 6px 1px ${b.glow}`,
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
