(function(){"use strict";
var NS="http://www.w3.org/2000/svg",NW=340,NH=300,RH=430,TOP=10,GAP=80,LINE_H=42,NAME_Y=112;
var TIER_W=[2.5,2.5,5.5,9];
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function el(n,a,p){var e=document.createElementNS(NS,n);for(var k in a){if(k==="style"&&a[k]&&typeof a[k]==="object"){for(var q in a[k])e.style.setProperty(q,a[k][q]);}else e.setAttribute(k,a[k]);}if(p)p.appendChild(e);return e;}
function CX(c){return 40+NW/2+c*(NW+GAP);}
function wrap(s,max){var w=String(s).split(/\s+/),out=[],cur="";w.forEach(function(x){if((cur+" "+x).trim().length>max&&cur){out.push(cur);cur=x;}else cur=(cur+" "+x).trim();});if(cur)out.push(cur);return out.slice(0,4);}
var stage=document.getElementById("stage"),svg=null,TW=0,TH=0,view={x:0,y:0,k:1},LABELS=[];
function labelScale(){return Math.max(1,0.3/view.k);} /* 30-unit dates/tag render at >=9px even fully zoomed out */
function apply(){if(svg)svg.style.transform="translate("+view.x+"px,"+view.y+"px) scale("+view.k+")";
 var f=labelScale();LABELS.forEach(function(L){L.g.setAttribute("transform","translate("+L.x+","+L.y+") scale("+f+")");});}
function fit(){var w=stage.clientWidth,h=stage.clientHeight;view.k=Math.min(w/TW,h/TH,1.4);view.x=(w-TW*view.k)/2;view.y=Math.max(8,(h-TH*view.k)/2);apply();}
function zoomAt(cx,cy,f){var k=Math.max(.05,Math.min(6,view.k*f));view.x=cx-(cx-view.x)*(k/view.k);view.y=cy-(cy-view.y)*(k/view.k);view.k=k;apply();}
document.getElementById("zin").onclick=function(){zoomAt(stage.clientWidth/2,stage.clientHeight/2,1.35);};
document.getElementById("zout").onclick=function(){zoomAt(stage.clientWidth/2,stage.clientHeight/2,1/1.35);};
stage.addEventListener("wheel",function(e){e.preventDefault();zoomAt(e.clientX,e.clientY,e.deltaY<0?1.12:1/1.12);},{passive:false});
var ptrs={},moved=0,pinch=0;
stage.addEventListener("pointerdown",function(e){ptrs[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;stage.setPointerCapture(e.pointerId);});
stage.addEventListener("pointermove",function(e){if(!ptrs[e.pointerId])return;var ids=Object.keys(ptrs);
 if(ids.length===2){var a=ptrs[ids[0]],b=ptrs[ids[1]];pinch=pinch||Math.hypot(a.x-b.x,a.y-b.y);
   ptrs[e.pointerId]={x:e.clientX,y:e.clientY};var a2=ptrs[ids[0]],b2=ptrs[ids[1]],d2=Math.hypot(a2.x-b2.x,a2.y-b2.y);
   if(pinch&&d2)zoomAt((a2.x+b2.x)/2,(a2.y+b2.y)/2,d2/pinch);pinch=d2;moved=99;return;}
 var dx=e.clientX-ptrs[e.pointerId].x,dy=e.clientY-ptrs[e.pointerId].y;moved+=Math.abs(dx)+Math.abs(dy);
 view.x+=dx;view.y+=dy;ptrs[e.pointerId]={x:e.clientX,y:e.clientY};apply();});
function up(e){delete ptrs[e.pointerId];if(Object.keys(ptrs).length<2)pinch=0;}
stage.addEventListener("pointerup",up);stage.addEventListener("pointercancel",up);
stage.addEventListener("click",function(e){if(moved>6){e.stopPropagation();e.preventDefault();moved=0;}},true);
function pos(p,g0){return{x:CX(p.col),y:TOP+(p.gen-g0)*RH+(p.rowOffset||0)};}
/* Years at the house. Explicit data only (manor_years + manor_basis in a dated overlay); no scraping of text.
   Tiers (owner rule, 1 Jan 2027): 25 or less = thin, 26–74 = medium, 75+ = thick. */
function manorYears(p){try{if(!p||p.ph||p.gap)return 0;return typeof p.manor_years==="number"?p.manor_years:0;}catch(e){return 0;}}
function manorTier(p){var y=manorYears(p);if(!y)return 0;return y<=25?1:(y<=74?2:3);}
function lineW(t){return TIER_W[t||0];}
function lineCls(t,dash){return "ln"+(dash?" d":"")+(t?" manor t"+t:"");}
function draw(data,openFn){
 var ps=data.people.filter(function(p){return p.diagram!==false;});
 var hasChild={};ps.forEach(function(c){(c.parents||[]).forEach(function(x){hasChild[x.id]=1;});});
 var extra=[];ps.slice().forEach(function(p){if(p.gen>=7||p.gap&&/Children|Grandchildren/.test(p.name))return;
  if(!hasChild[p.id]&&p.gen>=5)extra.push({id:"PH-"+p.id,name:"Unknown child (placeholder)",dates:"",gen:p.gen+1,col:p.col,sex:"m",gap:true,ph:true,parents:[{id:p.id,link:"dashed"}],summary:""});
  var kids=ps.filter(function(c){return(c.parents||[]).some(function(x){return x.id===p.id;});});
  if(kids.length&&kids.every(function(c){return(c.parents||[]).length<2;})&&!(p.spouses||p.spouse))extra.push({id:"CP-"+p.id,name:"Unknown co-parent (placeholder)",dates:"",gen:p.gen,col:p.col+1,sex:p.sex==="f"?"m":"f",gap:true,ph:true,parents:[],summary:""});});
 extra.forEach(function(e){if(!ps.some(function(p){return p.gen===e.gen&&p.col===e.col;}))ps.push(e);});
 var g0=Math.min.apply(null,ps.map(function(p){return p.gen;})),g1=Math.max.apply(null,ps.map(function(p){return p.gen;}));
 var used={};ps.forEach(function(p){if(p.col==null){var c=0;while(used[p.gen+":"+c])c++;p.col=c;}used[p.gen+":"+p.col]=1;});
 var maxc=Math.max.apply(null,ps.map(function(p){return p.col;}));
 TW=CX(maxc)+NW/2+160;TH=TOP+(g1-g0)*RH+NH+160;
 LABELS=[];stage.innerHTML="";svg=el("svg",{width:TW,height:TH,viewBox:"0 0 "+TW+" "+TH},stage);
 var gl=el("g",{},svg),gn=el("g",{},svg),ids={};ps.forEach(function(p){ids[p.id]=p;});
 for(var gg=g0;gg<=g1;gg++){var lab=el("text",{x:6,y:TOP+(gg-g0)*RH+50,"class":"gen"},svg);lab.textContent="Gen "+(gg-g0+1);}
 ps.forEach(function(p){(p.spouses||(p.spouse?[p.spouse]:[])).forEach(function(sp){var s=ids[sp.id];if(s&&p.col<s.col&&p.gen===s.gen&&Math.abs(p.col-s.col)===1){var a=pos(p,g0),b=pos(s,g0);var mt=Math.max(manorTier(p),manorTier(s));var off=Math.max(2,lineW(mt)/2+0.5),cls=lineCls(mt,sp.link!=="solid");
   el("line",{x1:a.x+NW/2,y1:a.y+NH/2-off,x2:b.x-NW/2,y2:b.y+NH/2-off,"class":cls},gl);
   el("line",{x1:a.x+NW/2,y1:a.y+NH/2+off,x2:b.x-NW/2,y2:b.y+NH/2+off,"class":cls},gl);}});});
 var grp={};
 ps.forEach(function(c){var pr=(c.parents||[]).filter(function(x){return ids[x.id];});if(!pr.length)return;
   var a=ids[pr[0].id],b=pr[1]&&ids[pr[1].id],o,key;
   if(b&&a.gen===b.gen&&Math.abs(a.col-b.col)===1){var pa=pos(a,g0),pb=pos(b,g0);o={x:(pa.x+pb.x)/2,y:(pa.y+pb.y)/2+NH/2+2};key=[a.id,b.id].sort().join("+");}
   else{var pp=pos(a,g0);o={x:pp.x,y:pp.y+NH};key=a.id;}
   (grp[key]=grp[key]||{o:o,k:[]}).k.push({c:c,d:pr.every(function(x){return x.link!=="solid";})});});
 Object.keys(grp).forEach(function(k){var G=grp[k],o=G.o,cy=pos(G.k[0].c,g0).y,by=cy-16,
   xs=G.k.map(function(e){return pos(e.c,g0).x;}).concat([o.x]),allD=G.k.every(function(e){return e.d;});
   var gmt=Math.max.apply(null,G.k.map(function(e){return Math.max(manorTier(e.c),manorTier(ids[(e.c.parents||[{}])[0].id]||{}),manorTier(ids[((e.c.parents||[])[1]||{}).id]||{}));}));
   el("path",{d:"M"+o.x+" "+o.y+"V"+by,"class":lineCls(gmt,allD)},gl);
   el("path",{d:"M"+Math.min.apply(null,xs)+" "+by+"H"+Math.max.apply(null,xs),"class":lineCls(gmt,allD)},gl);
   G.k.forEach(function(e){var p=pos(e.c,g0);var emt=Math.max(manorTier(e.c),gmt);el("path",{d:"M"+p.x+" "+by+"V"+p.y,"class":lineCls(emt,e.d)},gl);});});
 ps.forEach(function(p){var a=pos(p,g0),t=manorTier(p),ym=manorYears(p),basis=p.manor_basis||"";
   var g=el("g",{"class":"nd"+(p.gap?" gap":"")+(p.ph?" ph":"")+(p.living?" liv":""),tabindex:"0",role:"button","aria-label":(p.ph?"Placeholder: ":"")+p.name},gn);
   var lines=wrap(p.name,16),y0=a.y+NAME_Y;
   var lbl=el("g",{"class":"lbl"},g);LABELS.push({g:lbl,x:a.x,y:y0});
   var ch=ym?(NAME_Y+lines.length*LINE_H+98):(NAME_Y+lines.length*LINE_H+52);
   if(p.ph){el("rect",{x:a.x-NW/2+16,y:a.y+2,width:NW-32,height:ch,rx:20,"class":"phbox"},g);var tg=el("text",{x:0,y:lines.length*LINE_H+32,"text-anchor":"middle","class":"phtag"},lbl);tg.textContent="PLACEHOLDER";}
   else{el("rect",{x:a.x-NW/2+14,y:a.y+2,width:NW-28,height:ch,rx:22,"class":"card"+(p.gap||p.diagram===false?" muted":"")+(t?" t"+t:"")},g);}
   var sil=p.sex==="f"?"M0-34a13 13 0 1 1 .1 0M-16-6q16-12 32 0l6 26h-44z":"M0-34a13 13 0 1 1 .1 0M-18-4q18-10 36 0l4 24h-44z";
   el("path",{d:sil,transform:"translate("+a.x+","+(a.y+48)+") scale(1.4)","class":"sil"+(t?" manor t"+t:"")},g);
   g.appendChild(lbl);
   lines.forEach(function(s,i){var tx=el("text",{x:0,y:i*LINE_H,"text-anchor":"middle","class":"nm"},lbl);tx.textContent=s;});
   var dt=el("text",{x:0,y:lines.length*LINE_H+2,"text-anchor":"middle","class":"dt"},lbl);dt.textContent=p.dates||"";
   if(ym){var low=/lower bound/i.test(basis);var hy=el("text",{x:0,y:lines.length*LINE_H+40,"text-anchor":"middle","class":"hrs"},lbl);hy.textContent=ym+(low?"+":"")+" yrs at the house"+(/estimate/i.test(basis)?" · est.":"");}
   g.addEventListener("click",function(){openFn(p.id);});
   g.addEventListener("keydown",function(ev){if(ev.key==="Enter")openFn(p.id);});});
 var home=ids["PE-0003"]||ids["LV-0001"]||ps.filter(function(p){return !p.gap&&!p.ph;})[0]||ps[0];var hv=home?pos(home,g0):{x:CX(4),y:TOP+3*RH};view.k=stage.clientWidth<640?0.9:1.0;view.x=stage.clientWidth/2-hv.x*view.k;view.y=stage.clientHeight/2-(hv.y+NH/2)*view.k;apply();}
window.Tree={draw:draw,apply:apply,fit:fit,zoomAt:zoomAt};
})();
