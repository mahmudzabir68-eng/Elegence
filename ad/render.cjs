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
function scene(i,t,poster=false){
 const [id,a,b,sub,anchor]=frames[i],dark=i%2===1,fg=dark?paper:ink,bg=dark?ink:paper
 const offset=tall?166:0,top=offset+145, photoH=tall?840:655
 const progress=Math.min(1,t/3), move=1-Math.pow(1-Math.min(1,t/.52),3)
 box(0,0,W,H,bg)
 if(i===6){
 cover(art[id],0,0,W,H,1.04+.045*progress,.55)
 box(0,0,W,H,'rgba(37,22,14,.55)')
 const mid=H/2-(tall?60:0)
 box(65,mid-422,950,844,paper)
 logo(mid-252)
 box(415,mid-182,250,2,wood)
 label(a,'B',65,540,mid-48,ink,'center')
 label('WhatsApp-','D',66,620,mid+53,wood,'right')
 label('এ পাঠান','B',64,624,mid+53,wood)
 box(182,mid+125,716,125,wood)
 label('01324 679 931','D',74,540,mid+213,paper,'center')
 label('elegence.web.app','D',44,540,mid+345,ink,'center')
 return
 }
 logo(offset+98,fg)
 cover(art[id],0,top,W,photoH,1.01+.065*(i%2?1-progress:progress),anchor+.035*progress)
 const y=top+photoH
 box(0,y-52,263,52,bg)
 label('নমুনা ডিজাইন','R',28,30,y-16,fg)
 const left=70
 c.save()
 c.translate(0,18*(1-move))
 if(!poster){
 box(left,y+73,90+58*move,3,dark?brass:wood)
 label(sub,'R',36,left+177,y+87,dark?brass:wood)
 label(a,'B',83,left,y+221,fg)
 label(b,'B',88,left,y+340,dark?brass:wood)
 box(left,y+404,925,1,dark?'#927664':'#c7b29c')
 label('elegence.web.app','D',34,left,y+467,fg)
 label('WhatsApp   01324 679 931','D',33,993,y+467,fg,'right')
 }else{
 label('আপনার ঘরের মাপে','B',82,540,y+118,ink,'center')
 label('বোর্ডের আসবাব ও ইন্টেরিয়র','B',73,540,y+222,wood,'center')
 label('পছন্দের ডিজাইনের ছবি ও মাপ পাঠান','R',40,540,y+300,ink,'center')
 box(0,y+350,W,H-y-350,ink)
 contact(y+437,paper)
 }
 c.restore()
}
async function main(){
 for(const [id] of frames)art[id]??=await loadImage('public/design-'+id+'.webp')
 if(!tall){scene(2,1,true);fs.writeFileSync('ad/Elegence-Poster.png',canvas.toBuffer('image/png'))}
 for(let i=0;i<7;i++){scene(i,1);fs.writeFileSync('ad/work/'+H+'-'+i+'.jpg',canvas.toBuffer('image/jpeg',90))}
 if(process.argv.includes('preview'))return
 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','25','-i','pipe:0','-f','s16le','-ar','48000','-ac','2','-i','ad/work/music.pcm','-c:v','libx264','-preset','veryfast','-crf','17','-threads','4','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','ad/Elegence-'+(tall?'Reel':'Feed')+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'close')
 const prev=createCanvas(W,H)
 for(let f=0;f<525;f++){
 const i=Math.floor(f/75),n=f%75
 if(i>0&&n===0)prev.getContext('2d').drawImage(canvas,0,0)
 scene(i,n/25)
 if(i>0&&n<9){c.save();c.globalAlpha=(1-n/9)**1.3;c.drawImage(prev,0,0);c.restore()}
 if(!proc.stdin.write(Buffer.from(canvas.data())))await once(proc.stdin,'drain')
 }
 proc.stdin.end()
 if((await done)[0])throw Error('Encoder failed')
}
main().catch(e=>{console.error(e);process.exit(1)})

