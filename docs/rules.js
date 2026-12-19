// A year jump is narrative time. Only one representative household budget
// is settled per decision, never multiplied by the number of years skipped.
const groups = [
  ['ขัดสน|Struggling', 0], ['รายได้น้อย|Low income', 1000],
  ['ปานกลาง|Middle income', 3000], ['มีฐานะ|Comfortable', 10000], ['มั่งคั่ง|Wealthy', 30000]
]
const traits = {
  prudent:['รอบคอบ|Careful',{finance:1}], outgoing:['ชอบเข้าสังคม|Outgoing',{ties:15}],
  sunny:['มองโลกในแง่ดี|Optimistic',{joy:10}], active:['กระตือรือร้น|Energetic',{hp:10}],
  curious:['ใฝ่รู้|Curious',{skill:1}], shy:['ขี้อาย|Shy',{ties:-10}],
  anxious:['คิดมาก|Anxious',{joy:-10}], impulsive:['ใจร้อน|Impulsive',{joy:4,trust:-8}],
  restless:['นอนดึก|Night owl',{hp:-10,side:1}], generous:['ใจดี|Generous',{ties:8,joy:4}]
}
const looks=['เรียบง่าย|Understated','ดูดี|Polished','โดดเด่น|Striking']
const genders=['ชาย|Male','หญิง|Female','ไม่ระบุ|Unspecified']
const labels={
  hp:'พลังกาย|Health',joy:'ความสุข|Happiness',ties:'สายสัมพันธ์|Connections',trust:'ความน่าเชื่อถือ|Trust',
  cash:'เงินสด|Cash',savings:'เงินออม|Savings',debt:'หนี้ในระบบ|Bank debt',loan:'หนี้นอกระบบ|Informal debt',
  skill:'วิชาชีพ|Career skill',finance:'การเงิน|Finance',side:'งานเสริม|Side jobs',
  pay:'รายได้ต่อเดือน|Monthly pay',property:'มูลค่าบ้าน|Home value',net:'ทรัพย์สินสุทธิ|Net worth'
}
// Position, salary, minimum requirements, uniform
const jobs={
  helper:['ผู้ช่วยร้านค้า|Store assistant',12500,{},'shop'],
  sales:['พนักงานขาย|Sales associate',13000,{ties:30},'shop'],
  office:['ผู้ช่วยสำนักงาน|Office assistant',15000,{skill:1},'office'],
  tech:['ช่างเทคนิค|Technician',17000,{skill:2},'tech'],
  accounts:['เจ้าหน้าที่บัญชี|Accountant',18000,{skill:3,finance:1},'office'],
  chef:['หัวหน้าครัว|Head chef',21000,{side:2,skill:2},'shop'],
  design:['นักออกแบบ|Designer',24000,{skill:4,trust:45},'tech'],
  lead:['ผู้จัดการทีม|Team manager',32000,{ties:50,skill:4,trust:55},'office'],
  own:['เจ้าของกิจการ|Business owner',36000,{side:3,finance:2,ties:35},'shop']
}
const bars=['hp','joy','ties','trust']
const pick=(xs,r=Math.random)=>xs[Math.floor(r()*xs.length)]
const net=s=>s.cash+s.savings+(s.property||0)-s.debt-s.loan
const eligible=(s,id)=>Object.entries(jobs[id][2]).every(([key,n])=>s[key]>=n)
const nicknames=['ภู','อิง','ดาว','ปัน','ต้น','มุก','ฟ้า','ข้าว','มิน','แชมป์','ฝน','พลอย','ฟิล์ม','ณัฐ','นัท','เนย','เก้า','บีม','ไผ่','ออม','วิน','ดิว','แป้ง','ทะเล','ใบชา']
function randomPerson(r=Math.random){
  const pool=Object.keys(traits), chosen=[]
  for(let i=0,n=1+Math.floor(r()*4);i<n;i++)chosen.push(pool.splice(Math.floor(r()*pool.length),1)[0])
  return {name:pick(nicknames,r),gender:pick([0,1,2],r),look:pick([0,1,2],r),tier:pick([0,1,2,3,4],r),traits:chosen}
}
function initial(person,r=Math.random){
  const s={person,age:0,cash:groups[person.tier][1],savings:0,property:0,debt:0,loan:0,job:'',career:'',pay:0,
    hp:70+Math.floor(r()*21),joy:65,ties:20,trust:50,skill:0,finance:0,side:0,
    relationship:0,children:0,retired:false,flags:{},history:[],cause:'',phase:'birth',start:Date.now()}
  for(const t of person.traits)for(const [key,n] of Object.entries(traits[t][1]))s[key]+=n
  return s
}
const vacancies={
  helper:'ร้านวัสดุใกล้บ้านต้องการคนรับของกับจัดชั้น ทำงานหกวันต่อสัปดาห์|A local hardware store needs stock and shelf help six days a week.',
  sales:'ห้างในเมืองเปิดบูธเครื่องใช้ไฟฟ้า มีเป้ายอดขายและต้องเข้ากะเสาร์อาทิตย์|An appliance kiosk has sales targets and weekend shifts.',
  office:'บริษัทขนส่งให้ตรวจใบส่งของกับรับโทรศัพท์ ต้องอยู่ปิดยอดวันสิ้นเดือน|A courier firm needs someone to check deliveries, take calls and stay late at month end.',
  tech:'โรงงานในนิคมรับคนดูแลเครื่องจักร มีรถรับส่งแต่สลับกะกลางคืนทุกสัปดาห์|An industrial plant provides a shuttle for maintenance staff on rotating night shifts.',
  accounts:'สำนักงานบัญชีรับคนคีย์บิลให้ร้านค้า ช่วงยื่นงบต้องตามเอกสารถึงร้าน|A bookkeeping firm needs invoice entry and visits to clients at closing time.',
  chef:'ศูนย์อาหารให้คุมครัวและต้นทุนวัตถุดิบ ต้องเข้าตลาดตั้งแต่ตีห้า|A food court needs a kitchen lead to manage supplies and shop at five in the morning.',
  design:'สตูดิโอรับทำสื่อให้ร้านออนไลน์ ทำงานจากบ้านได้แต่ต้องรับแก้งานช่วงแคมเปญ|A studio offers remote design work with late revisions during sales campaigns.',
  lead:'บริษัทกระจายสินค้าให้จัดกะและรับผิดชอบยอดของทั้งทีม สาขาอยู่ไกลบ้าน|A distributor needs a shift manager responsible for team targets at a distant branch.'
}
function offer(s,r){
  const open=Object.keys(jobs).filter(id=>eligible(s,id)&&jobs[id][1]>s.pay)
  if(!open.length)return
  const f=s.flags, target=f.electric?'tech':f.accounting?'accounts':f.language?(f.graduate&&eligible(s,'design')?'design':s.ties>=30?'sales':'office'):f.science?(f.graduate?'tech':'office'):''
  const job=!s.career&&!s.history.some(h=>h.event==='job')&&open.includes(target)?target:pick(open.slice(-3),r)
  const [name,pay,req]=jobs[job]
  const title=name.split('|'), own=job==='own'
  return {id:'job',job,req,scene:own?'shop':'office',
    title:own?'เปิดกิจการของตัวเอง|Go independent':'เปิดรับสมัครงาน|Job opening',
    text:own?'งานเสริมเริ่มมีลูกค้าประจำ คุณพร้อมขยับมาทำเต็มตัวแล้วหรือยัง?|Your side business has regular customers. Ready to run it full time?':
      'ตำแหน่ง'+title[0]+' • '+vacancies[job].split('|')[0]+' สนใจยื่นใบสมัครไหม?|'+title[1]+' • '+vacancies[job].split('|')[1]+' Apply?',
    options:[
      [own?'เริ่มทำเต็มตัว|Open the business':'สมัครตำแหน่งนี้|Apply for the job',{job,pay},
        own?'คุณเริ่มดูแลกิจการเอง รายได้ใหม่เริ่มงวดหน้า|You take charge of the business. Your new income starts next round.':'สมัครผ่านแล้ว รายได้ใหม่จะเริ่มในงวดหน้า|Application accepted. Your new pay starts next round.'],
      ['รอโอกาสอื่น|Wait for another offer',{joy:2},'คุณยังมีเวลาเลือกทางที่เหมาะกับตัวเอง|You have time to look for a better fit.']
    ]}
}
function interest(s){return [Math.round(s.debt*.01),Math.round(s.loan*.05)]}
function budget(s){
  const income=s.retired?2500:s.pay
  const cost=s.job?10500+s.children*1400-(s.property?1500:0):s.retired?2000:0
  return {income,cost,available:s.cash+income-cost}
}
function payment(s){
  const [a,b]=interest(s), total=s.debt+s.loan+a+b
  const max=Math.min(total,budget(s).available,Math.max(2000,Math.ceil(total*.5)))
  const option=amount=>[amount?'ชำระ '+amount.toLocaleString('en-US')+' บาท|Pay ฿'+amount.toLocaleString('en-US'):'ขอเลื่อนจ่าย|Defer payment',
    {repay:amount},amount?'ตัดหนี้นอกระบบก่อน ยอดที่เหลือจึงไปลดหนี้ในระบบ|Payment goes to informal debt first, then bank debt.':'ยอดค้างยังอยู่และอาจมีดอกเบี้ยในงวดหน้า|Your balance carries over and can accrue interest.']
  return {id:'payment',scene:'home',title:'ถึงงวดชำระหนี้|Payment due',amounts:[a,b,total],
    text:'ดอกเบี้ยจำลองงวดนี้ 1% สำหรับหนี้ในระบบ และ 5% สำหรับหนี้นอกระบบ คุณจะจ่ายเท่าไร?|Interest this round is 1% on bank debt and 5% on informal debt. How much will you pay?',
    options:[max?option(max):['รับงานแลกค่าผ่อน|Take a shift to repay',{cash:1000,repay:Math.min(1000,total),hp:-6},'ใช้รายได้จากกะพิเศษชำระหนี้|You put the extra shift’s pay toward debt.'],option(max>1000?1000:0)]}
}
function nextEvent(s,r=Math.random){
  const past=new Set(s.history.map(h=>h.event))
  const gap=id=>s.history.length-1-s.history.findLastIndex(h=>h.id===id)
  const adult=s.age>=18&&!s.retired&&(!s.flags.further||s.flags.graduate)
  const valid=e=>!(s.age<18&&e.min===10)&&s.age>=e.min&&s.age<=e.max&&(!e.when||e.when(s))
  const pool=events.filter(e=>!past.has(e.id)&&valid(e)&&!(s.flags.further&&!s.flags.graduate&&['date','photo','intern','layoff','license','referral'].includes(e.id)))
  const follow=pool.find(e=>e.follow&&s.flags[e.follow])
  if(follow)return follow
  if(adult&&!s.history.some(h=>h.event==='job'))return offer(s,r)
  if(s.age>=18&&s.debt+s.loan>0&&gap('payment')>=3)return payment(s)
  if(adult&&gap('job')>=(s.job?5:3)){
    const job=offer(s,r)
    if(job)return job
  }
  const civic=pool.filter(e=>['vote','road','gray','tender','scam','invest','deposit','paygap'].includes(e.id))
  if(civic.length&&s.age>=25&&!s.history.some(h=>h.social&&s.age-h.age<12))return pick(civic,r)
  const family=pool.filter(e=>e.family)
  if(family.length&&gap('family')>=3&&r()<.58)return pick(family,r)
  const weighted=pool.flatMap(e=>Array(e.weight?e.weight(s):1).fill(e))
  return pick(weighted.length?weighted:events.filter(e=>e.repeat&&gap(e.id)>1&&valid(e)),r)
}
// Later milestones cannot displace a decision still in progress.
function milestone(s){
  const f=s.flags
  if(s.age===0)return 'birthCare'
  if(s.age===3)return 'preschool'
  if(s.age===6)return 'primary'
  if(s.age===12)return 'secondary'
  if(s.age===15)return 'track'
  if(s.age===17)return f.vocational?'placement':f.academic?'examPlan':''
  if(s.age===18&&(f.academic||f.vocational))return 'afterSchool'
  if(f.further&&!f.graduate&&s.age===(f.vocational?20:22))return 'finish'
  if(s.age===21&&s.person.gender===0&&(!f.further||f.graduate))return 'service'
  if(s.age===23)return f.grandma?'returnCare':f.parent?'returnParent':''
  if(s.age===60)return 'retire'
  if(s.age===72)return 'later'
}
function advance(s,r=Math.random){
  if(s.cause){s.phase='end';return}
  const linked=!!s.next
  if(!linked&&s.phase!=='birth'){
    const stop=[3,6,9,12,14,15,16,17,18,19,20,21,22,23,60,72,95].find(n=>n>s.age)
    s.age=s.age<23?stop:Math.min(stop||s.age+1,s.age+2+Math.floor(r()*3))
  }
  if(s.age>=60&&!s.retired){s.retired=true;s.job='';s.pay=0}
  const id=s.next||milestone(s)
  const {weight,when,...card}=paths[id]||events.find(e=>e.id===id)||nextEvent(s,r)
  delete s.next
  const value=v=>typeof v==='function'?v(s):v
  s.card={...card,linked,text:value(card.text),options:card.options.map(o=>o.map(value))}
  s.phase='event'
}
const acceptsIdea=c=>!['job','payment'].includes(c.id)
function suggest(s,r=Math.random){
  if(s.phase!=='event'||!acceptsIdea(s.card)||s.card.suggested)return
  s.card.suggested=true
  if(s.card.key)return
  s.history.push({event:s.card.id,id:'skipped',age:s.age,title:s.card.title,
    choice:'ข้ามเหตุการณ์|Skipped',reason:'ส่งทางเลือกของตัวเอง ไม่มีผลต่อสถานะ|Suggested another option. No change to stats.',diff:{},net:net(s)})
  if(s.age>=95)s.cause='สิ้นอายุขัย|Natural causes'
  advance(s,r)
}
function resolve(s,index,r=Math.random){
  if(s.phase!=='event'||(index!==0&&index!==1))return
  const {id,title,options,family}=s.card
  const [choice,delta,reason]=options[index], before={...s,net:net(s)}
  const lines=[], post=(text,n)=>{s.cash+=n;lines.push([text,n])}
  const {income,cost}=s.card.linked?{income:0,cost:0}:budget(s)
  if(income)post(s.retired?'รายรับหลังเกษียณ|Retirement income':s.job==='own'?'รายได้กิจการ|Business income':'เงินเดือน|Pay',income)
  if(cost)post('ค่าครองชีพ|Living costs',-cost)
  if(delta.cash)post('จากทางเลือก|Choice',delta.cash)
  for(const k of [...bars,'skill','finance','side','savings','property','debt','loan','children'])s[k]+=delta[k]||0
  if(delta.repay!==undefined){
    const [a,b]=interest(s)
    s.debt+=a;s.loan+=b
    const paid=Math.max(0,Math.min(s.cash,s.debt+s.loan,delta.repay)), informal=Math.min(s.loan,paid)
    s.loan-=informal;s.debt-=paid-informal
    if(paid)post('ชำระหนี้|Repayment',-paid)
  }
  if(s.cash<0){
    const withdraw=Math.min(s.savings,-s.cash)
    if(withdraw){s.savings-=withdraw;post('ถอนเงินออม|Savings used',withdraw)}
    if(s.cash<0){s.loan-=s.cash;post(s.age<18?'ครอบครัวยืมนอกระบบ|Family loan':'กู้ชดเชยส่วนขาด|Emergency loan',-s.cash);s.joy-=5}
  }
  if('job' in delta){s.job=delta.job;if(s.job)s.career=s.job}
  if('pay' in delta)s.pay=delta.pay
  if('relationship' in delta)s.relationship=delta.relationship
  if(delta.flag)s.flags[delta.flag]=true
  if(delta.clear)delete s.flags[delta.clear]
  s.next=delta.next||events.find(e=>e.follow&&e.follow===delta.flag)?.id
  if(id==='job'&&s.job&&s.job!=='own'&&!s.flags.onboarded){
    s.flags.onboarded=true;s.next='probation'
  }
  if(id==='probation'&&s.flags.intro)s.next='returnFavor'
  const wear=s.card.linked||!s.age?0:s.age>=75?9:s.age>=60?5:s.age>=40?3:1
  const stress=wear&&s.joy<25?3:0
  s.hp-=wear+stress
  const accident=delta.risk&&r()<delta.risk
  if(accident)s.hp=0
  for(const k of bars)s[k]=Math.min(100,Math.max(0,s[k]))
  if(!s.hp)s.cause=accident?'อุบัติเหตุ|Accident':'สุขภาพทรุดโทรม|Declining health'
  else if(s.age>=95||(!s.card.linked&&s.age>=72&&r()<(s.age-70)*.012+(100-s.hp)*.0015))s.cause='สิ้นอายุขัย|Natural causes'
  const diff=Object.fromEntries(Object.keys(labels).map(k=>[k,k==='net'?net(s)-before.net:s[k]-before[k]]).filter(([,v])=>v))
  s.history.push({id:family?'family':id,event:id,age:s.age,title,choice,reason,lines,diff,net:net(s),wear,stress,social:['vote','road','gray','tender','scam','invest','deposit','paygap'].includes(id)})
  s.phase='result'
}
