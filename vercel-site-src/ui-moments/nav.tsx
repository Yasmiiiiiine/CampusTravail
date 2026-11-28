import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { clamp, cx } from "./shared";

/* ───────── V1-15 · Grid / List ───────── */
export type LayoutMode = "grid" | "list";
export function GridListToggle({ initial = "grid", target, onMode }: { initial?: LayoutMode; target?: HTMLElement | null; onMode?: (mode: LayoutMode) => void }) {
  const [mode, setMode] = useState<LayoutMode>(initial);
  useEffect(() => { target?.classList.toggle("offer-grid-list", mode === "list"); }, [mode, target]);
  return (
    <div className="umx-layout-toggle" role="group" aria-label="Disposition des offres">
      {(["grid", "list"] as const).map((m) => (
        <button key={m} type="button" aria-pressed={mode === m} aria-label={m === "grid" ? "Affichage en grille" : "Affichage en liste"} className={cx(mode === m && "is-active")} onClick={() => { setMode(m); onMode?.(m); }}>
          {m === "grid" ? "⊞" : "☰"}
        </button>
      ))}
    </div>
  );
}

/* ───────── V2-05 · Tab Bar ───────── */
export interface TabItem { id: string; label: string; icon: string }
const DEFAULT_TABS: TabItem[] = [
  { id: "home", label: "Accueil", icon: "⌂" },
  { id: "offers", label: "Offres", icon: "▤" },
  { id: "messages", label: "Messages", icon: "✉" },
  { id: "profile", label: "Profil", icon: "☺" },
];
export function TabBar({ tabs = DEFAULT_TABS, initial = 0, label = "Navigation", onChange }: { tabs?: TabItem[]; initial?: number; label?: string; onChange?: (tab: TabItem) => void }) {
  const [index, setIndex] = useState(initial);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const go = (i: number) => { const n = (i + tabs.length) % tabs.length; setIndex(n); refs.current[n]?.focus(); onChange?.(tabs[n]); };
  return (
    <div className="umx-tabbar" role="tablist" aria-label={label} style={{ ["--n" as string]: tabs.length, ["--i" as string]: index }}>
      <span className="umx-tabbar-pill" aria-hidden="true" />
      {tabs.map((t, i) => (
        <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab" aria-selected={i === index} tabIndex={i === index ? 0 : -1}
          onClick={() => go(i)} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}>
          <span aria-hidden="true">{t.icon}</span><small>{t.label}</small>
        </button>
      ))}
    </div>
  );
}

/* ───────── V2-04 · Theme Switch (clair / sombre, mémorisé) ───────── */
export type ThemeName = "light" | "dark";
const THEME_KEY = "ct-theme";
function readTheme(): ThemeName {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch { /* stockage indisponible */ }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
export function applyTheme(theme: ThemeName): void {
  document.documentElement.setAttribute("data-umx-theme", theme);
}
export function ThemeSwitch({ onChange }: { onChange?: (theme: ThemeName) => void }) {
  const [theme, setTheme] = useState<ThemeName>(readTheme);
  useEffect(() => { applyTheme(theme); }, [theme]);
  const flip = () => {
    const next: ThemeName = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try { localStorage.setItem(THEME_KEY, next); } catch { /* ignoré */ }
    onChange?.(next);
  };
  return (
    <button type="button" role="switch" aria-checked={theme === "dark"} aria-label="Mode sombre" className={cx("umx-theme", theme === "dark" && "is-dark")} onClick={flip}>
      <span aria-hidden="true">☀</span><span aria-hidden="true">☾</span><i aria-hidden="true" />
    </button>
  );
}

/* ───────── V1-35 · FAB Menu ───────── */
export interface FabAction { id: string; label: string; icon: string; onSelect?: () => void }
export function FabMenu({ actions, label = "Actions rapides" }: { actions?: FabAction[]; label?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const items: FabAction[] = actions ?? [
    { id: "offer", label: "Publier une offre", icon: "✎" },
    { id: "search", label: "Chercher un profil", icon: "⌕" },
    { id: "interview", label: "Planifier un entretien", icon: "◷" },
  ];
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div className={cx("umx-fab", open && "is-open")} ref={root}>
      <div id={id} role="menu" aria-label={label} hidden={!open}>
        {items.map((a, i) => (
          <button key={a.id} type="button" role="menuitem" style={{ transitionDelay: open ? i * 45 + "ms" : "0ms" }} onClick={() => { a.onSelect?.(); setOpen(false); }}>
            <span aria-hidden="true">{a.icon}</span>{a.label}
          </button>
        ))}
      </div>
      <button type="button" className="umx-fab-main" aria-haspopup="menu" aria-expanded={open} aria-controls={id} aria-label={open ? "Fermer le menu" : label} onClick={() => setOpen(!open)}>+</button>
    </div>
  );
}

/* ───────── V1-22 · Mini Player (corrigé : linear-gradient valide) ───────── */
export function MiniPlayer({ title = "Conseils d'entretien", artist = "Podcast Campus Travail", seconds = 214 }: { title?: string; artist?: string; seconds?: number }) {
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(38);
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setPos((p) => (p >= seconds ? (setPlaying(false), 0) : p + 1)), 1000);
    return () => window.clearInterval(id);
  }, [playing, seconds]);
  const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  return (
    <div className="umx-player">
      <span className={cx("umx-player-art", playing && "is-playing")} aria-hidden="true" />
      <div>
        <strong>{title}</strong><small>{artist}</small>
        <input type="range" min={0} max={seconds} value={pos} aria-label="Position de lecture" aria-valuetext={`${fmt(pos)} sur ${fmt(seconds)}`} style={{ ["--p" as string]: clamp((pos / seconds) * 100) + "%" }} onChange={(e) => setPos(Number(e.target.value))} />
      </div>
      <button type="button" aria-pressed={playing} aria-label={playing ? "Pause" : "Lecture"} onClick={() => setPlaying(!playing)}>{playing ? "❚❚" : "▶"}</button>
    </div>
  );
}

/** Conteneur générique pour les vitrines. */
export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return <section className="umx-panel"><h3>{title}</h3>{children}</section>;
}
