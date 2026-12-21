/* Espace université institutionnel : registre des diplômés, certification et gouvernance PROGRES (démonstration locale). */
const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const initialStudents = [
  { id: 1, matricule: '33142605', first: 'Amine', last: 'B.', degree: 'Licence', specialty: 'Informatique', year: 2027, avg: 15.48, credits: '180 / 180', session: 'Session normale · Diplômé', verified: true },
  { id: 2, matricule: 'AMO-2024-218', first: 'Sarah', last: 'M.', degree: 'Licence', specialty: 'Gestion', year: 2024, avg: 13.45, credits: '180 / 180', session: 'Session normale', verified: false },
  { id: 3, matricule: 'AMO-2025-089', first: 'Walid', last: 'R.', degree: 'Master', specialty: 'Data Science', year: 2025, avg: 16.20, credits: '120 / 120', session: 'Session normale', verified: true },
  { id: 4, matricule: 'AMO-2023-312', first: 'Karim', last: 'D.', degree: 'Master', specialty: 'Réseaux', year: 2023, avg: 14.10, credits: '120 / 120', session: 'Session normale', verified: true },
  { id: 5, matricule: 'AMO-2025-176', first: 'Lina', last: 'H.', degree: 'Master', specialty: 'Marketing digital', year: 2025, avg: 14.80, credits: '120 / 120', session: 'Session normale', verified: false },
  { id: 6, matricule: 'AMO-2024-402', first: 'Yacine', last: 'T.', degree: 'Ingénieur', specialty: 'Génie civil', year: 2024, avg: 13.90, credits: '300 / 300', session: 'Session normale', verified: false },
  { id: 7, matricule: 'AMO-2025-051', first: 'Nour', last: 'S.', degree: 'Doctorat', specialty: 'Pharmacie', year: 2025, avg: 16.75, credits: 'Validé', session: 'Soutenance réussie', verified: true },
  { id: 8, matricule: 'AMO-2025-019', first: 'Ibtessam', last: 'K.', degree: 'Doctorat', specialty: 'Cybersécurité', year: 2025, avg: 17.10, credits: 'Validé', session: 'Soutenance réussie', verified: true }
];

const degreeI18n = {
  Licence: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' },
  Master: { fr: 'Master', en: 'Master', ar: 'ماستر' },
  Ingénieur: { fr: 'Ingénieur', en: 'Engineer', ar: 'مهندس' },
  Doctorat: { fr: 'Doctorat', en: 'PhD', ar: 'دكتوراه' }
};

const specialtyI18n = {
  'Informatique': { fr: 'Informatique', en: 'Computer Science', ar: 'إعلام آلي' },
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
  const saved = JSON.parse(localStorage.getItem('ct-university-demo') || 'null');
  students = Array.isArray(saved) && saved.length
    ? saved.map((s, idx) => ({ ...(initialStudents.find(b => b.id === s.id) || initialStudents[idx] || {}), ...s }))
    : structuredClone(initialStudents);
} catch {
  students = structuredClone(initialStudents);
}

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const titlesI18n = {
  hub: [
    { fr: 'Tableau de bord universitaire', en: 'University dashboard', ar: 'لوحة تحكم الجامعة' },
    { fr: 'Choisissez une rubrique pour accéder à son contenu.', en: 'Select a section to open its content.', ar: 'اختر قسماً للدخول إلى محتواه.' }
  ],
  overview: [
    { fr: 'Tableau de bord universitaire', en: 'University dashboard', ar: 'لوحة تحكم الجامعة' },
    { fr: 'Pilotage des diplômés, certification académique et suivi PROGRES.', en: 'Graduate overview, academic certification and PROGRES tracking.', ar: 'متابعة الخريجين والمصادقة الأكاديمية ونظام PROGRES.' }
  ],
  students: [
    { fr: 'Registre des diplômés', en: 'Graduate directory', ar: 'سجل الخريجين' },
    { fr: 'Recherchez, filtrez, consultez et certifiez les profils rattachés à l’établissement.', en: 'Search, filter, inspect and certify institutional records.', ar: 'ابحث وصفِّ وعاين وصادق على ملفات الخريجين.' }
  ],
  verification: [
    { fr: 'Vérification académique', en: 'Academic verification', ar: 'التحقق الأكاديمي' },
    { fr: 'Contrôlez les diplômes en attente et activez les demandes de compte vérifiées.', en: 'Review pending degrees and activate verified account requests.', ar: 'افحص الشهادات المعلقة وفعّل طلبات الحسابات الموثّقة.' }
  ],
  settings: [
    { fr: 'Établissement & gouvernance', en: 'Institution & governance', ar: 'المؤسسة الجامعية والحوكمة' },
    { fr: 'Identité institutionnelle et matrice des droits d’accès sur la plateforme.', en: 'Institutional profile and access rights matrix.', ar: 'الهوية المؤسسية ومصفوفة صلاحيات الوصول.' }
  ]
};

