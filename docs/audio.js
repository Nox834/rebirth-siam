// An original pentatonic loop. Start only after a gesture.
const music=(()=>{
  let ctx, timer, beat=0
  function chime(freq,duration=.22,volume=.04,type='sine'){
    if(!window.AudioContext)return
    ctx??=new AudioContext()
    if(ctx.state==='suspended')ctx.resume()
    const source=ctx.createOscillator(), gain=ctx.createGain(), time=ctx.currentTime
    source.type=type;source.frequency.value=freq
    gain.gain.setValueAtTime(0,time)
    gain.gain.linearRampToValueAtTime(volume,time+.018)
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration)
    source.connect(gain).connect(ctx.destination);source.start();source.stop(time+duration)
  }
  const notes=[0,4,7,9,12,9,7,4,2,7,9,14,16,14,9,7,4,7,12,16,19,16,14,12,9,7,4,2,7,4,2,4]
  function tick(){
    if(document.hidden)return
    if(beat%4===0)chime([130.81,110,87.31,98][(beat/8)|0],2.6,.033,'triangle')
    if(beat%8!==7)chime(261.63*2**(notes[beat]/12),1.5,.019)
    beat=(beat+1)%notes.length
  }
  return {play(on){
    if(on&&!timer){tick();timer=setInterval(tick,436)}
    if(!on){clearInterval(timer);timer=null}
  },tap:positive=>chime(positive?784:523)}
})()
