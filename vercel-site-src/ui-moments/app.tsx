import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { ReactNode } from "react";
import * as UM from "./index";

/* ───────── Utilitaires de montage ───────── */
function mount(parent: Element | null, node: ReactNode, tag: keyof HTMLElementTagNameMap = "div", className = ""): HTMLElement | null {
  if (!parent) return null;
  const host = document.createElement(tag);
  if (className) host.className = className;
  parent.appendChild(host);
  createRoot(host).render(node);
  return host;
}
function mountAfter(ref: Element | null, node: ReactNode, className = "umx-host"): HTMLElement | null {
  if (!ref) return null;
  const host = document.createElement("div");
  host.className = className;
  ref.insertAdjacentElement("afterend", host);
  createRoot(host).render(node);
  return host;
}
/** Carte titrée, montée à la fin d'un conteneur (une seule fois grâce à `key`). */
function mountPanel(parent: Element | null, key: string, title: string, node: ReactNode, note?: string): void {
  if (!parent || parent.querySelector(`[data-umx-panel="${key}"]`)) return;
  const host = mount(parent, (
    <section className="umx-panel umx-extra">
      <h3>{title}{note && <small className="umx-note">{note}</small>}</h3>
      <div className="umx-stack">{node}</div>
    </section>
  ), "div");
  host?.setAttribute("data-umx-panel", key);
}
const $ = <T extends Element = HTMLElement>(sel: string): T | null => document.querySelector<T>(sel);
const page = location.pathname.toLowerCase();
const isPage = (name: string) => page.endsWith(name);

/* ───────── Éléments globaux ───────── */
function SearchShortcut({ input }: { input: HTMLInputElement }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); input.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [input]);
  return null;
}
function SortableEnhancer({ table }: { table: HTMLTableElement }) {
  useEffect(() => UM.enhanceSortableTable(table), [table]);
  return null;
}
function PointerEffects() {
  const reduced = UM.useReducedMotion();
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
    $(".hero-stage h1")?.classList.add("um-text-reveal");
    return () => cleanups.forEach((fn) => fn());
  }, [reduced]);
  return null;
}

/** Indicateur de chargement affiché brièvement quand on change de vue (Radar, Orbit, Ring Dots, Pulse Dots, Spinner, Breath Orb, Skeleton). */
type LoaderKind = "radar" | "orbit" | "ring" | "pulse" | "spinner" | "breath" | "skeleton";
const LOADER_BY_VIEW: Record<string, LoaderKind> = {
  "view-profiles": "radar", "view-dashboard": "skeleton", "view-offers": "ring", "view-applications": "pulse",
  "view-messages": "orbit", "view-settings": "breath", "view-verification": "spinner", "view-students": "pulse", "view-overview": "skeleton",
};
function LoaderOverlay() {
  const [kind, setKind] = useState<LoaderKind | null>(null);
  const reduced = UM.useReducedMotion();
  useEffect(() => {
    let timer = 0;
    const show = (k: LoaderKind, ms = 650) => { if (reduced) return; setKind(k); window.clearTimeout(timer); timer = window.setTimeout(() => setKind(null), ms); };
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const el = r.target as Element;
        if (el.classList.contains("view") && el.classList.contains("active")) show(LOADER_BY_VIEW[el.id] ?? "pulse");
      }
    });
    document.querySelectorAll(".view").forEach((v) => observer.observe(v, { attributes: true, attributeFilter: ["class"] }));
    const onStep = (e: Event) => { if ((e.target as Element).closest("#steps")) show("pulse", 450); };
    document.addEventListener("click", onStep);
    return () => { observer.disconnect(); document.removeEventListener("click", onStep); window.clearTimeout(timer); };
  }, [reduced]);
  if (!kind) return null;
  const label = { radar: "Recherche en cours", orbit: "Chargement", ring: "Chargement des offres", pulse: "Chargement", spinner: "Vérification", breath: "Chargement", skeleton: "Chargement des indicateurs" }[kind];
  return (
    <div className="umx-loader" role="status" aria-label={label}>
      <div>
        {kind === "radar" && <UM.RadarScan />}
        {kind === "orbit" && <UM.OrbitLoader />}
        {kind === "ring" && <UM.RingDots />}
        {kind === "pulse" && <UM.PulseDots />}
        {kind === "spinner" && <UM.RadialSpinner />}
        {kind === "breath" && <UM.BreathRings />}
        {kind === "skeleton" && <div style={{ width: 240 }}><UM.SkeletonCard lines={3} /></div>}
        <span>{label}…</span>
      </div>
    </div>
  );
}

