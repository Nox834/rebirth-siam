const {readFileSync}=require('node:fs'),assert=require('node:assert/strict')
const source=['rules','events','paths'].map(f=>readFileSync(__dirname+'/../docs/'+f+'.js','utf8')).join('\n')
const {initial,advance,resolve,suggest,paths,acceptsIdea}=Function(source+'\nreturn {initial,advance,resolve,suggest,paths,acceptsIdea}')()
const rng=()=>.48, all=new Set()
for(let n=0;n<64;n++){
 const s=initial({name:'ลอง',look:1,gender:0,tier:n%5,traits:['curious','outgoing','active']},rng)
 const major=n%2, subject=(n>>1)%2, caregiver=(n>>2)%2, study=(n>>3)%2
 const choices={birthCare:caregiver,primary:n>>4&1,track:major,trade:subject,stream:subject,afterSchool:study,job:0}
 advance(s,rng)
 assert.equal(s.age,0)
 while(s.phase==='event'){
   const {id,key}=s.card, prior=JSON.stringify(s)
   all.add(id)
   if(key||['job','payment'].includes(id)){
     suggest(s,rng)
     if(key){assert.equal(s.card.id,id);assert.ok(s.card.suggested)}
     else assert.equal(JSON.stringify(s),prior)
   }
   if(id==='job'&&!s.career)assert.equal(s.card.job,[['tech','accounts'],[study?'office':'tech',study||s.trust<45?'sales':'design']][major][subject])
   if(id==='job'&&s.flags.further)assert.ok(s.flags.graduate)
   resolve(s,choices[id]??(n>>5),rng)
   const h=s.history.at(-1)
   if(s.card.linked){
     assert.equal(h.wear,0)
     assert(!h.lines.some(([title])=>title.includes('Living costs')||title.includes('|Pay')))
   }
   advance(s,rng)
   assert(s.history.length<80)
 }
 assert.ok(s.history.some(h=>h.event===(caregiver?'returnParent':'returnCare')))
 assert.ok(!s.history.some(h=>h.event===(major?'trade':'stream')))
 assert.equal(s.phase,'end')
}
const s=initial({name:'X',look:0,gender:2,tier:0,traits:[]})
advance(s,rng)
while(s.phase==='event'){
 const c=s.card
 if(c.key||!acceptsIdea(c))resolve(s,0,rng)
 else suggest(s,rng)
 if(s.phase==='result')advance(s,rng)
 assert(s.history.length<80)
}
const work=initial({name:'W',look:0,gender:2,tier:2,traits:[]})
Object.assign(work,{phase:'result',age:32,job:'helper',pay:12500,next:'overtime'})
advance(work,rng);resolve(work,0,rng);advance(work,rng)
assert.equal(work.card.id,'overtimeCall')
all.add(work.card.id)
const cash=work.cash
resolve(work,0,rng)
assert.equal(work.cash,cash-220)
assert.equal(work.age,32)
assert.deepEqual(Object.keys(paths).filter(id=>!all.has(id)),[])
console.log('Verified 64 branches, key decisions, job matching, no double budgets and skipping through an entire life.')
