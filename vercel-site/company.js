/* Espace entreprise de démonstration : toutes les données sont fictives et locales. */
const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const fakeProfiles = [
  { id: 'ib', name: 'Ibtessam K.', initials: 'IK', title: { fr: 'Cybersécurité · Docteure vétérinaire', en: 'Cybersecurity · Doctor of Veterinary Medicine', ar: 'الأمن السيبراني · دكتورة بيطرية' }, degree: { fr: 'Doctorat · Université d’Alger 1', en: 'PhD · University of Algiers 1', ar: 'دكتوراه · جامعة الجزائر 1' }, city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, cityFr: 'Alger', degreeKey: 'Doctorat', skills: ['Python', 'Linux', 'Réseaux'], available: true, verified: true },
  { id: 'am', name: 'Amine B.', initials: 'AB', title: { fr: 'Développeur Java', en: 'Java Developer', ar: 'مطوّر جافا' }, degree: { fr: 'Master · Akli Mohand Oulhadj', en: 'Master · Akli Mohand Oulhadj', ar: 'ماستر · أكلي محند أولحاج' }, city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, cityFr: 'Alger', degreeKey: 'Master', skills: ['Java', 'Spring Boot', 'SQL', 'Git'], available: true, verified: true },
  { id: 'sa', name: 'Sarah M.', initials: 'SM', title: { fr: 'Gestion et comptabilité', en: 'Management & Accounting', ar: 'التسيير والمحاسبة' }, degree: { fr: 'Licence · Université Constantine 1', en: 'Bachelor · University Constantine 1', ar: 'ليسانس · جامعة قسنطينة 1' }, city: { fr: 'Constantine', en: 'Constantine', ar: 'قسنطينة' }, cityFr: 'Constantine', degreeKey: 'Licence', skills: ['Excel', 'Comptabilité', 'Gestion'], available: true, verified: false },
  { id: 'ya', name: 'Yacine T.', initials: 'YT', title: { fr: 'Ingénieur Génie civil', en: 'Civil Engineer', ar: 'مهندس مدني' }, degree: { fr: 'Ingénieur · Université d’Alger 1', en: 'Engineer · University of Algiers 1', ar: 'مهندس · جامعة الجزائر 1' }, city: { fr: 'Blida', en: 'Blida', ar: 'البليدة' }, cityFr: 'Blida', degreeKey: 'Ingénieur', skills: ['AutoCAD', 'BTP', 'Chantier'], available: true, verified: true },
  { id: 'li', name: 'Lina H.', initials: 'LH', title: { fr: 'Marketing digital', en: 'Digital Marketing', ar: 'التسويق الرقمي' }, degree: { fr: 'Master · Université Oran 1', en: 'Master · University Oran 1', ar: 'ماستر · جامعة وهران 1' }, city: { fr: 'Oran', en: 'Oran', ar: 'وهران' }, cityFr: 'Oran', degreeKey: 'Master', skills: ['SEO', 'Réseaux sociaux', 'Contenu'], available: true, verified: true },
  { id: 'wa', name: 'Walid R.', initials: 'WR', title: { fr: 'Data Science', en: 'Data Science', ar: 'علوم البيانات' }, degree: { fr: 'Master · Akli Mohand Oulhadj', en: 'Master · Akli Mohand Oulhadj', ar: 'ماستر · أكلي محند أولحاج' }, city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, cityFr: 'Alger', degreeKey: 'Master', skills: ['Python', 'SQL', 'Power BI'], available: true, verified: true },
  { id: 'ka', name: 'Karim D.', initials: 'KD', title: { fr: 'Réseaux informatiques', en: 'Computer Networks', ar: 'شبكات الإعلام الآلي' }, degree: { fr: 'Master · Akli Mohand Oulhadj', en: 'Master · Akli Mohand Oulhadj', ar: 'ماستر · أكلي محند أولحاج' }, city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, cityFr: 'Alger', degreeKey: 'Master', skills: ['Linux', 'Réseaux', 'Sécurité'], available: false, verified: true }
];

const baseOffers = [
  { id: 1, title: 'Développeur Java Junior', specialty: 'Informatique', city: 'Alger', level: 'Master', skills: 'Java, Spring Boot, SQL', type: 'CDI', open: true },
  { id: 2, title: 'Analyste Data', specialty: 'Data Science', city: 'Alger', level: 'Master', skills: 'Python, SQL, Power BI', type: 'CDI', open: true },
  { id: 3, title: 'Technicien Réseaux', specialty: 'Réseaux', city: 'Blida', level: 'Licence', skills: 'Linux, Réseaux', type: 'CDD', open: true },
  { id: 4, title: 'Ingénieur Chantier', specialty: 'Génie civil', city: 'Oran', level: 'Ingénieur', skills: 'AutoCAD, BTP', type: 'CDI', open: true }
];