/** Barre d'onglets fixe sur mobile : navigation entre les espaces. */
function MobileTabs() {
  const tabs = [
    { id: "index.html", label: "Accueil", icon: "⌂" },
    { id: "etudiant.html", label: "Étudiant", icon: "☺" },
    { id: "entreprise.html", label: "Entreprise", icon: "▤" },
    { id: "universite.html", label: "Université", icon: "✎" },
  ];
  const current = Math.max(0, tabs.findIndex((t) => isPage(t.id)));
  return <UM.TabBar tabs={tabs} initial={current} label="Espaces de la plateforme" onChange={(t) => { if (!isPage(t.id)) location.href = t.id; }} />;
}

/** Assistant profil (aperçu local) : dictée + analyse. */
function AssistantPreview() {
  const [listening, setListening] = useState(false);
  const [phase, setPhase] = useState<"idle" | "thinking" | "done">("idle");
  const later = UM.useTimeouts();
  const analyse = () => { setPhase("thinking"); later(() => { setPhase("done"); UM.notify("Analyse terminée (aperçu)", "info"); }, 1800); };
  return (
    <div className="umx-assistant">
      <div className="umx-assistant-voice">
        <UM.VoiceOrb listening={listening} />
        <UM.WaveBars active={listening} />
        <button type="button" className="umx-btn-ghost" aria-pressed={listening} onClick={() => setListening(!listening)}>{listening ? "Arrêter la dictée" : "Dicter ma présentation"}</button>
      </div>
      <div className="umx-assistant-run">
        <UM.MagneticButton label="Analyser mon profil" onClick={analyse} />
        {phase === "thinking" && <UM.ThinkingIndicator />}
        {phase === "done" && <p role="status">Points forts détectés : compétences techniques claires, ajoutez 2 réalisations chiffrées. <small>(Aperçu : aucune IA réelle n'est appelée.)</small></p>}
      </div>
    </div>
  );
}

/** Conversation locale : envoi, indicateur de frappe, conversations balayables. */
function ChatPreview() {
  const [typing, setTyping] = useState(false);
  const later = UM.useTimeouts();
  return (
    <div className="umx-stack">
      <UM.MessageBubbleSender initial={["Bonjour, votre profil nous intéresse. Êtes-vous disponible jeudi ?"]} onSend={() => { setTyping(true); later(() => { setTyping(false); UM.notify("Réponse reçue (simulation)", "info"); }, 1500); }} />
      {typing && <UM.TypingIndicator label="Le candidat écrit…" />}
      <UM.SwipeActionRow title="Conversation · Développeur Java Junior" onArchive={() => UM.notify("Conversation archivée")} onDelete={() => UM.notify("Conversation retirée", "info")} />
      <UM.SwipeActionRow title="Conversation · Analyste cybersécurité" onArchive={() => UM.notify("Conversation archivée")} onDelete={() => UM.notify("Conversation retirée", "info")} />
    </div>
  );
}

/** Préférences : regroupe les contrôles de réglage (aperçu local, rien n'est envoyé). */
function PreferencesPanel({ withPassword = true }: { withPassword?: boolean }) {
  const ctPrefs = (window as unknown as {
    ctPreferences?: {
      getLang: () => string;
      setLang: (l: string) => void;
      setTheme: (t: "light" | "dark") => void;
    };
  }).ctPreferences;
  return (
    <div className="umx-prefs">
      <UM.ToggleSwitch label="Alertes par e-mail" defaultChecked />
      <UM.ToggleSwitch label="Résumé hebdomadaire" />
      <UM.AnimatedCheckbox label="Afficher les aides contextuelles" defaultChecked />
      <UM.EmailField label="E-mail de contact" />
      {withPassword && <UM.PasswordField label="Nouveau mot de passe" />}
      <UM.RadioGroup label="Fréquence des notifications" options={[{ id: "now", label: "Immédiate" }, { id: "day", label: "Quotidienne" }, { id: "week", label: "Hebdomadaire" }]} initial="day" />
      <UM.ThemeSwitch onChange={(next) => ctPrefs?.setTheme(next)} />
      <UM.SegmentedControl
        label="Langue"
        segments={["Français", "العربية", "English"]}
        onChange={(seg) => ctPrefs?.setLang(seg === "العربية" ? "ar" : seg === "English" ? "en" : "fr")}
      />
      <UM.DropdownMenu label="Wilaya" />
      <UM.ElasticSlider label="Rayon de recherche (km)" />
      <UM.ActionButton label="Enregistrer les préférences" loadingLabel="Enregistrement…" onAction={() => UM.notify("Préférences enregistrées (aperçu local)")} />
    </div>
  );
}

/* ───────── Connexion ───────── */
function LoginSecondStep({ form }: { form: HTMLElement }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    form.addEventListener("submit", on);
    return () => form.removeEventListener("submit", on);
  }, [form]);
  if (!open) return null;
  return (
    <div className="umx-stack umx-second-step" role="region" aria-label="Vérification en deux étapes">
      <div><strong>Vérification en deux étapes</strong><small>Saisissez le code à 6 chiffres reçu (démonstration)</small></div>
      <UM.OtpInput onComplete={() => UM.notify("Code accepté (démonstration)")} />
      <UM.FaceIdScan onVerified={() => UM.notify("Identité vérifiée (démonstration)")} />
    </div>
  );
}
function initLogin() {
  const form = $("#signInForm");
  if (!form) return;
  mountAfter(form, <LoginSecondStep form={form} />, "umx-login");
}

