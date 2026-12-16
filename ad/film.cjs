const {createCanvas,loadImage,GlobalFonts}=require('./work/node_modules/@napi-rs/canvas')
const fs=require('fs'),{spawn}=require('child_process'),{once}=require('events')
const ff='ad/work/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe'
for(const [n,f,w] of [['E','cormorant-garamond',600],['D','dm-sans',500]])GlobalFonts.registerFromPath('node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2',n)
const W=1080,H=process.argv.includes('reel')?1920:1350,canvas=createCanvas(W,H),c=canvas.getContext('2d'),art={}
const ids='m5 m3 m6 m2 m13 m15 43 m25 9 0 29 21 58 57 m17 42 18 54 m14 m23'.split(' ')
const clamp=x=>Math.min(1,Math.max(0,x)),ease=x=>clamp(x)**2*(3-2*clamp(x)),paper='#f6eddd',dark='#291d17'
let seed=234
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function text(s,y,font,color=paper){c.font=font;c.fillStyle=color;c.textAlign='center';c.fillText(s,540,y)}
function photo(id,x,y,w,h,z=1,p=.5,q=.5){
 let im=art[id],k=Math.max(w/im.width,h/im.height)*z
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
 c.drawImage(im,x-(im.width*k-w)*p,y-(im.height*k-h)*q,im.width*k,im.height*k);c.restore()
}
let grain=createCanvas(500,800),g=grain.getContext('2d')
for(let i=0;i<1500;i++){
 g.fillStyle=rand()<.5?'rgba(25,10,4,.055)':'rgba(245,215,172,.07)'
 g.fillRect(rand()*500,rand()*1040-280,rand()*4,rand()*790)
}
let cam,slope,scale,cy
function P([x,y,z]){return [540+scale*(x*Math.cos(cam)-z*Math.sin(cam)),cy+scale*(y+slope*(x*Math.sin(cam)+z*Math.cos(cam)))]}
function poly(a,color,wood=false){
 let ps=a.map(P);c.beginPath();ps.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fillStyle=color;c.fill()
 c.lineWidth=1;c.strokeStyle='rgba(36,20,8,.25)';c.stroke()
 if(wood){let [[x,y],[u,v],,[r,s]]=ps;c.save();c.transform((u-x)/500,(v-y)/500,(r-x)/800,(s-y)/800,x,y);c.drawImage(grain,0,0);c.restore()}
}
const walnut=['#875634','#583722','#b48a62'],oak=['#c69a6d','#876044','#e1be92'],cream=['#e0d4bd','#b09b83','#fff2dc'],gold=['#dfb56c','#967041','#ffdfa3'],black=['#493526','#332319','#745741']
function cube(x,y,z,w,h,d,m=walnut){
 let A=[x,y,z],B=[x+w,y,z],C=[x+w,y,z+d],D=[x,y,z+d],down=([u,v,s])=>[u,v+h,s]
 if(cam>=0)poly([B,C,down(C),down(B)],m[1],true)
 else poly([A,D,down(D),down(A)],m[1],true)
 poly([A,B,C,D],m[2])
 poly([D,C,down(C),down(D)],m[0],m!==gold)
}
function line(a,b,color,w=2){c.beginPath();c.moveTo(...P(a));c.lineTo(...P(b));c.lineWidth=w;c.strokeStyle=color;c.stroke()}
function studio(t){
 const bg=c.createRadialGradient(300,H*.28,10,530,H*.5,H*.8);bg.addColorStop(0,'#fff9ef');bg.addColorStop(1,'#c9b59d');rect(0,0,W,H,bg)
 cam=.57*(1-ease(t/5.4));slope=.32-.32*ease(t/5.2);scale=3.55+(.45*ease(t/4))+2.4*ease((t-5)/1);cy=H*.535
 for(let i=-420;i<=420;i+=30){line([i,121,-440],[i,121,540],'#76543724',1);line([-550,121,i],[550,121,i],'#76543724',1)}
 c.save();c.translate(...P([0,121,0]));c.scale(1,.2);const sh=c.createRadialGradient(0,0,10,0,0,530);sh.addColorStop(0,'#33251588');sh.addColorStop(1,'#33251500');rect(-540,-540,1080,1080,sh);c.restore()
 let l=ease((t+.2)/.7)
 for(let x of [-99,99]){line([x,121,31],[x,121-250*l,31],'#654832');line([x-4,-125,31],[x+4,-133,31],'#654832')}
 line([-105,-129,31],[-105+210*l,-129,31],'#654832')
 if(t<2){c.save();c.globalAlpha=1-ease((t-1)/1);for(let y of [-112,112])for(let z of [-30,30])line([-90,y,z],[-90+180*l,y,z],'#795030');c.restore()}
 const fly=(a,n)=>n*(1-ease((t-a)/.62))
 cube(-86,113+fly(.1,250),-27,172,8,52,black)
 cube(-90,107+fly(.15,240),-30,180,6,60)
 cube(-87,-107-fly(.52,480),-30,174,214,3,black)
 for(let x of [-90,85,-32,27])cube(x+fly(x===-90?.63:x===85?.8:1.08,x<0?-300:300),-107,-30,5,214,60)
 for(let j=0;j<5;j++){
 let x=j%2?32:-85,y=-69+Math.floor(j/2)*52
 cube(x+fly(1.25+j*.105,x<0?-300:300),y,-26,53,4,54,oak)
 }
 cube(-27,-68-fly(1.42,390),-26,54,4,54,oak)
 cube(-27,-48-fly(1.59,390),4,54,2,3,gold)
 for(let j=0;j<3;j++){
 let x=[-85,-27,32][j],z=fly(1.85+j*.16,130)
 for(let base of [56,82]){let y=base+fly(1.55+j*.15,310);cube(x,y,z-22,53,24,51,oak);cube(x+18,y+6,z+29,17,1.5,2,gold)}
 }
 cube(-90,-113-fly(2.16,270),-30,180,6,60)
 const a=ease((t-4.32)/1.32)*1.58
 for(let sign of [-1,1]){
 let x=sign*(90+fly(2.65,320)),end=x-sign*89.6*Math.cos(a),z=32+89.6*Math.sin(a)
 function flap(u,v,y,h,col){let pt=(r,b)=>[x+(end-x)*r,b,32+(z-32)*r];poly([pt(u,y),pt(v,y),pt(v,y+h),pt(u,y+h)],col,true)}
 flap(0,1,-112,224,'#a36f46');flap(.035,.965,-109,218,'#b48359')
 for(let j=0;j<12;j++)flap(.05+j*.021,.058+j*.021,-109,218,'#754529')
 flap(.924,.944,-29,65,'#efc981')
 }
 if(t>4.48){let r=ease((t-4.48)/1.52);c.save();c.beginPath();c.rect(540-542*r,H*(1-r)/2,1084*r,H*r);c.clip();photo('m5',0,0,W,H,1.25-.24*r);c.restore()}
}
function kitchen(t){
 cam=-.38+.35*ease(t/2.4);slope=.29;scale=3.9+.48*ease(t/2.4);cy=H*.53
 rect(0,0,W,H,'#e9dfcf')
 for(let j=-400;j<500;j+=34)line([-420,98,j],[420,98,j],'#cabcac')
 cube(-119,-127,-40,238,225,6,black)
 for(let i=0;i<5;i++){
 let x=-111+i*44.5,y=37+320*(1-ease((t-i*.065)/.54)),b=-103-300*(1-ease((t-.3-i*.06)/.5))
 cube(x,y,-34,44,61,56,walnut);cube(x+1,y+1,22,42,55,2,oak);cube(x+13,y+5,24,18,1.5,2,gold)
 cube(x,b,-34,44,73,32,cream);cube(x+2,b+2,-2,40,69,2,cream);cube(x+35,b+53,0,1.5,14,2,gold)
 }
 cube(-114-360*(1-ease((t-.65)/.6)),32,-35,228,5,64,cream)
 let x=320*(1-ease((t-1)/.64))
 cube(x-74,38,61,148,60,58,black)
 for(let j=0;j<48;j++)cube(x-72+j*3,38,119,2,58,2,walnut)
 cube(x-80,32-300*(1-ease((t-1.39)/.58)),54,160,6,74,oak)
}
function reveal(t,id,vertical=true){
 for(let j=0;j<3;j++){
 let p=ease((t-j*.09)/.52)
 c.save();c.beginPath()
 if(vertical)c.rect(j*360,j%2?H*(1-p):0,360,H*p)
 else c.rect(j%2?W*(1-p):0,j*H/3,W*p,H/3)
 c.clip();photo(id,0,0,W,H,1.12-.1*p);c.restore()
 }
}
function frame(t){
 if(t<6)studio(t)
 else if(t<8.4){
 photo('m5',0,0,W,H,1.01+(t-6)*.07)
 for(let i=0;i<3;i++){
 let p=ease((t-6.56-i*.22)/.57),x=(i%2?-1:1)*W*(1-p)
 photo(['m3','m6','m2'][i],x,i*H/3,W,H/3,1.14,.28+(t-6)*.16)
 rect(x,i*H/3,W,5,paper)
 }
 }else if(t<10.8){kitchen(t-8.4);reveal(t-10.1,'43')}
 else if(t<13.2){
 photo('43',0,0,W,H,1.02+.05*(t-10.8),.42+.07*(t-10.8))
 let y=H*(1-.51*ease((t-11.75)/.65))
 photo('m15',0,y,W,H*.51,1.18,.51-.11*(t-12));rect(0,y,W,6,paper)
 reveal(t-12.5,'9',false)
 }else if(t<16.8){
 let r=ease((t-14.1)/.78),s=ease((t-15.6)/.78)
 photo('9',0,-H*.5*r,W,H,1.02+.065*(t-13.2))
 photo('0',0,H-H*.5*r,W,H*.5,1.24-.06*(t-13.2));rect(0,H-H*.5*r,W,6,paper)
 for(let i=0;i<2;i++){let x=(i?-1:1)*W*(1-s);photo(i?'21':'29',x,i*H*.5,W,H*.5,1.08,.58-.15*s);rect(x,i*H*.5,W,6,paper)}
 }else if(t<19.2){
 photo('58',0,0,W,H,1.18-(t-16.8)*.072,.42)
 reveal(t-17.95,'57')
 }else{
 let r=ease((t-19.2)/1.48),w=1080/(1+3.7*r),h=H/(1+4*r)
 rect(0,0,W,H,dark)
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
 let xx=540+(x-.5)*w,yy=H/2+(y-.5)*h
 if(xx>=W||yy>=H||xx+w<=0||yy+h<=0)continue
 photo(ids[(13+x+5*y+20)%20],xx,yy,w-5*r,h-5*r,1.02)
 }
 let b=ease((t-20.05)/.95)
 rect(0,0,W,H,'rgba(36,24,17,'+b*.93+')')
 c.save();c.globalAlpha=ease((t-20.12)/.62)
 text('Elegence',H*.46+50*(1-b),'196px E')
 rect(540-b*108,H*.46+62,216*b,3,'#c9a373')
 c.globalAlpha=ease((t-20.58)/.5)
 text('WhatsApp',H*.46+153,'43px D')
 text('01324 679 931',H*.46+254,'92px D')
 text('elegence.web.app',H*.46+352,'44px D')
 c.restore()
 }
 if(t<19.2){c.save();c.globalAlpha=1-ease((t-18.65)/.55)
 let light=t>=5.46&&t<8.4||t>=10.65
 if(t<5.46||t>=8.4&&t<10.65){rect(332,H===1350?22:165,416,112,paper)}if(light){c.shadowColor='#24190f';c.shadowBlur=10;c.shadowOffsetY=2}
 for(let i=0;i<2;i++)text('Elegence',(H===1350?110:252),'82px E',light?paper:dark);c.restore()}
}
async function main(){
 for(let id of ids)art[id]=await loadImage('public/design-'+id+'.webp')
 if(process.argv.includes('test')){
 let a=createCanvas(1080,Math.round(H/6)*4),g=a.getContext('2d')
 ;[.38,1,1.68,2.35,3.6,4.9,5.4,6.3,7.8,8.7,9.45,10.1,11.5,12.45,13.8,15.1,16.6,17.5,18.8,19.8,20.3,20.7,21.4,23].forEach((t,i)=>{frame(t);g.drawImage(canvas,i%6*180,Math.floor(i/6)*H/6,180,H/6)})
 fs.writeFileSync('ad/work/board'+H+'.jpg',a.toBuffer('image/jpeg',90));return}
 const proc=spawn(ff,['-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r','25','-i','pipe:0','-f','s16le','-ar','48000','-ac','2','-i','ad/work/score.pcm','-c:v','libx264','-preset','veryfast','-crf','16','-threads','5','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','ad/Elegence-Studio-'+(H===1920?'Reel':'Feed')+'.mp4'],{stdio:['pipe','inherit','inherit']})
 const done=once(proc,'close')
 for(let f=0;f<600;f++){frame(f/25);if(!proc.stdin.write(Buffer.from(canvas.data())))await once(proc.stdin,'drain')}
 proc.stdin.end();if((await done)[0])throw Error('encoder')
}
main().catch(e=>{console.error(e);process.exit(1)})

