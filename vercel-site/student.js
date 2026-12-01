/* Parcours de candidature étudiant : démonstration fictive, stockée dans le navigateur. */
const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const namesI18n = {
  fr: ['Identité', 'Parcours académique', 'Formations', 'Expériences & compétences', 'Documents', 'Offres choisies', 'Récapitulatif'],
  en: ['Identity', 'Academic track', 'Training', 'Experience & skills', 'Documents', 'Selected offers', 'Summary'],
  ar: ['الهوية', 'المسار الأكاديمي', 'التكوينات', 'الخبرات والمهارات', 'الوثائق', 'العروض المختارة', 'الملخص']
};
const headsI18n = {
  fr: ['Commençons par vous connaître', 'Votre parcours académique', 'Vos formations complémentaires', 'Vos expériences et compétences', 'Préparez vos documents', 'Choisissez vos offres', 'Relisez votre dossier'],
  en: ['Let’s get to know you', 'Your academic track', 'Your additional training', 'Your experience and skills', 'Prepare your documents', 'Choose your offers', 'Review your application'],
  ar: ['لنبدأ بالتعرّف عليك', 'مسارك الأكاديمي', 'تكويناتك الإضافية', 'خبراتك ومهاراتك', 'حضّر وثائقك', 'اختر عروضك', 'راجع ملفك']
};
const descI18n = {
  fr: ['Vérifiez vos coordonnées et indiquez comment vous joindre.', 'Informations de démonstration, en lecture seule.', 'Ajoutez les formations qui complètent votre diplôme.', 'Présentez vos compétences, vos langues et vos expériences.', 'Ajoutez votre CV fictif à la démonstration.', 'Choisissez des offres de démonstration.', 'Vérifiez votre parcours avant de simuler l’envoi.'],
  en: ['Check your contact details and how to reach you.', 'Demo information, read-only.', 'Add training that complements your degree.', 'Present your skills, languages and experience.', 'Add your fictional CV to the demo.', 'Choose demo job offers.', 'Review your file before simulating submission.'],
  ar: ['تحقق من بيانات الاتصال الخاصة بك وكيفية التواصل معك.', 'معلومات تجريبية للقراءة فقط.', 'أضف التكوينات التي تكمّل شهادتك.', 'قدّم مهاراتك ولغاتك وخبراتك.', 'أضف سيرتك الذاتية التجريبية إلى العرض.', 'اختر عروض عمل تجريبية.', 'راجع مسارك قبل محاكاة الإرسال.']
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
  identity: { phone: '', wilaya: 'Alger', commune: '', address: '' },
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

let data = { ...blank, ...JSON.parse(localStorage.getItem('ct-student-demo') || '{}') }, step = 1;
const $ = id => document.getElementById(id), content = $('content');
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function save() { localStorage.setItem('ct-student-demo', JSON.stringify(data)); }
function msg(text, error = false) { $('feedback').textContent = text; $('feedback').classList.toggle('error', error); }

function nav() {
  const root = $('steps');
  const names = namesI18n[ctLang()] || namesI18n.fr;
  root.replaceChildren();
  names.forEach((name, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'step-btn' + (step === i + 1 ? ' active' : '') + (step > i + 1 ? ' done' : '');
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
    `<div class="grid"><div class="field"><label>${ctTr({ fr: 'Nom', en: 'Last name', ar: 'اللقب' })}</label><input value="B." readonly></div><div class="field"><label>${ctTr({ fr: 'Prénom', en: 'First name', ar: 'الاسم' })}</label><input value="Amine" readonly></div><div class="field"><label>${ctTr({ fr: 'E-mail', en: 'Email', ar: 'البريد الإلكتروني' })}</label><input value="amine.demo@campustravail.dz" readonly></div><div class="field"><label for="phone">${ctTr({ fr: 'Téléphone fictif', en: 'Fictional phone', ar: 'رقم هاتف تجريبي' })}</label><input id="phone" value="${esc(d.phone)}" placeholder="05, 06, 07…"></div><div class="field"><label for="wilaya">${ctTr({ fr: 'Wilaya', en: 'Province (Wilaya)', ar: 'الولاية' })}</label><input id="wilaya" value="${esc(d.wilaya)}"></div><div class="field"><label for="commune">${ctTr({ fr: 'Commune', en: 'Municipality', ar: 'البلدية' })}</label><input id="commune" value="${esc(d.commune)}"></div><div class="field full"><label for="address">${ctTr({ fr: 'Adresse (facultative)', en: 'Address (optional)', ar: 'العنوان (اختياري)' })}</label><input id="address" value="${esc(d.address)}"></div></div>`
  ) + panel(
    ctTr({ fr: 'Protection des données', en: 'Data protection', ar: 'حماية البيانات' }),
    ctTr({ fr: 'Aucune information de cette page n’est envoyée à Campus Travail.', en: 'No data on this page is sent to Campus Travail.', ar: 'لا يتم إرسال أي معلومات من هذه الصفحة إلى Campus Travail.' }),
    ctTr({ fr: 'Démo locale', en: 'Local demo', ar: 'عرض محلي' }),
    `<div class="locked">${ctTr({ fr: 'Les changements restent dans le stockage du navigateur utilisé. Effacez les données du navigateur pour réinitialiser la démonstration.', en: 'Changes stay in your browser storage. Clear browser data to reset the demo.', ar: 'تبقى التغييرات في تخزين المتصفح المستخدم. امسح بيانات المتصفح لإعادة ضبط العرض.' })}</div>`
  );
  ['phone', 'wilaya', 'commune', 'address'].forEach(k => $(k).oninput = e => { data.identity[k] = e.target.value; save(); });
}

function academic() {
  const fields = [
    [ctTr({ fr: 'Université', en: 'University', ar: 'الجامعة' }), 'USTHB'],
    [ctTr({ fr: 'Diplôme', en: 'Degree', ar: 'الشهادة' }), ctTr({ fr: 'Master', en: 'Master', ar: 'ماستر' })],
    [ctTr({ fr: 'Spécialité', en: 'Specialty', ar: 'التخصص' }), ctTr({ fr: 'Génie logiciel', en: 'Software Engineering', ar: 'هندسة البرمجيات' })],
    [ctTr({ fr: 'Niveau', en: 'Level', ar: 'المستوى' }), ctTr({ fr: 'Master', en: 'Master', ar: 'ماستر' })],
    [ctTr({ fr: 'Année', en: 'Year', ar: 'السنة' }), '2025'],
    [ctTr({ fr: 'Moyenne', en: 'GPA', ar: 'المعدل' }), '14,20 / 20']
  ];
  content.innerHTML = panel(
    ctTr({ fr: 'Parcours universitaire', en: 'University track', ar: 'المسار الجامعي' }),
    ctTr({ fr: 'Informations fictives en lecture seule. Dans la vraie plateforme, seule l’université pourra les modifier.', en: 'Read-only fictional records. In the live platform, only the university can edit them.', ar: 'بيانات تجريبية للقراءة فقط. في المنصة الحقيقية، وحدها الجامعة يمكنها تعديلها.' }),
    data.verified ? ctTr({ fr: '✓ Diplôme vérifié', en: '✓ Verified degree', ar: '✓ شهادة موثّقة' }) : ctTr({ fr: 'Vérifié en démo', en: 'Verified in demo', ar: 'موثّق في العرض' }),
    `<div class="locked">${ctTr({ fr: '🔒 Intégration PROGRES : non fonctionnelle (prévue ultérieurement). Aucune donnée réelle n’est récupérée.', en: '🔒 PROGRES integration: not active (planned later). No real data is fetched.', ar: '🔒 التكامل مع PROGRES: غير مفعّل (مخطط له لاحقاً). لا يتم جلب أي بيانات حقيقية.' })}</div><div class="academic">${fields.map(([l, v]) => `<div><label>${l}</label><b>${v}</b></div>`).join('')}</div>`
  );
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
  host.innerHTML = `<div class="ct-ai-result"><div class="ct-ai-score"><strong>${res.readiness}%</strong><small>${ctTr({ fr: 'Préparation du profil', en: 'Profile readiness', ar: 'جاهزية الملف' })}</small></div><div class="ct-ai-details"><div><b>${ctTr({ fr: 'Domaine(s) détecté(s) :', en: 'Detected domain(s):', ar: 'المجالات المكتشفة:' })}</b> <span class="ct-ai-chips">${domainNames.map(n => `<span>${esc(n)}</span>`).join('')}</span></div><p>${esc(res.tips[0] || '')}</p></div></div>`;
}

function profile() {
  content.innerHTML = panel(
    ctTr({ fr: 'Assistant IA · Analyse du profil', en: 'AI Assistant · Profile analysis', ar: 'المساعد الذكي · تحليل الملف' }),
    ctTr({ fr: 'Dictez votre présentation ou lancez l’analyse IA pour identifier votre domaine et trier les offres adaptées.', en: 'Dictate your summary or run AI analysis to detect your domain and rank matching offers.', ar: 'أملِ نبذتك أو شغّل التحليل الذكي لتحديد مجالك وفرز العروض المناسبة.' }),
    ctTr({ fr: 'IA locale', en: 'Local AI', ar: 'ذكاء محلي' }),
    `<div class="ct-ai-bar"><div class="ct-ai-voice"><span class="ct-ai-orb" aria-hidden="true"></span><span class="ct-ai-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><button id="aiDictate" class="btn light" type="button">${ctTr({ fr: 'Dicter ma présentation', en: 'Dictate summary', ar: 'إملاء النبذة' })}</button></div><button id="aiAnalyze" class="btn teal" type="button">${ctTr({ fr: 'Analyser mon profil', en: 'Analyze my profile', ar: 'تحليل ملفي' })}</button></div><div id="aiProfileOut"></div>`
  ) + panel(
    ctTr({ fr: 'Profil professionnel', en: 'Professional profile', ar: 'الملف المهني' }),
    ctTr({ fr: 'Compétences et expériences fictives présentées pour découvrir le parcours.', en: 'Fictional skills and experience presented to preview the flow.', ar: 'مهارات وخبرات تجريبية لاستعراض المسار.' }),
    ctTr({ fr: 'Brouillon local', en: 'Local draft', ar: 'مسودة محلية' }),
    `<div class="grid"><div class="field full"><label for="bio">${ctTr({ fr: 'Présentation', en: 'Summary', ar: 'نبذة شخصية' })}</label><textarea id="bio">${esc(data.bio)}</textarea></div><div class="field full"><label for="skillInput">${ctTr({ fr: 'Ajouter une compétence', en: 'Add a skill', ar: 'إضافة مهارة' })}</label><div style="display:flex;gap:8px"><input id="skillInput" placeholder="${ctTr({ fr: 'Ex. JavaScript', en: 'e.g. JavaScript', ar: 'مثال: JavaScript' })}"><button id="addSkill" class="btn teal" type="button">${ctTr({ fr: 'Ajouter', en: 'Add', ar: 'إضافة' })}</button></div><div class="chips" id="skillTags"></div></div><div class="field"><label for="languages">${ctTr({ fr: 'Langues', en: 'Languages', ar: 'اللغات' })}</label><input id="languages" value="${esc(data.languages.join(', '))}"></div><div class="field"><label for="city">${ctTr({ fr: 'Ville', en: 'City', ar: 'المدينة' })}</label><input id="city" value="${esc(data.city)}"></div><div class="field full"><label for="experience">${ctTr({ fr: 'Expériences', en: 'Experience', ar: 'الخبرات' })}</label><textarea id="experience">${esc(data.experience)}</textarea></div></div>`
  );
  renderAiAnalysis('aiProfileOut');
  $('aiAnalyze').onclick = () => {
    renderAiAnalysis('aiProfileOut');
    msg(ctTr({ fr: 'Analyse IA terminée : vos offres seront triées selon votre domaine.', en: 'AI analysis complete: offers will be sorted by your domain.', ar: 'اكتمل التحليل الذكي: سيتم فرز العروض حسب مجالك.' }));
  };
  $('aiDictate').onclick = () => {
    const sample = ctTr({
      fr: 'Diplômé en génie logiciel, spécialisé en Java, Spring Boot et SQL, motivé pour rejoindre une équipe technique en Algérie.',
      en: 'Software engineering graduate specializing in Java, Spring Boot and SQL, eager to join a tech team in Algeria.',
      ar: 'خريج هندسة البرمجيات، متخصص في Java وSpring Boot وSQL، متحمس للانضمام إلى فريق تقني في الجزائر.'
    });
    if (!data.bio || data.bio.length < 25) {
      data.bio = sample;
      $('bio').value = sample;
      save();
    }
    renderAiAnalysis('aiProfileOut');
    msg(ctTr({ fr: 'Présentation mise à jour et analysée.', en: 'Summary updated and analyzed.', ar: 'تم تحديث النبذة وتحليلها.' }));
  };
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
      b.onclick = () => { data.skills.splice(i, 1); save(); draw(); renderAiAnalysis('aiProfileOut'); };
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
    renderAiAnalysis('aiProfileOut');
  };
  $('skillInput').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('addSkill').click(); } };
  ['bio', 'languages', 'city', 'experience'].forEach(id => $(id).oninput = e => {
    data[id] = id === 'languages' ? e.target.value.split(',').map(v => v.trim()).filter(Boolean) : e.target.value;
    save();
    renderAiAnalysis('aiProfileOut');
  });
}