/* ───────── Accueil ───────── */
function FilterBar({ search, grid }: { search: HTMLInputElement | null; grid: HTMLElement }) {
  const [sheet, setSheet] = useState(false);
  const setQuery = (value: string) => { if (search) { search.value = value; search.dispatchEvent(new Event("input", { bubbles: true })); } };
  const sort = (mode: string) => {
    const cards = Array.from(grid.children) as HTMLElement[];
    if (mode === "A — Z") cards.sort((a, b) => (a.textContent ?? "").localeCompare(b.textContent ?? "", "fr"));
    cards.forEach((c) => grid.appendChild(c));
  };
  return (
    <>
      <UM.FilterChips label="Filtres des offres" options={["Alger", "Blida", "Oran", "CDI", "CDD"]} onChange={(v) => setQuery(v.join(" "))} />
      <div className="umx-inline">
        <UM.SegmentedControl label="Tri" segments={["Récentes", "A — Z"]} onChange={(s) => sort(s)} />
        <button type="button" className="umx-btn-ghost" onClick={() => setSheet(true)}>Plus de filtres</button>
        <UM.GridListToggle target={grid} />
      </div>
      <UM.BottomSheet open={sheet} title="Plus de filtres" onClose={() => setSheet(false)}>
        <div className="umx-stack">
          <UM.DropdownMenu label="Wilaya" onSelect={(v) => setQuery(v.startsWith("Toutes") ? "" : v)} />
          <UM.RadioGroup label="Type de contrat" options={[{ id: "", label: "Tous" }, { id: "CDI", label: "CDI" }, { id: "CDD", label: "CDD" }]} initial="" onChange={(id) => setQuery(id)} />
        </div>
      </UM.BottomSheet>
    </>
  );
}
function initHome() {
  const search = $<HTMLInputElement>("#search");
  const grid = $("#offerGrid");
  const heading = $(".offers-section .section-heading");
  if (search) mount(search.parentElement, <SearchShortcut input={search} />, "span");
  if (grid && heading) {
    mountAfter(heading, <FilterBar search={search} grid={grid} />);
    const decorate = () => grid.querySelectorAll<HTMLElement>(".offer-card").forEach((card) => {
      const footer = card.querySelector(".offer-bottom") ?? card;
      if (footer.querySelector(".umx-reaction-host")) return;
      mount(footer, <span className="umx-card-actions"><UM.ReactionsBar /></span>, "span", "umx-reaction-host");
    });
    decorate();
    new MutationObserver(decorate).observe(grid, { childList: true });
  }
const SPACE_TARGETS = [
  { label: "Université", href: "universite.html", cta: "Ouvrir l'espace Université →" },
  { label: "Entreprise", href: "entreprise.html", cta: "Ouvrir l'espace Entreprise →" },
  { label: "Étudiant", href: "etudiant.html", cta: "Ouvrir l'espace Étudiant →" },
  { label: "Emploi", href: "#offres", cta: "Découvrir les offres →" },
];

function HeroExplore() {
  const [active, setActive] = useState(1);
  const target = SPACE_TARGETS[active] ?? SPACE_TARGETS[1];
  const handleSelect = (idx: number) => {
    if (idx === active && target) {
      window.location.href = target.href;
      return;
    }
    setActive(idx);
  };
  return (
    <div className="umx-stack hero-explore-inner">
      <div className="hero-explore-head">
        <strong>Explorer les espaces</strong>
        <small>Cliquez sur une carte pour ouvrir son interface</small>
      </div>
      <UM.CoverFlow onSelect={handleSelect} />
      <a className="hero-explore-cta" href={target.href}>{target.cta}</a>
    </div>
  );
}
  const heroExplore = $("#heroExploreHost");
  if (heroExplore) {
    createRoot(heroExplore).render(<HeroExplore />);
  }
  const privacy = $(".privacy");
  if (privacy) {
    const host = document.createElement("section");
    host.className = "umx-host umx-section-home";
    privacy.insertAdjacentElement("beforebegin", host);
    createRoot(host).render(<div className="umx-stack"><strong>Assistant profil (aperçu)</strong><AssistantPreview /></div>);
  }
}

