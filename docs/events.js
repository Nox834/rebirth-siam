// Each entry contains two choices. Keep Thai and English together as th|en.
// A follow-up is drawn before the normal pool when the player created its flag.
const events=[]
function card(id,min,max,scene,title,text,a,b,extra={}){
  events.push({id,min,max,scene,title,text,options:[a,b],...extra})
}
const low=s=>s.person.tier<=1, rich=s=>s.person.tier>=3
const working=s=>!!s.job&&s.job!=='own', follow=flag=>({follow:flag,when:s=>s.flags[flag]})
const adult=(id,scene,...args)=>card(id,18,66,scene,...args)
const any=(id,scene,...args)=>card(id,10,110,scene,...args)

card('lunch',6,13,'school','เงินทอนมื้อเที่ยง|Lunch money','เหลือค่าขนม 30 บาทก่อนกลับบ้าน|There’s ฿30 left from your lunch money.',
 ['หยอดกระปุก|Save it',{savings:30,finance:1},'เงินก้อนแรกในกระปุกทำให้เริ่มรู้จักการออม|Your first savings teach you about budgeting.'],
 ['แบ่งขนมกับเพื่อน|Share a snack',{joy:5,ties:5},'คุณได้รู้จักเพื่อนใหม่ที่โต๊ะข้าง ๆ|You make a friend at the next table.'])
card('device',6,17,'home','มือถือเครื่องเดียว|One phone to share','ครูส่งการบ้านทางออนไลน์ แต่ที่บ้านมีมือถือเครื่องเดียว|Homework is online, but your family shares one phone.',
 ['ใช้คอมที่ห้องสมุด|Use the library PC',{skill:1,hp:-3},'ส่งงานทัน แต่กลับบ้านเย็นขึ้น|You finish your work but get home late.'],
 ['จับคู่กับเพื่อน|Team up',{ties:7,joy:2},'เพื่อนช่วยแชร์อุปกรณ์ คุณช่วยสรุปบทเรียน|A classmate shares a device. You share your notes.'],{when:low,weight:()=>5})
card('teacher',6,15,'school','ตัวแทนห้อง|Class representative','ครูอยากได้คนช่วยจัดงานกีฬาสี|Your teacher needs help planning sports day.',
 ['รับหน้าที่ประสานงาน|Coordinate the teams',{ties:9,hp:-3},'ได้ฝึกคุยกับคนที่ไม่คุ้นเคย|You learn to work with strangers.'],
 ['ทำป้ายเชียร์|Paint the banners',{skill:1,joy:3},'ป้ายของคุณถูกนำไปใช้จริง|Your design makes it to the field.'])
card('camp',6,17,'school','ค่ายปิดเทอม|School break','ที่บ้านมีงบส่งไปเรียนพิเศษช่วงปิดเทอม|Your family can pay for a holiday course.',
 ['เรียนภาษาต่างประเทศ|Study a language',{skill:2,ties:5},'คุณมีโอกาสฝึกกับครูตัวต่อตัว|One-to-one lessons give you a head start.'],
 ['เข้าค่ายกีฬา|Join a sports camp',{hp:9,joy:6},'ได้ทั้งความแข็งแรงและเวลาพักจากตำรา|Training gives you strength and a break from books.'],{when:rich,weight:()=>4})
card('uniform',6,15,'home','ชุดนักเรียน|School uniform','เสื้อเทอมก่อนเริ่มคับ ชุดใหม่ราคา 450 บาท|You have outgrown your ฿450 uniform.',
 ['รับชุดส่งต่อ|Use a hand-me-down',{ties:4,savings:100},'ครอบครัวแบ่งเงินที่ประหยัดได้ให้คุณเก็บ|Your family puts part of the savings aside for you.'],
 ['ซื้อชุดใหม่|Buy a new one',{cash:-450,joy:6},'ใส่สบายขึ้น แต่เงินที่บ้านเหลือน้อยลง|It fits better, but the household has less cash.'],{when:s=>s.cash>=450})
card('cousin',6,17,'shop','ตลาดนัดวันหยุด|Weekend market','ญาติชวนไปช่วยขายของหนึ่งวัน|A relative needs help at a market stall.',
 ['ช่วยขาย|Work at the stall',{cash:250,side:1,hp:-4},'คุณเริ่มคิดเงินและทอนเงินได้คล่อง|You learn to handle change quickly.'],
 ['พักอยู่บ้าน|Stay home',{joy:4,hp:4},'วันว่างช่วยให้มีแรงไปโรงเรียน|A free day gives you energy for school.'])
card('travel',7,17,'city','ทางไปโรงเรียน|School commute','รถประจำทางลดเที่ยว ช่วงเช้าแออัดกว่าเดิม|Fewer buses mean a crowded commute.',
 ['ออกเช้าขึ้น|Leave earlier',{hp:-4,trust:5},'คุณไปทันเข้าแถวแต่ได้นอนน้อยลง|You arrive on time but lose sleep.'],
 ['ผลัดกันติดรถเพื่อน|Share rides',{ties:5,joy:3},'หลายบ้านช่วยแบ่งการเดินทาง|Several families start sharing rides.'])
card('exam',12,19,'school','ข้อสอบหลุด|Leaked test','มีคนส่งรูปข้อสอบเข้ากลุ่มห้องก่อนวันสอบ|A copy of tomorrow’s test appears in the class chat.',
 ['แจ้งครูเป็นการส่วนตัว|Tell the teacher',{trust:9,ties:-3},'ครูเปลี่ยนข้อสอบ เพื่อนบางคนไม่พอใจ|The teacher replaces the test. Some classmates resent it.'],
 ['เปิดดูคำตอบ|Read the answers',{joy:3,trust:-8,flag:'exam'},'คุณรู้สึกโล่งใจ แต่โรงเรียนเริ่มตรวจสอบ|You feel relieved until the school starts an inquiry.'])
card('exam2',13,30,'school','ผลสอบถูกระงับ|Results withheld','โรงเรียนนัดคุยเรื่องข้อสอบที่หลุดในกลุ่ม|The school calls you in about the leaked test.',
 ['ยอมสอบใหม่|Retake the test',{hp:-4,trust:5,skill:1},'การเตรียมตัวใหม่ทำให้คุณเข้าใจเนื้อหา|Studying again helps the material stick.'],
 ['ขอเลื่อนการสอบ|Postpone it',{joy:-5,trust:-4},'กำหนดส่งผลการเรียนผ่านไปก่อน|You miss the deadline for your transcript.'],follow('exam'))
card('course',13,20,'school','เส้นทางหลังเรียนจบ|After school','งานเปิดบ้านมีทั้งสายอาชีพและสายสามัญ|An open day showcases vocational and academic routes.',
 ['เลือกสายอาชีพ|Vocational track',{skill:2,side:1},'ได้ลองจับเครื่องมือจริงและเริ่มรับงานเล็ก ๆ|Hands-on training leads to small paid jobs.'],
 ['เลือกสายสามัญ|Academic track',{skill:1,finance:1,ties:4},'ชมรมช่วยให้รู้จักรุ่นพี่และฝึกวางแผน|A club introduces you to mentors and planning.'],{weight:()=>5})
