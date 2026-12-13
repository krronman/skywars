'use strict'
let zones=[],mouse=point(-1,-1),hover=null
function zone(x,y,w,h,fn){
 let hot=mouse.x>=x&&mouse.y>=y&&mouse.x<x+w&&mouse.y<y+h
 if(hot)hover=fn
 zones.push({x,y,w,h,fn});return hot
}
function button(x,y,w,label,fn){
 let hot=zone(x,y,w,32,fn)
 box(x,y,w,32,hot?'#9aff78':'#72eb67','#d6ff94')
 rect(x+3,y+26,w-6,4,'#299957');center(label,x+w/2,y+7,'#123936',2)
}
function ready(){if(net)return send('ready');if(!ui.ready)ui.ready=now||.001}
function choose(i){if(net)return send('class',i);if(!ui.ready){roster[0]=i;ui.class=now}}
function logo(){
 for(let a of [-1,1])for(let i=0;i<3;i++){
 let w=52-i*13,x=320+a*119-(a===1?0:w),y=26+i*11
 for(let j=0;j<w;j++){let u=a===1?j:w-j
 rect(x+j,y-floor(u/6),1,16,ink);if(u<w-3){rect(x+j,y+2-floor(u/6),1,10,'#8bcafa');rect(x+j,y+2-floor(u/6),1,7,snow)}}
 }
 for(let i=0;i<2;i++){
 let word=i?'Wars':'Sky',x=i?372:250
 for(let j=5;j>=0;j--)for(let a of [-3,0,3])for(let b of [-3,0,3])center(word,x+a,22+j+b,ink,6)
 center(word,x,27,i?'#b45022':'#4976af',6)
 center(word,x,22,j=>i?['#fff699','#ffe765','#ffdd44','#ffca31','#ffbf24','#ffae22','#ff9422'][j]:j<4?snow:'#c9efff',6)
 }
}
function menu(){
 clouds(now);isle(58,168,1.6,true);isle(590,202,1.8,true);isle(119,73,.52,false);isle(518,87,.6,false)
 logo()
 let k=roster[net?.i||0]
 box(90,92,275,180);box(375,92,175,180)
 text('Choose class',104,105,snow,2)
 for(let i=0;i<4;i++){
 let x=103+i*63,hot=zone(x,130,60,80,()=>choose(i)),on=k===i
 box(x,130,60,80,on?'#594433':hot?'#354b72':'#111c38',on?gold:hot?cyan:'#384e77')
 oval(x+30,182,19,4,'#0a1229');hero(i,x+30,165,2)
 center(classes[i],x+30,195,on?gold:snow)
 if(on){rect(x+25,134,10,2,gold);rect(x+27,136,6,2,gold);rect(x+29,138,2,2,gold)
 sprite('pulse',x+30,165,now-ui.class,1.6)}
 }
 let info=[['No Class','Base stats. Start empty-handed.'],['Knight','Start with an Iron Sword.'],['Tank','+200 HP. Select shield to block.'],['Thief','5% item copy. 10% steal on hit.']][k]
 text(info[0],105,222,gold);text(k===2?'1200 HP':'1000 HP',349,222,mint,1,'right')
 text(info[1],105,238);text(k===1?'180 damage per sword hit':'50 base damage',105,252,dim)
 text('Lobby',388,106,snow);text(net?'Room '+net.code:'1P + 7 AI',536,106,cyan,1,'right')
 for(let i=0;i<8;i++){
 if(i>=(net?.capacity||8))break
 let y=122+18*i,k=roster[i],ok=net?(net.players[i]?.[1]??true):i||ui.ready
 rect(382,y,161,17,i?i%2?navy:'#203257':'#374871')
 hero(k,394,y+9,.68)
 text(net?(net.players[i]?(net.i===i?"You":"P"+(i+1)):names[i]):names[i],407,y+5,i?snow:gold)
 text(classes[k],451,y+5,dim)
 text(ok?'Ready':'Wait',536,y+5,ok?mint:gold,1,'right')
 }
 if(location.protocol==='file:')button(90,281,460,ui.ready?'Ready!':'Ready',ready);else roomButtons()
 if(ui.ready){sprite('select',320,296,now-ui.ready,1.7);if(now-ui.ready>.34)start()}
 box(145,325,350,21,ink,navy);center('WASD Move  Shift Run  Space Jump  G Chest  F Use  E Bag',320,332,snow)
}
function block(b,x,y){
 let n=noise(b.x*47+b.y),c=b.center?'#78cb77':'#8bd454'
 if(!land.has((b.x)+','+(b.y+1))){
 rect(x,y+24,24,10,'#4c395a')
 for(let i=1;i<24;i+=5){
 let h=round(noise(n+i)*7)
 rect(x+i,y+28,5,5+h,'#4c395a');rect(x+i,y+28,3,4+h,'#76516a')
 if(h>4){rect(x+i,y+24,2,14,'#267455');rect(x+i+1,y+28,3,3,'#4dae49');rect(x+i-1,y+32,2,2,'#74cb48')}
 }
 for(let i=0;i<24;i+=4)rect(x+i,y+24,4,4+noise(i+n)*4,i%3?'#966044':'#704552')
 }
 if(b.id!=='grass'){
 let d=b.id==='Wood',v=items[b.id],c=metal[d?0:b.id==='Concrete'?5:1]
 y-=Math.max(0,3-20*(time-(b.born??-1)))
 frame(x,y,24,24,d?'#653c31':edge,c)
 for(let i=1;i<24;i+=d?6:11){
 rect(x+1,y+i,22,1,'#ffffff60');rect(x+1,y+i+(d?5:9),22,1,'#0003')
 rect(x+3,y+i+2,1,1,ink);rect(x+20,y+i+2,1,1,ink)
 }
 return
 }
 rect(x,y,24,24,c)
 if(b.center&&Math.abs(b.x)+Math.abs(b.y)<=3){
 frame(x,y,24,24,'#687490','#a7a7ba')
 rect(x+1,y+1,22,2,'#d1d4db');rect(x+1,y+20,22,3,'#888ba5')
 for(let j=0;j<4;j++){let a=x+3+noise(n+j)*15;rect(a,y+4+j*4,3,1,'#bfc3cd')}
 if(!b.x||!b.y){rect(x+10,y+10,4,4,gold);rect(x+11,y+11,2,2,snow)}
 if(!b.x&&!b.y){sprite('select',x+12,y+12,time%1.6);sprite('wind',x+12,y+12,time)}
 return
 }
 if(n>.4){
 let u=x+5+n*8,v=y+6+noise(n)*11
 rect(u-3,v,7,2,'#59ac48');rect(u,v-4,2,5,'#5bb14c');rect(u-3,v-2,2,2,'#5bb14c');rect(u+3,v-3,2,3,'#65b247');rect(u,v-5,2,2,'#d1ed63')
 }
 for(let i=0;i<10;i++){
 let u=x+2+floor(noise(n+i)*18),v=y+2+floor(noise(n-i)*18)
 rect(u,v,i%3+1,2,i%2?'#77bd48':'#a6e653')
 if(n>.82&&i<3){rect(u,v,3,3,snow);rect(u+1,v+1,1,1,gold)}
 }
 for(let d of around)if(!land.has(key(plus(b,d)))){
 let a=x+(d.x>0?21:0),u=y+(d.y>0?21:0)
 rect(a,u,d.x?3:24,d.y?3:24,d.y>0?'#469c51':'#baf35c')
 }
}
function world(){
 clouds(now*.5)
 let X=p=>round(320+(p.x-watch.x)*24),Y=p=>round(172+(p.y-watch.y)*24)
 for(let b of land.values())if(X(b)>-15&&X(b)<655&&Y(b)>-22&&Y(b)<375)block(b,X(b)-12,Y(b)-12)
 for(let b of chests){
 let x=X(b),y=Y(b)
 if(x< -32||x>672||y< -32||y>392)continue
 oval(x,y+6,11,4,'#35574980');sprite('chest',x,y,b.lid)
 if(b.bag.some(Boolean)){
 sprite('select',x,y-3,(time+b.x+20)%1,.68)
 if(b.mid)rect(x-6,y-7,12,2,'#d390ff')
 }}
 if(me.hp&&!panel){
 let q=front(me),x=X(q),y=Y(q),c=held(me)?.type==='Block'?mint:snow
 for(let a of [-1,1])for(let b of [-1,1]){
 rect(x+a*11,y+b*11,1,-5*b,c);rect(x+a*11,y+b*11,-5*a,1,c)}
 }
 for(let d of drops)icon(d.v,X(d),Y(d)-sin((time-d.t)*14)*5)
 for(let p of team){
 if(p.mine){
 let {b,f}=p.mine,x=X(b),y=Y(b)
 for(let j=0;j<floor(f*13);j++)rect(x+sin(j*2)*2,y-9+j*1.5,2+j%3,2,ink)
 frame(x-11,y+7,23,4,ink,navy);rect(x-10,y+8,21*f,2,gold)
 }
 }
 for(let p of team.slice().sort((a,b)=>a.y-b.y)){
 let x=X(p),y=Y(p),u=(time-p.end)/.6
 if(!p.hp){
 if(u<1){g.globalAlpha=1-u;hero(p.k,x,y+(p.fall?39*u*u:6*u),1-u*.8,p,u*(p.fall?5:1.5));g.globalAlpha=1}
 continue
 }
 oval(x,y+9,10,3,'#132e4960')
 if(p.jump)y-=19*sin(PI*p.jump.t)
 hero(p.k,x,y,1,p)
 if(chests.some(b=>Math.abs(b.x-p.x)<.95&&Math.abs(p.y-b.y-1)<.5))y-=16
 let crowd=team.some(a=>a!==p&&a.hp&&dist(p,a)<1.9)
 if(crowd&&team.some(a=>a!==p&&a.hp&&Math.abs(a.x-p.x)<.85&&a.y<p.y&&p.y-a.y<1.8))y+=35
 frame(x-10,y-22,20,4,ink,navy);rect(x-9,y-21,18*p.hp/stats(p).max,2,p!==me?pink:mint)
 if(!crowd){rect(x-12,y-30,24,7,ink);text(p.name,x,y-29,p!==me?snow:gold,1,'center',true)}
 if(p===me){rect(x-3,y-25,6,2,gold);rect(x-1,y-23,2,1,gold)}
 }
 for(let e of effects){
 let x=X(e),y=Y(e),t=time-e.t
 if(x< -40||x>680||y< -40||y>430)continue
 if(e.id==='pickup'){
 let i=floor(t*60)
 if(i<42&&burst.naturalWidth)g.drawImage(burst,(i%7)*112,floor(i/7)*108,112,108,x-17,y-19,34,33)
 }else {let cut=e.id.startsWith('cut');g.globalAlpha=cut?.75:1;sprite(e.id,x,y,t,cut?.87:1,e.angle);g.globalAlpha=1}
 if(e.label&&t<.65){
 let value=String(Math.round(Number(e.label))),dy=round(y-38-t*23)
 rect(x-9,dy-1,18,7,ink);text(value,x,dy,gold,1,'center',true)
 }
 }
}
const mini=document.createElement('canvas')
mini.width=mini.height=80
let miniLand,miniRevision
function hud(){
 let p=me,s=stats(p)
 box(8,8,170,47)
 text(p.hp?classes[p.k]:'Spectating '+watch.name,16,15,gold)
 text(Math.ceil(p.hp)+' / '+s.max,170,15,snow,1,'right')
 frame(16,26,154,7,ink,'#472945')
 rect(17,27,152*p.hp/s.max,5,p.hp<250&&sin(now*10)>0?gold:pink)
 sprite('hit',17+152*p.hp/s.max,29,time-p.hit,.65);sprite('heal',90,28,time-p.drink,.75)
 text('Armor '+s.def+'%   Speed '+s.speed,16,39,dim)
 if(held(p)?.type==='Shield'){box(8,58,104,20);text('Shield '+s.shield+'/20',15,65,s.shield<5?pink:cyan);sprite('guard',90,67,time-p.block,.5)}
 box(545,8,87,86)
 const scale=37/extent
 if(land!==miniLand||terrainRevision!==miniRevision){
  miniLand=land;miniRevision=terrainRevision
  const ctx=mini.getContext('2d');ctx.clearRect(0,0,80,80)
  for(const b of land.values()){
   ctx.fillStyle=b.id==='grass'?'#519660':'#937a62'
   ctx.fillRect(round(40+b.x*scale),round(40+b.y*scale),2,2)
  }
 }
 g.drawImage(mini,548,10)
 for(let a of alive())frame(586+a.x*scale,48+a.y*scale,5,5,ink,a!==me?pink:gold)
 rect(553,96,71,13,ink);center(alive().length+' alive',588,99,snow)
 feed.forEach(({s,t},i)=>{if(time-t<3){rect(484,115+i*14,147,13,ink);sprite('pulse',490,121+i*14,time-t,.4);text(s,625,118+i*14,snow,1,'right')}})
 if(!panel&&p.hp){
 let b=nearby(p)
 let hint=b?'G  Open chest':held(p)?.type==='Block'?'Hold F + move to build':p.mine?'Mining':time<10?'WASD Move   F Use   E Bag':''
 if(hint){box(237,258,166,21);center(hint,320,265,gold)}
 }
 if(!panel){box(162,286,316,21)
 text(held(p)?.id||'Unarmed',171,293,colors[held(p)?.r||0]);text('ATK '+s.damage+'    E Bag',469,293,snow,1,'right')
 if(now-ui.pick<1.3){box(10,281,143,20);text(ui.message,16,288,mint);sprite('select',20,290,now-ui.pick)}
 sprite('equip',320,219,now-ui.close,2)}
}
function description(v){
 return ({Block:'Hardness '+v.val+'   Hold F to build',Weapon:'+'+v.val+' attack',Boots:'+'+v.val+' speed',Potion:'Restore 150 HP',Tool:'Mining time -15%',Shield:v.val+'/20 charges. Select to guard'})[v.type]||v.val+'% defense'
}
let tip
function slot(bag,i,x,y,bar=false){
 let v=bag[i],fn=ev=>{if(net&&panel)return send("click",bag===me.bag?0:bag===me.gear?1:2,i,ev.shiftKey||ev.button===2);if(panel)clickSlot(bag,i,ev.shiftKey||ev.button===2);else selectSlot(i)}
 let hot=zone(x,y,29,29,fn),on=bar&&me.slot===i||selected?.bag===bag&&selected.i===i
 box(x,y,29,29,hot?'#37486b':on?'#51412d':ink,on?gold:hot?snow:edge)
 if(bar)text((i+1)%10,x+4,y+3,on?gold:dim,1,'left',true)
 if(v){
 let c=colors[v.r]
 rect(x+5,y+26,19,1,c);icon(v,x+14,y+14-(panel?Math.max(0,4-24*(now-ui.open)):0))
 if(v.r>0)sprite('select',x+14,y+14,(now+i*.12)% (4-v.r*.76),.25+v.r*.11)
 if(stack(v)||v.type==='Shield')text(v.type==='Shield'?v.val:v.n,x+25,y+20,snow,1,'right',true)
 if(hot)tip=v
 }
 if(bar&&on)sprite('pulse',x+14,y+14,now-ui.slot)
}
function inventory(){
 rect(0,0,640,360,'#0c112bbb')
 let b=panel.bag
 box(88,15,464,286)
 text(b?(panel.mid?'Central chest':'Island chest'):'Inventory',103,27,gold,2)
 if(zone(508,23,37,20,closeBag))rect(508,23,37,20,edge)
 text('E  X',516,29)
 if(b){
 b.forEach((_,i)=>slot(b,i,103+i%8*31,49+floor(i/8)*31))
 if(zone(363,56,165,25,()=>{if(net)return send("take");b.forEach((_,i)=>transfer(b,i,me.bag))}))rect(363,56,165,25,edge)
 frame(366,58,159,21,mint,navy);center('Take all',445,65,mint)
 text('Click to take',367,91);text('Shift click to store',367,106,dim)
 }else{
 hero(me.k,155,99,3,me)
 let s=stats(me)
 text(classes[me.k],212,63,gold);text('HP '+Math.ceil(me.hp)+' / '+s.max,212,82)
 text('Damage '+s.damage+'    Defense '+s.def+'%',212,100);text('Speed '+s.speed+'    Attack 0.8s',212,117)
 }
 text('Backpack',103,148,cyan)
 for(let i=0;i<30;i++)slot(me.bag,i+10,103+i%10*31,161+floor(i/10)*31)
 me.gear.forEach((v,i)=>{
 let y=136+i*30
 slot(me.gear,i,421,y);text(parts[i],456,y+6,dim)
 text(v?(i===2?'+'+v.val:v.val+'%'):'-',456,y+16,snow)
 })
 let v=tip||selected?.bag[selected.i]||held(me)
 if(v){text(v.id+'   '+rarity[v.r],104,262,colors[v.r]);text(description(v),104,275)}
 text('Click armor to equip    Click two slots to swap    Shift click to move',104,289,dim,1,'left',true)
 sprite('equip',100,35,now-ui.open,1.4)
}
function selectSlot(i){if(net)return send("slot",i);if(!me.hp)return;me.slot=i;me.mine=null;ui.slot=now}
function results(){
 rect(0,0,640,360,'#0d143cb0');box(190,30,260,290)
 center(order[0]===me?'Victory!':order[0].name+' wins!',320,48,gold,2)
 hero(order[0].k,320,99,2);sprite('select',320,92,now-ui.end,2)
 order.forEach((p,i)=>{let y=132+i*16
 text(i+1,215,y,gold);text(p.name,244,y,p===me?mint:snow);text(classes[p.k],332,y,dim)})
 if(net){
  const live=net.players.filter(a=>!a[2])
  center('Room '+net.code+'   Ready '+live.filter(a=>a[1]).length+'/'+live.length,320,258,mint)
  button(199,272,100,'Leave',()=>exitRoom(me.k))
  button(304,272,136,net.players[net.i][1]?'Cancel':'Rematch',ready)
 }else button(204,272,232,'Lobby',()=>exitRoom(me.k))
}
function draw(){
 zones.length=0;hover=tip=null
 if(mode==='lobby')menu()
 else{
 if(mode==='end'){let stop=time;time+=Math.min(.65,now-ui.end);world();time=stop}else world();hud()
 if(panel)inventory()
 for(let i=0;i<10;i++)slot(me.bag,i,161+32*i,314,true)
 if(mode==='end'){zones.length=0;hover=null;if(now-ui.end>.52)results()}
 }
 canvas.style.cursor=hover?'pointer':'default'
}
function pointer(e){
 let b=canvas.getBoundingClientRect();mouse=point((e.clientX-b.left)*640/b.width,(e.clientY-b.top)*360/b.height)
}
canvas.onpointermove=pointer;canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{pointer(e);draw();if(hover)return hover(e)
 if(e.button!==0||mode!=='play'||panel||!me.hp)return
 const {x,y}=mouse
 if(y>=280||x<180&&y<82||x>=540&&y<115||x>=480&&y<175||y>=255&&x>=235&&x<405)return
 const tx=round(watch.x+(x-320)/24),ty=round(watch.y+(y-172)/24)
 if(chests.some(b=>b.x===tx&&b.y===ty))return
 if(reachable(me,land.get(tx+','+ty))){
  if(net)send('mine',tx,ty);else mouseMine(me,tx,ty)
  return
 }
 if(net)send('attack');else attack(me,true)}
