(function(){"use strict";
var DATA=null,BY={},SLICE=null;
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var ON_MIRROR=/github\.io$/.test(location.hostname);
var CAT_BASE=ON_MIRROR?"https://unclehowell.github.io/cedwyn-catalogue":"";
function catUrl(ref,page){if(page)return CAT_BASE+page;return CAT_BASE+"/catalogue/?q="+encodeURIComponent(ref);}
try{SLICE=JSON.parse(localStorage.getItem("familytree-slice")||"null");}catch(e){}
fetch("data/slice.json",{cache:"no-cache"}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d){SLICE=d;try{localStorage.setItem("familytree-slice",JSON.stringify(d));}catch(e){}}}).catch(function(){});
if(ON_MIRROR){var lg=document.getElementById("legend");if(lg)lg.setAttribute("data-mirror","1");}
function who(id){var p=BY[id];return p?'<a href="#'+esc(id.toLowerCase())+'" data-go="'+esc(id)+'">'+esc(p.name)+"</a>":esc(id);}
function basis(x){return x.basis?' <span class="bs">'+esc(x.basis)+'</span>':"";}
function lk(x){return x.link&&x.link!=="solid"?' <span class="lk">'+(x.link==="family"?"family account":"probable — not proved")+"</span>":"";}
function open(id){var p=BY[id];if(!p)return;var h="<h3>"+esc(p.name)+"</h3>"+(p.ph?"<p class=\"pl\"><strong>Placeholder — not a proven person; unknown name or identity.</strong></p>":"");
 if(p.status)h+='<p><span class="st">'+esc(p.status)+"</span></p>";
 if(p.diary)h+="<p class=\"pl\">Diary entry, May 1770. It is contemporary testimony. It is not yet proved as a member of this family.</p>";
 h+="<p><strong>"+esc(p.dates||"")+"</strong></p>";
 if(p.place)h+="<p class=\"pl\">"+esc(p.place)+"</p>";
 if(p.summary)h+="<p>"+esc(p.summary)+"</p>";
 if(typeof p.manor_years==="number")h+="<p class=\"pl\"><strong>Years at the house:</strong> "+esc(p.manor_years)+(/lower bound/i.test(p.manor_basis||"")?"+":"")+" ("+(/estimate/i.test(p.manor_basis||"")?"estimated":"known")+")"+basis({basis:p.manor_basis})+"</p>";
 if(p.addresses)h+="<p class=\"pl\"><strong>Gap addressed:</strong> "+esc(p.addresses)+"</p>";
 var par=(p.parents||[]).filter(function(x){return BY[x.id];});
 if(par.length)h+="<h4>Parents</h4><ul>"+par.map(function(x){return"<li>"+who(x.id)+lk(x)+basis(x)+"</li>";}).join("")+"</ul>";
 var sps=(p.spouses||(p.spouse?[p.spouse]:[])).filter(function(x){return BY[x.id];});if(sps.length)h+="<h4>Married</h4><ul>"+sps.map(function(x){return"<li>"+who(x.id)+lk(x)+basis(x)+"</li>";}).join("")+"</ul>";
 var ch=DATA.people.filter(function(c){return(c.parents||[]).some(function(x){return x.id===id;});});
 if(ch.length)h+="<h4>Children</h4><ul>"+ch.map(function(c){return"<li>"+who(c.id)+"</li>";}).join("")+"</ul>";
 if((p.sources||[]).length)h+="<h4>Sources</h4><ul>"+p.sources.map(function(s){var t=esc(s.label);var rec=s.ref&&SLICE&&SLICE.records&&SLICE.records[s.ref];if(s.ref)t+=' <a href="'+esc(catUrl(s.ref,s.page||(rec&&rec.record&&rec.record.page))) +'">'+esc(s.ref)+"</a>";else if(s.page)t+=' <a href="'+esc(catUrl(null,s.page))+'">record page</a>';return"<li>"+t+"</li>";}).join("")+"</ul>";
 document.getElementById("sh-b").innerHTML=h;document.getElementById("sheet").hidden=false;}
