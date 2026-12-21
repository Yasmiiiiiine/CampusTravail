/* Parcours de candidature étudiant : démonstration fictive, stockée dans le navigateur. */
const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const namesI18n = {
  fr: ['Identité', 'Parcours académique', 'Formations', 'Expériences & compétences', 'Relevé de notes', 'Offres choisies', 'Récapitulatif'],
  en: ['Identity', 'Academic track', 'Training', 'Experience & skills', 'Transcripts', 'Selected offers', 'Summary'],
  ar: ['الهوية', 'المسار الأكاديمي', 'التكوينات', 'الخبرات والمهارات', 'كشف النقاط', 'العروض المختارة', 'الملخص']
};
const headsI18n = {
  fr: ['Commençons par vous connaître', 'Votre parcours académique', 'Vos formations complémentaires', 'Vos expériences et compétences', 'Vos relevés de notes', 'Choisissez vos offres', 'Relisez votre dossier'],
  en: ['Let’s get to know you', 'Your academic track', 'Your additional training', 'Your experience and skills', 'Academic transcripts', 'Choose your offers', 'Review your application'],
  ar: ['لنبدأ بالتعرّف عليك', 'مسارك الأكاديمي', 'تكويناتك الإضافية', 'خبراتك ومهاراتك', 'كشوف النقاط الأكاديمية', 'اختر عروضك', 'راجع ملفك']
};
const descI18n = {
  fr: ['Vérifiez vos coordonnées et indiquez comment vous joindre.', 'Informations de démonstration, en lecture seule.', 'Ajoutez les formations qui complètent votre diplôme.', 'Présentez vos compétences, vos langues et vos expériences.', 'Notes, moyennes et type de session reliés et autorisés par PROGRES / l’université.', 'Choisissez des offres de démonstration.', 'Vérifiez votre parcours avant de simuler l’envoi.'],
  en: ['Check your contact details and how to reach you.', 'Demo information, read-only.', 'Add training that complements your degree.', 'Present your skills, languages and experience.', 'Grades, averages and session type linked and authorized by PROGRES / university.', 'Choose demo job offers.', 'Review your file before simulating submission.'],
  ar: ['تحقق من بيانات الاتصال الخاصة بك وكيفية التواصل معك.', 'معلومات تجريبية للقراءة فقط.', 'أضف التكوينات التي تكمّل شهادتك.', 'قدّم مهاراتك ولغاتك وخبراتك.', 'العلامات والمعدلات ونوع الدورة مرتبطة وموثّقة من PROGRES والجامعة.', 'اختر عروض عمل تجريبية.', 'راجع مسارك قبل محاكاة الإرسال.']
};