card('tuition',16,24,'school','ทุนเรียนต่อ|Tuition gap','ค่าเรียนส่วนที่ขาดคือ 12,000 บาท|You are ฿12,000 short of tuition.',
 ['กู้เรียน|Take a study loan',{debt:12000,skill:3},'เงินจ่ายตรงให้สถาบัน คุณมีทักษะเพิ่มพร้อมภาระผ่อน|The school receives the loan. You gain skills and a repayment obligation.'],
 ['ฝึกงานรับค่าจ้าง|Paid apprenticeship',{cash:4000,skill:1,hp:-5},'คุณได้เงินเร็วขึ้นแต่มีเวลาฝึกในห้องเรียนน้อย|You earn now but spend less time in class.'],{when:s=>s.cash<12000,weight:()=>4})
card('tutor',12,23,'school','เพื่อนชวนติว|Study group','ทุกเย็นวันศุกร์มีห้องว่างให้ใช้ติว|There’s a study room available on Fridays.',
 ['ติวให้เพื่อน|Tutor a classmate',{ties:8,skill:1},'การอธิบายช่วยให้จำได้ดีขึ้น|Teaching reinforces what you know.'],
 ['ซ้อมดนตรี|Practise music',{joy:7,side:1},'คุณเริ่มมีทักษะที่ต่อยอดเป็นงานเสริมได้|You develop a skill that could earn extra money.'])
card('scholar',12,22,'school','ทุนที่ต้องเดินทาง|Scholarship interview','มีทุนเรียนฟรี แต่ต้องเดินทางไปสอบไกล|A scholarship interview is several hours away.',
 ['นั่งรถไปสอบ|Travel to the exam',{cash:-300,skill:2,hp:-3},'คุณได้เข้าร่วมโครงการอบรมของโรงเรียน|You get into a school training programme.'],
 ['ขอสัมภาษณ์ทางไกล|Ask to join remotely',{trust:4,ties:3},'ครูช่วยประสานและมีนักเรียนอีกหลายคนได้ใช้ช่องทางนี้|The teacher arranges remote interviews for other students too.'],{when:s=>s.cash>=300})

adult('overtime','city','งานล่วงเวลา|Overtime','งานคืนนี้มีค่าตอบแทนเพิ่ม 800 บาท แต่ต้องอยู่จนรถเที่ยวสุดท้าย|Stay until the last bus for an extra ฿800?',
 ['รับงานเพิ่ม|Work late',{cash:800,hp:-10},'คุณได้เงินเพิ่มแต่เสียเวลานอน|You earn more and lose sleep.'],
 ['กลับไปพักผ่อน|Rest at home',{hp:10,joy:5},'คุณพักได้เต็มที่ก่อนเริ่มงานใหม่|You start the next day refreshed.'],{when:working,weight:()=>3})
adult('referral','office','คนรู้จักในบริษัท|An inside contact','ญาติเสนอฝากชื่อคุณให้หัวหน้าฝ่ายบุคคล|A relative offers to put in a word with HR.',
 ['ขอให้ช่วยแนะนำ|Use the referral',{ties:8,trust:-4,flag:'favor'},'คุณได้เข้าถึงคนตัดสินใจ และมีคนรอให้คุณตอบแทน|You meet the decision maker. A favour is now owed.'],
 ['ส่งผลงานตามขั้นตอน|Submit a portfolio',{skill:1,trust:6},'ใช้เวลานานกว่า แต่ได้ผลงานไว้ยื่นครั้งต่อไป|It takes longer, but the portfolio is yours to keep.'],{when:s=>s.ties>=30||rich(s),weight:()=>4})
adult('favor','office','คำขอคืนบุญคุณ|A favour called in','คนที่เคยช่วยคุณขอให้รับคนรู้จักเข้าทีมโดยข้ามการคัดเลือก|Your contact wants a friend hired without an interview.',
 ['ช่วยตามที่ขอ|Return the favour',{ties:8,trust:-18,joy:-6},'ทีมเริ่มไม่เชื่อมั่นในวิธีคัดเลือกคน|The team loses faith in the hiring process.'],
 ['ขอให้สมัครตามปกติ|Insist on interviews',{ties:-8,trust:12},'คุณเสียคนสนับสนุน แต่ทีมเห็นว่าทุกคนมีโอกาส|You lose a backer but keep the process open.'],follow('favor'))
adult('layoff','office','ประกาศลดคน|Layoffs','บริษัทเลิกจ้างพนักงานหลายฝ่าย รวมถึงคุณ|Your department is cut. You lose your job.',
 ['รับเงินชดเชย|Take severance',{cash:18000,job:'',pay:0,joy:-12},'เงินก้อนช่วยประคองชีวิตระหว่างหางาน|The payout buys time while you look for work.'],
 ['เลือกอบรมเปลี่ยนสาย|Take retraining',{cash:6000,skill:2,job:'',pay:0,joy:-6},'รายรับหยุดลง แต่คุณมีคุณสมบัติสมัครงานเพิ่ม|Your income stops, but more jobs are within reach.'],{when:working,weight:()=>3})
adult('deposit','city','งานที่ให้จ่ายก่อน|Pay to get hired','ข้อความรับสมัครงานขอค่ามัดจำก่อนเริ่ม 1,500 บาท|A recruiter asks for ฿1,500 before you can start.',
 ['จ่ายเพื่อจองสิทธิ์|Pay the deposit',{cash:-1500,joy:-9},'ผู้ติดต่อหายไปและไม่ได้งานตามที่เสนอ|The recruiter disappears. There was no job.'],
 ['ตรวจสอบกับบริษัท|Check with the company',{finance:1,trust:3},'บริษัทแจ้งว่าไม่มีตำแหน่งนี้|The company confirms the listing was fake.'],{weight:s=>s.job?1:4})
adult('photo','office','รูปติดใบสมัคร|Application photo','บริษัทขอรูปแม้เป็นงานที่ไม่ต้องพบลูกค้า|A back-office job still asks for a photo.',
 ['ยื่นใบสมัครพร้อมรูป|Send the photo',s=>({ties:2+s.person.look*3,joy:s.person.look===0?-3:2}),'ผู้คัดเลือกให้ความสำคัญกับภาพลักษณ์ คุณเห็นว่าโอกาสไม่ได้ขึ้นกับฝีมืออย่างเดียว|The recruiter favours appearance. Skills are only part of the decision.'],
 ['เลือกที่ใช้แบบทดสอบ|Choose a skills test',{skill:1,trust:5},'คุณได้แสดงความสามารถผ่านงานจริง|You get to show what you can do.'],{weight:()=>3})
