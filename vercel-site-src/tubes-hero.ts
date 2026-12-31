/**
 * Campus Travail — fonds « tubes 3D » (WebGL) : héro de l'accueil et bandeaux des espaces.
 *
 * Adaptation TypeScript du composant TubesBackground :
 *  - aucune dépendance React : le site public est en HTML statique ;
 *  - bibliothèque chargée à la demande depuis un CDN, version épinglée ;
 *  - repli élégant (fond dégradé) si WebGL ou le CDN ne sont pas disponibles ;
 *  - désactivé si l'utilisateur préfère moins d'animations.
 *
 * Source : vercel-site-src/tubes-hero.ts → compilé dans vercel-site/tubes-hero.js
 * (npx tsc -p vercel-site-src/tsconfig.json)
 */

interface TubesCursorConfig {
  tubes: {
    colors: string[];
    lights: { intensity: number; colors: string[] };
  };
}

interface TubesCursorInstance {
  tubes: {
    setColors(colors: string[]): void;
    setLightsColors(colors: string[]): void;
  };
  destroy?: () => void;
}

type TubesFactory = (canvas: HTMLCanvasElement, config: TubesCursorConfig) => TubesCursorInstance;

/** Palette de la marque : bleu, turquoise, blanc cassé. */
const TUBE_COLORS: string[] = ["#1B6FD1", "#14365C", "#EAF2FA"];
const LIGHT_COLORS: string[] = ["#1B6FD1", "#14365C", "#FFFFFF", "#93C5FD"];
const LIGHT_INTENSITY = 200;

const CDN_URL =
  "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";

/** Teintes de la marque uniquement : du turquoise (165°) au bleu (250°), lisibles sur fond sombre. */
function randomBrandColors(count: number): string[] {
  return Array.from({ length: count }, () => hslToHex(165 + Math.random() * 85, 78, 58));
}

function hslToHex(h: number, s: number, l: number): string {
  const sat = s / 100;
  const lig = l / 100;
  const k = (n: number): number => (n + h / 30) % 12;
  const a = sat * Math.min(lig, 1 - lig);
  const f = (n: number): number => lig - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x: number): string => Math.round(x * 255).toString(16).padStart(2, "0");
  return `#${hex(f(0))}${hex(f(8))}${hex(f(4))}`.toUpperCase();
}

/**
 * Écran tactile : le doigt n'interagit jamais avec l'effet (il ne gêne pas le défilement).
 * À la place, un « curseur virtuel » parcourt la scène tout seul : l'effet bouge de lui-même.
 */
function startAutoMotion(stage: HTMLElement, canvas: HTMLCanvasElement): void {
  let visible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
    }).observe(stage);
  }
  const fire = (type: string, x: number, y: number): void => {
    const init = { bubbles: true, cancelable: true, clientX: x, clientY: y, view: window };
    try {
      canvas.dispatchEvent(new PointerEvent(type === "mousemove" ? "pointermove" : type, { ...init, pointerType: "mouse", isPrimary: true }));
    } catch {
      /* PointerEvent indisponible */
    }
    canvas.dispatchEvent(new MouseEvent("mousemove", init));
  };
  const start = performance.now();
  const tick = (now: number): void => {
    if (visible && !document.hidden) {
      const rect = canvas.getBoundingClientRect();
      const t = (now - start) / 1000;
      const x = rect.left + rect.width * (0.5 + 0.38 * Math.sin(t * 0.55) + 0.08 * Math.sin(t * 1.9));
      const y = rect.top + rect.height * (0.5 + 0.3 * Math.sin(t * 0.83 + 1.2) + 0.06 * Math.cos(t * 1.7));
      fire("mousemove", x, y);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

async function mountStage(stage: HTMLElement, factory: TubesFactory): Promise<void> {
  const canvas = stage.querySelector<HTMLCanvasElement>("canvas.tubes-canvas");
  if (!canvas) return;

  let app: TubesCursorInstance;
  try {
    app = factory(canvas, {
      tubes: {
        colors: TUBE_COLORS,
        lights: { intensity: LIGHT_INTENSITY, colors: LIGHT_COLORS },
      },
    });
  } catch (error) {
    // Sans WebGL : le fond dégradé reste en place.
    console.warn("Fond 3D indisponible, repli sur le dégradé.", error);
    return;
  }
  stage.classList.add("tubes-ready");
  if (window.matchMedia("(hover: none), (pointer: coarse)").matches) startAutoMotion(stage, canvas);

  const counter = stage.querySelector<HTMLElement>("[data-tubes-count]");
  let cycles = 0;

  stage.addEventListener("click", (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a, button, input, textarea, select, [role='button']")) return;
    app.tubes.setColors(randomBrandColors(3));
    app.tubes.setLightsColors(randomBrandColors(4));
    cycles += 1;
    if (counter) counter.textContent = String(cycles).padStart(2, "0");
  });

  window.addEventListener("pagehide", () => app.destroy?.(), { once: true });
}

/** Une scène « tubes » par élément [data-tubes] : héro de l'accueil, bandeaux des espaces. */
async function initTubes(): Promise<void> {
  const stages = Array.from(document.querySelectorAll<HTMLElement>("[data-tubes]"));
  if (stages.length === 0) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let factory: TubesFactory;
  try {
    const mod = (await import(/* webpackIgnore: true */ CDN_URL)) as { default: TubesFactory };
    factory = mod.default;
  } catch (error) {
    // Hors ligne ou bloqué : les dégradés restent en place.
    console.warn("Bibliothèque 3D indisponible, repli sur le dégradé.", error);
    return;
  }
  await Promise.all(stages.map((stage) => mountStage(stage, factory)));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => void initTubes());
} else {
  void initTubes();
}