const offers = [
  { id: 1, title: { fr: 'Développeur Java Junior', en: 'Junior Java Developer', ar: 'مطوّر جافا مبتدئ' }, company: 'TechAlger Solutions', city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, type: 'CDI', level: { fr: 'Master', en: 'Master', ar: 'ماستر' }, skills: 'Java · Spring Boot · SQL' },
  { id: 2, title: { fr: 'Analyste Data', en: 'Data Analyst', ar: 'محلل بيانات' }, company: 'TechAlger Solutions', city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, type: 'CDI', level: { fr: 'Master', en: 'Master', ar: 'ماستر' }, skills: 'Python · SQL · Power BI' },
  { id: 3, title: { fr: 'Technicien Réseaux', en: 'Network Technician', ar: 'تقني شبكات' }, company: 'TechAlger Solutions', city: { fr: 'Blida', en: 'Blida', ar: 'البليدة' }, type: 'CDD', level: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' }, skills: 'Linux · Réseaux' },
  { id: 4, title: { fr: 'Ingénieur Chantier', en: 'Site Engineer', ar: 'مهندس موقع' }, company: 'BatiPlus Algérie', city: { fr: 'Oran', en: 'Oran', ar: 'وهران' }, type: 'CDI', level: { fr: 'Ingénieur', en: 'Engineer', ar: 'مهندس' }, skills: 'AutoCAD · BTP' },
  { id: 5, title: { fr: 'Community Manager', en: 'Community Manager', ar: 'مسؤول مجتمع رقمي' }, company: 'DigiMarket Oran', city: { fr: 'Oran', en: 'Oran', ar: 'وهران' }, type: 'CDD', level: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' }, skills: 'SEO · Réseaux sociaux' },
  { id: 6, title: { fr: 'Pharmacien Adjoint', en: 'Assistant Pharmacist', ar: 'صيدلي مساعد' }, company: 'PharmaVie DZ', city: { fr: 'Constantine', en: 'Constantine', ar: 'قسنطينة' }, type: 'CDI', level: { fr: 'Diplôme pharmacie', en: 'Pharmacy degree', ar: 'شهادة صيدلة' }, skills: 'Pharmacie · Conseil' }
];

const blank = {
  identity: { lastName: 'B.', firstName: 'Amine', email: 'amine.demo@campustravail.dz', phone: '', wilaya: 'Alger', commune: '', address: '' },
  formations: [],
  skills: ['Java', 'Spring Boot', 'SQL', 'Git'],
  languages: ['Arabe', 'Français', 'Anglais'],
  experience: 'Stage de 3 mois · TechAlger Solutions',
  bio: 'Diplômé en génie logiciel, intéressé par le développement backend.',
  city: 'Alger',
  cv: '',
  selected: [],
  consent: false,
  share: false,
  submitted: false
};

let savedStudent = {};
try {
  savedStudent = JSON.parse(localStorage.getItem('ct-student-demo') || '{}') || {};
} catch {
  savedStudent = {};
}
let data = { ...blank, ...savedStudent }, step = 1;
const $ = id => document.getElementById(id), content = $('content');
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function save() { try { localStorage.setItem('ct-student-demo', JSON.stringify(data)); } catch {} }
function msg(text, error = false) { $('feedback').textContent = text; $('feedback').classList.toggle('error', error); }

function nav() {
  const root = $('steps');
  if (!root) return;
  const names = namesI18n[ctLang()] || namesI18n.fr;
  root.replaceChildren();
  names.forEach((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'step-btn' + (!inHub && step === i + 1 ? ' active' : '') + (step > i + 1 && !inHub ? ' done' : '');
    b.innerHTML = `<span class="n">${step > i + 1 ? '✓' : i + 1}</span><span>${name}</span>`;
    b.onclick = () => show(i + 1);
    root.append(b);
  });
}

function progress() {
  const p = Math.round((step - 1) / 6 * 100);
  const lang = ctLang();
  const names = namesI18n[lang] || namesI18n.fr;
  const heads = headsI18n[lang] || headsI18n.fr;
  const desc = descI18n[lang] || descI18n.fr;
  $('ring').style.setProperty('--p', p);
  $('percent').textContent = p + '%';
  $('stepMeta').textContent = lang === 'en' ? `Step ${step} of 7` : lang === 'ar' ? `الخطوة ${step} من 7` : `Étape ${step} sur 7`;
  $('eyebrow').textContent = lang === 'en' ? `STEP ${step} · ${names[step - 1].toUpperCase()}` : lang === 'ar' ? `الخطوة ${step} · ${names[step - 1]}` : `ÉTAPE ${step} · ${names[step - 1].toUpperCase()}`;
  $('title').textContent = heads[step - 1];
  $('description').textContent = desc[step - 1];
  $('count').textContent = String(step).padStart(2, '0') + ' / 07';
  $('prev').disabled = step === 1;
  $('next').textContent = step === 7
    ? ctTr({ fr: 'Retour à l’accueil', en: 'Back to home', ar: 'العودة إلى الرئيسية' })
    : ctTr({ fr: 'Enregistrer et continuer →', en: 'Save and continue →', ar: 'حفظ ومتابعة ←' });
}

function panel(title, sub, badge, body) {
  return `<section class="panel"><div class="panel-head"><div><h2>${title}</h2><p>${sub}</p></div>${badge ? `<span class="badge">${badge}</span>` : ''}</div>${body}</section>`;
}

function identity() {
  const d = data.identity;
  content.innerHTML = panel(
    ctTr({ fr: 'Informations du profil de démonstration', en: 'Demo profile details', ar: 'معلومات الملف التجريبي' }),
    ctTr({ fr: 'Identité fictive préremplie pour essayer la plateforme.', en: 'Pre-filled fictional identity to try out the platform.', ar: 'هوية تجريبية مملوءة مسبقاً لتجربة المنصة.' }),
    ctTr({ fr: 'Compte fictif', en: 'Fictional account', ar: 'حساب تجريبي' }),
    `<div class="grid"><div class="field"><label for="lastName">${ctTr({ fr: 'Nom', en: 'Last name', ar: 'اللقب' })}</label><input id="lastName" value="${esc(d.lastName ?? 'B.')}"></div><div class="field"><label for="firstName">${ctTr({ fr: 'Prénom', en: 'First name', ar: 'الاسم' })}</label><input id="firstName" value="${esc(d.firstName ?? 'Amine')}"></div><div class="field"><label for="email">${ctTr({ fr: 'E-mail', en: 'Email', ar: 'البريد الإلكتروني' })}</label><input id="email" type="email" value="${esc(d.email ?? 'amine.demo@campustravail.dz')}"></div><div class="field"><label for="phone">${ctTr({ fr: 'Téléphone fictif', en: 'Fictional phone', ar: 'رقم هاتف تجريبي' })}</label><input id="phone" value="${esc(d.phone)}" placeholder="05, 06, 07…"></div><div class="field"><label for="wilaya">${ctTr({ fr: 'Wilaya', en: 'Province (Wilaya)', ar: 'الولاية' })}</label><input id="wilaya" value="${esc(d.wilaya)}"></div><div class="field"><label for="commune">${ctTr({ fr: 'Commune', en: 'Municipality', ar: 'البلدية' })}</label><input id="commune" value="${esc(d.commune)}"></div><div class="field full"><label for="address">${ctTr({ fr: 'Adresse (facultative)', en: 'Address (optional)', ar: 'العنوان (اختياري)' })}</label><input id="address" value="${esc(d.address)}"></div></div>`
  ) + panel(
    ctTr({ fr: 'Protection des données', en: 'Data protection', ar: 'حماية البيانات' }),
    ctTr({ fr: 'Aucune information de cette page n’est envoyée à Campus Travail.', en: 'No data on this page is sent to Campus Travail.', ar: 'لا يتم إرسال أي معلومات من هذه الصفحة إلى Campus Travail.' }),
    ctTr({ fr: 'Démo locale', en: 'Local demo', ar: 'عرض محلي' }),
    `<div class="locked">${ctTr({ fr: 'Les changements restent dans le stockage du navigateur utilisé. Effacez les données du navigateur pour réinitialiser la démonstration.', en: 'Changes stay in your browser storage. Clear browser data to reset the demo.', ar: 'تبقى التغييرات في تخزين المتصفح المستخدم. امسح بيانات المتصفح لإعادة ضبط العرض.' })}</div>`
  );
  ['lastName', 'firstName', 'email', 'phone', 'wilaya', 'commune', 'address'].forEach(k => $(k).oninput = e => { data.identity[k] = e.target.value; save(); });
}

const transcriptsData = {
  '2027/2028': {
    year: '2027/2028',
    level: { fr: 'Master 1 (M1) — En cours', en: 'Master 1 (M1) — In progress', ar: 'السنة الأولى ماستر (M1) — قيد الدراسة' },
    decision: { fr: 'En cours (année actuelle)', en: 'In progress (current year)', ar: 'قيد الدراسة (السنة الحالية)' },
    decisionTone: 'pending',
    annualAverage: null,
    credits: null,
    semester: null,
    note: {
      fr: 'Inscription confirmée en Master 1 Informatique. Les notes, moyennes et crédits seront publiés automatiquement dès validation par l’université via PROGRES.',
      en: 'Enrollment confirmed in Master 1 Computer Science. Grades, averages and credits will appear automatically once validated by the university via PROGRES.',
      ar: 'التسجيل مؤكد في السنة الأولى ماستر إعلام آلي. ستُعرض العلامات والمعدلات والأرصدة تلقائياً بعد المصادقة من الجامعة عبر PROGRES.'
    }
  },
  '2026/2027': {
    year: '2026/2027',
    level: { fr: 'Licence 3ème année (L3) — Diplôme obtenu', en: '3rd year Bachelor (L3) — Degree earned', ar: 'السنة الثالثة ليسانس (L3) — تم نيل الشهادة' },
    decision: { fr: 'Admis(e) (session normale) · Diplôme de Licence obtenu', en: 'Passed (regular session) · Bachelor degree earned', ar: 'ناجح (الدورة العادية) · تم نيل شهادة الليسانس' },
    decisionTone: 'ok',
    annualAverage: 16.15,
    credits: 60,
    semester: {
      label: { fr: 'Moyenne Semestre 6', en: 'Semester 6 average', ar: 'معدل السداسي 6' },
      average: 16.3,
      credits: 30,
      units: [
        {
          code: '(U.E.F) C00F0001S6', credit: '10/10', average: 15.6,
          modules: [
            { name: 'Génie logiciel', credit: '5', coef: '3', average: 16.0 },
            { name: 'Compilation', credit: '5', coef: '2', average: 15.0 }
          ]
        },
        {
          code: '(U.E.F) C00F0002S6', credit: '10/10', average: 16.1,
          modules: [
            { name: 'Intelligence artificielle', credit: '5', coef: '3', average: 16.5 },
            { name: 'Sécurité informatique', credit: '5', coef: '2', average: 15.5 }
          ]
        },
        {
          code: '(U.E.M) C00M0001S6', credit: '8/8', average: 17.5,
          modules: [
            { name: 'Projet de fin d’études (PFE)', credit: '8', coef: '4', average: 17.5 }
          ]
        },
        {
          code: '(U.E.T) C00T0001S6', credit: '2/2', average: 16.0,
          modules: [
            { name: 'Anglais scientifique', credit: '2', coef: '1', average: 16.0 }
          ]
        }
      ]
    }
  },
  '2025/2026': {
    year: '2025/2026',
    level: { fr: 'Licence 2ème année (L2)', en: '2nd year Bachelor (L2)', ar: 'السنة الثانية ليسانس (L2)' },
    decision: { fr: 'Admis(e) (session normale)', en: 'Passed (regular session)', ar: 'ناجح (الدورة العادية)' },
    decisionTone: 'ok',
    annualAverage: 15.40,
    credits: 60,
    semester: {
      label: { fr: 'Moyenne Semestre 4', en: 'Semester 4 average', ar: 'معدل السداسي 4' },
      average: 15.16,
      credits: 30,
      units: [
        {
          code: '(U.E.F) C00F0001S4', credit: '10/10', average: 15.0,
          modules: [
            { name: 'Réseaux', credit: '5', coef: '3', average: 14.5 },
            { name: 'Bases de données', credit: '5', coef: '3', average: 15.5 }
          ]
        },
        {
          code: '(U.E.M) C00M0001S4', credit: '8/8', average: 16.5,
          modules: [
            { name: 'Programmation orientée objet', credit: '4', coef: '2', average: 16.0 },
            { name: 'Développement d’applications web', credit: '4', coef: '2', average: 17.0 }
          ]
        },
        {
          code: '(U.E.F) C00F0001S4', credit: '10/10', average: 13.8,
          modules: [
            { name: 'Systèmes d’exploitation 1', credit: '5', coef: '3', average: 14.2 },
            { name: 'Théorie des langages', credit: '5', coef: '2', average: 13.2 }
          ]
        },
        {
          code: '(U.E.T) C00T0001S4', credit: '2/2', average: 17.5,
          modules: [
            { name: 'Langue étrangère 3', credit: '2', coef: '1', average: 17.5 }
          ]
        }
      ]
    }
  },
  '2024/2025': {
    year: '2024/2025',
    level: { fr: 'Licence 1ère année (L1)', en: '1st year Bachelor (L1)', ar: 'السنة الأولى ليسانس (L1)' },
    decision: { fr: 'Admis(e) (session normale)', en: 'Passed (regular session)', ar: 'ناجح (الدورة العادية)' },
    decisionTone: 'ok',
    annualAverage: 14.90,
    credits: 60,
    semester: {
      label: { fr: 'Moyenne Semestre 1', en: 'Semester 1 average', ar: 'معدل السداسي 1' },
      average: 15.25,
      credits: 30,
      units: [
        {
          code: '(U.E.F) C00F0001S1', credit: '11/11', average: 15.0,
          modules: [
            { name: 'Algèbre 1', credit: '5', coef: '3', average: 14.0 },
            { name: 'Analyse 1', credit: '6', coef: '4', average: 15.75 }
          ]
        },
        {
          code: '(U.E.D) C00D0001S1', credit: '4/4', average: 13.5,
          modules: [
            { name: 'PHYSIQUE 1', credit: '4', coef: '2', average: 13.5 }
          ]
        },
        {
          code: '(U.E.F) C00F0001S1', credit: '11/11', average: 15.64,
          modules: [
            { name: 'Algorithmique et structure de données 1', credit: '6', coef: '4', average: 16.5 },
            { name: 'Structure machine 1', credit: '5', coef: '3', average: 14.5 }
          ]
        },
        {
          code: '(U.E.M) C00M0001S1', credit: '4/4', average: 16.5,
          modules: [
            { name: 'Terminologie Scientifique et expression écrite', credit: '2', coef: '1', average: 15.0 },
            { name: 'Langue étrangère 1', credit: '2', coef: '1', average: 18.0 }
          ]
        }
      ]
    }
  }
};
const TRANSCRIPT_YEARS = ['2024/2025', '2025/2026', '2026/2027', '2027/2028'];
const GENERAL_AVERAGE = '15.48';
let activeTranscriptYear = '2026/2027';

function formatAvg(v) {
  return Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, '');
}

function academic() {
  const fields = [
    [ctTr({ fr: 'Université', en: 'University', ar: 'الجامعة' }), 'USTHB'],
    [ctTr({ fr: 'Diplôme obtenu', en: 'Degree earned', ar: 'الشهادة المحصّلة' }), ctTr({ fr: 'Licence (Bac+3 · Mention Bien)', en: 'Bachelor (Bac+3 · Honors)', ar: 'ليسانس (بكالوريا +3 · جيد)' })],
    [ctTr({ fr: 'Spécialité', en: 'Specialty', ar: 'التخصص' }), ctTr({ fr: 'Informatique', en: 'Computer Science', ar: 'إعلام آلي' })],
    [ctTr({ fr: 'Niveau actuel', en: 'Current level', ar: 'المستوى الحالي' }), ctTr({ fr: 'Master 1 (en cours)', en: 'Master 1 (in progress)', ar: 'ماستر 1 (قيد الدراسة)' })],
    [ctTr({ fr: 'Moyenne générale (Licence)', en: 'Overall GPA (Bachelor)', ar: 'المعدل العام (الليسانس)' }), `${GENERAL_AVERAGE} / 20`],
    [ctTr({ fr: 'Crédits Licence', en: 'Bachelor credits', ar: 'أرصدة الليسانس' }), '180 / 180']
  ];
  const timeline = [
    {
      year: '2024/2025',
      code: 'L1',
      title: ctTr({ fr: 'Licence 1ère année (L1)', en: '1st year Bachelor (L1)', ar: 'السنة الأولى ليسانس (L1)' }),
      meta: ctTr({ fr: 'Session normale · 60 / 60 crédits', en: 'Regular session · 60 / 60 credits', ar: 'الدورة العادية · 60 / 60 رصيداً' }),
      avg: '14.90 / 20',
      badge: ctTr({ fr: '✓ Validée', en: '✓ Passed', ar: '✓ ناجح' }),
      tone: 'ok'
    },
    {
      year: '2025/2026',
      code: 'L2',
      title: ctTr({ fr: 'Licence 2ème année (L2)', en: '2nd year Bachelor (L2)', ar: 'السنة الثانية ليسانس (L2)' }),
      meta: ctTr({ fr: 'Session normale · 60 / 60 crédits', en: 'Regular session · 60 / 60 credits', ar: 'الدورة العادية · 60 / 60 رصيداً' }),
      avg: '15.40 / 20',
      badge: ctTr({ fr: '✓ Validée', en: '✓ Passed', ar: '✓ ناجح' }),
      tone: 'ok'
    },
    {
      year: '2026/2027',
      code: 'L3',
      title: ctTr({ fr: 'Licence 3ème année (L3)', en: '3rd year Bachelor (L3)', ar: 'السنة الثالثة ليسانس (L3)' }),
      meta: ctTr({ fr: 'Session normale · 60 / 60 crédits · Mention Bien', en: 'Regular session · 60 / 60 credits · Honors', ar: 'الدورة العادية · 60 / 60 رصيداً · جيد' }),
      avg: '16.15 / 20',
      badge: ctTr({ fr: '✓ Diplôme obtenu', en: '✓ Degree earned', ar: '✓ شهادة محصّلة' }),
      tone: 'ok'
    },
    {
      year: '2027/2028',
      code: 'M1',
      title: ctTr({ fr: 'Master 1 (M1)', en: 'Master 1 (M1)', ar: 'السنة الأولى ماستر (M1)' }),
      meta: ctTr({ fr: 'Informatique · Résultats en attente (PROGRES)', en: 'Computer Science · Results pending (PROGRES)', ar: 'إعلام آلي · النتائج قيد الانتظار (PROGRES)' }),
      avg: '—',
      badge: ctTr({ fr: 'En cours', en: 'In progress', ar: 'قيد الدراسة' }),
      tone: 'pending'
    }
  ];
  const timelineHtml = timeline.map(item => `
    <button type="button" class="pg-tl-item is-${item.tone}" data-open-year="${item.year}">
      <span class="pg-tl-top">
        <span class="pg-tl-code">${item.code}</span>
        <span class="badge ${item.tone === 'ok' ? 'verified' : 'gold'}">${esc(item.badge)}</span>
      </span>
      <span class="pg-tl-body">
        <b>${esc(item.title)}</b>
        <span class="pg-tl-year">${item.year}</span>
        <small>${esc(item.meta)}</small>
      </span>
      <span class="pg-tl-foot">
        <strong class="pg-tl-avg">${item.avg}</strong>
        <span class="pg-tl-cta">${ctTr({ fr: 'Voir le relevé →', en: 'View transcript →', ar: 'عرض الكشف ←' })}</span>
      </span>
    </button>`).join('');

  content.innerHTML = panel(
    ctTr({ fr: 'Parcours universitaire', en: 'University track', ar: 'المسار الجامعي' }),
    ctTr({ fr: 'Compatible Licence, Master, Ingénieur & Doctorat — relié et autorisé par PROGRES / l’université.', en: 'Supports Bachelor, Master, Engineer & PhD — linked and authorized by PROGRES / university.', ar: 'يدعم الليسانس والماستر والمهندس والدكتوراه — مرتبط وموثّق من PROGRES والجامعة.' }),
    ctTr({ fr: '✓ Diplôme vérifié', en: '✓ Verified degree', ar: '✓ شهادة موثّقة' }),
    `<div class="locked">${ctTr({ fr: '🔒 Seule l’université (via PROGRES) est autorisée à transmettre et modifier ces données académiques.', en: '🔒 Only the university (via PROGRES) is authorized to transmit and edit these academic records.', ar: '🔒 الجامعة وحدها (عبر PROGRES) مخوّلة بإرسال وتعديل هذه البيانات الأكاديمية.' })}</div>
     <div class="academic">${fields.map(([l, v]) => `<div><label>${l}</label><b>${v}</b></div>`).join('')}</div>
     <div class="pg-tl-head"><h3>${ctTr({ fr: 'Progression par année (L1 → L2 → L3 → M1)', en: 'Progression by year (L1 → L2 → L3 → M1)', ar: 'التدرج حسب السنة (L1 ← L2 ← L3 ← M1)' })}</h3><small>${ctTr({ fr: 'Cliquez sur une année pour ouvrir son relevé de notes.', en: 'Click a year to open its transcript.', ar: 'اضغط على سنة لفتح كشف النقاط.' })}</small></div>
     <div class="pg-timeline">${timelineHtml}</div>`
  );
  content.querySelectorAll('[data-open-year]').forEach(btn => {
    btn.onclick = () => {
      activeTranscriptYear = btn.getAttribute('data-open-year');
      show(5);
    };
  });
}

function formations() {
  content.innerHTML = panel(
    ctTr({ fr: 'Formations et certificats', en: 'Training and certificates', ar: 'التكوينات والشهادات' }),
    ctTr({ fr: 'Ajoutez des éléments de démonstration. Ils restent dans ce navigateur.', en: 'Add demo items. They remain in this browser.', ar: 'أضف عناصر تجريبية. تبقى محفوظة في هذا المتصفح.' }),
    `${data.formations.length} / 10`,
    `<div id="formationList"></div><form id="formationForm" class="row"><div><label>${ctTr({ fr: 'Intitulé', en: 'Title', ar: 'العنوان' })}</label><input name="title" required placeholder="${ctTr({ fr: 'Ex. Spring Boot avancé', en: 'e.g. Advanced Spring Boot', ar: 'مثال: Spring Boot متقدم' })}"></div><div><label>${ctTr({ fr: 'Organisme', en: 'Organization', ar: 'المؤسسة' })}</label><input name="organization" placeholder="${ctTr({ fr: 'Organisme', en: 'Organization', ar: 'المؤسسة' })}"></div><div><label>${ctTr({ fr: 'Année', en: 'Year', ar: 'السنة' })}</label><input name="year" type="number" placeholder="2025"></div><button class="btn teal">${ctTr({ fr: '+ Ajouter', en: '+ Add', ar: '+ إضافة' })}</button></form>`
  );
  const list = $('formationList');
  if (!data.formations.length) list.innerHTML = `<div class="empty">${ctTr({ fr: 'Aucune formation supplémentaire ajoutée.', en: 'No additional training added.', ar: 'لم تتم إضافة أي تكوينات إضافية.' })}</div>`;
  data.formations.forEach((f, i) => {
    const r = document.createElement('div');
    r.className = 'review';
    r.innerHTML = `<div><b>${esc(f.title)}</b><br><span>${esc(f.organization)} · ${esc(f.year)}</span></div>`;
    const del = document.createElement('button');
    del.className = 'btn light small';
    del.textContent = ctTr({ fr: 'Supprimer', en: 'Delete', ar: 'حذف' });
    del.onclick = () => { data.formations.splice(i, 1); save(); formations(); };
    r.append(del);
    list.append(r);
  });
  $('formationForm').onsubmit = e => {
    e.preventDefault();
    if (data.formations.length >= 10) return msg(ctTr({ fr: 'Maximum 10 éléments.', en: 'Maximum 10 items.', ar: 'الحد الأقصى 10 عناصر.' }), true);
    data.formations.push(Object.fromEntries(new FormData(e.target)));
    save();
    formations();
  };
}

function renderAiAnalysis(targetId) {
  const host = $(targetId);
  if (!host || !window.ctMatch) return;
  const res = window.ctMatch.analyzeStudent(data);
  const lang = ctLang();
  const domainNames = res.domains.slice(0, 2).map(d => d.label[lang] || d.label.fr);
  const docNote = ctTr({
    fr: `Relevé de notes (PROGRES) : diplôme de Licence obtenu · moyenne générale ${GENERAL_AVERAGE}/20 (180/180 crédits) · ${data.formations.length} formation(s) · ${data.selected.length} offre(s)`,
    en: `Transcripts (PROGRES): Bachelor degree earned · overall average ${GENERAL_AVERAGE}/20 (180/180 credits) · ${data.formations.length} training(s) · ${data.selected.length} offer(s)`,
    ar: `كشف النقاط (PROGRES): شهادة ليسانس محصّلة · المعدل العام ${GENERAL_AVERAGE}/20 (180/180 رصيداً) · ${data.formations.length} تكوينات · ${data.selected.length} عروض`
  });
  host.innerHTML = `<div class="ct-ai-result"><div class="ct-ai-score"><strong>${res.readiness}%</strong><small>${ctTr({ fr: 'Score global du dossier', en: 'Overall file score', ar: 'جاهزية الملف الكامل' })}</small></div><div class="ct-ai-details"><div><b>${ctTr({ fr: 'Domaine(s) détecté(s) :', en: 'Detected domain(s):', ar: 'المجالات المكتشفة:' })}</b> <span class="ct-ai-chips">${domainNames.map(n => `<span>${esc(n)}</span>`).join('')}</span></div><p>${docNote}</p><p>${esc(res.tips[0] || '')}</p></div></div>`;
}

function profile() {
  content.innerHTML = panel(
    ctTr({ fr: 'Profil professionnel', en: 'Professional profile', ar: 'الملف المهني' }),
    ctTr({ fr: 'Compétences et expériences fictives présentées pour découvrir le parcours.', en: 'Fictional skills and experience presented to preview the flow.', ar: 'مهارات وخبرات تجريبية لاستعراض المسار.' }),
    ctTr({ fr: 'Brouillon local', en: 'Local draft', ar: 'مسودة محلية' }),
    `<div class="grid"><div class="field full"><label for="bio">${ctTr({ fr: 'Présentation', en: 'Summary', ar: 'نبذة شخصية' })}</label><textarea id="bio">${esc(data.bio)}</textarea></div><div class="field full"><label for="skillInput">${ctTr({ fr: 'Ajouter une compétence', en: 'Add a skill', ar: 'إضافة مهارة' })}</label><div style="display:flex;gap:8px"><input id="skillInput" placeholder="${ctTr({ fr: 'Ex. JavaScript', en: 'e.g. JavaScript', ar: 'مثال: JavaScript' })}"><button id="addSkill" class="btn teal" type="button">${ctTr({ fr: 'Ajouter', en: 'Add', ar: 'إضافة' })}</button></div><div class="chips" id="skillTags"></div></div><div class="field"><label for="languages">${ctTr({ fr: 'Langues', en: 'Languages', ar: 'اللغات' })}</label><input id="languages" value="${esc(data.languages.join(', '))}"></div><div class="field"><label for="city">${ctTr({ fr: 'Ville', en: 'City', ar: 'المدينة' })}</label><input id="city" value="${esc(data.city)}"></div><div class="field full"><label for="experience">${ctTr({ fr: 'Expériences', en: 'Experience', ar: 'الخبرات' })}</label><textarea id="experience">${esc(data.experience)}</textarea></div></div>`
  );
  const tags = $('skillTags');
  const draw = () => {
    tags.replaceChildren();
    data.skills.forEach((s, i) => {
      const t = document.createElement('span');
      t.className = 'chip';
      t.textContent = s;
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '×';
      b.setAttribute('aria-label', ctTr({ fr: 'Retirer ', en: 'Remove ', ar: 'إزالة ' }) + s);
      b.onclick = () => { data.skills.splice(i, 1); save(); draw(); };
      t.append(b);
      tags.append(t);
    });
  };
  draw();
  $('addSkill').onclick = () => {
    const v = $('skillInput').value.trim();
    if (v && !data.skills.some(s => s.toLowerCase() === v.toLowerCase())) data.skills.push(v);
    $('skillInput').value = '';
    save();
    draw();
  };
  $('skillInput').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('addSkill').click(); } };
  ['bio', 'languages', 'city', 'experience'].forEach(id => $(id).oninput = e => {
    data[id] = id === 'languages' ? e.target.value.split(',').map(v => v.trim()).filter(Boolean) : e.target.value;
    save();
  });
}

