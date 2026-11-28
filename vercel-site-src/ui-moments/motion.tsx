import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { clamp, cx, useDrag, useReducedMotion, useTicker } from "./shared";

/* ───────── V1-06 · Voice Orb ───────── */
export function VoiceOrb({ listening = true, size = 64 }: { listening?: boolean; size?: number }) {
  const reduced = useReducedMotion();
  const [level, setLevel] = useState(0.3);
  useTicker(() => setLevel(0.2 + Math.random() * 0.8), 160, listening && !reduced);
  const l = listening ? level : 0.1;
  return (
    <div className="umx-voice" style={{ width: size, height: size, ["--l" as string]: l }} role="img" aria-label={listening ? "Écoute en cours" : "Micro inactif"}>
      <i /><b />
    </div>
  );
}

/* ───────── V1-23 · Squircle ───────── */
export function SquircleMorph({ label = "Changer la forme" }: { label?: string }) {
  const [roundness, setRoundness] = useState(28);
  return (
    <div className="umx-squircle">
      <button type="button" aria-label={label} style={{ borderRadius: roundness + "%", transform: `rotate(${roundness * 1.8}deg)` }} onClick={() => setRoundness((r) => (r >= 50 ? 8 : r + 14))} />
      <small>Rayon : {roundness}%</small>
    </div>
  );
}

/* ───────── V2-01 · Breath Rings ───────── */
export function BreathRings({ rings = 4, durationSec = 4.2 }: { rings?: number; durationSec?: number }) {
  return (
    <div className="umx-breath-rings" role="img" aria-label="Animation de respiration">
      {Array.from({ length: rings }).map((_, i) => (
        <span key={i} style={{ width: 24 + i * 15, height: 24 + i * 15, animationDuration: durationSec + "s", animationDelay: i * 0.28 + "s" }} />
      ))}
    </div>
  );
}

/* ───────── V2-21 · Orbit ───────── */
export function OrbitLoader({ size = 76, label = "Chargement" }: { size?: number; label?: string }) {
  return (
    <div className="umx-orbit" style={{ width: size, height: size }} role="status" aria-label={label}>
      <b />
      <div className="cw"><i /></div>
      <div className="ccw"><i /></div>
    </div>
  );
}

/* ───────── V2-28 · Breath Orb ───────── */
export function BreathOrb() {
  return <div className="umx-breath-orb" role="img" aria-label="Pause respiration"><i /></div>;
}

/* ───────── V2-16 · Wave Bars ───────── */
export function WaveBars({ bars = 7, active = true }: { bars?: number; active?: boolean }) {
  return (
    <div className={cx("umx-wave", !active && "is-paused")} role="img" aria-label={active ? "Voix détectée" : "Silence"}>
      {Array.from({ length: bars }).map((_, i) => <span key={i} style={{ animationDuration: 0.7 + (i % 3) * 0.22 + "s", animationDelay: i * 90 + "ms" }} />)}
    </div>
  );
}

/* ───────── V2-20 · Text Reveal ───────── */
export function TextReveal({ text = "Votre avenir", loop = true }: { text?: string; loop?: boolean }) {
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(false);
  useEffect(() => { const id = requestAnimationFrame(() => setVisible(true)); return () => cancelAnimationFrame(id); }, []);
  useTicker(() => setVisible((v) => !v), 2400, loop && !reduced);
  const show = reduced || visible;
  return (
    <span className="umx-reveal" aria-label={text}>
      {text.split("").map((ch, i) => (
        <span key={i} aria-hidden="true" className={cx(show && "in")} style={{ transitionDelay: i * 42 + "ms" }}>{ch === " " ? " " : ch}</span>
      ))}
    </span>
  );
}

