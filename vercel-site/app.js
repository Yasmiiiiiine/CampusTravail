const ctLang = () => (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
const ctTr = (map) => map[ctLang()] || map.fr;

const demoOffers = [
  { id: 1, title: { fr: 'Développeur Java Junior', en: 'Junior Java Developer', ar: 'مطوّر جافا مبتدئ' }, company: 'TechAlger Solutions', city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, type: 'CDI', level: { fr: 'Master', en: 'Master', ar: 'ماستر' }, field: { fr: 'Informatique', en: 'Computer Science', ar: 'إعلام آلي' }, mark: 'TA' },
  { id: 2, title: { fr: 'Analyste Data', en: 'Data Analyst', ar: 'محلل بيانات' }, company: 'TechAlger Solutions', city: { fr: 'Alger', en: 'Algiers', ar: 'الجزائر' }, type: 'CDI', level: { fr: 'Master', en: 'Master', ar: 'ماستر' }, field: { fr: 'Data Science', en: 'Data Science', ar: 'علوم البيانات' }, mark: 'TA' },
  { id: 3, title: { fr: 'Technicien Réseaux', en: 'Network Technician', ar: 'تقني شبكات' }, company: 'TechAlger Solutions', city: { fr: 'Blida', en: 'Blida', ar: 'البليدة' }, type: 'CDD', level: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' }, field: { fr: 'Réseaux', en: 'Networks', ar: 'الشبكات' }, mark: 'TA' },
  { id: 4, title: { fr: 'Ingénieur Chantier', en: 'Site Engineer', ar: 'مهندس موقع' }, company: 'BatiPlus Algérie', city: { fr: 'Oran', en: 'Oran', ar: 'وهران' }, type: 'CDI', level: { fr: 'Ingénieur', en: 'Engineer', ar: 'مهندس' }, field: { fr: 'Génie civil', en: 'Civil Engineering', ar: 'هندسة مدنية' }, mark: 'BP' },
  { id: 5, title: { fr: 'Community Manager', en: 'Community Manager', ar: 'مسؤول مجتمع رقمي' }, company: 'DigiMarket Oran', city: { fr: 'Oran', en: 'Oran', ar: 'وهران' }, type: 'CDD', level: { fr: 'Licence', en: 'Bachelor', ar: 'ليسانس' }, field: { fr: 'Marketing', en: 'Marketing', ar: 'تسويق' }, mark: 'DM' },
  { id: 6, title: { fr: 'Pharmacien Adjoint', en: 'Assistant Pharmacist', ar: 'صيدلي مساعد' }, company: 'PharmaVie DZ', city: { fr: 'Constantine', en: 'Constantine', ar: 'قسنطينة' }, type: 'CDI', level: { fr: 'Diplôme pharmacie', en: 'Pharmacy degree', ar: 'شهادة صيدلة' }, field: { fr: 'Pharmacie', en: 'Pharmacy', ar: 'صيدلة' }, mark: 'PV' }
];

const initialApps = [
  { offer: 1, statusKey: 'admitted', tone: 'admitted' },
  { offer: 2, statusKey: 'interview', tone: 'interview' },
  { offer: 3, statusKey: 'review', tone: '' }
];

const appStatusText = {
  admitted: { fr: 'Admis', en: 'Shortlisted', ar: 'مقبول' },
  interview: { fr: 'Entretien planifié', en: 'Interview scheduled', ar: 'مقابلة مبرمجة' },
  review: { fr: 'En examen', en: 'Under review', ar: 'قيد الدراسة' },
  applied: { fr: 'Candidature envoyée', en: 'Application sent', ar: 'تم إرسال الترشح' },
  withdrawn: { fr: 'Retirée', en: 'Withdrawn', ar: 'مسحوبة' },
  rejected: { fr: 'Refusée', en: 'Rejected', ar: 'مرفوضة' },
  employed: { fr: 'Employé', en: 'Hired', ar: 'موظف' }
};

function normalizeStoredApps(raw) {
  return raw.map(a => {
    if (a.statusKey) return a;
    const map = { 'Admis': 'admitted', 'Entretien planifié': 'interview', 'En examen': 'review', 'Candidature envoyée': 'applied', 'Retirée': 'withdrawn', 'Refusée': 'rejected', 'Employé': 'employed' };
    return { offer: a.offer, title: a.title, company: a.company, statusKey: map[a.status] || 'applied', tone: a.tone || '' };
  });
}

const activeApps = () => normalizeStoredApps(JSON.parse(localStorage.getItem('ct-apps') || 'null') || initialApps);

let currentPortalTab = 'student';

function offerById(id) { return demoOffers.find(o => o.id === id); }

function renderOffers(query = '') {
  const root = document.getElementById('offerGrid');
  if (!root) return;
  const apps = activeApps();
  root.replaceChildren();
  const arrow = ctLang() === 'ar' ? '←' : '→';
  demoOffers.filter(o => {
    const haystack = [o.title.fr, o.title.en, o.title.ar, o.company, o.city.fr, o.city.en, o.city.ar, o.field.fr, o.field.en, o.field.ar, o.level.fr, o.level.en, o.level.ar, o.type].join(' ').toLowerCase();
    return query.toLowerCase().trim().split(/\s+/).filter(Boolean).every(term => haystack.includes(term));
  }).forEach(o => {
    const applied = apps.some(a => a.offer === o.id && a.statusKey !== 'withdrawn');
    const card = document.createElement('article');
    card.className = 'offer-card';
    card.innerHTML = `<div class="offer-top"><span class="company-mark">${o.mark}</span><span class="tag">${o.type}</span></div><h3>${ctTr(o.title)}</h3><p class="company">${o.company}</p><div class="offer-meta"><span>⌖ ${ctTr(o.city)}</span><span>${ctTr(o.level)}</span></div><div class="offer-actions"><small>${ctTr(o.field)}</small><button data-apply="${o.id}" ${applied ? 'disabled' : ''}>${applied ? ctTr({ fr: 'Candidature envoyée', en: 'Application sent', ar: 'تم إرسال الترشح' }) : ctTr({ fr: 'Consulter', en: 'View', ar: 'معاينة' })} ${applied ? '' : arrow}</button></div>`;
    root.append(card);
  });
  if (!root.childElementCount) {
    root.innerHTML = `<p>${ctTr({ fr: 'Aucune offre ne correspond à cette recherche.', en: 'No offers match this search.', ar: 'لا توجد عروض مطابقة لهذا البحث.' })}</p>`;
  }
}

function renderPortal(tab) {
  currentPortalTab = tab;
  const root = document.getElementById('portalPanel');
  if (!root) return;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  if (tab === 'student') {
    const apps = activeApps();
    root.innerHTML = `<div class="panel-head"><b>${ctTr({ fr: 'Mon espace diplômé', en: 'My graduate space', ar: 'فضائي كخريج' })}</b><span>${ctTr({ fr: 'Bonjour, Amine B. · Profil fictif', en: 'Hello, Amine B. · Fictional profile', ar: 'مرحباً أمين ب. · ملف تجريبي' })}</span></div><div class="application-row"><div><b>${ctTr({ fr: 'Profil professionnel', en: 'Professional profile', ar: 'الملف المهني' })}</b><small>${ctTr({ fr: 'Master Génie logiciel · Alger · Disponible', en: 'Master Software Engineering · Algiers · Available', ar: 'ماستر هندسة البرمجيات · الجزائر · متاح' })}</small></div><span class="state state-admitted">${ctTr({ fr: '✓ Vérifié', en: '✓ Verified', ar: '✓ موثّق' })}</span></div>${apps.slice(0, 3).map(a => {
      const o = offerById(a.offer);
      const title = o ? ctTr(o.title) : (a.title || '');
      const company = o ? o.company : (a.company || '');
      const status = ctTr(appStatusText[a.statusKey] || appStatusText.applied);
      return `<div class="application-row"><div><b>${title}</b><small>${company}</small></div><span class="state ${a.tone ? 'state-' + a.tone : ''}">${status}</span></div>`;
    }).join('')}<p class="portal-caption">${ctTr({ fr: "Maximum : 5 candidatures actives. Recruté → le profil quitte les recherches, l'historique est conservé.", en: 'Maximum: 5 active applications. Hired → profile leaves search, history is kept.', ar: 'الحد الأقصى: 5 ترشحات نشطة. عند التوظيف يختفي الملف من البحث مع الاحتفاظ بالسجل.' })}</p>`;
  } else {
    root.innerHTML = `<div class="panel-head"><b>${ctTr({ fr: 'Espace entreprise', en: 'Company portal', ar: 'فضاء المؤسسة' })}</b><span>${ctTr({ fr: 'TechAlger Solutions · Compte fictif', en: 'TechAlger Solutions · Fictional account', ar: 'TechAlger Solutions · حساب تجريبي' })}</span></div><div class="application-row"><div><b>${ctTr(demoOffers[0].title)}</b><small>${ctTr({ fr: '3 candidats · Alger', en: '3 candidates · Algiers', ar: '3 مترشحين · الجزائر' })}</small></div><span class="state">${ctTr({ fr: 'Offre ouverte', en: 'Open offer', ar: 'عرض مفتوح' })}</span></div><div class="application-row"><div><b>Amine B.</b><small>${ctTr({ fr: 'Master Génie logiciel · Java, Spring Boot, SQL', en: 'Master Software Engineering · Java, Spring Boot, SQL', ar: 'ماستر هندسة البرمجيات · Java, Spring Boot, SQL' })}</small></div><span class="state state-admitted">${ctTr(appStatusText.admitted)}</span></div><div class="application-row"><div><b>${ctTr({ fr: 'Prochaine étape', en: 'Next step', ar: 'الخطوة التالية' })}</b><small>${ctTr({ fr: "Proposer un entretien après l'admission", en: 'Propose an interview after shortlisting', ar: 'اقتراح مقابلة بعد القبول الأولي' })}</small></div><span class="state state-interview">${ctTr({ fr: 'Planifier', en: 'Schedule', ar: 'جدولة' })}</span></div><p class="portal-caption">${ctTr({ fr: "Le statut « Employé » ne peut être appliqué qu'après un entretien réalisé.", en: 'The "Hired" status can only be applied after a completed interview.', ar: 'لا يمكن تعيين حالة «موظف» إلا بعد إتمام المقابلة.' })}</p>`;
  }
}

function showApply(id) {
  const dialog = document.getElementById('modal');
  const content = document.getElementById('modalContent');
  const offer = offerById(id);
  const arrow = ctLang() === 'ar' ? '←' : '→';
  content.innerHTML = `<h2>${ctTr({ fr: 'Candidater à cette offre ?', en: 'Apply to this offer?', ar: 'الترشح لهذا العرض؟' })}</h2><p><b>${ctTr(offer.title)}</b><br>${offer.company} · ${ctTr(offer.city)}</p><p>${ctTr({ fr: "Vous êtes connecté comme <b>Amine B.</b>, diplômé fictif. L'action sera enregistrée uniquement dans le stockage local de ce navigateur.", en: 'You are signed in as <b>Amine B.</b>, a fictional graduate. This action will only be saved in this browser’s local storage.', ar: 'أنت متصل بصفتك <b>أمين ب.</b>، خريج تجريبي. سيتم حفظ هذا الإجراء في التخزين المحلي لهذا المتصفح فقط.' })}</p><button class="button primary" id="confirmApply">${ctTr({ fr: 'Confirmer ma candidature', en: 'Confirm application', ar: 'تأكيد الترشح' })} ${arrow}</button>`;
  dialog.showModal();
  document.getElementById('confirmApply').onclick = () => {
    const apps = activeApps();
    if (apps.filter(a => !['withdrawn', 'rejected', 'employed'].includes(a.statusKey)).length >= 5) {
      content.innerHTML = `<h2>${ctTr({ fr: 'Limite atteinte', en: 'Limit reached', ar: 'تم بلوغ الحد الأقصى' })}</h2><p>${ctTr({ fr: 'Un diplômé peut avoir au maximum 5 candidatures actives dans cette démonstration.', en: 'A graduate can have at most 5 active applications in this demo.', ar: 'يمكن للخريج امتلاك 5 ترشحات نشطة كحد أقصى في هذا العرض.' })}</p>`;
      return;
    }
    apps.push({ offer: id, title: offer.title.fr, company: offer.company, statusKey: 'applied', tone: '' });
    localStorage.setItem('ct-apps', JSON.stringify(apps));
    dialog.close();
    renderOffers(document.getElementById('search').value);
    renderPortal('student');
  };
}

document.getElementById('search')?.addEventListener('input', e => renderOffers(e.target.value));
document.getElementById('offerGrid')?.addEventListener('click', e => { const b = e.target.closest('[data-apply]'); if (b && !b.disabled) showApply(Number(b.dataset.apply)); });
document.querySelectorAll('.tab').forEach(b => b.addEventListener('click', () => renderPortal(b.dataset.tab)));
document.querySelector('.close')?.addEventListener('click', () => document.getElementById('modal').close());
document.getElementById('resetDemo')?.addEventListener('click', () => { localStorage.removeItem('ct-apps'); renderOffers(document.getElementById('search').value); renderPortal('student'); });
document.addEventListener('ct:langchange', () => { renderOffers(document.getElementById('search')?.value || ''); renderPortal(currentPortalTab); });

renderOffers();
renderPortal('student');
