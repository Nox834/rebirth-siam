// Store the playthrough on the player's device. Send only the summary
// fields listed in the privacy notice, with optional sharing enabled.
const records=(()=>{
  const url='https://rebirth-siam-nox834.sleekart128.chatgpt.site/api/runs'
  let busy=false
  async function flush(){
    if(busy||location.protocol==='file:')return
    busy=true
    try{
      const queue=JSON.parse(localStorage.getItem('siam.queue')||'[]')
      for(const record of queue){
        const result=await fetch(url,{method:'POST',body:JSON.stringify(record),keepalive:true,credentials:'omit'})
        if(result.status!==400&&(!result.ok||!(await result.json()).ok))break
        const fresh=JSON.parse(localStorage.getItem('siam.queue')||'[]')
        localStorage.setItem('siam.queue',JSON.stringify(fresh.filter(v=>v.id!==record.id||v.finished!==record.finished)))
      }
    }catch{}finally{busy=false}
  }
  // Separate retry keys contain no player or playthrough identifiers.
  const prefix='siam.idea.'
  async function deliver(row){
    const response=await fetch(url.replace('/runs','/feedback'),{method:'POST',body:JSON.stringify(row),
      credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,signal:AbortSignal.timeout(6500)})
    if(!response.ok)return response.status>=500?'queued':''
    return (await response.json()).ok?'sent':''
  }
  async function idea(question,answer){
    const row={id:crypto.randomUUID(),question,answer},key=prefix+row.id
    let stored=false
    try{localStorage.setItem(key,JSON.stringify(row));stored=true}catch{}
    const status=await deliver(row).catch(()=>'queued')
    if(stored&&status!=='queued')localStorage.removeItem(key)
    return status==='queued'&&!stored?'':status
  }
  async function sync(){
    flush()
    try{
      for(const key of Object.keys(localStorage).filter(k=>k.startsWith(prefix))){
        const row=JSON.parse(localStorage.getItem(key))
        if(row&&await deliver(row)==='sent')localStorage.removeItem(key)
      }
    }catch{}
  }
  addEventListener('online',sync)
  return {flush:sync,idea,send(s,finished=false){
    if(!s.share||!s.id||location.protocol==='file:')return
    const row={id:s.id,name:s.person.name,start:s.start,finished}
    if(finished)Object.assign(row,{age:s.age,job:s.career,seconds:Math.floor(s.elapsed||0),net:net(s),cause:s.cause.split('|')[0]})
    try{
      const q=JSON.parse(localStorage.getItem('siam.queue')||'[]').filter(v=>v.id!==row.id)
      localStorage.setItem('siam.queue',JSON.stringify([...q.slice(-19),row]))
      flush().then(()=>setTimeout(flush,2400))
    }catch{}
  }}
})()
