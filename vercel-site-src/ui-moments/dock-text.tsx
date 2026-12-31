import React, { useEffect, useRef } from "react";

interface DockTextProps {
  text: string;
  maxScale?: number;
  maxLift?: number;
  influenceRadius?: number;
  baseColor?: string;
  accentColor?: string;
  className?: string;
}

type RGB = [number, number, number];

const hexToRgb = (hex: string): RGB => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const interpolateColor = (base: RGB, accent: RGB, t: number): string => {
  const r = Math.round(base[0] + (accent[0] - base[0]) * t);
  const g = Math.round(base[1] + (accent[1] - base[1]) * t);
  const b = Math.round(base[2] + (accent[2] - base[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
};

export const DockText: React.FC<DockTextProps> = ({
  text,
  maxScale = 1.85,
  maxLift = 6,
  influenceRadius = 110,
  baseColor = "#18181b",
  accentColor = "#ff5500",
  className = "",
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const letterRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const mouseXRef = useRef<number | null>(null);
  const currentValuesRef = useRef<number[]>([]);
  const rafIdRef = useRef<number | null>(null);

  const chars = Array.from(text);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    letterRefs.current = letterRefs.current.slice(0, chars.length);
    currentValuesRef.current = new Array(chars.length).fill(0);

    const baseRgb = hexToRgb(baseColor);
    const accentRgb = hexToRgb(accentColor);
    const lerpFactor = 0.18;

    const animate = () => {
      let isMoving = false;
      const mouseX = mouseXRef.current;

      letterRefs.current.forEach((el, index) => {
        if (!el) return;

        let target = 0;
        if (mouseX !== null) {
          const rect = el.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const distance = Math.abs(mouseX - centerX);

          if (distance < influenceRadius) {
            const normalized = distance / influenceRadius;
            // Courbe cosinus fluide pour l'effet Dock
            target = (Math.cos(normalized * Math.PI) + 1) / 2;
          }
        }

        const prev = currentValuesRef.current[index] ?? 0;
        const next = prev + (target - prev) * lerpFactor;
        const snapped = Math.abs(target - next) < 0.001 ? target : next;
        currentValuesRef.current[index] = snapped;

        if (snapped !== target) {
          isMoving = true;
        }

        const scale = 1 + (maxScale - 1) * snapped;
        const lift = -maxLift * snapped;
        // Adapte automatiquement l'espacement à la largeur réelle de chaque lettre
        const margin = (el.offsetWidth * (scale - 1)) / 2;

        el.style.transform = `translateY(${lift.toFixed(2)}px) scale(${scale.toFixed(3)})`;
        el.style.marginLeft = `${margin.toFixed(2)}px`;
        el.style.marginRight = `${margin.toFixed(2)}px`;
        el.style.color = interpolateColor(baseRgb, accentRgb, snapped);
      });

      if (isMoving || mouseXRef.current !== null) {
        rafIdRef.current = requestAnimationFrame(animate);
      } else {
        rafIdRef.current = null;
      }
    };

    const startLoop = () => {
      if (rafIdRef.current === null) {
        rafIdRef.current = requestAnimationFrame(animate);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseXRef.current = e.clientX;
      startLoop();
    };

    const handleMouseLeave = () => {
      mouseXRef.current = null;
      startLoop();
    };

    container.addEventListener("mousemove", handleMouseMove);
    container.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      container.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("mouseleave", handleMouseLeave);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [chars.length, maxScale, maxLift, influenceRadius, baseColor, accentColor]);

  return (
    <div
      ref={containerRef}
      aria-label={text}
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "baseline",
        cursor: "pointer",
        userSelect: "none",
        padding: "24px 12px",
      }}
    >
      {chars.map((char, index) => (
        <span
          key={`${char}-${index}`}
          aria-hidden="true"
          ref={(el) => {
            letterRefs.current[index] = el;
          }}
          style={{
            display: "inline-block",
            transformOrigin: "bottom center",
            color: baseColor,
            willChange: "transform, color, margin",
          }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </div>
  );
};