const crumbsI18n = {
  hub: { fr: 'Accueil', en: 'Home', ar: 'الرئيسية' },
  overview: { fr: 'Vue d’ensemble', en: 'Overview', ar: 'نظرة عامة' },
  students: { fr: 'Diplômés', en: 'Graduates', ar: 'الخريجون' },
  verification: { fr: 'Vérification académique', en: 'Academic verification', ar: 'التحقق الأكاديمي' },
  settings: { fr: 'Établissement', en: 'Institution', ar: 'المؤسسة الجامعية' }
};

let currentView = 'hub';
let verifTab = 'pending';

function save() { try { localStorage.setItem('ct-university-demo', JSON.stringify(students)); } catch {} }
function trDeg(d) { return degreeI18n[d] ? ctTr(degreeI18n[d]) : d; }
function trSpec(s) { return specialtyI18n[s] ? ctTr(specialtyI18n[s]) : s; }
function readReqs() {
  try {
    const raw = JSON.parse(localStorage.getItem('ct-reg-requests') || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch { return []; }
}
function notify(text) {
  let t = document.querySelector('.toast');
  if (t) t.remove();
  t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.append(t);
  setTimeout(() => t.remove(), 2500);
}
function statusBadge(verified) {
  return `<span class="badge ${verified ? 'verified' : 'gold'}">${verified ? ctTr({ fr: '✓ Vérifié', en: '✓ Verified', ar: '✓ موثّق' }) : ctTr({ fr: 'À vérifier', en: 'To verify', ar: 'قيد التحقق' })}</span>`;
}
function avgPill(avg) {
  const n = Number(avg);
  if (Number.isNaN(n)) return '—';
  return `<span class="uni-avg ${n >= 14 ? 'is-high' : 'is-ok'}">${n.toFixed(2)} /20</span>`;
}

function view(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $('crumb').textContent = ctTr(crumbsI18n[name]);
  $('pageTitle').textContent = ctTr(titlesI18n[name][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[name][1]);
  if ($('uniBackToHub')) $('uniBackToHub').hidden = name === 'hub';
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderStats() {
  const total = students.length;
  const verified = students.filter(s => s.verified).length;
  const pending = total - verified;
  const rate = total ? Math.round(verified / total * 100) : 0;
  const avgList = students.map(s => Number(s.avg)).filter(n => !Number.isNaN(n));
  const promoAvg = avgList.length ? (avgList.reduce((a, b) => a + b, 0) / avgList.length).toFixed(2) : '—';
  const degrees = Object.entries(students.reduce((acc, s) => { acc[s.degree] = (acc[s.degree] || 0) + 1; return acc; }, {})).sort((a, b) => b[1] - a[1]);
  const maxDegree = Math.max(1, ...degrees.map(([, c]) => c));

  const badge = $('pendingNavBadge');
  if (badge) {
    badge.textContent = pending;
    badge.hidden = pending === 0;
  }

  $('universityStats').innerHTML = [
    [ctTr({ fr: 'Diplômés enregistrés', en: 'Registered graduates', ar: 'الخريجون المسجلون' }), total, `${new Set(students.map(s => s.specialty)).size} ${ctTr({ fr: 'spécialités', en: 'specialties', ar: 'تخصصات' })}`, 'DI'],
    [ctTr({ fr: 'Diplômes certifiés', en: 'Certified degrees', ar: 'الشهادات الموثّقة' }), verified, `${rate}% ${ctTr({ fr: 'du registre', en: 'of directory', ar: 'من السجل' })}`, '✓'],
    [ctTr({ fr: 'En attente', en: 'Pending review', ar: 'قيد الانتظار' }), pending, pending ? ctTr({ fr: 'À traiter', en: 'Action needed', ar: 'تتطلب المراجعة' }) : ctTr({ fr: 'File à jour', en: 'All clear', ar: 'لا توجد ملفات' }), 'VE'],
    [ctTr({ fr: 'Moyenne promo', en: 'Cohort average', ar: 'معدل الدفعة' }), promoAvg, `${ctTr({ fr: 'Sur', en: 'Out of', ar: 'من' })} 20`, 'MO']
  ].map(([label, val, sub, icon]) => `<article class="stat-card"><div class="stat-head"><span>${label}</span><i class="stat-icon">${icon}</i></div><div class="stat-value">${val}</div><div class="stat-change">${sub}</div></article>`).join('');

  const lang = ctLang();
  const validatedText = lang === 'en' ? `${verified} of ${total} records certified` : lang === 'ar' ? `${verified} من أصل ${total} ملفاً مصادقاً` : `${verified} sur ${total} dossiers certifiés`;
  const catText = lang === 'en' ? `${degrees.length} degree levels` : lang === 'ar' ? `${degrees.length} مستويات` : `${degrees.length} niveaux représentés`;

  $('universityAnalytics').innerHTML = `
    <article class="card uni-panel">
      <div class="card-head">
        <div>
          <h2>${ctTr({ fr: 'Avancement des certifications', en: 'Certification progress', ar: 'تقدّم المصادقة' })}</h2>
          <p>${validatedText}</p>
        </div>
        <strong class="uni-rate">${rate}%</strong>
      </div>
      <div class="analytics-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${rate}"><span style="width:${rate}%"></span></div>
      <div class="analytics-legend">
        <span><i class="legend-verified"></i>${verified} ${ctTr({ fr: 'certifiés', en: 'certified', ar: 'موثّق' })}</span>
        <span><i class="legend-pending"></i>${pending} ${ctTr({ fr: 'en attente', en: 'pending', ar: 'قيد التحقق' })}</span>
      </div>
    </article>
    <article class="card uni-panel">
      <div class="card-head">
        <div>
          <h2>${ctTr({ fr: 'Répartition par diplôme', en: 'Breakdown by degree', ar: 'التوزيع حسب الشهادة' })}</h2>
          <p>${catText}</p>
        </div>
        <span class="badge">${total} ${ctTr({ fr: 'profils', en: 'profiles', ar: 'ملفات' })}</span>
      </div>
      <div class="degree-list">
        ${degrees.map(([deg, count]) => `<div class="degree-row"><span>${esc(trDeg(deg))}</span><span class="degree-track" aria-hidden="true"><i style="width:${Math.round(count / maxDegree * 100)}%"></i></span><b>${count}</b></div>`).join('')}
      </div>
    </article>`;
}

function studentRow(s, full = true) {
  const arrow = ctLang() === 'ar' ? '←' : '→';
  const person = `<span class="person"><i class="initials">${esc(s.first[0] + s.last[0])}</i><span><b>${esc(s.first)} ${esc(s.last)}</b><small class="uni-sub-id">${esc(s.matricule || 'AMO-' + s.year)}</small></span></span>`;
  if (!full) {
    return `<tr><td>${person}</td><td>${esc(trDeg(s.degree))}</td><td>${esc(trSpec(s.specialty))}</td><td>${s.year}</td><td>${avgPill(s.avg)}</td><td>${statusBadge(s.verified)}</td><td><button class="link-button" type="button" data-open-student="${s.id}">${ctTr({ fr: 'Dossier', en: 'File', ar: 'الملف' })} ${arrow}</button></td></tr>`;
  }
  return `<tr><td>${person}</td><td>${esc(trDeg(s.degree))}</td><td>${esc(trSpec(s.specialty))}</td><td>${s.year}</td><td>${avgPill(s.avg)}</td><td>${statusBadge(s.verified)}</td><td class="uni-row-actions"><button class="link-button" type="button" data-open-student="${s.id}">${ctTr({ fr: 'Dossier', en: 'File', ar: 'الملف' })}</button><button class="link-button uni-action-toggle" type="button" data-verify="${s.id}">${s.verified ? ctTr({ fr: 'Révoquer', en: 'Revoke', ar: 'إلغاء' }) : ctTr({ fr: 'Certifier', en: 'Certify', ar: 'توثيق' })}</button></td></tr>`;
}

function renderRecent() {
  $('recentStudents').innerHTML = students.slice(0, 5).map(s => studentRow(s, false)).join('');
}

function getFilteredStudents() {
  const form = $('studentFilters');
  if (!form) return students;
  const f = new FormData(form);
  const q = (f.get('query') || '').toLowerCase().trim();
  const degree = f.get('degree') || '';
  const year = f.get('year') || '';
  const verified = f.get('verified') || '';
  return students.filter(s => {
    const hay = `${s.first} ${s.last} ${s.matricule || ''} ${s.specialty} ${trSpec(s.specialty)} ${s.degree}`.toLowerCase();
    return (!q || hay.includes(q))
      && (!degree || s.degree === degree)
      && (!year || String(s.year) === year)
      && (verified === '' || s.verified === (verified === 'true'));
  });
}

function renderStudents() {
  const rows = getFilteredStudents();
  $('studentRows').innerHTML = rows.map(s => studentRow(s, true)).join('')
    || `<tr><td colspan="7">${ctTr({ fr: 'Aucun diplômé ne correspond aux filtres.', en: 'No graduates match the filters.', ar: 'لا يوجد خريجون مطابقون للفلاتر.' })}</td></tr>`;
  const lang = ctLang();
  $('studentCount').textContent = lang === 'en' ? `${rows.length} graduate(s) shown` : lang === 'ar' ? `${rows.length} خريج معروض` : `${rows.length} diplômé(s) affiché(s)`;
}

function renderVerification() {
  const pending = students.filter(s => !s.verified);
  const verified = students.filter(s => s.verified);
  const reqs = readReqs();
  const total = students.length || 1;
  const pct = Math.round(verified.length / total * 100);

  if ($('verifPendingCount')) $('verifPendingCount').textContent = pending.length;
  if ($('verifVerifiedCount')) $('verifVerifiedCount').textContent = verified.length;
  if ($('verifRequestsCount')) $('verifRequestsCount').textContent = reqs.length;
  if ($('verifyAllBtn')) {
    $('verifyAllBtn').disabled = pending.length === 0;
    $('verifyAllBtn').hidden = verifTab !== 'pending' || pending.length === 0;
  }

  document.querySelectorAll('[data-verif-tab]').forEach(btn => {
    const active = btn.getAttribute('data-verif-tab') === verifTab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  if ($('verifProgressWrap')) {
    $('verifProgressWrap').innerHTML = `<div class="uni-verif-meter-label"><span>${ctTr({ fr: 'Taux de certification', en: 'Certification rate', ar: 'نسبة المصادقة' })}</span><b>${verified.length} / ${students.length} (${pct}%)</b></div><div class="analytics-meter"><span style="width:${pct}%"></span></div>`;
  }

  const reqWrap = $('accountRequestsWrap');
  const cards = $('verificationCards');

  if (verifTab === 'requests') {
    cards.innerHTML = '';
    if (!reqs.length) {
      reqWrap.innerHTML = `<article class="card empty-state"><h3>${ctTr({ fr: 'Aucune demande d’ouverture de compte', en: 'No account registration requests', ar: 'لا توجد طلبات فتح حسابات' })}</h3><p>${ctTr({ fr: 'Les demandes soumises depuis la page de connexion apparaîtront ici.', en: 'Requests submitted from the sign-in page will appear here.', ar: 'ستظهر الطلبات المرسلة من صفحة تسجيل الدخول هنا.' })}</p></article>`;
      return;
    }
    reqWrap.innerHTML = `<div class="candidate-grid">${reqs.map(r => `
      <article class="candidate-card uni-verif-card">
        <div class="candidate-head"><i class="initials">${esc((r.name || 'CT').slice(0, 2).toUpperCase())}</i><div><h3>${esc(r.name)}</h3><p>${esc(r.specialty)} · ${esc(r.university)}</p></div></div>
        <div class="candidate-meta">${r.role === 'company' ? ctTr({ fr: 'Registre de Commerce :', en: 'Commercial register:', ar: 'السجل التجاري:' }) : ctTr({ fr: 'Matricule PROGRES :', en: 'PROGRES ID:', ar: 'رقم التسجيل:' })} <b>${esc(r.matricule)}</b><br>${esc(r.email)}</div>
        <div class="uni-card-foot">${r.status === 'verified' ? `<span class="badge verified">✓ ${ctTr({ fr: 'Compte activé', en: 'Account activated', ar: 'الحساب مفعّل' })}</span>` : `<button class="button primary" type="button" data-approve-req="${r.id}">${ctTr({ fr: 'Vérifier & Activer', en: 'Verify & Activate', ar: 'تحقق وتفعيل' })}</button>`}</div>
      </article>`).join('')}</div>`;
    return;
  }

  reqWrap.innerHTML = '';
  const list = verifTab === 'verified' ? verified : pending;
  if (!list.length) {
    cards.innerHTML = verifTab === 'pending'
      ? `<article class="card empty-state"><h3>✓ ${ctTr({ fr: 'Tous les diplômes sont certifiés', en: 'All degrees are certified', ar: 'جميع الشهادات موثّقة' })}</h3><p>${ctTr({ fr: 'Aucun dossier n’est en attente de validation.', en: 'No records are awaiting validation.', ar: 'لا توجد ملفات بانتظار المصادقة.' })}</p></article>`
      : `<article class="card empty-state"><h3>${ctTr({ fr: 'Aucun diplôme certifié', en: 'No certified degrees', ar: 'لا توجد شهادات موثّقة' })}</h3><p>${ctTr({ fr: 'Validez des dossiers depuis l’onglet En attente.', en: 'Certify files from the Pending tab.', ar: 'صادق على الملفات من تبويب قيد الانتظار.' })}</p></article>`;
    return;
  }

  cards.innerHTML = list.map(s => `
    <article class="candidate-card uni-verif-card">
      <div class="candidate-head">
        <i class="initials">${esc(s.first[0] + s.last[0])}</i>
        <div><h3>${esc(s.first)} ${esc(s.last)}</h3><p>${esc(trDeg(s.degree))} · ${esc(trSpec(s.specialty))}</p></div>
        ${statusBadge(s.verified)}
      </div>
      <div class="uni-verif-meta">
        <div><small>${ctTr({ fr: 'Matricule', en: 'ID', ar: 'الرقم' })}</small><b>${esc(s.matricule)}</b></div>
        <div><small>${ctTr({ fr: 'Moyenne', en: 'Average', ar: 'المعدل' })}</small><b>${Number(s.avg).toFixed(2)} /20</b></div>
        <div><small>${ctTr({ fr: 'Crédits', en: 'Credits', ar: 'الأرصدة' })}</small><b>${esc(s.credits || '—')}</b></div>
        <div><small>${ctTr({ fr: 'Année', en: 'Year', ar: 'السنة' })}</small><b>${s.year}</b></div>
      </div>
      <div class="uni-card-foot">
        <button class="btn light small" type="button" data-open-student="${s.id}">${ctTr({ fr: 'Consulter le dossier', en: 'View file', ar: 'معاينة الملف' })}</button>
        <button class="button ${s.verified ? 'secondary' : 'primary'}" type="button" data-verify="${s.id}">${s.verified ? ctTr({ fr: 'Retirer la validation', en: 'Revoke validation', ar: 'إلغاء المصادقة' }) : ctTr({ fr: '✓ Certifier le diplôme', en: '✓ Certify degree', ar: '✓ توثيق الشهادة' })}</button>
      </div>
    </article>`).join('');
}

function openStudentDialog(id) {
  const s = students.find(x => x.id === Number(id));
  if (!s) return;
  $('studentDetail').innerHTML = `
    ${statusBadge(s.verified)}
    <h2>${esc(s.first)} ${esc(s.last)}</h2>
    <p>${esc(trDeg(s.degree))} · ${esc(trSpec(s.specialty))} · Akli Mohand Oulhadj (${s.year})</p>
    <div class="uni-detail-grid">
      <div><small>${ctTr({ fr: 'Matricule PROGRES', en: 'PROGRES ID', ar: 'رقم التسجيل' })}</small><b>${esc(s.matricule)}</b></div>
      <div><small>${ctTr({ fr: 'Moyenne générale', en: 'Overall average', ar: 'المعدل العام' })}</small><b>${Number(s.avg).toFixed(2)} / 20</b></div>
      <div><small>${ctTr({ fr: 'Crédits', en: 'Credits', ar: 'الأرصدة' })}</small><b>${esc(s.credits || '—')}</b></div>
      <div><small>${ctTr({ fr: 'Session', en: 'Session', ar: 'الدورة' })}</small><b>${esc(s.session || 'Session normale')}</b></div>
    </div>
    <p class="legal-note" style="margin:12px 0 16px">${ctTr({ fr: 'Seule l’université est habilitée à certifier ou révoquer ce diplôme. Dans la version connectée, les relevés détaillés proviennent de PROGRES.', en: 'Only the university can certify or revoke this degree. In the connected version, detailed transcripts come from PROGRES.', ar: 'الجامعة وحدها مخوّلة بتوثيق أو إلغاء هذه الشهادة. في النسخة المتصلة تأتي كشوف النقاط من PROGRES.' })}</p>
    <button class="button ${s.verified ? 'secondary' : 'primary'}" type="button" id="dialogVerifyBtn">${s.verified ? ctTr({ fr: 'Retirer la validation', en: 'Revoke validation', ar: 'إلغاء المصادقة' }) : ctTr({ fr: '✓ Certifier le diplôme', en: '✓ Certify degree', ar: '✓ توثيق الشهادة' })}</button>`;
  $('studentDialog').showModal();
  $('dialogVerifyBtn').onclick = () => {
    toggleVerification(s.id);
    $('studentDialog').close();
    notify(s.verified ? ctTr({ fr: 'Diplôme certifié avec succès.', en: 'Degree certified successfully.', ar: 'تم توثيق الشهادة بنجاح.' }) : ctTr({ fr: 'Validation retirée.', en: 'Validation revoked.', ar: 'تم إلغاء المصادقة.' }));
  };
}

function exportCsv() {
  const rows = getFilteredStudents();
  const header = ['Matricule', 'Nom', 'Prénom', 'Diplôme', 'Spécialité', 'Année', 'Moyenne', 'Crédits', 'Session', 'Statut'];
  const csvEsc = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [header.map(csvEsc).join(';')].concat(
    rows.map(s => [s.matricule, s.last, s.first, s.degree, s.specialty, s.year, s.avg, s.credits, s.session, s.verified ? 'Vérifié' : 'À vérifier'].map(csvEsc).join(';'))
  );
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'registre-diplomes-akli-mohand-oulhadj.csv';
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 100);
  notify(ctTr({ fr: 'Registre exporté en CSV.', en: 'Directory exported as CSV.', ar: 'تم تصدير السجل بصيغة CSV.' }));
}

function toggleVerification(id) {
  const s = students.find(x => x.id === Number(id));
  if (!s) return;
  s.verified = !s.verified;
  save();
  renderAll();
}

function renderAll() {
  renderStats();
  renderRecent();
  if ($('view-students')) renderStudents();
  renderVerification();
}

document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => view(b.dataset.view)));
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => view(b.dataset.jump)));
$('uniBackToHub')?.addEventListener('click', () => view('hub'));
document.querySelectorAll('[data-verif-tab]').forEach(b => b.addEventListener('click', () => {
  verifTab = b.getAttribute('data-verif-tab');
  renderVerification();
}));
$('studentFilters')?.addEventListener('submit', e => { e.preventDefault(); renderStudents(); });
$('studentFilters')?.addEventListener('input', renderStudents);
$('exportCsvBtn')?.addEventListener('click', exportCsv);
$('exportCsvQuick')?.addEventListener('click', exportCsv);
$('verifyAllBtn')?.addEventListener('click', () => {
  const pending = students.filter(s => !s.verified);
  if (!pending.length) return;
  pending.forEach(s => { s.verified = true; });
  save();
  renderAll();
  notify(ctTr({ fr: `${pending.length} diplôme(s) certifié(s).`, en: `${pending.length} degree(s) certified.`, ar: `تم توثيق ${pending.length} شهادة.` }));
});
$('closeStudentDialog')?.addEventListener('click', () => $('studentDialog').close());

document.body.addEventListener('click', e => {
  const openBtn = e.target.closest('[data-open-student]');
  if (openBtn) { openStudentDialog(openBtn.dataset.openStudent); return; }
  const reqBtn = e.target.closest('[data-approve-req]');
  if (reqBtn) {
    const id = Number(reqBtn.dataset.approveReq);
    try {
      const reqs = readReqs();
      const target = reqs.find(r => r.id === id);
      if (target) {
        target.status = 'verified';
        localStorage.setItem('ct-reg-requests', JSON.stringify(reqs));
        renderVerification();
        notify(ctTr({ fr: 'Compte vérifié et activé : l’utilisateur peut maintenant se connecter.', en: 'Account verified and activated: user can now sign in.', ar: 'تم التحقق وتفعيل الحساب: يمكن للمستخدم الآن تسجيل الدخول.' }));
      }
    } catch {}
    return;
  }
  const b = e.target.closest('[data-verify]');
  if (b) {
    const target = students.find(x => x.id === Number(b.dataset.verify));
    toggleVerification(b.dataset.verify);
    notify(target && target.verified ? ctTr({ fr: 'Diplôme certifié.', en: 'Degree certified.', ar: 'تم توثيق الشهادة.' }) : ctTr({ fr: 'Validation retirée.', en: 'Validation revoked.', ar: 'تم إلغاء المصادقة.' }));
  }
});

$('resetUniversity')?.addEventListener('click', () => {
  students = structuredClone(initialStudents);
  try { localStorage.removeItem('ct-university-demo'); } catch {}
  verifTab = 'pending';
  renderAll();
  notify(ctTr({ fr: 'Données fictives réinitialisées.', en: 'Fictional data reset.', ar: 'تمت إعادة ضبط البيانات التجريبية.' }));
});

document.addEventListener('ct:langchange', () => {
  $('crumb').textContent = ctTr(crumbsI18n[currentView]);
  $('pageTitle').textContent = ctTr(titlesI18n[currentView][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[currentView][1]);
  renderAll();
  syncUniPrefsControls();
});
document.addEventListener('ct:themechange', syncUniPrefsControls);

const UNI_PREFS_KEY = 'ct-university-prefs';
const defaultUniPrefs = { email: 'scolarite@univ-bouira.dz', alerts: true, frequency: 'day', manualReview: true };
function loadUniPrefs() {
  try { return { ...defaultUniPrefs, ...(JSON.parse(localStorage.getItem(UNI_PREFS_KEY) || '{}') || {}) }; }
  catch { return { ...defaultUniPrefs }; }
}
function syncUniPrefsControls() {
  const theme = (window.ctPreferences && window.ctPreferences.getTheme()) || 'dark';
  const lang = ctLang();
  document.querySelectorAll('[data-set-theme]').forEach(b => {
    const on = b.getAttribute('data-set-theme') === theme;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  document.querySelectorAll('[data-set-lang]').forEach(b => {
    const on = b.getAttribute('data-set-lang') === lang;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
function initUniPrefs() {
  const form = $('uniPrefsForm');
  if (!form) return;
  const applyValues = p => {
    if ($('uniPrefEmail')) $('uniPrefEmail').value = p.email || '';
    if ($('uniPrefAlerts')) $('uniPrefAlerts').checked = !!p.alerts;
    if ($('uniPrefFreq')) { $('uniPrefFreq').value = p.frequency || 'day'; $('uniPrefFreq').disabled = !p.alerts; }
    if ($('uniPrefReview')) $('uniPrefReview').checked = !!p.manualReview;
  };
  applyValues(loadUniPrefs());
  syncUniPrefsControls();
  $('uniPrefAlerts')?.addEventListener('change', () => {
    if ($('uniPrefFreq')) $('uniPrefFreq').disabled = !$('uniPrefAlerts').checked;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const next = {
      email: ($('uniPrefEmail')?.value || '').trim(),
      alerts: !!$('uniPrefAlerts')?.checked,
      frequency: $('uniPrefFreq')?.value || 'day',
      manualReview: !!$('uniPrefReview')?.checked
    };
    try { localStorage.setItem(UNI_PREFS_KEY, JSON.stringify(next)); } catch {}
    notify(ctTr({ fr: 'Préférences enregistrées.', en: 'Preferences saved.', ar: 'تم حفظ التفضيلات.' }));
  });
  $('uniPrefsReset')?.addEventListener('click', () => {
    try { localStorage.removeItem(UNI_PREFS_KEY); } catch {}
    applyValues(defaultUniPrefs);
    notify(ctTr({ fr: 'Préférences réinitialisées.', en: 'Preferences reset.', ar: 'تمت إعادة ضبط التفضيلات.' }));
  });
  document.querySelectorAll('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
    window.ctPreferences?.setTheme(b.getAttribute('data-set-theme'));
    syncUniPrefsControls();
  }));
  document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => {
    window.ctPreferences?.setLang(b.getAttribute('data-set-lang'));
    syncUniPrefsControls();
  }));
}

initUniPrefs();
renderAll();