const baseApps = [
  { id: 101, profile: 'am', profileName: 'Amine B.', role: 'Développeur Java Junior', status: 'review', history: ['Candidature reçue', 'En examen'] },
  { id: 102, profile: 'wa', profileName: 'Walid R.', role: 'Analyste Data', status: 'shortlist', history: ['Candidature reçue', 'En examen', 'Présélection'] },
  { id: 103, profile: 'ib', profileName: 'Ibtessam K.', role: 'Technicien Réseaux', status: 'interview', history: ['Candidature reçue', 'En examen', 'Admise · présélection', 'Entretien planifié'] },
  { id: 104, profile: 'sa', profileName: 'Sarah M.', role: 'Analyste Data', status: 'accepted', history: ['Candidature reçue', 'En examen', 'Admise · présélection', 'Entretien réalisé', 'Acceptée'] },
  { id: 105, profile: 'li', profileName: 'Lina H.', role: 'Community Manager', status: 'review', history: ['Candidature reçue', 'En examen'] },
  { id: 106, profile: 'ka', profileName: 'Karim D.', role: 'Technicien Réseaux', status: 'hired', history: ['Candidature reçue', 'En examen', 'Admise · présélection', 'Entretien réalisé', 'Recruté'] }
];

const initial = { profiles: fakeProfiles, offers: baseOffers, apps: baseApps };
let data;
try {
  data = JSON.parse(localStorage.getItem('ct-company-demo') || 'null') || structuredClone(initial);
} catch {
  data = structuredClone(initial);
}

const labelsI18n = {
  review: { fr: 'À examiner', en: 'To review', ar: 'للمراجعة' },
  shortlist: { fr: 'Présélection / admis', en: 'Shortlisted', ar: 'قائمة أولية / مقبول' },
  interview: { fr: 'Entretien', en: 'Interview', ar: 'مقابلة' },
  accepted: { fr: 'Acceptée', en: 'Accepted', ar: 'مقبول نهائياً' },
  hired: { fr: 'Employé', en: 'Hired', ar: 'موظف' },
  rejected: { fr: 'Refusée', en: 'Rejected', ar: 'مرفوض' }
};

const actionsI18n = {
  shortlist: { fr: 'Admettre en présélection', en: 'Move to shortlist', ar: 'نقل إلى القائمة الأولية' },
  interview: { fr: 'Proposer un entretien', en: 'Propose an interview', ar: 'اقتراح مقابلة' },
  accepted: { fr: 'Accepter après entretien', en: 'Accept after interview', ar: 'قبول بعد المقابلة' },
  hired: { fr: 'Marquer employé', en: 'Mark as hired', ar: 'تعيين كموظف' },
  rejected: { fr: 'Refuser', en: 'Reject', ar: 'رفض' }
};

const titlesI18n = {
  hub: [
    { fr: 'Bonjour, équipe RH', en: 'Hello, HR team', ar: 'مرحباً فريق الموارد البشرية' },
    { fr: 'Choisissez une rubrique pour accéder à son contenu.', en: 'Select a section to open its content.', ar: 'اختر قسماً للدخول إلى محتواه.' }
  ],
  dashboard: [
    { fr: 'Bonjour, équipe RH', en: 'Hello, HR team', ar: 'مرحباً فريق الموارد البشرية' },
    { fr: 'Voici l’activité récente de votre espace.', en: 'Here is the recent activity in your portal.', ar: 'إليك النشاط الأخير في فضائك.' }
  ],
  profiles: [
    { fr: 'Recherche de profils', en: 'Profile search', ar: 'البحث عن الكفاءات' },
    { fr: 'Affinez votre recherche selon les exigences du poste.', en: 'Refine your search according to the job requirements.', ar: 'دقّق بحثك وفق متطلبات المنصب.' }
  ],
  offers: [
    { fr: 'Offres d’emploi', en: 'Job offers', ar: 'عروض العمل' },
    { fr: 'Publiez et gérez les offres de votre entreprise.', en: 'Publish and manage your company’s job offers.', ar: 'انشر وأدر عروض العمل الخاصة بمؤسستك.' }
  ],
  applications: [
    { fr: 'Candidatures', en: 'Applications', ar: 'الترشحات' },
    { fr: 'Suivez chaque dossier dans le parcours de recrutement.', en: 'Track each file through the hiring pipeline.', ar: 'تابع كل ملف عبر مسار التوظيف.' }
  ],
  messages: [
    { fr: 'Messages', en: 'Messages', ar: 'الرسائل' },
    { fr: 'La messagerie réelle n’est pas activée dans le prototype.', en: 'Real messaging is not enabled in this prototype.', ar: 'المراسلة الحقيقية غير مفعلة في هذا النموذج.' }
  ],
  settings: [
    { fr: 'Paramètres', en: 'Settings', ar: 'الإعدادات' },
    { fr: 'Informations du compte entreprise de démonstration.', en: 'Details of the demo company account.', ar: 'معلومات حساب المؤسسة التجريبي.' }
  ]
};

