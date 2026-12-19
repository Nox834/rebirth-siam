// Local fixture only. No live transfers or real credentials.
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import server from '../dist/server/index.js'
const db=new DatabaseSync(':memory:')
db.exec(readFileSync('drizzle/0000_runs.sql','utf8'))
const env={ADMIN_KEY:crypto.randomUUID(),DB:{prepare:sql=>({bind:(...args)=>({
  run:()=>db.prepare(sql).run(...args),all:()=>({results:db.prepare(sql).all(...args)})
})})}}
const host='https://rebirth-siam-nox834.sleekart128.chatgpt.site'
const post=(path,data,key='',origin=host)=>server.fetch(new Request(host+path,{method:'POST',headers:{origin,'x-developer-key':key},body:JSON.stringify(data)}),env)
const begin={id:crypto.randomUUID(),name:'ฟ้า',start:Date.now(),finished:false}
const finish={...begin,finished:true,net:-1300,age:71,seconds:310,cause:'สุขภาพทรุดโทรม',job:'tech'}
for(const name of ['=test','<b>','',null])assert.equal((await post('/api/runs',{...begin,name})).status,400)
assert.equal((await post('/api/runs',begin,'','https://other.test')).status,403)
assert.equal((await post('/api/runs',begin,'','https://nox834.github.io')).headers.get('access-control-allow-origin'),'https://nox834.github.io')
for(const data of [finish,begin,finish,{...finish,net:5000}])assert.equal((await post('/api/runs',data)).status,200)
assert.equal((await post('/api/report',{},'bad')).status,401)
assert.equal((await post('/api/report',{},env.ADMIN_KEY,'https://nox834.github.io')).status,200)
assert.equal((await post('/api/report',{},env.ADMIN_KEY,'https://untrusted.test')).status,403)
assert.equal((await server.fetch(new Request(host+'/'),env)).headers.get('location'),'https://nox834.github.io/rebirth-siam/')
const {results}=await (await post('/api/report',{},env.ADMIN_KEY)).json()
assert.equal(results.length,1)
assert.equal(results[0].net,finish.net)
assert.equal(results[0].name,begin.name)
const {chromium}=createRequire(import.meta.url)('playwright')
const b=await chromium.launch({channel:'chrome',headless:true})
try{
  const p=await b.newPage()
  await p.route(host+'/**',async route=>{
    const r=route.request()
    const res=await server.fetch(new Request(r.url(),{method:r.method(),headers:r.headers(),body:r.postData()}),env)
    await route.fulfill({status:res.status,headers:Object.fromEntries(res.headers),body:Buffer.from(await res.arrayBuffer())})
  })
  await p.route('https://nox834.github.io/rebirth-siam/**',route=>{
    const relative=new URL(route.request().url()).pathname.slice('/rebirth-siam/'.length)
    return route.fulfill({path:'docs/'+(relative.endsWith('/')?relative+'index.html':relative)})
  })
  await p.goto('https://nox834.github.io/rebirth-siam/admin/')
  await p.fill('input',env.ADMIN_KEY)
  const pending=p.waitForEvent('download',{timeout:7000})
  await p.click('button')
  const file=await pending
  await file.saveAs('tests/test-export.xlsx')
  assert.equal(await p.inputValue('input'),'')
  await p.goto(host+'/previous')
  await p.check('#share')
  await p.click('[data-do=random]')
  await p.waitForTimeout(300)
  assert.equal(db.prepare('SELECT COUNT(*) n FROM runs').get().n,2)
  console.log('Passed validation, access controls, retry handling, Excel download and opt-in.')
}finally{await b.close();db.close()}
