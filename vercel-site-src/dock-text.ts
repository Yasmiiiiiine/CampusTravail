/**
 * Campus Travail — Effet DockText interactif en TypeScript natif.
 * Source : vercel-site-src/dock-text.ts → vercel-site/dock-text.js.
 * Adaptation sans framework du composant React DockText pour la page d'accueil statique.
 */

type RGB = [number, number, number];

interface DockLetterItem {
  el: HTMLSpanElement;
  baseRgb: RGB;
}

interface DockCharEntry {
  char: string;
  color: string;
}

const DOCK_SELECTOR = "[data-dock-text]";

function hexToRgb(hex: string): RGB {
  const clean = hex.trim().replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function interpolateColor(base: RGB, accent: RGB, t: number): string {
  const r = Math.round(base[0] + (accent[0] - base[0]) * t);
  const g = Math.round(base[1] + (accent[1] - base[1]) * t);
  const b = Math.round(base[2] + (accent[2] - base[2]) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

function readNumberAttr(el: HTMLElement, name: string, fallback: number): number {
  const raw = el.getAttribute(name);
  if (raw === null || raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function collectChars(container: HTMLElement, defaultBaseColor: string): DockCharEntry[] {
  const items: DockCharEntry[] = [];

  const visit = (node: Node, color: string): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.textContent ?? "";
      for (const char of Array.from(value)) {
        items.push({ char, color });
      }
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const childEl = node as HTMLElement;
      const nextColor = childEl.getAttribute("data-dock-base") ?? color;
      childEl.childNodes.forEach((child) => visit(child, nextColor));
    }
  };

  container.childNodes.forEach((child) => visit(child, defaultBaseColor));
  return items;
}

function initDockText(container: HTMLElement): void {
  if (container.dataset.dockReady === "true") return;

  const fullText = (container.textContent ?? "").replace(/\s+/g, " ").trim();
  if (!fullText) return;

  const maxScale = readNumberAttr(container, "data-dock-max-scale", 1.85);
  const maxLift = readNumberAttr(container, "data-dock-max-lift", 6);
  const influenceRadius = readNumberAttr(container, "data-dock-radius", 110);
  const isInline = container.getAttribute("data-dock-inline") === "true";
  const marginFactor = readNumberAttr(container, "data-dock-margin-factor", isInline ? 0 : 0.5);
  const baseColor = container.getAttribute("data-dock-base-color") ?? "#18181b";
  const accentColor = container.getAttribute("data-dock-accent-color") ?? "#ff5500";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const chars = collectChars(container, baseColor);
  if (chars.length === 0) return;

  container.dataset.dockReady = "true";
  container.setAttribute("aria-label", fullText);
  container.style.cursor = "pointer";
  container.style.userSelect = "none";

  if (isInline) {
    container.style.display = "inline";
    container.style.padding = "0";
  } else {
    container.style.display = "inline-flex";
    container.style.alignItems = "baseline";
    container.style.justifyContent = "center";
    container.style.direction = "ltr";
    container.style.padding = "24px 12px 10px";
  }

  const letters: DockLetterItem[] = [];
  const fragment = document.createDocumentFragment();

  const createLetterSpan = (item: DockCharEntry): HTMLSpanElement => {
    const span = document.createElement("span");
    span.setAttribute("aria-hidden", "true");
    span.textContent = item.char === " " ? "\u00A0" : item.char;
    span.style.display = "inline-block";
    span.style.transformOrigin = "bottom center";
    span.style.color = item.color;
    span.style.willChange = isInline ? "transform, color" : "transform, color, margin";
    letters.push({ el: span, baseRgb: hexToRgb(item.color) });
    return span;
  };

  if (isInline) {
    // Regroupe chaque mot pour préserver le retour à la ligne naturel sans couper un mot.
    let wordSpan: HTMLSpanElement | null = null;
    for (const item of chars) {
      if (/\s/.test(item.char)) {
        wordSpan = null;
        fragment.appendChild(document.createTextNode(" "));
        continue;
      }
      if (!wordSpan) {
        wordSpan = document.createElement("span");
        wordSpan.setAttribute("aria-hidden", "true");
        wordSpan.style.display = "inline-block";
        wordSpan.style.whiteSpace = "nowrap";
        fragment.appendChild(wordSpan);
      }
      wordSpan.appendChild(createLetterSpan(item));
    }
  } else {
    for (const item of chars) {
      fragment.appendChild(createLetterSpan(item));
    }
  }

  container.textContent = "";
  container.appendChild(fragment);

  if (reducedMotion) return;

  const accentRgb = hexToRgb(accentColor);
  const currentValues = new Array<number>(letters.length).fill(0);
  const lerpFactor = 0.18;
  let mouseX: number | null = null;
  let mouseY: number | null = null;
  let rafId: number | null = null;

  const animate = (): void => {
    let isMoving = false;

    letters.forEach(({ el, baseRgb }, index) => {
      let target = 0;
      if (mouseX !== null) {
        const rect = el.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        const dx = Math.abs(mouseX - centerX);
        const sameLine = !isInline || (mouseY !== null && Math.abs(mouseY - centerY) <= rect.height * 0.78);

        if (sameLine && dx < influenceRadius) {
          const normalized = dx / influenceRadius;
          // Courbe cosinus fluide pour l'effet Dock
          target = (Math.cos(normalized * Math.PI) + 1) / 2;
        }
      }

      const prev = currentValues[index] ?? 0;
      const next = prev + (target - prev) * lerpFactor;
      const snapped = Math.abs(target - next) < 0.001 ? target : next;
      currentValues[index] = snapped;

      if (snapped !== target) {
        isMoving = true;
      }

      const scale = 1 + (maxScale - 1) * snapped;
      const lift = -maxLift * snapped;

      el.style.transform = `translateY(${lift.toFixed(2)}px) scale(${scale.toFixed(3)})`;
      if (marginFactor > 0) {
        // Adapte automatiquement l'espacement à la largeur réelle de chaque lettre
        const margin = el.offsetWidth * (scale - 1) * marginFactor;
        el.style.marginLeft = `${margin.toFixed(2)}px`;
        el.style.marginRight = `${margin.toFixed(2)}px`;
      } else {
        el.style.position = snapped > 0.02 ? "relative" : "";
        el.style.zIndex = snapped > 0.02 ? "2" : "";
      }
      el.style.color = interpolateColor(baseRgb, accentRgb, snapped);
    });

    if (isMoving || mouseX !== null) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  };

  const startLoop = (): void => {
    if (rafId === null) {
      rafId = requestAnimationFrame(animate);
    }
  };

  container.addEventListener("mousemove", (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    startLoop();
  });

  container.addEventListener("mouseleave", () => {
    mouseX = null;
    mouseY = null;
    startLoop();
  });
}

function bootDockText(): void {
  document.querySelectorAll<HTMLElement>(DOCK_SELECTOR).forEach(initDockText);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootDockText);
} else {
  bootDockText();
}