const crumbsI18n = {
  hub: { fr: 'Accueil', en: 'Home', ar: 'الرئيسية' },
  dashboard: { fr: 'Vue d’ensemble', en: 'Overview', ar: 'نظرة عامة' },
  profiles: { fr: 'Profils', en: 'Profiles', ar: 'الملفات' },
  offers: { fr: 'Offres d’emploi', en: 'Job offers', ar: 'عروض العمل' },
  applications: { fr: 'Candidatures', en: 'Applications', ar: 'الترشحات' },
  messages: { fr: 'Messages', en: 'Messages', ar: 'الرسائل' },
  settings: { fr: 'Paramètres', en: 'Settings', ar: 'الإعدادات' }
};

let currentView = 'hub';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const txt = v => (v && typeof v === 'object') ? ctTr(v) : String(v ?? '');
function save() { try { localStorage.setItem('ct-company-demo', JSON.stringify(data)); } catch {} }
function toast(text) { let t = document.querySelector('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); } t.textContent = text; clearTimeout(toast.timer); toast.timer = setTimeout(() => t.remove(), 2800); }
function profile(id) { return data.profiles.find(p => p.id === id) || fakeProfiles.find(p => p.id === id); }
function statusPill(key) { return `<span class="status ${key}">${ctTr(labelsI18n[key]) || key}</span>`; }

function view(name) {
  currentView = name;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === name));
  $('crumb').textContent = ctTr(crumbsI18n[name]);
  $('pageTitle').textContent = ctTr(titlesI18n[name][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[name][1]);
  if ($('coBackToHub')) $('coBackToHub').hidden = name === 'hub';
  renderAll();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const $ = id => document.getElementById(id);

function renderStats() {
  const upcoming = data.apps.filter(a => a.status === 'interview').length;
  $('stats').innerHTML = [
    [ctTr({ fr: 'Offres actives', en: 'Active offers', ar: 'العروض النشطة' }), data.offers.filter(o => o.open).length, ctTr({ fr: 'Postes ouverts de démonstration', en: 'Demo open positions', ar: 'مناصب تجريبية مفتوحة' }), 'OF'],
    [ctTr({ fr: 'Candidatures', en: 'Applications', ar: 'الترشحات' }), data.apps.length, ctTr({ fr: 'Dossiers conservés', en: 'Archived & active files', ar: 'ملفات محفوظة' }), 'CA'],
    [ctTr({ fr: 'Profils disponibles', en: 'Available profiles', ar: 'الملفات المتاحة' }), data.profiles.filter(p => p.available).length, ctTr({ fr: 'Données fictives', en: 'Fictional data', ar: 'بيانات تجريبية' }), 'PR'],
    [ctTr({ fr: 'Entretiens simulés', en: 'Simulated interviews', ar: 'مقابلات محاكاة' }), upcoming, ctTr({ fr: 'Après présélection', en: 'After shortlisting', ar: 'بعد القائمة الأولية' }), 'EN']
  ].map(([label, value, detail, icon]) => `<article class="stat-card"><div class="stat-head"><span>${label}</span><i class="stat-icon">${icon}</i></div><div class="stat-value">${value}</div><div class="stat-change">${detail}</div></article>`).join('');
}

function renderSupportingStats() {
  const waiting = data.apps.filter(a => a.status === 'review').length;
  const verified = data.profiles.filter(p => p.verified).length;
  const totalProfiles = data.profiles.length;
  const verifiedRate = totalProfiles ? Math.round(verified / totalProfiles * 100) : 0;
  const openOffers = data.offers.filter(o => o.open);
  const activeApps = data.apps.filter(a => !['hired', 'rejected'].includes(a.status));
  const coveredOffers = openOffers.filter(o => activeApps.some(a => a.role === o.title)).length;
  const lang = ctLang();
  const profileNote = totalProfiles
    ? (lang === 'en' ? `${verified} verified profile(s) out of ${totalProfiles}` : lang === 'ar' ? `${verified} ملف موثّق من أصل ${totalProfiles}` : `${verified} profil${verified === 1 ? '' : 's'} vérifié${verified === 1 ? '' : 's'} sur ${totalProfiles}`)
    : ctTr({ fr: 'Aucun profil de démonstration', en: 'No demo profiles', ar: 'لا توجد ملفات تجريبية' });
  const offerNote = openOffers.length
    ? (lang === 'en' ? `${coveredOffers} of ${openOffers.length} open offers with active file` : lang === 'ar' ? `${coveredOffers} من أصل ${openOffers.length} عروض مفتوحة بملف نشط` : `${coveredOffers} sur ${openOffers.length} offres ouvertes avec dossier actif`)
    : ctTr({ fr: 'Aucune offre ouverte', en: 'No open offers', ar: 'لا توجد عروض مفتوحة' });
  const items = [
    [ctTr({ fr: 'À examiner', en: 'To review', ar: 'للمراجعة' }), waiting, ctTr({ fr: 'Candidatures en attente de première revue', en: 'Applications awaiting initial review', ar: 'ترشحات بانتظار المراجعة الأولى' }), 'AT'],
    [ctTr({ fr: 'Diplômes vérifiés', en: 'Verified degrees', ar: 'الشهادات الموثّقة' }), `${verifiedRate}%`, profileNote, 'DV'],
    [ctTr({ fr: 'Offres avec dossiers actifs', en: 'Offers with active files', ar: 'عروض بملفات نشطة' }), openOffers.length ? `${coveredOffers}/${openOffers.length}` : '0', offerNote, 'OF']
  ];
  $('secondaryStats').innerHTML = items.map(([label, value, note, icon]) => `<article class="secondary-stat" role="listitem"><div class="secondary-stat-top"><span>${label}</span><i class="secondary-stat-icon" aria-hidden="true">${icon}</i></div><strong class="secondary-stat-value">${value}</strong><span class="secondary-stat-note">${note}</span></article>`).join('');
}

function renderPipelineSummary() {
  const total = data.apps.length || 1;
  const stages = ['review', 'shortlist', 'interview', 'accepted'];
  $('pipelineSummary').innerHTML = stages.map(s => {
    const n = data.apps.filter(a => a.status === s).length;
    return `<div class="pipeline-row"><label>${ctTr(labelsI18n[s])}</label><div class="pipeline-track"><i style="width:${n ? Math.max(5, Math.round(n / total * 100)) : 0}%"></i></div><b>${n}</b></div>`;
  }).join('');
}

let compatibleOnly = true;

function profileTable() {
  const avail = data.profiles.filter(p => p.available);
  const pack = window.ctMatch ? window.ctMatch.rankProfilesForCompany(avail, data.offers, data.customNeed) : null;
  const rows = (pack ? pack.ranked.filter(r => r.compatible).map(r => r.profile) : avail).slice(0, 4);
  const arrow = ctLang() === 'ar' ? '←' : '→';
  $('recentCandidates').innerHTML = rows.map(p => `<tr><td><span class="person"><i class="initials">${p.initials}</i>${esc(p.name)}</span></td><td>${esc(txt(p.title))}</td><td><span class="badge available">${ctTr({ fr: 'Disponible', en: 'Available', ar: 'متاح' })}</span></td><td><span class="badge ${p.verified ? 'verified' : ''}">${p.verified ? ctTr({ fr: 'Vérifié', en: 'Verified', ar: 'موثّق' }) : ctTr({ fr: 'À vérifier', en: 'To verify', ar: 'قيد التحقق' })}</span></td><td><button class="link-button" data-profile="${p.id}">${ctTr({ fr: 'Voir', en: 'View', ar: 'عرض' })} ${arrow}</button></td></tr>`).join('') || `<tr><td colspan="5">${ctTr({ fr: 'Aucun profil disponible dans cette démo.', en: 'No available profiles in this demo.', ar: 'لا توجد ملفات متاحة في هذا العرض.' })}</td></tr>`;
}

function profileCard(item) {
  const p = item.profile || item;
  const match = item.matchPct || Math.max(72, 97 - p.id.charCodeAt(0) % 18);
  const domTxt = item.matchedDomain ? (item.matchedDomain[ctLang()] || item.matchedDomain.fr) : '';
  const arrow = ctLang() === 'ar' ? '←' : '→';
  const matchBadge = item.compatible !== false
    ? `<span class="ct-match-badge ok">✦ ${match}%${domTxt ? ' · ' + esc(domTxt) : ''}</span>`
    : `<span class="ct-match-badge off">${ctTr({ fr: 'Hors spécialité', en: 'Outside specialty', ar: 'خارج التخصص' })}</span>`;
  return `<article class="candidate-card"><div class="candidate-head"><i class="initials">${p.initials}</i><div><h3>${esc(p.name)}</h3><p>${esc(txt(p.title))}</p></div></div><div class="candidate-meta">${esc(txt(p.degree))}<br>⌖ ${esc(txt(p.city))} · ${ctTr({ fr: 'Disponible', en: 'Available', ar: 'متاح' })}</div><div class="candidate-skills">${p.skills.map(s => `<span>${esc(s)}</span>`).join('')}</div><div class="candidate-foot"><span class="match">${p.verified ? ctTr({ fr: '✓ Diplôme vérifié', en: '✓ Verified degree', ar: '✓ شهادة موثّقة' }) : ctTr({ fr: 'Vérification en attente', en: 'Verification pending', ar: 'بانتظار التوثيق' })} · ${matchBadge}</span><button data-profile="${p.id}">${ctTr({ fr: 'Consulter', en: 'Inspect', ar: 'معاينة' })} ${arrow}</button></div></article>`;
}

function renderProfiles() {
  const form = new FormData($('profileFilters'));
  const q = (form.get('query') || '').toLowerCase();
  const city = form.get('city') || '', level = form.get('level') || '';
  const avail = data.profiles.filter(p => p.available);
  const pack = window.ctMatch ? window.ctMatch.rankProfilesForCompany(avail, data.offers, data.customNeed) : null;
  const banner = $('companyNeedsBanner');
  if (banner && pack) {
    const doms = pack.needs.domains.slice(0, 3).map(d => d.label[ctLang()] || d.label.fr);
    banner.innerHTML = `<div class="ct-ai-needs-info"><b>✦ ${ctTr({ fr: 'Analyse des besoins de l’entreprise :', en: 'Company needs analysis:', ar: 'تحليل احتياجات المؤسسة:' })}</b> <span class="ct-ai-chips">${doms.map(n => `<span>${esc(n)}</span>`).join('') || `<span>${ctTr({ fr: 'Toutes spécialités', en: 'All specialties', ar: 'كل التخصصات' })}</span>`}</span></div><div class="ct-ai-needs-form"><input id="companyNeedInput" value="${esc(data.customNeed || '')}" placeholder="${ctTr({ fr: 'Préciser un besoin (ex. Java, Data, Réseaux)…', en: 'Specify a need (e.g. Java, Data, Networks)…', ar: 'حدّد حاجة (مثال: Java، بيانات، شبكات)…' })}"><button id="analyzeNeedsBtn" type="button" class="btn teal small">${ctTr({ fr: 'Analyser nos besoins', en: 'Analyze needs', ar: 'تحليل الاحتياجات' })}</button></div>`;
    $('analyzeNeedsBtn').onclick = () => {
      data.customNeed = $('companyNeedInput').value.trim();
      save();
      renderProfiles();
      toast(ctTr({ fr: 'Besoins analysés : candidats triés automatiquement.', en: 'Needs analyzed: candidates sorted automatically.', ar: 'تم تحليل الاحتياجات وفرز المترشحين تلقائياً.' }));
    };
    $('companyNeedInput').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('analyzeNeedsBtn').click(); } };
  }
  const source = pack ? pack.ranked.filter(r => !compatibleOnly || r.compatible) : avail.map(p => ({ profile: p, compatible: true, matchPct: 85 }));
  const list = source.filter(({ profile: p }) => {
    const pCity = p.cityFr || txt(p.city);
    const pDeg = typeof p.degree === 'object' ? `${p.degree.fr} ${p.degree.en} ${p.degree.ar}` : p.degree;
    const hay = `${p.name} ${typeof p.title === 'object' ? `${p.title.fr} ${p.title.en} ${p.title.ar}` : p.title} ${pDeg} ${typeof p.city === 'object' ? `${p.city.fr} ${p.city.en} ${p.city.ar}` : p.city} ${p.skills.join(' ')}`.toLowerCase();
    return (!city || pCity === city) && (!level || (p.degreeKey || pDeg).includes(level)) && (!q || hay.includes(q));
  });
  $('candidateGrid').innerHTML = list.map(profileCard).join('') || `<div class="card empty-state"><h3>${ctTr({ fr: 'Aucun profil compatible trouvé', en: 'No matching profiles found', ar: 'لم يتم العثور على أي ملف مطابق' })}</h3><p>${ctTr({ fr: 'Ajustez vos besoins ou affichez tous les profils.', en: 'Adjust your needs or show all profiles.', ar: 'عدّل الاحتياجات أو اعرض كل الملفات.' })}</p></div>`;
  const lang = ctLang();
  $('resultCount').textContent = lang === 'en' ? `${list.length} matching graduate(s)` : lang === 'ar' ? `${list.length} خريج مطابق لاحتياجاتكم` : `${list.length} diplômé(s) compatible(s) avec vos besoins`;
  const tog = $('toggleCompatibleProfiles');
  if (tog) {
    tog.textContent = compatibleOnly
      ? ctTr({ fr: 'Voir tous les profils', en: 'Show all profiles', ar: 'عرض كل الملفات' })
      : ctTr({ fr: 'Compatibles uniquement', en: 'Compatible only', ar: 'المطابقون فقط' });
    tog.onclick = () => { compatibleOnly = !compatibleOnly; renderProfiles(); };
  }
}

