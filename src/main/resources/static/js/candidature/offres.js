/* Recherche d'offres et création de brouillons via l'API Campus Travail. */
window.CandidateOffers = {
  offers: [],
  async load() { this.offers = await api('/api/offers'); return this.offers; },
  async saveDrafts(state) {
    const existing = await api('/api/student/applications');
    const active = existing.filter(a => !['REJECTED','WITHDRAWN','EMPLOYED'].includes(a.status));
    for (const selected of state.selectedOffers) {
      if (selected.draftId || active.some(a => a.offerId === selected.id)) continue;
      const draft = await api('/api/student/applications/draft', { method: 'POST', body: JSON.stringify({ offerId: selected.id }) });
      selected.draftId = draft.id;
    }
    return active.length;
  },
  async render(state, onChanged, onMessage) {
    const offers = await this.load();
    const selectedIds = new Set(state.selectedOffers.map(o => o.id));
    const apps = await api('/api/student/applications');
    const activeCount = apps.filter(a => !['REJECTED','WITHDRAWN','EMPLOYED'].includes(a.status)).length;
    return `<section class="section-card"><div class="section-title"><div><h3>Offres ouvertes</h3><p>Choisissez jusqu’à cinq offres. Vos sélections sont enregistrées en brouillon sur la plateforme.</p></div><span class="status-pill">${Math.min(5,activeCount + state.selectedOffers.filter(o=>!apps.some(a=>a.offerId===o.id)).length)} / 5</span></div><label class="field"><span class="muted">Rechercher par poste, spécialité ou ville</span><input class="search-input" id="offerSearch" placeholder="Ex. Développeur Java, Alger…"></label><div class="offer-list" id="offerList"></div></section>
    <section class="section-card"><div class="section-title"><div><h3>Mes choix et lettres de motivation</h3><p>Ajoutez une lettre pour chaque offre sélectionnée. Elle reste en brouillon sur cet appareil.</p></div></div><div id="selectedOffers"></div></section>`;
  },
  bind(state, onChanged, onMessage) {
    const draw = () => {
      const query = (document.getElementById('offerSearch')?.value || '').toLowerCase();
      const list = document.getElementById('offerList'); list.replaceChildren();
      const visible = this.offers.filter(o => `${o.title} ${o.requiredSpecialty} ${o.city} ${o.requiredSkills}`.toLowerCase().includes(query));
      if (!visible.length) { list.append(Object.assign(document.createElement('div'), { className:'empty-state', textContent:'Aucune offre ne correspond à votre recherche.' })); }
      visible.forEach(o => {
        const card = document.createElement('article'); card.className = 'offer-card';
        const info = document.createElement('div');
        info.innerHTML = `<h4>${escapeHtml(o.title)}</h4><p>${escapeHtml(o.companyName)} · ${escapeHtml(o.city)} · ${escapeHtml(o.contractType)}</p><p>${escapeHtml(o.description)}</p><div class="offer-tags"><span>${escapeHtml(o.requiredSpecialty)}</span><span>${escapeHtml(o.requiredLevel)}</span><span>${escapeHtml(o.requiredSkills)}</span></div>`;
        const btn = document.createElement('button'); btn.className = 'button button-small '+(selectedIdsHas(state,o.id)?'button-teal':'button-primary'); btn.type='button'; btn.textContent=selectedIdsHas(state,o.id)?'Ajoutée ✓':'Ajouter'; btn.disabled=selectedIdsHas(state,o.id);
        btn.onclick = () => {
          const used = state.selectedOffers.length;
          if (used >= 5) return onMessage('Vous avez déjà sélectionné cinq offres.', true);
          if (state.applications.some(a => a.offerId===o.id)) return onMessage('Vous avez déjà une candidature pour cette offre.', true);
          state.selectedOffers.push({id:o.id,title:o.title,company:o.companyName,motivation:'',draftId:null}); onChanged(); draw();
        };
        card.append(info,btn); list.append(card);
      });
      const selected = document.getElementById('selectedOffers'); selected.replaceChildren();
      if (!state.selectedOffers.length) { selected.innerHTML='<div class="empty-state">Aucune offre sélectionnée pour le moment.</div>'; return; }
      state.selectedOffers.forEach((offer,index)=>{
        const card=document.createElement('article');card.className='offer-card selected-offer';
        const info=document.createElement('div');info.innerHTML=`<h4>${index+1}. ${escapeHtml(offer.title)}</h4><p>${escapeHtml(offer.company)}</p>`;
        const remove=document.createElement('button');remove.className='button button-light button-small';remove.type='button';remove.textContent='Retirer';remove.onclick=()=>{state.selectedOffers=state.selectedOffers.filter(x=>x.id!==offer.id);onChanged();draw()};
        const letter=document.createElement('label');letter.className='field motivation';letter.innerHTML='<span class="muted">Lettre de motivation (brouillon local)</span>';
        const area=document.createElement('textarea');area.maxLength=2000;area.placeholder='Expliquez en quelques mots pourquoi cette offre vous intéresse…';area.value=offer.motivation||'';area.oninput=()=>{offer.motivation=area.value;onChanged()};letter.append(area);card.append(info,remove,letter);selected.append(card);
      });
    };
    const selectedIdsHas=(s,id)=>s.selectedOffers.some(x=>x.id===id);
    document.getElementById('offerSearch')?.addEventListener('input',draw); draw();
    return draw;
  }
};
