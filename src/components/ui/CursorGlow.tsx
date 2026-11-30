import { useEffect, useRef, useState } from "react";

interface TrailPoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export function CursorGlow() {
  const [enabled, setEnabled] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;

    setEnabled(true);
  }, []);

  useEffect(() => {
    if (!enabled) return;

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

    const trailLength = 26;
    const maxWidth = 5.5;
    let targetX = width / 2;
    let targetY = height / 2;
    let visible = false;
    let rafId = 0;

    const points: TrailPoint[] = Array.from({ length: trailLength }, () => ({
      x: targetX,
      y: targetY,
      vx: 0,
      vy: 0,
    }));

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        for (const p of points) {
          p.x = targetX;
          p.y = targetY;
          p.vx = 0;
          p.vy = 0;
        }
      }
    };

    const handleMouseLeave = () => {
      visible = false;
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      if (visible) {
        const spring = 0.44;
        const friction = 0.5;

        points[0].vx = (targetX - points[0].x) * spring;
        points[0].vy = (targetY - points[0].y) * spring;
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
        ctx.shadowBlur = 16;
        ctx.shadowColor = "rgba(56, 189, 248, 0.85)";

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
          ctx.strokeStyle = "#7dd3fc";
          ctx.globalAlpha = progress * 0.9;
          ctx.lineWidth = Math.max(0.5, progress * maxWidth);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(points[0].x, points[0].y, maxWidth * 0.42, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = 0.95;
        ctx.fill();

        ctx.restore();
      }

      rafId = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: 40,
      }}
    />
  );
}