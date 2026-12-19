const {chromium}=require('playwright'),{pathToFileURL}=require('node:url'),path=require('node:path')
const assert=require('node:assert/strict')
const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,'../docs/index.html')).href
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 for(const [width,height] of [[1366,768],[390,844],[320,640],[844,390]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'})
 const errors=[];p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{let n=912;Math.random=()=>((n=n*16807%2147483647)/2147483647)})
 await p.goto(url);await p.evaluate(()=>document.fonts.ready)
 p.setDefaultTimeout(3500)
 async function click(id){await p.locator('[data-do="'+id+'"]:visible').last().click()}
 async function check(name){
  const size=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight])
  assert(size[0]<=width+1,'width overflow '+width+' '+name)
  if(name&&width>=390&&height>400){
    console.log(name,width,size)
    await p.screenshot({path:'tests/screens/'+width+name+'.png',fullPage:true})
  }
 }
 await check('home');await click('sound');await click('create')
 await p.locator('#nickname').fill('ภู')
 await click('trait:outgoing');await click('trait:restless');await click('gender:0');await click('tier:3')
 await check('create');await click('start');await check('baby');await click('next');await check('event')
 await click('choose:0');await check('result')
 const before=await p.locator('.event h2').textContent()
 await p.reload();await click('resume');assert.equal(await p.locator('.event h2').textContent(),before)
 await click('lang');await click('stats');await check('stats');await click('history');await check('log');await click('close')
 await click('lang')
 let n=0
 while(await p.locator('body').getAttribute('data-screen')!=='end'){
  if(++n>80)throw Error('no ending')
  await click('next')
  if(await p.locator('.choice').count()){
    if(n===7)await check('work')
    await check();await click('choose:'+(n%2))
  }
 }
 await check('end');await click('home');await click('lang');await click('random');await click('confirm');await click('next');await check('random')
 assert.deepEqual(errors,[])
 await p.close()
 }
 }finally{await b.close()}
})()
