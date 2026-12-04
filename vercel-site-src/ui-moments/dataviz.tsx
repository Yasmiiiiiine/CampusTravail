import { useEffect, useMemo, useRef, useState } from "react";
import { clamp, cx, useReducedMotion, useTicker } from "./shared";

/* ───────── V1-01 · Dot Matrix ───────── */
export interface DotMatrixProps { rows?: number; cols?: number; speedMs?: number }
export function DotMatrix({ rows = 5, cols = 5, speedMs = 140 }: DotMatrixProps) {
  const reduced = useReducedMotion();
  const [tick, setTick] = useState(4);
  useTicker(() => setTick((t) => (t + 1) % (rows + cols + 4)), speedMs, !reduced);
  return (
    <div className="umx-dots" style={{ gridTemplateColumns: `repeat(${cols}, 8px)` }} role="img" aria-label="Activité en cours">
      {Array.from({ length: rows * cols }).map((_, idx) => {
        const dist = Math.abs(Math.floor(idx / cols) + (idx % cols) - tick);
        return <span key={idx} className={dist === 0 ? "hot" : dist === 1 ? "warm" : ""} />;
      })}
    </div>
  );
}

/* ───────── V1-07 · Bar Chart ───────── */
export interface BarDatum { label: string; value: number }
export interface BarChartProps { data?: BarDatum[]; unit?: string; title?: string }
const DEFAULT_BARS: BarDatum[] = [
  { label: "Lun", value: 12 }, { label: "Mar", value: 19 }, { label: "Mer", value: 15 }, { label: "Jeu", value: 28 }, { label: "Ven", value: 22 }, { label: "Sam", value: 9 }, { label: "Dim", value: 6 },
];
export function BarChart({ data = DEFAULT_BARS, unit = "candidatures", title = "Candidatures par jour" }: BarChartProps) {
  const [active, setActive] = useState(() => data.reduce((best, d, i, all) => (d.value > all[best].value ? i : best), 0));
  const max = Math.max(1, ...data.map((d) => d.value));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  return (
    <figure className="umx-bars" aria-label={title}>
      <figcaption>
        <b>{data[active].value}</b> {unit} <span>· {data[active].label} (total {total})</span>
      </figcaption>
      <div className="umx-bars-plot" role="list">
        {data.map((d, i) => (
          <button key={d.label + i} type="button" role="listitem" className={cx(i === active && "is-active")} aria-label={`${d.label} : ${d.value} ${unit}`} style={{ height: Math.max(8, (d.value / max) * 100) + "%" }}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} />
        ))}
      </div>
      <div className="umx-bars-axis" aria-hidden="true">{data.map((d, i) => <span key={i}>{d.label.slice(0, 1)}</span>)}</div>
    </figure>
  );
}

/* ───────── V1-16 · Percent ───────── */
export interface PercentRingProps { value: number; size?: number; strokeWidth?: number; label?: string }
export function PercentRing({ value, size = 76, strokeWidth = 7, label = "Complétude du profil" }: PercentRingProps) {
  const v = clamp(value);
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="umx-ring" style={{ width: size, height: size }} role="img" aria-label={`${label} : ${Math.round(v)}%`}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={strokeWidth} className="umx-ring-bg" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={strokeWidth} className="umx-ring-fg" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} />
      </svg>
      <b>{Math.round(v)}%</b>
    </div>
  );
}