function documents() {
  const yearData = transcriptsData[activeTranscriptYear] || transcriptsData['2025/2026'];
  const tabsHtml = TRANSCRIPT_YEARS.map(y => `<button type="button" class="pg-year-pill${y === activeTranscriptYear ? ' is-active' : ''}" data-transcript-year="${y}" aria-pressed="${y === activeTranscriptYear}">${y}</button>`).join('');
  const isOk = yearData.decisionTone === 'ok';
  const decisionHtml = `
    <div class="pg-decision${isOk ? '' : ' is-pending'}">
      <div class="pg-decision-eyebrow">${ctTr({ fr: 'DÉCISION', en: 'DECISION', ar: 'القرار' })}</div>
      <div class="pg-decision-status">${esc(ctTr(yearData.decision))}</div>
      <div class="pg-decision-metrics">
        <div>
          <small>${ctTr({ fr: 'Moyenne annuelle', en: 'Annual average', ar: 'المعدل السنوي' })}</small>
          <strong>${yearData.annualAverage != null ? `<span>${yearData.annualAverage.toFixed(2)}</span> /20` : ctTr({ fr: 'En attente', en: 'Pending', ar: 'قيد الانتظار' })}</strong>
        </div>
        <div>
          <small>${ctTr({ fr: 'Crédits', en: 'Credits', ar: 'الأرصدة' })}</small>
          <strong>${yearData.credits != null ? yearData.credits : '—'}</strong>
        </div>
      </div>
    </div>`;

  let bodyHtml = '';
  if (yearData.semester) {
    const sem = yearData.semester;
    const rowsHtml = sem.units.map(ue => {
      const ueOk = ue.average >= 10;
      const modsHtml = ue.modules.map(m => {
        const mOk = m.average >= 10;
        return `<tr class="pg-mod-row ${mOk ? 'is-ok' : 'is-bad'}">
          <td>${esc(m.name)}</td>
          <td class="pg-num">${esc(m.credit)}</td>
          <td class="pg-num">${esc(m.coef)}</td>
          <td class="pg-num pg-avg ${mOk ? 'is-ok' : 'is-bad'}">${formatAvg(m.average)}</td>
        </tr>`;
      }).join('');
      return `<tr class="pg-ue-row ${ueOk ? 'is-ok' : 'is-bad'}">
        <td>${esc(ue.code)}</td>
        <td class="pg-num">${esc(ue.credit)}</td>
        <td class="pg-num">—</td>
        <td class="pg-num pg-avg ${ueOk ? 'is-ok' : 'is-bad'}">${formatAvg(ue.average)}</td>
      </tr>${modsHtml}`;
    }).join('');

    bodyHtml = `
      <div class="pg-tr-card">
        <div class="pg-tr-card-head">
          <h3>${esc(ctTr(yearData.level))}</h3>
          <div class="pg-sem-pills">
            <span class="pg-sem-pill">${esc(ctTr(sem.label))} <b>${formatAvg(sem.average)}</b></span>
            <span class="pg-sem-pill">${ctTr({ fr: 'Crédits', en: 'Credits', ar: 'الأرصدة' })} <b>${sem.credits}</b></span>
          </div>
        </div>
        <div class="table-wrap pg-tr-table-wrap">
          <table class="pg-tr-table">
            <thead>
              <tr>
                <th>${ctTr({ fr: 'MODULE', en: 'MODULE', ar: 'المقياس' })}</th>
                <th class="pg-num">${ctTr({ fr: 'CRÉDIT', en: 'CREDIT', ar: 'الرصيد' })}</th>
                <th class="pg-num">${ctTr({ fr: 'COEF', en: 'COEF', ar: 'المعامل' })}</th>
                <th class="pg-num">${ctTr({ fr: 'MOYENNE', en: 'AVERAGE', ar: 'المعدل' })}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      </div>`;
  } else {
    bodyHtml = `
      <div class="pg-tr-card pg-tr-empty">
        <h3>${esc(ctTr(yearData.level))}</h3>
        <p>${esc(ctTr(yearData.note))}</p>
      </div>`;
  }

  content.innerHTML = panel(
    ctTr({ fr: 'Relevé de notes officiel (PROGRES)', en: 'Official academic transcripts (PROGRES)', ar: 'كشف النقاط الرسمي (PROGRES)' }),
    ctTr({ fr: 'Notes, moyennes, moyenne générale et type de session — reliés et autorisés par l’université.', en: 'Grades, averages, overall GPA and session type — linked and authorized by the university.', ar: 'النقاط والمعدلات والمعدل العام ونوع الدورة — مرتبطة وموثّقة من الجامعة.' }),
    ctTr({ fr: '🔒 Autorisé PROGRES', en: '🔒 PROGRES authorized', ar: '🔒 موثّق PROGRES' }),
    `
      <div class="pg-tr-summary">
        <div>
          <small>${ctTr({ fr: 'Moyenne générale du diplôme', en: 'Overall degree average', ar: 'المعدل العام للشهادة' })}</small>
          <strong>${GENERAL_AVERAGE} <span>/ 20</span></strong>
        </div>
        <div>
          <small>${ctTr({ fr: 'Diplôme obtenu (L / M / D)', en: 'Degree earned (B / M / PhD)', ar: 'الشهادة المحصّلة' })}</small>
          <strong>Licence · Mention Bien</strong>
        </div>
        <div>
          <small>${ctTr({ fr: 'Crédits validés', en: 'Validated credits', ar: 'الأرصدة المكتسبة' })}</small>
          <strong>180 <span>/ 180</span></strong>
        </div>
      </div>
      <div class="pg-year-tabs" role="tablist" aria-label="${ctTr({ fr: 'Années universitaires', en: 'Academic years', ar: 'السنوات الجامعية' })}">${tabsHtml}</div>
      ${decisionHtml}
      ${bodyHtml}
      <div class="locked" style="margin-top:14px">${ctTr({ fr: '🔒 Zone en lecture seule reliée et autorisée par PROGRES / l’université : aucune note ni moyenne ne peut être modifiée par le diplômé ou l’entreprise.', en: '🔒 Read-only section linked and authorized by PROGRES / the university: no grade or average can be modified by graduates or companies.', ar: '🔒 قسم للقراءة فقط مرتبط وموثّق عبر PROGRES والجامعة: لا يمكن للخريج أو المؤسسة تعديل أي علامة أو معدل.' })}</div>
    `
  );

  content.querySelectorAll('[data-transcript-year]').forEach(btn => {
    btn.onclick = () => {
      activeTranscriptYear = btn.getAttribute('data-transcript-year');
      documents();
    };
  });
}

