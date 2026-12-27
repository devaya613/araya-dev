
(function(){
var pages=document.querySelectorAll('.page'),links=document.querySelectorAll('nav a');
var names=Array.prototype.map.call(pages,function(p){return p.dataset.page});
function show(){
var n=location.hash.slice(1); if(n==='pendiri')n='tentang'; if(names.indexOf(n)<0)n='beranda';
pages.forEach(function(p){p.hidden=p.dataset.page!==n});
links.forEach(function(a){if(a.hash==='#'+n)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('hashchange',show); show();
window.addEventListener('load',function(){window.scrollTo({top:0,behavior:'instant'})});
})();
