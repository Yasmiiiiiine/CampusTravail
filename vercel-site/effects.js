(function(){
'use strict';
var groups=[
['Collection 01 · Interface quotidienne',['Dot Matrix','Day Picker','Search','Toggle','Reactions','Voice Orb','Bar Chart','Dialog','Progress','Button','Filter Chips','Brightness','Email Field','Spinner','Grid / List','Percent','Checkbox','Range Slider','Thinking','Bottom Sheet','Signal','OTP','Squircle','Wi-Fi','Password','Battery','Radio','Sort Table','Typing','Follow','Sync','Dropdown','Line Chart','Cloud','FAB Menu','Gauge']],
['Collection 02 · Mouvement & profondeur',['Breath Rings','Like','Segmented','Theme Switch','Tab Bar','Arc Breath','Upload','Star Rating','Radar','Mini Player','Cover Flow','Tilt Card','Scanning','Stories','Toast','Wave Bars','Message','Magnetic','Skeleton','Text Reveal','Orbit','Cart Badge','Heartbeat','Swipe Actions','Bulge Volume','Ring Dots','Step Track','Breath Orb','Notch Slider','Quantity','Pulse Dots','Plan Picker','Pull Cord','Elastic Slider','Alignment','Morph']]
];
var root=document.getElementById('collections'), index=0;
groups.forEach(function(group,gi){
var section=document.createElement('section');section.className='collection';
var heading=document.createElement('div');heading.className='collection-heading';heading.innerHTML='<div><span class="eyebrow">'+(gi===0?'01':'02')+' / COLLECTION</span><h2>'+group[0].split(' · ')[1]+'</h2></div><span class="count">36 interactions</span>';section.appendChild(heading);
var grid=document.createElement('div');grid.className='grid';
group[1].forEach(function(name){
var id=index++,card=document.createElement('button');card.type='button';card.className='moment';card.setAttribute('aria-label',name+' — relancer l’animation');card.innerHTML='<span class="number">'+String(id+1).padStart(2,'0')+'</span><span class="demo d'+String(id+1).padStart(2,'0')+'" aria-hidden="true"><i></i><b></b><em></em></span><span class="label">'+name+'</span>';
card.addEventListener('click',function(){card.classList.remove('replay');void card.offsetWidth;card.classList.add('replay');});
grid.appendChild(card);
});section.appendChild(grid);root.appendChild(section);
});
var toggle=document.getElementById('motionToggle');toggle.addEventListener('click',function(){var paused=document.body.classList.toggle('paused');toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Reprendre les animations':'Mettre en pause';});
})();