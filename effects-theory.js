'use strict';
const cards=Array.from(document.querySelectorAll('.effects-slide')),tabs=Array.from(document.querySelectorAll('.theory-tabs a')),players=Array.from(document.querySelectorAll('.effects-slide audio'));
function showEffectsSlide(){const card=cards.find(c=>'#'+c.id===location.hash)||cards[0];for(const c of cards)c.hidden=c!==card;for(const tab of tabs){if(tab.getAttribute('href')==='#'+card.id)tab.setAttribute('aria-current','page');else tab.removeAttribute('aria-current');}for(const audio of players)audio.pause();}
for(const audio of players)audio.addEventListener('play',()=>{for(const other of players)if(other!==audio)other.pause();});
window.addEventListener('hashchange',showEffectsSlide);showEffectsSlide();
