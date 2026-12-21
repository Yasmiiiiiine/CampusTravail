import { useEffect, useId, useRef, useState } from "react";
import type { ChangeEvent, ClipboardEvent, KeyboardEvent, ReactNode } from "react";
import { clamp, cx, useTicker, useTimeouts } from "./shared";

/* ───────── 03 · Search ───────── */
export interface SearchBarProps {
  placeholder?: string;
  label?: string;
  onSearch?: (query: string) => void;
}
export function SearchBar({ placeholder = "Poste, compétence ou ville…", label = "Rechercher", onSearch }: SearchBarProps) {
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const update = (value: string) => {
    setQuery(value);
    onSearch?.(value);
  };
  return (
    <div className="umx-search">
      <span aria-hidden="true">⌕</span>
      <input ref={ref} type="search" aria-label={label} value={query} placeholder={placeholder} onChange={(e) => update(e.target.value)} />
      {query ? (
        <button type="button" aria-label="Effacer la recherche" onClick={() => { update(""); ref.current?.focus(); }}>×</button>
      ) : (
        <kbd>Ctrl K</kbd>
      )}
    </div>
  );
}

/* ───────── 04 · Toggle ───────── */
export interface ToggleSwitchProps {
  label: string;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}
export function ToggleSwitch({ label, defaultChecked = false, onChange }: ToggleSwitchProps) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="umx-toggle">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        className={cx("umx-switch", checked && "is-on")}
        onClick={() => { setChecked(!checked); onChange?.(!checked); }}
      >
        <i />
      </button>
    </div>
  );
}

/* ───────── 10 · Button ───────── */
export interface ActionButtonProps {
  label?: string;
  loadingLabel?: string;
  onAction?: () => Promise<void> | void;
}
export function ActionButton({ label = "Continuer", loadingLabel = "Chargement…", onAction }: ActionButtonProps) {
  const [loading, setLoading] = useState(false);
  const later = useTimeouts();
  const click = async () => {
    if (loading) return;
    setLoading(true);
    try {
      await onAction?.();
    } finally {
      later(() => setLoading(false), 700);
    }
  };
  return (
    <button type="button" className={cx("umx-button", loading && "is-loading")} aria-busy={loading} onClick={click}>
      {loading && <span className="umx-spin-dot" aria-hidden="true" />}
      <span>{loading ? loadingLabel : label}</span>
      {!loading && <span aria-hidden="true">→</span>}
    </button>
  );
}

/* ───────── 11 · Filter Chips ───────── */
export interface FilterChipsProps {
  options?: string[];
  initial?: string[];
  label?: string;
  onChange?: (selected: string[]) => void;
}
export function FilterChips({ options = ["Alger", "Bouira", "Oran", "Blida", "CDI", "Stage"], initial = [], label = "Filtres", onChange }: FilterChipsProps) {
  const [selected, setSelected] = useState<string[]>(initial);
  const toggle = (opt: string) => {
    const next = selected.includes(opt) ? selected.filter((x) => x !== opt) : [...selected, opt];
    setSelected(next);
    onChange?.(next);
  };
  return (
    <div className="umx-chips" role="group" aria-label={label}>
      {options.map((opt) => (
        <button key={opt} type="button" aria-pressed={selected.includes(opt)} className={cx("umx-chip", selected.includes(opt) && "is-active")} onClick={() => toggle(opt)}>
          {opt}
        </button>
      ))}
    </div>
  );
}

/* ───────── 13 · Email Field ───────── */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (value: string): boolean => EMAIL_RE.test(value.trim());
export interface EmailFieldProps {
  label?: string;
  onValidChange?: (email: string, valid: boolean) => void;
}
export function EmailField({ label = "Adresse e-mail", onValidChange }: EmailFieldProps) {
  const id = useId();
  const [email, setEmail] = useState("");
  const dirty = email.length > 0;
  const valid = isEmail(email);
  return (
    <div className="umx-field">
      <label htmlFor={id}>{label}</label>
      <div className={cx("umx-field-box", dirty && (valid ? "is-valid" : "is-invalid"))}>
        <input
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          placeholder="nom@exemple.dz"
          aria-invalid={dirty && !valid}
          aria-describedby={id + "-hint"}
          onChange={(e) => { setEmail(e.target.value); onValidChange?.(e.target.value, isEmail(e.target.value)); }}
        />
        {dirty && <span aria-hidden="true">{valid ? "✓" : "!"}</span>}
      </div>
      <small id={id + "-hint"} role="status">{dirty ? (valid ? "Adresse valide" : "Format attendu : nom@domaine.dz") : ""}</small>
    </div>
  );
}