function openDiary(){var ds=DATA.people.filter(function(p){return p.diary;});
 var h="<h3>Diary of William Thomas · May 1770</h3><p class=\"pl\">Page 236 of <em>The Diary of William Thomas 1762–1795</em>, abridged and edited by R. T. W. Denning from a transcript by J. B. Davies and G. H. Rhys. These entries are testimony. None is proved as a member of this family yet.</p><ul>";
 ds.forEach(function(p){h+="<li><a href=\"#" + esc(p.id.toLowerCase()) + "\" data-go=\"" + esc(p.id) + "\">" + esc(p.name) + "</a> — " + esc(p.dates || "") + (p.place ? " · " + esc(p.place) : "") + (p.status ? " <span class=\"lk\">(" + esc(p.status) + ")</span>" : "") + "</li>";});
 h+="</ul>";document.getElementById("sh-b").innerHTML=h;document.getElementById("sheet").hidden=false;}
document.getElementById("sh-x").onclick=function(){document.getElementById("sheet").hidden=true;};
document.getElementById("dybtn").onclick=openDiary;
document.addEventListener("keydown",function(ev){if(ev.key==="Escape")document.getElementById("sheet").hidden=true;});
document.getElementById("sheet").addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-go]");if(a){e.preventDefault();open(a.getAttribute("data-go"));}});
window.addEventListener("resize",Tree.apply);
function getData(){return fetch("people.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(){return fetch("/familytree/people.json",{cache:"no-cache"}).then(function(r){return r.json();});});}
/* v0.14.0: keep the v0.13.0 overlay loader (every overlay applies in listed order; the highest declared version is shown). Added 1 Jan 2027: people-2027-01-01.h.json carries the manor_years values and the 1770 diary entries. OVERLAYS is declared inline in index.html. */
function clone(o){return JSON.parse(JSON.stringify(o));}
function vnum(v){return String(v||"0").split(".").map(function(x){return parseInt(x,10)||0;});}
function newer(a,b){var x=vnum(a),y=vnum(b);for(var i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)>(y[i]||0);}return false;}
function mergeOverlay(d,o){
 if(!o)return;
 if(o.version&&(!d.version||newer(o.version,d.version))){d.version=o.version;if(o.synced_utc)d.synced_utc=o.synced_utc;}
 (o.versions_add||[]).forEach(function(v){if(v.v&&(!d.version||newer(v.v,d.version)))d.version=v.v;});
 var by={};d.people.forEach(function(p){by[p.id]=p;});
 (o.versions_add||[]).forEach(function(v){var ex=null;(d.versions||[]).forEach(function(x){if(x.v===v.v)ex=x;});
  if(ex){Object.keys(v).forEach(function(k){ex[k]=v[k];});}else{d.versions=d.versions||[];d.versions.push(clone(v));}});
 (o.people_add||[]).forEach(function(p){var q=clone(p);if(by[p.id]){Object.keys(q).forEach(function(k){by[p.id][k]=q[k];});}else{d.people.push(q);by[p.id]=q;}});
 var pat=o.people_patch||{};
 Object.keys(pat).forEach(function(id){var p=by[id];if(!p)return;
  Object.keys(pat[id]).forEach(function(k){var v=clone(pat[id][k]);
   if(k.length>4&&k.slice(-4)==="_add"){var key=k.slice(0,-4);p[key]=p[key]||[];v.forEach(function(it){var s=JSON.stringify(it);if(!p[key].some(function(x){return JSON.stringify(x)===s;}))p[key].push(it);});}
   else{p[k]=v;}});});
}
function loadOverlays(d){var i=0;function step(){if(i>=OVERLAYS.length)return Promise.resolve(d);
 var name=OVERLAYS[i++];
 return fetch(name,{cache:"no-cache"}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;}).then(function(o){
  try{if(o)mergeOverlay(d,o);}catch(e){}
  return step();});}return step();}
function fail(msg){var st=document.getElementById("stage");if(st)st.innerHTML="<p style=\"padding:24px;font-size:20px;line-height:1.5\">"+msg+"</p>";}
function show(d){DATA=d;d.people.forEach(function(p){BY[p.id]=p;});var v=document.getElementById("ver");if(v)v.textContent=d.version?"v"+d.version:"";Tree.draw(d,open);
 var h=(location.hash||"").slice(1).toUpperCase();if(h&&BY[h])open(h);}
getData().then(loadOverlays).then(function(d){
 if(!d||!d.people||!d.people.length)throw new Error("empty data");
 try{localStorage.setItem("familytree-tree",JSON.stringify(d));}catch(e){}
 show(d);}).catch(function(e){
 var cached=null;try{cached=JSON.parse(localStorage.getItem("familytree-tree")||"null");}catch(x){}
 if(cached&&cached.people&&cached.people.length)show(cached);
 else fail("The family tree could not be drawn. Please reload the page.");});
})();
