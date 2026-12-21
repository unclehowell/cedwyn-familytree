const test=require('node:test');
const assert=require('node:assert/strict');
const {valid}=require('../../public/research/research.js');
const src=require('../../public/research/branches.json');
test('accepts the staged context and explicitly unidentified profiles',()=>assert.ok(valid(src)));
test('rejects private fields, old legacy data and dangling identities',()=>{
 for(const key of ['name','birth_year','parent','living','documents']){
  const d=structuredClone(src);d.gaps[0][key]='Fixture';assert.equal(valid(d),false);
 }
 assert.equal(valid({people:[]}),false);
});
test('rejects arbitrary links and duplicate gap IDs',()=>{
 const a=structuredClone(src);a.context[0].url='https://example.invalid/';assert.equal(valid(a),false);
 const b=structuredClone(src);b.gaps[1].id=b.gaps[0].id;assert.equal(valid(b),false);
});
