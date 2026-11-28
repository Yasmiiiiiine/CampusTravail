import { useRef, useState } from "react";
import { clamp, cx, sliderKey, useDrag } from "./shared";

/* ───────── V1-12 · Brightness (curseur vertical) ───────── */
export interface BrightnessSliderProps {
  initial?: number;
  label?: string;
  onChange?: (value: number) => void;
}
export function BrightnessSlider({ initial = 68, label = "Taux de complétude", onChange }: BrightnessSliderProps) {
  const [value, setValue] = useState(initial);
  const set = (v: number) => { const n = Math.round(clamp(v)); setValue(n); onChange?.(n); };
  const { handlers } = useDrag((e, el) => {
    const r = el.getBoundingClientRect();
    set((1 - (e.clientY - r.top) / r.height) * 100);
  });
  return (
    <div
      className="umx-vslider"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onKeyDown={(e) => { const n = sliderKey(e.key, value, 0, 100, 5); if (n !== null) { e.preventDefault(); set(n); } }}
      {...handlers}
    >
      <div className="umx-vslider-fill" style={{ height: value + "%" }} />
      <span className={cx(value > 20 && "is-over")} aria-hidden="true">{value}%</span>
    </div>
  );
}

/* ───────── V2-25 · Bulge Volume (renflement) ───────── */
export interface BulgeVolumeProps {
  initial?: number;
  label?: string;
  onChange?: (value: number) => void;
}
export function BulgeVolumeSlider({ initial = 62, label = "Volume", onChange }: BulgeVolumeProps) {
  const [value, setValue] = useState(initial);
  const set = (v: number) => { const n = Math.round(clamp(v)); setValue(n); onChange?.(n); };
  const { handlers, dragging } = useDrag((e, el) => {
    const r = el.getBoundingClientRect();
    set((1 - (e.clientY - r.top) / r.height) * 100);
  });
  return (
    <div
      className={cx("umx-bulge", dragging && "is-dragging")}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      onKeyDown={(e) => { const n = sliderKey(e.key, value, 0, 100, 5); if (n !== null) { e.preventDefault(); set(n); } }}
      {...handlers}
    >
      <div style={{ height: value + "%" }} />
    </div>
  );
}

/* ───────── V2-29 · Notch Slider ───────── */
export interface NotchSliderProps {
  initial?: number;
  label?: string;
  suffix?: string;
  onChange?: (value: number) => void;
}
export function NotchSlider({ initial = 48, label = "Compatibilité minimale", suffix = "%", onChange }: NotchSliderProps) {
  const [value, setValue] = useState(initial);
  return (
    <div className="umx-notch">
      <div className="umx-notch-track">
        <div className="umx-notch-fill" style={{ width: value + "%" }} />
        <span className="umx-notch-thumb" style={{ left: `calc(${value}% - 12px)` }} aria-hidden="true" />
        <input type="range" min={0} max={100} value={value} aria-label={label} onChange={(e) => { const n = Number(e.target.value); setValue(n); onChange?.(n); }} />
      </div>
      <output>{value}{suffix}</output>
    </div>
  );
}

/* ───────── V2-34 · Elastic Slider (sur-étirement) ───────── */
export interface ElasticSliderProps {
  initial?: number;
  label?: string;
  onChange?: (value: number) => void;
}
export function ElasticSlider({ initial = 50, label = "Rayon de recherche", onChange }: ElasticSliderProps) {
  const [value, setValue] = useState(initial);
  const [stretch, setStretch] = useState(0);
  const set = (v: number) => { const n = Math.round(clamp(v)); setValue(n); onChange?.(n); };
  const { handlers } = useDrag(
    (e, el) => {
      const r = el.getBoundingClientRect();
      const raw = (e.clientX - r.left) / r.width;
      setStretch(raw < 0 ? Math.max(-14, raw * 30) : raw > 1 ? Math.min(14, (raw - 1) * 30) : 0);
      set(raw * 100);
    },
    () => setStretch(0),
  );
  return (
    <div
      className="umx-elastic"
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      style={{ ["--stretch" as string]: stretch, transition: stretch === 0 ? undefined : "none" }}
      onKeyDown={(e) => { const n = sliderKey(e.key, value, 0, 100, 5); if (n !== null) { e.preventDefault(); set(n); } }}
      {...handlers}
    >
      <div style={{ width: value + "%" }} />
    </div>
  );
}

/* ───────── V2-27 · Step Track (paliers) ───────── */
export interface StepTrackProps {
  steps?: string[];
  initial?: number;
  label?: string;
  onChange?: (index: number) => void;
}
export function StepTrack({ steps = ["Profil", "Formation", "Compétences", "CV", "Envoi"], initial = 1, label = "Progression du dossier", onChange }: StepTrackProps) {
  const [step, setStep] = useState(initial);
  const refs = useRef<Array<HTMLButtonElement | null>>([]);
  const go = (i: number) => { const n = clamp(i, 0, steps.length - 1); setStep(n); onChange?.(n); refs.current[n]?.focus(); };
  return (
    <ol className="umx-steps" aria-label={label} style={{ ["--p" as string]: step / Math.max(1, steps.length - 1) }}>
      <span className="umx-steps-rail" aria-hidden="true" />
      <span className="umx-steps-fill" aria-hidden="true" />
      {steps.map((name, i) => (
        <li key={name}>
          <button
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            aria-label={`Étape ${i + 1} sur ${steps.length} : ${name}`}
            aria-current={i === step ? "step" : undefined}
            className={cx(i <= step && "is-done", i === step && "is-current")}
            onClick={() => go(i)}
            onKeyDown={(e) => { if (e.key === "ArrowRight") { e.preventDefault(); go(step + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(step - 1); } }}
          />
          <small>{name}</small>
        </li>
      ))}
    </ol>
  );
}