/* ───────── V2-18 · Magnetic ───────── */
export function MagneticButton({ label = "Postuler", strength = 0.35, onClick }: { label?: string; strength?: number; onClick?: () => void }) {
  const reduced = useReducedMotion();
  const [o, setO] = useState({ x: 0, y: 0 });
  return (
    <span
      className="umx-magnetic"
      onPointerMove={(e) => {
        if (reduced || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        setO({ x: (e.clientX - (r.left + r.width / 2)) * strength, y: (e.clientY - (r.top + r.height / 2)) * strength });
      }}
      onPointerLeave={() => setO({ x: 0, y: 0 })}
    >
      <button type="button" onClick={onClick} className={cx(o.x === 0 && o.y === 0 && "is-rest")} style={{ transform: `translate(${o.x.toFixed(1)}px, ${o.y.toFixed(1)}px)` }}>{label}</button>
    </span>
  );
}

/* ───────── V2-12 · Tilt Card ───────── */
export function TiltCard({ title = "CARTE ÉTUDIANT", footer = "•••• 2026", children }: { title?: string; footer?: string; children?: ReactNode }) {
  const reduced = useReducedMotion();
  const [t, setT] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });
  return (
    <div className="umx-tilt-wrap">
      <div
        className="umx-tilt"
        style={{ transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg)`, ["--gx" as string]: t.gx + "%", ["--gy" as string]: t.gy + "%" } as CSSProperties}
        onPointerMove={(e) => {
          if (reduced || e.pointerType === "touch") return;
          const r = e.currentTarget.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          setT({ rx: (0.5 - py) * 22, ry: (px - 0.5) * 22, gx: px * 100, gy: py * 100 });
        }}
        onPointerLeave={() => setT({ rx: 0, ry: 0, gx: 50, gy: 50 })}
      >
        <span>{title}</span>
        {children ?? <strong>{footer}</strong>}
      </div>
    </div>
  );
}

/* ───────── V2-11 · Cover Flow ───────── */
const COVERS = ["linear-gradient(135deg,#1b4f8a,#16a895)", "linear-gradient(135deg,#d99c27,#e0603e)", "linear-gradient(135deg,#102d4b,#3a7bd5)", "linear-gradient(135deg,#16a895,#8ed7c6)"];
export function CoverFlow({ items = ["Université", "Entreprise", "Étudiant", "Emploi"], covers = COVERS, onSelect }: { items?: string[]; covers?: string[]; onSelect?: (index: number) => void }) {
  const [center, setCenter] = useState(1);
  const go = (i: number) => { const n = clamp(i, 0, items.length - 1); setCenter(n); onSelect?.(n); };
  return (
    <div className="umx-cover" role="listbox" aria-label="Carrousel" tabIndex={0} onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(center + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(center - 1); } }}>
      {items.map((name, i) => {
        const d = i - center, a = Math.abs(d);
        return (
          <button key={name} type="button" role="option" aria-selected={d === 0} tabIndex={-1} aria-label={name} onClick={() => go(i)}
            style={{ background: covers[i % covers.length], zIndex: 10 - a, opacity: a > 2 ? 0 : 1 - a * 0.25, transform: `translateX(${d * 34}px) scale(${1 - a * 0.16}) rotateY(${d * -32}deg)` }}>
            <span>{name.slice(0, 2)}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────── V2-36 · Morph ───────── */
const SHAPES = [
  { name: "Cercle", radius: "50%", w: 54, h: 54, rot: 0, color: "var(--umx-accent)" },
  { name: "Pilule", radius: "999px", w: 96, h: 36, rot: 0, color: "var(--umx-blue)" },
  { name: "Losange", radius: "14px", w: 48, h: 48, rot: 45, color: "var(--umx-gold)" },
];
export function ShapeMorph() {
  const [i, setI] = useState(0);
  const s = SHAPES[i];
  return (
    <button type="button" className="umx-morph" aria-label={`Forme : ${s.name}. Cliquer pour changer`} onClick={() => setI((i + 1) % SHAPES.length)}>
      <span style={{ width: s.w, height: s.h, borderRadius: s.radius, background: s.color, transform: `rotate(${s.rot}deg)` }} />
    </button>
  );
}

/* ───────── V2-33 · Pull Cord ───────── */
export function PullCordSwitch({ label = "Mode focus", onChange }: { label?: string; onChange?: (on: boolean) => void }) {
  const [on, setOn] = useState(false);
  const [pull, setPull] = useState(0);
  const origin = useRef(0);
  const flip = () => { setOn((v) => { onChange?.(!v); return !v; }); };
  const { handlers, dragging } = useDrag(
    (e) => setPull(clamp(e.clientY - origin.current, 0, 36)),
    () => { setPull((p) => { if (p > 18) flip(); return 0; }); },
    () => undefined,
  );
  return (
    <div className="umx-cord">
      <span className="umx-cord-line" style={{ height: 34 + pull, transition: dragging ? "none" : undefined }} aria-hidden="true" />
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={cx(on && "is-on")}
        {...handlers}
        onPointerDown={(e) => { origin.current = e.clientY; handlers.onPointerDown(e); }}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}
      />
    </div>
  );
}

/* ───────── V2-35 · Alignment ───────── */
type AlignMode = "start" | "center" | "end";
export function AlignmentControl({ label = "Alignement du texte" }: { label?: string }) {
  const [align, setAlign] = useState<AlignMode>("center");
  const modes: Array<{ id: AlignMode; icon: string; name: string }> = [
    { id: "start", icon: "⫷", name: "Aligner à gauche" },
    { id: "center", icon: "≡", name: "Centrer" },
    { id: "end", icon: "⫸", name: "Aligner à droite" },
  ];
  return (
    <div className="umx-align">
      <div role="group" aria-label={label}>
        {modes.map((m) => <button key={m.id} type="button" aria-pressed={align === m.id} aria-label={m.name} className={cx(align === m.id && "is-active")} onClick={() => setAlign(m.id)}>{m.icon}</button>)}
      </div>
      <div className="umx-align-preview" style={{ alignItems: "flex-" + align }} aria-hidden="true">
        {[100, 70, 85].map((w, i) => <span key={i} style={{ width: w + "%" }} />)}
      </div>
    </div>
  );
}

/* ───────── 00 · Follow the Light (conteneur de grille) ───────── */
export interface InteractionCell { id: string; number: string; title: string; element: ReactNode }
export function FollowTheLightGrid({ cells, columns = 6 }: { cells: InteractionCell[]; columns?: number }) {
  const reduced = useReducedMotion();
  const [p, setP] = useState({ x: -999, y: -999, on: false });
  return (
    <div
      className="umx-light-grid"
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      onPointerMove={(e) => { if (reduced) return; const r = e.currentTarget.getBoundingClientRect(); setP({ x: e.clientX - r.left, y: e.clientY - r.top, on: true }); }}
      onPointerLeave={() => setP((v) => ({ ...v, on: false }))}
    >
      <div className="umx-light-halo" aria-hidden="true" style={{ opacity: p.on ? 1 : 0, background: `radial-gradient(320px circle at ${p.x}px ${p.y}px, color-mix(in srgb, var(--umx-accent) 22%, transparent), transparent 65%)` }} />
      {cells.map((c) => (
        <article key={c.id} className="umx-light-cell">
          <span>{c.number}</span>
          <div>{c.element}</div>
          <h3>{c.title}</h3>
        </article>
      ))}
    </div>
  );
}