function renderOffers() {
  const lang = ctLang();
  $('companyOffers').innerHTML = data.offers.map(o => {
    const appCount = data.apps.filter(a => a.role === o.title).length;
    const countText = lang === 'en' ? `${appCount} fictional application(s)` : lang === 'ar' ? `${appCount} ترشح تجريبي` : `${appCount} candidature(s) fictive(s)`;
    return `<article class="offer-card"><div class="offer-top"><span class="badge ${o.open ? 'available' : ''}">${o.open ? ctTr({ fr: 'Ouverte', en: 'Open', ar: 'مفتوح' }) : ctTr({ fr: 'Fermée', en: 'Closed', ar: 'مغلق' })}</span><span class="badge">${esc(o.type)}</span></div><h3>${esc(o.title)}</h3><p>${esc(o.specialty)} · ${esc(o.level)} · ⌖ ${esc(o.city)}</p><p>${ctTr({ fr: 'Compétences :', en: 'Skills:', ar: 'المهارات:' })} ${esc(o.skills)}</p><div class="offer-bottom"><span class="badge">${countText}</span><button class="link-button" data-toggle-offer="${o.id}">${o.open ? ctTr({ fr: 'Fermer', en: 'Close', ar: 'إغلاق' }) : ctTr({ fr: 'Rouvrir', en: 'Reopen', ar: 'إعادة فتح' })}</button></div></article>`;
  }).join('') || `<div class="card empty-state">${ctTr({ fr: 'Aucune offre.', en: 'No offers.', ar: 'لا توجد عروض.' })}</div>`;
}

