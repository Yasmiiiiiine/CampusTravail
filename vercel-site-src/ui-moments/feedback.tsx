import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { clamp, cx, useReducedMotion, useTicker, useTimeouts } from "./shared";

/* ───────── V1-09 · Progress ───────── */
export interface ProgressBarProps {
  label?: string;
  current: number;
  total: number;
}
export function ProgressBar({ label = "Dossier complété", current, total }: ProgressBarProps) {
  const pct = clamp((current / Math.max(1, total)) * 100);
  return (
    <div className="umx-progress">
      <div className="umx-progress-head"><span>{label}</span><b>{current} sur {total}</b></div>
      <div className="umx-progress-bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={current}>
        <span style={{ width: pct + "%" }} />
      </div>
    </div>
  );
}

/* ───────── V1-14 · Spinner ───────── */
export function RadialSpinner({ label = "Chargement" }: { label?: string }) {
  return (
    <div className="umx-spinner" role="status" aria-label={label}>
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i} style={{ ["--a" as string]: i * 30 + "deg", animationDelay: `${-(960 / 12) * (12 - i)}ms` }} />
      ))}
    </div>
  );
}

/* ───────── V1-19 · Thinking ───────── */
export function ThinkingIndicator({ label = "Analyse de votre profil…" }: { label?: string }) {
  return (
    <div className="umx-thinking" role="status" aria-live="polite">
      <div className="umx-shimmer-text">{label}</div>
      {[100, 78, 56].map((w, i) => <span key={w} style={{ width: w + "%", opacity: 0.7 - i * 0.15 }} />)}
    </div>
  );
}

/* ───────── V1-08 · Dialog ───────── */
export interface DialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}
export function DialogModal({ open, title, description, confirmLabel = "Confirmer", cancelLabel = "Annuler", danger = true, onCancel, onConfirm }: DialogProps) {
  const id = useId();
  const cancelRef = useRef<HTMLButtonElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    previous.current = document.activeElement as HTMLElement | null;
    cancelRef.current?.focus();
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
      if (e.key === "Tab") {
        const focusables = document.querySelectorAll<HTMLElement>(`[data-umx-dialog="${id}"] button`);
        if (!focusables.length) return;
        const first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("keydown", onKey); previous.current?.focus(); };
  }, [open, id, onCancel]);
  if (!open) return null;
  return (
    <div className="umx-dialog-back" onPointerDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div role="alertdialog" aria-modal="true" aria-labelledby={id + "-t"} aria-describedby={id + "-d"} data-umx-dialog={id} className="umx-dialog">
        <h4 id={id + "-t"}>{title}</h4>
        {description && <p id={id + "-d"}>{description}</p>}
        <div className="umx-dialog-actions">
          <button ref={cancelRef} type="button" className="umx-btn-ghost" onClick={onCancel}>{cancelLabel}</button>
          <button type="button" className={cx("umx-btn-solid", danger && "is-danger")} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

/* ───────── V1-20 · Bottom Sheet ───────── */
export interface BottomSheetProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  children?: ReactNode;
}
export function BottomSheet({ open, title = "Options rapides", onClose, children }: BottomSheetProps) {
  const [dragY, setDragY] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <div className="umx-sheet-host">
      <div
        className={cx("umx-sheet", open && "is-open")}
        role="dialog"
        aria-label={title}
        aria-hidden={!open}
        style={{ transform: open ? `translateY(${dragY}px)` : undefined, transition: start.current === null ? undefined : "none" }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("button, input, select, a, ul, [role='listbox'], [role='radio']")) return;
          start.current = e.clientY;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => { if (start.current !== null) setDragY(Math.max(0, e.clientY - start.current)); }}
        onPointerUp={() => { const far = dragY > 40; start.current = null; setDragY(0); if (far) onClose(); }}
        onPointerCancel={() => { start.current = null; setDragY(0); }}
      >
        <div className="umx-sheet-handle" aria-hidden="true" />
        <strong>{title}</strong>
        <div className="umx-sheet-body">{children ?? "Glissez vers le bas pour fermer"}</div>
        <button type="button" className="umx-btn-ghost" onClick={onClose}>Fermer</button>
      </div>
    </div>
  );
}

