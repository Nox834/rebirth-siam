const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const url=process.argv[2]||pathToFileURL(path.resolve('docs/index.html')).href
;(async()=>{
 const browser=await chromium.launch({headless:true,channel:'chrome'})
 try{
  const context=await browser.newContext({reducedMotion:'reduce',viewport:{width:390,height:844}})
  const p=await context.newPage()
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(12000)
  const click=k=>p.locator('[data-do="'+k+'"]').last().click()
  await p.goto(url)
  assert.equal(await p.evaluate(()=>events.length+Object.keys(paths).length),109)
  await click('random');await click('next');await click('choose:0')
  await click('home')
  const first=await p.evaluate(()=>localStorage.getItem('siam.run'))
  for(const slot of [1,2]){
    if(slot===2)await click('home')
    await click('slots');await click('slot:'+slot)
    assert.equal(await p.getAttribute('body','data-screen'),'menu')
    await click('random');await click('next')
  }
  await click('home');await click('random');await click('close')
  await click('slots');await click('slot:0')
  assert.equal(await p.getAttribute('body','data-screen'),'result')
  assert.equal(await p.evaluate(()=>localStorage.getItem('siam.run')),first)
  console.log('Three separate lives, confirmation, original save and result screen verified.')
  if(url.startsWith('https:')){
    await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
    await p.waitForFunction(()=>navigator.serviceWorker.controller!==null)
    await context.setOffline(true)
    await p.reload()
    await click('resume');await click('next')
    assert.equal(await p.locator('.choice').count(),2)
    const files=await p.evaluate(async()=>await Promise.all(['art/town.webp','art/city.webp','art/places.webp','art/thai.ttf'].map(async path=>(await fetch(path)).ok)))
    assert(files.every(Boolean))
    console.log('Offline reload and resuming with art and font verified.')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
