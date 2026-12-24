/* =====================================================================
   Campus Travail — Gestion du thème (clair / sombre) et des langues (FR / EN / AR)
   Compatible CSP stricte (sans script en ligne), sans dépendance externe.
   ===================================================================== */
(function () {
  'use strict';

  var THEME_KEY = 'ct-theme';
  var LANG_KEY = 'ct-lang';
  var VALID_THEMES = { light: true, dark: true };
  var VALID_LANGS = { fr: true, en: true, ar: true };

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* stockage indisponible */
    }
  }

  function norm(str) {
    return String(str == null ? '' : str)
      .replace(/\s+/g, ' ')
      .trim();
  }

  /* -------------------------------------------------------------------
     Dictionnaire de traduction (clé normalisée en français -> EN / AR)
     ------------------------------------------------------------------- */
  var DICT = {
    // Contrôles thème & langue
    'Mode sombre': { en: 'Dark mode', ar: 'الوضع الداكن' },
    'Mode clair': { en: 'Light mode', ar: 'الوضع الفاتح' },
    'Sombre': { en: 'Dark', ar: 'داكن' },
    'Clair': { en: 'Light', ar: 'فاتح' },
    'Passer en mode sombre': { en: 'Switch to dark mode', ar: 'التبديل إلى الوضع الداكن' },
    'Passer en mode clair': { en: 'Switch to light mode', ar: 'التبديل إلى الوضع الفاتح' },
    'Choisir la langue': { en: 'Choose language', ar: 'اختر اللغة' },
    'Langue': { en: 'Language', ar: 'اللغة' },

    // Titres de pages
    'TROIS PILIERS · UNE MÊME AMBITION': { en: 'THREE PILLARS · ONE AMBITION', ar: 'ثلاث ركائز · طموح واحد' },
    'Voir le parcours': { en: 'See the journey', ar: 'اكتشف المسار' },
    'TROIS ESPACES · UN SEUL PARCOURS': { en: 'THREE SPACES · ONE JOURNEY', ar: 'ثلاثة فضاءات · مسار واحد' },
    'Trois piliers.': { en: 'Three pillars.', ar: 'ثلاث ركائز.' },
    'Une même ambition.': { en: 'One ambition.', ar: 'طموح واحد.' },
    'Du premier jour à l\'université jusqu\'au premier entretien en entreprise, chaque espace porte le flambeau d\'une nouvelle génération de talents algériens.': {
      en: 'From day one at university to the first company interview, each space carries the torch for a new generation of Algerian talent.',
      ar: 'من الجامعة إلى أول مقابلة عمل، يحمل كل فضاء مشعل جيل جديد من الكفاءات الجزائرية.'
    },
    'PARTOUT EN ALGÉRIE': { en: 'ACROSS ALGERIA', ar: 'في كل أنحاء الجزائر' },
    'Un seul réseau pour relier les 58 wilayas.': { en: 'One network connecting all 58 wilayas.', ar: 'شبكة واحدة تربط الولايات الـ58.' },
    'Chaque pôle universitaire se connecte aux recruteurs locaux et nationaux, du littoral jusqu\'au grand sud, avec des échanges directs et sans intermédiaire.': {
      en: 'Each university hub connects with local and national recruiters, from the coast to the deep south, directly and transparently.',
      ar: 'يتواصل كل قطب جامعي مع المؤسسات المحلية والوطنية، من الشمال إلى أقصى الجنوب، بشكل مباشر وبدون وسيط.'
    },
    'Pôle de Bouira · Région à la une': { en: 'Bouira Hub · Featured Region', ar: 'قطب البويرة · ولاية مميزة' },
    'Université Akli Mohand Oulhadj · Wilaya 10': { en: 'Akli Mohand Oulhadj University · Wilaya 10', ar: 'جامعة آكلي محند أولحاج · ولاية 10' },
    'Wilaya 10': { en: 'Wilaya 10', ar: 'ولاية 10' },
    'Pôles du Nord': { en: 'Northern hubs', ar: 'أقطاب الشمال' },
    'Alger · Bouira · Oran · Tizi Ouzou · Constantine': { en: 'Algiers · Bouira · Oran · Tizi Ouzou · Constantine', ar: 'الجزائر · البويرة · وهران · تيزي وزو · قسنطينة' },
    'Alger · Oran · Tizi Ouzou · Constantine': { en: 'Algiers · Oran · Tizi Ouzou · Constantine', ar: 'الجزائر · وهران · تيزي وزو · قسنطينة' },
    'Centre & Oasis': { en: 'Centre & Oasis', ar: 'الوسط والواحات' },
    'Ghardaïa et pôles régionaux': { en: 'Ghardaia and regional hubs', ar: 'غرداية والأقطاب الجهوية' },
    'Grand Sud': { en: 'Deep South', ar: 'الجنوب الكبير' },
    'Tamanrasset et wilayas du sud': { en: 'Tamanrasset and southern wilayas', ar: 'تمنراست وولايات الجنوب' },
    'Réseau national reliant les universités, les diplômés et les entreprises à travers toutes les wilayas d\'Algérie, avec un focus particulier sur le pôle de Bouira.': {
      en: 'National network connecting universities, graduates and companies across all wilayas of Algeria, with a special focus on the Bouira hub.',
      ar: 'شبكة وطنية تربط الجامعات والخريجين والمؤسسات عبر جميع ولايات الجزائر، مع تركيز خاص على قطب البويرة.'
    },
    'Réseau national reliant les universités, les diplômés et les entreprises à travers toutes les wilayas d\'Algérie.': {
      en: 'National network connecting universities, graduates and companies across all wilayas of Algeria.',
      ar: 'شبكة وطنية تربط الجامعات والخريجين والمؤسسات عبر جميع ولايات الجزائر.'
    },
    'Campus Travail — Démonstration': { en: 'Campus Travail — Demo', ar: 'Campus Travail — عرض توضيحي' },
    'Connexion — Campus Travail': { en: 'Sign in — Campus Travail', ar: 'تسجيل الدخول — Campus Travail' },
    'Espace diplômé — Campus Travail': { en: 'Graduate Portal — Campus Travail', ar: 'فضاء الخريج — Campus Travail' },
    'Espace étudiant — Campus Travail': { en: 'Graduate Portal — Campus Travail', ar: 'فضاء الخريج — Campus Travail' },
    'Espace entreprise — Campus Travail': { en: 'Company Portal — Campus Travail', ar: 'فضاء المؤسسة — Campus Travail' },
    'Espace université — Campus Travail': { en: 'University Portal — Campus Travail', ar: 'فضاء الجامعة — Campus Travail' },
    'Interactions — Campus Travail': { en: 'Interactions — Campus Travail', ar: 'التفاعلات — Campus Travail' },

    // Bandeaux & Navigation
    'DÉMONSTRATION PUBLIQUE · Données entièrement fictives · Aucun compte réel': {
      en: 'PUBLIC DEMO · Entirely fictional data · No real accounts',
      ar: 'عرض عمومي · بيانات تجريبية بالكامل · لا توجد حسابات حقيقية'
    },
    'DÉMONSTRATION PUBLIQUE · Aucun compte réel · Aucune donnée enregistrée': {
      en: 'PUBLIC DEMO · No real accounts · No data saved',
      ar: 'عرض عمومي · لا توجد حسابات حقيقية · لا يتم حفظ أي بيانات'
    },
    'DÉMONSTRATION PUBLIQUE · Comptes et candidatures entièrement fictifs': {
      en: 'PUBLIC DEMO · Entirely fictional accounts and applications',
      ar: 'عرض عمومي · حسابات وترشحات تجريبية بالكامل'
    },
    'DÉMONSTRATION PUBLIQUE · Profils et candidatures fictifs · Aucun contact réel': {
      en: 'PUBLIC DEMO · Fictional profiles and applications · No real contact',
      ar: 'عرض عمومي · ملفات وترشحات تجريبية · لا يوجد تواصل حقيقي'
    },
    'DÉMONSTRATION PUBLIQUE · Diplômés et données académiques fictifs': {
      en: 'PUBLIC DEMO · Fictional graduates and academic records',
      ar: 'عرض عمومي · خريجون وبيانات أكاديمية تجريبية'
    },
    'DÉMONSTRATION PUBLIQUE · Étudiants et données académiques fictifs': {
      en: 'PUBLIC DEMO · Fictional graduates and academic records',
      ar: 'عرض عمومي · خريجون وبيانات أكاديمية تجريبية'
    },
    'Accueil': { en: 'Home', ar: 'الرئيسية' },
    'Fonctionnement': { en: 'How it works', ar: 'آلية العمل' },
    'Offres': { en: 'Offers', ar: 'العروض' },
    'Diplômé': { en: 'Graduate', ar: 'خريج' },
    'Étudiant': { en: 'Graduate', ar: 'خريج' },
    'Entreprise': { en: 'Company', ar: 'مؤسسة' },
    'Université': { en: 'University', ar: 'جامعة' },
    'Connexion': { en: 'Sign in', ar: 'تسجيل الدخول' },
    'Essayer l’espace entreprise': { en: 'Try company portal', ar: 'جرّب فضاء المؤسسة' },
    "Essayer l'espace entreprise": { en: 'Try company portal', ar: 'جرّب فضاء المؤسسة' },
    'Mon dossier': { en: 'My application file', ar: 'ملفي' },
    'Espace entreprise': { en: 'Company portal', ar: 'فضاء المؤسسة' },
    'Espace université': { en: 'University portal', ar: 'فضاء الجامعة' },
    'Espace étudiant': { en: 'Student portal', ar: 'فضاء الطالب' },
    'Espace diplômé': { en: 'Graduate portal', ar: 'فضاء الخريج' },
    'PASSER À UN AUTRE ESPACE': { en: 'SWITCH TO ANOTHER PORTAL', ar: 'الانتقال إلى فضاء آخر' },
    '← Retour à l\'accueil': { en: '← Back to home', ar: 'العودة إلى الرئيسية →' },
    '← Retour à l’accueil': { en: '← Back to home', ar: 'العودة إلى الرئيسية →' },
    'Retour à l’accueil': { en: 'Back to home', ar: 'العودة إلى الرئيسية' },
    '← Retour au site public': { en: '← Back to public site', ar: 'العودة إلى الموقع العام →' },
    'Fermer': { en: 'Close', ar: 'إغلاق' },

    // Page d'accueil (index.html)
    'UNIVERSITÉ · TALENTS · ENTREPRISES': { en: 'UNIVERSITY · TALENTS · COMPANIES', ar: 'الجامعة · الكفاءات · المؤسسات' },
    'Le premier pas vers': { en: 'The first step toward', ar: 'الخطوة الأولى نحو' },
    'votre avenir professionnel.': { en: 'your professional future.', ar: 'مستقبلك المهني.' },
    'Campus Travail rapproche les jeunes diplômés algériens des entreprises qui recrutent, avec un parcours simple et transparent.': {
      en: 'Campus Travail connects young Algerian graduates with hiring companies through a simple and transparent journey.',
      ar: 'يقرّب Campus Travail الخريجين الجزائريين الشباب من المؤسسات الموظِّفة عبر مسار بسيط وشفاف.'
    },
    'Découvrir les offres': { en: 'Explore offers', ar: 'استكشاف العروض' },
    'Explorer la plateforme': { en: 'Explore the platform', ar: 'استكشاف المنصة' },
    'Un prototype pour accompagner': { en: 'A prototype designed to support', ar: 'نموذج أولي لمرافقة' },
    'les diplômés algériens': { en: 'Algerian graduates', ar: 'الخريجين الجزائريين' },
    '✓ Diplôme vérifié': { en: '✓ Verified degree', ar: '✓ شهادة موثّقة' },
    'Diplôme vérifié': { en: 'Verified degree', ar: 'شهادة موثّقة' },
    'Cybersécurité · Alger': { en: 'Cybersecurity · Algiers', ar: 'الأمن السيبراني · الجزائر' },
    'Réseaux': { en: 'Networks', ar: 'الشبكات' },
    'Disponible': { en: 'Available', ar: 'متاح' },
    'Profil fictif': { en: 'Fictional profile', ar: 'ملف تجريبي' },
    'Développeur Java Junior': { en: 'Junior Java Developer', ar: 'مطوّر جافا مبتدئ' },
    'TechAlger Solutions · Alger': { en: 'TechAlger Solutions · Algiers', ar: 'TechAlger Solutions · الجزائر' },
    'universités partenaires': { en: 'partner universities', ar: 'جامعات شريكة' },
    'de démonstration': { en: 'for demo', ar: 'للعرض التوضيحي' },
    'profils diplômés': { en: 'graduate profiles', ar: 'ملفات خريجين' },
    'fictifs': { en: 'fictional', ar: 'تجريبية' },
    "offres d'emploi": { en: 'job offers', ar: 'عروض عمل' },
    'candidatures actives': { en: 'active applications', ar: 'ترشحات نشطة' },
    'maximum par étudiant': { en: 'maximum per student', ar: 'كحد أقصى لكل طالب' },
    'SIMPLE ET TRANSPARENT': { en: 'SIMPLE AND TRANSPARENT', ar: 'بسيط وشفاف' },
    'Du diplôme au premier emploi.': { en: 'From degree to first job.', ar: 'من الشهادة إلى أول وظيفة.' },
    'Chaque acteur a son espace et ses responsabilités.': {
      en: 'Each stakeholder has a dedicated space and clear responsibilities.',
      ar: 'لكل فاعل فضاؤه ومسؤولياته المحددة.'
    },
    'Le diplôme est vérifié': { en: 'The degree is verified', ar: 'يتم توثيق الشهادة' },
    "L'université confirme les informations académiques. Seule l'université peut les modifier.": {
      en: 'The university confirms academic records. Only the university can modify them.',
      ar: 'تؤكد الجامعة المعلومات الأكاديمية، ولا يمكن تعديلها إلا من طرف الجامعة.'
    },
    'Le diplômé complète son profil': { en: 'The graduate completes their profile', ar: 'يُكمل الخريج ملفه المهني' },
    "Compétences, expériences, langues et disponibilité sont renseignées par l'étudiant.": {
      en: 'Skills, experience, languages and availability are filled in by the student.',
      ar: 'يقوم الطالب بإدخال المهارات والخبرات واللغات ومدى التفرغ.'
    },
    "L'entreprise recrute": { en: 'The company hires', ar: 'المؤسسة توظّف' },
    'Elle recherche, reçoit des candidatures et organise un entretien après admission.': {
      en: 'It searches profiles, receives applications and schedules interviews after shortlisting.',
      ar: 'تبحث عن الكفاءات، وتستقبل الترشحات، وتنظّم المقابلات بعد القبول الأولي.'
    },
    'OPPORTUNITÉS FICTIVES': { en: 'FICTIONAL OPPORTUNITIES', ar: 'فرص تجريبية' },
    'Offres de démonstration': { en: 'Demo job offers', ar: 'عروض عمل تجريبية' },
    'Essayez le parcours comme un diplômé.': {
      en: 'Try the application journey as a graduate.',
      ar: 'جرّب المسار بصفتك خريجاً.'
    },
    'Poste, compétence ou ville…': { en: 'Role, skill or city…', ar: 'المنصب، المهارة أو المدينة…' },
    'UNE PLATEFORME, DEUX ESPACES': { en: 'ONE PLATFORM, TWO PORTALS', ar: 'منصة واحدة، فضاءان' },
    'Conçue pour chaque étape du recrutement.': {
      en: 'Built for every step of recruitment.',
      ar: 'مصممة لكل مرحلة من مراحل التوظيف.'
    },
    'Ce site public est une démonstration interactive. Les actions sont enregistrées dans le navigateur de votre appareil, sans serveur ni données personnelles.': {
      en: 'This public site is an interactive demo. Actions are saved locally in your browser, with no server or personal data.',
      ar: 'هذا الموقع العام هو عرض تفاعلي. تُحفظ الإجراءات محلياً في متصفح جهازك دون خادم أو بيانات شخصية.'
    },
    'Vos données, votre confiance.': { en: 'Your data, your trust.', ar: 'بياناتك، ثقتك.' },
    "Les profils publics n'affichent que les informations professionnelles autorisées. Les données universitaires ne peuvent être modifiées que par l'université.": {
      en: 'Public profiles display only authorized professional details. University records can only be edited by the university.',
      ar: 'تعرض الملفات العامة المعلومات المهنية المصرح بها فقط، ولا يمكن تعديل البيانات الجامعية إلا من قبل الجامعة.'
    },
    'Notre engagement →': { en: 'Our commitment →', ar: 'التزامنا ←' },
    'Transparence sur le prototype': { en: 'Prototype transparency', ar: 'الشفافية حول النموذج الأولي' },
    'Intégration PROGRES : non fonctionnelle (prévue ultérieurement). Le site Vercel utilise une démonstration locale et ne se connecte pas au serveur Spring Boot ou à PostgreSQL.': {
      en: 'PROGRES integration: not active (planned later). This Vercel site runs a local demo and does not connect to the Spring Boot server or PostgreSQL.',
      ar: 'التكامل مع PROGRES: غير مفعّل حالياً (مخطط له لاحقاً). يستخدم موقع Vercel عرضاً محلياً ولا يتصل بخادم Spring Boot أو PostgreSQL.'
    },
    'Prototype pédagogique · Algérie · 2026': { en: 'Educational prototype · Algeria · 2026', ar: 'نموذج تعليمي · الجزائر · 2026' },
    'À propos des données': { en: 'About the data', ar: 'حول البيانات' },
    'Entreprises partenaires': { en: 'Partner companies', ar: 'المؤسسات الشريكة' },
    'Explorer les espaces': { en: 'Explore portals', ar: 'استكشاف الفضاءات' },
    'Assistant profil (aperçu)': { en: 'Profile assistant (preview)', ar: 'مساعد الملف الشخصي (معاينة)' },

    // Connexion (connexion.html)
    'Bon retour': { en: 'Welcome back', ar: 'مرحباً بعودتك' },
    'Connectez-vous à votre espace pour continuer': {
      en: 'Sign in to your portal to continue',
      ar: 'سجّل الدخول إلى فضائك للمتابعة'
    },
    'ou continuer avec': { en: 'or continue with', ar: 'أو المتابعة باستخدام' },
    'Adresse e-mail': { en: 'Email address', ar: 'البريد الإلكتروني' },
    'Mot de passe': { en: 'Password', ar: 'كلمة المرور' },
    'Afficher le mot de passe': { en: 'Show password', ar: 'إظهار كلمة المرور' },
    'Se souvenir de moi': { en: 'Remember me', ar: 'تذكّرني' },
    'Mot de passe oublié ?': { en: 'Forgot password?', ar: 'نسيت كلمة المرور؟' },
    'Se connecter': { en: 'Sign in', ar: 'تسجيل الدخول' },
    'Connexion…': { en: 'Signing in…', ar: 'جاري تسجيل الدخول…' },
    'Pas encore de compte ?': { en: 'No account yet?', ar: 'ليس لديك حساب بعد؟' },
    "S'inscrire": { en: 'Sign up', ar: 'إنشاء حساب' },
    'Prototype pédagogique — les identifiants ne sont jamais transmis ni enregistrés.': {
      en: 'Educational prototype — credentials are never transmitted or stored.',
      ar: 'نموذج تعليمي — لا يتم إرسال بيانات الدخول أو حفظها أبداً.'
    },
    'Vérification en deux étapes': { en: 'Two-step verification', ar: 'التحقق بخطوتين' },
    'Saisissez le code à 6 chiffres reçu (démonstration)': {
      en: 'Enter the 6-digit code received (demo)',
      ar: 'أدخل الرمز المكوّن من 6 أرقام (عرض تجريبي)'
    },

    // Espace étudiant (etudiant.html)
    'MON DOSSIER DE CANDIDATURE': { en: 'MY APPLICATION FILE', ar: 'ملف الترشح الخاص بي' },
    'Votre progression': { en: 'Your progress', ar: 'تقدّمك' },
    '🔒 Les informations académiques restent en lecture seule.': {
      en: '🔒 Academic records remain read-only.',
      ar: '🔒 تبقى المعلومات الأكاديمية للقراءة فقط.'
    },
    'Mode public de démonstration.': { en: 'Public demo mode.', ar: 'وضع العرض العام.' },
    'Les actions sont enregistrées uniquement dans le navigateur de cet appareil. Aucune candidature réelle n’est envoyée.': {
      en: 'Actions are saved only in this browser. No real application is submitted.',
      ar: 'تُحفظ الإجراءات في متصفح هذا الجهاز فقط. لا يتم إرسال أي ترشح حقيقي.'
    },
    '← Précédent': { en: '← Previous', ar: 'السابق →' },
    'Enregistré dans ce navigateur': { en: 'Saved in this browser', ar: 'محفوظ في هذا المتصفح' },
    'Enregistrer et continuer →': { en: 'Save and continue →', ar: 'حفظ ومتابعة ←' },
    'Intégration PROGRES : non fonctionnelle (prévue ultérieurement).': {
      en: 'PROGRES integration: not active (planned later).',
      ar: 'التكامل مع PROGRES: غير مفعّل (مخطط له لاحقاً).'
    },

    // Espace entreprise (entreprise.html)
    'ESPACE ENTREPRISE': { en: 'COMPANY PORTAL', ar: 'فضاء المؤسسة' },
    'Vue d’ensemble': { en: 'Overview', ar: 'نظرة عامة' },
    "Vue d'ensemble": { en: 'Overview', ar: 'نظرة عامة' },
    'Profils': { en: 'Profiles', ar: 'الملفات' },
    'Offres d’emploi': { en: 'Job offers', ar: 'عروض العمل' },
    "Offres d'emploi": { en: 'Job offers', ar: 'عروض العمل' },
    'Candidatures': { en: 'Applications', ar: 'الترشحات' },
    'Messages': { en: 'Messages', ar: 'الرسائل' },
    'Démo': { en: 'Demo', ar: 'تجريبي' },
    'Paramètres': { en: 'Settings', ar: 'الإعدادات' },
    'Besoin d’aide ?': { en: 'Need help?', ar: 'هل تحتاج إلى مساعدة؟' },
    "Besoin d'aide ?": { en: 'Need help?', ar: 'هل تحتاج إلى مساعدة؟' },
    'Consultez le guide de démonstration du projet Campus Travail.': {
      en: 'View the Campus Travail project demo guide.',
      ar: 'اطّلع على دليل العرض التوضيحي لمشروع Campus Travail.'
    },
    'Voir le fonctionnement →': { en: 'See how it works →', ar: 'عرض آلية العمل ←' },
    'Prototype pédagogique · Algérie': { en: 'Educational prototype · Algeria', ar: 'نموذج تعليمي · الجزائر' },
    'Compte fictif · Informatique': { en: 'Fictional account · IT', ar: 'حساب تجريبي · إعلام آلي' },
    'Mode démonstration.': { en: 'Demo mode.', ar: 'وضع العرض التوضيحي.' },
    'Les actions et chiffres sont fictifs et enregistrés dans ce navigateur. Aucun candidat n’est contacté et aucune offre réelle n’est publiée.': {
      en: 'Actions and metrics are fictional and stored in this browser. No candidate is contacted and no real job is posted.',
      ar: 'الإجراءات والأرقام تجريبية ومحفوظة في هذا المتصفح. لا يتم التواصل مع أي مترشح ولا نشر أي عرض حقيقي.'
    },
    'Réinitialiser': { en: 'Reset', ar: 'إعادة ضبط' },
    'Repères de recrutement': { en: 'Recruitment benchmarks', ar: 'مؤشرات التوظيف' },
    'Calculés à partir des données fictives de cette démonstration': {
      en: 'Calculated from the fictional data in this demo',
      ar: 'محسوبة انطلاقاً من البيانات التجريبية لهذا العرض'
    },
    'Activité des candidatures': { en: 'Application activity', ar: 'نشاط الترشحات' },
    'Progression de la démonstration': { en: 'Demo trend', ar: 'تطوّر العرض التوضيحي' },
    '7 derniers jours': { en: 'Last 7 days', ar: 'آخر 7 أيام' },
    'Lun': { en: 'Mon', ar: 'الإثنين' },
    'Mar': { en: 'Tue', ar: 'الثلاثاء' },
    'Mer': { en: 'Wed', ar: 'الأربعاء' },
    'Jeu': { en: 'Thu', ar: 'الخميس' },
    'Ven': { en: 'Fri', ar: 'الجمعة' },
    'Sam': { en: 'Sat', ar: 'السبت' },
    'Dim': { en: 'Sun', ar: 'الأحد' },
    'Candidatures fictives reçues': { en: 'Fictional applications received', ar: 'ترشحات تجريبية مستلمة' },
    'Pipeline de recrutement': { en: 'Recruitment pipeline', ar: 'مسار التوظيف' },
    'Répartition des candidatures': { en: 'Applications breakdown', ar: 'توزيع الترشحات' },
    'Voir tout →': { en: 'View all →', ar: 'عرض الكل ←' },
    'Profils récemment ajoutés': { en: 'Recently added profiles', ar: 'الملفات المضافة حديثاً' },
    'Informations professionnelles publiques de démonstration': {
      en: 'Public professional demo information',
      ar: 'معلومات مهنية عامة للعرض التوضيحي'
    },
    'Voir les profils →': { en: 'View profiles →', ar: 'عرض الملفات ←' },
    'CANDIDAT': { en: 'CANDIDATE', ar: 'المترشح' },
    'SPÉCIALITÉ': { en: 'SPECIALTY', ar: 'التخصص' },
    'DISPONIBILITÉ': { en: 'AVAILABILITY', ar: 'التفرغ' },
    'STATUT': { en: 'STATUS', ar: 'الحالة' },
    'Recherche de profils': { en: 'Profile search', ar: 'البحث عن الكفاءات' },
    'Filtrez les profils visibles et disponibles selon vos besoins.': {
      en: 'Filter visible and available profiles according to your needs.',
      ar: 'صفِّ الملفات المرئية والمتاحة حسب احتياجاتك.'
    },
    'Données fictives': { en: 'Fictional data', ar: 'بيانات تجريبية' },
    'Poste ou spécialité': { en: 'Role or specialty', ar: 'المنصب أو التخصص' },
    'Ex. développeur, cybersécurité…': {
      en: 'e.g. developer, cybersecurity…',
      ar: 'مثال: مطور، أمن سيبراني…'
    },
    'Ville': { en: 'City', ar: 'المدينة' },
    'Toutes les villes': { en: 'All cities', ar: 'كل المدن' },
    'Alger': { en: 'Algiers', ar: 'الجزائر' },
    'Oran': { en: 'Oran', ar: 'وهران' },
    'Blida': { en: 'Blida', ar: 'البليدة' },
    'Bouira': { en: 'Bouira', ar: 'البويرة' },
    'Constantine': { en: 'Constantine', ar: 'قسنطينة' },
    'Niveau': { en: 'Level', ar: 'المستوى' },
    'Tous niveaux': { en: 'All levels', ar: 'كل المستويات' },
    'Licence': { en: 'Bachelor', ar: 'ليسانس' },
    'Master': { en: 'Master', ar: 'ماستر' },
    'Ingénieur': { en: 'Engineer', ar: 'مهندس' },
    'Doctorat': { en: 'PhD', ar: 'دكتوراه' },
    'Rechercher': { en: 'Search', ar: 'بحث' },
    'Profils disponibles': { en: 'Available profiles', ar: 'الملفات المتاحة' },
    'Tri : pertinence': { en: 'Sort: relevance', ar: 'الترتيب: حسب الملاءمة' },
    'Le score est une illustration de maquette, pas un matching calculé. Aucun numéro de téléphone ni donnée académique privée n’est affiché.': {
      en: 'The score is a mockup illustration, not a computed match. No phone number or private academic record is displayed.',
      ar: 'النسبة المعروضة هي توضيح بصري فقط وليست مطابقة محسوبة. لا يتم عرض أي رقم هاتف أو بيانات أكاديمية خاصة.'
    },
    '+ Publier une offre': { en: '+ Post an offer', ar: '+ نشر عرض عمل' },
    'Créer une offre de démonstration': { en: 'Create a demo offer', ar: 'إنشاء عرض تجريبي' },
    'Elle sera enregistrée seulement dans ce navigateur.': {
      en: 'It will only be saved in this browser.',
      ar: 'سيتم حفظه في هذا المتصفح فقط.'
    },
    'Titre du poste': { en: 'Job title', ar: 'المسمى الوظيفي' },
    'Ex. Développeur Java Junior': { en: 'e.g. Junior Java Developer', ar: 'مثال: مطوّر جافا مبتدئ' },
    'Spécialité recherchée': { en: 'Required specialty', ar: 'التخصص المطلوب' },
    'Informatique': { en: 'Computer Science', ar: 'إعلام آلي' },
    'Niveau requis': { en: 'Required level', ar: 'المستوى المطلوب' },
    'Compétences souhaitées': { en: 'Desired skills', ar: 'المهارات المطلوبة' },
    'Description': { en: 'Description', ar: 'الوصف' },
    'Décrivez le poste de démonstration…': {
      en: 'Describe the demo position…',
      ar: 'صف المنصب التجريبي…'
    },
    'Enregistrer l’offre fictive': { en: 'Save fictional offer', ar: 'حفظ العرض التجريبي' },
    'Suivez les profils dans le parcours de recrutement.': {
      en: 'Track profiles across the recruitment pipeline.',
      ar: 'تابع الملفات عبر مراحل مسار التوظيف.'
    },
    'Actions simulées': { en: 'Simulated actions', ar: 'إجراءات محاكاة' },
    'Historique des dossiers clôturés': { en: 'Closed applications history', ar: 'سجل الملفات المغلقة' },
    'Les dossiers restent conservés après un recrutement ou un refus.': {
      en: 'Records are kept after hiring or rejection.',
      ar: 'تبقى الملفات محفوظة بعد التوظيف أو الرفض.'
    },
    'Un entretien se propose uniquement après l’admission. Un recrutement retire le profil des résultats disponibles, sans supprimer son historique.': {
      en: 'An interview can only be proposed after shortlisting. Hiring removes the profile from available results without deleting its history.',
      ar: 'لا تُقترح المقابلة إلا بعد القبول الأولي. عند التوظيف يُزال الملف من نتائج البحث المتاحة دون حذف سجله.'
    },
    'La messagerie n’est pas encore activée dans ce prototype.': {
      en: 'Messaging is not yet enabled in this prototype.',
      ar: 'خدمة المراسلة غير مفعّلة بعد في هذا النموذج.'
    },
    'Messagerie à venir': { en: 'Messaging coming soon', ar: 'المراسلة قريباً' },
    'Cette maquette montre où se trouvera la messagerie. Aucun message n’est envoyé ou reçu.': {
      en: 'This mockup shows where messaging will live. No messages are sent or received.',
      ar: 'يوضح هذا النموذج مكان المراسلة مستقبلاً. لا يتم إرسال أو استقبال أي رسائل.'
    },
    'Paramètres de l’entreprise': { en: 'Company settings', ar: 'إعدادات المؤسسة' },
    'Compte fictif préparé pour la démonstration en classe.': {
      en: 'Fictional account prepared for classroom demo.',
      ar: 'حساب تجريبي مُعدّ للعرض التوضيحي.'
    },
    'Compte de démonstration actif': { en: 'Active demo account', ar: 'حساب تجريبي نشط' },
    'Confidentialité et sécurité': { en: 'Privacy and security', ar: 'الخصوصية والأمان' },
    'En production, les entreprises ne voient que les profils professionnels visibles et disponibles. Les actions sur les candidatures sont enregistrées dans l’historique.': {
      en: 'In production, companies only see visible and available professional profiles. Actions on applications are recorded in history.',
      ar: 'في بيئة الإنتاج، ترى المؤسسات فقط الملفات المهنية المرئية والمتاحة، وتُسجَّل جميع الإجراءات في السجل.'
    },
    'PROGRES : non fonctionnel': { en: 'PROGRES: not active', ar: 'PROGRES: غير مفعّل' },
    'Campus Travail · Projet universitaire · Données fictives': {
      en: 'Campus Travail · University project · Fictional data',
      ar: 'Campus Travail · مشروع جامعي · بيانات تجريبية'
    },

    // Espace université (universite.html)
    'ESPACE UNIVERSITÉ': { en: 'UNIVERSITY PORTAL', ar: 'فضاء الجامعة' },
    'Diplômés': { en: 'Graduates', ar: 'الخريجون' },
    'Étudiants diplômés': { en: 'Graduates', ar: 'الخريجون' },
    'Vérification académique': { en: 'Academic verification', ar: 'التحقق الأكاديمي' },
    'Établissement': { en: 'Institution', ar: 'المؤسسة الجامعية' },
    'Responsabilité universitaire': { en: 'University responsibility', ar: 'مسؤولية الجامعة' },
    'L’université est seule responsable des informations académiques officielles.': {
      en: 'The university is solely responsible for official academic information.',
      ar: 'الجامعة هي الجهة الوحيدة المسؤولة عن المعلومات الأكاديمية الرسمية.'
    },
    'Compte université fictif': { en: 'Fictional university account', ar: 'حساب جامعة تجريبي' },
    'Vous pouvez simuler la vérification de diplômes. Les changements sont conservés dans ce navigateur, sans modifier de vrais dossiers.': {
      en: 'You can simulate degree verification. Changes are saved in this browser without modifying real records.',
      ar: 'يمكنك محاكاة التحقق من الشهادات. تُحفظ التغييرات في هذا المتصفح دون تعديل أي ملفات حقيقية.'
    },
    'Statistiques universitaires': { en: 'University statistics', ar: 'إحصائيات الجامعة' },
    'Suivi des dossiers fictifs rattachés à l’établissement.': {
      en: 'Tracking of fictional records linked to the institution.',
      ar: 'متابعة الملفات التجريبية التابعة للمؤسسة الجامعية.'
    },
    'Données de démonstration · locales': { en: 'Demo data · local', ar: 'بيانات عرض · محلية' },
    'Dossiers récemment consultés': { en: 'Recently viewed records', ar: 'الملفات التي تمت معاينتها مؤخراً' },
    'Les données académiques sont fictives et visibles ici pour illustrer le rôle de l’université.': {
      en: 'Academic records are fictional and shown here to illustrate the university’s role.',
      ar: 'البيانات الأكاديمية تجريبية وتُعرض هنا لتوضيح دور الجامعة.'
    },
    'Tous les diplômés →': { en: 'All graduates →', ar: 'كل الخريجين ←' },
    'Tous les étudiants →': { en: 'All graduates →', ar: 'كل الخريجين ←' },
    'DIPLÔMÉ': { en: 'GRADUATE', ar: 'الخريج' },
    'DIPLÔME': { en: 'DEGREE', ar: 'الشهادة' },
    'ANNÉE': { en: 'YEAR', ar: 'السنة' },
    'VÉRIFICATION': { en: 'VERIFICATION', ar: 'التوثيق' },
    'ACTION': { en: 'ACTION', ar: 'الإجراء' },
    'Intégration universitaire': { en: 'University integration', ar: 'التكامل الجامعي' },
    'La récupération automatique depuis PROGRES n’est pas activée. Cette maquette utilise uniquement des données fictives et ne se connecte à aucun système universitaire.': {
      en: 'Automatic sync from PROGRES is not enabled. This mockup uses fictional data only and does not connect to any university system.',
      ar: 'الجلب التلقائي من PROGRES غير مفعّل. يعتمد هذا النموذج على بيانات تجريبية فقط ولا يتصل بأي نظام جامعي.'
    },
    'Consultez les profils académiques rattachés à l’établissement.': {
      en: 'Browse academic profiles attached to the institution.',
      ar: 'استعرض الملفات الأكاديمية التابعة للمؤسسة الجامعية.'
    },
    'Nom ou spécialité': { en: 'Name or specialty', ar: 'الاسم أو التخصص' },
    'Ex. Amine, génie logiciel…': { en: 'e.g. Amine, software engineering…', ar: 'مثال: أمين، هندسة البرمجيات…' },
    'Diplôme': { en: 'Degree', ar: 'الشهادة' },
    'Tous les diplômes': { en: 'All degrees', ar: 'كل الشهادات' },
    'Vérification': { en: 'Verification', ar: 'التحقق' },
    'Tous les dossiers': { en: 'All records', ar: 'كل الملفات' },
    'Vérifié': { en: 'Verified', ar: 'موثّق' },
    'À vérifier': { en: 'To verify', ar: 'قيد التحقق' },
    'Étudiants': { en: 'Graduates', ar: 'الخريجون' },
    'Établissement : Akli Mohand Oulhadj (démo)': { en: 'Institution: Akli Mohand Oulhadj (demo)', ar: 'المؤسسة: أكلي محند أولحاج (تجريبي)' },
    'Examinez les dossiers en attente et simulez la validation universitaire.': {
      en: 'Review pending records and simulate university validation.',
      ar: 'افحص الملفات المعلقة وحاكِ المصادقة الجامعية.'
    },
    'Simulation locale': { en: 'Local simulation', ar: 'محاكاة محلية' },
    'Une vraie vérification nécessitera l’accès autorisé de l’université et des règles de protection des données.': {
      en: 'Real verification will require authorized university access and data protection rules.',
      ar: 'سيتطلب التحقق الفعلي صلاحية وصول معتمدة من الجامعة وقواعد لحماية البيانات.'
    },
    'Présentation du compte université fictif.': {
      en: 'Overview of the fictional university account.',
      ar: 'عرض تقديمي لحساب الجامعة التجريبي.'
    },
    'Université des Sciences et de la Technologie Houari-Boumédiène · Alger': {
      en: 'University of Science and Technology Houari-Boumédiène · Algiers',
      ar: 'جامعة العلوم والتكنولوجيا هواري بومدين · الجزائر'
    },
    'Compte universitaire de démonstration': {
      en: 'Demo university account',
      ar: 'حساب جامعي تجريبي'
    },
    'Droits d’accès': { en: 'Access rights', ar: 'صلاحيات الوصول' },
    'Dans l’application connectée, l’université ne peut modifier que les informations académiques de ses propres diplômés. Le diplômé et l’entreprise n’ont pas le droit de modifier ces données.': {
      en: 'In the connected app, the university can only edit academic information for its own graduates. Neither graduates nor companies may alter those records.',
      ar: 'في التطبيق المتصل، لا يحق للجامعة تعديل سوى البيانات الأكاديمية لخريجيها، ولا يحق للخريج أو المؤسسة تعديل هذه البيانات.'
    },
    'Dans l’application connectée, l’université ne peut modifier que les informations académiques de ses propres étudiants. L’étudiant et l’entreprise n’ont pas le droit de modifier ces données.': {
      en: 'In the connected app, the university can only edit academic information for its own graduates. Neither graduates nor companies may alter those records.',
      ar: 'في التطبيق المتصل، لا يحق للجامعة تعديل سوى البيانات الأكاديمية لخريجيها، ولا يحق للخريج أو المؤسسة تعديل هذه البيانات.'
    },

    // UI Moments (widgets React pré-compilés)
    '72 interactions': { en: '72 interactions', ar: '72 تفاعلاً' },
    'Tous les composants de la bibliothèque, testables ici. Ils respectent le thème du site et la préférence « réduire les animations ».': {
      en: 'All components in the library, testable here. They respect the site theme and the reduced-motion preference.',
      ar: 'جميع مكونات المكتبة قابلة للتجربة هنا، وتحترم مظهر الموقع وتفضيل تقليل الحركة.'
    },
    'Toutes les offres': { en: 'All offers', ar: 'كل العروض' },
    'Filtres des offres': { en: 'Offer filters', ar: 'تصفية العروض' },
    'Récentes': { en: 'Recent', ar: 'الأحدث' },
    'Plus de filtres': { en: 'More filters', ar: 'مزيد من الفلاتر' },
    'Wilaya': { en: 'Wilaya', ar: 'الولاية' },
    'Type de contrat': { en: 'Contract type', ar: 'نوع العقد' },
    'Tous': { en: 'All', ar: 'الكل' },
    'Notifications': { en: 'Notifications', ar: 'الإشعارات' },
    'Rechercher…': { en: 'Search…', ar: 'بحث…' },
    'Rechercher un diplômé…': { en: 'Search a graduate…', ar: 'ابحث عن خريج…' },
    'Rechercher un étudiant…': { en: 'Search a graduate…', ar: 'ابحث عن خريج…' },
    'Vues des offres': { en: 'Offer views', ar: 'مشاهدات العروض' },
    'Taux de réponse': { en: 'Response rate', ar: 'معدل الاستجابة' },
    'Actions rapides': { en: 'Quick actions', ar: 'إجراءات سريعة' },
    'Publier une offre': { en: 'Post an offer', ar: 'نشر عرض' },
    'Chercher un profil': { en: 'Find a profile', ar: 'البحث عن ملف' },
    "Options de l'offre (aperçu)": { en: 'Offer options (preview)', ar: 'خيارات العرض (معاينة)' },
    'Affiner la recherche (aperçu)': { en: 'Refine search (preview)', ar: 'تضييق البحث (معاينة)' },
    'Candidatures traitées': { en: 'Processed applications', ar: 'الترشحات المعالجة' },
    'Évaluer le candidat': { en: 'Rate candidate', ar: 'تقييم المترشح' },
    'Messagerie (aperçu local)': { en: 'Messaging (local preview)', ar: 'المراسلة (معاينة محلية)' },
    'Préférences (aperçu)': { en: 'Preferences (preview)', ar: 'التفضيلات (معاينة)' },
    'Alertes par e-mail': { en: 'Email alerts', ar: 'تنبيهات البريد الإلكتروني' },
    'Résumé hebdomadaire': { en: 'Weekly digest', ar: 'ملخص أسبوعي' },
    'Afficher les aides contextuelles': { en: 'Show contextual hints', ar: 'إظهار التلميحات التوضيحية' },
    'E-mail de contact': { en: 'Contact email', ar: 'بريد التواصل' },
    'Nouveau mot de passe': { en: 'New password', ar: 'كلمة مرور جديدة' },
    'Fréquence des notifications': { en: 'Notification frequency', ar: 'تكرار الإشعارات' },
    'Immédiate': { en: 'Immediate', ar: 'فوري' },
    'Quotidienne': { en: 'Daily', ar: 'يومي' },
    'Hebdomadaire': { en: 'Weekly', ar: 'أسبوعي' },
    'Rayon de recherche (km)': { en: 'Search radius (km)', ar: 'نطاق البحث (كم)' },
    'Enregistrer les préférences': { en: 'Save preferences', ar: 'حفظ التفضيلات' },
    'Enregistrement…': { en: 'Saving…', ar: 'جاري الحفظ…' },
    'Diplômes vérifiés': { en: 'Verified degrees', ar: 'الشهادات الموثّقة' },
    'Taux de vérification': { en: 'Verification rate', ar: 'نسبة التوثيق' },
    'Vérification (aperçu)': { en: 'Verification (preview)', ar: 'التوثيق (معاينة)' },
    'Dossiers par lot': { en: 'Records per batch', ar: 'الملفات في كل دفعة' },
    'CARTE ÉTUDIANT': { en: 'STUDENT CARD', ar: 'بطاقة الطالب' },
    'Dossier complété': { en: 'File completed', ar: 'اكتمال الملف' },
    'Vérifier mon numéro (aperçu)': { en: 'Verify my number (preview)', ar: 'التحقق من رقمي (معاينة)' },
    'Indicateurs du parcours': { en: 'Track indicators', ar: 'مؤشرات المسار' },
    'Moyenne (14,2 / 20)': { en: 'GPA (14.2 / 20)', ar: 'المعدل (14.2 / 20)' },
    'Activité du dossier': { en: 'File activity', ar: 'نشاط الملف' },
    'Filtrer les offres': { en: 'Filter offers', ar: 'تصفية العروض' },
    'Disponibilités pour un entretien (aperçu)': {
      en: 'Interview availability (preview)',
      ar: 'الأوقات المتاحة للمقابلة (معاينة)'
    },
    'Votre avis sur la démo': { en: 'Your feedback on the demo', ar: 'رأيك في العرض التوضيحي' },
    'Dicter ma présentation': { en: 'Dictate my intro', ar: 'إملاء نبذتي' },
    'Arrêter la dictée': { en: 'Stop dictation', ar: 'إيقاف الإملاء' },
    'Analyser mon profil': { en: 'Analyze my profile', ar: 'تحليل ملفي' },
    'Réinitialiser la démonstration ?': { en: 'Reset demo?', ar: 'إعادة ضبط العرض التوضيحي؟' },
    'Toutes les actions fictives enregistrées dans ce navigateur seront effacées.': {
      en: 'All fictional actions stored in this browser will be cleared.',
      ar: 'سيتم مسح جميع الإجراءات التجريبية المحفوظة في هذا المتصفح.'
    },

    // Clés dynamiques des scripts (app.js, student.js, company.js, university.js, widgets.js)
    'Aucun': { en: 'None', ar: 'لا يوجد' },
    'Ouverte': { en: 'Open', ar: 'مفتوح' },
    'Fermée': { en: 'Closed', ar: 'مغلق' },
    'Fermer_offer': { en: 'Close', ar: 'إغلاق' },
    'Rouvrir': { en: 'Reopen', ar: 'إعادة فتح' },
    'Voir →': { en: 'View →', ar: 'عرض ←' },
    'Consulter →': { en: 'Inspect →', ar: 'معاينة ←' },
    'Ajouter': { en: 'Add', ar: 'إضافة' },
    'Ajoutée ✓': { en: 'Added ✓', ar: 'تمت الإضافة ✓' },
    'Retirer': { en: 'Remove', ar: 'إزالة' },
    'Supprimer': { en: 'Delete', ar: 'حذف' },
    'Consulter': { en: 'View', ar: 'معاينة' },
    'Postuler': { en: 'Apply', ar: 'ترشّح' },
    'Candidature envoyée': { en: 'Application sent', ar: 'تم إرسال الترشح' },
    'Aucune offre ne correspond à cette recherche.': {
      en: 'No offers match this search.',
      ar: 'لا توجد عروض مطابقة لهذا البحث.'
    },
    'Mon espace diplômé': { en: 'My graduate space', ar: 'فضائي كخريج' },
    'Bonjour, Amine B. · Profil fictif': {
      en: 'Hello, Amine B. · Fictional profile',
      ar: 'مرحباً أمين ب. · ملف تجريبي'
    },
    'Profil professionnel': { en: 'Professional profile', ar: 'الملف المهني' },
    'Master Génie logiciel · Alger · Disponible': {
      en: 'Master Software Engineering · Algiers · Available',
      ar: 'ماستر هندسة البرمجيات · الجزائر · متاح'
    },
    'Maximum : 5 candidatures actives. Recruté → le profil quitte les recherches, l\'historique est conservé.': {
      en: 'Maximum: 5 active applications. Hired → profile leaves search, history is preserved.',
      ar: 'الحد الأقصى: 5 ترشحات نشطة. عند التوظيف يختفي الملف من البحث مع الاحتفاظ بالسجل.'
    },
    'TechAlger Solutions · Compte fictif': {
      en: 'TechAlger Solutions · Fictional account',
      ar: 'TechAlger Solutions · حساب تجريبي'
    },
    '3 candidats · Alger': { en: '3 candidates · Algiers', ar: '3 مترشحين · الجزائر' },
    'Offre ouverte': { en: 'Open offer', ar: 'عرض مفتوح' },
    'Master Génie logiciel · Java, Spring Boot, SQL': {
      en: 'Master Software Engineering · Java, Spring Boot, SQL',
      ar: 'ماستر هندسة البرمجيات · Java, Spring Boot, SQL'
    },
    'Admis': { en: 'Shortlisted', ar: 'مقبول' },
    'Prochaine étape': { en: 'Next step', ar: 'الخطوة التالية' },
    "Proposer un entretien après l'admission": {
      en: 'Propose an interview after shortlisting',
      ar: 'اقتراح مقابلة بعد القبول الأولي'
    },
    'Planifier': { en: 'Schedule', ar: 'جدولة' },
    "Le statut « Employé » ne peut être appliqué qu'après un entretien réalisé.": {
      en: 'The "Hired" status can only be applied after a completed interview.',
      ar: 'لا يمكن تعيين حالة «موظف» إلا بعد إتمام المقابلة.'
    },
    'Candidater à cette offre ?': { en: 'Apply to this offer?', ar: 'الترشح لهذا العرض؟' },
    'Vous êtes connecté comme': { en: 'You are signed in as', ar: 'أنت متصل بصفتك' },
    'diplômé fictif. L\'action sera enregistrée uniquement dans le stockage local de ce navigateur.': {
      en: 'fictional graduate. This action will only be saved in your browser local storage.',
      ar: 'خريج تجريبي. سيتم حفظ الإجراء في التخزين المحلي لهذا المتصفح فقط.'
    },
    'Confirmer ma candidature →': { en: 'Confirm application →', ar: 'تأكيد الترشح ←' },
    'Limite atteinte': { en: 'Limit reached', ar: 'تم بلوغ الحد الأقصى' },
    'Un diplômé peut avoir au maximum 5 candidatures actives dans cette démonstration.': {
      en: 'A graduate can have at most 5 active applications in this demo.',
      ar: 'يمكن للخريج امتلاك 5 ترشحات نشطة كحد أقصى في هذا العرض.'
    },
    'Entretien planifié': { en: 'Interview scheduled', ar: 'مقابلة مبرمجة' },
    'En examen': { en: 'Under review', ar: 'قيد الدراسة' },
    'Connexion de démonstration réussie — aucun compte réel n’est utilisé.': {
      en: 'Demo sign-in succeeded — no real account is used.',
      ar: 'نجح تسجيل الدخول التجريبي — لم يُستخدم أي حساب حقيقي.'
    }
  };

  function getTheme() {
    var saved = readStorage(THEME_KEY);
    if (saved && VALID_THEMES[saved]) return saved;
    return 'dark'; /* style Progrès : sombre par défaut */
  }

  function getLang() {
    var saved = readStorage(LANG_KEY);
    if (saved && VALID_LANGS[saved]) return saved;
    return 'fr';
  }

  function ensureArabicFont(lang) {
    if (lang !== 'ar') return;
    if (document.getElementById('ct-arabic-font')) return;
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
    var hasProgres = !!document.querySelector('link[href$="progres.css"]');
    var imgs = document.querySelectorAll('img.logo-img');
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      var src = img.getAttribute('src') || '';
      if (!img.dataset.ctOrigSrc) img.dataset.ctOrigSrc = src;
      var lockedDark = img.getAttribute('data-logo-lock') === 'dark' || (hasProgres && !!img.closest('header.header, header.top'));
      if (src.indexOf('logo-navbar') !== -1) {
        img.setAttribute('src', (isDark || lockedDark)
          ? src.replace(/logo-navbar(?:-sombre)?\.svg/, 'logo-navbar-sombre.svg')
          : src.replace(/logo-navbar(?:-sombre)?\.svg/, 'logo-navbar.svg'));
      }
    }
    var sources = document.querySelectorAll('picture source[srcset]');
    for (var j = 0; j < sources.length; j++) {
      var s = sources[j];
      var srcset = s.getAttribute('srcset') || '';
      var sLockedDark = hasProgres && !!s.closest('header.header, header.top');
      if (srcset.indexOf('logo-icone-petit') !== -1) {
        s.setAttribute('srcset', (isDark || sLockedDark)
          ? srcset.replace(/logo-icone-petit(?:-sombre)?\.svg/, 'logo-icone-petit-sombre.svg')
          : srcset.replace(/logo-icone-petit(?:-sombre)?\.svg/, 'logo-icone-petit.svg'));
      }
    }
  }

  function applyTheme(theme) {
    var next = VALID_THEMES[theme] ? theme : 'light';
    var root = document.documentElement;
    root.setAttribute('data-theme', next);
    root.setAttribute('data-umx-theme', next);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', next === 'dark' ? '#0b1623' : '#0F2A47');
    swapLogos(next);
    updateThemeButton(next);
  }

  function t(frText, langOverride) {
    var lang = langOverride || getLang();
    var key = norm(frText);
    if (lang === 'fr') return frText;
    var entry = DICT[key];
    if (entry && entry[lang]) return entry[lang];
    return frText;
  }

  var origTextMap = new WeakMap();

  function translateTextNode(node, lang) {
    if (!node || node.nodeType !== 3) return;
    var parent = node.parentElement;
    if (!parent) return;
    var tag = parent.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') return;
    if (parent.closest && (parent.closest('.ct-lang') || parent.closest('.ct-lang-pivot'))) return;

    var raw = node.nodeValue;
    if (!raw || !raw.trim()) return;

    if (!origTextMap.has(node)) {
      origTextMap.set(node, raw);
    }
    var orig = origTextMap.get(node);
    var trimmed = norm(orig);
    if (!trimmed) return;

    if (lang === 'fr') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
      return;
    }

    var entry = DICT[trimmed];
    if (entry && entry[lang]) {
      var leading = orig.match(/^\s*/)[0];
      var trailing = orig.match(/\s*$/)[0];
      var target = leading + entry[lang] + trailing;
      if (node.nodeValue !== target) node.nodeValue = target;
    }
  }

  function translateAttributes(el, lang) {
    if (!el || el.nodeType !== 1) return;
    if (el.closest && (el.closest('.ct-lang') || el.closest('.ct-lang-pivot'))) return;
    var attrs = ['placeholder', 'aria-label', 'title'];
    for (var i = 0; i < attrs.length; i++) {
      var attr = attrs[i];
      var val = el.getAttribute(attr);
      if (val == null) continue;
      var dataKey = 'ctOrig' + attr.charAt(0).toUpperCase() + attr.slice(1).replace(/-([a-z])/g, function (_, c) { return c.toUpperCase(); });
      if (!el.dataset[dataKey]) {
        el.dataset[dataKey] = val;
      }
      var orig = el.dataset[dataKey];
      var translated = t(orig, lang);
      if (val !== translated) el.setAttribute(attr, translated);
    }
  }

  var isTranslating = false;

  function translateTree(rootNode, langOverride) {
    if (!rootNode || isTranslating) return;
    var lang = langOverride || getLang();
    isTranslating = true;
    try {
      if (rootNode === document || rootNode === document.body || rootNode === document.documentElement) {
        if (!document.documentElement.dataset.ctOrigTitle && document.title) {
          document.documentElement.dataset.ctOrigTitle = document.title;
        }
        if (document.documentElement.dataset.ctOrigTitle) {
          document.title = t(document.documentElement.dataset.ctOrigTitle, lang);
        }
      }

      var target = rootNode === document ? document.body : rootNode;
      if (!target) return;

      if (target.nodeType === 1) translateAttributes(target, lang);
      var walker = document.createTreeWalker(target, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, null);
      var current;
      while ((current = walker.nextNode())) {
        if (current.nodeType === 1) {
          translateAttributes(current, lang);
        } else if (current.nodeType === 3) {
          translateTextNode(current, lang);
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
    var labelEl = btn.querySelector('.ct-theme-label');
    if (labelEl) {
      labelEl.textContent = t(isDark ? 'Clair' : 'Sombre', lang);
    }
    var sun = btn.querySelector('.ct-icon-sun');
    var moon = btn.querySelector('.ct-icon-moon');
    if (sun && moon) {
      sun.style.display = isDark ? 'block' : 'none';
      moon.style.display = isDark ? 'none' : 'block';
    }
  }

  function updateLangButtons(lang) {
    var buttons = document.querySelectorAll('.ct-lang button[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      var b = buttons[i];
      var active = b.getAttribute('data-lang') === lang;
      b.setAttribute('aria-pressed', String(active));
    }
    var codes = document.querySelectorAll('.ct-lang-pivot .ct-lang-code');
    for (var j = 0; j < codes.length; j++) {
      codes[j].textContent = (lang || 'fr').toUpperCase();
    }
  }

  function applyLang(lang, emit) {
    var next = VALID_LANGS[lang] ? lang : 'fr';
    var root = document.documentElement;
    root.setAttribute('lang', next);
    root.setAttribute('dir', next === 'ar' ? 'rtl' : 'ltr');
    ensureArabicFont(next);
    updateLangButtons(next);
    updateThemeButton(getTheme());
    if (document.body) {
      translateTree(document, next);
    }
    if (emit) {
      document.dispatchEvent(new CustomEvent('ct:langchange', { detail: { lang: next } }));
    }
  }

  function setTheme(theme) {
    var next = VALID_THEMES[theme] ? theme : 'light';
    writeStorage(THEME_KEY, next);
    applyTheme(next);
    document.dispatchEvent(new CustomEvent('ct:themechange', { detail: { theme: next } }));
  }

  function toggleTheme() {
    setTheme(getTheme() === 'dark' ? 'light' : 'dark');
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
    svg.setAttribute('class', kind === 'sun' ? 'ct-icon-sun' : kind === 'globe' ? 'ct-icon-globe' : 'ct-icon-moon');
    if (kind === 'globe') {
      var gc = document.createElementNS(ns, 'circle');
      gc.setAttribute('cx', '12'); gc.setAttribute('cy', '12'); gc.setAttribute('r', '9');
      svg.appendChild(gc);
      var gp1 = document.createElementNS(ns, 'path');
      gp1.setAttribute('d', 'M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 0 0 18M12 3a14 14 0 0 1 0 18');
      svg.appendChild(gp1);
    } else if (kind === 'sun') {
      var c = document.createElementNS(ns, 'circle');
      c.setAttribute('cx', '12'); c.setAttribute('cy', '12'); c.setAttribute('r', '4');
      svg.appendChild(c);
      var paths = [
        'M12 2v2', 'M12 20v2', 'm4.93 4.93 1.41 1.41', 'm17.66 17.66 1.41 1.41',
        'M2 12h2', 'M20 12h2', 'm6.34 17.66-1.41 1.41', 'm19.07 4.93-1.41 1.41'
      ];
      for (var i = 0; i < paths.length; i++) {
        var p = document.createElementNS(ns, 'path');
        p.setAttribute('d', paths[i]);
        svg.appendChild(p);
      }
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

    var themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'ct-theme-btn';
    themeBtn.appendChild(createSvgIcon('sun'));
    themeBtn.appendChild(createSvgIcon('moon'));
    var label = document.createElement('span');
    label.className = 'ct-theme-label';
    themeBtn.appendChild(label);
    themeBtn.addEventListener('click', toggleTheme);

    wrap.appendChild(themeBtn);
    return wrap;
  }

  function buildLangPivot() {
    var pivot = document.createElement('div');
    pivot.className = 'ct-lang-pivot';
    pivot.setAttribute('data-ct-lang-pivot', '1');

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ct-lang-trigger';
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-haspopup', 'true');
    trigger.setAttribute('aria-label', t('Choisir la langue'));
    trigger.appendChild(createSvgIcon('globe'));

    var codeSpan = document.createElement('span');
    codeSpan.className = 'ct-lang-code';
    codeSpan.textContent = getLang().toUpperCase();
    trigger.appendChild(codeSpan);

    var ns = 'http://www.w3.org/2000/svg';
    var chev = document.createElementNS(ns, 'svg');
    chev.setAttribute('viewBox', '0 0 24 24');
    chev.setAttribute('aria-hidden', 'true');
    chev.setAttribute('class', 'ct-lang-chev');
    var cp = document.createElementNS(ns, 'path');
    cp.setAttribute('d', 'm6 9 6 6 6-6');
    chev.appendChild(cp);
    trigger.appendChild(chev);

    var menu = document.createElement('div');
    menu.className = 'ct-lang-menu';
    menu.hidden = true;

    var langGroup = document.createElement('div');
    langGroup.className = 'ct-lang';
    langGroup.setAttribute('role', 'group');
    langGroup.setAttribute('aria-label', t('Choisir la langue'));

    var langs = [
      { code: 'fr', label: 'FR', title: 'Français' },
      { code: 'en', label: 'EN', title: 'English' },
      { code: 'ar', label: 'AR', title: 'العربية' }
    ];
    var currentLang = getLang();

    function closePivot() {
      menu.hidden = true;
      pivot.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    for (var i = 0; i < langs.length; i++) {
      (function (item) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('data-lang', item.code);
        btn.setAttribute('aria-pressed', String(currentLang === item.code));
        btn.setAttribute('title', item.title);
        btn.setAttribute('aria-label', item.title);

        var codeEl = document.createElement('strong');
        codeEl.textContent = item.label;
        var nameEl = document.createElement('span');
        nameEl.textContent = item.title;
        btn.appendChild(codeEl);
        btn.appendChild(nameEl);

        btn.addEventListener('click', function () {
          setLang(item.code);
          closePivot();
        });
        langGroup.appendChild(btn);
      })(langs[i]);
    }

    trigger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      pivot.classList.toggle('is-open', open);
      trigger.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', function (e) {
      if (!pivot.contains(e.target)) closePivot();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closePivot();
    });

    menu.appendChild(langGroup);
    pivot.appendChild(trigger);
    pivot.appendChild(menu);
    return pivot;
  }

  function mountLangPivot() {
    if (document.querySelector('[data-ct-lang-pivot]')) return;
    if (document.body.classList.contains('progres-body')) return;
    document.body.appendChild(buildLangPivot());
  }

  function mountControls() {
    if (document.querySelector('[data-ct-prefs]')) return;
    var controls = buildControls();

    // 1. Accueil : dans .header-actions
    var headerActions = document.querySelector('.header .header-actions');
    if (headerActions) {
      headerActions.insertBefore(controls, headerActions.firstChild);
      updateThemeButton(getTheme());
      return;
    }

    // 2. Espace entreprise / université : dans .topbar avant .company-pill
    var topbar = document.querySelector('.topbar');
    var companyPill = topbar ? topbar.querySelector('.company-pill') : null;
    if (topbar && companyPill) {
      var slot = document.createElement('div');
      slot.className = 'ct-prefs-slot';
      topbar.insertBefore(slot, companyPill);
      slot.appendChild(controls);
      slot.appendChild(companyPill);
      updateThemeButton(getTheme());
      return;
    }

    // 3. Espace étudiant ou Connexion : dans .header
    var header = document.querySelector('header.header');
    if (header) {
      var rightTarget = header.querySelector('.demo-profile') || header.querySelector('.outline');
      if (rightTarget && rightTarget.parentElement === header) {
        var hSlot = document.createElement('div');
        hSlot.className = 'ct-prefs-slot';
        header.insertBefore(hSlot, rightTarget);
        hSlot.appendChild(controls);
        hSlot.appendChild(rightTarget);
      } else {
        header.appendChild(controls);
      }
      updateThemeButton(getTheme());
      return;
    }

    // 4. Page ui-moments.html
    var umxBar = document.querySelector('.umx-bar');
    if (umxBar) {
      umxBar.appendChild(controls);
      updateThemeButton(getTheme());
      return;
    }

    // 5. Repli flottant
    controls.classList.add('ct-prefs--floating');
    document.body.appendChild(controls);
    updateThemeButton(getTheme());
  }

  function observeDynamicDom() {
    if (!document.body || typeof MutationObserver === 'undefined') return;
    var timer = 0;
    var observer = new MutationObserver(function () {
      if (isTranslating) return;
      if (getLang() === 'fr') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        translateTree(document.body, getLang());
      }, 25);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    applyTheme(getTheme());
    mountControls();
    mountLangPivot();
    applyLang(getLang(), false);
    observeDynamicDom();
  }

  // Application immédiate avant le premier rendu (zéro flash)
  applyTheme(getTheme());
  var initLang = getLang();
  document.documentElement.setAttribute('lang', initLang);
  document.documentElement.setAttribute('dir', initLang === 'ar' ? 'rtl' : 'ltr');
  ensureArabicFont(initLang);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.ctPreferences = {
    getTheme: getTheme,
    setTheme: setTheme,
    toggleTheme: toggleTheme,
    getLang: getLang,
    setLang: setLang,
    t: t,
    translateTree: translateTree,
    applyTheme: applyTheme,
    applyLang: applyLang
  };
})();
