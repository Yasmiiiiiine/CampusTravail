/* Espace université public : profils fictifs et changements locaux de démonstration. */
const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const initialStudents = [
  { id: 1, first: 'Amine', last: 'B.', degree: 'Master', specialty: 'Génie logiciel', year: 2025, verified: true },
  { id: 2, first: 'Sarah', last: 'M.', degree: 'Licence', specialty: 'Gestion', year: 2024, verified: false },
  { id: 3, first: 'Walid', last: 'R.', degree: 'Master', specialty: 'Data Science', year: 2025, verified: true },
  { id: 4, first: 'Karim', last: 'D.', degree: 'Master', specialty: 'Réseaux', year: 2023, verified: true },
  { id: 5, first: 'Lina', last: 'H.', degree: 'Master', specialty: 'Marketing digital', year: 2025, verified: false },
  { id: 6, first: 'Yacine', last: 'T.', degree: 'Ingénieur', specialty: 'Génie civil', year: 2024, verified: false },
  { id: 7, first: 'Nour', last: 'S.', degree: 'Doctorat', specialty: 'Pharmacie', year: 2025, verified: true },
  { id: 8, first: 'Ibtessam', last: 'K.', degree: 'Doctorat', specialty: 'Cybersécurité', year: 2025, verified: true }
];

const degreeI18n = {
  Licence: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' },
  Master: { fr: 'Master', en: 'Master', ar: 'ماستر' },
  Ingénieur: { fr: 'Ingénieur', en: 'Engineer', ar: 'مهندس' },
  Doctorat: { fr: 'Doctorat', en: 'PhD', ar: 'دكتوراه' }
};

const specialtyI18n = {
  'Génie logiciel': { fr: 'Génie logiciel', en: 'Software Engineering', ar: 'هندسة البرمجيات' },
  'Gestion': { fr: 'Gestion', en: 'Management', ar: 'التسيير' },
  'Data Science': { fr: 'Data Science', en: 'Data Science', ar: 'علوم البيانات' },
  'Réseaux': { fr: 'Réseaux', en: 'Networks', ar: 'الشبكات' },
  'Marketing digital': { fr: 'Marketing digital', en: 'Digital Marketing', ar: 'التسويق الرقمي' },
  'Génie civil': { fr: 'Génie civil', en: 'Civil Engineering', ar: 'الهندسة المدنية' },
  'Pharmacie': { fr: 'Pharmacie', en: 'Pharmacy', ar: 'الصيدلة' },
  'Cybersécurité': { fr: 'Cybersécurité', en: 'Cybersecurity', ar: 'الأمن السيبراني' }
};

let students;
try {
  students = JSON.parse(localStorage.getItem('ct-university-demo') || 'null') || structuredClone(initialStudents);
} catch {
  students = structuredClone(initialStudents);
}

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const titlesI18n = {
  overview: [
    { fr: 'Bonjour, équipe universitaire', en: 'Hello, university team', ar: 'مرحباً فريق الجامعة' },
    { fr: 'Gérez les dossiers académiques de démonstration.', en: 'Manage demo academic records.', ar: 'أدر الملفات الأكاديمية التجريبية.' }
  ],
  students: [
    { fr: 'Diplômés', en: 'Graduates', ar: 'الخريجون' },
    { fr: 'Consultez les profils académiques rattachés à l’établissement.', en: 'Browse academic profiles attached to the institution.', ar: 'استعرض الملفات الأكاديمية التابعة للمؤسسة.' }
  ],
  verification: [
    { fr: 'Vérification académique', en: 'Academic verification', ar: 'التحقق الأكاديمي' },
    { fr: 'Examinez les dossiers en attente et simulez la validation universitaire.', en: 'Review pending files and simulate university validation.', ar: 'افحص الملفات المعلقة وحاكِ المصادقة الجامعية.' }
  ],
  settings: [
    { fr: 'Établissement', en: 'Institution', ar: 'المؤسسة الجامعية' },
    { fr: 'Présentation du compte université fictif.', en: 'Overview of the fictional university account.', ar: 'تقديم حساب الجامعة التجريبي.' }
  ]
};

const crumbsI18n = {
  overview: { fr: 'Vue d’ensemble', en: 'Overview', ar: 'نظرة عامة' },
  students: { fr: 'Diplômés', en: 'Graduates', ar: 'الخريجون' },
  verification: { fr: 'Vérification académique', en: 'Academic verification', ar: 'التحقق الأكاديمي' },
  settings: { fr: 'Établissement', en: 'Institution', ar: 'المؤسسة الجامعية' }
};

