const {chromium}=require('playwright'),{pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({channel:'chrome',headless:true})
  try{
    const page=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(()=>{
      window.AudioContext=class extends AudioContext{
        constructor(){super();window.audioTest=this}
      }
    })
    await page.goto(process.argv[2]||pathToFileURL(__dirname+'/../docs/index.html').href)
    const click=key=>page.click('[data-do="'+key+'"]')
    const state=target=>page.waitForFunction(value=>window.audioTest?.state===value,target,{timeout:4000})
    await click('help');await state('running')
    await page.locator('[data-volume="music"]').press('Home')
    await page.locator('[data-volume="effects"]').press('End')
    await page.screenshot({path:'tests/screens/audio.png'})
    await click('close')
    for(const hidden of [true,false]){
      await page.evaluate(h=>{
        Object.defineProperty(document,'hidden',{value:h,configurable:true})
        document.dispatchEvent(new Event('visibilitychange'))
      },hidden)
      await state(hidden?'suspended':'running')
    }
    await click('sound');await state('suspended')
    await page.reload()
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage['siam.mix'])),{music:0,effects:100})
    assert.equal(await page.evaluate(()=>localStorage['siam.sound']),'false')
    await click('sound');await state('running')
    await click('random');await click('next');await click('choose:1')
    assert.deepEqual(errors,[])
    console.log('Passed audio start, sliders, visibility, mute, persistence and resume.')
  }finally{await b.close()}
})()
