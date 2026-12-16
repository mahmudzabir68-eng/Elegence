const {createCanvas,loadImage,GlobalFonts}=require('./work/node_modules/@napi-rs/canvas')
const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events')
const ff='ad/work/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
const dir='node_modules/@fontsource/'
for(const [name,f,w] of [['B','noto-sans-bengali',600],['R','noto-sans-bengali',400],['E','cormorant-garamond',600],['D','dm-sans',500]]){
 GlobalFonts.registerFromPath(dir+f+'/files/'+f+'-'+('BR'.includes(name)?'bengali':'latin')+'-'+w+'-normal.woff2',name)
}
const W=1080, tall=process.argv.includes('reel'),H=tall?1920:1350
const canvas=createCanvas(W,H),c=canvas.getContext('2d')
const paper='#faf5eb',ink='#32241c',wood='#70452c',brass='#d9b38a'
const frames=[
 ['57','আপনার ঘরের মাপে','বোর্ডের আসবাব','কাস্টম ফার্নিচার ও ইন্টেরিয়র',.48],
 ['m5','আলমারির ভেতরটাও','আপনার মতো করে','ঝোলানোর জায়গা, তাক আর ড্রয়ার',.48],
 ['43','রান্নাঘরের প্রতিটি কোণে','কাজের জায়গা','কিচেন ক্যাবিনেট ও কাউন্টার',.54],
 ['9','শিশুর ঘরে','খেলনা রাখার জায়গা','বেবি রুমের তাক ও ড্রয়ার',.52],
 ['29','এক ঘরেই পড়া, খেলা','আর ঘুমের আয়োজন','বাচ্চাদের ঘরের ইন্টেরিয়র',.42],
 ['m17','পুরো ঘরের সাজ','একসঙ্গে পরিকল্পনা করি','ফার্নিচার ও ইন্টেরিয়র',.53],
 ['43','ছবি ও মাপ','WhatsApp-এ পাঠান','',.65]
]
const art={}
function box(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function label(s,font,size,x,y,col=ink,align='left',limit=938){
 c.textAlign=align;c.fillStyle=col;c.font=size+'px '+font
 const m=c.measureText(s).width
 if(m>limit)c.font=Math.floor(size*limit/m)+'px '+font
 c.fillText(s,x,y)
}
function cover(img,x,y,w,h,z=1,pos=.5){
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 const k=Math.max(w/img.width,h/img.height)*z
 c.drawImage(img,x-(img.width*k-w)*pos,y-(img.height*k-h)*.5,img.width*k,img.height*k)
 c.restore()
}
function logo(y,color=ink){
 label('Elegence','E',91,W/2,y,color,'center')
}
function contact(y,color){
 label('WhatsApp   01324 679 931','D',49,540,y,color,'center')
 label('elegence.web.app','D',35,540,y+60,color,'center')
}
const cuts=[0,113,151,199,262,329,391,458]
const ids=['57','m5','43','9','29','m5','m17','57']
function scene(i,t){
 const p=t*25/((cuts[i+1]||600)-cuts[i])
 cover(art[ids[i]],0,0,W,H,1.012+.08*(i%2?p:1-p),[.49,.48,.55,.5,.38,.65,.54,.49][i]+.07*(p-.5))
 if(i===7){
  box(0,0,W,H,'rgba(31,19,10,.69)')
  label('Elegence','E',168,540,H*.45,paper,'center')
  box(425,H*.45+55,230,3,brass)
  label('WhatsApp','D',46,540,H*.45+152,paper,'center')
  label('01324 679 931','D',96,540,H*.45+261,paper,'center')
  label('elegence.web.app','D',44,540,H*.45+360,paper,'center')
 }else{
  c.save()
  c.shadowColor='rgba(30,15,8,.86)';c.shadowBlur=12;c.shadowOffsetY=2
  for(let j=0;j<2;j++)label('Elegence','E',88,540,tall?300:152,paper,'center')
  c.restore()
 }
}
async function main(){
 for(const id of ids)art[id]??=await loadImage('public/design-'+id+'.webp')

 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','25','-i','pipe:0','-i','ad/work/mixed.wav','-c:v','libx264','-preset','veryfast','-crf','17','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','ad/Elegence-Voice-'+(tall?'Reel':'Feed')+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'close')
 const prev=createCanvas(W,H)
 for(let f=0;f<600;f++){
 const i=cuts.findLastIndex(a=>a<=f),n=f-cuts[i]
 if(i>0&&n===0)prev.getContext('2d').drawImage(canvas,0,0)
 scene(i,n/25)
 if(i>0&&n<12){c.save();c.globalAlpha=(1-n/12)**1.3;c.drawImage(prev,0,0);c.restore()}
 if(!proc.stdin.write(Buffer.from(canvas.data())))await once(proc.stdin,'drain')
 }
 proc.stdin.end()
 if((await done)[0])throw Error('Encoder failed')
}
main().catch(e=>{console.error(e);process.exit(1)})

