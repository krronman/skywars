import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../public/',import.meta.url)))
// PixelFX source. Tiny sky adventurers, springy steps and tapered cuts with a two-frame white edge.
import {renderFrames,save} from '../../pixelfx/tools/lib/fxlib.mjs'
import {encodePNG} from '../../pixelfx/tools/lib/png.mjs'
import {FONTS} from '../../pixelfx/src/core/font.js'
import {hex,sparkle,TAU} from '../../pixelfx/src/core/index.js'
import assert from 'node:assert/strict'
const rows=[],index={},sin=Math.sin,cos=Math.cos
function add(name,duration,loop,paint){
 const meta={name,duration,loop,fps:loop?12/duration:11/duration,size:[64,64],origin:[32,32],options:{seed:1},bg:'dark'}
 const mod={meta,draw(p,t){if(loop||t<duration-.00001)paint(p,t/duration)}}
 const {frames}=renderFrames({id:name,mod,meta},{bg:'none'})
 assert.equal(frames.length,12)
 for(const {clear} of frames)for(let i=3;i<clear.length;i+=4)if(clear[i]){
 const x=(i>>2)%64,y=i>>8
 assert(x>0&&x<63&&y>0&&y<63,name+' clipped')
 }
 if(!loop)assert(!frames.at(-1).clear.some(Boolean),name+' lingering frame')
 index[name]={row:rows.length,duration,loop}
 rows.push(frames.map(f=>f.clear))
}
const ink='#171833',white='#fffbdc',gold='#ffca48'
for(let k=0;k<4;k++)for(let dir=0;dir<3;dir++)for(let walk=0;walk<2;walk++)
add('hero'+k+dir+walk,walk?.48:1.6,true,(p,t)=>{
 const phase=t*TAU,b=walk?-Math.round(Math.abs(sin(phase))*2):+(sin(phase)>.2),s=walk?Math.round(2*sin(phase)):0
 const [dark,mid,light]=[['#803b32','#df7336','#ffbe58'],['#39436a','#899bbb','#e2f8ff'],['#773022','#d64a38','#ff9550'],['#432579','#824ad3','#cc8bff']][k]
 const r=(x,y,w,h,c)=>p.rect(x,y+b,w,h,hex(c))
 for(let a of [-1,1]){
 let x=a*3-2
 r(x,5+a*s,5,5,ink);r(x+1,6+a*s,3,2,dark)
 r(a*6-2,1-a*s,5,6,ink);r(a*6-1,2-a*s,3,3,mid);r(a*6-1,2-a*s,2,1,light)
 }
 r(-5,-1,11,8,ink);r(-4,0,9,5,dark);r(-3,0,6,4,mid);r(-1,5,3,2,gold)
 r(-7,-10,15,11,ink);r(-5,-12,11,15,ink);r(-6,-9,13,9,dark);r(-4,-11,9,10,mid);r(-5,-10,9,3,mid);r(-4,-10,6,1,light);r(-5,-9,2,2,light)
 if(k===1){r(-1,-15,7,4,ink);r(4,-14,4,4,ink);r(0,-14,5,3,'#df2345');r(1,-14,4,1,'#ff9972');r(5,-13,2,2,'#df2345');r(-6,-7,13,2,light)}
 if(k===2)for(let x of [-8,6]){r(x,-12,3,8,ink);r(x+1,-11,1,6,gold)}
 if(k===3){r(-3,-14,6,3,ink);r(-2,-13,4,3,mid);r(-9,-9+s,4,2,mid)}
 if(dir!==2){
 let z=dir*3
 r(-5+z,-6,11-dir*2,7,ink);r(-4+z,-5,9-dir*2,4,k===0?'#ffc577':'#28203b')
 for(let x of [-3+z+dir,2+z])r(x,-5,2,3,k===0?ink:k===3?'#63ffe4':white)
 if(k===1)r(0+z,-6,1,5,light)
 if(k===3)r(-4+z,-2,9-dir*2,2,'#4b3391')
 }
 if(dir===1){r(-7,-6,5,5,dark);r(-6,-5,3,2,mid);r(-8,1+s,5,2,light)}
 if(dir===2){r(-4,-5,9,4,dark);r(-3,-4,6,1,mid)}
 if(k===3&&dir!==2)r(-3+dir*3,-1,5,1,light)
 r(-4,1,9,2,k===1?'#ed3452':k===0?'#45dfce':gold)
})
const materials=['#cb8045','#8da1b9','#db6b39','#c0eeff','#ffbb20']
materials.forEach((c,i)=>add('cut'+i,.32,false,(p,t)=>{
 let h=Math.min(1,t*4),a=-1.22+2.45*t*t,b=-1.22+2.55*h
 if(a>=b)return
 let w=([2,5,4,3,5][i])*(1-t)
 p.arc(0,0,24,w+1,a,b,hex(c))
 p.arc(0,0,25,u=>w*u+.6,a,b,hex(white))
 if(i===4)for(let j=0;j<5;j++)p.dot(27*cos(j*.5-1),27*sin(j*.5-1),hex(white),1-t)
 if(i>=3)p.arc(0,0,20,1,a,b-.1,hex(c))
 sparkle(p,25*cos(b),25*sin(b),3*(1-t),hex(white),hex(c),.12)
}))
for(let [name,c] of Object.entries({hit:'#ff5647',heavy:'#ff9428',armor:'#b8edff',guard:'#4eefff',shatter:'#ff6064',wood:materials[0],stone:materials[1],concrete:'#d4c7be',dust:'#ecdaaa',heal:'#4bff9b',copy:'#bf89ff',steal:'#ff5ebf',death:'#fffaba',select:gold,wind:'#ddfffc',equip:'#65edff'})){
 let loop=name==='wind'
 add(name,loop?3:.54,loop,(p,t)=>{
 let C=hex(c),W=hex(white),u=1-(1-t)**3
 if(loop){for(let i=0;i<5;i++){let v=(t+i/5)%1;p.line(45*v-23,i*10-20,45*v-23+6*sin(v*3.14),i*10-20,C,.65*sin(v*3.14))}return}
 const rock=['wood','stone','concrete','dust'].includes(name)
 if(name==='guard')p.arc(0,0,11+u*6,3*(1-t),-1.15,1.15,C)
 if(['select','equip','copy','death'].includes(name))p.ring(0,0,5+14*u,2*(1-t),C,1-t)
 if(name==='shatter')for(let j=0;j<6;j++){let a=j*TAU/6;p.line(13*u*cos(a),13*u*sin(a),21*u*cos(a+.12),21*u*sin(a+.12),C,1-t)}
 if(!rock)p.glow(0,0,10,C,.32*(1-t)**3)
 for(let i=0;i<(name==='heavy'?15:9);i++){
 let a=i*2.4+(name==='steal'?t*2:0),r=(10+i%5*3)*u,x=cos(a)*r,y=sin(a)*r*.83
 if(name==='steal'){x*=1-t;y*=1-t}
 if(rock){y+=12*t*t-6*t;p.disc(x,y,3*(1-t),C,.55*(1-t));p.rect(x,y,2,2,i%3?C:W,1-t*t)}
 else if(name==='heal'){y=11-30*t+i%3*3;p.rect(x-2,y,5,1,C,1-t);p.rect(x,y-2,1,5,C,1-t)}
 else if(['steal','copy','select','equip','death'].includes(name))sparkle(p,x,y,(i%3===0?3:1)*(1-t),W,C,.03)
 else p.beam(x,y,x*(.6+.4*t),y*(.6+.4*t),3*(1-t),i%2?C:W,1-t*t)
 }
 })
}
add('chest',1,true,(p,t)=>{
 let r=(x,y,w,h,c)=>p.rect(x,y,w,h,hex(c)),b=-Math.round(5*(1-cos(t*TAU)))
 r(-10,-6,20,14,ink);r(-9,-5,18,11,'#843120');r(-8,0,16,4,'#ce5a1f')
 for(let x of [-9,6])r(x,-5,3,11,gold)
 r(-10,b-8,20,8,ink);r(-9,b-7,18,6,'#db6823');r(-8,b-7,16,2,'#ffa637')
 for(let x of [-9,6])r(x,b-7,3,6,gold)
 r(-3,b-4,6,7,ink);r(-2,b-3,4,5,gold);r(-1,b-2,2,2,ink)
 if(b<0)p.glow(0,-3,12,hex(gold),-b*.09)
})
add('pulse',.38,false,(p,t)=>{
 for(let i=0;i<4;i++){
 let x=(i%2?1:-1)*(9+t*8),y=(i<2?1:-1)*(9+t*8)
 p.line(x,y,x*.55,y,hex(gold),1-t);p.line(x,y,x,y*.55,hex(white),1-t)
 }
})
const W=768,H=64*rows.length,out=Buffer.alloc(W*H*4)
rows.forEach((fs,j)=>fs.forEach((f,i)=>{for(let y=0;y<64;y++)out.set(f.subarray(y*256,y*256+256),((j*64+y)*W+i*64)*4)}))
save('../proof.png',encodePNG(W,H-22*64,Buffer.concat([out.subarray(0,2*64*W*4),out.subarray(24*64*W*4)])))
save('assets/sky.png',encodePNG(W,H,out))
const data={size:64,pivot:[32,32],frames:12,clips:index}
save('assets/sky.json',JSON.stringify(data,null,2))
save('assets/data.js','const sheet='+JSON.stringify(data)+',fonts='+JSON.stringify(FONTS))