function renderApplications() {
  const stages = ['review', 'shortlist', 'interview', 'accepted'];
  const allStages = [...stages, 'hired', 'rejected'];
  const arrow = ctLang() === 'ar' ? ' ← ' : ' → ';
  $('applicationPipeline').innerHTML = stages.map(s => {
    const inStage = data.apps.filter(a => a.status === s);
    return `<section class="pipeline-column"><div class="column-head"><span>${ctTr(labelsI18n[s])}</span><b>${inStage.length}</b></div>${inStage.map(a => `<article class="application-card"><span class="person"><i class="initials">${profile(a.profile)?.initials || 'CT'}</i>${esc(a.profileName)}</span><p>${esc(a.role)}</p>${statusPill(s)}<select aria-label="${ctTr({ fr: 'Modifier le statut de', en: 'Update status for', ar: 'تعديل حالة' })} ${esc(a.profileName)}" data-status="${a.id}" data-current="${s}"><option value="">${ctTr({ fr: 'Mettre à jour…', en: 'Update…', ar: 'تحديث…' })}</option>${allStages.filter(n => n !== s && canTransition(s, n)).map(n => `<option value="${n}">${ctTr(actionsI18n[n] || labelsI18n[n])}</option>`).join('')}</select></article>`).join('') || `<div class="empty-state" style="padding:20px 5px">${ctTr({ fr: 'Aucun dossier', en: 'No files', ar: 'لا توجد ملفات' })}</div>`}</section>`;
  }).join('');
  const closed = data.apps.filter(a => ['hired', 'rejected'].includes(a.status));
  $('applicationHistory').innerHTML = closed.map(a => `<div class="review-row"><span class="person"><i class="initials">${profile(a.profile)?.initials || 'CT'}</i>${esc(a.profileName)} · ${esc(a.role)}</span><span>${a.history.map(esc).join(arrow)} · ${statusPill(a.status)}</span></div>`).join('') || `<p class="legal-note">${ctTr({ fr: 'Aucun dossier clôturé pour le moment.', en: 'No closed files yet.', ar: 'لا توجد ملفات مغلقة حالياً.' })}</p>`;
}