function offerStep() {
  let domainOnly = true;
  const matchPack = window.ctMatch ? window.ctMatch.rankOffersForStudent(data, offers) : null;
  const primaryLabel = matchPack ? (matchPack.analysis.primaryDomain.label[ctLang()] || matchPack.analysis.primaryDomain.label.fr) : '';
  const matchCount = matchPack ? matchPack.ranked.filter(r => r.compatible).length : offers.length;
  content.innerHTML = panel(
    ctTr({ fr: 'Offres adaptées à votre profil', en: 'Offers tailored to your profile', ar: 'عروض مناسبة لملفك' }),
    ctTr({ fr: 'Tri automatique selon votre domaine et vos compétences. Aucun employeur réel ne reçoit ces choix.', en: 'Automatically filtered by your domain and skills. No real employer receives these selections.', ar: 'فرز تلقائي حسب مجالك ومهاراتك. لا يتلقى أي مشغّل هذه الاختيارات.' }),
    `${data.selected.length} / 5`,
    `<div class="ct-ai-banner"><div><b>✦ ${ctTr({ fr: 'Tri IA actif', en: 'AI matching active', ar: 'الفرز الذكي مفعّل' })}</b> · ${esc(primaryLabel)} (${matchCount})</div><button id="toggleDomainOffers" type="button" class="ct-ai-toggle">${ctTr({ fr: 'Voir toutes les offres', en: 'Show all offers', ar: 'عرض كل العروض' })}</button></div><input id="offerSearch" class="search" placeholder="${ctTr({ fr: 'Rechercher un poste, une compétence ou une ville…', en: 'Search a role, skill or city…', ar: 'ابحث عن منصب، مهارة أو مدينة…' })}"><div id="offerList" class="offer-list" style="margin-top:11px"></div>`
  ) + panel(
    ctTr({ fr: 'Mes offres choisies', en: 'My selected offers', ar: 'عروضي المختارة' }),
    ctTr({ fr: 'Ajoutez une courte lettre fictive pour chaque choix.', en: 'Add a short fictional cover note for each selection.', ar: 'أضف رسالة تحفيز تجريبية قصيرة لكل اختيار.' }),
    ctTr({ fr: 'Enregistré localement', en: 'Saved locally', ar: 'محفوظ محلياً' }),
    '<div id="selectedOffers"></div>'
  );
  const render = () => {
    const q = $('offerSearch').value.toLowerCase(), list = $('offerList');
    list.replaceChildren();
    const items = matchPack ? matchPack.ranked.filter(r => !domainOnly || r.compatible) : offers.map(o => ({ offer: o, compatible: true, matchPct: 85, matchedDomain: null }));
    items.filter(({ offer: o }) => `${o.title.fr} ${o.title.en} ${o.title.ar} ${o.city.fr} ${o.city.en} ${o.city.ar} ${o.skills}`.toLowerCase().includes(q)).forEach(({ offer: o, compatible, matchPct, matchedDomain }) => {
      const c = document.createElement('article');
      c.className = 'offer';
      const domTxt = matchedDomain ? (matchedDomain[ctLang()] || matchedDomain.fr) : '';
      const badgeHtml = compatible
        ? `<span class="ct-match-badge ok">✦ ${matchPct}%${domTxt ? ' · ' + esc(domTxt) : ''}</span>`
        : `<span class="ct-match-badge off">${ctTr({ fr: 'Hors domaine', en: 'Outside domain', ar: 'خارج التخصص' })}</span>`;
      c.innerHTML = `<div><h3>${esc(ctTr(o.title))} ${badgeHtml}</h3><p>${esc(o.company)} · ${esc(ctTr(o.city))} · ${esc(o.type)}</p><div class="offer-tags"><span>${esc(ctTr(o.level))}</span><span>${esc(o.skills)}</span></div></div>`;
      const b = document.createElement('button');
      b.type = 'button';
      const isAdded = data.selected.some(x => x.id === o.id);
      b.className = 'btn ' + (isAdded ? 'teal' : 'primary');
      b.textContent = isAdded ? ctTr({ fr: 'Ajoutée ✓', en: 'Added ✓', ar: 'تمت الإضافة ✓' }) : ctTr({ fr: 'Ajouter', en: 'Add', ar: 'إضافة' });
      b.disabled = isAdded;
      b.onclick = () => {
        if (data.selected.length >= 5) return msg(ctTr({ fr: 'Vous avez atteint la limite de cinq offres.', en: 'You reached the limit of five offers.', ar: 'لقد بلغت الحد الأقصى المكون من خمسة عروض.' }), true);
        data.selected.push({ id: o.id, title: o.title.fr, company: o.company, letter: '' });
        save();
        render();
      };
      c.append(b);
      list.append(c);
    });
    const sel = $('selectedOffers');
    sel.replaceChildren();
    if (!data.selected.length) sel.innerHTML = `<div class="empty">${ctTr({ fr: 'Pas encore d’offre choisie.', en: 'No offers selected yet.', ar: 'لم يتم اختيار أي عرض بعد.' })}</div>`;
    data.selected.forEach((s, i) => {
      const matched = offers.find(o => o.id === s.id);
      const displayTitle = matched ? ctTr(matched.title) : s.title;
      const box = document.createElement('article');
      box.className = 'offer selected';
      box.innerHTML = `<div><h3>${i + 1}. ${esc(displayTitle)}</h3><p>${esc(s.company)}</p></div>`;
      const rem = document.createElement('button');
      rem.type = 'button';
      rem.className = 'btn light small';
      rem.textContent = ctTr({ fr: 'Retirer', en: 'Remove', ar: 'إزالة' });
      rem.onclick = () => { data.selected.splice(i, 1); save(); render(); };
      const lab = document.createElement('label');
      lab.className = 'field motivation';
      lab.innerHTML = `<span>${ctTr({ fr: 'Lettre de motivation fictive', en: 'Fictional cover letter', ar: 'رسالة تحفيز تجريبية' })}</span>`;
      const ta = document.createElement('textarea');
      ta.placeholder = ctTr({ fr: 'Pourquoi cette offre vous intéresse ?', en: 'Why are you interested in this offer?', ar: 'لماذا يهمك هذا العرض؟' });
      ta.value = s.letter;
      ta.oninput = () => { s.letter = ta.value; save(); };
      lab.append(ta);
      box.append(rem, lab);
      sel.append(box);
    });
  };
  $('toggleDomainOffers').onclick = () => {
    domainOnly = !domainOnly;
    $('toggleDomainOffers').textContent = domainOnly
      ? ctTr({ fr: 'Voir toutes les offres', en: 'Show all offers', ar: 'عرض كل العروض' })
      : ctTr({ fr: 'Uniquement mon domaine', en: 'My domain only', ar: 'مجالي فقط' });
    render();
  };
  $('offerSearch').oninput = render;
  render();
}

