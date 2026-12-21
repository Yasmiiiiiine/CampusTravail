import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import { cx, useTimeouts } from "./shared";

/* ───────── V1-05 · Reactions ───────── */
export interface ReactionItem { emoji: string; label: string; count: number; reacted: boolean }
export function ReactionsBar({ initial, onChange }: { initial?: ReactionItem[]; onChange?: (items: ReactionItem[]) => void }) {
  const [items, setItems] = useState<ReactionItem[]>(
    initial ?? [
      { emoji: "👍", label: "Utile", count: 12, reacted: false },
      { emoji: "🔥", label: "Intéressant", count: 7, reacted: true },
      { emoji: "👏", label: "Bravo", count: 4, reacted: false },
    ],
  );
  const toggle = (index: number) => {
    const next = items.map((it, i) => (i === index ? { ...it, reacted: !it.reacted, count: it.count + (it.reacted ? -1 : 1) } : it));
    setItems(next);
    onChange?.(next);
  };
  return (
    <div className="umx-reactions" role="group" aria-label="Réactions">
      {items.map((it, i) => (
        <button key={it.label} type="button" aria-pressed={it.reacted} aria-label={`${it.label} (${it.count})`} className={cx(it.reacted && "is-active")} onClick={() => toggle(i)}>
          <span aria-hidden="true">{it.emoji}</span><span>{it.count}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── V1-30 · Follow ───────── */
export function FollowCard({ name = "TechAlger Solutions", handle = "Alger · Informatique", followers = 1420, onToggle }: { name?: string; handle?: string; followers?: number; onToggle?: (following: boolean) => void }) {
  const [following, setFollowing] = useState(false);
  return (
    <div className="umx-follow">
      <div><strong>{name}</strong><small>{handle} · {(followers + (following ? 1 : 0)).toLocaleString("fr-FR")} abonnés</small></div>
      <button type="button" aria-pressed={following} className={cx(following && "is-on")} onClick={() => { setFollowing(!following); onToggle?.(!following); }}>
        {following ? "Suivie" : "Suivre"}
      </button>
    </div>
  );
}

/* ───────── V2-02 · Like ───────── */
export function LikeButton({ initialCount = 128, label = "J'aime" }: { initialCount?: number; label?: string }) {
  const [liked, setLiked] = useState(false);
  const [pop, setPop] = useState(false);
  const later = useTimeouts();
  return (
    <button type="button" aria-pressed={liked} aria-label={`${label} (${initialCount + (liked ? 1 : 0)})`} className={cx("umx-like", liked && "is-liked")} onClick={() => { setLiked(!liked); setPop(true); later(() => setPop(false), 260); }}>
      <span className={cx("umx-like-heart", pop && "is-pop")} aria-hidden="true">{liked ? "♥" : "♡"}</span>
      <span>{initialCount + (liked ? 1 : 0)}</span>
    </button>
  );
}

/* ───────── V2-08 · Star Rating ───────── */
const STAR_LABELS = ["", "Insuffisant", "Moyen", "Bien", "Très bien", "Excellent"];
export function StarRating({ initial = 4, label = "Votre évaluation", onChange }: { initial?: number; label?: string; onChange?: (rating: number) => void }) {
  const [rating, setRating] = useState(initial);
  const [hover, setHover] = useState(0);
  const shown = hover || rating;
  const set = (n: number) => { const v = Math.min(5, Math.max(1, n)); setRating(v); onChange?.(v); };
  return (
    <div className="umx-stars">
      <div role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={n === rating} aria-label={`${n} sur 5`} tabIndex={n === rating ? 0 : -1} className={cx(n <= shown && "is-on", hover === n && "is-hover")}
            onMouseEnter={() => setHover(n)} onFocus={() => setHover(0)} onClick={() => set(n)}
            onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); set(rating + 1); } if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); set(rating - 1); } }}>★</button>
        ))}
      </div>
      <small aria-live="polite">{shown}/5 · {STAR_LABELS[shown]}</small>
    </div>
  );
}

/* ───────── V2-14 · Stories ───────── */
export interface StoryUser { id: string; initials: string; name: string; seen: boolean }
export function StoriesStrip({ initial, onOpen }: { initial?: StoryUser[]; onOpen?: (user: StoryUser) => void }) {
  const [users, setUsers] = useState<StoryUser[]>(initial ?? [
    { id: "1", initials: "TA", name: "TechAlger", seen: false },
    { id: "2", initials: "SN", name: "Sonelgaz", seen: false },
    { id: "3", initials: "AM", name: "Akli Mohand Oulhadj", seen: true },
  ]);
  return (
    <div className="umx-stories" role="list" aria-label="Actualités des partenaires">
      {users.map((u) => (
        <button key={u.id} type="button" role="listitem" className={cx(u.seen && "is-seen")} aria-label={`${u.name}${u.seen ? " (vue)" : " (nouveau)"}`}
          onClick={() => { setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, seen: true } : x))); onOpen?.(u); }}>
          <span>{u.initials}</span>
        </button>
      ))}
    </div>
  );
}

/* ───────── V2-17 · Message ───────── */
export function MessageBubbleSender({ initial = ["Bonjour, votre candidature a retenu notre attention."], onSend }: { initial?: string[]; onSend?: (text: string) => void }) {
  const [text, setText] = useState("");
  const [messages, setMessages] = useState<Array<{ text: string; mine: boolean }>>(() => initial.map((t) => ({ text: t, mine: false })));
  const log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [messages]);
  const send = (e: FormEvent) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setMessages((m) => [...m.slice(-4), { text: value, mine: true }]);
    onSend?.(value);
    setText("");
  };
  return (
    <div className="umx-chat">
      <div className="umx-chat-log" ref={log} role="log" aria-live="polite" aria-label="Conversation">
        {messages.map((m, i) => <div key={i + m.text} className={cx("umx-bubble", m.mine ? "out" : "in")}>{m.text}</div>)}
      </div>
      <form onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre message…" aria-label="Votre message" />
        <button type="submit" aria-label="Envoyer" disabled={!text.trim()}>↑</button>
      </form>
    </div>
  );
}