/* ───────── Espace étudiant (contenu redessiné à chaque étape) ───────── */
function StudentRail() {
  return (
    <div className="umx-stack umx-rail">
      <UM.TiltCard title="CARTE ÉTUDIANT" footer="Amine B. · USTHB" />
      <div className="umx-inline"><UM.CloudSync /><UM.SyncButton onSync={() => UM.notify("Dossier à jour")} /></div>
    </div>
  );
}
function decorateStudent(content: HTMLElement) {
  if ($("#phone")) mountPanel(content, "otp", "Vérifier mon numéro (aperçu)", <><UM.OtpInput /><UM.FaceIdScan /></>);
  if (content.querySelector(".academic")) mountPanel(content, "gauge", "Indicateurs du parcours", <div className="umx-inline"><UM.SemiGauge value={71} label="Moyenne (14,2 / 20)" /><UM.HeartbeatMonitor bpm={68} label="Activité du dossier" /></div>);
  if ($("#offerSearch")) {
    const input = $<HTMLInputElement>("#offerSearch");
    mountPanel(content, "offerfilters", "Filtrer les offres", <><UM.FilterChips options={["Alger", "Blida", "Oran", "Stage", "CDI"]} onChange={(v) => { if (input) { input.value = v.join(" "); input.dispatchEvent(new Event("input", { bubbles: true })); } }} /><UM.SearchBar onSearch={(q) => { if (input) { input.value = q; input.dispatchEvent(new Event("input", { bubbles: true })); } }} /></>);
  }
  if ($("#submit")) {
    mountPanel(content, "interview", "Disponibilités pour un entretien (aperçu)", <><UM.DayPicker /><UM.PlainPicker /><UM.StarRating label="Votre avis sur la démo" /></>);
    const btn = $("#submit");
    if (btn && !btn.dataset.umx) { btn.dataset.umx = "1"; btn.addEventListener("click", () => UM.notify("Simulation envoyée (aucune candidature réelle)", "info")); }
  }
}
function initStudent() {
  const rail = $<HTMLElement>("#steps");
  if (rail) {
    const aside = rail.closest("aside");
    mount(aside, <StudentRail />, "div");
  }
  const percent = $("#percent");
  if (percent) mount(percent.closest(".progress-box")?.parentElement ?? null, <UM.ProgressBar label="Dossier complété" current={Math.round(((parseInt(percent.textContent ?? "0", 10) || 0) / 100) * 7)} total={7} />);
  const content = $("#content");
  if (content) {
    let pending = 0;
    const run = () => { window.clearTimeout(pending); pending = window.setTimeout(() => decorateStudent(content), 30); };
    new MutationObserver(run).observe(content, { childList: true });
    run();
  }
}