function canTransition(from, to) {
  const order = ['review', 'shortlist', 'interview', 'accepted', 'hired'];
  if (to === 'rejected') return from !== 'hired';
  return order.indexOf(to) === order.indexOf(from) + 1;
}

function renderAll() {
  renderStats();
  renderSupportingStats();
  renderPipelineSummary();
  profileTable();
  if ($('view-profiles').classList.contains('active')) renderProfiles();
  renderOffers();
  renderApplications();
}

function showProfile(id) {
  const p = profile(id);
  if (!p) return;
  $('profileDetail').innerHTML = `<span class="badge ${p.verified ? 'verified' : ''}">${p.verified ? ctTr({ fr: 'Diplôme vérifié', en: 'Verified degree', ar: 'شهادة موثّقة' }) : ctTr({ fr: 'Vérification en attente', en: 'Verification pending', ar: 'بانتظار التوثيق' })}</span><h2>${esc(p.name)}</h2><p><b>${esc(txt(p.title))}</b><br>${esc(txt(p.degree))}<br>⌖ ${esc(txt(p.city))} · ${p.available ? ctTr({ fr: 'Disponible', en: 'Available', ar: 'متاح' }) : ctTr({ fr: 'Employé', en: 'Hired', ar: 'موظف' })}</p><div class="dialog-skills">${p.skills.map(s => `<span>${esc(s)}</span>`).join('')}</div><p>${ctTr({ fr: 'Ce profil fictif présente uniquement des informations professionnelles. Les coordonnées privées ne sont pas visibles avant consentement dans une vraie plateforme.', en: 'This fictional profile shows professional details only. Private contact details are hidden until consent in a real platform.', ar: 'يعرض هذا الملف التجريبي المعلومات المهنية فقط. لا تظهر بيانات التواصل الخاصة قبل الموافقة في المنصة الحقيقية.' })}</p><button class="button primary" id="fakeContact">${ctTr({ fr: 'Simuler une prise de contact', en: 'Simulate contacting candidate', ar: 'محاكاة التواصل' })}</button>`;
  $('profileDialog').showModal();
  $('fakeContact').onclick = () => {
    toast(ctTr({ fr: 'Démonstration : aucun message réel n’a été envoyé.', en: 'Demo: no real message was sent.', ar: 'عرض توضيحي: لم يتم إرسال أي رسالة حقيقية.' }));
    $('profileDialog').close();
  };
}

