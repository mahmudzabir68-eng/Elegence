const fs=require('fs')
const rate=48000, seconds=24, len=seconds*rate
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

const harmony=[[38,57,61,64,66],[35,54,57,61,62],[31,55,59,62,66],[33,52,57,59,64],[38,54,57,61,64],[35,54,57,61,66],[31,55,59,62,66],[33,56,61,64,69],[31,55,59,62,66],[38,54,57,61,64]]
function noise(start,dur,amp,wind){
 let v=0
 for(let j=0;j<dur*rate;j++){
 let a=j/(dur*rate);v=.89*v+.11*(Math.random()*2-1)
 signal[Math.floor(start*rate)+j]+=v*amp*(wind?Math.sin(Math.PI*a)**2:Math.exp(-8*a))
 }
}
harmony.forEach(([root,...ns],i)=>{
 let t=i*2.4
 tone(t,root,2.2,.175)
 ns.forEach((n,j)=>{tone(t+.042*j,n,2.4,.08);tone(t+.02*j,n,2.7,.049,'pad')})
 for(let j=0;j<8&&i<9;j++){
 if((j+i)%3!==1)tone(t+j*.3,ns[[0,2,3,1,2,0,3,2][j]]+12,1.32,.046+(j%2?.007:.019))
 if(i>1){noise(t+j*.3,.112,.088,false);if(j%4===0)tone(t+j*.3,0,.44,.15,'kick');if(j%4===2)noise(t+j*.3,.23,.22,false)}
 }
})
for(let t of [.73,1.15,1.69,1.92,2.27,2.78,3.26,8.97,9.48,10.33]){
 noise(t,.12,.48,false);tone(t,49,.12,.085);tone(t,61,.08,.045)
}
for(let t of [4.3,6.55,8.08,10.1,12.5,14.12,15.64,17.92,19.3])noise(t,t===19.3?1.4:.63,.24,true)
;[69,73,76,78].forEach((n,i)=>tone(20.42+i*.29,n,2.35,.099))
const out=Buffer.alloc(len*4)
for(let i=0;i<len;i++){
 const amp=Math.min(1,i/1400,(len-i)/70000)
 for(let ch=0;ch<2;ch++){
 const sample=signal[i]+.18*(signal[i-(ch?13500:9000)]||0)+.09*(signal[i-27000]||0)
 out.writeInt16LE(Math.round(amp*31000*Math.tanh(sample*1.45)),4*i+2*ch)
 }
}
fs.writeFileSync('ad/work/score.pcm',out)