/* ───────── 17 · Checkbox ───────── */
export interface AnimatedCheckboxProps {
  label: string;
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
}
export function AnimatedCheckbox({ label, defaultChecked = false, onChange }: AnimatedCheckboxProps) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <button type="button" role="checkbox" aria-checked={checked} className={cx("umx-checkbox", checked && "is-checked")} onClick={() => { setChecked(!checked); onChange?.(!checked); }}>
      <span className="umx-checkbox-box" aria-hidden="true">
        <svg viewBox="0 0 14 14" width="13" height="13" fill="none">
          <path d="M3 7.5 5.8 10.2 11.2 4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="18" strokeDashoffset={checked ? 0 : 18} />
        </svg>
      </span>
      <span>{label}</span>
    </button>
  );
}

/* ───────── 18 · Range Slider (double borne) ───────── */
export interface RangeSliderProps {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
  initialRange?: [number, number];
  gap?: number;
  onChange?: (range: [number, number]) => void;
}
export function RangeSlider({ min = 0, max = 200000, step = 5000, unit = "DA", initialRange = [40000, 120000], gap = 5000, onChange }: RangeSliderProps) {
  const [low, setLow] = useState(initialRange[0]);
  const [high, setHigh] = useState(initialRange[1]);
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  const fmt = (v: number) => v.toLocaleString("fr-FR") + " " + unit;
  return (
    <div className="umx-range">
      <div className="umx-range-values"><span>{fmt(low)}</span><span>{fmt(high)}</span></div>
      <div className="umx-range-track">
        <div className="umx-range-bar" />
        <div className="umx-range-fill" style={{ left: pct(low) + "%", width: pct(high) - pct(low) + "%" }} />
        <input type="range" aria-label="Valeur minimale" min={min} max={max} step={step} value={low}
          onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = Math.min(Number(e.target.value), high - gap); setLow(v); onChange?.([v, high]); }} />
        <input type="range" aria-label="Valeur maximale" min={min} max={max} step={step} value={high}
          onChange={(e: ChangeEvent<HTMLInputElement>) => { const v = Math.max(Number(e.target.value), low + gap); setHigh(v); onChange?.([low, v]); }} />
      </div>
    </div>
  );
}

/* ───────── 22 · OTP ───────── */
export interface OtpInputProps {
  length?: number;
  onComplete?: (code: string) => void;
}
export function OtpInput({ length = 6, onComplete }: OtpInputProps) {
  const [digits, setDigits] = useState<string[]>(() => Array(length).fill(""));
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const commit = (next: string[], focus: number) => {
    setDigits(next);
    refs.current[Math.min(length - 1, Math.max(0, focus))]?.focus();
    if (next.every(Boolean)) onComplete?.(next.join(""));
  };
  const fill = (start: number, raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, length - start);
    if (!clean) return;
    const next = [...digits];
    clean.split("").forEach((ch, i) => { next[start + i] = ch; });
    commit(next, start + clean.length);
  };
  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      const next = [...digits];
      next[i - 1] = "";
      commit(next, i - 1);
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < length - 1) refs.current[i + 1]?.focus();
  };
  const onPaste = (i: number, e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(i, e.clipboardData.getData("text"));
  };
  return (
    <div className="umx-otp" role="group" aria-label="Code à usage unique">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={d}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={1}
          aria-label={`Chiffre ${i + 1} sur ${length}`}
          className={cx(d && "is-filled")}
          onChange={(e) => {
            if (!e.target.value) { const next = [...digits]; next[i] = ""; setDigits(next); } else fill(i, e.target.value);
          }}
          onKeyDown={(e) => onKey(i, e)}
          onPaste={(e) => onPaste(i, e)}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}

/* ───────── 25 · Password ───────── */
export function scorePassword(pwd: string): 0 | 1 | 2 | 3 | 4 {
  let score = 0;
  if (pwd.length >= 8) score++;
  if (pwd.length >= 12) score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd) && /\d/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  return score as 0 | 1 | 2 | 3 | 4;
}
const STRENGTH_LABELS = ["Trop court", "Faible", "Moyen", "Bon", "Fort"];
export interface PasswordFieldProps {
  label?: string;
  showMeter?: boolean;
  onChange?: (value: string, strength: number) => void;
}
export function PasswordField({ label = "Mot de passe", showMeter = true, onChange }: PasswordFieldProps) {
  const id = useId();
  const [pwd, setPwd] = useState("");
  const [visible, setVisible] = useState(false);
  const strength = scorePassword(pwd);
  return (
    <div className="umx-field">
      <label htmlFor={id}>{label}</label>
      <div className="umx-field-box">
        <input id={id} type={visible ? "text" : "password"} autoComplete="new-password" value={pwd}
          onChange={(e) => { setPwd(e.target.value); onChange?.(e.target.value, scorePassword(e.target.value)); }} />
        <button type="button" className="umx-link" aria-pressed={visible} onClick={() => setVisible(!visible)}>{visible ? "Cacher" : "Voir"}</button>
      </div>
      {showMeter && (
        <>
          <div className={cx("umx-meter", "level-" + strength)} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => <span key={i} className={cx(i < strength && "on")} />)}
          </div>
          <small role="status">{pwd ? STRENGTH_LABELS[strength] : ""}</small>
        </>
      )}
    </div>
  );
}