adult('perform','shop','งานพิธีกร|Hosting a local fair','ผู้จัดงานเปิดรับทั้งคนหน้าเวทีและทีมจัดฉาก|The local fair needs hosts and stage crew.',
 ['สมัครพิธีกร|Host the fair',s=>({cash:900+300*s.person.look,ties:7}), 'ผู้จัดคิดค่าตัวจากภาพลักษณ์และให้คุณรู้จักผู้ค้า|The organiser bases the fee on presentation. You meet local vendors.'],
 ['ทำงานหลังเวที|Join the crew',{cash:1500,skill:1,hp:-4},'คุณได้ฝึกแก้ปัญหาหน้างาน|You learn to improvise under pressure.'])
adult('rent','home','ค่าเช่าขึ้น|Rent increase','เจ้าของห้องแจ้งขึ้นค่าเช่าในงวดหน้า|Your landlord is raising the rent.',
 ['ย้ายไปไกลขึ้น|Move farther out',{cash:-900,hp:-6},'ค่าขนย้ายไม่แพง แต่เดินทางเหนื่อยกว่าเดิม|Moving costs less, but the commute wears you out.'],
 ['อยู่ต่อใกล้งาน|Stay near work',{cash:-2500,joy:4},'คุณจ่ายเพิ่มเพื่อรักษาเวลาเดินทาง|You pay more to keep a short commute.'],{when:s=>!s.property,weight:s=>low(s)?4:1})
adult('bike','city','รถเสียกลางฝน|Breakdown in the rain','ค่าซ่อมรถ 3,000 บาท และคุณต้องใช้รถพรุ่งนี้|Repairs cost ฿3,000 and you need the bike tomorrow.',
 ['จ่ายค่าซ่อมทันที|Pay now',{cash:-3000},'รถกลับมาใช้งานได้โดยไม่เพิ่มหนี้|Your bike is back on the road, debt unchanged.'],
 ['กู้นอกระบบ|Borrow informally',{loan:3000,joy:-5},'คุณเก็บเงินสดไว้ แต่ต้องรับดอกเบี้ยงวดหน้า|You keep cash on hand but owe interest next round.'],{when:s=>s.cash>=3000})
adult('borrow','home','เงินไม่พอสิ้นเดือน|A tight month','ยังขาดค่าใช้จ่ายจำเป็นอีก 2,000 บาท|You are ฿2,000 short on essentials.',
 ['ขอสินเชื่อในระบบ|Apply for a bank loan',{debt:2000,joy:-3},'เจ้าหนี้จ่ายให้ผู้ขายโดยตรง ยอดหนี้เพิ่มขึ้น|The lender pays the bill directly. Your balance rises.'],
 ['รับกะกลางคืน|Cover a night shift',{hp:-10,side:1},'รายรับพอดีกับค่าใช้จ่าย แต่คุณพลาดเวลานอน|The shift covers the bill and costs you sleep.'],{when:s=>s.cash<3000,weight:()=>5})
adult('shift','city','กะที่หายไป|Missing wages','สลิปเงินเดือนขาดค่าแรงหนึ่งกะ|One shift is missing from your payslip.',
 ['ขอแก้ไขพร้อมหลักฐาน|Request a correction',{cash:900,trust:6},'ฝ่ายบัญชีคืนค่าแรงและแก้ข้อมูลชั่วโมงงาน|Payroll corrects your record and pays the difference.'],
 ['รวมกลุ่มตรวจสลิป|Check with coworkers',{ties:10,joy:-3,flag:'union'},'เพื่อนร่วมงานหลายคนก็พบยอดขาด|Coworkers find similar gaps in their pay.'],{when:working})
adult('union','office','เสียงจากพนักงาน|A collective voice','บริษัทเปิดรับตัวแทนเจรจาเรื่องค่ากะ|The company wants representatives to discuss missing pay.',
 ['เป็นตัวแทนทีม|Speak for the team',{cash:900,trust:12,hp:-5},'ทุกคนได้ค่ากะคืนหลังเจรจาหลายวัน|After days of talks, everyone gets the missing pay.'],
 ['ช่วยรวบรวมข้อมูล|Organise records',{cash:900,skill:1},'เอกสารช่วยให้เพื่อนได้เงินคืนครบ|The records support a full repayment.'],follow('union'))
adult('license','office','ใบรับรองวิชาชีพ|Professional certificate','วันสอบตรงกับวันหยุดยาว|Certification exams fall on a long weekend.',
 ['สอบใบรับรอง|Take the exam',{cash:-1200,skill:2,hp:-4},'ใบรับรองเปิดโอกาสให้สมัครงานที่ใช้ทักษะสูง|You now qualify for more skilled roles.'],
 ['พักกับครอบครัว|Spend time at home',{joy:7,hp:5},'เวลาที่ได้พักช่วยลดความเหนื่อยสะสม|Time off eases the accumulated strain.'])
adult('gigs','shop','รายได้เสริม|A second income','มีพื้นที่ว่างในตลาดให้ลองขายของ|A stall opens up at the weekend market.',
 ['ทดลองขาย|Try selling',s=>({cash:1100+s.side*450,side:1,hp:-6}),'ทักษะงานเสริมช่วยเพิ่มยอดขาย|Side-job experience improves your earnings.'],
 ['ชวนเพื่อนหารต้นทุน|Split costs with a friend',{cash:800,ties:6},'คุณแบ่งทั้งความเสี่ยงและกำไร|You share both the risk and the return.'],{repeat:true})

adult('vote','civic','คืนก่อนเลือกตั้ง|Election eve','มีคนเสนอเงินแลกกับคำสัญญาว่าจะเลือกผู้สมัครคนหนึ่ง|Someone offers money in return for a promised vote.',
 ['ปฏิเสธเงิน|Decline the money',{trust:9,joy:3},'คุณเก็บการตัดสินใจไว้กับตัวเอง|You keep your decision independent.'],
 ['รับเงิน|Accept it',{cash:800,trust:-12,flag:'vote'},'คุณได้ค่าใช้จ่ายระยะสั้น คนเสนอเงินเริ่มติดต่อบ่อยขึ้น|The cash helps briefly. The organiser keeps calling.'],{weight:()=>4})
adult('vote2','civic','หลังเลือกตั้ง|After the election','มีคนมาขอให้ชวนเพื่อนเข้ากลุ่มผลประโยชน์|You are asked to recruit friends into a patronage network.',
 ['หยุดเกี่ยวข้อง|Walk away',{ties:-6,joy:4},'คุณเสียผู้สนับสนุนแต่ไม่มีข้อผูกพันต่อ|You lose the contact and end the obligation.'],
 ['ชวนคนรู้จัก|Invite contacts',{ties:7,trust:-15},'คนในกลุ่มให้สิทธิพิเศษ แต่เพื่อนบางคนเลิกไว้ใจ|You get perks, but friends lose trust.'],follow('vote'))