function review() {
  const skillsLabel = ctLang() === 'en' ? `${data.skills.length} skill(s)` : ctLang() === 'ar' ? `${data.skills.length} مهارة` : `${data.skills.length} compétence(s)`;
  content.innerHTML = panel(
    ctTr({ fr: 'Assistant IA · Analyse complète du dossier', en: 'AI Assistant · Full file analysis', ar: 'المساعد الذكي · تحليل شامل للملف' }),
    ctTr({ fr: 'Analyse l’ensemble des documents et informations envoyés (CV, bulletins, formations, compétences et offres).', en: 'Analyzes all submitted documents and details (CV, transcripts, training, skills and offers).', ar: 'يحلل جميع الوثائق والبيانات المرسلة (السيرة الذاتية، كشوف النقاط، التكوينات، المهارات والعروض).' }),
    ctTr({ fr: 'IA locale', en: 'Local AI', ar: 'ذكاء محلي' }),
    `<div class="ct-ai-bar"><div class="ct-ai-voice"><span class="ct-ai-orb" aria-hidden="true"></span><span class="ct-ai-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><button id="aiDictateReview" class="btn light" type="button">${ctTr({ fr: 'Dicter ma présentation', en: 'Dictate summary', ar: 'إملاء النبذة' })}</button></div><button id="aiAnalyzeReview" class="btn teal" type="button">${ctTr({ fr: 'Analyser mon profil', en: 'Analyze my profile', ar: 'تحليل ملفي' })}</button></div><div id="aiReviewOut"></div>`
  ) + panel(
    ctTr({ fr: 'Résumé de votre dossier', en: 'Application file summary', ar: 'ملخص ملفك' }),
    ctTr({ fr: 'Toutes les données de cette page sont fictives et locales.', en: 'All data on this page is fictional and local.', ar: 'جميع البيانات في هذه الصفحة تجريبية ومحلية.' }),
    data.submitted ? ctTr({ fr: 'Déjà envoyé', en: 'Already sent', ar: 'تم الإرسال مسبقاً' }) : ctTr({ fr: 'À vérifier', en: 'To review', ar: 'للمراجعة' }),
    `<div class="review"><b>${ctTr({ fr: 'Profil', en: 'Profile', ar: 'الملف' })}</b><span>${ctTr({ fr: 'Amine B. · Diplômé Licence Informatique', en: 'Amine B. · Bachelor in CS Graduate', ar: 'أمين ب. · خريج ليسانس إعلام آلي' })}</span></div><div class="review"><b>${ctTr({ fr: 'Compétences', en: 'Skills', ar: 'المهارات' })}</b><span>${skillsLabel}</span></div><div class="review"><b>${ctTr({ fr: 'Relevé de notes (PROGRES)', en: 'Transcripts (PROGRES)', ar: 'كشف النقاط (PROGRES)' })}</b><span>${GENERAL_AVERAGE} / 20 · 180 / 180 ${ctTr({ fr: 'crédits · Mention Bien', en: 'credits · Honors', ar: 'رصيداً · جيد' })}</span></div><div class="review"><b>${ctTr({ fr: 'Offres sélectionnées', en: 'Selected offers', ar: 'العروض المختارة' })}</b><span>${data.selected.length} / 5</span></div><div class="locked" style="margin-top:12px">${ctTr({ fr: 'Appuyer sur « Simuler l’envoi » ne crée pas de vraie candidature. Le prototype connecté et ses comptes se trouvent dans l’application Spring Boot séparée.', en: 'Clicking "Simulate submission" does not create a real application. The connected prototype and its accounts are in the separate Spring Boot app.', ar: 'الضغط على «محاكاة الإرسال» لا ينشئ ترشحاً حقيقياً. النموذج المتصل وحساباته موجودان في تطبيق Spring Boot المنفصل.' })}</div><label class="consent"><input id="consent" type="checkbox" ${data.consent ? 'checked' : ''}> ${ctTr({ fr: 'Je comprends qu’il s’agit d’une simulation avec des données fictives.', en: 'I understand this is a simulation using fictional data.', ar: 'أفهم أن هذه محاكاة تعتمد على بيانات تجريبية.' })}</label><label class="consent"><input id="share" type="checkbox" ${data.share ? 'checked' : ''}> ${ctTr({ fr: 'J’accepte de partager ce profil fictif dans cette démonstration locale.', en: 'I agree to share this fictional profile within this local demo.', ar: 'أوافق على مشاركة هذا الملف التجريبي ضمن هذا العرض المحلي.' })}</label><button id="submit" class="btn primary" ${data.selected.length && !data.submitted ? '' : 'disabled'}>${ctTr({ fr: 'Simuler l’envoi des candidatures', en: 'Simulate sending applications', ar: 'محاكاة إرسال الترشحات' })}</button>`
  );
  renderAiAnalysis('aiReviewOut');
  $('aiAnalyzeReview').onclick = () => {
    renderAiAnalysis('aiReviewOut');
    msg(ctTr({ fr: 'Analyse complète du dossier (CV, relevé, compétences et offres) terminée.', en: 'Full file analysis (CV, transcript, skills and offers) complete.', ar: 'اكتمل التحليل الشامل للملف (السيرة، كشف النقاط، المهارات والعروض).' }));
  };
  $('aiDictateReview').onclick = () => {
    const sample = ctTr({
      fr: 'Diplômé en génie logiciel, spécialisé en Java, Spring Boot et SQL, motivé pour rejoindre une équipe technique en Algérie.',
      en: 'Software engineering graduate specializing in Java, Spring Boot and SQL, eager to join a tech team in Algeria.',
      ar: 'خريج هندسة البرمجيات، متخصص في Java وSpring Boot وSQL، متحمس للانضمام إلى فريق تقني في الجزائر.'
    });
    if (!data.bio || data.bio.length < 25) { data.bio = sample; save(); }
    renderAiAnalysis('aiReviewOut');
    msg(ctTr({ fr: 'Présentation ajoutée et dossier réanalysé.', en: 'Summary added and file re-analyzed.', ar: 'تمت إضافة النبذة وإعادة تحليل الملف.' }));
  };
  $('consent').onchange = e => { data.consent = e.target.checked; save(); };
  $('share').onchange = e => { data.share = e.target.checked; save(); };
  $('submit').onclick = () => {
    if (!data.consent || !data.share) return msg(ctTr({ fr: 'Cochez les deux cases pour poursuivre la simulation.', en: 'Check both boxes to continue the simulation.', ar: 'حدّد الخانتين لمتابعة المحاكاة.' }), true);
    if (data.selected.some(o => !o.letter.trim())) return msg(ctTr({ fr: 'Ajoutez une lettre fictive à chaque offre choisie.', en: 'Add a fictional cover note to each selected offer.', ar: 'أضف رسالة تحفيز تجريبية لكل عرض مختار.' }), true);
    data.submitted = true;
    save();
    msg(ctTr({ fr: 'Simulation terminée. Aucune candidature réelle n’a été envoyée.', en: 'Simulation complete. No real application was sent.', ar: 'انتهت المحاكاة. لم يتم إرسال أي ترشح حقيقي.' }));
    review();
  };
}

