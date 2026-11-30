import { useEffect, useRef, useState } from "react";

interface Vec2 {
  x: number;
  y: number;
}

interface CursorGlowProps {
  color?: string;
  coreColor?: string;
  glowColor?: string;
  curvePoints?: number;
  curveLerp?: number;
  headRadius?: number;
  tailRadius?: number;
  velocityThreshold?: number;
  sleepRadiusX?: number;
  sleepRadiusY?: number;
  sleepTimeCoefX?: number;
  sleepTimeCoefY?: number;
}

export function CursorGlow({
  color = "#60a5fa",
  coreColor = "#ffffff",
  glowColor = "rgba(59, 130, 246, 0.9)",
  curvePoints = 72,
  curveLerp = 0.45,
  headRadius = 5.5,
  tailRadius = 0.25,
  velocityThreshold = 8,
  sleepRadiusX = 70,
  sleepRadiusY = 70,
  sleepTimeCoefX = 0.0025,
  sleepTimeCoefY = 0.0025,
}: CursorGlowProps) {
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

    const anchor: Vec2 = { x: width * 0.5, y: height * 0.5 };
    const headPos: Vec2 = { x: anchor.x, y: anchor.y };
    const trail: Vec2[] = Array.from({ length: curvePoints }, () => ({
      x: anchor.x,
      y: anchor.y,
    }));

    let hasPointer = false;
    let isSleeping = false;
    let sleepTime = 0;
    let rafId = 0;

    const handleMouseMove = (e: MouseEvent) => {
      anchor.x = e.clientX;
      anchor.y = e.clientY;
      isSleeping = false;
      sleepTime = 0;

      if (!hasPointer) {
        hasPointer = true;
        headPos.x = anchor.x;
        headPos.y = anchor.y;
        for (let i = 0; i < trail.length; i++) {
          trail[i].x = anchor.x;
          trail[i].y = anchor.y;
        }
      }
    };

    const handleMouseLeave = () => {
      hasPointer = false;
    };

    const drawRibbon = (points: Vec2[]) => {
      if (points.length < 2) return;

      const leftEdge: Vec2[] = [];
      const rightEdge: Vec2[] = [];

      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];

        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy) || 1;

        // Vektor normal tegak lurus arah gerakan pita
        const nx = -dy / len;
        const ny = dx / len;

        const t = i / (points.length - 1);
        // Menipis halus dari kepala (t = 0) ke ekor (t = 1)
        const radius = headRadius * Math.pow(1 - t, 1.35) + tailRadius * t;

        leftEdge.push({ x: curr.x + nx * radius, y: curr.y + ny * radius });
        rightEdge.push({ x: curr.x - nx * radius, y: curr.y - ny * radius });
      }

      const start = points[0];
      const end = points[points.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      grad.addColorStop(0, coreColor);
      grad.addColorStop(0.18, color);
      grad.addColorStop(1, "rgba(59, 130, 246, 0)");

      ctx.save();
      ctx.shadowBlur = 18;
      ctx.shadowColor = glowColor;
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);

      for (let i = 1; i < leftEdge.length; i++) {
        ctx.lineTo(leftEdge[i].x, leftEdge[i].y);
      }

      // Tutup ujung ekor secara lancip
      ctx.lineTo(end.x, end.y);

      for (let i = rightEdge.length - 1; i >= 0; i--) {
        ctx.lineTo(rightEdge[i].x, rightEdge[i].y);
      }

      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const animate = () => {
      ctx.clearRect(0, 0, width, height);

      if (hasPointer) {
        const dx = anchor.x - headPos.x;
        const dy = anchor.y - headPos.y;
        const dist = Math.hypot(dx, dy);

        if (dist < velocityThreshold && !isSleeping) {
          isSleeping = true;
        }

        let targetX = anchor.x;
        let targetY = anchor.y;

        if (isSleeping) {
          sleepTime += 16;
          targetX =
            anchor.x + Math.cos(sleepTime * sleepTimeCoefX) * sleepRadiusX;
          targetY =
            anchor.y + Math.sin(sleepTime * sleepTimeCoefY) * sleepRadiusY;
        }

        headPos.x += (targetX - headPos.x) * curveLerp;
        headPos.y += (targetY - headPos.y) * curveLerp;

        trail[0].x = headPos.x;
        trail[0].y = headPos.y;

        for (let i = 1; i < trail.length; i++) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * curveLerp;
          trail[i].y += (trail[i - 1].y - trail[i].y) * curveLerp;
        }

        drawRibbon(trail);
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
  }, [
    enabled,
    color,
    coreColor,
    glowColor,
    curvePoints,
    curveLerp,
    headRadius,
    tailRadius,
    velocityThreshold,
    sleepRadiusX,
    sleepRadiusY,
    sleepTimeCoefX,
    sleepTimeCoefY,
  ]);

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