adult('road','civic','งบซ่อมถนน|Where did the road budget go?','ถนนเพิ่งซ่อมกลับพังอีกครั้ง ชุมชนจะประชุมเรื่องงบประมาณ|The newly repaired road has failed. Residents are meeting about the budget.',
 ['ขอดูรายการใช้เงิน|Ask to see the costs',{trust:8,finance:1,hp:-3},'ตัวเลขช่วยให้ชุมชนตั้งคำถามได้ตรงจุด|The figures help residents ask precise questions.'],
 ['ช่วยทำทางชั่วคราว|Build a temporary path',{hp:-6,ties:10},'คนเดินผ่านได้ปลอดภัยขึ้น แต่เรื่องงบยังค้างอยู่|People can cross safely. The budget question remains.'],{weight:()=>4})
adult('tender','office','ใบตรวจรับ|Signing off','อุปกรณ์ที่ส่งมาไม่ครบ ผู้รับเหมาขอให้เซ็นรับก่อนแล้วจะแบ่งค่าตอบแทน|A supplier offers a fee for approving a short delivery.',
 ['รายงานของที่ขาด|Report the shortage',{trust:10,ties:-4},'ของส่งครบในรอบถัดมา ผู้รับเหมาไม่อยากร่วมงานด้วย|The missing goods arrive. The supplier distances itself.'],
 ['เซ็นรับไปก่อน|Sign anyway',{cash:6000,trust:-15,flag:'audit'},'เงินเข้าบัญชี แต่ชื่อคุณอยู่บนใบตรวจรับ|You get paid. Your name stays on the approval.'],{when:working,weight:()=>4})
card('audit',18,110,'office','การตรวจสอบย้อนหลัง|An audit','ฝ่ายตรวจสอบพบว่าสินค้าขาดในวันที่คุณลงชื่อ|Auditors trace a shortage to your approval.',
 ['รับผิดและชดใช้|Take responsibility',{cash:-7000,trust:5,joy:-6},'คุณเสียเงินคืนมากกว่าที่ได้รับ|You repay more than you earned.'],
 ['ขอให้สอบสวนทั้งทีม|Request a full inquiry',{pay:0,job:'',joy:-9,trust:-6},'คุณถูกพักงานระหว่างการตรวจสอบและต้องหางานใหม่|You are suspended during the inquiry and need new work.'],follow('audit'))
adult('gray','city','เงินผ่านบัญชี|Money through your account','คนรู้จักเสนอค่าตอบแทนสูงเพื่อใช้บัญชีของคุณรับเงินที่ไม่ทราบที่มา|An acquaintance wants to route unexplained payments through your account for a fee.',
 ['ไม่ให้ใช้บัญชี|Refuse access',{finance:1,trust:6},'คุณตรวจพบว่าชื่อธุรกิจไม่ตรงกับผู้ติดต่อ|The business name does not match the caller.'],
 ['รับข้อเสนอ|Accept the offer',{cash:5000,trust:-12,flag:'frozen'},'คุณได้ค่าตอบแทน แต่ผู้เสียหายเริ่มร้องเรียน|You receive a fee. Complaints start coming in.'],{weight:()=>4})
card('frozen',18,110,'home','บัญชีถูกระงับ|Account suspended','บัญชีที่รับโอนเงินถูกระงับ คุณต้องหยุดงานไปชี้แจง|Your account is frozen. You miss work to answer questions.',
 ['ขอความช่วยเหลือ|Seek assistance',{cash:-6500,joy:-10,finance:1},'คุณเสียทั้งเวลา ค่าเดินทาง และต้องคืนเงิน|You lose time, travel expenses and the original fee.'],
 ['รวบรวมข้อมูลเอง|Gather the records yourself',{cash:-5000,hp:-15,joy:-12},'คุณคืนเงินและใช้เวลาหลายวันรวบรวมเอกสาร|You return the money and spend days finding records.'],follow('frozen'))
adult('busroutes','civic','รถเมล์เที่ยวสุดท้าย|The last bus','เทศบาลเปิดรับฟังความเห็นเรื่องยกเลิกรถเมล์รอบค่ำ|The council is considering cutting evening buses.',
 ['ไปพูดในที่ประชุม|Speak at the hearing',{ties:8,hp:-3,trust:5},'คนทำงานกะดึกได้ร่วมเสนอเวลาเดินรถ|Night workers get a say in the timetable.'],
 ['ส่งความคิดเห็นออนไลน์|Send feedback online',{joy:2,trust:3},'ข้อเสนอของคุณถูกรวมในรายงาน|Your feedback makes it into the report.'])
adult('housing','home','โอกาสตั้งตัว|A head start','ครอบครัวเสนอให้ใช้ห้องว่างแทนการเช่าบ้าน|Your family offers a spare room so you can avoid rent.',
 ['ย้ายกลับบ้าน|Move home',{savings:9000,joy:-3},'คุณออมได้เร็วขึ้นด้วยพื้นที่ของครอบครัว|Family property lets you save more quickly.'],
 ['ปล่อยให้ญาติใช้|Let relatives stay',{ties:10,joy:4},'ญาติมีที่พักใกล้ที่ทำงาน|Relatives get a place near work.'],{when:s=>rich(s)&&!s.property,weight:()=>5})
adult('flood','home','น้ำท่วมชุมชน|Flooded streets','ฝนตกต่อเนื่อง น้ำเข้าบ้านก่อนออกไปทำงาน|Rising water reaches your home before work.',
 ['จ้างรถขนของ|Hire a truck',{cash:-2500,hp:-2},'คุณย้ายของทัน แต่เสียเงินก้อนหนึ่ง|You save your belongings at a cost.'],
 ['ขอแรงเพื่อนบ้าน|Call neighbours',s=>({ties:6,hp:s.ties>=35?-5:-13}), 'ความสัมพันธ์ในชุมชนช่วยแบ่งแรงขนของ|People you know help carry the load.'],{weight:s=>low(s)?3:1})
adult('clinic','clinic','คิวตรวจยาว|A long queue','วันนัดตรวจสุขภาพตรงกับกะที่มีรายได้พิเศษ|A clinic appointment clashes with a paid shift.',
 ['ไปตามนัด|Keep the appointment',{hp:12,joy:2},'คุณมีเวลาพักฟื้นเต็มวัน|You have the day to recover.'],
 ['เลื่อนนัด|Postpone it',{hp:-8,cash:1500,flag:'sick'},'คุณได้ค่าแรง แต่อาการยังไม่ดีขึ้น|You earn the wage, but still feel unwell.'])
