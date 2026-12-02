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
  return `rgba(250, 250, 250, ${alpha})`;
}

function traceSmoothPath(ctx: CanvasRenderingContext2D, pts: Vec2[]) {
  if (pts.length === 0) return;
  ctx.lineTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) * 0.5;
    const midY = (pts[i].y + pts[i + 1].y) * 0.5;
    ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
  }
  const last = pts[pts.length - 1];
  ctx.lineTo(last.x, last.y);
}

export function NeonCursorRibbon({
  color = "#a1a1aa",
  coreColor = "#fafafa",
  glowColor = "rgba(250, 250, 250, 0.14)",
  curvePoints = 48,
  headRadius = 3.2,
  tailRadius = 0.2,
  sleepRadiusX = 14,
  sleepRadiusY = 9,
  sleepTimeCoefX = 0.002,
  sleepTimeCoefY = 0.0026,
}: NeonCursorRibbonProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const pointCount = Math.max(8, Math.floor(curvePoints));
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const pointer: Vec2 = { x: width * 0.5, y: height * 0.5 };
    const head: Vec2 = { x: pointer.x, y: pointer.y };
    const trail: Vec2[] = Array.from({ length: pointCount }, () => ({
      x: pointer.x,
      y: pointer.y,
    }));

    let hasPointer = false;
    let isInsideWindow = true;
    let lastMoveTime = performance.now();
    let prevFrameTime = performance.now();
    let sleepElapsed = 0;
    let fadeAlpha = 0;
    let rafId = 0;

    const snapAllTo = (x: number, y: number) => {
      head.x = x;
      head.y = y;
      for (let i = 0; i < trail.length; i++) {
        trail[i].x = x;
        trail[i].y = y;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      isInsideWindow = true;
      lastMoveTime = performance.now();
      sleepElapsed = 0;

      if (!hasPointer) {
        hasPointer = true;
        snapAllTo(pointer.x, pointer.y);
      }
    };

    const onMouseOut = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        isInsideWindow = false;
      }
    };

    const onWindowBlur = () => {
      isInsideWindow = false;
    };

    const drawRibbon = (points: Vec2[], alphaMultiplier: number) => {
      if (points.length < 3 || alphaMultiplier <= 0.01) return;

      const leftEdge: Vec2[] = new Array(points.length);
      const rightEdge: Vec2[] = new Array(points.length);

      let prevNx = 0;
      let prevNy = -1;

      for (let i = 0; i < points.length; i++) {
        const curr = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(points.length - 1, i + 1)];

        const tx = next.x - prev.x;
        const ty = next.y - prev.y;
        const tLen = Math.hypot(tx, ty);

        let nx = prevNx;
        let ny = prevNy;

        if (tLen > 0.001) {
          nx = -ty / tLen;
          ny = tx / tLen;
          // Cegah pembalikan arah 180 derajat mendadak pada normal
          if (nx * prevNx + ny * prevNy < 0) {
            nx = -nx;
            ny = -ny;
          }
          prevNx = nx;
          prevNy = ny;
        }

        const t = i / (points.length - 1);
        const taper = Math.pow(1 - t, 2.4);
        const radius = Math.max(0.1, headRadius * taper + tailRadius * (1 - taper));

        leftEdge[i] = {
          x: curr.x + nx * radius,
          y: curr.y + ny * radius,
        };
        rightEdge[i] = {
          x: curr.x - nx * radius,
          y: curr.y - ny * radius,
        };
      }

      const start = points[0];
      const end = points[points.length - 1];
      const grad = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
      grad.addColorStop(0, hexToRgba(coreColor, 0.9 * alphaMultiplier));
      grad.addColorStop(0.2, hexToRgba(color, 0.72 * alphaMultiplier));
      grad.addColorStop(0.7, hexToRgba(color, 0.22 * alphaMultiplier));
      grad.addColorStop(1, hexToRgba(color, 0));

      ctx.save();
      ctx.globalAlpha = alphaMultiplier;
      ctx.shadowBlur = 4;
      ctx.shadowColor = glowColor;
      ctx.fillStyle = grad;

      ctx.beginPath();
      ctx.moveTo(leftEdge[0].x, leftEdge[0].y);
      traceSmoothPath(ctx, leftEdge);
      ctx.lineTo(end.x, end.y);

      const reversedRight = [...rightEdge].reverse();
      traceSmoothPath(ctx, reversedRight);

      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const render = (now: number) => {
      const rawDt = now - prevFrameTime;
      prevFrameTime = now;
      const dt = Math.min(48, Math.max(1, rawDt));
      const frameScale = dt / 16.667;

      ctx.clearRect(0, 0, width, height);

      const shouldShow = hasPointer && isInsideWindow;
      const targetAlpha = shouldShow ? 1 : 0;
      const alphaLerp = 1 - Math.pow(1 - 0.16, frameScale);
      fadeAlpha += (targetAlpha - fadeAlpha) * alphaLerp;

      if (hasPointer && fadeAlpha > 0.01) {
        const idleDuration = now - lastMoveTime;
        let targetX = pointer.x;
        let targetY = pointer.y;

        if (idleDuration > 600) {
          sleepElapsed += dt;
          targetX =
            pointer.x + Math.cos(sleepElapsed * sleepTimeCoefX) * sleepRadiusX;
          targetY =
            pointer.y + Math.sin(sleepElapsed * sleepTimeCoefY) * sleepRadiusY;
        }

        const headLerp = 1 - Math.pow(1 - 0.36, frameScale);
        head.x += (targetX - head.x) * headLerp;
        head.y += (targetY - head.y) * headLerp;

        trail[0].x = head.x;
        trail[0].y = head.y;

        const followLerp = 1 - Math.pow(1 - 0.55, frameScale);
        for (let i = 1; i < trail.length; i++) {
          trail[i].x += (trail[i - 1].x - trail[i].x) * followLerp;
          trail[i].y += (trail[i - 1].y - trail[i].y) * followLerp;
        }

        drawRibbon(trail, fadeAlpha);
      }

      rafId = requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    window.addEventListener("blur", onWindowBlur);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseout", onMouseOut);
      window.removeEventListener("blur", onWindowBlur);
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