/* ───────── Espace entreprise ───────── */
function CompanyOverview() {
  return (
    <div className="umx-cards">
      <UM.LineChart title="Vues des offres" />
      <UM.SemiGauge value={64} label="Taux de réponse" />
    </div>
  );
}
function ResetGuard() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const btn = $<HTMLElement>("#resetDemo, #resetUniversity");
    if (!btn) return;
    let confirmed = false;
    const intercept = (e: Event) => {
      if (confirmed) { confirmed = false; return; }
      e.stopImmediatePropagation(); e.preventDefault(); setOpen(true);
    };
    btn.addEventListener("click", intercept, true);
    (window as unknown as { __umxConfirm: () => void }).__umxConfirm = () => { confirmed = true; btn.click(); };
    return () => btn.removeEventListener("click", intercept, true);
  }, []);
  return <UM.DialogModal open={open} title="Réinitialiser la démonstration ?" description="Toutes les actions fictives enregistrées dans ce navigateur seront effacées." confirmLabel="Réinitialiser" onCancel={() => setOpen(false)} onConfirm={() => { setOpen(false); (window as unknown as { __umxConfirm: () => void }).__umxConfirm(); }} />;
}
function initCompany() {
  const table = $<HTMLTableElement>("#recentCandidates table");
  if (table) mount(table.parentElement, <SortableEnhancer table={table} />, "span");
  mountAfter($(".dashboard-grid"), <CompanyOverview />, "umx-host umx-section");
  const openOffer = $<HTMLButtonElement>("#openOfferForm");
  mount(document.body, (
    <UM.FabMenu label="Actions rapides" actions={[
      { id: "offer", label: "Publier une offre", icon: "✎", onSelect: () => openOffer?.click() },
      { id: "profiles", label: "Chercher un profil", icon: "⌕", onSelect: () => $<HTMLElement>('[data-view="profiles"],[data-jump="profiles"]')?.click() },
    ]} />
  ), "div", "umx-fab-dock");
  mountPanel($("#offerForm")?.parentElement ?? $("#view-offers"), "offeropts", "Options de l'offre (aperçu)", <><UM.QuantityStepper /><UM.RadioGroup /><UM.RangeSlider /><UM.DayPicker /></>);
  mountPanel($("#view-profiles"), "profileopts", "Affiner la recherche (aperçu)", <><UM.RangeSlider min={0} max={10} step={1} unit="ans" initialRange={[1, 5]} gap={1} /><UM.NotchSlider /><UM.FilterChips options={["Disponible", "Diplôme vérifié", "Alger", "Oran"]} /></>);
  mountPanel($("#view-applications"), "pipeline", "Parcours de recrutement", <><UM.StepTrack steps={["Reçue", "Étude", "Admis", "Entretien", "Embauché"]} initial={2} /><UM.ProgressBar label="Candidatures traitées" current={7} total={12} /><UM.StarRating label="Évaluer le candidat" /></>);
  const messages = $("#view-messages");
  if (messages) mountPanel(messages, "chat", "Messagerie (aperçu local)", <ChatPreview />);
  mountPanel($("#view-settings"), "prefs", "Préférences (aperçu)", <PreferencesPanel />);
  mount(document.body, <ResetGuard />, "span");
}

/* ───────── Espace université ───────── */
function UniversityOverview() {
  return (
    <div className="umx-cards">
      <UM.LineChart title="Diplômes vérifiés" values={[12, 18, 15, 24, 30, 28, 36]} unit="dossiers" />
      <UM.SemiGauge value={78} label="Taux de vérification" />
    </div>
  );
}
function initUniversity() {
  const table = $<HTMLTableElement>("#view-students table");
  if (table) mount(table.parentElement, <SortableEnhancer table={table} />, "span");
  const heading = $("#view-students .view-heading");
  mountAfter(heading, <UM.SearchBar placeholder="Rechercher un étudiant…" onSearch={(q) => {
    const needle = q.toLowerCase();
    document.querySelectorAll<HTMLElement>("#studentRows tr, #studentRows > *").forEach((row) => { row.hidden = !!needle && !(row.textContent ?? "").toLowerCase().includes(needle); });
  }} />);
  mountAfter($("#universityStats"), <UniversityOverview />, "umx-host umx-section");
  mountPanel($("#view-verification"), "verif", "Vérification (aperçu)", <><UM.StepTrack steps={["Dépôt", "Contrôle", "Validation", "Publié"]} initial={1} /><UM.QuantityStepper label="Dossiers par lot" initial={5} min={1} max={25} /></>);
  mountPanel($("#view-settings"), "prefs", "Préférences (aperçu)", <PreferencesPanel withPassword={false} />);
  $("#verificationCards")?.addEventListener("click", (e) => { if ((e.target as Element).closest("button")) UM.notify("Dossier traité (simulation)", "info"); });
  mount(document.body, <ResetGuard />, "span");
}

