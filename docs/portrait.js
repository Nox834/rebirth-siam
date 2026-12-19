// Draw a layered sprite on a small grid; CSS scales it without smoothing.
function portrait(s){
  const {gender,look,tier}=s.person, age=s.age
  const kid=age<13, student=age>=13&&age<18, elder=age>=60
  const cloth=jobs[s.job]?.[3], rich=age<18?tier>2:net(s)>=30000
  const c=document.createElement('canvas'), g=c.getContext('2d')
  c.width=48;c.height=76
  const dark='#281f30', black='#3a2930', skin='#ffc48e', shade='#d8875e', white='#fff7da', amber='#ffbd48'
  const hair=elder?'#92868d':look===2?'#713d35':'#452e32'
  const shine=elder?'#dcd2c5':look===2?'#bc7051':'#855046'
  const coat=student?white:elder?'#438d88':kid?['#e46d35','#31998e','#4380a7'][gender]:
    ({office:'#386183',shop:'#d6773a',tech:'#447567'})[cloth]||(rich?'#7d5584':'#288c8c')
  const r=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  function oval(color,x,y,w,h){
    for(let i=-h;i<=h;i++){
      const k=Math.round(w*Math.sqrt(1-(i/(h+.3))**2))
      r(color,x-k,y+i,k*2+1,1)
    }
  }
  function path(color,...points){
    g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    g.closePath();g.fillStyle=color;g.fill()
  }
  const stripe=(color,x,y,w,n,slope=1)=>{for(let i=0;i<n;i++)r(color,x+i*slope,y+i,w,1)}
  // Silhouette and uniform
  let shift=kid?10:elder?3:0
  g.translate(0,shift)
  if(age&&gender===1){oval(dark,24,27,17,17);oval(black,24,27,16,16)}
  if(age===0){
    oval(dark,24,44,15,21);oval(coat,24,44,13,19)
    stripe(white,12,36,4,18);stripe('#193a52',34,37,5,20,-1);stripe(white,34,36,3,20,-1)
  }else{
    const y=71-shift
    for(const x of [13,25]){
      r(dark,x,49,10,y-47);r('#3b4b68',x+2,50,6,y-50);r('#60708a',x+2,54,2,y-56)
      r(dark,x-1,y-3,12,6);r(rich?'#b46a37':white,x,y-2,9,3);r('#846655',x-1,y+1,11,1)
    }
    for(const x of [8,34]){
      oval(dark,x+2,46,4,10);oval(shade,x+2,47,3,8);oval(skin,x+2,47,2,7)
      oval(dark,x+2,41,5,6);oval(coat,x+2,41,4,5);r(white,x-1,44,7,1)
    }
    r(dark,12,34,24,20);r(coat,14,35,20,17);r('#0002',14,36,3,16);r('#fff3',30,37,2,14)
    path(shade,18,34,29,34,24,41)
    path(white,16,35,21,36,24,41,20,44);path(white,32,35,27,36,24,41,28,44)
    if(kid||cloth==='shop'){
      for(let x of [16,29])r('#274560',x,36,3,13)
      r('#274560',16,43,16,10);r('#4a6885',20,46,8,5)
      for(let x of [17,29])r(amber,x,43,2,2)
    }else if(elder){
      for(let [x,y] of [[18,44],[28,48],[30,41],[21,49],[9,40],[35,41]]){r(white,x-1,y,3,1);r(white,x,y-1,1,3);r(amber,x,y,1,1)}
    }else if(cloth==='office'||student){
      path(student?'#263856':amber,21,40,27,40,25,43,26,49,24,51,21,49,23,43)
    }else{stripe(black,31,35,4,18,-1);stripe('#ad6242',32,35,2,18,-1);r(dark,11,49,12,9);r('#b96f45',12,50,10,7);r(amber,16,52,3,2)}
    if(rich){r(dark,34,49,7,3);r(amber,35,49,5,2);r(white,36,48,2,3)}
  }
  // Face and expression
  oval(dark,24,19,16,16);oval(hair,24,19,15,15)
  for(const x of [10,38]){oval(dark,x,25,3,4);oval(shade,x,25,2,3)}
  oval(dark,24,24,14,13);oval(shade,24,24,13,12);oval(skin,24,23,12,12)
  for(let x of [18,29]){
    r(black,x-2,19,5,1);r(white,x-3,23,6,5);r(dark,x-2,22,4,6);r('#8a4c39',x-1,26,3,1)
    r(white,x-1,23,1,2);r('#f29470',x-3,29,5,1)
    if(elder)r(shade,x-2,30,4,1)
  }
  r('#913b34',22,31,4,1);r('#913b34',26,s.joy<38?32:30,1,1)
  oval(hair,24,12,13,7)
  path(hair,9,15,20,10,35,11,39,15,37,26,31,14,22,21,24,16,13,22,11,27)
  stripe(shine,21,7,4,5,-1);stripe(shine,28,8,2,3);r(shine,13,14,3,1)
  if(!age){
    g.beginPath();g.rect(0,0,48,19);g.clip()
    oval(dark,24,13,17,11);oval(coat,24,13,15,10)
    r(dark,7,13,35,6);r(white,8,14,33,4);oval(white,24,3,4,3)
    return '<img class="sprite" alt="" src="'+c.toDataURL()+'">'
  }
  if(gender===0){path(dark,10,13,8,6,17,9,29,1,29,9);path(hair,12,11,10,8,18,10,27,4,28,11)}
  if(gender===1){oval(dark,34,8,7,7);oval(hair,34,8,6,6);r(shine,32,4,5,2);r(coat,31,12,9,2)}
  if(gender===2)for(const x of [13,20,28,35]){oval(hair,x,12,5,5);r(shine,x-2,9,3,2)}
  if(elder||look===1){for(let x of [13,24]){r(dark,x,21,10,1);r(dark,x,22,1,6);r(dark,x+9,22,1,6);r(dark,x+1,28,8,1)}r(dark,22,23,3,1)}
  if(look===2){r(amber,33,14,7,2);r(amber,35,12,2,6);r(white,35,14,2,2)}
  if(rich&&age>0)r(amber,37,28,2,3)
  return '<img class="sprite" alt="" src="'+c.toDataURL()+'">'
}
