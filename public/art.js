'use strict'
const canvas=document.querySelector('canvas'),atlas=new Image,burst=new Image
let g=canvas.getContext('2d')
atlas.src='assets/sky.png';burst.src='assets/pickups/collect-burst/collect-burst.png'
g.imageSmoothingEnabled=false
const ink='#101731',navy='#1b294b',edge='#536891',snow='#fffceb',dim='#abbddd',gold='#ffcf50',mint='#64f7b3',pink='#ff6575',cyan='#6be3ff'
const colors=[dim,mint,'#56baff','#d48aff',gold],metal=['#ce8144','#99a8bd','#ef8144','#c9edff',gold,'#ddd4ce']
const {sin,cos,PI,floor}=Math
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function frame(x,y,w,h,c,b){rect(x,y,w,h,c);rect(x+1,y+1,w-2,h-2,b)}
function box(x,y,w,h,c=navy,b=edge){
 rect(x+2,y+3,w-4,h,ink);rect(x,y+2,w,h-4,ink)
 frame(x+2,y+1,w-4,h-2,b,c);rect(x+4,y+3,w-8,1,'#ffffff12')
}
function text(s,x,y,c=snow,z=1,align='left',small=false){
 let F=small?fonts.mini:fonts.big,G=[...String(s).toUpperCase()].map(ch=>F.glyphs[ch])
 let w=G.reduce((n,a)=>n+(a?.w??F.space)+1,0)-1
 x=round(x-(align==='center'?w*z/2:align==='right'?w*z:0))
 for(let a of G){
 if(a)for(let j=0;j<F.h;j++)for(let i=0;i<a.w;i++)if(a.rows[j][i])rect(x+i*z,y+j*z,z,z,typeof c==='function'?c(j):c)
 x+=((a?.w??F.space)+1)*z
 }}
