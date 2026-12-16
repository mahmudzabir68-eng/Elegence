const fs=require('fs')
const rate=48000, seconds=21, len=seconds*rate
const signal=new Float32Array(len)
const tau=2*Math.PI
const hz=n=>440*Math.pow(2,(n-69)/12)
function tone(start,note,duration,volume,type='keys'){
 const w=tau*hz(note), first=Math.round(start*rate)
 for(let i=0;i<rate*duration&&first+i<len;i++){
  const t=i/rate
  const fade=Math.min(1,(duration-t)*6)
  let y
  if(type==='pad')y=(Math.sin(w*t)+Math.sin(w*1.002*t))*.5*Math.min(1,t*2.5)*Math.min(1,(duration-t)*1.4)
  else if(type==='kick')y=Math.sin(tau*(52*t+2.2*(1-Math.exp(-40*t))))*Math.exp(-14*t)
  else y=Math.min(1,t*105)*Math.exp(-2.35*t)*(Math.sin(w*t+.64*Math.exp(-6*t)*Math.sin(2*w*t))+.16*Math.sin(2.003*w*t)+.06*Math.sin(3*w*t))
  signal[first+i]+=y*volume*fade
 }
}
const chords=[[38,57,61,64,66],[33,56,59,61,64],[35,54,57,61,62],[31,55,59,62,66],[40,55,59,62,66],[33,52,57,59,64],[38,54,57,61,64]]
const melodies=[[69,73,76],[71,68,64],[66,69,73],[74,71,69],[67,71,76],[73,71,69],[66,64,62]]
for(let b=0;b<7;b++){
 const [root,...chord]=chords[b],t=b*3
 tone(t,root,2.8,.23);tone(t+.03,root+12,3,.085,'pad')
 chord.forEach((n,i)=>{tone(t+i*.038,n,2.65,.095);tone(t+i*.05,n,3.35,.047,'pad')})
 melodies[b].forEach((n,i)=>tone(t+[.38,1.51,2.25][i],n,2,.105))
 if(b<6){
 tone(t,0,.44,.16,'kick');tone(t+1.5,0,.38,.09,'kick')
 tone(t+1.88,root+12,.9,.12)
 for(let j=0;j<4;j++)tone(t+j*.75+.375, chord[j]+12,.65,.035)
 }
}
const out=Buffer.alloc(len*4)
for(let i=0;i<len;i++){
 const amp=Math.min(1,i/1400,(len-i)/70000)
 for(let ch=0;ch<2;ch++){
 const sample=signal[i]+.18*(signal[i-(ch?13500:9000)]||0)+.09*(signal[i-27000]||0)
 out.writeInt16LE(Math.round(amp*31000*Math.tanh(sample*1.45)),4*i+2*ch)
 }
}
fs.writeFileSync('ad/work/music.pcm',out)
