/* Dépôt des documents sur les routes existantes du serveur Spring. */
window.CandidateDocs = {
  render(state) {
    const cv = state.cvName ? `<div class="document-card"><div class="document-icon">PDF</div><div class="document-info"><b>${escapeHtml(state.cvName)}</b><small>CV · enregistré dans votre espace privé</small></div><span class="status-pill good">Déposé</span></div>` : '';
    return `<section class="section-card"><div class="section-title"><div><h3>Relevé de notes officiel (PROGRES / Université)</h3><p>Notes, moyennes, moyenne générale et type de session — transmis automatiquement en lecture seule par l’université.</p></div><span class="status-pill gold">🔒 Autorisé PROGRES</span></div><div class="academic-lock">🔒 Cette zone est réservée aux relevés certifiés par l’université via PROGRES. Elle ne peut pas être modifiée par le diplômé.</div><div class="empty-state">Connexion API PROGRES en attente d’activation : vos relevés annuels (L1, L2, L3…) s’afficheront ici automatiquement après autorisation universitaire.</div></section>
    <section class="section-card"><div class="section-title"><div><h3>Curriculum vitæ (facultatif)</h3><p>Le CV est transmis au serveur et stocké hors des fichiers publics.</p></div><span class="status-pill">PDF · 2 Mo max</span></div>${cv}<form id="cvUploadForm" class="upload-zone"><div class="upload-symbol">↑</div><strong>Déposez votre CV PDF</strong><p>Format PDF uniquement · maximum 2 Mo</p><div class="field" style="max-width:360px;margin:14px auto 9px"><label for="cvFile">Choisir un fichier</label><input id="cvFile" name="file" type="file" accept="application/pdf,.pdf" required></div><button class="button button-primary" type="submit">${state.cvName ? 'Remplacer mon CV' : 'Envoyer mon CV'}</button></form></section>`;
  },
  bind(state, onChanged, onMessage) {
    const form = document.getElementById('cvUploadForm');
    form?.addEventListener('submit', async event => {
      event.preventDefault();
      const file = form.elements.file.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) return onMessage('Le CV dépasse la limite de 2 Mo.', true);
      if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) return onMessage('Choisissez un fichier PDF.', true);
      const data = new FormData(); data.append('file', file);
      try {
        onMessage('Envoi sécurisé du CV…');
        await api('/api/student/me/cv?type=CV', { method: 'POST', body: data });
        state.cvName = file.name; onChanged(); onMessage('CV déposé dans votre espace privé.');
      } catch (error) { onMessage(error.message, true); }
    });
  }
};
