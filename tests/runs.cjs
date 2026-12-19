const {readFileSync}=require('node:fs'),assert=require('node:assert/strict')
const load=file=>readFileSync(__dirname+'/../docs/'+file+'.js','utf8')
const game=Function(load('rules')+'\n'+load('events')+'\n'+load('paths')+'\nreturn {events,initial,advance,resolve,randomPerson,net,eligible}')()
let seed=579, rng=()=> (seed=(seed*16807)%2147483647)/2147483647
const seen=new Set(), deaths={}, rounds=3000
let count=0,max=0,partners=0,kids=0,workers=0,scams=0
for(let i=0;i<rounds;i++){
 let s=game.initial(game.randomPerson(rng),rng)
 while(!s.cause){
  game.advance(s,rng)
  const c=s.card
  seen.add(c.id)
  assert.equal(c.options.length,2)
  if(c.job)assert(game.eligible(s,c.job))
  if(c.min)assert(s.age>=c.min&&s.age<=c.max,c.id)
  for(const line of [c.title,c.text,...c.options.flatMap(([t,_,why])=>[t,why])])assert.equal(line.split('|').length,2,line)
  const idx=Number(rng()<.5)
  const save=structuredClone(s)
  game.resolve(s,idx,rng)
  assert.equal(s.phase,'result')
  assert.equal(s.history.length,save.history.length+1)
  const state=JSON.stringify(s)
  game.resolve(s,1-idx,rng)
  assert.equal(JSON.stringify(s),state)
  s=JSON.parse(state)
  for(const k of ['hp','joy','ties','trust'])assert(s[k]>=0&&s[k]<=100)
  for(const k of ['cash','loan','debt','savings','property'])assert(Number.isSafeInteger(s[k])&&s[k]>=0,c.id+' '+k+' '+s[k])
  if(save.property)assert(!['rent','renthelp','housing','purchase'].includes(c.id))
  if(c.id==='purchase'&&idx===0)assert.equal(s.property,100000)
  if(c.id==='downsizing'&&idx===0)assert.equal(s.property,0)
  assert.equal(game.net(s),s.history.at(-1).net)
  assert(s.history.length<80)
 }
 count+=s.history.length;max=Math.max(max,s.history.length)
 deaths[s.cause]=(deaths[s.cause]||0)+1
 if(s.relationship)partners++
 if(s.children)kids++
 if(s.career)workers++
 if(s.history.some(e=>['vote','road','gray','deposit','tender','scam','invest'].includes(e.event)))scams++
 game.advance(s);assert.equal(s.phase,'end')
}
console.log({rounds,mean:count/rounds,max,deaths,partners,kids,workers,scams,events:game.events.length,unseen:game.events.filter(e=>!seen.has(e.id)).map(e=>e.id)})
