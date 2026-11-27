import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  hue: 'red' | 'silver';
}

export function InteractiveBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const pointer = { x: width * 0.5, y: height * 0.35, active: false };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const particleCount = width < 768 ? 28 : 50;
    const particles: Particle[] = Array.from({ length: particleCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.34,
      vy: -0.2 - Math.random() * 0.42,
      radius: 1.2 + Math.random() * 2.1,
      alpha: 0.24 + Math.random() * 0.52,
      hue: i % 4 === 0 ? 'silver' : 'red',
    }));

    const drawStaticGlow = () => {
      ctx.clearRect(0, 0, width, height);
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        20,
        width * 0.5,
        height * 0.25,
        Math.max(width, height) * 0.6,
      );
      grad.addColorStop(0, 'rgba(217, 4, 41, 0.1)');
      grad.addColorStop(1, 'rgba(6, 6, 8, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    };

    if (prefersReducedMotion) {
      drawStaticGlow();
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let lastPointerTime = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      lastPointerTime = performance.now();
    };

    let lastTime = performance.now();

    const render = (now: number) => {
      if (document.hidden) {
        lastTime = now;
        animId = window.requestAnimationFrame(render);
        return;
      }
      const dt = Math.min(48, Math.max(8, now - lastTime)) / 16.667;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Gently orbit spotlight when pointer is idle (or on touch devices)
      if (!pointer.active || now - lastPointerTime > 4500) {
        const targetX = width * (0.5 + Math.sin(now * 0.00042) * 0.24);
        const targetY = height * (0.34 + Math.cos(now * 0.00033) * 0.16);
        pointer.x += (targetX - pointer.x) * 0.04;
        pointer.y += (targetY - pointer.y) * 0.04;
      }

      // Subtle pointer-reactive crimson studio spotlight
      const spotlightRadius = Math.min(width, height) * 0.54;
      const spot = ctx.createRadialGradient(
        pointer.x,
        pointer.y,
        0,
        pointer.x,
        pointer.y,
        spotlightRadius,
      );
      spot.addColorStop(0, pointer.active ? 'rgba(217, 4, 41, 0.12)' : 'rgba(217, 4, 41, 0.09)');
      spot.addColorStop(0.45, 'rgba(217, 4, 41, 0.035)');
      spot.addColorStop(1, 'rgba(6, 6, 8, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle =
          p.hue === 'red'
            ? `rgba(239, 35, 60, ${p.alpha})`
            : `rgba(229, 231, 235, ${p.alpha * 0.52})`;
        ctx.fill();
      }

      animId = window.requestAnimationFrame(render);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