function releaseMine(){
 if(mode!=='play')return
 if(net)send('release');else if(me.target)me.target=me.mine=null
}
onpointerup=e=>{if(e.button===0)releaseMine()}
onpointercancel=releaseMine
onkeydown=e=>{
 if(e.repeat)return
 let k=e.code,n=Number(k[5])
 if(mode==='lobby'){if(ui.creating)return;if(k==='Enter')ready();if(n>=1&&n<=4)choose(n-1);return}
 if(mode==='end'){if(k==='Enter')net?ready():exitRoom(me.k);return}
 if(!me.hp)return
 if(k==='Space'){e.preventDefault();if(net)send('jump');else jump(me);return}
 if(net)return k.startsWith('Digit')?selectSlot((n+9)%10):send('key',k,true)
 keys[k]=true
 if(k==="KeyG")toggleChest()
 if(k==='KeyE'||k==='Escape'&&panel)panel?closeBag():openBag()
 if(k==='KeyF'&&!panel)pressed=true
 if(k.startsWith('Digit'))selectSlot((n+9)%10)
}
onkeyup=e=>{if(net)send('key',e.code,false);keys[e.code]=false}
onblur=()=>{releaseMine();if(net)for(let k of ["KeyW","KeyA","KeyS","KeyD","KeyF","ShiftLeft","ShiftRight"])send("key",k,false);keys={};pressed=false}
let last=performance.now(),bank=0
function loop(ms){
 let dt=Math.min(.25,(ms-last)/1000);now=ms/1000;last=ms;bank+=dt
 while(bank>=1/120){if(!net)tick(1/120);bank-=1/120}
 if(net&&mode==="play")smoothFrame(ms)
 draw();requestAnimationFrame(loop)
}
lobby();requestAnimationFrame(loop)
