/* Campus Travail — UI Moments adaptés aux parcours réels (référentiel TypeScript/React) */
(function(){
 'use strict';
 var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var toast=document.createElement('div');toast.className='moment-toast';toast.setAttribute('role','status');toast.setAttribute('aria-live','polite');document.body.appendChild(toast);
 var toastTimer;function notify(message){toast.textContent=message;toast.classList.add('is-visible');clearTimeout(toastTimer);toastTimer=setTimeout(function(){toast.classList.remove('is-visible')},2600)}
 function press(el){el.addEventListener('pointerdown',function(){el.classList.add('moment-pressed')});['pointerup','pointerleave','blur'].forEach(function(e){el.addEventListener(e,function(){el.classList.remove('moment-pressed')})})}
 document.querySelectorAll('button,.button,.btn').forEach(press);
 /* Recherche et filtres de l’accueil : Filter Chips + Search + Segmented */
 var grid=document.getElementById('offerGrid'),search=document.getElementById('search');
 if(grid&&search){
  var bar=document.createElement('div');bar.className='moment-filterbar';bar.setAttribute('aria-label','Filtres des offres');
  bar.innerHTML='<div class="moment-chips" role="group" aria-label="Filtrer par ville"><button type="button" class="moment-chip is-active" data-query="">Toutes les offres <span class="moment-count"></span></button><button type="button" class="moment-chip" data-query="Alger">Alger</button><button type="button" class="moment-chip" data-query="Oran">Oran</button><button type="button" class="moment-chip" data-query="Blida">Blida</button><button type="button" class="moment-chip" data-query="CDI">CDI</button></div><div class="moment-segment" role="group" aria-label="Trier les offres"><button type="button" class="is-active" data-sort="recent">Récentes</button><button type="button" data-sort="az">A — Z</button></div>';
  var section=document.getElementById('offres');section.querySelector('.section-heading').insertAdjacentElement('afterend',bar);
  bar.querySelectorAll('.moment-chip').forEach(function(chip){chip.addEventListener('click',function(){bar.querySelectorAll('.moment-chip').forEach(function(c){c.classList.remove('is-active')});chip.classList.add('is-active');search.value=chip.dataset.query;search.dispatchEvent(new Event('input',{bubbles:true}));search.focus()})});
  var sort='recent';bar.querySelectorAll('[data-sort]').forEach(function(b){b.addEventListener('click',function(){sort=b.dataset.sort;bar.querySelectorAll('[data-sort]').forEach(function(x){x.classList.toggle('is-active',x===b)});var cards=Array.from(grid.children);if(sort==='az')cards.sort(function(a,b){return a.textContent.localeCompare(b.textContent,'fr')});cards.forEach(function(card){grid.appendChild(card)})})});
  var count=bar.querySelector('.moment-count');function recount(){count.textContent=grid.querySelectorAll('.offer-card').length?grid.querySelectorAll('.offer-card').length+'':''}new MutationObserver(recount).observe(grid,{childList:true});recount();
  var saved=JSON.parse(localStorage.getItem('ct-saved-offers')||'[]');
  function decorate(){grid.querySelectorAll('.offer-card').forEach(function(card){if(card.querySelector('.moment-save'))return;var title=card.querySelector('h3')||card.querySelector('h2');if(!title)return;var key=title.textContent.trim();var button=document.createElement('button');button.type='button';button.className='moment-save';button.setAttribute('aria-label','Enregistrer '+key);button.innerHTML='<span aria-hidden="true">♡</span>';button.classList.toggle('is-saved',saved.indexOf(key)>=0);button.addEventListener('click',function(){var idx=saved.indexOf(key);if(idx<0){saved.push(key);button.classList.add('is-saved');notify('Offre enregistrée dans vos favoris.')}else{saved.splice(idx,1);button.classList.remove('is-saved');notify('Offre retirée des favoris.')}localStorage.setItem('ct-saved-offers',JSON.stringify(saved))});card.appendChild(button)})}
  new MutationObserver(decorate).observe(grid,{childList:true});decorate();
 }
 /* Tables: Sort Table accessible sur les espaces entreprise et université */
 document.querySelectorAll('table').forEach(function(table){table.querySelectorAll('thead th').forEach(function(th,index){th.tabIndex=0;th.setAttribute('role','button');th.setAttribute('aria-label','Trier par '+th.textContent.trim());th.classList.add('moment-sortable');function sortRows(){var body=table.tBodies[0];if(!body)return;var rows=Array.from(body.rows),ascending=th.dataset.order!=='asc';table.querySelectorAll('thead th').forEach(function(c){delete c.dataset.order;c.removeAttribute('aria-sort')});th.dataset.order=ascending?'asc':'desc';th.setAttribute('aria-sort',ascending?'ascending':'descending');rows.sort(function(a,b){return a.cells[index].textContent.trim().localeCompare(b.cells[index].textContent.trim(),'fr',{numeric:true})*(ascending?1:-1)});rows.forEach(function(row){body.appendChild(row)})}th.addEventListener('click',sortRows);th.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();sortRows()}})})});
 /* Toggle-style switch on existing checkbox controls */
 document.querySelectorAll('input[type=checkbox]').forEach(function(input){input.classList.add('moment-checkbox')});
 /* Elegant feedback for local-only actions; preserve existing form behavior */
 document.querySelectorAll('form').forEach(function(form){form.addEventListener('submit',function(){var status=form.closest('.view')?.querySelector('[role=status],.feedback');if(status&&status.textContent.trim())notify(status.textContent.trim())})});
 /* Active nav moment */
 var current=location.pathname.split('/').pop()||'index.html';document.querySelectorAll('.space-nav a,.sidebar a,.xtabs a').forEach(function(a){if(a.getAttribute('href')===current){a.classList.add('moment-current');a.setAttribute('aria-current','page')}});
 if(reduce)document.documentElement.classList.add('moment-reduced');
})();