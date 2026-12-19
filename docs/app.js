const $=selector=>document.querySelector(selector)
const header=$('header'), main=$('main'), footer=$('footer'), dialog=$('dialog')
const get=(key,otherwise)=>{try{return JSON.parse(localStorage.getItem('siam.'+key))??otherwise}catch{return otherwise}}
const put=(key,data)=>{try{localStorage.setItem('siam.'+key,JSON.stringify(data));return true}catch{return false}}
let en=get('en',false), sound=get('sound',true), share=get('share',false)
const mix=get('mix',{music:48,effects:65})
const slots=['run','run2','run3']
let slot=Math.max(0,slots.indexOf(get('slot','run')))
function readSlot(i){
  const state=get(slots[i],null)
  if(!state?.person||!Array.isArray(state.history))return null
  state.property??=0
  return state
}
function slotPicker(){
  const cards=slots.map((key,i)=>{
    const life=readSlot(i),selected=slot===i
    const info=life?safe(life.person.name)+' · '+ageLabel(life.age):t('ว่าง|Empty')
    const detail=life?(life.phase==='end'?t('จบแล้ว|Completed'):t('กำลังเล่น|In progress'))+' · '+money(net(life)):t('เริ่มชีวิตใหม่ที่นี่|Available for a new life')
    return '<button data-do="slot:'+i+'" aria-pressed="'+selected+'" class="slot '+(selected?'selected':'')+'">'+
      '<b>'+(i+1)+'</b>'+(life?portrait(life):icon('book'))+'<span>'+info+small(detail)+'</small></span></button>'
  })
  return heading('Re:Birth Siam',t('เลือกช่องบันทึก|Choose a save slot'))+
    '<p>'+t('สลับช่องได้โดยเก็บชีวิตเดิมไว้ในเบราว์เซอร์นี้|Switch slots to keep separate lives in this browser.')+'</p>'+cards.join('')
}
let screen='menu',draft,s=readSlot(slot),lastTime=performance.now(),saveOK=true
const t=pair=>String(pair??'').split('|')[en?1:0]??pair
const safe=text=>String(text).replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const num=n=>n.toLocaleString('en-US')
const money=n=>'฿'+num(n)
const signed=n=>(n>0?'+':'')+num(n)
const iconPaths={
  full:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
  create:'M4 16 16 4l4 4L8 20H4zM13 7l4 4',
  random:'M4 4h16v16H4zM8 8h.3m7.7 0h.3M12 12h.3M8 16h.3m7.7 0h.3',
  resume:'M5 3v18l15-9z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3zM16 9l5 6m0-6-5 6',close:'M5 5l14 14M19 5 5 19',
  home:'M2 11 12 2l10 9M5 9v12h14V9m-9 12v-8h4v8',
  info:'M12 3a9 9 0 1 0 .01 0M12 11v6M12 7v.2',
  globe:'M12 2a10 10 0 1 0 .01 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',
  hp:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5z',
  joy:'M12 2a10 10 0 1 0 .01 0M8 14q4 6 8 0M9 9v1M15 9v1',
  ties:'M9 11a4 4 0 1 0-.01 0M2 21v-2c0-7 14-7 14 0v2M17 4q6 3 0 7M18 14q5 2 4 7',
  cash:'M3 6h18v14H3zM3 6l14-4v4m4 5h-7v5h7',trust:'M12 2 3 6q0 12 9 16 9-4 9-16zM8 12l3 3 5-6'
}
const icon=k=>k?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+iconPaths[k]+'"/></svg>':''
function button(id,label,style='',symbol='',attrs=''){
  return '<button class="'+style+'" data-do="'+id+'" '+attrs+'>'+icon(symbol)+t(label)+'</button>'
}
const tiny=(id,label,symbol)=>button(id,'','square',symbol,'aria-label="'+t(label)+'" title="'+t(label)+'"')
const row=(a,b,cls='line')=>'<div class="'+cls+'"><span>'+a+'</span><b>'+b+'</b></div>'
const small=a=>'<small>'+a+'</small>'
const heading=(tag,title)=>'<div class="eyebrow">'+tag+'</div><h2>'+title+'</h2>'
const badge=text=>'<span class="badge">'+text+'</span>'
const cashKeys=['cash','savings','loan','debt','property','net','pay']
const fmt=(key,value)=>cashKeys.includes(key)?money(value):num(value)
const effect=(key,n)=>'<span class="change '+((n>0)!==['loan','debt'].includes(key)?'gain':'loss')+'">'+t(labels[key])+' '+signed(n)+'</span>'
function changes(data){
  return '<div class="chips">'+Object.entries(data).filter(([k,n])=>labels[k]&&n).map(([k,n])=>effect(k,n)).join('')+'</div>'
}
function ageLabel(age){return age===0?t('แรกเกิด|Newborn'):t('อายุ |Age ')+age+t(' ปี|')}
function occupation(){
  if(s.flags.further&&!s.flags.graduate)return t(vocational(s)?'นักศึกษา ปวส.|Diploma student':'นักศึกษามหาวิทยาลัย|University student')
  if(s.age>=15&&s.age<18&&vocational(s))return t('นักเรียน ปวช.|Vocational student')
  if(s.retired)return t('เกษียณ|Retired')
  return s.job?t(jobs[s.job][0]):s.age<6?t('วัยเด็ก|Childhood'):s.age<18?t('นักเรียน|Student'):t('กำลังหางาน|Looking for work')
}
function toolbar(){
  const full=document.fullscreenEnabled&&screen==='menu'?tiny('full','เต็มจอ|Full screen','full'):''
  return '<nav>'+full+button('lang',en?'ไทย':'EN','tool','globe')+
    tiny('sound',sound?'ปิดเสียง|Mute':'เปิดเสียง|Enable sound',sound?'sound':'mute')+
    tiny('help','วิธีเล่น|How to play','info')+(screen==='menu'?'':tiny('home','เมนูหลัก|Main menu','home'))+'</nav>'
}
function hud(){
  const status=bars.slice(0,3).map(k=>'<div class="meter '+k+'">'+icon(k)+'<span>'+t(labels[k])+'</span><b>'+s[k]+'</b><i style="--level:'+s[k]+'%"></i></div>').join('')
  return '<div class="hud"><strong>'+ageLabel(s.age)+'</strong>'+status+
    '<div class="funds">'+icon('cash')+money(s.cash)+'</div>'+button('stats','สถานะ|Stats','stats','book')+'</div>'
}
function menu(){
  const canContinue=s&&s.phase!=='end'
  return '<section class="title"><div class="wordmark"><h1>Re<span>:</span>Birth<em>Siam</em></h1></div>'+
    '<h3>'+t('เกมจำลองชีวิตคนไทย|A Thai life simulation')+'</h3><div class="menu">'+
    button('create','สร้างตัวละครเอง|Create a character','gold','create')+
    button('random','สุ่มตัวละคร|Random life','teal','random')+
    button('resume',canContinue?'เล่นต่อ|Continue':s?'สรุปชีวิตล่าสุด|Last life':'เล่นต่อ|Continue','','resume',s?'':'disabled')+
    button('slots',t('ช่องบันทึก |Save slot ')+(slot+1)+' / 3','slots','book')+
    (s?small(safe(s.person.name)+'　'+ageLabel(s.age)+'　'+occupation()):'')+'</div></section>'
}
function privacy(){
  if(location.protocol==='file:')return t('เล่นบนเครื่องนี้ • บันทึกไว้ในเบราว์เซอร์|Local game • Saved in this browser')
  return '<label><input type="checkbox" id="share" '+(share?'checked':'')+'>'+t('แบ่งปันชื่อในเกมและผลการเล่นกับผู้พัฒนา|Share my in-game name and result with the developer')+'</label>'+button('privacy','รายละเอียด|Details','link')
}
function choices(field,values,current){
  return '<div class="picks">'+values.map((v,i)=>button(field+':'+i,v,current===i?'selected':'',null,'aria-pressed="'+(current===i)+'"')).join('')+'</div>'
}
function create(){
  const p=draft
  const group=(label,content)=>'<div class="field"><strong>'+t(label)+'</strong>'+content+'</div>'
  const profile=portrait({age:10,person:p,joy:70})+'<b>'+money(groups[p.tier][1])+'</b>'+small(t('เงินตั้งต้น|Starting cash'))
  const selected=Object.keys(traits).map(k=>{
    const [name,d]=traits[k],active=p.traits.includes(k)
    const detail=Object.entries(d).map(([key,n])=>t(labels[key])+' '+signed(n)).join(' · ')
    return button('trait:'+k,'','trait '+(active?'selected':''),null,'aria-pressed="'+active+'"').replace('</button>',t(name)+small(detail)+'</button>')
  }).join('')
  return '<section class="paper maker">'+heading(t('ก่อนเริ่มชีวิต|A new life'),t('สร้างตัวละคร|Create a character'))+
    '<div class="split"><div class="preview">'+profile+'</div><div class="fields">'+
    group('ชื่อในเกม|Nickname','<input id="nickname" autocomplete="off" maxlength="18" value="'+safe(p.name)+'" placeholder="'+t('ใช้ชื่อสมมติ|Use a fictional name')+'">')+
    group('เพศ|Gender',choices('gender',genders,p.gender))+
    group('บุคลิกภายนอก|Appearance',choices('look',looks,p.look))+
    group('ฐานะครอบครัว|Family means',choices('tier',groups.map(g=>g[0]),p.tier))+
    '</div></div><div class="subhead"><h3>'+t('นิสัย|Traits')+'</h3>'+small(t('เลือกได้หลายข้อ ทั้งข้อดีและข้อเสีย|Mix strengths and weaknesses'))+'</div>'+
    '<div class="traitGrid">'+selected+'</div><div class="actions">'+button('home','กลับ|Back')+
    '<span id="validation" role="status"></span>'+button('start','เริ่มชีวิต|Start life','gold','resume')+'</div></section>'
}
function birth(){
  const p=s.person
  return '<section class="paper birth">'+heading(t('แรกเกิด|Birth'),safe(p.name))+
    '<div class="split"><div class="preview">'+portrait(s)+'<b>'+t(labels.hp)+' '+s.hp+'/100</b>'+
    small(t(genders[p.gender]))+'</div><div class="fields">'+
    row(t('ฐานะครอบครัว|Family means'),t(groups[p.tier][0]))+row(t('เงินตั้งต้น|Starting cash'),money(s.cash))+
    row(t('รูปลักษณ์|Appearance'),t(looks[p.look]))+row(t('นิสัย|Traits'),p.traits.map(k=>t(traits[k][0])).join(', '))+
    '<p>'+t('ช่วงแรกคุณตัดสินใจแทนครอบครัว เงินและหนี้เป็นของที่บ้าน เมื่อโตขึ้นคุณจะรับช่วงดูแลเงินก้อนนี้เอง|Choose on behalf of your family at first. Household money and debts become yours to manage as you grow up.')+'</p></div></div>'+
    '<div class="actions">'+button('stats','ดูสถานะ|View stats','','book')+button('next','เริ่มตัดสินใจ|First decision','gold','resume')+'</div></section>'
}
const scenes={school:'โรงเรียน|School',town:'ริมคลอง|Canalside',shop:'ย่านการค้า|Market',home:'ที่บ้าน|Home',clinic:'โรงพยาบาล|Hospital',office:'ที่ทำงาน|Work',civic:'ชุมชน|Community',park:'สวนสาธารณะ|Park',city:'ในเมือง|City'}
function situation(){
  const c=s.card
  let note=''
  if(c.job){
    const lines=Object.entries(c.req).map(([k,n])=>t(labels[k])+' '+s[k]+'/'+n)
    note=row(money(jobs[c.job][1])+t(' ต่อเดือน| / month'),lines.join(' · ')||t('ไม่จำกัดวุฒิ|No prerequisites'),'notice')
  }else if(c.amounts){
    const [bank,other,total]=c.amounts
    note=row(t('ดอกเบี้ยงวดนี้ |Interest ')+money(bank+other),t('รวม |Total ')+money(total),'notice')
  }else if(s.finance>0&&c.options.some(o=>o[1].loan>0)){
    note=small(t('หากกู้ ดอกเบี้ยงวดแรก |First interest payment ')+money(Math.round(c.options.find(o=>o[1].loan>0)[1].loan*.05)))
  }
  const buttons=c.options.map(([title,d],i)=>{
    const costs=d.cash<0?-((c.linked?s.cash:budget(s).available)+d.cash):0
    const warning=costs>s.savings?small(t(s.age<18?'ที่บ้านต้องยืมนอกระบบ |Family borrows ':'เงินไม่พอ จะกู้ส่วนขาด |Shortfall loan ')+money(costs-s.savings)):costs>0?small(t('ใช้เงินออม |From savings ')+money(costs)):''
    const payoff=d.repay!==undefined?small(t('เหลือหนี้ |Debt left ')+money(c.amounts[2]-d.repay)):''
    const price=d.cash<0?small(t('จ่าย |Cost ')+money(-d.cash)):''
    return '<button class="choice" data-do="choose:'+i+'"><b>'+t(i?'ข|B':'ก|A')+'</b><div>'+t(title)+price+payoff+warning+'</div></button>'
  }).join('')
  const feedback=!acceptsIdea(c)?'':c.suggested?small(t('เลือก ก หรือ ข เพื่อไปต่อ|Choose A or B to continue.')):
    button('idea','ฉันมีทางเลือกอื่น|I have another idea','link idea','create')
  return badge(t(scenes[c.scene]))+'<h2>'+t(c.title)+'</h2><p>'+t(c.text)+'</p>'+note+'<div class="options">'+buttons+'</div>'+feedback
}
function result(){
  const h=s.history.at(-1)
  const detail=h.lines.map(([k,n])=>row(t(k),signed(n))).join('')
  return badge(t('ผลจากการเลือก|Outcome'))+'<h2>'+t(h.choice)+'</h2><p>'+t(h.reason)+'</p>'+
    changes(h.diff)+'<div class="outcome">'+(detail?'<details><summary>'+t('ดูรายการเงิน|Cash breakdown')+'</summary>'+detail+'</details>':'')+
    (h.wear?small(t('พลังกายตามวัย −|Age cost −')+h.wear+(h.stress?t(' และความเครียด −3| and stress −3'):'')):'')+'</div>'+
    '<div class="actions">'+button('history','เส้นทางชีวิต|Life path','','history')+
    button('next',s.cause?'ดูสรุปชีวิต|See life summary':'ไปต่อ|Continue','gold','resume')+'</div>'
}
function education(){
  const f=s.flags
  const list=[f.local?'ประถมใกล้บ้าน|Local primary':f.private?'ประถมเอกชน|Private primary':f.municipal?'ประถมเทศบาล|Municipal primary':'',
    f.district?'มัธยมขยายโอกาส|Local secondary':f.province?'โรงเรียนประจำจังหวัด|Provincial school':'',
    f.accounting?'ปวช. บัญชี|Accounting certificate':f.electric?'ปวช. ไฟฟ้ากำลัง|Electrical certificate':f.science?'ม.ปลาย วิทย์–คณิต|Science and maths':f.language?'ม.ปลาย ศิลป์–ภาษา|Languages':'',
    !f.further?'':f.vocational?'ปวส.|Higher diploma':f.science?'มหาวิทยาลัย เทคโนโลยีสารสนเทศ|University, IT':'มหาวิทยาลัย สื่อสารการตลาด|University, marketing communications']
  return list.filter(Boolean).map(t).join(' · ')
}
function stats(end=false){
  const p=s.person, financial=['cash','savings',...(s.property?['property']:[]),'debt','loan'], values=arr=>arr.map(k=>row(t(labels[k]),fmt(k,s[k]))).join('')
  const role=end&&s.career?t(jobs[s.career][0]):occupation()
  const family=t(['โสด|Single','มีคู่|Dating','แต่งงาน|Married'][s.relationship])+(s.children?t(' มีลูก| · Parent'):'')
  return heading(ageLabel(s.age)+'　'+safe(p.name),t(end?'สรุปชีวิต|Life summary':'สถานะตัวละคร|Character status'))+
    (end?'<p class="cause">'+t(s.cause)+' · '+s.history.filter(h=>h.id!=='skipped').length+t(' การตัดสินใจ| choices')+'</p>':'')+
    '<div class="summary"><div class="preview">'+portrait(s)+'<b>'+role+'</b>'+small(t(groups[p.tier][0])+' · '+family)+'</div>'+
    '<div><h3>'+t('การเงิน|Money')+'</h3>'+values(financial)+row(t(labels.net),money(net(s)),'total')+
    (!end?row(t(labels.pay),money(s.pay)):'')+'</div><div><h3>'+t('สถานะและทักษะ|Life & skills')+'</h3>'+values([...bars,'skill','finance','side'])+'</div></div>'+
    (education()?'<p class="traits">'+education()+'</p>':'')+
    '<p class="traits">'+[t(genders[p.gender]),t(looks[p.look]),...p.traits.map(k=>t(traits[k][0]))].join(' · ')+'</p>'+
    '<div class="actions">'+button('history','ประวัติการตัดสินใจ|Decisions','','history')+(end?button('home','กลับเมนูหลัก|Menu','gold','home'):button('close','กลับ|Back','gold'))+'</div>'
}
function historyView(){
  return heading(safe(s.person.name),t('เส้นทางชีวิต|Life path'))+'<div class="log">'+
    s.history.slice().reverse().map(h=>'<article><b>'+ageLabel(h.age)+'</b><div><strong>'+t(h.title)+'</strong><p>'+t(h.choice)+' · '+t(h.reason)+'</p>'+changes(h.diff)+'</div></article>').join('')+
    '<article><b>'+t('แรกเกิด|Birth')+'</b>'+t(groups[s.person.tier][0])+' · '+money(groups[s.person.tier][1])+'</article></div>'
}
function soundSettings(){
  const volume=(id,title)=>'<label>'+t(title)+'<input type="range" min="0" max="100" data-volume="'+id+
    '" value="'+mix[id]+'"><output>'+mix[id]+'%</output></label>'
  return '<div class="mix"><h3>'+t('ปรับเสียง|Sound settings')+'</h3>'+
    volume('music','ดนตรี|Music')+volume('effects','เอฟเฟกต์|Effects')+
    (sound?'':small(t('ปิดเสียงอยู่ เปิดได้ที่ไอคอนลำโพง|Muted. Tap the speaker icon to enable audio.')))+'</div>'
}
function ideaForm(){
  const c=s.card
  return heading(t('เสนอทางเลือก|Another idea'),t(c.title))+'<p>'+t(c.text)+'</p>'+
    '<label for="answer">'+t('คุณจะทำอย่างไรในสถานการณ์นี้|What would you do?')+'</label>'+
    '<textarea autofocus id="answer" rows="4" maxlength="500" required></textarea>'+
    small(t('ส่งเฉพาะคำถามและคำตอบให้ผู้พัฒนา กรุณาอย่าใส่ชื่อหรือข้อมูลส่วนตัว หากออฟไลน์จะเก็บในเครื่องเพื่อส่งเมื่อเชื่อมต่ออีกครั้ง|Only the question and answer go to the developer. Omit personal details. Offline replies are saved on this device for retry.'))+
    '<p>'+t(c.key?'ข้อนี้มีผลต่อเส้นทางชีวิต หลังส่งให้เลือก ก หรือ ข อีกครั้ง|This decision sets your path. Choose A or B after sending.':'ส่งแล้วข้ามข้อนี้ ค่าสถานะ เงินและหนี้จะคงเดิม|Sending skips this question without changing stats, cash or debt.')+'</p>'+
    '<output role="status" id="error"></output><div class="actions">'+button('close','ยกเลิก|Cancel')+button('sendIdea',c.key?'ส่งแล้วกลับไปเลือก|Send and return':'ส่งแล้วข้าม|Send and skip','gold')+'</div>'
}
let message=''
async function submitIdea(){
  const c=s.card, input=$('#answer'), answer=input.value.trim()
  if(!answer){input.focus();$('#error').textContent=t('กรุณาพิมพ์คำตอบก่อนส่ง|Enter a response first.');return}
  const send=$('[data-do="sendIdea"]')
  if(send.disabled)return
  send.disabled=true
  const status=await records.idea(t(c.title)+' — '+t(c.text),answer)
  if(!status){
    send.disabled=false
    $('#error').textContent=t('ยังส่งไม่ได้ ลองอีกครั้งหรือกลับไปเลือกข้อเดิม|Could not send. Retry or return to the question.')
    return
  }
  dialog.close()
  message=status==='sent'?'ส่งคำตอบแล้ว|Suggestion sent':'รอส่งคำตอบเมื่อเชื่อมต่อ|Saved for retry'
  suggest(s);save();music.cue('next')
  if(s.phase==='end')records.send(s,true)
  draw();window.scrollTo(0,0)
}
function modal(id){
  const content={
    idea:ideaForm,stats:()=>stats(),history:historyView,slots:slotPicker,
    replace:()=>heading(t('เริ่มใหม่|New life'),t('เริ่มชีวิตใหม่แทนรอบเดิมหรือไม่?|Replace your current life?'))+'<p>'+t('ความคืบหน้ารอบนี้จะถูกแทนที่|Your current save will be replaced.')+'</p><div class="actions">'+button('close','ยกเลิก|Cancel')+button('confirm','เริ่มชีวิตใหม่|Start over','gold')+'</div>',
    help:()=>heading('Re:Birth Siam',t('วิธีเล่น|How to play'))+soundSettings()+[
      'สร้างตัวละครหรือกดสุ่มเพื่อเริ่มทันที ตัวละครจะข้ามปีไปยังเหตุการณ์สำคัญ|Create a character or randomise to begin. Time skips between significant events.',
      'กด ก หรือ ข แล้วอ่านผลก่อนกดไปต่อ ปุ่มแสดงค่าใช้จ่ายที่รู้ล่วงหน้า ข้อทั่วไปกด “ฉันมีทางเลือกอื่น” เพื่อส่งคำตอบแล้วข้ามได้ ข้อสำคัญต้องเลือกต่อ สมัครงานและจ่ายหนี้มีสองตัวเลือกเท่านั้น|Choose A or B and read the outcome. Known costs appear upfront. Suggest an alternative to skip ordinary questions. Key choices still require A or B. Jobs and repayments have only two choices.',
      'งานปรากฏเป็นเหตุการณ์ เลือกสมัครหรือรอได้ รายรับและค่าครองชีพคิดงวดเดียวต่อเหตุการณ์หลัก เงินไม่พอจะถอนเงินออมก่อนแล้วกู้ส่วนขาด|Jobs appear as offers. Apply or wait. Only the main decision settles a budget. A shortfall uses savings first, then informal debt.',
      'พลังกายลดตามวัยและลดเพิ่มเมื่อความสุขต่ำกว่า 25 พักผ่อนช่วยฟื้นแรง เกมจบเมื่อพลังกายหมด เกิดอุบัติเหตุร้ายแรง หรือสิ้นอายุขัย|Health declines with age and faster below 25 happiness. Rest restores health. Life ends through ill health, a rare accident or natural causes.',
      'บันทึกอัตโนมัติในเบราว์เซอร์นี้ เลือกด้วยปุ่ม 1 หรือ 2 กด Enter หลังอ่านผล ตัวเลขทั้งหมดเป็นค่าจำลอง|Progress saves in this browser. Use 1 or 2 to choose and Enter after results. All values are simulated.'
    ].map(v=>'<p>'+t(v)+'</p>').join(''),
    privacy:()=>heading('Re:Birth Siam',t('ข้อมูลการเล่น|Play data'))+'<p>'+t('ใช้ชื่อสมมติเท่านั้น หากเลือกแบ่งปัน ผู้พัฒนาจะได้รับชื่อในเกม รหัสรอบสุ่ม เวลาเริ่ม ระยะเวลาเล่น และผลจบ ได้แก่ อายุ อาชีพสุดท้าย ทรัพย์สินสุทธิ และสาเหตุจบชีวิต เพื่อดูสถิติการใช้งาน ไม่มีตารางอันดับสาธารณะ|Use a fictional name. If you opt in, the developer receives your game name, random run ID, start time, active play time, final age, occupation, net worth and ending for usage statistics. No public ranking.')+'</p><p>'+t('ปิดการแบ่งปันก่อนเริ่มชีวิตได้โดยไม่กระทบเกม ข้อมูลสำหรับเล่นต่ออยู่บนเครื่องของคุณ|Turn sharing off before starting a life without affecting play. Saved games stay on your device.')+'</p>'
  }
  dialog.innerHTML=tiny('close','ปิด|Close','close')+content[id]()
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function track(){
  const now=performance.now()
  if(s&&screen==='play'&&s.phase!=='end'&&!document.hidden)s.elapsed=(s.elapsed||0)+(now-lastTime)/1000
  lastTime=now
}
function save(){
  saveOK=put(slots[slot],s)
}
function draw(){
  document.documentElement.lang=en?'en':'th'
  const phase=screen==='play'?s.phase:screen, inRound=['event','result'].includes(phase)
  music.soft(phase==='end'||phase==='birth'||(inRound&&s.retired))
  document.body.dataset.screen=phase
  $('#scenery').className=inRound?s.card.scene:phase==='birth'?'clinic':phase==='create'?'home':'town'
  header.innerHTML=(inRound?hud():'<div class="brand"><img alt="" src="art/lotus.svg">'+(phase==='menu'?'':'Re:Birth Siam')+'</div>')+toolbar()
  main.innerHTML=phase==='menu'?menu():phase==='create'?create():phase==='birth'?birth():phase==='end'?'<section class="paper">'+stats(true)+'</section>':
    '<div class="stage"><section class="paper event">'+(phase==='event'?situation():result())+'</section><div class="actor">'+portrait(s)+'<div>'+safe(s.person.name)+' · '+occupation()+'</div></div></div>'
  footer.innerHTML=message?'<span role="status">'+t(message)+'</span>':screen==='menu'?privacy():screen==='play'?small(saveOK?t('บันทึกอัตโนมัติในเครื่อง|Saved on this device'):t('เบราว์เซอร์ไม่อนุญาตให้บันทึก|Device storage unavailable')):''
}
let pending
function begin(p){
  draft=p
  if(s){pending=p;return modal('replace')}
  start(p)
}
function start(p){
  s=initial(p)
  s.share=share;s.id=crypto.randomUUID?.()||''
  screen='play';save();records.send(s);music.cue('start');draw()
}
function outcomeSound(){
  const d=s.history.at(-1).diff
  if(s.cause||d.hp<=-10||d.joy<=-8||d.trust<=-10)return 'loss'
  if(d.pay>0||d.hp>3||d.skill>0||d.joy>5)return 'gain'
  return 'choose'
}
dialog.addEventListener('cancel',e=>{if($('#answer')&&$('[data-do="sendIdea"]').disabled)e.preventDefault()})
function action(id){
  if(dialog.open&&$('#answer')&&$('[data-do="sendIdea"]').disabled)return
  if(id==='sendIdea')return submitIdea()
  message=''
  const [kind,key]=id.split(':')
  const i=Number(key)
  track()
  if(id==='sound'){sound=!sound;put('sound',sound)}
  music.play(sound,mix)
  if(!['choose','next','confirm','start','random'].includes(kind))music.cue(kind)
  if(['help','privacy','stats','history','slots','idea'].includes(id))return modal(id)
  if(dialog.open)dialog.close()
  switch(kind){
    case 'close':return
    case 'full':
      if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
      else document.documentElement.requestFullscreen().catch(()=>{})
      return
    case 'slot':
      slot=i;put('slot',slots[i]);s=readSlot(i)
      if(s)screen='play'
      break
    case 'confirm':return start(pending)
    case 'home':if(screen==='play')save();screen='menu';break
    case 'create':draft={name:'',gender:2,look:1,tier:2,traits:[]};screen='create';break
    case 'random':return begin(randomPerson())
    case 'gender':case 'look':case 'tier':draft[kind]=i;break
    case 'trait':draft.traits=draft.traits.includes(key)?draft.traits.filter(x=>x!==key):[...draft.traits,key];break
    case 'lang':en=!en;put('en',en);break
    case 'start':{
      draft.name=draft.name.trim()
      if(!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._-]{0,17}$/u.test(draft.name)||!draft.traits.length){
        $('#validation').textContent=t('ใส่ชื่อและเลือกนิสัยอย่างน้อย 1 ข้อ|Enter a name and choose at least one trait')
        return
      }
      return begin(draft)
    }
    case 'resume':if(s)screen='play';break
    case 'choose':
      if(s.phase!=='event')return
      resolve(s,i);save();music.cue(outcomeSound())
      if(s.cause)records.send(s,true)
      break
    case 'next':
      if(!['birth','result'].includes(s.phase))return
      advance(s);save()
      music.cue(s.phase==='end'?'end':s.card.job?'offer':'next')
      break
  }
  draw()
  if(!['gender','look','tier','trait'].includes(kind))window.scrollTo(0,0)
  else document.querySelector('[data-do="'+id+'"]')?.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
  const btn=e.target.closest('[data-do]')
  if(btn&&!btn.disabled&&e.detail<2)action(btn.dataset.do)
})
document.addEventListener('input',e=>{
  const volume=e.target.dataset.volume
  if(volume){
    mix[volume]=e.target.valueAsNumber
    e.target.nextElementSibling.textContent=mix[volume]+'%'
    put('mix',mix);music.play(sound,mix)
  }
  if(e.target.id==='answer')$('#error').textContent=''
  if(e.target.id==='nickname')draft.name=e.target.value
  if(e.target.id==='share'){share=e.target.checked;put('share',share)}
})
document.addEventListener('keydown',e=>{
  if(dialog.open||screen!=='play'||e.repeat||e.ctrlKey||e.altKey)return
  if(s.phase==='event'&&['1','2'].includes(e.key))action('choose:'+(Number(e.key)-1))
  if(e.key==='Enter'&&document.activeElement===document.body&&['birth','result'].includes(s.phase))action('next')
})
document.addEventListener('change',e=>{if(e.target.dataset.volume==='effects')music.cue('choose')})
document.addEventListener('visibilitychange',()=>{
  lastTime=performance.now()
  if(document.hidden&&screen==='play')save()
  if(document.hidden||navigator.userActivation?.hasBeenActive)music.play(sound,mix)
})
window.addEventListener('pagehide',()=>{if(screen==='play'){track();save()}})
draw()
records.flush()
if(location.hostname==='nox834.github.io'&&'serviceWorker' in navigator)
  navigator.serviceWorker.register('./sw.js').catch(()=>{})