any('sick2','clinic','อาการกลับมา|Symptoms return','อาการที่เลื่อนตรวจไว้รบกวนชีวิตประจำวัน|The symptoms you put off are disrupting daily life.',
 ['หยุดไปรักษา|Take time for care',{cash:-700,hp:9},'การดูแลตัวเองช่วยให้กลับมามีแรง|You recover some strength.'],
 ['ขอคนช่วยดูแล|Ask for help',{ties:-3,hp:6,joy:4},'คนใกล้ตัวช่วยแบ่งเบาภาระ|Someone close takes on some of the strain.'],follow('sick'))
adult('roadwork','city','ถนนลื่น|Wet roads','ใกล้หมดเวลาส่งงาน ฝนทำให้ทางลงสะพานลื่น|Your delivery is due. The bridge is slick with rain.',
 ['รอฝนซา|Wait it out',{cash:-150,trust:-2},'คุณส่งงานช้าแต่เดินทางปลอดภัย|Your delivery is late, but you arrive safely.'],
 ['เร่งทำเวลา|Rush to finish',{cash:600,hp:-5,risk:.025},'การรีบขับรถทำให้เสี่ยงอุบัติเหตุ|Rushing on a wet road put you at risk.'])
any('scam','home','สายด่วนปลอม|A fake hotline','ผู้โทรอ้างว่าเงินในบัญชีไม่ปลอดภัยและขอให้โอนเงิน|A caller insists your savings are unsafe and asks for a transfer.',
 ['ติดต่อธนาคารเอง|Call the bank directly',{finance:1,trust:4},'ธนาคารยืนยันว่าเป็นการแอบอ้าง|The bank confirms it is a scam.'],
 ['โอนตามคำบอก|Send the money',{cash:-2000,joy:-9},'ผู้โทรตัดสาย เงินที่โอนหายไป|The line goes dead. Your money is gone.'],{when:s=>s.age>=18&&s.cash>=2000,weight:()=>3})
any('invest','home','ผลตอบแทนเกินจริง|Too good to be true','เพื่อนชวนลงทุนโดยรับประกันกำไรเท่าตัวทุกเดือน|A friend promises to double your money every month.',
 ['ตรวจข้อมูลก่อน|Check the claims',{finance:1,ties:-2},'คุณไม่พบข้อมูลยืนยันแหล่งรายได้|There is no verifiable source of returns.'],
 ['ลองลงทุน|Try it',{cash:-3000,joy:-7,ties:-4},'เมื่อขอถอน กลุ่มปิดตัวและเพื่อนขาดการติดต่อ|The group closes when you ask to withdraw.'],{when:s=>s.cash>=3000&&s.age>=18})
any('gossip','town','ข่าวในกลุ่มชุมชน|Neighbourhood rumours','มีภาพกล่าวหาคนแถวบ้านแต่ไม่มีแหล่งที่มา|A message accuses a neighbour without giving a source.',
 ['ถามเจ้าตัวก่อน|Ask them privately',{trust:6,ties:3},'ภาพเก่าถูกนำมาใช้ผิดบริบท|The photo was taken out of context.'],
 ['แชร์ให้คนระวัง|Forward a warning',{trust:-10,joy:-4},'ข้อมูลผิดแพร่ต่อก่อนคุณจะแก้ไขทัน|The false accusation spreads before you can correct it.'])
any('rest','park','วันว่าง|A day off','อากาศดี เหลือเวลาว่างก่อนมื้อเย็น|You have a free afternoon before dinner.',
 ['เดินรอบสวน|Walk in the park',{hp:9,joy:4},'ได้ขยับร่างกายและพักสายตา|The walk refreshes you.'],
 ['พบเพื่อนเก่า|Meet a friend',{ties:8,joy:7},'คุณได้คุยกับคนที่ห่างหายกันไป|You reconnect with an old friend.'],{repeat:true,weight:s=>s.hp<45?6:1})
any('sleep','home','คืนที่เงียบสงบ|A quiet night','คืนนี้ไม่มีงานค้าง คุณมีเวลาให้ตัวเอง|There is no work left tonight.',
 ['เข้านอนเร็ว|Sleep early',{hp:10,joy:3},'ตื่นมาแล้วสดชื่นกว่าเมื่อวาน|You wake up refreshed.'],
 ['เรียนออนไลน์|Take an online class',{skill:1,hp:-3},'ได้ทักษะเพิ่มแต่พักผ่อนน้อยลง|You gain a skill at the cost of sleep.'],{repeat:true})
any('health','clinic','เริ่มล้มป่วย|Feeling unwell','ช่วงนี้ร่างกายอ่อนเพลีย ต้องจัดเวลาพัก|You feel run down and need to set aside time.',
 ['หยุดพัก|Take a break',{hp:6,joy:3},'ความเหนื่อยค่อย ๆ ลดลง|The fatigue begins to lift.'],
 ['ฝืนทำงานต่อ|Keep going',{hp:-14,cash:600},'มีเงินเหลือเพิ่มแต่ร่างกายทรุดลง|You save money but your health suffers.'],{repeat:true,when:s=>s.age>=18,weight:s=>s.age>55?3:1})
any('budget','home','เงินสำรอง|Rainy-day fund','คุณมีเงินเหลือพอแบ่งไว้รับมือเหตุฉุกเฉิน|You can set some cash aside for emergencies.',
 ['ออม 1,000 บาท|Save ฿1,000',{cash:-1000,savings:1000,finance:1},'เงินสดลดลงเท่ากับยอดออมที่เพิ่ม ฐานะสุทธิเท่าเดิม|Moving cash into savings does not change net worth.'],
 ['เก็บเป็นเงินสด|Keep cash handy',{joy:2},'ยังมีเงินในมือพร้อมใช้|Your cash stays available.'],{repeat:true,when:s=>s.cash>=1000})
any('aid','town','ครัวกลางชุมชน|Community kitchen','ชุมชนต้องการอาสาช่วยเตรียมอาหาร|Volunteers are needed at the community kitchen.',
 ['ช่วยทำอาหาร|Cook',{ties:8,hp:-3,side:1},'คนในชุมชนเริ่มรู้จักคุณ|People in the neighbourhood get to know you.'],
 ['ช่วยทำบัญชี|Keep the books',{finance:1,trust:5},'รายจ่ายของครัวตรวจสอบได้ง่ายขึ้น|The kitchen budget is easier to check.'],{repeat:true})

const family=(id,min,max,scene,when,...rest)=>card(id,min,max,scene,...rest,{family:true,when})
family('date',18,55,'park',s=>s.relationship===0,'คนที่คุยถูกคอ|A good connection','คนที่คุณชอบชวนไปเดินเล่นหลังเลิกงาน|Someone you like asks you out for a walk.',
 ['ลองคบกัน|Start dating',{relationship:1,joy:10,ties:4},'ความสัมพันธ์ครั้งใหม่เริ่มขึ้น|A new relationship begins.'],
 ['เป็นเพื่อนกัน|Stay friends',{ties:7,joy:3},'คุณทั้งคู่ยังนัดทำกิจกรรมด้วยกันได้|You stay in touch as friends.'])
