import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import {
  getDirectionOffset,
  MOTION_CONFIG,
  type RevealDirection,
} from "../../lib/motion";

interface RevealProps {
  children: ReactNode;
  className?: string;
  direction?: RevealDirection;
  delayMs?: number;
  durationMs?: number;
  distancePx?: number;
  threshold?: number;
  once?: boolean;
}

export function Reveal({
  children,
  className = "",
  direction = "up",
  delayMs = 0,
  durationMs = MOTION_CONFIG.baseMs,
  distancePx = MOTION_CONFIG.defaultDistancePx,
  threshold = 0.01,
  once = true,
}: RevealProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState<boolean>(prefersReducedMotion);
  const hasRevealedRef = useRef<boolean>(prefersReducedMotion);

  useEffect(() => {
    if (prefersReducedMotion) {
      hasRevealedRef.current = true;
      setIsVisible(true);
      return;
    }

    if (once && hasRevealedRef.current) {
      setIsVisible(true);
      return;
    }

    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      hasRevealedRef.current = true;
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            hasRevealedRef.current = true;
            setIsVisible(true);
            if (once) {
              observer.unobserve(entry.target);
              observer.disconnect();
              break;
            }
          } else if (!once) {
            setIsVisible(false);
          }
        }
      },
      {
        threshold,
        rootMargin: MOTION_CONFIG.observerRootMargin,
      },
    );

    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, [once, prefersReducedMotion, threshold]);

  const offset = getDirectionOffset(direction, distancePx);

  const style: CSSProperties = prefersReducedMotion
    ? {
        opacity: 1,
        transform: "none",
      }
    : {
        opacity: isVisible ? 1 : 0,
        transform: isVisible
          ? "translate3d(0, 0, 0)"
          : `translate3d(${offset.x}px, ${offset.y}px, 0)`,
        transitionProperty: "opacity, transform",
        transitionDuration: `${durationMs}ms`,
        transitionTimingFunction: MOTION_CONFIG.easing,
        transitionDelay: `${delayMs}ms`,
        willChange: isVisible ? "auto" : "opacity, transform",
      };

  return (
    <div
      ref={containerRef}
      className={`reveal-block ${isVisible ? "is-revealed" : ""} ${className}`.trim()}
      style={style}
    >
      {children}
    </div>
  );
}