const center=(s,x,y,c,z=1)=>text(s,x,y,c,z,'center')
function sprite(name,x,y,t,z=1,angle=0,flip=false){
 let a=sheet.clips[name],u=t/a.duration
 if(!Number.isFinite(u)||!atlas.naturalWidth||u<0||!a.loop&&u>=1)return
 g.save();g.translate(round(x),round(y));g.rotate(angle);g.scale(flip?-z:z,z)
 g.drawImage(atlas,64*floor((u%1)*(a.loop?12:11)),64*a.row,64,64,-32,-32,64,64);g.restore()
}
function icon(v,x,y,z=1,a=0){
 if(!v)return
 g.save();g.translate(round(x),round(y));g.rotate(a);g.scale(z,z)
 let c=metal[v.id==='Concrete'?5:v.mat],r=rect
 switch(v.type){
 case 'Weapon':case 'Tool':
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
 let outline=i||j
 if(!outline)continue
 for(let n=-5;n<=5;n++)r(i+n-1,j-n-1,3,3,ink)}
 for(let n=-5;n<=5;n++){r(n-1,-n-1,3,3,n<0?'#985530':c);if(n>=0)r(n-1,-n-1,2,1,snow)}
 if(v.type==='Weapon'){for(let n=-3;n<=3;n++)r(n-3,n+1,2,2,gold);r(-7,5,2,2,gold)}
 else for(let n=-5;n<=5;n++)r(3+n-floor(n*n/6),n-5+floor(n*n/6),3,2,c)
 break
 case 'Block':frame(-7,-7,14,14,ink,c);for(let j=-5;j<6;j+=4){r(-6,j,12,1,'#ffffff55');r(-6,j+2,12,1,'#0004');r(j,j,1,2,'#0004')}break
 case 'Helmet':frame(-6,-5,13,10,ink,c);r(-4,-6,9,2,c);r(-4,0,9,5,ink);r(-1,-1,3,5,c);r(-4,-4,6,1,snow);break
 case 'Chestplate':frame(-5,-5,11,12,ink,c);frame(-8,-5,17,6,ink,c);r(-2,-5,5,3,ink);r(-6,-4,3,1,snow);r(-3,2,7,2,'#0004');break
 case 'Boots':for(let i of [-7,1]){frame(i,-5,6,11,ink,c);frame(i,1,8,6,ink,c);r(i+1,-4,4,1,snow)}break
 case 'Shield':for(let i=-6;i<=6;i++){let h=13-floor(Math.abs(i)*.72);r(i,-6,1,h,gold);r(i,-5,1,h-3,'#285e9b')}r(-1,-4,3,8,snow);r(-4,-2,9,2,snow);break
 case 'Potion':frame(-3,-7,6,7,ink,snow);frame(-6,-3,12,10,ink,snow);r(-5,0,10,6,pink);r(-3,-8,6,3,metal[0]);r(-1,0,2,6,snow);r(-3,2,6,2,snow)
 }
 g.restore()
}
function hero(k,x,y,z=1,p=null,angle=0){
 let d=(p&&time-p.attack<.42?p.aim:p?.dir)||point(0,1),side=d.x!==0,age=p?time-p.attack:5,hit=p?time-p.hit:3
 const pose=age<.12?-2:age<.25?2:age<.42?1:0
 let walk=p?.moving?1:0,t=p?time+p.i*.16:now+k*.15
 let step=walk?round(sin(t*13)):0
 g.save();g.translate(round(x),round(y));g.rotate(angle);g.scale(z,z)
 g.translate(pose*d.x,pose*d.y+(hit<.16?-2:0))
 if(k===3&&walk)sprite('wind',0,0,t,.44)
 if(hit<.18)g.rotate(-.2*sin(hit*17))
 if(hit<.09)g.filter='brightness(220%)'
 sprite('hero'+k+(side?1:d.y<0?2:0)+walk,0,0,p?.freeze>time?p.freeze:t,1,0,d.x<0)
 if(p){
 if(p.gear[0]){rect(-6,-10,13,4,metal[p.gear[0].mat]);rect(-4,-10,6,1,snow)}
 if(p.gear[1])rect(-4,3,9,2,metal[p.gear[1].mat])
 if(p.gear[2])for(let i of [-5,1])rect(i,7+(i<0?-step:step),4,2,metal[p.gear[2].mat])
 }
 let v=p?held(p):k===1?items['Iron Sword']:null
 if(p&&time-p.drink<.35)icon(items['HP Potion'],4,-2,.7,-.6)
 else if(v?.type==='Weapon'||v?.type==='Tool'){
 let a=Math.atan2(d.y,d.x),s=age<.12?-1.5:age<.24?(age-.12)*17-1:age<.42?1:0
 if(p?.mine)s=sin(time*16)
 if(age<.42||p?.mine)icon(v,cos(a+s)*10,sin(a+s)*10,1,a+s+PI/4)
 else icon(v,d.x<0?-9:9,step+(k===1?-2:1)+ +(sin(t*4)>.2),p?1:.88,d.x<0?-1.5:0)
 }else if(age<.28)frame(d.x*10-2,d.y*10-2,5,5,ink,gold)
 if(p?.mine&&!v)frame(d.x*9-2,d.y*9+sin(time*16)*3-2,5,5,ink,gold)
 if(p?stats(p).shield:k===2){
 let u=p?stats(p).shield:20
 icon(items.Shield,p?d.x*9:-8,p?d.y*6+1:3,p&&time-p.block<.2?1.2:.85)
 if(u<5)sprite('shatter',0,1,t%1,.55)
 }
 g.restore()
}
const noise=n=>{let v=sin(n*45.321)*39824;return v-floor(v)}
function oval(x,y,w,h,c){for(let i=-h;i<=h;i++){let a=round(w*Math.sqrt(1-i*i/(h*h)));rect(x-a,y+i,a*2+1,1,c)}}
const cloudCache=new Map()
function clouds(t){
 for(let i=0;i<24;i++)rect(0,i*15,640,16,'hsl('+(215-i*.94)+' 85% '+(51+i*1.8)+'%)')
 for(let j=0;j<3;j++)for(let i=0;i<29;i++){
 let x=(i*47+noise(i)*41+t*(2+j*2))%800-80,y=round(86+j*113+noise(i+j*7)*63),w=15+floor(noise(i+21)*32)
 if(x<-50||x>702)continue
 const id=j*64+w
 let image=cloudCache.get(id)
 if(image){g.drawImage(image,round(x)-61,y-35);continue}
 const main=g
 image=document.createElement('canvas');image.width=122;image.height=70
 cloudCache.set(id,image);g=image.getContext('2d')
 const left=round(x)-61,top=y-35
 x=61;y=35
 for(let a=0;a<3;a++){
 let c=[['#82cfff','#aae6ff','#cff6ff'],['#91c9fa','#d5eeff','#fffdf2'],['#9ccfff','#caf0ff','#ffffff']][j][a]
 oval(x,y-a*4,w,round(w*.48),c);oval(x-25,y+6-a*4,23,9,c);rect(x-60,y+13-a*4,113,3,c)
 }
 g=main;g.drawImage(image,left,top)
 }
 for(let i=0;i<25;i++)sprite('wind',noise(i)*640,noise(i+4)*360,t+i)
}
function isle(x,y,z,flag){
 g.save();g.translate(x,y);g.scale(z,z)
 for(let i=-34;i<35;i+=3){
 let n=noise(i+93),h=round((36-Math.abs(i))*(.55+n*.74))+6
 rect(i,0,4,h,'#283458');rect(i,0,3,h-3,n>.5?'#52527a':'#384166')
 rect(i,0,3,h*.55,n>.5?'#895162':'#694260');rect(i,0,3,4+n*7,'#28745a');rect(i,-2,3,5+n*4,'#60ac45')
 if(n>.85)rect(i,h+4,2,3,'#45517a')
 }
 oval(0,-3,36,6,'#75c340');oval(-2,-5,34,5,'#b7ed4a')
 for(let [u,v] of [[-19,-12],[15,-13],[-8,-21]]){
 rect(u-2,v-8,5,28+v,'#61344a')
 for(let i=0;i<7;i++){
 let a=u+round(sin(i*7)*8),b=v-11+round(cos(i*7)*5)
 oval(a,b,9,7,'#216158');oval(a,b-3,9,6,'#3ba14c');oval(a-2,b-5,6,4,'#8cd641');rect(a-5,b-8,5,2,'#dafa65')
 }}
 if(flag){rect(6,-37,2,32,ink);rect(6,-38,2,2,gold)
 for(let i=0;i<18;i++)rect(i+8,-35+sin(i*.4+now*4),1,11-floor(i/5),'#ed3653')}
 g.restore()
}