function showCardView() {
  inHub = false;
  $('studentHub').hidden = true;
  content.hidden = false;
  $('stepControls').hidden = true;
  $('backToHub').hidden = false;
  if ($('crumbStep')) $('crumbStep').textContent = ctTr({ fr: 'Carte de diplômé', en: 'Graduate card', ar: 'بطاقة الخريج' });
  $('eyebrow').textContent = ctTr({ fr: 'DOCUMENT OFFICIEL · PROGRES', en: 'OFFICIAL DOCUMENT · PROGRES', ar: 'وثيقة رسمية · PROGRES' });
  $('title').textContent = ctTr({ fr: 'Carte de diplômé', en: 'Graduate card', ar: 'بطاقة الخريج' });
  $('description').textContent = ctTr({ fr: 'Identification académique simplifiée, certifiée par l’université.', en: 'Simplified academic ID certified by the university.', ar: 'بطاقة أكاديمية مبسّطة موثّقة من الجامعة.' });
  $('count').textContent = '✓ Vérifié';
  content.innerHTML = panel(
    ctTr({ fr: 'Votre carte numérique', en: 'Your digital card', ar: 'بطاقتك الرقمية' }),
    ctTr({ fr: 'Présentez cette carte lors de vos démarches universitaires ou entretiens.', en: 'Present this card for academic or interview verification.', ar: 'قدّم هذه البطاقة أثناء معاملاتك أو مقابلاتك.' }),
    ctTr({ fr: '✓ Diplôme vérifié', en: '✓ Verified degree', ar: '✓ شهادة موثّقة' }),
    `<article class="pg-id-simple pg-id-simple--large"><div class="pg-id-simple-top"><span>USTHB · Alger</span><span class="pg-id-simple-ok">✓ Diplôme vérifié</span></div><div class="pg-id-simple-main"><div class="pg-id-simple-av">AB</div><div><strong>Amine B.</strong><small>Licence Informatique · Mention Bien</small><small>Matricule : USTHB-2025-104</small></div></div><div class="pg-id-simple-foot"><span>Moyenne : <b>${GENERAL_AVERAGE} / 20</b> · 180 / 180 cr.</span><span>Promo <b>2026/2027</b></span></div></article>`
  );
}