/* ───────── 27 · Radio ───────── */
export interface RadioOption { id: string; label: string; hint?: string }
export interface RadioGroupProps {
  options?: RadioOption[];
  initial?: string;
  label?: string;
  onChange?: (id: string) => void;
}
const DEFAULT_RADIO: RadioOption[] = [
  { id: "stage", label: "Stage", hint: "1 à 6 mois" },
  { id: "cdd", label: "CDD", hint: "Durée déterminée" },
  { id: "cdi", label: "CDI", hint: "Durée indéterminée" },
];
export function RadioGroup({ options = DEFAULT_RADIO, initial, label = "Type de contrat", onChange }: RadioGroupProps) {
  const [selected, setSelected] = useState(initial ?? options[0].id);
  const pick = (id: string) => { setSelected(id); onChange?.(id); };
  const onKey = (i: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); pick(options[(i + 1) % options.length].id); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); pick(options[(i - 1 + options.length) % options.length].id); }
  };
  return (
    <div role="radiogroup" aria-label={label} className="umx-radios">
      {options.map((opt, i) => {
        const active = selected === opt.id;
        return (
          <button key={opt.id} type="button" role="radio" aria-checked={active} tabIndex={active ? 0 : -1} className={cx("umx-radio", active && "is-active")} onClick={() => pick(opt.id)} onKeyDown={(e) => onKey(i, e)}>
            <span className="umx-radio-dot" aria-hidden="true"><i /></span>
            <span>{opt.label}{opt.hint && <small>{opt.hint}</small>}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ───────── 32 · Dropdown ───────── */
export interface DropdownProps {
  options?: string[];
  label?: string;
  onSelect?: (value: string) => void;
}
export function DropdownMenu({ options = ["Toutes les wilayas", "Alger", "Bouira", "Blida", "Oran", "Tizi Ouzou"], label = "Wilaya", onSelect }: DropdownProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(options[0]);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const choose = (opt: string) => { setSelected(opt); setOpen(false); onSelect?.(opt); };
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(options.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if ((e.key === "Enter" || e.key === " ") && open) { e.preventDefault(); choose(options[active]); }
  };
  return (
    <div className="umx-dropdown" ref={root} onKeyDown={onKey}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-controls={id} aria-label={label + " : " + selected} className="umx-dropdown-btn" onClick={() => setOpen(!open)}>
        <span>{selected}</span>
        <span className="umx-chevron" aria-hidden="true">▾</span>
      </button>
      {open && (
        <ul id={id} role="listbox" aria-label={label}>
          {options.map((opt, i) => (
            <li key={opt} role="option" aria-selected={opt === selected} className={cx(i === active && "is-active", opt === selected && "is-selected")} onMouseEnter={() => setActive(i)} onClick={() => choose(opt)}>{opt}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ───────── 02 · Day Picker ───────── */
export interface DayItem { label: string; date: number }
export interface DayPickerProps {
  days?: DayItem[];
  initialDate?: number;
  onSelect?: (day: DayItem) => void;
}
const DEFAULT_DAYS: DayItem[] = [
  { label: "Dim", date: 14 }, { label: "Lun", date: 15 }, { label: "Mar", date: 16 }, { label: "Mer", date: 17 }, { label: "Jeu", date: 18 },
];
export function DayPicker({ days = DEFAULT_DAYS, initialDate, onSelect }: DayPickerProps) {
  const [selected, setSelected] = useState(initialDate ?? days[0].date);
  return (
    <div className="umx-days" role="group" aria-label="Choisir un jour d'entretien">
      {days.map((day) => (
        <button key={day.date} type="button" aria-pressed={day.date === selected} className={cx(day.date === selected && "is-active")} onClick={() => { setSelected(day.date); onSelect?.(day); }}>
          <small>{day.label}</small><b>{day.date}</b>
        </button>
      ))}
    </div>
  );
}

/* ───────── V2-03 · Segmented ───────── */
export interface SegmentedControlProps {
  segments?: string[];
  initial?: number;
  label?: string;
  onChange?: (segment: string, index: number) => void;
}
export function SegmentedControl({ segments = ["Jour", "Semaine", "Mois"], initial = 0, label = "Période", onChange }: SegmentedControlProps) {
  const [index, setIndex] = useState(initial);
  return (
    <div className="umx-segmented" role="group" aria-label={label} style={{ ["--n" as string]: segments.length, ["--i" as string]: index }}>
      <span className="umx-segmented-pill" aria-hidden="true" />
      {segments.map((seg, i) => (
        <button key={seg} type="button" aria-pressed={i === index} onClick={() => { setIndex(i); onChange?.(seg, i); }}>{seg}</button>
      ))}
    </div>
  );
}

/* ───────── V2-30 · Quantity ───────── */
export interface QuantityStepperProps {
  initial?: number;
  min?: number;
  max?: number;
  label?: string;
  unit?: string;
  onChange?: (value: number) => void;
}
export function QuantityStepper({ initial = 3, min = 1, max = 20, label = "Postes à pourvoir", unit = "", onChange }: QuantityStepperProps) {
  const [qty, setQty] = useState(initial);
  const set = (v: number) => { const n = clamp(v, min, max); setQty(n); onChange?.(n); };
  return (
    <div className="umx-qty" role="group" aria-label={label}>
      <button type="button" aria-label="Diminuer" disabled={qty <= min} onClick={() => set(qty - 1)}>−</button>
      <output aria-live="polite">{qty}{unit}</output>
      <button type="button" aria-label="Augmenter" disabled={qty >= max} onClick={() => set(qty + 1)}>+</button>
    </div>
  );
}

/* ───────── V2-32 · Plain Picker (molette) ───────── */
export interface PlainPickerProps {
  options?: string[];
  initial?: number;
  label?: string;
  onChange?: (value: string) => void;
}
export function PlainPicker({ options = ["08:00", "09:00", "10:00", "11:00", "14:00", "15:00"], initial = 2, label = "Heure", onChange }: PlainPickerProps) {
  const [index, setIndex] = useState(initial);
  const set = (i: number) => { const n = clamp(i, 0, options.length - 1); setIndex(n); onChange?.(options[n]); };
  const startY = useRef<number | null>(null);
  return (
    <div
      className="umx-picker"
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={"umx-pick-" + index}
      onWheel={(e) => { set(index + (e.deltaY > 0 ? 1 : -1)); }}
      onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); set(index + 1); } else if (e.key === "ArrowUp") { e.preventDefault(); set(index - 1); } }}
      onPointerDown={(e) => { startY.current = e.clientY; }}
      onPointerUp={(e) => { if (startY.current !== null) { const d = e.clientY - startY.current; if (Math.abs(d) > 14) set(index + (d < 0 ? 1 : -1)); startY.current = null; } }}
    >
      <div className="umx-picker-band" aria-hidden="true" />
      {options.map((opt, i) => {
        const diff = i - index;
        if (Math.abs(diff) > 1) return null;
        return (
          <button key={opt} id={"umx-pick-" + i} type="button" role="option" aria-selected={diff === 0} tabIndex={-1} className={cx(diff === 0 && "is-center")} onClick={() => set(i)}>{opt}</button>
        );
      })}
    </div>
  );
}

/* ───────── V2-07 · Upload (PDF privé, 2 Mo max) ───────── */
export interface UploadButtonProps {
  accept?: string;
  maxBytes?: number;
  label?: string;
  onFile?: (file: File) => void;
}
export function UploadButton({ accept = "application/pdf", maxBytes = 2 * 1024 * 1024, label = "Déposer mon CV (PDF)", onFile }: UploadButtonProps) {
  const [status, setStatus] = useState<"idle" | "uploading" | "done" | "error">("idle");
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const later = useTimeouts();
  useTicker(() => {
    setProgress((p) => {
      const next = Math.min(100, p + 10);
      if (next >= 100) { setStatus("done"); later(() => setStatus("idle"), 2000); }
      return next;
    });
  }, 110, status === "uploading");
  const choose = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.type !== accept) { setStatus("error"); setMessage("Format refusé : PDF uniquement."); return; }
    if (file.size > maxBytes) { setStatus("error"); setMessage("Fichier trop lourd : 2 Mo maximum."); return; }
    setMessage(file.name);
    setProgress(0);
    setStatus("uploading");
    onFile?.(file);
  };
  return (
    <div className="umx-upload">
      <input ref={input} type="file" accept={accept} hidden onChange={choose} />
      <button type="button" className={cx("umx-upload-btn", "is-" + status)} disabled={status === "uploading"} onClick={() => input.current?.click()} aria-live="polite">
        {status === "uploading" && <span className="umx-upload-fill" style={{ width: progress + "%" }} />}
        <span>
          {status === "idle" && "↑ " + label}
          {status === "uploading" && `Envoi ${progress}%`}
          {status === "done" && "✓ Document ajouté"}
          {status === "error" && "Réessayer"}
        </span>
      </button>
      <small role={status === "error" ? "alert" : "status"}>{message}</small>
    </div>
  );
}

/** Petit utilitaire pour afficher un groupe étiqueté dans les vitrines. */
export function Labeled({ title, children }: { title: string; children: ReactNode }) {
  return <div className="umx-labeled"><span>{title}</span>{children}</div>;
}
