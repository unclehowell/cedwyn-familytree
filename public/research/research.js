'use strict';
const allowed=new Set(['https://discovery.nationalarchives.gov.uk/details/r/04ef7668-3b44-4939-8ee8-15e5eb15f2a3','https://archives.library.wales/index.php/assignment-of-lease-for-1000-years-of-cydwin-in-manor-of-llandough']);
const keys=(o,k)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===k.length&&k.every(n=>Object.hasOwn(o,n));
const text=(s,max)=>typeof s==='string'&&s.trim().length>0&&s.length<=max&&!/[\u0000-\u001f]/u.test(s);
function valid(d){return keys(d,['schema','gaps','context'])&&d.schema===1&&Array.isArray(d.gaps)&&d.gaps.length<=30&&new Set(d.gaps.map(x=>x?.id)).size===d.gaps.length&&d.gaps.every(x=>keys(x,['id','label','missing','next'])&&/^gap-\d{3}$/.test(x.id)&&text(x.label,75)&&text(x.missing,270)&&text(x.next,270))&&Array.isArray(d.context)&&d.context.length<=12&&d.context.every(x=>keys(x,['title','url','note'])&&text(x.title,75)&&allowed.has(x.url)&&text(x.note,270));}
function add(parent, tag, value){const n=document.createElement(tag);if(value)n.textContent=value;parent.append(n);return n;}
async function init(){
 const status=document.getElementById('status');
 try{
  const res=await fetch('branches.json',{cache:'no-store',redirect:'error'});if(!res.ok)throw new Error();const data=await res.json();if(!valid(data))throw new Error();
  const box=document.getElementById('profiles'),list=document.getElementById('sources');
  for(const x of data.gaps){const card=add(box,'details');add(card,'summary',x.label);const fields=add(card,'dl');add(fields,'dt','Identity');add(fields,'dd','Not established');add(fields,'dt','Missing connection');add(fields,'dd',x.missing);add(fields,'dt','Record to check');add(fields,'dd',x.next);}
  for(const x of data.context){const li=add(list,'li'),a=add(li,'a',x.title);a.href=x.url;add(li,'p',x.note);}
  document.getElementById('source-section').hidden=!data.context.length;status.textContent=data.gaps.length?`${data.gaps.length} unresolved research gaps`:'No research gaps are listed.';
 }catch{status.textContent='These research gaps could not be loaded.';}
}
if(typeof document!=='undefined')init();
if(typeof module!=='undefined')module.exports={valid};
