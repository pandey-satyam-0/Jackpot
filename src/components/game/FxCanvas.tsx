import React, { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { slotAudio } from '../../services/audio';

export interface FxCanvasRef {
  spawnCoins: (count?: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vRot: number;
  size: number;
  color: string;
}

export const FxCanvas = forwardRef<FxCanvasRef>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number | null>(null);

  const colors = ['#ffd700', '#f59e0b', '#fde047', '#fbbf24', '#ffffff', '#ef4444'];

  const spawnCoins = (count = 35) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    for (let i = 0; i < count; i++) {
      particlesRef.current.push({
        x: Math.random() * canvas.width,
        y: -20 - Math.random() * 50,
        vx: (Math.random() - 0.5) * 4,
        vy: 3 + Math.random() * 6,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.2,
        size: 8 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    slotAudio.playCoinDrop();
  };

  useImperativeHandle(ref, () => ({
    spawnCoins
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const remaining: Particle[] = [];
      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (p.y < canvas.height + 40) {
          remaining.push(p);
        }
      }
      particlesRef.current = remaining;

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  return <canvas ref={canvasRef} id="fx-canvas" style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 120 }} />;
});
