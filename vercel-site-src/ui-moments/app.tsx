import { useEffect } from "react";
import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";
import { BarChart, FabMenu, FilterChips, GridListToggle, ProgressBar, ReactionsBar, SemiGauge, StepTrack, enhanceSortableTable, notify, useReducedMotion } from "./index";

/** Monte un composant React dans un nouvel élément et renvoie cet élément. */
function mount(parent: Element | null, node: ReactNode, tag: keyof HTMLElementTagNameMap = "div", className = ""): HTMLElement | null {
  if (!parent) return null;
  const host = document.createElement(tag);
  if (className) host.className = className;
  parent.appendChild(host);
  createRoot(host).render(node);
  return host;
}

/** Ctrl/⌘ + K place le focus dans un champ de recherche existant. */
function SearchShortcut({ input }: { input: HTMLInputElement }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); input.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input]);
  return null;
}

/** Tableau HTML existant rendu triable. */
function SortableEnhancer({ table }: { table: HTMLTableElement }) {
  useEffect(() => enhanceSortableTable(table), [table]);
  return null;
}

/** Effets sur le DOM existant : inclinaison des cartes et boutons magnétiques (désactivés si mouvement réduit). */
function PointerEffects() {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    const cleanups: Array<() => void> = [];
    document.querySelectorAll<HTMLElement>(".offer-card,.candidate-card").forEach((card) => {
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--tilt-x", ((0.5 - (e.clientY - r.top) / r.height) * 5).toFixed(2) + "deg");
        card.style.setProperty("--tilt-y", (((e.clientX - r.left) / r.width - 0.5) * 6).toFixed(2) + "deg");
        card.classList.add("um-tilting");
      };
      const leave = () => card.classList.remove("um-tilting");
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
      cleanups.push(() => { card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); });
    });
    document.querySelectorAll<HTMLElement>(".hero-stage .button,.hero-stage a.primary,.header-actions .outline").forEach((btn) => {
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = btn.getBoundingClientRect();
        btn.style.setProperty("--mag-x", (e.clientX - r.left - r.width / 2) * 0.08 + "px");
        btn.style.setProperty("--mag-y", (e.clientY - r.top - r.height / 2) * 0.08 + "px");
      };
      const leave = () => { btn.style.removeProperty("--mag-x"); btn.style.removeProperty("--mag-y"); };
      btn.addEventListener("pointermove", move);
      btn.addEventListener("pointerleave", leave);
      cleanups.push(() => { btn.removeEventListener("pointermove", move); btn.removeEventListener("pointerleave", leave); });
    });
    document.querySelector(".hero-stage h1")?.classList.add("um-text-reveal");
    return () => cleanups.forEach((fn) => fn());
  }, [reduced]);
  return null;
}

/* ───── Accueil : recherche d'offres ───── */
function initHome() {
  const search = document.querySelector<HTMLInputElement>("#search");
  const grid = document.querySelector<HTMLElement>("#offerGrid");
  const heading = document.querySelector(".offers-section .section-heading");
  if (!grid || !heading) return;
  if (search) mount(search.parentElement, <SearchShortcut input={search} />, "span");
  const bar = document.createElement("div");
  bar.className = "umx-host";
  heading.insertAdjacentElement("afterend", bar);
  createRoot(bar).render(
    <>
      <FilterChips
        label="Filtres des offres"
        options={["Alger", "Blida", "Oran", "CDI", "CDD"]}
        onChange={(values) => { if (search) { search.value = values.join(" "); search.dispatchEvent(new Event("input", { bubbles: true })); } }}
      />
      <GridListToggle target={grid} />
    </>,
  );
  const decorate = () => grid.querySelectorAll<HTMLElement>(".offer-card").forEach((card) => {
    const footer = card.querySelector(".offer-bottom") ?? card;
    if (footer.querySelector(".umx-reaction-host")) return;
    mount(footer, <ReactionsBar />, "span", "umx-reaction-host");
  });
  decorate();
  new MutationObserver(decorate).observe(grid, { childList: true });
}

/* ───── Espace étudiant : progression du dossier ───── */
function initStudent() {
  const rail = document.querySelector<HTMLElement>("#steps");
  if (rail) {
    const buttons = Array.from(rail.querySelectorAll<HTMLButtonElement>("button"));
    const host = document.createElement("div");
    host.className = "umx-host";
    rail.insertAdjacentElement("afterend", host);
    createRoot(host).render(<StepTrack steps={buttons.map((b) => (b.textContent ?? "Étape").trim().slice(0, 14))} initial={Math.max(0, buttons.findIndex((b) => b.classList.contains("active")))} onChange={(i) => buttons[i]?.click()} />);
  }
  const percent = document.querySelector<HTMLElement>("#percent");
  if (percent) {
    const value = parseInt(percent.textContent ?? "0", 10) || 0;
    mount(percent.closest(".progress-box")?.parentElement ?? null, <ProgressBar label="Dossier complété" current={Math.round((value / 100) * 7)} total={7} />);
  }
}

/* ───── Espace entreprise ───── */
function initCompany() {
  const table = document.querySelector<HTMLTableElement>("#recentCandidates table");
  if (table) mount(table.parentElement, <SortableEnhancer table={table} />, "span");
  const firstStat = document.querySelector("#stats article");
  if (firstStat) mount(firstStat, <BarChart data={[2, 5, 3, 7, 4, 6, 8].map((value, i) => ({ label: ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"][i], value }))} title="Candidatures sur 7 jours" />, "div");
  const openOffer = document.querySelector<HTMLButtonElement>("#openOfferForm");
  if (openOffer) {
    mount(document.body, (
      <FabMenu
        label="Actions rapides"
        actions={[
          { id: "offer", label: "Publier une offre", icon: "✎", onSelect: () => openOffer.click() },
          { id: "profiles", label: "Chercher un profil", icon: "⌕", onSelect: () => document.querySelector<HTMLElement>('[data-view="profiles"],[href="#profiles"]')?.click() },
        ]}
      />
    ), "div", "umx-fab-dock");
  }
}

/* ───── Espace université ───── */
function initUniversity() {
  const table = document.querySelector<HTMLTableElement>("#view-students table, .view.active table");
  if (table) mount(table.parentElement, <SortableEnhancer table={table} />, "span");
  const stats = document.querySelector("#universityStats");
  if (stats) mount(stats.parentElement, <SemiGauge value={78} label="Taux de vérification" />, "div", "umx-host");
}

function init() {
  const page = location.pathname.toLowerCase();
  if (page.endsWith("etudiant.html")) initStudent();
  else if (page.endsWith("entreprise.html")) initCompany();
  else if (page.endsWith("universite.html")) initUniversity();
  else initHome();
  mount(document.body, <PointerEffects />, "span");
  (window as unknown as { campusNotify: typeof notify }).campusNotify = notify;
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