function documents() {
  content.innerHTML = panel(
    ctTr({ fr: 'CV de démonstration', en: 'Demo CV', ar: 'السيرة الذاتية التجريبية' }),
    ctTr({ fr: 'Ce fichier est conservé dans votre navigateur et n’est pas téléversé.', en: 'This file is kept in your browser and is not uploaded.', ar: 'يُحفظ هذا الملف في متصفحك ولا يتم رفعه إلى أي خادم.' }),
    ctTr({ fr: 'Fictif', en: 'Fictional', ar: 'تجريبي' }),
    `${data.cv ? `<div class="document"><div class="pdf">PDF</div><div class="doc-info"><b>${esc(data.cv)}</b><small>${ctTr({ fr: 'Enregistré dans ce navigateur', en: 'Saved in this browser', ar: 'محفوظ في هذا المتصفح' })}</small></div><span class="badge good">${ctTr({ fr: 'Ajouté', en: 'Added', ar: 'تمت الإضافة' })}</span></div>` : ''}<label class="field"><span>${ctTr({ fr: 'Choisir un CV PDF fictif (2 Mo maximum)', en: 'Choose a fictional PDF CV (2 MB max)', ar: 'اختر سيرة ذاتية بصيغة PDF (الحد الأقصى 2 ميغابايت)' })}</span><input id="cvFile" type="file" accept="application/pdf,.pdf"></label><div class="locked" style="margin-top:12px">${ctTr({ fr: 'Les autres justificatifs ne sont pas envoyés dans cette démonstration publique.', en: 'Other supporting documents are not sent in this public demo.', ar: 'لا يتم إرسال الوثائق الثبوتية الأخرى في هذا العرض العام.' })}</div>`
  );
  $('cvFile').onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 2 * 1024 * 1024) { msg(ctTr({ fr: 'Le fichier dépasse 2 Mo.', en: 'File exceeds 2 MB.', ar: 'يتجاوز الملف 2 ميغابايت.' }), true); return; }
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) { msg(ctTr({ fr: 'Choisissez un fichier PDF.', en: 'Please choose a PDF file.', ar: 'يرجى اختيار ملف PDF.' }), true); return; }
    data.cv = f.name;
    save();
    documents();
    msg(ctTr({ fr: 'Nom du fichier conservé dans la démonstration locale.', en: 'File name kept in the local demo.', ar: 'تم حفظ اسم الملف في العرض المحلي.' }));
  };
}

