// Original score. Each digit is an eighth note in a pentatonic scale, 0 is a rest.
const music=(()=>{
  const scale=[0,62,64,67,69,71,74,76,79,81]
  const chords=[
    [43,55,59,62,69], [42,54,57,62,64], [40,52,55,59,62], [36,52,55,60,62],
    [35,50,55,59,62], [45,52,55,60,64], [36,52,55,59,62], [38,50,57,62,66]
  ]
  const melody=[
    '00345060','04001040','50032032','00001020','30305060','70060540','50302030','40000000',
    '00345068','06004010','50503200','20403000','00506054','20304070','60504030','01004000',
    '00000000','01002010','00000000','02304030','00000000','02003000','40003020','10000000',
    '80605060','04006070','80507650','03002000','15006054','20304050','60004020','30000000'
  ]
  const cues={
    start:[67,71,74,79], offer:[64,71,76], gain:[67,74,76], loss:[64,62,55],
    choose:[69,74], stats:[62,67], history:[67,69], end:[74,71,69,67,55],
    close:[55], next:[64], tap:[72]
  }
  let ctx,bgm,fx,timer,time,beat=0,quiet=false,enabled=false
  const step=60/86/2
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    ctx=new Audio()
    bgm=ctx.createGain();fx=ctx.createGain()
    bgm.gain.value=fx.gain.value=0
    bgm.connect(ctx.destination);fx.connect(ctx.destination)
    const echo=ctx.createDelay(),level=ctx.createGain()
    echo.delayTime.value=step*1.5;level.gain.value=.14
    bgm.connect(echo).connect(level).connect(ctx.destination)
  }
  function tone(bus,note,at,length,peak,type='sine',attack=.009){
    const src=ctx.createOscillator(),env=ctx.createGain()
    src.type=type;src.frequency.value=440*2**((note-69)/12)
    env.gain.setValueAtTime(0,at)
    env.gain.linearRampToValueAtTime(peak,at+attack)
    env.gain.exponentialRampToValueAtTime(.00001,at+length)
    src.connect(env).connect(bus);src.start(at);src.stop(at+length+.01)
  }
  function score(n,t){
    const bar=Math.floor(n/8)%melody.length, i=n%8, chord=chords[bar%8]
    if(!i){
      tone(bgm,chord[0],t,3,.105,'sine',.04)
      for(const pitch of chord.slice(1,4))tone(bgm,pitch,t,3.4,.022,'sine',.4)
    }
    if(i%2===0||(!quiet&&i===5)){
      const pitch=chord[[1,0,3,0,2,4,3,0][i]]
      tone(bgm,pitch,t,1.1,.034,'triangle')
    }
    const pitch=scale[melody[bar][i]]
    if(pitch&&(!quiet||i%2===0)){
      tone(bgm,pitch,t,1.6,.057)
      tone(bgm,pitch+12.04,t,.57,.014)
      tone(bgm,pitch+19.1,t,.17,.008)
    }
    if(!quiet&&(i===2||i===6)){
      tone(bgm,81,t,.09,.007,'triangle')
      tone(bgm,103,t,.14,.004)
    }
  }
  function schedule(){
    if(time<ctx.currentTime)time=ctx.currentTime+.025
    while(time<ctx.currentTime+.18){score(beat++,time);time+=step}
  }
  function play(on,mix){
    enabled=on&&!document.hidden
    if(!ctx&&enabled){try{init()}catch{return}}
    if(!ctx)return
    if(!enabled){
      clearInterval(timer);timer=null
      ctx.suspend().catch(()=>{})
      return
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    bgm.gain.setTargetAtTime(mix.music*.018,ctx.currentTime,.025)
    fx.gain.setTargetAtTime(mix.effects*.015,ctx.currentTime,.015)
    if(!timer){time=ctx.currentTime+.025;schedule();timer=setInterval(schedule,90)}
  }
  function cue(id){
    if(!ctx||!enabled)return
    const notes=cues[id]||cues.tap, ending=id==='end'
    notes.forEach((note,i)=>{
      const t=ctx.currentTime+.008+i*(ending ? .32 : .092)
      tone(fx,note,t,ending ? 2.6 : notes.length>1 ? .56 : .15,.095)
      tone(fx,note+12,t,.095,.026,'triangle',.003)
    })
  }
  return {play,cue,soft(value){quiet=value}}
})()
