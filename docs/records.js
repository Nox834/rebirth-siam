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
  addEventListener('online',flush)
  return {flush,send(s,finished=false){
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
