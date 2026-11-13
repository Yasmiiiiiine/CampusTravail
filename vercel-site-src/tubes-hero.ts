/**
 * Campus Travail — fond « tubes 3D » du héro (WebGL).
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
const TUBE_COLORS: string[] = ["#1B6FD1", "#14B8A6", "#EAF2FA"];
const LIGHT_COLORS: string[] = ["#1B6FD1", "#14B8A6", "#FFFFFF", "#58D0C2"];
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

async function initTubesHero(): Promise<void> {
  const stage = document.querySelector<HTMLElement>("[data-tubes]");
  const canvas = stage?.querySelector<HTMLCanvasElement>("canvas.tubes-canvas");
  if (!stage || !canvas) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let app: TubesCursorInstance | null = null;
  try {
    const mod = (await import(/* webpackIgnore: true */ CDN_URL)) as { default: TubesFactory };
    app = mod.default(canvas, {
      tubes: {
        colors: TUBE_COLORS,
        lights: { intensity: LIGHT_INTENSITY, colors: LIGHT_COLORS },
      },
    });
    stage.classList.add("tubes-ready");
  } catch (error) {
    // Hors ligne, bloqué ou sans WebGL : le fond dégradé reste en place.
    console.warn("Fond 3D indisponible, repli sur le dégradé.", error);
    return;
  }

  const counter = stage.querySelector<HTMLElement>("[data-tubes-count]");
  let cycles = 0;

  stage.addEventListener("click", (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("a, button, input, textarea, select, [role='button']")) return;
    if (!app) return;
    app.tubes.setColors(randomBrandColors(3));
    app.tubes.setLightsColors(randomBrandColors(4));
    cycles += 1;
    if (counter) counter.textContent = String(cycles).padStart(2, "0");
  });

  window.addEventListener("pagehide", () => app?.destroy?.(), { once: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => void initTubesHero());
} else {
  void initTubesHero();
}