let currentView = 'overview';

function save() { try { localStorage.setItem('ct-university-demo', JSON.stringify(students)); } catch {} }
function trDeg(d) { return degreeI18n[d] ? ctTr(degreeI18n[d]) : d; }
function trSpec(s) { return specialtyI18n[s] ? ctTr(specialtyI18n[s]) : s; }

function view(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $('crumb').textContent = ctTr(crumbsI18n[name]);
  $('pageTitle').textContent = ctTr(titlesI18n[name][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[name][1]);
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStats() {
  const total = students.length, verified = students.filter(s => s.verified).length, pending = total - verified, rate = total ? Math.round(verified / total * 100) : 0;
  const degrees = Object.entries(students.reduce((counts, s) => { counts[s.degree] = (counts[s.degree] || 0) + 1; return counts; }, {})).sort((a, b) => b[1] - a[1]);
  const maxDegree = Math.max(1, ...degrees.map(([, count]) => count));
  const lang = ctLang();
  $('universityStats').innerHTML = [
    [ctTr({ fr: 'Diplômés', en: 'Graduates', ar: 'الخريجون' }), total, ctTr({ fr: 'Profils de démonstration', en: 'Demo profiles', ar: 'ملفات تجريبية' }), 'DI'],
    [ctTr({ fr: 'Diplômes vérifiés', en: 'Verified degrees', ar: 'الشهادات الموثّقة' }), verified, ctTr({ fr: 'Statut de démonstration', en: 'Demo status', ar: 'حالة تجريبية' }), '✓'],
    [ctTr({ fr: 'À vérifier', en: 'To verify', ar: 'قيد التحقق' }), pending, ctTr({ fr: 'Dossiers de démonstration', en: 'Demo files', ar: 'ملفات تجريبية' }), 'VE'],
    [ctTr({ fr: 'Spécialités', en: 'Specialties', ar: 'التخصصات' }), new Set(students.map(s => s.specialty)).size, ctTr({ fr: 'Dans cet établissement fictif', en: 'In this fictional institution', ar: 'في هذه المؤسسة التجريبية' }), 'SP']
  ].map(([a, b, c, d]) => `<article class="stat-card"><div class="stat-head"><span>${a}</span><i class="stat-icon">${d}</i></div><div class="stat-value">${b}</div><div class="stat-change">${c}</div></article>`).join('');

  const validatedText = lang === 'en' ? `${verified} of ${total} demo records validated` : lang === 'ar' ? `${verified} من أصل ${total} ملفات تجريبية مصادق عليها` : `${verified} sur ${total} dossiers de démonstration validés`;
  const catText = lang === 'en' ? `${degrees.length} categories represented` : lang === 'ar' ? `${degrees.length} فئات ممثلة` : `${degrees.length} catégories représentées`;
  const profText = lang === 'en' ? `${total} profiles` : lang === 'ar' ? `${total} ملفاً` : `${total} profils`;
  $('universityAnalytics').innerHTML = `<article class="analytics-panel"><div class="analytics-heading"><div><h3>${ctTr({ fr: 'Avancement des vérifications', en: 'Verification progress', ar: 'تقدّم عمليات التحقق' })}</h3><p>${validatedText}</p></div><strong>${rate}%</strong></div><div class="analytics-meter" role="progressbar" aria-label="${ctTr({ fr: 'Proportion des diplômes fictifs vérifiés', en: 'Share of verified fictional degrees', ar: 'نسبة الشهادات التجريبية الموثّقة' })}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate}"><span style="width:${rate}%"></span></div><div class="analytics-legend"><span><i class="legend-verified"></i>${verified} ${ctTr({ fr: 'vérifiés', en: 'verified', ar: 'موثّق' })}</span><span><i class="legend-pending"></i>${pending} ${ctTr({ fr: 'à vérifier', en: 'to verify', ar: 'قيد التحقق' })}</span></div></article><article class="analytics-panel"><div class="analytics-heading"><div><h3>${ctTr({ fr: 'Répartition par diplôme', en: 'Breakdown by degree', ar: 'التوزيع حسب الشهادة' })}</h3><p>${catText}</p></div><span class="analytics-total">${profText}</span></div><div class="degree-list">${degrees.length ? degrees.map(([degree, count]) => `<div class="degree-row"><span>${esc(trDeg(degree))}</span><span class="degree-track" aria-hidden="true"><i style="width:${Math.round(count / maxDegree * 100)}%"></i></span><b>${count}</b></div>`).join('') : `<p class="empty-state-text">${ctTr({ fr: 'Aucun dossier à afficher.', en: 'No records to display.', ar: 'لا توجد ملفات للعرض.' })}</p>`}</div></article>`;
}

function status(s) {
  return `<span class="badge ${s.verified ? 'verified' : 'gold'}">${s.verified ? ctTr({ fr: 'Vérifié', en: 'Verified', ar: 'موثّق' }) : ctTr({ fr: 'À vérifier', en: 'To verify', ar: 'قيد التحقق' })}</span>`;
}

function studentRow(s, action = true) {
  return `<tr><td><span class="person"><i class="initials">${esc(s.first[0] + s.last[0])}</i>${esc(s.first)} ${esc(s.last)}</span></td><td>${esc(trDeg(s.degree))}</td><td>${esc(trSpec(s.specialty))}</td><td>${s.year}</td><td>${status(s)}</td>${action ? `<td><button class="link-button" data-verify="${s.id}">${s.verified ? ctTr({ fr: 'Retirer la validation', en: 'Revoke validation', ar: 'إلغاء المصادقة' }) : ctTr({ fr: 'Marquer vérifié', en: 'Mark verified', ar: 'تعيين موثّق' })}</button></td>` : ''}</tr>`;
}

function renderRecent() { $('recentStudents').innerHTML = students.slice(0, 5).map(s => studentRow(s, false)).join(''); }

function renderStudents() {
  const f = new FormData($('studentFilters')), q = (f.get('query') || '').toLowerCase(), degree = f.get('degree') || '', verified = f.get('verified');
  const rows = students.filter(s => (!q || `${s.first} ${s.last} ${s.specialty} ${trSpec(s.specialty)}`.toLowerCase().includes(q)) && (!degree || s.degree === degree) && (verified === '' || (s.verified === (verified === 'true'))));
  $('studentRows').innerHTML = rows.map(s => studentRow(s)).join('') || `<tr><td colspan="6">${ctTr({ fr: 'Aucun diplômé ne correspond aux filtres.', en: 'No graduates match the filters.', ar: 'لا يوجد خريجون مطابقون للفلاتر.' })}</td></tr>`;
  const lang = ctLang();
  $('studentCount').textContent = lang === 'en' ? `${rows.length} graduate(s)` : lang === 'ar' ? `${rows.length} خريج` : `${rows.length} diplômé(s)`;
}

function renderAccountRequests() {
  const wrap = $('accountRequestsWrap');
  if (!wrap) return;
  let reqs = [];
  try { reqs = JSON.parse(localStorage.getItem('ct-reg-requests') || '[]'); } catch (e) {}
  if (!reqs.length) { wrap.innerHTML = ''; return; }
  wrap.innerHTML = `<article class="card" style="margin-bottom:14px"><div class="card-head"><div><h3>${ctTr({ fr: 'Demandes d’ouverture de compte (modèle PROGRES)', en: 'Account registration requests (PROGRES model)', ar: 'طلبات فتح الحسابات (نموذج PROGRES)' })}</h3><p>${ctTr({ fr: 'L’accès à l’application est débloqué après validation par l’université.', en: 'App access is unlocked after university validation.', ar: 'يُفتح الحساب في التطبيق بعد مصادقة الجامعة.' })}</p></div></div><div class="candidate-grid">${reqs.map(r => `<article class="candidate-card"><div class="candidate-head"><i class="initials">${esc((r.name || 'CT').slice(0, 2).toUpperCase())}</i><div><h3>${esc(r.name)}</h3><p>${esc(r.specialty)} · ${esc(r.university)}</p></div></div><div class="candidate-meta">${r.role === 'company' ? ctTr({ fr: 'Registre de Commerce :', en: 'Commercial register:', ar: 'السجل التجاري:' }) : ctTr({ fr: 'Matricule PROGRES :', en: 'PROGRES ID:', ar: 'رقم التسجيل:' })} <b>${esc(r.matricule)}</b><br>${esc(r.email)}</div>${r.status === 'verified' ? `<span class="badge verified">✓ ${ctTr({ fr: 'Compte activé', en: 'Account activated', ar: 'الحساب مفعّل' })}</span>` : `<button class="button primary" data-approve-req="${r.id}">${ctTr({ fr: 'Vérifier & Activer le compte', en: 'Verify & Activate account', ar: 'تحقق وتفعيل الحساب' })}</button>`}</article>`).join('')}</div></article>`;
}

function renderVerification() {
  renderAccountRequests();
  const pending = students.filter(s => !s.verified);
  $('verificationCards').innerHTML = pending.map(s => `<article class="candidate-card"><div class="candidate-head"><i class="initials">${esc(s.first[0] + s.last[0])}</i><div><h3>${esc(s.first)} ${esc(s.last)}</h3><p>${esc(trDeg(s.degree))} · ${esc(trSpec(s.specialty))}</p></div></div><div class="candidate-meta">${ctTr({ fr: 'Année d’obtention :', en: 'Graduation year:', ar: 'سنة التخرج:' })} ${s.year}<br>${ctTr({ fr: 'Université : USTHB (démo)', en: 'University: USTHB (demo)', ar: 'الجامعة: USTHB (تجريبي)' })}</div><button class="button primary" data-verify="${s.id}">${ctTr({ fr: 'Confirmer le diplôme fictif', en: 'Confirm fictional degree', ar: 'تأكيد الشهادة التجريبية' })}</button></article>`).join('') || `<article class="card empty-state"><h3>${ctTr({ fr: 'Aucun dossier en attente', en: 'No pending records', ar: 'لا توجد ملفات معلقة' })}</h3><p>${ctTr({ fr: 'Tous les profils de démonstration sont vérifiés.', en: 'All demo profiles are verified.', ar: 'جميع الملفات التجريبية موثّقة.' })}</p></article>`;
}

function renderAll() {
  renderStats();
  renderRecent();
  if ($('view-students').classList.contains('active')) renderStudents();
  renderVerification();
}

function toggleVerification(id) {
  const s = students.find(x => x.id === Number(id));
  if (!s) return;
  s.verified = !s.verified;
  save();
  renderAll();
}

document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => view(b.dataset.view)));
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => view(b.dataset.jump)));
$('studentFilters').addEventListener('submit', e => { e.preventDefault(); renderStudents(); });
$('studentFilters').addEventListener('input', renderStudents);
document.body.addEventListener('click', e => {
  const reqBtn = e.target.closest('[data-approve-req]');
  if (reqBtn) {
    const id = Number(reqBtn.dataset.approveReq);
    try {
      const reqs = JSON.parse(localStorage.getItem('ct-reg-requests') || '[]');
      const target = reqs.find(r => r.id === id);
      if (target) {
        target.status = 'verified';
        localStorage.setItem('ct-reg-requests', JSON.stringify(reqs));
        renderAccountRequests();
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = ctTr({ fr: 'Compte vérifié et activé : l’utilisateur peut maintenant se connecter.', en: 'Account verified and activated: user can now sign in.', ar: 'تم التحقق وتفعيل الحساب: يمكن للمستخدم الآن تسجيل الدخول.' });
        document.body.append(toast);
        setTimeout(() => toast.remove(), 2600);
      }
    } catch (err) {}
    return;
  }
  const b = e.target.closest('[data-verify]');
  if (b) {
    toggleVerification(b.dataset.verify);
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = ctTr({ fr: 'Statut fictif mis à jour dans ce navigateur.', en: 'Fictional status updated in this browser.', ar: 'تم تحديث الحالة التجريبية في هذا المتصفح.' });
    document.body.append(toast);
    setTimeout(() => toast.remove(), 2200);
  }
});
$('resetUniversity').onclick = () => {
  students = structuredClone(initialStudents);
  try { localStorage.removeItem('ct-university-demo'); } catch {}
  renderAll();
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = ctTr({ fr: 'Données fictives réinitialisées.', en: 'Fictional data reset.', ar: 'تمت إعادة ضبط البيانات التجريبية.' });
  document.body.append(toast);
  setTimeout(() => toast.remove(), 2200);
};
document.addEventListener('ct:langchange', () => {
  $('crumb').textContent = ctTr(crumbsI18n[currentView]);
  $('pageTitle').textContent = ctTr(titlesI18n[currentView][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[currentView][1]);
  renderAll();
});

renderAll();
