/* Owner 28 Dec 2026: remove E-books / New records by email links and every
   Page versions / agent info overlay entirely. The shared chrome injects
   them after load, so remove (not hide, not move to footer) on every
   mutation, outside the tree stage/sheet/zoom/legend. */
(function(){"use strict";
var KEEP={stage:1,sheet:1,zoom:1,legend:1};
function insideKeep(e){while(e&&e!==document.body){if(e.id&&KEEP[e.id])return true;e=e.parentElement;}return false;}
function kill(e){if(e&&!insideKeep(e)&&e.parentNode)e.parentNode.removeChild(e);}
function tidy(){
 document.querySelectorAll('a[href]').forEach(function(a){
  var t=(a.textContent||'').trim(),h=a.getAttribute('href')||'';
  if(/^e-?books?$/i.test(t)||/new records by email/i.test(t)||/\/ebooks?\//.test(h)&&/e-?book/i.test(t)){
   var wrap=a.closest('p,li,div,span');kill(wrap&&wrap.textContent.trim().length<80?wrap:a);}
 });
 document.querySelectorAll('details,summary,div,span,p,li,a,button,small').forEach(function(e){
  if(insideKeep(e))return;
  var t=(e.textContent||'').trim();
  if(/^\u25b8?\s*page versions(\s*&\s*agent info)?\b/i.test(t)&&t.length<120)kill(e.closest('details')||e);
  else if(e.children.length===0&&/^v?1\.17\.0$/.test(t))kill(e);
 });
 document.querySelectorAll('#ghf-agent-footer,#cedwyn-guestbook,[data-cw-legend],[class*=page-version i],[id*=page-version i]').forEach(kill);
}
tidy();
new MutationObserver(function(){tidy();}).observe(document.documentElement,{childList:true,subtree:true});
setInterval(tidy,1000);
})();
