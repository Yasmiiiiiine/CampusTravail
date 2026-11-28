import { useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

/** Limite une valeur entre min et max. */
export const clamp = (value: number, min = 0, max = 100): number => Math.min(max, Math.max(min, value));

/** Concatène des classes CSS en ignorant les valeurs vides. */
export const cx = (...parts: Array<string | false | null | undefined>): string => parts.filter(Boolean).join(" ");

/** Vrai si l'utilisateur demande moins d'animations (accessibilité). */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** setTimeout nettoyé automatiquement au démontage du composant. */
export function useTimeouts(): (fn: () => void, ms: number) => void {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return (fn, ms) => {
    ids.current.push(window.setTimeout(fn, ms));
  };
}

/** setInterval nettoyé automatiquement ; ne tourne pas si `active` est faux ou si les animations sont réduites. */
export function useTicker(callback: () => void, ms: number, active = true): void {
  const saved = useRef(callback);
  saved.current = callback;
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => saved.current(), ms);
    return () => window.clearInterval(id);
  }, [ms, active]);
}

export interface DragHandlers {
  onPointerDown: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerUp: (e: ReactPointerEvent<HTMLElement>) => void;
  onPointerCancel: (e: ReactPointerEvent<HTMLElement>) => void;
}

/**
 * Gestion du glisser (souris + tactile) avec capture du pointeur.
 * `onDrag` reçoit la position courante et l'élément ; `onEnd` est appelé au relâchement.
 */
export function useDrag(
  onDrag: (e: ReactPointerEvent<HTMLElement>, el: HTMLElement) => void,
  onEnd?: () => void,
  onStart?: () => void,
): { handlers: DragHandlers; dragging: boolean } {
  const [dragging, setDragging] = useState(false);
  const active = useRef(false);
  const handlers: DragHandlers = {
    onPointerDown: (e) => {
      active.current = true;
      setDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
      onStart?.();
      onDrag(e, e.currentTarget);
    },
    onPointerMove: (e) => {
      if (active.current) onDrag(e, e.currentTarget);
    },
    onPointerUp: () => {
      if (!active.current) return;
      active.current = false;
      setDragging(false);
      onEnd?.();
    },
    onPointerCancel: () => {
      active.current = false;
      setDragging(false);
      onEnd?.();
    },
  };
  return { handlers, dragging };
}

/** Navigation clavier d'un curseur : flèches, Début, Fin. */
export function sliderKey(key: string, value: number, min: number, max: number, step = 1): number | null {
  switch (key) {
    case "ArrowRight":
    case "ArrowUp":
      return clamp(value + step, min, max);
    case "ArrowLeft":
    case "ArrowDown":
      return clamp(value - step, min, max);
    case "Home":
      return min;
    case "End":
      return max;
    default:
      return null;
  }
}
