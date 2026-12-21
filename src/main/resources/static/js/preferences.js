/* =====================================================================
   Campus Travail — Thème (clair / sombre) & Langues (FR / EN / AR + RTL)
   Application Spring Boot (src/main/resources/static).
   ===================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'ct-theme';
  var LANG_KEY = 'ct-lang';
  var VALID_THEMES = { light: true, dark: true };
  var VALID_LANGS = { fr: true, en: true, ar: true };

  function readStorage(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }

  function writeStorage(key, value) {
    try { window.localStorage.setItem(key, value); } catch (e) { /* ignoré */ }
  }

  function norm(str) {
    return String(str == null ? '' : str).replace(/\s+/g, ' ').trim();
  }

  var DICT = {
    'Mode sombre': { en: 'Dark mode', ar: 'الوضع الداكن' },
    'Mode clair': { en: 'Light mode', ar: 'الوضع الفاتح' },
    'Sombre': { en: 'Dark', ar: 'داكن' },
    'Clair': { en: 'Light', ar: 'فاتح' },
    'Passer en mode sombre': { en: 'Switch to dark mode', ar: 'التبديل إلى الوضع الداكن' },
    'Passer en mode clair': { en: 'Switch to light mode', ar: 'التبديل إلى الوضع الفاتح' },
    'Choisir la langue': { en: 'Choose language', ar: 'اختر اللغة' },

    // Titres
    'Campus Travail': { en: 'Campus Travail', ar: 'Campus Travail' },
    'Connexion — Campus Travail': { en: 'Sign in — Campus Travail', ar: 'تسجيل الدخول — Campus Travail' },
    'Espace diplômé · Campus Travail': { en: 'Graduate Portal · Campus Travail', ar: 'فضاء الخريج · Campus Travail' },
    'Espace étudiant · Campus Travail': { en: 'Graduate Portal · Campus Travail', ar: 'فضاء الخريج · Campus Travail' },
    'Espace entreprise · Campus Travail': { en: 'Company Portal · Campus Travail', ar: 'فضاء المؤسسة · Campus Travail' },
    'Espace université': { en: 'University Portal', ar: 'فضاء الجامعة' },
    'Administration': { en: 'Administration', ar: 'الإدارة' },
    'Candidatures': { en: 'Applications', ar: 'الترشحات' },
    'Candidats': { en: 'Candidates', ar: 'المترشحون' },
    'Mon dossier · Campus Travail': { en: 'My file · Campus Travail', ar: 'ملفي · Campus Travail' },
    'Mon dossier de candidature · Campus Travail': { en: 'My application file · Campus Travail', ar: 'ملف الترشح · Campus Travail' },
    'Mes entretiens · Campus Travail': { en: 'My interviews · Campus Travail', ar: 'مقابلاتي · Campus Travail' },
    'Mes notifications': { en: 'My notifications', ar: 'إشعاراتي' },
    'Offres — Campus Travail': { en: 'Job offers — Campus Travail', ar: 'العروض — Campus Travail' },
    'Mon profil': { en: 'My profile', ar: 'ملفي الشخصي' },
    'Agenda entreprise · Campus Travail': { en: 'Company schedule · Campus Travail', ar: 'جدول المؤسسة · Campus Travail' },

    // Bandeaux & navigation
    'DÉMONSTRATION PUBLIQUE · DONNÉES FICTIVES': { en: 'PUBLIC DEMO · FICTIONAL DATA', ar: 'عرض عمومي · بيانات تجريبية' },
    'DONNÉES DE DÉMONSTRATION': { en: 'DEMO DATA', ar: 'بيانات تجريبية' },
    'DÉMONSTRATION · Données fictives · Intégration PROGRES : non fonctionnelle': {
      en: 'DEMO · Fictional data · PROGRES integration: not active',
      ar: 'عرض توضيحي · بيانات تجريبية · التكامل مع PROGRES غير مفعّل'
    },
    'Intégration PROGRES : non fonctionnelle (prévue ultérieurement)': {
      en: 'PROGRES integration: not active (planned later)',
      ar: 'التكامل مع PROGRES: غير مفعّل (مخطط له لاحقاً)'
    },
    'Accueil': { en: 'Home', ar: 'الرئيسية' },
    'Fonctionnement': { en: 'How it works', ar: 'آلية العمل' },
    'Démonstration': { en: 'Demo', ar: 'العرض التوضيحي' },
    'Se connecter': { en: 'Sign in', ar: 'تسجيل الدخول' },
    'Connexion': { en: 'Sign in', ar: 'تسجيل الدخول' },
    'Déconnexion': { en: 'Sign out', ar: 'تسجيل الخروج' },
    'Tableau de bord': { en: 'Dashboard', ar: 'لوحة التحكم' },
    'Mon dossier de candidature': { en: 'My application file', ar: 'ملف الترشح' },
    'Mon profil': { en: 'My profile', ar: 'ملفي الشخصي' },
    'Offres': { en: 'Offers', ar: 'العروض' },
    'Entretiens': { en: 'Interviews', ar: 'المقابلات' },
    'Notifications': { en: 'Notifications', ar: 'الإشعارات' },
    'Agenda': { en: 'Schedule', ar: 'الجدول' },

    // Accueil & Connexion
    'UNIVERSITÉ · TALENTS · ENTREPRISES': { en: 'UNIVERSITY · TALENTS · COMPANIES', ar: 'الجامعة · الكفاءات · المؤسسات' },
    'Le premier pas vers votre avenir professionnel.': {
      en: 'The first step toward your professional future.',
      ar: 'الخطوة الأولى نحو مستقبلك المهني.'
    },
    'Campus Travail rapproche les jeunes diplômés algériens des entreprises qui recrutent, dans un parcours simple et transparent.': {
      en: 'Campus Travail connects young Algerian graduates with hiring companies in a simple and transparent journey.',
      ar: 'يقرّب Campus Travail الخريجين الجزائريين الشباب من المؤسسات الموظِّفة عبر مسار بسيط وشفاف.'
    },
    'Explorer la démo →': { en: 'Explore the demo →', ar: 'استكشاف العرض ←' },
    'Accéder aux espaces →': { en: 'Open portals →', ar: 'الدخول إلى الفضاءات ←' },
    '01 · Diplôme vérifié': { en: '01 · Verified degree', ar: '01 · شهادة موثّقة' },
    "L'université confirme les informations académiques et reste seule à pouvoir les modifier.": {
      en: 'The university confirms academic records and remains the only party able to edit them.',
      ar: 'تؤكد الجامعة المعلومات الأكاديمية وتبقى الجهة الوحيدة المخوّلة لتعديلها.'
    },
    '02 · Profil professionnel': { en: '02 · Professional profile', ar: '02 · الملف المهني' },
    'Le diplômé complète ses expériences, ses compétences et sa disponibilité.': {
      en: 'The graduate fills in experience, skills and availability.',
      ar: 'يُكمل الخريج خبراته ومهاراته ومدى تفرغه.'
    },
    '03 · Recrutement': { en: '03 · Recruitment', ar: '03 · التوظيف' },
    "L'entreprise recherche, reçoit les candidatures et planifie l'entretien après admission.": {
      en: 'The company searches profiles, receives applications and schedules interviews after shortlisting.',
      ar: 'تبحث المؤسسة عن الكفاءات وتستقبل الترشحات وتبرمج المقابلات بعد القبول الأولي.'
    },
    'Fonctions du prototype': { en: 'Prototype features', ar: 'ميزات النموذج الأولي' },
    "Jusqu'à 5 candidatures actives par diplômé. Le recrutement n'arrive qu'après un entretien réalisé. L'historique est conservé.": {
      en: 'Up to 5 active applications per graduate. Hiring only happens after a completed interview. History is preserved.',
      ar: 'حتى 5 ترشحات نشطة لكل خريج. لا يتم التوظيف إلا بعد إجراء المقابلة، مع حفظ السجل.'
    },
    'Prototype pédagogique Campus Travail · Aucune donnée réelle · Algérie': {
      en: 'Campus Travail educational prototype · No real data · Algeria',
      ar: 'نموذج تعليمي Campus Travail · لا توجد بيانات حقيقية · الجزائر'
    },
    'Bienvenue': { en: 'Welcome', ar: 'مرحباً بك' },
    'Connectez-vous avec un compte de démonstration.': {
      en: 'Sign in with a demo account.',
      ar: 'سجّل الدخول باستخدام حساب تجريبي.'
    },
    'Adresse courriel': { en: 'Email address', ar: 'البريد الإلكتروني' },
    'Mot de passe': { en: 'Password', ar: 'كلمة المرور' },
    'Comptes et mots de passe fictifs disponibles dans README.md.': {
      en: 'Fictional demo accounts and passwords are listed in README.md.',
      ar: 'تتوفر الحسابات وكلمات المرور التجريبية في ملف README.md.'
    },

    // Pages étudiant / entreprise / université / admin
    'Mon espace diplômé': { en: 'My graduate space', ar: 'فضائي كخريج' },
    'Ouvrir mon dossier de candidature →': { en: 'Open my application file →', ar: 'فتح ملف الترشح ←' },
    'Avancement du dossier': { en: 'File progress', ar: 'تقدّم الملف' },
    'Chargement…': { en: 'Loading…', ar: 'جاري التحميل…' },
    'Continuer mon dossier →': { en: 'Continue my file →', ar: 'متابعة ملفي ←' },
    'Mes candidatures': { en: 'My applications', ar: 'ترشحاتي' },
    'Voir le suivi →': { en: 'View tracking →', ar: 'عرض المتابعة ←' },
    'Prochains entretiens': { en: 'Upcoming interviews', ar: 'المقابلات القادمة' },
    "Ouvrir l'agenda →": { en: 'Open schedule →', ar: 'فتح الجدول ←' },
    'Toutes les notifications →': { en: 'All notifications →', ar: 'كل الإشعارات ←' },
    'Espace entreprise': { en: 'Company portal', ar: 'فضاء المؤسسة' },
    'Mes offres': { en: 'My offers', ar: 'عروضي' },
    'Publiez une offre et gérez son ouverture.': { en: 'Publish an offer and manage its status.', ar: 'انشر عرضاً وأدر حالته.' },
    'Gérer les offres →': { en: 'Manage offers →', ar: 'إدارة العروض ←' },
    'Recherche de talents': { en: 'Talent search', ar: 'البحث عن الكفاءات' },
    'Filtrez les profils professionnels visibles et disponibles.': {
      en: 'Filter visible and available professional profiles.',
      ar: 'صفِّ الملفات المهنية المرئية والمتاحة.'
    },
    'Rechercher des candidats →': { en: 'Search candidates →', ar: 'البحث عن مترشحين ←' },
    'Suivi des candidatures': { en: 'Application tracking', ar: 'متابعة الترشحات' },
    'Faites progresser les dossiers et planifiez les entretiens après admission.': {
      en: 'Advance applications and schedule interviews after shortlisting.',
      ar: 'قدّم الملفات عبر المراحل وبرمج المقابلات بعد القبول الأولي.'
    },
    'Ouvrir le suivi →': { en: 'Open tracking →', ar: 'فتح المتابعة ←' },
    'Agenda entretiens': { en: 'Interview schedule', ar: 'جدول المقابلات' },
    'Gestion des dossiers diplômés': { en: 'Graduate records management', ar: 'إدارة ملفات الخريجين' },
    'Gestion des dossiers étudiants': { en: 'Graduate records management', ar: 'إدارة ملفات الخريجين' },
    "Cette page montre les données académiques sous la responsabilité de l'université.": {
      en: 'This page shows academic data managed by the university.',
      ar: 'تعرض هذه الصفحة البيانات الأكاديمية التي تقع تحت مسؤولية الجامعة.'
    },
    'Comptes de la plateforme': { en: 'Platform accounts', ar: 'حسابات المنصة' },
    'Rechercher des diplômés disponibles': { en: 'Search available graduates', ar: 'البحث عن خريجين متاحين' },
    'Spécialité': { en: 'Specialty', ar: 'التخصص' },
    'Compétence': { en: 'Skill', ar: 'المهارة' },
    "Niveau d'études": { en: 'Education level', ar: 'المستوى الدراسي' },
    'Ville': { en: 'City', ar: 'المدينة' },
    'Rechercher': { en: 'Search', ar: 'بحث' },
    "Offres d'emploi": { en: 'Job offers', ar: 'عروض العمل' },
    'Publier une offre': { en: 'Post an offer', ar: 'نشر عرض عمل' },
    'Titre': { en: 'Title', ar: 'العنوان' },
    'Compétences requises': { en: 'Required skills', ar: 'المهارات المطلوبة' },
    'Niveau requis': { en: 'Required level', ar: 'المستوى المطلوب' },
    'Contrat': { en: 'Contract', ar: 'نوع العقد' },
    'Description': { en: 'Description', ar: 'الوصف' },
    'Publier': { en: 'Publish', ar: 'نشر' },
    'Mes entretiens': { en: 'My interviews', ar: 'مقابلاتي' },
    'Agenda des entretiens': { en: 'Interview schedule', ar: 'جدول المقابلات' },
    'Mon profil professionnel': { en: 'My professional profile', ar: 'ملفي المهني' },
    'Présentation': { en: 'Summary', ar: 'نبذة شخصية' },
    'Compétences (séparées par des virgules)': { en: 'Skills (comma-separated)', ar: 'المهارات (مفصولة بفواصل)' },
    'Langues': { en: 'Languages', ar: 'اللغات' },
    'Expériences': { en: 'Experience', ar: 'الخبرات' },
    'Enregistrer mon profil': { en: 'Save my profile', ar: 'حفظ ملفي' },
    'Mes données académiques': { en: 'My academic records', ar: 'بياناتي الأكاديمية' },
    '← Tableau de bord': { en: '← Dashboard', ar: 'لوحة التحكم →' },
    '← Précédent': { en: '← Previous', ar: 'السابق →' },
    'Enregistrer et continuer': { en: 'Save and continue', ar: 'حفظ ومتابعة' },
    'Suivre mes candidatures ↗': { en: 'Track my applications ↗', ar: 'متابعة ترشحاتي ↗' }
  };

  function getTheme() {
    var saved = readStorage(THEME_KEY);
    return (saved && VALID_THEMES[saved]) ? saved : 'dark';
  }

  function getLang() {
    var saved = readStorage(LANG_KEY);
    return (saved && VALID_LANGS[saved]) ? saved : 'fr';
  }

  function ensureArabicFont(lang) {
    if (lang !== 'ar' || document.getElementById('ct-arabic-font')) return;
    var head = document.head || document.getElementsByTagName('head')[0];
    if (!head) return;
    var link = document.createElement('link');
    link.id = 'ct-arabic-font';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
    head.appendChild(link);
  }

  function swapLogos(theme) {
    var isDark = theme === 'dark';
    var loginLogos = document.querySelectorAll('img.login-logo');
    for (var i = 0; i < loginLogos.length; i++) {
      var img = loginLogos[i];
      var src = img.getAttribute('src') || '';
      if (src.indexOf('logo-campus-travail') !== -1) {
        img.setAttribute('src', isDark
          ? src.replace(/logo-campus-travail(?:-sombre)?\.svg/, 'logo-campus-travail-sombre.svg')
          : src.replace(/logo-campus-travail(?:-sombre)?\.svg/, 'logo-campus-travail.svg'));
      }
    }
    var sidebarLogos = document.querySelectorAll('.topbar ~ * img.logo-img, .sidebar img.logo-img');
    for (var j = 0; j < sidebarLogos.length; j++) {
      var simg = sidebarLogos[j];
      var ssrc = simg.getAttribute('src') || '';
      if (ssrc.indexOf('logo-navbar') !== -1) {
        simg.setAttribute('src', ssrc.replace(/logo-navbar(?:-sombre)?\.svg/, 'logo-navbar-sombre.svg'));
      }
    }
  }

  function t(frText, langOverride) {
    var lang = langOverride || getLang();
    if (lang === 'fr') return frText;
    var entry = DICT[norm(frText)];
    return (entry && entry[lang]) ? entry[lang] : frText;
  }

  var origTextMap = new WeakMap();
  var isTranslating = false;

  function translateTree(rootNode, langOverride) {
    if (!rootNode || isTranslating) return;
    var lang = langOverride || getLang();
    isTranslating = true;
    try {
      if (rootNode === document || rootNode === document.body) {
        if (!document.documentElement.dataset.ctOrigTitle && document.title) {
          document.documentElement.dataset.ctOrigTitle = document.title;
        }
        if (document.documentElement.dataset.ctOrigTitle) {
          document.title = t(document.documentElement.dataset.ctOrigTitle, lang);
        }
      }
      var target = rootNode === document ? document.body : rootNode;
      if (!target) return;
      var walker = document.createTreeWalker(target, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
      var current;
      while ((current = walker.nextNode())) {
        if (current.nodeType === 1) {
          if (current.closest && current.closest('.ct-lang')) continue;
          var attrs = ['placeholder', 'aria-label', 'title'];
          for (var i = 0; i < attrs.length; i++) {
            var attr = attrs[i];
            var val = current.getAttribute(attr);
            if (val == null) continue;
            var dk = 'ctOrig' + attr.replace(/(?:^|-)([a-z])/g, function (_, c) { return c.toUpperCase(); });
            if (!current.dataset[dk]) current.dataset[dk] = val;
            var trVal = t(current.dataset[dk], lang);
            if (val !== trVal) current.setAttribute(attr, trVal);
          }
        } else if (current.nodeType === 3) {
          var p = current.parentElement;
          if (!p || p.tagName === 'SCRIPT' || p.tagName === 'STYLE' || p.tagName === 'TEXTAREA') continue;
          if (p.closest && p.closest('.ct-lang')) continue;
          var raw = current.nodeValue;
          if (!raw || !raw.trim()) continue;
          if (!origTextMap.has(current)) origTextMap.set(current, raw);
          var orig = origTextMap.get(current);
          var trimmed = norm(orig);
          if (!trimmed) continue;
          if (lang === 'fr') {
            if (current.nodeValue !== orig) current.nodeValue = orig;
          } else {
            var entry = DICT[trimmed];
            if (entry && entry[lang]) {
              var lead = orig.match(/^\s*/)[0];
              var trail = orig.match(/\s*$/)[0];
              var nextText = lead + entry[lang] + trail;
              if (current.nodeValue !== nextText) current.nodeValue = nextText;
            }
          }
        }
      }
    } finally {
      isTranslating = false;
    }
  }

  function updateThemeButton(theme) {
    var btn = document.querySelector('.ct-theme-btn');
    if (!btn) return;
    var isDark = theme === 'dark';
    var lang = getLang();
    btn.setAttribute('aria-pressed', String(isDark));
    var aria = t(isDark ? 'Passer en mode clair' : 'Passer en mode sombre', lang);
    btn.setAttribute('aria-label', aria);
    btn.setAttribute('title', aria);
    var label = btn.querySelector('.ct-theme-label');
    if (label) label.textContent = t(isDark ? 'Clair' : 'Sombre', lang);
    var sun = btn.querySelector('.ct-icon-sun');
    var moon = btn.querySelector('.ct-icon-moon');
    if (sun && moon) {
      sun.style.display = isDark ? 'block' : 'none';
      moon.style.display = isDark ? 'none' : 'block';
    }
  }

  function applyTheme(theme) {
    var next = VALID_THEMES[theme] ? theme : 'light';
    document.documentElement.setAttribute('data-theme', next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#0b1623' : '#0F2A47');
    swapLogos(next);
    updateThemeButton(next);
  }

  function applyLang(lang, emit) {
    var next = VALID_LANGS[lang] ? lang : 'fr';
    document.documentElement.setAttribute('lang', next);
    document.documentElement.setAttribute('dir', next === 'ar' ? 'rtl' : 'ltr');
    ensureArabicFont(next);
    var buttons = document.querySelectorAll('.ct-lang button[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-lang') === next));
    }
    updateThemeButton(getTheme());
    if (document.body) translateTree(document, next);
    if (emit) document.dispatchEvent(new CustomEvent('ct:langchange', { detail: { lang: next } }));
  }

  function setTheme(theme) {
    var next = VALID_THEMES[theme] ? theme : 'light';
    writeStorage(THEME_KEY, next);
    applyTheme(next);
  }

  function setLang(lang) {
    var next = VALID_LANGS[lang] ? lang : 'fr';
    writeStorage(LANG_KEY, next);
    applyLang(next, true);
  }

  function createSvgIcon(kind) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('class', kind === 'sun' ? 'ct-icon-sun' : 'ct-icon-moon');
    if (kind === 'sun') {
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', '12'); c.setAttribute('cy', '12'); c.setAttribute('r', '4');
      svg.appendChild(c);
      ['M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41',
        'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'].forEach(function (d) {
        var p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); svg.appendChild(p);
      });
    } else {
      var m = document.createElementNS(ns, 'path');
      m.setAttribute('d', 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z');
      svg.appendChild(m);
    }
    return svg;
  }

  function buildControls() {
    var wrap = document.createElement('div');
    wrap.className = 'ct-prefs';
    wrap.setAttribute('data-ct-prefs', '1');
    var langGroup = document.createElement('div');
    langGroup.className = 'ct-lang';
    langGroup.setAttribute('role', 'group');
    langGroup.setAttribute('aria-label', t('Choisir la langue'));
    var langs = [
      { code: 'fr', label: 'FR', title: 'Français' },
      { code: 'en', label: 'EN', title: 'English' },
      { code: 'ar', label: 'AR', title: 'العربية' }
    ];
    var cur = getLang();
    langs.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('data-lang', item.code);
      b.setAttribute('aria-pressed', String(cur === item.code));
      b.setAttribute('title', item.title);
      b.setAttribute('aria-label', item.title);
      b.textContent = item.label;
      b.addEventListener('click', function () { setLang(item.code); });
      langGroup.appendChild(b);
    });
    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'ct-theme-btn';
    themeBtn.appendChild(createSvgIcon('sun'));
    themeBtn.appendChild(createSvgIcon('moon'));
    var lbl = document.createElement('span');
    lbl.className = 'ct-theme-label';
    themeBtn.appendChild(lbl);
    themeBtn.addEventListener('click', function () { setTheme(getTheme() === 'dark' ? 'light' : 'dark'); });
    wrap.appendChild(langGroup);
    wrap.appendChild(themeBtn);
    return wrap;
  }

  function mountControls() {
    if (document.querySelector('[data-ct-prefs]')) return;
    var controls = buildControls();

    // Header .top (majorité des pages Spring)
    var topHeader = document.querySelector('header.top');
    if (topHeader) {
      var rightBtn = topHeader.querySelector('#logout, a.secondary');
      if (rightBtn && rightBtn.parentElement === topHeader) {
        var slot = document.createElement('div');
        slot.className = 'ct-prefs-slot';
        topHeader.insertBefore(slot, rightBtn);
        slot.appendChild(controls);
        slot.appendChild(rightBtn);
      } else {
        topHeader.appendChild(controls);
      }
      updateThemeButton(getTheme());
      return;
    }

    // Assistant candidature (.top-actions dans .topbar)
    var topActions = document.querySelector('.topbar .top-actions');
    if (topActions) {
      topActions.insertBefore(controls, topActions.firstChild);
      updateThemeButton(getTheme());
      return;
    }

    // Page login.html
    var loginCard = document.querySelector('main.login.card');
    if (loginCard) {
      var bar = document.createElement('div');
      bar.className = 'ct-prefs-login-bar';
      bar.appendChild(controls);
      loginCard.insertBefore(bar, loginCard.firstChild);
      updateThemeButton(getTheme());
    }
  }

  function observeDom() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    var timer = 0;
    new MutationObserver(function () {
      if (isTranslating || getLang() === 'fr') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { translateTree(document.body, getLang()); }, 30);
    }).observe(document.body, { childList: true, subtree: true });
  }

  applyTheme(getTheme());
  var initLang = getLang();
  document.documentElement.setAttribute('lang', initLang);
  document.documentElement.setAttribute('dir', initLang === 'ar' ? 'rtl' : 'ltr');
  ensureArabicFont(initLang);

  function init() {
    applyTheme(getTheme());
    mountControls();
    applyLang(getLang(), false);
    observeDom();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.ctPreferences = {
    getTheme: getTheme,
    setTheme: setTheme,
    getLang: getLang,
    setLang: setLang,
    t: t
  };
})();