/* ───────── V1-21 · Signal ───────── */
export function SignalBars({ strength, label = "Qualité de la connexion" }: { strength: 0 | 1 | 2 | 3 | 4; label?: string }) {
  return (
    <div className="umx-signal" role="img" aria-label={`${label} : ${strength} sur 4`}>
      {[10, 17, 24, 32].map((h, i) => <span key={h} className={cx(i < strength && "on")} style={{ height: h, transitionDelay: i * 45 + "ms" }} />)}
    </div>
  );
}

/* ───────── V1-24 · Wi-Fi ───────── */
export function WifiStatus({ connected = true, searching = true }: { connected?: boolean; searching?: boolean }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(3);
  useTicker(() => setStep((s) => (s + 1) % 4), 420, searching && !reduced);
  const level = searching && !reduced ? step : connected ? 3 : 0;
  const on = (n: number) => (level >= n ? "on" : "");
  return (
    <svg className="umx-wifi" width="52" height="42" viewBox="0 0 52 42" fill="none" role="img" aria-label={connected ? "Connecté" : "Hors ligne"}>
      <path className={on(3)} d="M8 16C18 7 34 7 44 16" strokeWidth="3.5" strokeLinecap="round" />
      <path className={on(2)} d="M14 23C21 17 31 17 38 23" strokeWidth="3.5" strokeLinecap="round" />
      <path className={on(1)} d="M20 30C23.5 27 28.5 27 32 30" strokeWidth="3.5" strokeLinecap="round" />
      <circle className={on(1)} cx="26" cy="36" r="2.8" />
    </svg>
  );
}

/* ───────── V1-26 · Battery ───────── */
export function BatteryIndicator({ level, charging = false, label = "Niveau" }: { level: number; charging?: boolean; label?: string }) {
  const v = Math.round(clamp(level));
  const tone = v <= 20 ? "low" : v <= 50 ? "mid" : "high";
  return (
    <div className="umx-battery" role="img" aria-label={`${label} ${v}%${charging ? ", en charge" : ""}`}>
      <div className="umx-battery-body">
        <div className={cx("umx-battery-fill", tone)} style={{ width: v + "%" }} />
        <span>{v}%{charging ? " ⚡" : ""}</span>
      </div>
      <i aria-hidden="true" />
    </div>
  );
}

/* ───────── V1-29 · Typing ───────── */
export function TypingIndicator({ label = "Le recruteur écrit…" }: { label?: string }) {
  return (
    <div className="umx-typing" role="status" aria-label={label}>
      {[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: i * 150 + "ms" }} />)}
    </div>
  );
}

/* ───────── V1-31 · Sync ───────── */
export function SyncButton({ onSync }: { onSync?: () => void }) {
  const [state, setState] = useState<"idle" | "syncing" | "done">("idle");
  const later = useTimeouts();
  const trigger = () => {
    if (state === "syncing") return;
    setState("syncing");
    onSync?.();
    later(() => { setState("done"); later(() => setState("idle"), 1400); }, 1100);
  };
  return (
    <button type="button" className={cx("umx-sync", "is-" + state)} aria-busy={state === "syncing"} onClick={trigger}>
      <span className="umx-sync-icon" aria-hidden="true">{state === "done" ? "✓" : "↻"}</span>
      <span aria-live="polite">{state === "syncing" ? "Synchronisation…" : state === "done" ? "À jour" : "Synchroniser"}</span>
    </button>
  );
}

