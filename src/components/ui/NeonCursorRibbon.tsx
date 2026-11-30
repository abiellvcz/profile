import { useEffect, useRef } from "react";

interface Vec2 {
  x: number;
  y: number;
}

interface NeonCursorRibbonProps {
  color?: string;
  coreColor?: string;
  glowColor?: string;
  curvePoints?: number;
  headRadius?: number;
  tailRadius?: number;
  sleepRadiusX?: number;
  sleepRadiusY?: number;
  sleepTimeCoefX?: number;
  sleepTimeCoefY?: number;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(96, 165, 250, ${alpha})`;
}

function drawSmoothEdge(ctx: CanvasRenderingContext2D, pts: Vec2[]) {
  if (pts.length < 2) return;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) * 0.5;
    const midY = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

export function NeonCursorRibbon({
  color = "#60a5fa",
  coreColor = "#ffffff",
  glowColor = "rgba(59, 130, 246, 0.55)",
  curvePoints = 60,
  headRadius = 4.2,
  tailRadius = 0.15,
  sleepRadiusX = 16,
  sleepRadiusY = 10,
  sleepTimeCoefX = 0.0018,
  sleepTimeCoefY = 0.0024,
}: NeonCursorRibbonProps) {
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

    const pointer: Vec2 = { x: width * 0.5, y: height * 0.5 };
    const head: Vec2 = { x: pointer.x, y: pointer.y };
    const trail: Vec2[] = Array.from({ length: curvePoints }, () => ({
      x: pointer.x,
      y: pointer.y,
    }));

    let hasPointer = false;
    let lastMoveTime = performance.now();
    let sleepTime = 0;
    let smoothNx = 0;
    let smoothNy = -1;
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      lastMoveTime = performance.now();
      sleepTime = 0;

      if (!hasPointer) {
        hasPointer = true;
        head.x = pointer.x;
        head.y = pointer.y;
        for (let i = 0; i < trail.length; i++) {
          trail[i].x = pointer.x;
          trail[i].y = pointer.y;
        }
      }
    };

    const onMouseLeave = () => {
      hasPointer = false;
    };

    const drawRibbon = (points: Vec2[]) => {
      if (points.length < 3) return;

      const leftEdge: Vec2[] = [];
      const rightEdge: Vec2[] = [];

      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];

        const dx = next.x - prev.x;
        const dy = next.y - prev.y;
        const len = Math.hypot(dx, dy);

        if (len > 0.0001) {
          const rawNx = -dy / len;
          const rawNy = dx / len;
          // Interpolasi normal secara kontinu tanpa batas putus/reset
          smoothNx += (rawNx - smoothNx) * 0.45;
          smoothNy += (rawNy - smoothNy) * 0.45;
          const nLen = Math.hypot(smoothNx, smoothNy) || 1;
          smoothNx /= nLen;
          smoothNy /= nLen;
        }

        const t = i / (points.length - 1);
        const taper = Math.pow(1 - t, 2.2);
        const radius = headRadius * taper + tailRadius * (1 - taper);

        leftEdge.push({
          x: curr.x + smoothNx * radius,
          y: curr.y + smoothNy * radius,
        });
        rightEdge.push({
          x: curr.x - smoothNx * radius,
          y: curr.y - smoothNy * radius,
        });
      }

      const start = points[0];
      const end = points[points.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      grad.addColorStop(0, coreColor);
      grad.addColorStop(0.15, color);
      grad.addColorStop(0.65, hexToRgba(color, 0.32));
      grad.addColorStop(1, hexToRgba(color, 0));

      ctx.save();
      ctx.shadowBlur = 7;
      ctx.shadowColor = glowColor;
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
      drawSmoothEdge(ctx, leftEdge);
      ctx.lineTo(end.x, end.y);

      const reversedRight = [...rightEdge].reverse();
      ctx.lineTo(reversedRight[0].x, reversedRight[0].y);
      drawSmoothEdge(ctx, reversedRight);

      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      ctx.clearRect(0, 0, width, height);

      if (hasPointer) {
        const idleDuration = now - lastMoveTime;
        let targetX = pointer.x;
        let targetY = pointer.y;

        if (idleDuration > 550) {
          sleepTime += 16;
          targetX =
            pointer.x + Math.cos(sleepTime * sleepTimeCoefX) * sleepRadiusX;
          targetY =
            pointer.y + Math.sin(sleepTime * sleepTimeCoefY) * sleepRadiusY;
        }

        head.x += (targetX - head.x) * 0.34;
        head.y += (targetY - head.y) * 0.34;

        trail[0].x = head.x;
        trail[0].y = head.y;

        for (let i = 1; i < trail.length; i++) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * 0.52;
          trail[i].y += (trail[i - 1].y - trail[i].y) * 0.52;
        }

        drawRibbon(trail);
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [
    color,
    coreColor,
    glowColor,
    curvePoints,
    headRadius,
    tailRadius,
    sleepRadiusX,
    sleepRadiusY,
    sleepTimeCoefX,
    sleepTimeCoefY,
  ]);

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
        zIndex: 50,
      }}
    />
  );
}