function offerStep() {
  let domainOnly = true;
  let matchPack = window.ctMatch ? window.ctMatch.rankOffersForStudent(data, offers) : null;
  content.innerHTML = panel(
    ctTr({ fr: 'Offres adaptées à votre profil', en: 'Offers tailored to your profile', ar: 'عروض مناسبة لملفك' }),
    ctTr({ fr: 'Analysez votre profil pour filtrer et classer automatiquement les offres qui correspondent à votre domaine.', en: 'Analyze your profile to automatically filter and rank offers matching your domain.', ar: 'حلّل ملفك لفرز وترتيب العروض المناسبة لمجالك تلقائياً.' }),
    `${data.selected.length} / 5`,
    `<div class="ct-ai-bar" style="margin-bottom:12px"><div class="ct-ai-voice"><span class="ct-ai-orb" aria-hidden="true"></span><span class="ct-ai-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><button id="aiDictateOffers" class="btn light" type="button">${ctTr({ fr: 'Dicter ma présentation', en: 'Dictate summary', ar: 'إملاء النبذة' })}</button></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button id="aiAnalyzeOffers" class="btn teal" type="button">${ctTr({ fr: 'Analyser mon profil', en: 'Analyze my profile', ar: 'تحليل ملفي' })}</button><button id="toggleDomainOffers" type="button" class="ct-ai-toggle">${ctTr({ fr: 'Voir toutes les offres', en: 'Show all offers', ar: 'عرض كل العروض' })}</button></div></div><div id="aiOffersOut" style="margin-bottom:12px"></div><input id="offerSearch" class="search" placeholder="${ctTr({ fr: 'Rechercher un poste, une compétence ou une ville…', en: 'Search a role, skill or city…', ar: 'ابحث عن منصب، مهارة أو مدينة…' })}"><div id="offerList" class="offer-list" style="margin-top:11px"></div>`
  ) + panel(
    ctTr({ fr: 'Mes offres choisies', en: 'My selected offers', ar: 'عروضي المختارة' }),
    ctTr({ fr: 'Ajoutez une courte lettre fictive pour chaque choix.', en: 'Add a short fictional cover note for each selection.', ar: 'أضف رسالة تحفيز تجريبية قصيرة لكل اختيار.' }),
    ctTr({ fr: 'Enregistré localement', en: 'Saved locally', ar: 'محفوظ محلياً' }),
    '<div id="selectedOffers"></div>'
  );
  renderAiAnalysis('aiOffersOut');
  const render = () => {
    matchPack = window.ctMatch ? window.ctMatch.rankOffersForStudent(data, offers) : null;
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
  $('aiAnalyzeOffers').onclick = () => {
    renderAiAnalysis('aiOffersOut');
    render();
    msg(ctTr({ fr: 'Profil analysé : offres triées selon votre domaine.', en: 'Profile analyzed: offers sorted by your domain.', ar: 'تم تحليل الملف وفرز العروض حسب مجالك.' }));
  };
  $('aiDictateOffers').onclick = () => {
    const sample = ctTr({
      fr: 'Diplômé en génie logiciel, spécialisé en Java, Spring Boot et SQL, motivé pour rejoindre une équipe technique en Algérie.',
      en: 'Software engineering graduate specializing in Java, Spring Boot and SQL, eager to join a tech team in Algeria.',
      ar: 'خريج هندسة البرمجيات، متخصص في Java وSpring Boot وSQL، متحمس للانضمام إلى فريق تقني في الجزائر.'
    });
    if (!data.bio || data.bio.length < 25) { data.bio = sample; save(); }
    renderAiAnalysis('aiOffersOut');
    render();
    msg(ctTr({ fr: 'Présentation prise en compte et offres actualisées.', en: 'Summary applied and offers updated.', ar: 'تم اعتماد النبذة وتحديث العروض.' }));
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
    ctTr({ fr: 'Résumé de votre dossier', en: 'Application file summary', ar: 'ملخص ملفك' }),
    ctTr({ fr: 'Toutes les données de cette page sont fictives et locales.', en: 'All data on this page is fictional and local.', ar: 'جميع البيانات في هذه الصفحة تجريبية ومحلية.' }),
    data.submitted ? ctTr({ fr: 'Déjà envoyé', en: 'Already sent', ar: 'تم الإرسال مسبقاً' }) : ctTr({ fr: 'À vérifier', en: 'To review', ar: 'للمراجعة' }),
    `<div class="review"><b>${ctTr({ fr: 'Profil', en: 'Profile', ar: 'الملف' })}</b><span>${ctTr({ fr: 'Amine B. · Master Génie logiciel', en: 'Amine B. · Master Software Engineering', ar: 'أمين ب. · ماستر هندسة البرمجيات' })}</span></div><div class="review"><b>${ctTr({ fr: 'Compétences', en: 'Skills', ar: 'المهارات' })}</b><span>${skillsLabel}</span></div><div class="review"><b>${ctTr({ fr: 'CV de démo', en: 'Demo CV', ar: 'السيرة الذاتية' })}</b><span>${esc(data.cv || ctTr({ fr: 'Aucun', en: 'None', ar: 'لا يوجد' }))}</span></div><div class="review"><b>${ctTr({ fr: 'Offres sélectionnées', en: 'Selected offers', ar: 'العروض المختارة' })}</b><span>${data.selected.length} / 5</span></div><div class="locked" style="margin-top:12px">${ctTr({ fr: 'Appuyer sur « Simuler l’envoi » ne crée pas de vraie candidature. Le prototype connecté et ses comptes se trouvent dans l’application Spring Boot séparée.', en: 'Clicking "Simulate submission" does not create a real application. The connected prototype and its accounts are in the separate Spring Boot app.', ar: 'الضغط على «محاكاة الإرسال» لا ينشئ ترشحاً حقيقياً. النموذج المتصل وحساباته موجودان في تطبيق Spring Boot المنفصل.' })}</div><label class="consent"><input id="consent" type="checkbox" ${data.consent ? 'checked' : ''}> ${ctTr({ fr: 'Je comprends qu’il s’agit d’une simulation avec des données fictives.', en: 'I understand this is a simulation using fictional data.', ar: 'أفهم أن هذه محاكاة تعتمد على بيانات تجريبية.' })}</label><label class="consent"><input id="share" type="checkbox" ${data.share ? 'checked' : ''}> ${ctTr({ fr: 'J’accepte de partager ce profil fictif dans cette démonstration locale.', en: 'I agree to share this fictional profile within this local demo.', ar: 'أوافق على مشاركة هذا الملف التجريبي ضمن هذا العرض المحلي.' })}</label><button id="submit" class="btn primary" ${data.selected.length && !data.submitted ? '' : 'disabled'}>${ctTr({ fr: 'Simuler l’envoi des candidatures', en: 'Simulate sending applications', ar: 'محاكاة إرسال الترشحات' })}</button>`
  );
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

function show(n) {
  step = Math.min(7, Math.max(1, n));
  nav();
  progress();
  msg('');
  ({ 1: identity, 2: academic, 3: formations, 4: profile, 5: documents, 6: offerStep, 7: review }[step])();
}

$('prev').onclick = () => show(step - 1);
$('next').onclick = () => step === 7 ? location.assign('index.html') : show(step + 1);
document.addEventListener('ct:langchange', () => show(step));
show(1);