/* ───────── V1-34 · Cloud ───────── */
export function CloudSync({ label = "Sauvegarde en cours" }: { label?: string }) {
  const [uploading, setUploading] = useState(true);
  return (
    <button type="button" className={cx("umx-cloud", uploading && "is-up")} aria-pressed={uploading} aria-label={uploading ? label : "Sauvegardé"} onClick={() => setUploading(!uploading)}>
      <svg width="64" height="48" viewBox="0 0 64 48" fill="none" aria-hidden="true">
        <path d="M19 37H46C51.5 37 56 32.7 56 27.3C56 22.3 52.2 18.2 47.3 17.7C45.6 11.5 40 7 33.2 7C25.2 7 18.7 13.4 18.7 21.3C13.7 21.8 10 26 10 31C10 34.4 12.7 37 16 37H19Z" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <g className="umx-cloud-arrow">
          {uploading ? <path d="M32 32V20M32 20L27 25M32 20L37 25" stroke="var(--umx-accent)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M26 27l4 4 8-9" stroke="var(--umx-ok)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      </svg>
    </button>
  );
}

/* ───────── V2-15 · Toast ───────── */
export type ToastTone = "ok" | "info" | "error";
export function Toast({ visible, tone = "ok", children }: { visible: boolean; tone?: ToastTone; children: ReactNode }) {
  return <div role={tone === "error" ? "alert" : "status"} aria-live={tone === "error" ? "assertive" : "polite"} className={cx("umx-toast", "is-" + tone, visible && "is-visible")}>{children}</div>;
}
export function ToastDemo({ message = "Candidature envoyée", delay = 2400 }: { message?: string; delay?: number }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!visible) return;
    const id = window.setTimeout(() => setVisible(false), delay);
    return () => window.clearTimeout(id);
  }, [visible, delay]);
  return (
    <div className="umx-toast-demo">
      <button type="button" className="umx-btn-ghost" onClick={() => setVisible(true)}>Afficher la notification</button>
      <Toast visible={visible}>✓ {message}</Toast>
    </div>
  );
}

/** Notification impérative pour les pages HTML existantes (hors React) : `notify("Message")`. */
let toastEl: HTMLDivElement | null = null;
let toastTimer = 0;
export function notify(message: string, tone: ToastTone = "ok", ms = 2600): void {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "umx-toast umx-toast-global";
    document.body.appendChild(toastEl);
  }
  toastEl.setAttribute("role", tone === "error" ? "alert" : "status");
  toastEl.setAttribute("aria-live", tone === "error" ? "assertive" : "polite");
  toastEl.className = "umx-toast umx-toast-global is-" + tone;
  toastEl.textContent = message;
  requestAnimationFrame(() => toastEl?.classList.add("is-visible"));
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toastEl?.classList.remove("is-visible"), ms);
}

/* ───────── V2-19 · Skeleton ───────── */
export function SkeletonCard({ lines = 2 }: { lines?: number }) {
  return (
    <div className="umx-skeleton" role="status" aria-label="Chargement du contenu" aria-busy="true">
      <span className="umx-sk umx-sk-avatar" />
      <div>
        {Array.from({ length: lines }).map((_, i) => <span key={i} className="umx-sk umx-sk-line" style={{ width: Math.max(35, 88 - i * 30) + "%" }} />)}
      </div>
    </div>
  );
}

/* ───────── V2-31 · Pulse Dots ───────── */
export function PulseDots({ label = "Chargement" }: { label?: string }) {
  return (
    <div className="umx-pulse-dots" role="status" aria-label={label}>
      {[0, 1, 2].map((i) => <span key={i} style={{ animationDelay: i * 180 + "ms" }} />)}
    </div>
  );
}

/* ───────── V2-26 · Ring Dots ───────── */
export function RingDots({ count = 8, radius = 22, label = "Chargement" }: { count?: number; radius?: number; label?: string }) {
  const size = radius * 2 + 14;
  return (
    <div className="umx-ring-dots" role="status" aria-label={label} style={{ width: size, height: size }}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2;
        return <span key={i} style={{ left: radius + Math.cos(a) * radius, top: radius + Math.sin(a) * radius, animationDelay: (i * 1.2) / count + "s" }} />;
      })}
    </div>
  );
}

/* ───────── V2-13 · Face ID ───────── */
export function FaceIdScan({ onVerified }: { onVerified?: () => void }) {
  const [state, setState] = useState<"idle" | "scanning" | "verified">("idle");
  const later = useTimeouts();
  const start = () => {
    if (state !== "idle") return;
    setState("scanning");
    later(() => { setState("verified"); onVerified?.(); }, 1100);
    later(() => setState("idle"), 2600);
  };
  return (
    <button type="button" className={cx("umx-faceid", "is-" + state)} aria-label={state === "verified" ? "Identité vérifiée" : "Vérifier mon identité"} aria-busy={state === "scanning"} onClick={start}>
      {state === "scanning" && <span className="umx-faceid-line" aria-hidden="true" />}
      <span aria-hidden="true">{state === "verified" ? "✓" : "◡"}</span>
    </button>
  );
}
