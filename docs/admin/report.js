// fflate 0.8.2 (MIT, see vendor/LICENSE). Inline strings keep player names as plain text.
function workbook(rows){
  const xml={},ns='http://schemas.openxmlformats.org/'
  const put=(path,body)=>xml[path]=fflate.strToU8('<?xml version="1.0" encoding="UTF-8"?>'+body)
  const main=ns+'spreadsheetml/2006/main', rel=ns+'officeDocument/2006/relationships'
  const types='application/vnd.openxmlformats-officedocument.spreadsheetml.'
  const link=(file,kind)=>'<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+rel+'/'+kind+'" Target="'+file+'"/></Relationships>'
  put('_rels/.rels',link('xl/workbook.xml','officeDocument'))
  put('xl/_rels/workbook.xml.rels',link('worksheets/sheet1.xml','worksheet'))
  put('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="'+types+'sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="'+types+'worksheet+xml"/></Types>')
  put('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets><sheet name="ReBirth Siam" sheetId="1" r:id="rId1"/></sheets></workbook>')
  const cell=v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</t></is></c>'
  const cols=[24,25,18,14,24,20,22,24].map((w,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+w+'" customWidth="1"/>').join('')
  const data=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map(cell).join('')+'</row>').join('')
  put('xl/worksheets/sheet1.xml','<worksheet xmlns="'+main+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+data+'</sheetData><autoFilter ref="A1:H'+rows.length+'"/></worksheet>')
  return fflate.zipSync(xml)
}
const form=document.querySelector('form'), field=form.querySelector('input'), statusBox=document.querySelector('output')
form.onsubmit=async event=>{
  event.preventDefault()
  const key=field.value.trim()
  field.value=''
  form.querySelector('button').disabled=true
  statusBox.textContent='กำลังเตรียมข้อมูล…'
  try{
    const rows=[['เริ่มเล่น (เวลาไทย)','ชื่อในเกม','สถานะ','อายุสุดท้าย','อาชีพล่าสุด','เวลาเล่น (วินาที)','ทรัพย์สุทธิ (บาท)','สาเหตุจบชีวิต']]
    for(let page=0;;page++){
      const response=await fetch('https://rebirth-siam-nox834.sleekart128.chatgpt.site/api/report?page='+page,{
        method:'POST',headers:{'X-Developer-Key':key},cache:'no-store',credentials:'omit',redirect:'error'})
      if(response.status===401)throw Error('รหัสผู้พัฒนาไม่ถูกต้อง')
      if(!response.ok)throw Error('โหลดรายงานไม่สำเร็จ')
      const {results}=await response.json()
      for(const r of results){
        const date=new Date(r.start+7*3600000).toISOString().slice(0,19).replace('T',' ')
        rows.push([date,r.name,r.finished?'จบแล้ว':'เริ่มเล่น',r.age,jobs[r.job]?.[0].split('|')[0],r.seconds,r.net,r.cause])
      }
      if(results.length<500)break
    }
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([workbook(rows)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
    link.download='ReBirth-Siam-'+new Date().toISOString().slice(0,10)+'.xlsx'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    statusBox.textContent='ดาวน์โหลดแล้ว '+(rows.length-1)+' รอบ'
  }catch(e){statusBox.textContent=e.message}
  finally{form.querySelector('button').disabled=false}
}