function changeStatus(id, next) {
  const app = data.apps.find(a => a.id === Number(id));
  if (!app || !canTransition(app.status, next)) {
    toast(ctTr({ fr: 'Transition non autorisée dans le parcours.', en: 'Transition not allowed in the workflow.', ar: 'هذا الانتقال غير مسموح به في المسار.' }));
    return;
  }
  app.status = next;
  app.history.push(next === 'shortlist' ? 'Admise · présélection' : labelsI18n[next].fr);
  if (next === 'hired') {
    const p = profile(app.profile);
    if (p) p.available = false;
    data.apps.filter(a => a.profile === app.profile && a.id !== app.id && !['hired', 'rejected'].includes(a.status)).forEach(other => {
      other.status = 'rejected';
      other.history.push('Clôturée après recrutement');
    });
  }
  save();
  renderAll();
  toast(next === 'hired'
    ? ctTr({ fr: 'Recrutement simulé. Profil retiré des profils disponibles; historique conservé.', en: 'Hiring simulated. Profile removed from available list; history kept.', ar: 'تمت محاكاة التوظيف. أُزيل الملف من القائمة المتاحة مع حفظ السجل.' })
    : next === 'interview'
      ? ctTr({ fr: 'Entretien simulé après admission.', en: 'Interview simulated after shortlisting.', ar: 'تمت محاكاة المقابلة بعد القبول الأولي.' })
      : `${ctTr({ fr: 'Statut fictif mis à jour :', en: 'Fictional status updated:', ar: 'تم تحديث الحالة التجريبية:' })} ${ctTr(labelsI18n[next])}.`);
}