/* ───────── V1-33 · Line Chart ───────── */
export interface LineChartProps { values?: number[]; labels?: string[]; unit?: string; title?: string }
export function LineChart({ values = [120, 141, 136, 162, 158, 184, 191], labels = ["S1", "S2", "S3", "S4", "S5", "S6", "S7"], unit = "vues", title = "Vues des offres" }: LineChartProps) {
  const [active, setActive] = useState(values.length - 1);
  const w = 220, h = 70, pad = 8;
  const { pts, area, line } = useMemo(() => {
    const min = Math.min(...values), max = Math.max(...values);
    const points = values.map((v, i) => ({ x: pad + (i / Math.max(1, values.length - 1)) * (w - pad * 2), y: h - pad - ((v - min) / Math.max(1, max - min)) * (h - pad * 2) }));
    const d = points.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    return { pts: points, line: d, area: `${d} L${points[points.length - 1].x},${h} L${points[0].x},${h} Z` };
  }, [values]);
  return (
    <figure className="umx-line" aria-label={title}>
      <figcaption><b>{values[active].toLocaleString("fr-FR")}</b> {unit} <span>· {labels[active]}</span></figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`${title}, de ${values[0]} à ${values[values.length - 1]}`}>
        <path d={area} className="umx-line-area" />
        <path d={line} className="umx-line-path" />
        {pts.map((p, i) => (
          <g key={i} tabIndex={0} role="button" aria-label={`${labels[i]} : ${values[i]} ${unit}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
            <circle cx={p.x} cy={p.y} r={14} fill="transparent" />
            <circle cx={p.x} cy={p.y} r={i === active ? 4.5 : 2.5} className={cx("umx-line-dot", i === active && "is-active")} />
          </g>
        ))}
      </svg>
    </figure>
  );
}

/* ───────── V1-36 · Gauge ───────── */
export function SemiGauge({ value, max = 100, label = "Taux de vérification", displayValue }: { value: number; max?: number; label?: string; displayValue?: string }) {
  const v = clamp((value / max) * 100);
  const shown = displayValue ?? (max === 100 ? String(Math.round(v)) : `${String(value).replace(".", ",")} / ${max}`);
  const arc = Math.PI * 42;
  return (
    <div className="umx-gauge" role="img" aria-label={`${label} : ${shown}`}>
      <svg width="120" height="72" viewBox="0 0 110 68" aria-hidden="true">
        <path d="M 13 56 A 42 42 0 0 1 97 56" className="umx-gauge-bg" />
        <path d="M 13 56 A 42 42 0 0 1 97 56" className="umx-gauge-fg" strokeDasharray={arc} strokeDashoffset={arc * (1 - v / 100)} />
        <g style={{ transform: `rotate(${-90 + (v / 100) * 180}deg)`, transformOrigin: "55px 56px" }} className="umx-gauge-needle">
          <line x1="55" y1="56" x2="55" y2="24" /><circle cx="55" cy="56" r="4" />
        </g>
      </svg>
      <span>{label} : <b>{shown}</b></span>
    </div>
  );
}

/* ───────── V2-09 · Radar ───────── */
export function RadarScan({ size = 84, blips = 3 }: { size?: number; blips?: number }) {
  const spots = [[26, 62], [64, 34], [48, 74], [72, 66]].slice(0, blips);
  return (
    <div className="umx-radar" style={{ width: size, height: size }} role="img" aria-label="Recherche de profils proches">
      <span style={{ inset: "16%" }} /><span style={{ inset: "32%" }} />
      <div className="umx-radar-sweep" />
      {spots.map(([x, y], i) => <i key={i} style={{ left: x + "%", top: y + "%", animationDelay: i * 0.7 + "s" }} />)}
    </div>
  );
}

/* ───────── V2-23 · Heartbeat ───────── */
export function HeartbeatMonitor({ bpm = 72, label = "Activité du dossier" }: { bpm?: number; label?: string }) {
  return (
    <div className="umx-heartbeat" role="img" aria-label={`${label} : ${bpm}`}>
      <svg width="124" height="38" viewBox="0 0 116 36" fill="none" aria-hidden="true">
        <path className="umx-ecg" d="M2 20 H28 L35 8 L43 31 L51 14 L57 20 H114" pathLength="180" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div><span className="umx-beat" aria-hidden="true">♥</span><b>{bpm}</b> bpm</div>
    </div>
  );
}

/* ───────── V2-06 · Arc Breath ───────── */
export function ArcBreath({ label = "Respiration" }: { label?: string }) {
  return (
    <svg className="umx-arc" width="88" height="56" viewBox="0 0 84 54" role="img" aria-label={label}>
      <path d="M 10 44 A 32 32 0 0 1 74 44" className="umx-arc-bg" />
      <path d="M 10 44 A 32 32 0 0 1 74 44" className="umx-arc-fg" pathLength="100" />
    </svg>
  );
}

/* ───────── Utilitaire : valeur qui compte jusqu'à la cible (indicateurs animés) ───────── */
export function useCountUp(target: number, ms = 700): number {
  const reduced = useReducedMotion();
  const [value, setValue] = useState(reduced ? target : 0);
  const raf = useRef(0);
  useEffect(() => {
    if (reduced) { setValue(target); return; }
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [target, ms, reduced]);
  return value;
}