const HUB_ICONS = {
  id: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.8-1.5 5.2-1.5 6 0M15 10h3M15 14h3"/></svg>',
  cap: '<svg viewBox="0 0 24 24"><path d="m22 10-10-5L2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
  award: '<svg viewBox="0 0 24 24"><circle cx="12" cy="9" r="5"/><path d="m8.5 13.5-1.5 7 5-2.5 5 2.5-1.5-7"/></svg>',
  skills: '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>',
  grades: '<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h5M8 17h3"/></svg>',
  offers: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  check: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/></svg>'
};

let inHub = true;

function renderHub() {
  inHub = true;
  const host = $('studentHub');
  if (!host) return;
  const names = namesI18n[ctLang()] || namesI18n.fr;
  const stepTag = n => ctLang() === 'en' ? `Step ${n}` : ctLang() === 'ar' ? `الخطوة ${n}` : `Étape ${n}`;
  const tiles = [
    { step: 1, tag: stepTag(1), icon: HUB_ICONS.id, label: names[0] },
    { step: 2, tag: stepTag(2), icon: HUB_ICONS.cap, label: names[1] },
    { step: 3, tag: stepTag(3), icon: HUB_ICONS.award, label: names[2] },
    { step: 4, tag: stepTag(4), icon: HUB_ICONS.skills, label: names[3] },
    { step: 5, tag: stepTag(5), icon: HUB_ICONS.grades, label: names[4] },
    { step: 6, tag: stepTag(6), icon: HUB_ICONS.offers, label: names[5] },
    { step: 7, tag: stepTag(7), icon: HUB_ICONS.check, label: names[6] },
    { card: true, tag: ctTr({ fr: 'Document', en: 'Document', ar: 'وثيقة' }), icon: HUB_ICONS.card, label: ctTr({ fr: 'Carte de diplômé', en: 'Graduate card', ar: 'بطاقة الخريج' }) }
  ];
  host.innerHTML = `<div class="pg-hub-grid">${tiles.map(t => `<button type="button" class="pg-hub-tile"${t.step ? ` data-hub-step="${t.step}"` : ' data-hub-card="1"'}><em class="pg-hub-step">${esc(t.tag)}</em>${t.icon}<span>${esc(t.label)}</span></button>`).join('')}</div>`;
  host.hidden = false;
  content.hidden = true;
  $('stepControls').hidden = true;
  $('backToHub').hidden = true;
  if ($('crumbStep')) $('crumbStep').textContent = ctTr({ fr: 'Accueil', en: 'Home', ar: 'الرئيسية' });
  $('eyebrow').textContent = ctTr({ fr: 'ESPACE DIPLÔMÉ · MENU PRINCIPAL', en: 'GRADUATE PORTAL · MAIN MENU', ar: 'فضاء الخريج · القائمة الرئيسية' });
  $('title').textContent = ctTr({ fr: 'Bienvenue, Amine B.', en: 'Welcome, Amine B.', ar: 'مرحباً أمين ب.' });
  $('description').textContent = ctTr({ fr: 'Choisissez une rubrique pour accéder à son contenu.', en: 'Select a section to open its content.', ar: 'اختر قسماً للدخول إلى محتواه.' });
  $('count').textContent = ctTr({ fr: `M1 en cours · ${GENERAL_AVERAGE}/20`, en: `M1 in progress · ${GENERAL_AVERAGE}/20`, ar: `M1 قيد الدراسة · ${GENERAL_AVERAGE}/20` });
  msg('');
  nav();
  host.querySelectorAll('[data-hub-step]').forEach(btn => {
    btn.onclick = () => show(Number(btn.getAttribute('data-hub-step')));
  });
  host.querySelectorAll('[data-hub-card]').forEach(btn => {
    btn.onclick = showCardView;
  });
}

function show(n) {
  inHub = false;
  step = Math.min(7, Math.max(1, n));
  if ($('studentHub')) $('studentHub').hidden = true;
  content.hidden = false;
  if ($('stepControls')) $('stepControls').hidden = false;
  if ($('backToHub')) $('backToHub').hidden = false;
  const names = namesI18n[ctLang()] || namesI18n.fr;
  if ($('crumbStep')) $('crumbStep').textContent = names[step - 1];
  nav();
  progress();
  msg('');
  ({ 1: identity, 2: academic, 3: formations, 4: profile, 5: documents, 6: offerStep, 7: review }[step])();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

if ($('backToHub')) $('backToHub').onclick = renderHub;
$('prev').onclick = () => step === 1 ? renderHub() : show(step - 1);
$('next').onclick = () => step === 7 ? renderHub() : show(step + 1);
document.addEventListener('ct:langchange', () => inHub ? renderHub() : show(step));
renderHub();