/* ───────── Style « dashboard pro » : mini-courbes, infobulles, menu ───────── */
function sparkPath(seed: number, down: boolean): { line: string; area: string } {
  const pts: number[] = [];
  let v = down ? 0.75 : 0.25;
  for (let i = 0; i < 9; i++) {
    const noise = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
    v += ((noise - Math.floor(noise)) - 0.5) * 0.32 + (down ? -0.04 : 0.05);
    v = Math.min(0.92, Math.max(0.08, v));
    pts.push(v);
  }
  const w = 92, h = 38;
  const xy = pts.map((y, i) => [(i / (pts.length - 1)) * w, h - y * h] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z` };
}
function enhanceDashboard() {
  if (!document.getElementById("d-spark-defs")) {
    const defs = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    defs.setAttribute("id", "d-spark-defs"); defs.setAttribute("width", "0"); defs.setAttribute("height", "0"); defs.setAttribute("aria-hidden", "true"); defs.style.position = "absolute";
    defs.innerHTML = '<defs><linearGradient id="d-spark-good" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15803d" stop-opacity=".22"/><stop offset="1" stop-color="#15803d" stop-opacity="0"/></linearGradient><linearGradient id="d-spark-bad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b91c1c" stop-opacity=".2"/><stop offset="1" stop-color="#b91c1c" stop-opacity="0"/></linearGradient></defs>';
    document.body.appendChild(defs);
  }
  const addSparks = () => document.querySelectorAll<HTMLElement>(".stat-card").forEach((card, i) => {
    if (card.querySelector(".d-spark")) return;
    const down = i % 5 === 3;
    const { line, area } = sparkPath(i + 1, down);
    card.insertAdjacentHTML("beforeend", `<svg class="d-spark${down ? " is-down" : ""}" viewBox="0 0 92 38" aria-hidden="true" focusable="false"><path class="area" d="${area}"/><path class="line" d="${line}"/></svg>`);
  });
  addSparks();
  document.querySelectorAll<HTMLElement>(".stats").forEach((el) => new MutationObserver(addSparks).observe(el, { childList: true }));
  document.querySelectorAll<HTMLElement>(".chart").forEach((chart) => {
    const cols = Array.from(chart.querySelectorAll<HTMLElement>(".chart-col"));
    const heights = cols.map((c) => parseFloat(c.querySelector<HTMLElement>("i")?.style.height ?? "0"));
    const activate = (idx: number) => cols.forEach((c, k) => c.classList.toggle("is-active", k === idx));
    cols.forEach((col, k) => {
      const label = col.querySelector("small")?.textContent ?? "";
      const tip = document.createElement("span");
      tip.className = "d-tip";
      tip.textContent = `${label} : ${Math.round(heights[k] / 10)}`;
      col.style.setProperty("--h", heights[k] + "%");
      col.tabIndex = 0;
      col.setAttribute("aria-label", `${label} : ${Math.round(heights[k] / 10)} candidatures (données fictives)`);
      col.appendChild(tip);
      col.addEventListener("mouseenter", () => activate(k));
      col.addEventListener("focus", () => activate(k));
    });
    activate(heights.indexOf(Math.max(...heights)));
  });
  const side = $("aside.sidebar");
  if (side) {
    const nav = side.querySelector("nav");
    if (nav) {
      const items = Array.from(nav.querySelectorAll<HTMLElement>(".nav-item"));
      mountAfter(side.querySelector(".brand"), <UM.SearchBar placeholder="Rechercher…" onSearch={(q) => { const n = q.trim().toLowerCase(); items.forEach((it) => { it.hidden = !!n && !(it.textContent ?? "").toLowerCase().includes(n); }); }} />, "d-side-search");
    }
    const who = isPage("universite.html") ? { i: "U1", n: "USTHB", m: "admin@usthb.dz" } : { i: "TA", n: "TechAlger Solutions", m: "rh@techalger.dz" };
    mount(side, <><span aria-hidden="true">{who.i}</span><div><b>{who.n}</b><small>{who.m}</small></div></>, "div", "d-user");
  }
}

/* ───────── Initialisation ───────── */
function init() {
  if (isPage("connexion.html")) initLogin();
  else if (isPage("etudiant.html")) initStudent();
  else if (isPage("entreprise.html")) initCompany();
  else if (isPage("universite.html")) initUniversity();
  else initHome();
  if (isPage("etudiant.html") || isPage("entreprise.html") || isPage("universite.html")) enhanceDashboard();
  mount(document.body, <PointerEffects />, "span");
  mount(document.body, <LoaderOverlay />, "div");
  if (!isPage("connexion.html")) {
    mount($(".header-actions, .topbar, header.header, header"), <UM.CountBadgeButton initial={3} label="Notifications" onClick={() => UM.notify("Nouvelle notification (démo)", "info")} />, "span", "umx-bell");
    mount(document.body, <MobileTabs />, "nav", "umx-tabbar-dock");
  }
  (window as unknown as { campusNotify: typeof UM.notify }).campusNotify = UM.notify;
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
else init();
