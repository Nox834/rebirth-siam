const host='https://rebirth-siam-nox834.sleekart128.chatgpt.site'
const origins=[host,'https://nox834.github.io']
const play='https://nox834.github.io/rebirth-siam/'
const causes=['อุบัติเหตุ','สุขภาพทรุดโทรม','สิ้นอายุขัย']
const jobs=['','helper','sales','office','tech','accounts','chef','design','lead','own']
const integer=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max
function valid(row){
  const {id,name,start,finished,age,seconds,net,cause,job}=row
  return typeof id==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(id)
    &&typeof name==='string'&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,17}$/u.test(name)
    &&integer(start,1700000000000,Date.now()+86400000)&&typeof finished==='boolean'
    &&(!finished||(integer(age,1,100)&&integer(seconds,0,31536000)&&integer(net,-1e8,1e8)&&causes.includes(cause)&&jobs.includes(job)))
}
async function api(request,path,env){
  const origin=request.headers.get('origin')
  const headers={'cache-control':'no-store','vary':'Origin'}
  const send=(status,value={ok:false})=>Response.json(value,{status,headers})
  if(!['OPTIONS','POST'].includes(request.method))return send(405)
  if(!origins.includes(origin)&&!(origin==='null'&&path==='/api/feedback'))return send(403)
  headers['access-control-allow-origin']=origin
  if(request.method==='OPTIONS'){
    headers['access-control-allow-methods']='POST'
    headers['access-control-allow-headers']='X-Developer-Key, Content-Type'
    return new Response(null,{status:204,headers})
  }
  if(Number(request.headers.get('content-length'))>(path==='/api/feedback'?6500:1536))return send(413)
  if(path==='/api/report'||path==='/api/ideas'){
    if(!env.ADMIN_KEY||request.headers.get('x-developer-key')!==env.ADMIN_KEY)return send(401)
    const page=Number(new URL(request.url).searchParams.get('page')||0)
    if(!integer(page,0,100000))return send(400)
    const query=path==='/api/ideas'?'SELECT question,answer FROM feedback ORDER BY rowid':
      'SELECT name,start,finished,age,job,seconds,net,cause FROM runs ORDER BY start DESC,id'
    const {results}=await env.DB.prepare(query+' LIMIT 500 OFFSET ?').bind(page*500).all()
    return send(200,{results})
  }
  if(path==='/api/feedback'){
    const {id,question,answer}=await request.json().catch(()=>null)||{}
    const clean=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/.test(s)
    if(typeof id!=='string'||!/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(id)||!clean(question,1000)||!clean(answer,500))return send(400)
    await env.DB.prepare('INSERT INTO feedback (id,question,answer) VALUES (?,?,?) ON CONFLICT(id) DO NOTHING')
      .bind(id,question.trim(),answer.trim()).run()
    return send(200,{ok:true})
  }
  if(path!=='/api/runs')return send(404)
  const row=await request.json().catch(()=>null)
  if(!row||!valid(row))return send(400)
  const {id,name,start,finished,age,job,seconds,net,cause}=row
  // Retries may arrive in any order. Never reopen a completed life.
  await env.DB.prepare('INSERT INTO runs VALUES(?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET finished=1, age=excluded.age, job=excluded.job, seconds=excluded.seconds, net=excluded.net, cause=excluded.cause WHERE runs.finished=0 AND excluded.finished=1 AND runs.start=excluded.start AND runs.name=excluded.name')
    .bind(id,name,start,+finished,...(finished?[age,job,seconds,net,cause]:Array(5).fill(null))).run()
  return send(200,{ok:true})
}
export default {
  async fetch(request,env){
    const path=new URL(request.url).pathname
    if(path.startsWith('/api/'))return api(request,path,env)
    if(path==='/'||path==='/index.html')return Response.redirect(play,302)
    if(path==='/admin'||path==='/admin/')return Response.redirect(play+'admin/',302)
    // A visitor can still finish a device-local save on the old origin.
    const file=assets[path==='/previous'?'/index.html':path]
    if(!file||!['GET','HEAD'].includes(request.method))return new Response('Not found',{status:404})
    const [type,data]=file
    const bytes=request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0))
    return new Response(bytes,{headers:{
      'Content-Type':type,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',
      'Cache-Control':path.startsWith('/art/')?'public, max-age=3600':'no-cache',
      'Content-Security-Policy':"default-src 'self'; script-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
    }})
  }
}
