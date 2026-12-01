/* =====================================================================
   Campus Travail — Moteur d'analyse IA du profil & tri intelligent par domaine
   Partagé entre l'espace étudiant (etudiant.html) et l'espace entreprise (entreprise.html).
   ===================================================================== */
(function () {
  'use strict';

  var DOMAINS = [
    {
      id: 'info_dev',
      label: { fr: 'Développement & Génie logiciel', en: 'Software Engineering & Dev', ar: 'تطوير البرمجيات' },
      keywords: ['java', 'spring', 'boot', 'javascript', 'typescript', 'react', 'node', 'web', 'git', 'api', 'backend', 'frontend', 'génie logiciel', 'software', 'développeur', 'developer', 'informatique', 'html', 'css', 'c++', 'php']
    },
    {
      id: 'data_ai',
      label: { fr: 'Data Science & IA', en: 'Data Science & AI', ar: 'علوم البيانات والذكاء الاصطناعي' },
      keywords: ['python', 'sql', 'power bi', 'data', 'analyste', 'analytics', 'machine learning', 'ia', 'ai', 'statistiques', 'pandas', 'tableau', 'données']
    },
    {
      id: 'cyber_net',
      label: { fr: 'Cybersécurité & Réseaux', en: 'Cybersecurity & Networks', ar: 'الأمن السيبراني والشبكات' },
      keywords: ['linux', 'réseaux', 'reseaux', 'network', 'sécurité', 'securite', 'cybersécurité', 'cybersecurity', 'cisco', 'firewall', 'sysadmin', 'tcp', 'vpn']
    },
    {
      id: 'civil_btp',
      label: { fr: 'Génie civil & BTP', en: 'Civil Engineering & Construction', ar: 'الهندسة المدنية والأشغال' },
      keywords: ['autocad', 'btp', 'chantier', 'génie civil', 'genie civil', 'civil', 'structure', 'béton', 'topographie', 'route', 'assainissement']
    },
    {
      id: 'gestion_mkt',
      label: { fr: 'Gestion, Finance & Marketing', en: 'Management, Finance & Marketing', ar: 'التسيير والمالية والتسويق' },
      keywords: ['excel', 'comptabilité', 'comptabilite', 'gestion', 'seo', 'réseaux sociaux', 'marketing', 'community', 'contenu', 'finance', 'rh']
    },
    {
      id: 'pharma_bio',
      label: { fr: 'Pharmacie & Santé', en: 'Pharmacy & Health', ar: 'الصيدلة والصحة' },
      keywords: ['pharmacie', 'pharmacien', 'vétérinaire', 'veterinaire', 'biologie', 'santé', 'sante', 'médical', 'conseil']
    }
  ];

  function lang() {
    return (window.ctPreferences && window.ctPreferences.getLang()) || 'fr';
  }
  function tr(map) {
    return (map && (map[lang()] || map.fr)) || '';
  }
  function norm(s) {
    return String(s || '').toLowerCase();
  }

  function detectDomains(text) {
    var hay = norm(text);
    var scored = [];
    for (var i = 0; i < DOMAINS.length; i++) {
      var d = DOMAINS[i];
      var hits = [];
      for (var k = 0; k < d.keywords.length; k++) {
        if (hay.indexOf(d.keywords[k]) !== -1) hits.push(d.keywords[k]);
      }
      if (hits.length) scored.push({ id: d.id, label: d.label, score: hits.length, hits: hits });
    }
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored;
  }

  function extractTokens(text) {
    return norm(text)
      .split(/[,·/|;\s]+/)
      .map(function (t) { return t.trim(); })
      .filter(function (t) { return t.length >= 2; });
  }

  /* ---- Analyse IA du profil étudiant ---- */
  function analyzeStudent(data) {
    var formText = (data.formations || []).map(function (f) { return (f.title || '') + ' ' + (f.organization || ''); }).join(' ');
    var fullText = [
      'Génie logiciel Master Informatique',
      data.bio || '',
      (data.skills || []).join(' '),
      data.experience || '',
      formText
    ].join(' ');

    var domains = detectDomains(fullText);
    var primary = domains[0] || DOMAINS[0];
    var score = 45;
    if ((data.bio || '').trim().length > 20) score += 12;
    if ((data.skills || []).length >= 3) score += 15;
    if ((data.languages || []).length >= 2) score += 8;
    if ((data.experience || '').trim().length > 10) score += 10;
    if ((data.formations || []).length > 0) score += 5;
    if (data.cv) score += 5;
    score = Math.min(100, score);

    var tips = [];
    if (!data.cv) {
      tips.push(tr({
        fr: 'Ajoutez votre CV PDF (étape 5) pour atteindre 100 % de préparation.',
        en: 'Add your PDF CV (step 5) to reach 100% readiness.',
        ar: 'أضف سيرتك الذاتية PDF (الخطوة 5) لبلوغ 100٪ من الجاهزية.'
      }));
    }
    if ((data.skills || []).length < 4) {
      tips.push(tr({
        fr: 'Ajoutez au moins 4 compétences techniques pour affiner le tri des offres.',
        en: 'Add at least 4 technical skills to refine offer matching.',
        ar: 'أضف 4 مهارات تقنية على الأقل لتحسين مطابقة العروض.'
      }));
    }
    if (!tips.length) {
      tips.push(tr({
        fr: 'Profil complet : vos compétences sont prêtes pour le tri automatique des offres.',
        en: 'Complete profile: your skills are ready for automatic offer matching.',
        ar: 'ملف مكتمل: مهاراتك جاهزة للفرز التلقائي للعروض.'
      }));
    }

    return {
      domains: domains,
      primaryDomain: primary,
      readiness: score,
      tips: tips,
      tokens: extractTokens((data.skills || []).join(' ') + ' ' + (data.bio || '') + ' ' + (data.experience || '')),
      city: data.city || (data.identity && data.identity.wilaya) || ''
    };
  }

  /* ---- Tri intelligent des offres pour l'étudiant ---- */
  function rankOffersForStudent(data, offers) {
    var analysis = analyzeStudent(data);
    var studentDomainIds = {};
    analysis.domains.forEach(function (d, idx) { studentDomainIds[d.id] = idx === 0 ? 2 : 1; });

    var results = offers.map(function (o) {
      var oText = [o.title && o.title.fr, o.skills, o.level && o.level.fr].join(' ');
      var oDomains = detectDomains(oText);
      var oTokens = extractTokens(o.skills || '');

      var domainScore = 0;
      var matchedDomain = null;
      oDomains.forEach(function (od) {
        if (studentDomainIds[od.id]) {
          domainScore += studentDomainIds[od.id] * 28;
          if (!matchedDomain) matchedDomain = od.label;
        }
      });

      var matchedSkills = [];
      oTokens.forEach(function (ot) {
        if (analysis.tokens.some(function (st) { return st.indexOf(ot) !== -1 || ot.indexOf(st) !== -1; })) {
          matchedSkills.push(ot);
        }
      });

      var skillScore = oTokens.length ? Math.round((matchedSkills.length / oTokens.length) * 35) : 0;
      var cityBonus = analysis.city && o.city && norm(o.city.fr) === norm(analysis.city) ? 9 : 0;
      var matchPct = Math.min(99, domainScore + skillScore + cityBonus);
      var compatible = domainScore > 0 || matchedSkills.length > 0;

      return {
        offer: o,
        compatible: compatible,
        matchPct: compatible ? Math.max(68, matchPct) : Math.max(18, matchPct),
        matchedDomain: matchedDomain || (oDomains[0] && oDomains[0].label) || null,
        matchedSkills: matchedSkills
      };
    });

    results.sort(function (a, b) {
      if (a.compatible !== b.compatible) return a.compatible ? -1 : 1;
      return b.matchPct - a.matchPct;
    });
    return { analysis: analysis, ranked: results };
  }

  /* ---- Analyse des besoins de l'entreprise + tri des diplômés ---- */
  function analyzeCompanyNeeds(offers, customNeedText) {
    var openOffers = (offers || []).filter(function (o) { return o.open !== false; });
    var source = openOffers.length ? openOffers : (offers || []);
    var combined = source.map(function (o) {
      return [o.title || '', o.specialty || '', o.skills || '', o.level || ''].join(' ');
    }).join(' ') + ' ' + (customNeedText || '');

    var domains = detectDomains(combined);
    var tokens = extractTokens(source.map(function (o) { return o.skills || ''; }).join(' ') + ' ' + (customNeedText || ''));
    return {
      domains: domains,
      tokens: tokens,
      openCount: openOffers.length,
      summary: domains.slice(0, 3).map(function (d) { return tr(d.label); }).join(' · ')
    };
  }

  function rankProfilesForCompany(profiles, offers, customNeedText) {
    var needs = analyzeCompanyNeeds(offers, customNeedText);
    var needDomainIds = {};
    needs.domains.forEach(function (d, idx) { needDomainIds[d.id] = idx === 0 ? 2 : 1; });

    var ranked = (profiles || []).map(function (p) {
      var pTitle = typeof p.title === 'object' ? (p.title.fr || '') : (p.title || '');
      var pDeg = typeof p.degree === 'object' ? (p.degree.fr || '') : (p.degree || '');
      var pText = [pTitle, pDeg, (p.skills || []).join(' ')].join(' ');
      var pDomains = detectDomains(pText);
      var pTokens = extractTokens((p.skills || []).join(' ') + ' ' + pTitle);

      var domainScore = 0;
      var matchedDomain = null;
      pDomains.forEach(function (pd) {
        if (needDomainIds[pd.id]) {
          domainScore += needDomainIds[pd.id] * 26;
          if (!matchedDomain) matchedDomain = pd.label;
        }
      });

      var matchedSkills = [];
      (p.skills || []).forEach(function (s) {
        var ns = norm(s);
        if (needs.tokens.some(function (nt) { return nt.indexOf(ns) !== -1 || ns.indexOf(nt) !== -1; })) {
          matchedSkills.push(s);
        }
      });

      var skillScore = Math.min(36, matchedSkills.length * 14);
      var verifiedBonus = p.verified ? 8 : 0;
      var matchPct = Math.min(99, domainScore + skillScore + verifiedBonus);
      var compatible = (needs.domains.length === 0) || domainScore > 0 || matchedSkills.length > 0;

      return {
        profile: p,
        compatible: compatible,
        matchPct: compatible ? Math.max(72, matchPct) : Math.max(22, matchPct),
        matchedDomain: matchedDomain || (pDomains[0] && pDomains[0].label) || null,
        matchedSkills: matchedSkills
      };
    });

    ranked.sort(function (a, b) {
      if (a.compatible !== b.compatible) return a.compatible ? -1 : 1;
      return b.matchPct - a.matchPct;
    });
    return { needs: needs, ranked: ranked };
  }

  window.ctMatch = {
    DOMAINS: DOMAINS,
    analyzeStudent: analyzeStudent,
    rankOffersForStudent: rankOffersForStudent,
    analyzeCompanyNeeds: analyzeCompanyNeeds,
    rankProfilesForCompany: rankProfilesForCompany
  };
})();
