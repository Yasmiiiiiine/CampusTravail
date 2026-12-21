/* Suivi des candidatures (diplômé & entreprise) — connecté aux API Spring Boot. */
(function () {
  'use strict';

  const ALLOWED_COMPANY_TRANSITIONS = {
    APPLIED: ['UNDER_REVIEW', 'WAITLIST', 'REJECTED'],
    UNDER_REVIEW: ['ADMITTED', 'WAITLIST', 'REJECTED'],
    ADMITTED: ['REJECTED'],
    INTERVIEW_SCHEDULED: ['REJECTED'],
    INTERVIEW_DONE: ['EMPLOYED', 'REJECTED'],
    WAITLIST: ['UNDER_REVIEW', 'REJECTED']
  };

  function tr(text) {
    return window.ctPreferences ? window.ctPreferences.t(text) : text;
  }

  function formatDate(value) {
    if (!value) return '';
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString('fr-DZ');
  }

  function renderHistory(card, history) {
    if (!Array.isArray(history) || !history.length) return;
    const details = document.createElement('details');
    const summary = node('summary', tr('Historique des statuts'));
    details.append(summary);
    history.forEach(h => {
      const from = h.oldStatus ? statusLabel(h.oldStatus) + ' → ' : '';
      const line = `${from}${statusLabel(h.newStatus)} · ${formatDate(h.changedAt)}${h.comment ? ' — ' + h.comment : ''}`;
      details.append(node('p', line, 'muted'));
    });
    card.append(details);
  }

  async function loadApplications() {
    const root = document.getElementById('applications');
    if (!root) return;
    try {
      const me = await api('/api/auth/me');
      appNav(me.role);
      const isCompany = me.role === 'COMPANY';
      const isStudent = me.role === 'STUDENT';
      const endpoint = isCompany ? '/api/company/applications' : '/api/student/applications';
      const list = await api(endpoint);
      root.replaceChildren();

      if (!list.length) {
        root.append(node('p', tr('Aucune candidature pour le moment.'), 'empty'));
        return;
      }

      list.forEach(a => {
        const card = node('article', undefined, 'card');
        card.append(
          node('h3', isCompany ? `${a.candidateName} · ${a.offerTitle}` : a.offerTitle),
          node('p', isCompany ? a.offerTitle : a.companyName, 'muted'),
          node('span', statusLabel(a.status), 'pill ' + statusClass(a.status))
        );
        if (a.appliedAt) {
          card.append(node('small', `${tr('Mise à jour :')} ${formatDate(a.updatedAt || a.appliedAt)}`, 'muted'));
        }
        if (isCompany && a.recruiterNote) {
          card.append(node('p', a.recruiterNote, 'muted'));
        }

        const actions = node('div', undefined, 'row');
        if (isStudent && a.status === 'DRAFT') {
          const submitBtn = node('button', tr('Soumettre'));
          submitBtn.type = 'button';
          submitBtn.onclick = async () => {
            try {
              await api(`/api/student/applications/${a.id}/submit`, { method: 'POST' });
              await loadApplications();
            } catch (e) { showError(e); }
          };
          actions.append(submitBtn);
        }
        if (isStudent && !['EMPLOYED', 'REJECTED', 'WITHDRAWN'].includes(a.status)) {
          const withdrawBtn = node('button', tr('Retirer'), 'secondary');
          withdrawBtn.type = 'button';
          withdrawBtn.onclick = async () => {
            try {
              await api(`/api/student/applications/${a.id}/withdraw`, { method: 'POST' });
              await loadApplications();
            } catch (e) { showError(e); }
          };
          actions.append(withdrawBtn);
        }
        if (isCompany) {
          const nextStates = ALLOWED_COMPANY_TRANSITIONS[a.status] || [];
          if (nextStates.length) {
            const select = document.createElement('select');
            select.setAttribute('aria-label', tr('Changer le statut'));
            const placeholder = node('option', tr('Mettre à jour…'));
            placeholder.value = '';
            select.append(placeholder);
            nextStates.forEach(s => {
              const opt = node('option', statusLabel(s));
              opt.value = s;
              select.append(opt);
            });
            const noteInput = document.createElement('input');
            noteInput.type = 'text';
            noteInput.maxLength = 500;
            noteInput.placeholder = tr('Commentaire facultatif');
            const applyBtn = node('button', tr('Enregistrer'));
            applyBtn.type = 'button';
            applyBtn.onclick = async () => {
              if (!select.value) return;
              try {
                await api(`/api/company/applications/${a.id}/status`, {
                  method: 'PATCH',
                  body: JSON.stringify({ status: select.value, comment: noteInput.value.trim() || null })
                });
                await loadApplications();
              } catch (e) { showError(e); }
            };
            actions.append(select, noteInput, applyBtn);
          }
          if (a.status === 'ADMITTED' || a.status === 'INTERVIEW_SCHEDULED') {
            const agendaLink = node('a', tr('Planifier / voir l’agenda →'), 'pill');
            agendaLink.href = '/agenda-entreprise.html';
            actions.append(agendaLink);
          }
        }
        if (actions.childNodes.length) card.append(actions);
        renderHistory(card, a.history);
        root.append(card);
      });
    } catch (e) {
      showError(e);
    }
  }

  loadApplications();
})();