document.querySelectorAll('.nav-item').forEach(b => b.addEventListener('click', () => view(b.dataset.view)));
document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => view(b.dataset.jump)));
$('coBackToHub')?.addEventListener('click', () => view('hub'));
$('profileFilters').addEventListener('submit', e => { e.preventDefault(); renderProfiles(); });
$('profileFilters').addEventListener('input', renderProfiles);
document.body.addEventListener('click', e => {
  const p = e.target.closest('[data-profile]');
  if (p) showProfile(p.dataset.profile);
  const t = e.target.closest('[data-toggle-offer]');
  if (t) {
    const o = data.offers.find(x => x.id === Number(t.dataset.toggleOffer));
    if (o) {
      o.open = !o.open;
      save();
      renderAll();
      toast(o.open
        ? ctTr({ fr: 'Offre de démonstration rouverte.', en: 'Demo offer reopened.', ar: 'تمت إعادة فتح العرض التجريبي.' })
        : ctTr({ fr: 'Offre de démonstration fermée.', en: 'Demo offer closed.', ar: 'تم إغلاق العرض التجريبي.' }));
    }
  }
});
$('applicationPipeline').addEventListener('change', e => { if (e.target.matches('[data-status]') && e.target.value) changeStatus(e.target.dataset.status, e.target.value); });
$('openOfferForm').onclick = () => { $('offerForm').hidden = false; $('offerForm').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
$('closeOfferForm').onclick = () => { $('offerForm').hidden = true; };
$('offerForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target));
  data.offers.unshift({ id: Date.now(), title: f.title, specialty: f.specialty, city: f.city, level: f.level, skills: f.skills || 'À définir', type: 'CDI', open: true });
  save();
  e.target.reset();
  e.target.hidden = true;
  renderAll();
  toast(ctTr({ fr: 'Offre de démonstration enregistrée dans ce navigateur.', en: 'Demo offer saved in this browser.', ar: 'تم حفظ العرض التجريبي في هذا المتصفح.' }));
});
document.querySelector('.dialog-close').onclick = () => $('profileDialog').close();
$('resetDemo').onclick = () => {
  data = structuredClone(initial);
  localStorage.removeItem('ct-company-demo');
  renderAll();
  toast(ctTr({ fr: 'Données fictives réinitialisées.', en: 'Fictional data reset.', ar: 'تمت إعادة ضبط البيانات التجريبية.' }));
};
document.addEventListener('ct:langchange', () => {
  $('crumb').textContent = ctTr(crumbsI18n[currentView]);
  $('pageTitle').textContent = ctTr(titlesI18n[currentView][0]);
  $('pageSubtitle').textContent = ctTr(titlesI18n[currentView][1]);
  renderAll();
  syncPrefsControls();
});
document.addEventListener('ct:themechange', syncPrefsControls);

const CO_PREFS_KEY = 'ct-company-prefs';
const defaultCoPrefs = { email: 'rh@techalger.dz', wilaya: 'Alger', alerts: true, frequency: 'day', reminder: true };
function loadCoPrefs() {
  try { return { ...defaultCoPrefs, ...(JSON.parse(localStorage.getItem(CO_PREFS_KEY) || '{}') || {}) }; }
  catch { return { ...defaultCoPrefs }; }
}
function syncPrefsControls() {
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
function initCompanyPrefs() {
  const form = $('companyPrefsForm');
  if (!form) return;
  const applyValues = p => {
    if ($('coPrefEmail')) $('coPrefEmail').value = p.email || '';
    if ($('coPrefWilaya')) $('coPrefWilaya').value = p.wilaya || 'all';
    if ($('coPrefAlerts')) $('coPrefAlerts').checked = !!p.alerts;
    if ($('coPrefFreq')) { $('coPrefFreq').value = p.frequency || 'day'; $('coPrefFreq').disabled = !p.alerts; }
    if ($('coPrefReminder')) $('coPrefReminder').checked = !!p.reminder;
  };
  applyValues(loadCoPrefs());
  syncPrefsControls();
  $('coPrefAlerts')?.addEventListener('change', () => {
    if ($('coPrefFreq')) $('coPrefFreq').disabled = !$('coPrefAlerts').checked;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const next = {
      email: ($('coPrefEmail')?.value || '').trim(),
      wilaya: $('coPrefWilaya')?.value || 'all',
      alerts: !!$('coPrefAlerts')?.checked,
      frequency: $('coPrefFreq')?.value || 'day',
      reminder: !!$('coPrefReminder')?.checked
    };
    try { localStorage.setItem(CO_PREFS_KEY, JSON.stringify(next)); } catch {}
    toast(ctTr({ fr: 'Préférences enregistrées.', en: 'Preferences saved.', ar: 'تم حفظ التفضيلات.' }));
  });
  $('coPrefsReset')?.addEventListener('click', () => {
    try { localStorage.removeItem(CO_PREFS_KEY); } catch {}
    applyValues(defaultCoPrefs);
    toast(ctTr({ fr: 'Préférences réinitialisées.', en: 'Preferences reset.', ar: 'تمت إعادة ضبط التفضيلات.' }));
  });
  document.querySelectorAll('[data-set-theme]').forEach(b => b.addEventListener('click', () => {
    window.ctPreferences?.setTheme(b.getAttribute('data-set-theme'));
    syncPrefsControls();
  }));
  document.querySelectorAll('[data-set-lang]').forEach(b => b.addEventListener('click', () => {
    window.ctPreferences?.setLang(b.getAttribute('data-set-lang'));
    syncPrefsControls();
  }));
}

initCompanyPrefs();
renderAll();