family('marry',20,65,'town',s=>s.relationship===1,'อนาคตร่วมกัน|A future together','คุณกับคนรักเริ่มวางแผนใช้ชีวิตคู่|You and your partner discuss your future.',
 ['แต่งงานแบบเรียบง่าย|Have a small wedding',{relationship:2,cash:-3500,joy:12,ties:6},'คุณตกลงแบ่งค่าใช้จ่ายกัน|You agree to share household expenses.'],
 ['คบกันต่อ|Keep dating',{joy:5,finance:1},'คุณทั้งคู่เลือกเก็บเงินก่อน|You both choose to save up first.'])
family('child',22,56,'home',s=>s.relationship>=1,'การมีลูก|Raising a child','คุณกับคนรักคุยกันเรื่องการเพิ่มสมาชิกในครอบครัว|You and your partner consider raising a child.',
 ['วางแผนมีลูก|Raise a child',{children:1,joy:12,hp:-6,cash:-3000},'ครอบครัวมีสมาชิกใหม่ ค่าครองชีพวัยทำงานเพิ่ม 1,400 บาทต่องวด|Your family grows. Work-period costs rise by ฿1,400 per round.'],
 ['ใช้ชีวิตสองคน|Remain a couple',{joy:6,hp:3},'คุณทั้งคู่มีเวลาให้กันมากขึ้น|You have more time together.'])
family('schoolfee',27,75,'school',s=>s.children>0&&s.age-s.history.find(h=>h.event==='child').age>=6,'ค่าเรียนลูก|School costs','ลูกสนใจเรียนดนตรี ค่าอุปกรณ์ 2,500 บาท|Your child needs ฿2,500 of music equipment.',
 ['ซื้ออุปกรณ์|Buy the equipment',{cash:-2500,joy:8},'ลูกได้ฝึกหลังเลิกเรียน|Your child gets to practise after school.'],
 ['ยืมจากชมรม|Borrow from a club',{ties:7,hp:-3},'คุณช่วยงานชมรมแลกกับเวลาใช้เครื่องดนตรี|You volunteer in exchange for access.'])
family('care',25,70,'clinic',()=>true,'วันนัดของคนที่บ้าน|Family appointment','คนในครอบครัวต้องการคนพาไปโรงพยาบาล|A relative needs help getting to hospital.',
 ['พาไปเอง|Go with them',{hp:-5,joy:7,ties:6},'คุณได้ใช้เวลาด้วยกันระหว่างรอตรวจ|You spend time together in the waiting room.'],
 ['จัดรถให้|Arrange a ride',s=>({cash:s.ties>=35?-300:-1400,hp:3}),'ถ้าสายสัมพันธ์ถึง 35 จะได้คนรู้จักช่วยลดค่าเดินทาง|At 35 connections a neighbour helps cut the cost.'])
family('friction',25,80,'home',s=>s.relationship>0,'รายจ่ายที่เห็นต่าง|Money disagreement','คุณกับคนรักตกลงกันไม่ได้ว่าจะใช้เงินส่วนกลางอย่างไร|You disagree about the household budget.',
 ['เปิดบัญชีคุยกัน|Review it together',{finance:1,joy:5},'งบที่เห็นร่วมกันช่วยลดความกังวล|A shared budget eases the tension.'],
 ['แยกเงินกันใช้|Keep money separate',{joy:-4,hp:3},'คุณลดภาระการจัดการแต่ยังมีเรื่องค้างใจ|Less paperwork, but some tension remains.'])
card('mentor',55,110,'school','ความรู้ที่ส่งต่อ|Passing it on','โรงเรียนใกล้บ้านขอคนมาเล่าประสบการณ์อาชีพ|A school wants speakers with work experience.',
 ['อาสาไปสอน|Volunteer to teach',{joy:7,ties:8,hp:-3},'ความรู้ของคุณเป็นประโยชน์กับนักเรียน|Students learn from your experience.'],
 ['เขียนคู่มือสั้น ๆ|Write a short guide',{trust:6,joy:4},'คู่มือถูกนำไปใช้ได้หลายห้องเรียน|Several classes use your guide.'])
card('pension',60,110,'home','เงินหลังเกษียณ|Retirement budget','รายได้ประจำหยุดลง คุณกำลังทบทวนค่าใช้จ่าย|Your salary has stopped. It’s time to review costs.',
 ['ทำบัญชีรายเดือน|Plan a budget',{finance:1,joy:3},'คุณเห็นค่าใช้จ่ายที่ลดได้|You identify expenses to cut.'],
 ['รับงานเบา ๆ|Take light work',s=>({cash:800+s.side*300,hp:-4}),'ประสบการณ์ช่วยให้มีรายได้เล็กน้อย|Your experience earns a little extra.'],{weight:()=>5})
card('elder',60,110,'park','ชมรมใกล้บ้าน|Local club','มีชมรมออกกำลังกายกับกลุ่มหัตถกรรมเปิดใหม่|Two clubs are opening near home.',
 ['ร่วมออกกำลังกาย|Join the fitness group',{hp:10,ties:4},'การเคลื่อนไหวสม่ำเสมอช่วยให้มีแรง|A regular routine lifts your energy.'],
 ['ลองทำงานฝีมือ|Try crafts',{joy:6,cash:500,side:1},'คุณได้ขายชิ้นงานเล็ก ๆ ในตลาด|You sell a piece at the market.'],{repeat:true})
card('access',55,110,'civic','ทางเท้าที่ขาดหาย|An inaccessible path','ทางเท้าหน้าตลาดมีขั้นสูง ผู้ใช้รถเข็นผ่านยาก|A steep kerb blocks wheelchair users near the market.',
 ['เสนองบทำทางลาด|Propose a ramp',{trust:8,ties:5},'ชุมชนรับข้อเสนอเข้าสู่วาระประชุม|The community adds it to the agenda.'],
 ['ช่วยจัดทางเลี่ยง|Mark a detour',{ties:6,hp:-4},'คนผ่านได้สะดวกขึ้นในระหว่างรอ|The route is easier to use in the meantime.'])
card('bones',60,110,'clinic','ข้อเข่าเริ่มล้า|Aching knees','เริ่มเดินขึ้นบันไดได้ลำบาก|Stairs are becoming difficult.',
 ['ฝึกกับผู้ดูแล|Book a session',{cash:-800,hp:8},'มีคนช่วยดูแลตามกำลัง|Support makes daily tasks easier.'],
 ['ปรับบ้านให้อยู่ชั้นเดียว|Rearrange your home',{cash:-1200,joy:5,hp:5},'ไม่ต้องเดินขึ้นลงหลายครั้งต่อวัน|You avoid repeated trips up the stairs.'])
