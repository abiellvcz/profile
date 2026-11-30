import { useEffect, useRef } from "react";

interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface CursorGlowProps {
  color?: string;
  glowColor?: string;
  trailLength?: number;
  maxWidth?: number;
}

export function CursorGlow({
  color = "#60a5fa",
  glowColor = "rgba(59, 130, 246, 0.9)",
  trailLength = 26,
  maxWidth = 6,
}: CursorGlowProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const pointer = { x: width / 2, y: height / 2, active: false };
    const points: TrailPoint[] = Array.from({ length: trailLength }, () => ({
      x: pointer.x,
      y: pointer.y,
      vx: 0,
      vy: 0,
    }));

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.active) {
        pointer.active = true;
        for (const p of points) {
          p.x = pointer.x;
          p.y = pointer.y;
          p.vx = 0;
          p.vy = 0;
        }
      }
    };

    const onMouseLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);

    let rafId = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        const spring = 0.44;
        const friction = 0.5;

        points[0].vx = (pointer.x - points[0].x) * spring;
        points[0].vy = (pointer.y - points[0].y) * spring;
        points[0].x += points[0].vx;
        points[0].y += points[0].vy;

        for (let i = 1; i < points.length; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          curr.vx = (curr.vx + (prev.x - curr.x) * spring) * friction;
          curr.vy = (curr.vy + (prev.y - curr.y) * spring) * friction;
          curr.x += curr.vx;
          curr.y += curr.vy;
        }

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.shadowBlur = 18;
        ctx.shadowColor = glowColor;

        for (let i = 1; i < points.length - 1; i++) {
          const p0 = points[i];
          const p1 = points[i + 1];
          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;
          const prevMidX = (points[i - 1].x + p0.x) / 2;
          const prevMidY = (points[i - 1].y + p0.y) / 2;

          const progress = 1 - i / points.length;
          ctx.beginPath();
          ctx.moveTo(prevMidX, prevMidY);
          ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
          ctx.strokeStyle = color;
          ctx.globalAlpha = progress * 0.92;
          ctx.lineWidth = Math.max(0.5, progress * maxWidth);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, maxWidth * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.95;
        ctx.fill();

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [color, glowColor, trailLength, maxWidth]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}