/* ───────── V2-22 · Cart Badge → badge de compteur (notifications, candidatures) ───────── */
export function CountBadgeButton({ icon = "🔔", initial = 2, label = "Notifications", onClick }: { icon?: string; initial?: number; label?: string; onClick?: (count: number) => void }) {
  const [count, setCount] = useState(initial);
  const [bump, setBump] = useState(false);
  const later = useTimeouts();
  return (
    <button type="button" className="umx-badge-btn" aria-label={`${label} (${count})`} onClick={() => { const n = count + 1; setCount(n); setBump(true); later(() => setBump(false), 260); onClick?.(n); }}>
      <span aria-hidden="true">{icon}</span>
      <i className={cx(bump && "is-bump")} aria-hidden="true">{count}</i>
    </button>
  );
}

/* ───────── V2-24 · Swipe Actions ───────── */
export function SwipeActionRow({ title = "Candidature · Développeur Java Junior", onArchive, onDelete }: { title?: string; onArchive?: () => void; onDelete?: () => void }) {
  const [offset, setOffset] = useState(0);
  const start = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const opened = offset <= -92;
  return (
    <div className="umx-swipe" role="group" aria-label={title}>
      <div className="umx-swipe-actions">
        <button type="button" tabIndex={opened ? 0 : -1} className="is-blue" onClick={() => { onArchive?.(); setOffset(0); }}>Archiver</button>
        <button type="button" tabIndex={opened ? 0 : -1} className="is-red" onClick={() => { onDelete?.(); setOffset(0); }}>Retirer</button>
      </div>
      <div
        className="umx-swipe-row"
        style={{ transform: `translateX(${offset}px)`, transition: dragging ? "none" : undefined }}
        onPointerDown={(e) => { start.current = e.clientX - offset; setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (start.current !== null) setOffset(Math.min(0, Math.max(-92, e.clientX - start.current))); }}
        onPointerUp={() => { start.current = null; setDragging(false); setOffset((x) => (x < -42 ? -92 : 0)); }}
        onPointerCancel={() => { start.current = null; setDragging(false); setOffset(0); }}
      >
        <span>{title}</span>
        <button type="button" className="umx-swipe-more" aria-expanded={opened} aria-label="Afficher les actions" onPointerDown={(e) => e.stopPropagation()} onClick={() => setOffset(opened ? 0 : -92)}>⋯</button>
      </div>
    </div>
  );
}

/* ───────── V1-28 · Sort Table ───────── */
interface SortRow { name: string; score: number }
export function SortableTable({ rows = [{ name: "Motion", score: 94 }, { name: "Shader", score: 81 }, { name: "Layout", score: 98 }], labels = ["Compétence", "Score"] }: { rows?: SortRow[]; labels?: [string, string] }) {
  const [key, setKey] = useState<keyof SortRow>("score");
  const [asc, setAsc] = useState(false);
  const sorted = useMemo(() => [...rows].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * (asc ? 1 : -1)), [rows, key, asc]);
  const toggle = (k: keyof SortRow) => { if (k === key) setAsc(!asc); else { setKey(k); setAsc(true); } };
  const aria = (k: keyof SortRow) => (k === key ? (asc ? "ascending" : "descending") : "none");
  return (
    <table className="umx-table">
      <thead>
        <tr>
          {(["name", "score"] as const).map((k, i) => (
            <th key={k} scope="col" aria-sort={aria(k)} className={i === 1 ? "num" : ""}>
              <button type="button" onClick={() => toggle(k)}>{labels[i]} <span aria-hidden="true">{k === key ? (asc ? "↑" : "↓") : "↕"}</span></button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{sorted.map((r) => <tr key={r.name}><td>{r.name}</td><td className="num">{r.score}</td></tr>)}</tbody>
    </table>
  );
}

/** Rend triable un `<table>` HTML existant (clic ou clavier sur l'en-tête). Retourne une fonction de nettoyage. */
export function enhanceSortableTable(table: HTMLTableElement): () => void {
  const headers = Array.from(table.querySelectorAll<HTMLTableCellElement>("thead th"));
  const cleanups = headers.map((th, index) => {
    th.classList.add("umx-sortable");
    th.tabIndex = 0;
    th.setAttribute("role", "columnheader");
    const sort = () => {
      const body = table.tBodies[0];
      if (!body) return;
      const asc = th.getAttribute("aria-sort") !== "ascending";
      headers.forEach((h) => h.removeAttribute("aria-sort"));
      th.setAttribute("aria-sort", asc ? "ascending" : "descending");
      Array.from(body.rows)
        .sort((a, b) => (a.cells[index]?.textContent ?? "").localeCompare(b.cells[index]?.textContent ?? "", "fr", { numeric: true }) * (asc ? 1 : -1))
        .forEach((row) => body.appendChild(row));
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sort(); } };
    th.addEventListener("click", sort);
    th.addEventListener("keydown", key);
    return () => { th.removeEventListener("click", sort); th.removeEventListener("keydown", key); th.classList.remove("umx-sortable"); };
  });
  return () => cleanups.forEach((fn) => fn());
}