card('memory',65,110,'home','กล่องรูปเก่า|A box of photographs','คุณเจอรูปคนที่ไม่ได้ติดต่อกันมานาน|A photograph reminds you of someone from years ago.',
 ['โทรหาเพื่อน|Call a friend',{ties:6,joy:8},'คุณได้นัดพบกันอีกครั้ง|You arrange to meet again.'],
 ['จัดอัลบั้ม|Make an album',{joy:5,hp:3},'คุณได้ใช้ช่วงบ่ายอย่างสงบ|You enjoy a quiet afternoon.'])

card('library',6,16,'school','ห้องสมุดปิดเร็ว|Early closing','โรงเรียนขาดคนดูแลห้องสมุดหลังเลิกเรียน|The school has no librarian after class.',
 ['ยืมหนังสือกลับบ้าน|Borrow books',{skill:1},'คุณได้ฝึกอ่านเองที่บ้าน|You practise reading at home.'],
 ['ช่วยจัดเวรกับเพื่อน|Organise a rota',{ties:8,trust:4,hp:-3},'ห้องสมุดเปิดต่อได้อีกชั่วโมง|The library stays open for another hour.'])
card('travelgrant',12,21,'city','รอบชิงต่างจังหวัด|An away final','ทีมของคุณเข้ารอบชิง แต่โรงเรียนออกค่าเดินทางให้ได้เพียงครึ่งเดียว|Your team made the final. The school covers only half the fare.',
 ['ออกส่วนต่างเอง|Pay the difference',{cash:-900,skill:2},'คุณได้ลงสนามจริงและลองใช้สิ่งที่ฝึกมา|You put your training to work at the final.'],
 ['ขอผู้สนับสนุนในชุมชน|Ask local sponsors',{ties:8,hp:-4,flag:'sponsor'},'ร้านค้าในย่านนั้นช่วยค่าเดินทางและขอให้ทีมกลับมาช่วยงาน|Local shops fund the trip and ask for help later.'],{when:s=>s.cash>=900||s.age>=18})
card('sponsor',13,30,'shop','กลับไปขอบคุณ|Giving back','ร้านที่ช่วยค่าเดินทางมีพื้นที่ว่างในงานประจำปีให้ทีมของคุณ|Your sponsor offers your team a booth at the annual fair.',
 ['สอนรุ่นน้อง|Coach younger students',{trust:7,skill:1},'รุ่นน้องได้ฝึกโดยไม่มีค่าเรียน|Younger students get a free workshop.'],
 ['จำหน่ายผลงาน|Sell your work',{cash:650,side:1},'คุณได้ลูกค้ากลุ่มแรกจากงานนี้|You find your first customers.'],follow('sponsor'))
adult('intern','office','ฝึกงานไม่มีค่าตอบแทน|An unpaid internship','ที่ฝึกงานมีชื่อเสียงอยู่ไกลบ้าน ค่าเดินทางทั้งงวด 3,500 บาท|A prestigious internship costs ฿3,500 in travel and pays nothing.',
 ['รับโอกาสฝึกงาน|Take the placement',{cash:-3500,skill:2,ties:8},'คุณได้ผลงานและคนอ้างอิง แต่ต้องรับภาระค่าเดินทางเอง|You gain a portfolio and a reference at your own expense.'],
 ['รับงานใกล้บ้าน|Work nearby',{cash:2400,side:1},'คุณมีรายได้ทันทีและได้ประสบการณ์จากหน้างาน|You earn money and learn on the job.'],{when:s=>!s.job&&s.age<32,weight:()=>5})
adult('permit','civic','คิวใบอนุญาต|The permit queue','คิวขอใช้พื้นที่ขายของยาวหลายสัปดาห์ มีคนอ้างว่าจ่ายเพิ่มแล้วจะได้คิวเร็ว|A permit takes weeks. Someone offers faster approval for a fee.',
 ['รอตามคิว|Wait your turn',{cash:-600,trust:7},'ระหว่างรอ คุณจ่ายค่าเช่าที่สำรองและได้ใบอนุญาตตามคิว|You rent a temporary stall until your permit arrives.'],
 ['จ่ายให้คนกลาง|Pay the intermediary',{cash:-1800,joy:-7,flag:'fakepermit'},'คุณได้กระดาษรับรองที่ไม่มีเลขคำขอ|The slip you receive has no application number.'],{when:s=>s.side>0||s.job==='own',weight:()=>3})
card('fakepermit',18,110,'civic','เลขคำขอที่หายไป|Missing application','สำนักงานตรวจไม่พบรายการที่คนกลางอ้างว่ายื่นให้|The office has no record of the application.',
 ['ยื่นใหม่ด้วยตัวเอง|Reapply in person',{hp:-5,finance:1},'คุณเสียเวลาอีกหนึ่งวัน แต่มีเลขติดตามคำขอแล้ว|You lose another day but get a tracking number.'],
 ['รวมผู้เสียหายร้องเรียน|File a joint complaint',{ties:8,trust:5,joy:-3},'ผู้ค้าอีกหลายคนแจ้งปัญหาเดียวกัน เรื่องเข้าสู่การตรวจสอบ|Other vendors report the same problem. An inquiry begins.'],follow('fakepermit'))
adult('paygap','office','งานเท่ากัน ค่าแรงต่างกัน|Same work, different pay','คุณพบว่าพนักงานสัญญาจ้างที่ทำงานแบบเดียวกันได้รับค่าจ้างน้อยกว่า|Contract staff earn less for the same work.',
 ['เสนอเกณฑ์ค่าแรงที่ชัดเจน|Ask for pay bands',{trust:9,ties:5,hp:-5},'ฝ่ายบุคคลเริ่มทบทวนเกณฑ์ร่วมกับพนักงาน|HR starts reviewing pay bands with staff.'],
 ['ช่วยเพื่อนเตรียมย้ายงาน|Help a colleague apply',{skill:1,ties:6},'เพื่อนมีทางเลือกเพิ่ม แต่ช่องว่างรายได้ในทีมยังอยู่|Your colleague has another option. The pay gap remains.'],{when:working})
adult('supplier','shop','คำสั่งซื้อก้อนใหญ่|A large order','มีลูกค้าสั่งของเกินกำลังผลิตในหนึ่งสัปดาห์|A customer orders more than you can make in a week.',
 ['แบ่งงานให้ร้านข้าง ๆ|Share the order',{cash:4500,ties:9},'กำไรแบ่งกันสองร้าน แต่ส่งของทันกำหนด|Two shops share the profit and deliver on time.'],
 ['ทำเองทั้งหมด|Handle it yourself',{cash:7900,hp:-13,joy:-5},'ยอดขายสูงขึ้นแลกกับหลายคืนที่แทบไม่ได้นอน|Sales climb after several sleepless nights.'],{when:s=>s.job==='own',weight:()=>9})
any('heat','city','คลื่นความร้อน|A heatwave','อากาศร้อนจัด ศูนย์พักในชุมชนเปิดถึงช่วงเย็น|The neighbourhood cooling centre is open until evening.',
 ['ไปพักที่ศูนย์|Use the centre',{hp:7,ties:4},'คุณได้พักในที่เย็นและรู้จักคนในละแวกบ้าน|You cool down and meet neighbours.'],
 ['ปรับที่พักให้เย็นลง|Cool your home',{cash:-600,hp:9,joy:4},'คุณพักผ่อนได้ดีขึ้น แต่มีค่าใช้จ่ายเพิ่ม|You sleep better at an extra cost.'],{when:s=>s.age>=18,weight:s=>s.hp<35?4:1})
any('consent','home','รูปที่ถูกตัดต่อ|An altered image','ก่อนวันเลือกตั้ง มีภาพนักการเมืองถูกส่งต่อพร้อมข้อความรุนแรง|An inflammatory image of a candidate circulates before an election.',
 ['ตามหาภาพต้นฉบับ|Find the original',{trust:8,hp:-3},'คุณพบภาพเต็มที่ให้บริบทต่างไปจากข้อความที่แชร์|The uncropped photo tells a different story.'],
 ['ถามผู้จัดเวทีในพื้นที่|Ask the local organiser',{ties:5,joy:-2},'ผู้จัดชี้แจงเหตุการณ์ในงาน แต่การโต้เถียงยังดำเนินต่อ|The organiser clarifies what happened. The argument continues.'],{when:s=>s.age>=18})
card('clinicbus',50,110,'clinic','รถรับส่งผู้ป่วย|A hospital shuttle','โรงพยาบาลเปิดจุดรับส่งใหม่ แต่เวลารถไม่ตรงกับนัดของคุณ|The new hospital shuttle runs at the wrong time for your appointment.',
 ['เลื่อนเวลาให้ตรงรถ|Change the appointment',{hp:6,finance:1},'คุณไปถึงตามนัดใหม่และประหยัดค่าเดินทาง|The new time works and saves you the fare.'],
 ['นัดเพื่อนร่วมทาง|Share a ride',s=>({cash:s.ties>=40?-100:-450,hp:7,ties:4}),'คนรู้จักในเส้นทางเดียวกันช่วยแบ่งค่าใช้จ่าย|Neighbours on the same route help split the fare.'])
card('pensionhelp',60,110,'civic','บริการผ่านแอป|An online-only service','การลงทะเบียนรับความช่วยเหลือต้องใช้แอปที่คุณไม่เคยใช้|A community benefit requires an unfamiliar app.',
 ['ไปที่จุดช่วยเหลือ|Visit the help desk',{cash:1000,hp:-4},'คุณรอเกือบทั้งวันก่อนลงทะเบียนสำเร็จ|You complete registration after a long wait.'],
 ['เรียนกับกลุ่มในชุมชน|Learn with neighbours',{cash:1000,skill:1,ties:4},'คุณลงทะเบียนสำเร็จและช่วยคนอื่นทำตามได้|You register successfully and help others do the same.'])

card('purchase',25,54,'home','บ้านหลังแรก|A first home','บ้านชุมชนราคา 100,000 บาท ดาวน์ 20,000 บาท ที่เหลือเป็นหนี้ในระบบ ดอกเบี้ย 1% ต่องวดชำระ|A community home costs ฿100,000. Put down ฿20,000 and borrow the rest at 1% per payment round.',
 ['ผ่อนบ้าน|Buy the home',{cash:-20000,debt:80000,property:100000,joy:8},'คุณมีบ้านแล้ว ค่าครองชีพขณะทำงานลดลงงวดละ 1,500 บาท ต้องผ่อนหนี้และดูแลบ้านเอง|You now own a home. Working expenses fall by ฿1,500 per round. Repayments and repairs are up to you.'],
 ['เช่าต่อ เก็บเงินไว้|Keep renting',{finance:1,joy:3},'คุณเก็บเงินก้อนไว้และย้ายที่อยู่ได้สะดวก|You keep your cash and the freedom to move.'],{when:s=>s.cash>=20000&&s.pay>=15000&&!s.property,weight:()=>10})
card('maintenance',27,95,'home','หลังคารั่ว|A leaking roof','ฝนตกหนักจนน้ำซึมลงผนัง ช่างเสนอราคาซ่อม 4,000 บาท|Rain is seeping into the walls. A roofer quotes ฿4,000.',
 ['ซ่อมทั้งจุด|Fix the leak',{cash:-4000,joy:5},'ฝนเข้าบ้านไม่ได้อีก มูลค่าบ้านยังเท่าเดิม|Your home stays dry and retains its value.'],
 ['อุดรอยรั่วชั่วคราว|Patch it for now',{cash:-500,property:-6000,hp:-3},'ประหยัดเงินวันนี้ แต่ผนังที่เสียหายทำให้ราคาประเมินบ้านลดลง|You spend less now. Wall damage lowers the value of your home.'],{when:s=>!!s.property,weight:()=>6})
card('downsizing',60,95,'home', 'ย้ายบ้านหลังเกษียณ|Moving after retirement','มีคนเสนอซื้อบ้านตามราคาประเมิน หากขายแล้วหนี้ที่ยังผ่อนอยู่จะไม่หายไป|A buyer offers the assessed value of your home. Selling will not erase outstanding loans.',
 ['ขายแล้วย้ายไปอยู่ใกล้ครอบครัว|Sell and move closer to family',s=>({cash:s.property,property:-s.property,ties:6}), 'คุณเปลี่ยนบ้านเป็นเงินสด ทรัพย์สินสุทธิเท่าเดิมก่อนคิดงบประจำงวด|You turn your home into cash. The sale itself leaves net worth unchanged.'],
 ['อยู่บ้านเดิม|Stay in your home',{joy:7,hp:3},'คุณยังอยู่ใกล้เพื่อนบ้านและเก็บบ้านไว้เป็นทรัพย์สิน|You keep your home and stay near familiar neighbours.'],{when:s=>!!s.property,weight:()=>6})
card('renthelp',20,56,'civic','ห้องเช่าราคาประหยัด|Affordable housing','ชุมชนเปิดรับสมัครห้องเช่าราคาประหยัด แต่ต้องไปยื่นเอกสารในวันทำงาน|An affordable housing scheme requires an in-person application on a workday.',
 ['ลางานไปยื่นเอง|Take time off to apply',{hp:-4,savings:3000},'คุณได้ห้องในโครงการและเก็บส่วนต่างค่าเช่าไว้เป็นเงินออม|You get a room and put the rent difference into savings.'],
 ['แชร์ค่าเช่ากับเพื่อน|Share rent with a friend',{ties:6,savings:1600,joy:-2},'คุณแบ่งค่าใช้จ่ายกันได้ แต่มีพื้นที่ส่วนตัวน้อยลง|Rent is easier to manage, though you have less privacy.'],{when:s=>!s.property&&s.cash<20000,weight:()=>5})
